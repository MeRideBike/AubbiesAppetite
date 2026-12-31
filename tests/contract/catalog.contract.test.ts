import { describe, expect, it } from 'vitest';
import {
  CatalogV1Schema,
  type AllergenId,
  type DietaryFlag,
  type Ingredient,
} from '../../src/contracts';
import { CATALOG_V1 } from '../../src/data';

const EXPECTED_DEFAULT_BASICS = new Set([
  'salt',
  'black_pepper',
  'cooking_oil',
  'water',
]);

describe('Layer 2: Catalog Contract & Food Safety Invariants', () => {
  const ingredientsById = new Map<string, Ingredient>(
    CATALOG_V1.ingredients.map((ing) => [ing.id, ing]),
  );

  it('validates CATALOG_V1 strictly against CatalogV1Schema', () => {
    const parsed = CatalogV1Schema.safeParse(CATALOG_V1);
    if (!parsed.success) {
      throw new Error(
        `Catalog schema validation failed:\n${parsed.error.issues
          .map((i) => `${i.path.join('.')}: ${i.message}`)
          .join('\n')}`,
      );
    }
    expect(parsed.success).toBe(true);
    expect(CATALOG_V1.version).toBe('catalog.v1');
    expect(CATALOG_V1.foodKeeperRevision.trim().length).toBeGreaterThan(0);
  });

  it('has unique IDs, >= 24 niche orphan ingredients, and >= 72 total ideas', () => {
    const ingredientIds = CATALOG_V1.ingredients.map((i) => i.id);
    expect(new Set(ingredientIds).size).toBe(ingredientIds.length);

    const ideaIds = CATALOG_V1.ideas.map((i) => i.id);
    expect(new Set(ideaIds).size).toBe(ideaIds.length);

    const nicheOrphans = CATALOG_V1.ingredients.filter((i) => i.isNicheOrphan);
    expect(nicheOrphans.length).toBeGreaterThanOrEqual(24);
    expect(CATALOG_V1.ideas.length).toBeGreaterThanOrEqual(72);
  });

  it('enforces BR-02 conservative default pantry basics strictly to salt, black_pepper, cooking_oil, water', () => {
    const defaultBasics = CATALOG_V1.ingredients.filter((i) => i.isDefaultPantryBasic);
    const defaultBasicIds = new Set(defaultBasics.map((i) => i.id));

    expect(defaultBasicIds).toEqual(EXPECTED_DEFAULT_BASICS);

    for (const ing of CATALOG_V1.ingredients) {
      if (EXPECTED_DEFAULT_BASICS.has(ing.id)) {
        expect(ing.isDefaultPantryBasic).toBe(true);
      } else {
        expect(ing.isDefaultPantryBasic).toBe(false);
      }
    }
  });

  it('enforces BR-04 100% 3-lane coverage for every isNicheOrphan ingredient', () => {
    const nicheOrphans = CATALOG_V1.ingredients.filter((i) => i.isNicheOrphan);

    for (const niche of nicheOrphans) {
      const heroIdeas = CATALOG_V1.ideas.filter((idea) =>
        idea.ingredients.some(
          (line) => line.role === 'hero_leftover' && line.ingredientId === niche.id,
        ),
      );

      const hasPivot = heroIdeas.some((idea) => idea.lane === 'pivot');
      const hasPreserve = heroIdeas.some((idea) => idea.lane === 'preserve');
      const hasMeal = heroIdeas.some((idea) => idea.lane === 'meal');

      expect(hasPivot, `${niche.id} missing pivot (5-Min Pivot) hero idea`).toBe(true);
      expect(hasPreserve, `${niche.id} missing preserve (Preserve & Stretch) hero idea`).toBe(
        true,
      );
      expect(hasMeal, `${niche.id} missing meal (Low-Friction Meal) hero idea`).toBe(true);
    }
  });

  it('enforces referential integrity across ingredients, idea lines, swaps, and FoodKeeper URLs', () => {
    for (const ing of CATALOG_V1.ingredients) {
      expect(ing.foodKeeper.foodKeeperId.trim().length).toBeGreaterThan(0);
      expect(ing.foodKeeper.foodKeeperName.trim().length).toBeGreaterThan(0);
      expect(ing.foodKeeper.openedFridge.trim().length).toBeGreaterThan(0);
      expect(ing.foodKeeper.freezer.trim().length).toBeGreaterThan(0);
      expect(ing.foodKeeper.safetyNote.trim().length).toBeGreaterThan(0);
      expect(ing.foodKeeper.sourceUrl).toMatch(/^https:\/\//);

      if (ing.dietaryFlags.includes('vegan')) {
        expect(ing.dietaryFlags).toContain('vegetarian');
      }
    }

    for (const idea of CATALOG_V1.ideas) {
      for (const line of idea.ingredients) {
        if (line.role === 'hero_leftover' || line.role === 'pantry_basic') {
          expect(line.ingredientId, `${idea.id} -> ${line.displayName}`).toBeDefined();
        }
        if (line.role === 'pantry_basic') {
          expect(EXPECTED_DEFAULT_BASICS.has(line.ingredientId ?? '')).toBe(true);
        }
        if (line.ingredientId) {
          expect(
            ingredientsById.has(line.ingredientId),
            `${idea.id} references unknown ingredientId ${line.ingredientId}`,
          ).toBe(true);
        }
      }

      for (const swap of idea.swaps) {
        if (swap.swapIngredientId) {
          const target = ingredientsById.get(swap.swapIngredientId);
          expect(target, `${idea.id} swap unknown id ${swap.swapIngredientId}`).toBeDefined();
          if (target) {
            expect(new Set(swap.swapAllergens)).toEqual(new Set(target.allergens));
            expect(new Set(swap.swapDietaryFlags)).toEqual(new Set(target.dietaryFlags));
          }
        }
        if (swap.swapDietaryFlags.includes('vegan')) {
          expect(swap.swapDietaryFlags).toContain('vegetarian');
        }
      }
    }
  });

  it('enforces BR-05 Zero Ghost Ingredients and valid line quantities', () => {
    for (const idea of CATALOG_V1.ideas) {
      const normalizedNames = new Set(
        idea.ingredients.map((line) => line.displayName.trim().toLowerCase()),
      );

      for (const line of idea.ingredients) {
        if (line.isToTaste) {
          expect(line.quantity, `${idea.id} to-taste ${line.displayName}`).toBe(0);
        } else {
          expect(line.quantity, `${idea.id} scalable ${line.displayName}`).toBeGreaterThan(0);
        }
        expect(line.unit.trim().length).toBeGreaterThan(0);
      }

      for (const [stepIndex, step] of idea.steps.entries()) {
        for (const ref of step.referencedIngredientNames) {
          const key = ref.trim().toLowerCase();
          expect(
            normalizedNames.has(key),
            `${idea.id} step[${stepIndex}] ghost ingredient "${ref}"`,
          ).toBe(true);
        }
      }
    }
  });

  it('enforces ADV-05 banned unsafe preservation & mandatory cooked_rice / preserve guidance', () => {
    const unsafePreservationPatterns = [
      /(?:store|keep|leave|infuse).{0,40}(?:garlic|herb).{0,30}oil.{0,30}(?:room\s*temp|counter|pantry|unrefrigerated)/i,
      /home\s*canning|water[- ]bath\s*can|pressure\s*can/i,
      /(?:leave|keep|store).{0,30}(?:cooked\s*rice|chicken|dairy|meat).{0,30}(?:room\s*temp|counter).{0,20}(?:overnight|3\s*hours|4\s*hours|>\s*2\s*h)/i,
    ];

    for (const idea of CATALOG_V1.ideas) {
      const instructionCorpus = [
        idea.title,
        idea.summary,
        idea.whyItWorks,
        idea.shelfLifeExtension ?? '',
        ...idea.steps.map((s) => s.text),
      ].join(' | ');

      for (const pattern of unsafePreservationPatterns) {
        expect(
          pattern.test(instructionCorpus),
          `${idea.id} matched banned unsafe preservation pattern ${pattern}`,
        ).toBe(false);
      }

      if (idea.lane === 'preserve') {
        expect(
          idea.shelfLifeExtension?.trim().length ?? 0,
          `${idea.id} preserve lane requires shelfLifeExtension`,
        ).toBeGreaterThan(0);

        const chillFreezeCorpus = `${idea.shelfLifeExtension ?? ''} ${idea.safetyWarning ?? ''} ${idea.steps.map((s) => s.text).join(' ')}`;
        expect(
          /(refrigerat|fridge|chill|freez|frozen)/i.test(chillFreezeCorpus),
          `${idea.id} preserve lane must state refrigerate or freeze guidance`,
        ).toBe(true);
      }
    }

    const cookedRice = ingredientsById.get('cooked_rice');
    expect(cookedRice).toBeDefined();
    if (cookedRice) {
      const fkText = `${cookedRice.foodKeeper.openedFridge} ${cookedRice.foodKeeper.safetyNote}`;
      expect(/(cool|chill|refrigerat|fridge|2\s*hour|165|reheat|bacillus)/i.test(fkText)).toBe(
        true,
      );
    }

    const riceIdeas = CATALOG_V1.ideas.filter((idea) =>
      idea.ingredients.some((line) => line.ingredientId === 'cooked_rice'),
    );
    expect(riceIdeas.length).toBeGreaterThanOrEqual(3);
    for (const idea of riceIdeas) {
      const safetyCorpus = `${idea.safetyWarning ?? ''} ${idea.steps.map((s) => s.text).join(' ')}`;
      expect(
        /(cool|chill|refrigerat|fridge|reheat|piping\s*hot|steaming|165|2\s*hour)/i.test(
          safetyCorpus,
        ),
        `cooked_rice idea ${idea.id} must include cooling/reheat safety guidance`,
      ).toBe(true);
    }
  });

  it('enforces ADV-06 exact allergen union and dietary flag intersection propagation', () => {
    for (const idea of CATALOG_V1.ideas) {
      const expectedAllergens = new Set<AllergenId>();
      let expectedDiets = new Set<DietaryFlag>(['vegetarian', 'vegan']);

      for (const line of idea.ingredients) {
        if (line.dietaryFlags.includes('vegan')) {
          expect(line.dietaryFlags).toContain('vegetarian');
        }

        for (const a of line.allergens) {
          expectedAllergens.add(a);
        }

        const lineDiets = new Set<DietaryFlag>(line.dietaryFlags);
        const catalogIng = line.ingredientId ? ingredientsById.get(line.ingredientId) : undefined;
        if (catalogIng) {
          for (const a of catalogIng.allergens) {
            expectedAllergens.add(a);
          }
          const ingDiets = new Set<DietaryFlag>(catalogIng.dietaryFlags);
          expectedDiets = new Set(
            [...expectedDiets].filter((d) => lineDiets.has(d) && ingDiets.has(d)),
          );
        } else {
          expectedDiets = new Set([...expectedDiets].filter((d) => lineDiets.has(d)));
        }
      }

      expect(new Set(idea.propagatedAllergens), `${idea.id} propagatedAllergens mismatch`).toEqual(
        expectedAllergens,
      );
      expect(
        new Set(idea.propagatedDietaryFlags),
        `${idea.id} propagatedDietaryFlags mismatch`,
      ).toEqual(expectedDiets);

      if (idea.propagatedDietaryFlags.includes('vegan')) {
        expect(idea.propagatedDietaryFlags).toContain('vegetarian');
      }
    }
  });
});
