import { z } from 'zod';

export const ALLERGEN_IDS = [
  'dairy',
  'eggs',
  'peanuts',
  'tree_nuts',
  'soy',
  'wheat_gluten',
  'fish',
  'shellfish',
  'sesame',
] as const;

export const AllergenIdSchema = z.enum(ALLERGEN_IDS);
export type AllergenId = z.infer<typeof AllergenIdSchema>;

export const DIETARY_FLAGS = ['vegetarian', 'vegan'] as const;
export const DietaryFlagSchema = z.enum(DIETARY_FLAGS);
export type DietaryFlag = z.infer<typeof DietaryFlagSchema>;

export const IDEA_LANES = ['pivot', 'preserve', 'meal'] as const;
export const IdeaLaneSchema = z.enum(IDEA_LANES);
export type IdeaLane = z.infer<typeof IdeaLaneSchema>;

export const AMOUNT_BUCKETS = ['splash', 'half', 'full'] as const;
export const AmountBucketSchema = z.enum(AMOUNT_BUCKETS);
export type AmountBucket = z.infer<typeof AmountBucketSchema>;

export const EFFORT_LEVELS = [
  'no_cook',
  'one_pan',
  'sheet_pan',
  'stovetop',
  'bake',
] as const;
export const EffortLevelSchema = z.enum(EFFORT_LEVELS);
export type EffortLevel = z.infer<typeof EffortLevelSchema>;

export const INGREDIENT_CATEGORIES = [
  'paste_sauce',
  'dairy',
  'herb_produce',
  'canned_jarred',
  'protein_grain',
  'pantry_staple',
] as const;
export const IngredientCategorySchema = z.enum(INGREDIENT_CATEGORIES);
export type IngredientCategory = z.infer<typeof IngredientCategorySchema>;

export const CULINARY_ROLES = [
  'acid',
  'umami',
  'fat',
  'heat',
  'aromatic',
  'sweet',
  'body',
] as const;
export const CulinaryRoleSchema = z.enum(CULINARY_ROLES);
export type CulinaryRole = z.infer<typeof CulinaryRoleSchema>;

export const INGREDIENT_LINE_ROLES = [
  'hero_leftover',
  'pantry_basic',
  'extra_addition',
] as const;
export const IngredientLineRoleSchema = z.enum(INGREDIENT_LINE_ROLES);
export type IngredientLineRole = z.infer<typeof IngredientLineRoleSchema>;

export const DEFAULT_PANTRY_BASIC_IDS = [
  'salt',
  'black_pepper',
  'cooking_oil',
  'water',
] as const;

const INGREDIENT_ID_REGEX = /^[a-z0-9_]{2,40}$/;
const IDEA_ID_REGEX = /^[a-z0-9-]{3,64}$/;

function hasValidDietaryHierarchy(flags: readonly DietaryFlag[]): boolean {
  if (flags.includes('vegan') && !flags.includes('vegetarian')) {
    return false;
  }
  return new Set(flags).size === flags.length;
}

export const FoodSafetyGuidanceSchema = z.object({
  foodKeeperId: z.string().trim().min(1),
  foodKeeperName: z.string().trim().min(1),
  openedFridge: z.string().trim().min(1),
  freezer: z.string().trim().min(1),
  pantry: z.string().trim().min(1).optional(),
  safetyNote: z.string().trim().min(1),
  sourceUrl: z
    .string()
    .trim()
    .url()
    .refine((val) => val.startsWith('https://'), {
      message: 'FoodKeeper sourceUrl must use https://',
    }),
});
export type FoodSafetyGuidance = z.infer<typeof FoodSafetyGuidanceSchema>;

export const IngredientSchema = z
  .object({
    id: z.string().regex(INGREDIENT_ID_REGEX),
    name: z.string().trim().min(1).max(80),
    category: IngredientCategorySchema,
    culinaryRole: z.array(CulinaryRoleSchema).min(1),
    isNicheOrphan: z.boolean(),
    isDefaultPantryBasic: z.boolean(),
    isEditablePantryStaple: z.boolean(),
    aliases: z.array(z.string().trim().min(1).max(80)),
    allergens: z.array(AllergenIdSchema).max(9),
    dietaryFlags: z.array(DietaryFlagSchema).max(2),
    allergenCaveat: z.string().trim().min(1).optional(),
    foodKeeper: FoodSafetyGuidanceSchema,
  })
  .superRefine((val, ctx) => {
    if (val.isDefaultPantryBasic && val.isEditablePantryStaple) {
      ctx.addIssue({
        code: 'custom',
        message:
          'An ingredient cannot be both isDefaultPantryBasic and isEditablePantryStaple.',
        path: ['isEditablePantryStaple'],
      });
    }
    if (
      val.isDefaultPantryBasic &&
      !DEFAULT_PANTRY_BASIC_IDS.includes(
        val.id as (typeof DEFAULT_PANTRY_BASIC_IDS)[number],
      )
    ) {
      ctx.addIssue({
        code: 'custom',
        message: `Only salt, black_pepper, cooking_oil, water may have isDefaultPantryBasic=true (got ${val.id}).`,
        path: ['isDefaultPantryBasic'],
      });
    }
    if (!hasValidDietaryHierarchy(val.dietaryFlags)) {
      ctx.addIssue({
        code: 'custom',
        message:
          'dietaryFlags must be unique and "vegan" must include "vegetarian".',
        path: ['dietaryFlags'],
      });
    }
    if (new Set(val.allergens).size !== val.allergens.length) {
      ctx.addIssue({
        code: 'custom',
        message: 'allergens must not contain duplicates.',
        path: ['allergens'],
      });
    }
  });
export type Ingredient = z.infer<typeof IngredientSchema>;

export const SwapRuleSchema = z
  .object({
    forIngredientName: z.string().trim().min(1),
    swapIngredientId: z.string().regex(INGREDIENT_ID_REGEX).optional(),
    swapWithName: z.string().trim().min(1),
    swapAllergens: z.array(AllergenIdSchema).max(9),
    swapDietaryFlags: z.array(DietaryFlagSchema).max(2),
    ratioNote: z.string().trim().min(1),
  })
  .superRefine((val, ctx) => {
    if (!hasValidDietaryHierarchy(val.swapDietaryFlags)) {
      ctx.addIssue({
        code: 'custom',
        message:
          'swapDietaryFlags must be unique and "vegan" must include "vegetarian".',
        path: ['swapDietaryFlags'],
      });
    }
    if (new Set(val.swapAllergens).size !== val.swapAllergens.length) {
      ctx.addIssue({
        code: 'custom',
        message: 'swapAllergens must not contain duplicates.',
        path: ['swapAllergens'],
      });
    }
  });
export type SwapRule = z.infer<typeof SwapRuleSchema>;

export const IdeaIngredientLineSchema = z
  .object({
    ingredientId: z.string().regex(INGREDIENT_ID_REGEX).optional(),
    displayName: z.string().trim().min(1),
    quantity: z.number().finite().nonnegative(),
    unit: z.string().trim().min(1),
    isToTaste: z.boolean().optional(),
    role: IngredientLineRoleSchema,
    allergens: z.array(AllergenIdSchema).max(9),
    dietaryFlags: z.array(DietaryFlagSchema).max(2),
    prepNote: z.string().trim().min(1).optional(),
  })
  .superRefine((val, ctx) => {
    if (
      (val.role === 'hero_leftover' || val.role === 'pantry_basic') &&
      !val.ingredientId
    ) {
      ctx.addIssue({
        code: 'custom',
        message: `ingredientId is required when role is "${val.role}".`,
        path: ['ingredientId'],
      });
    }
    if (val.isToTaste) {
      if (val.quantity !== 0) {
        ctx.addIssue({
          code: 'custom',
          message: 'quantity must be 0 when isToTaste is true.',
          path: ['quantity'],
        });
      }
    } else if (val.quantity <= 0) {
      ctx.addIssue({
        code: 'custom',
        message: 'quantity must be > 0 unless isToTaste is true.',
        path: ['quantity'],
      });
    }
    if (!hasValidDietaryHierarchy(val.dietaryFlags)) {
      ctx.addIssue({
        code: 'custom',
        message:
          'dietaryFlags must be unique and "vegan" must include "vegetarian".',
        path: ['dietaryFlags'],
      });
    }
    if (new Set(val.allergens).size !== val.allergens.length) {
      ctx.addIssue({
        code: 'custom',
        message: 'allergens must not contain duplicates.',
        path: ['allergens'],
      });
    }
  });
export type IdeaIngredientLine = z.infer<typeof IdeaIngredientLineSchema>;

export const IdeaStepSchema = z.object({
  text: z.string().trim().min(1),
  referencedIngredientNames: z.array(z.string().trim().min(1)),
});
export type IdeaStep = z.infer<typeof IdeaStepSchema>;

export const IdeaItemSchema = z
  .object({
    id: z.string().regex(IDEA_ID_REGEX),
    title: z.string().trim().min(1).max(120),
    lane: IdeaLaneSchema,
    summary: z.string().trim().min(1).max(240),
    activeMinutes: z.number().int().positive(),
    totalMinutes: z.number().int().positive(),
    servings: z.number().int().min(1),
    compatibleAmounts: z.array(AmountBucketSchema).min(1).max(3),
    effort: EffortLevelSchema,
    kidFriendly: z.boolean(),
    kidAdaptationNote: z.string().trim().min(1).optional(),
    roiSummary: z.string().trim().min(1).max(200),
    whyItWorks: z.string().trim().min(1).max(320),
    shelfLifeExtension: z.string().trim().min(1).optional(),
    safetyWarning: z.string().trim().min(1).optional(),
    ingredients: z.array(IdeaIngredientLineSchema).min(1),
    steps: z.array(IdeaStepSchema).min(1),
    swaps: z.array(SwapRuleSchema),
    propagatedAllergens: z.array(AllergenIdSchema).max(9),
    propagatedDietaryFlags: z.array(DietaryFlagSchema).max(2),
  })
  .superRefine((val, ctx) => {
    if (val.totalMinutes < val.activeMinutes) {
      ctx.addIssue({
        code: 'custom',
        message: 'totalMinutes must be >= activeMinutes.',
        path: ['totalMinutes'],
      });
    }
    if (val.lane === 'preserve' && !val.shelfLifeExtension) {
      ctx.addIssue({
        code: 'custom',
        message: 'shelfLifeExtension is required when lane is "preserve".',
        path: ['shelfLifeExtension'],
      });
    }
    if (new Set(val.compatibleAmounts).size !== val.compatibleAmounts.length) {
      ctx.addIssue({
        code: 'custom',
        message: 'compatibleAmounts must not contain duplicates.',
        path: ['compatibleAmounts'],
      });
    }
    if (!hasValidDietaryHierarchy(val.propagatedDietaryFlags)) {
      ctx.addIssue({
        code: 'custom',
        message:
          'propagatedDietaryFlags must be unique and "vegan" must include "vegetarian".',
        path: ['propagatedDietaryFlags'],
      });
    }
    if (
      new Set(val.propagatedAllergens).size !== val.propagatedAllergens.length
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'propagatedAllergens must not contain duplicates.',
        path: ['propagatedAllergens'],
      });
    }

    const lineDisplayNames = new Set(
      val.ingredients.map((line) => line.displayName.trim().toLowerCase()),
    );
    val.steps.forEach((step, stepIndex) => {
      step.referencedIngredientNames.forEach((refName, refIndex) => {
        if (!lineDisplayNames.has(refName.trim().toLowerCase())) {
          ctx.addIssue({
            code: 'custom',
            message: `Ghost ingredient reference "${refName}" in step ${stepIndex + 1} does not match any IdeaIngredientLine.displayName.`,
            path: [
              'steps',
              stepIndex,
              'referencedIngredientNames',
              refIndex,
            ],
          });
        }
      });
    });

    if (!val.ingredients.some((line) => line.role === 'hero_leftover')) {
      ctx.addIssue({
        code: 'custom',
        message: 'Each IdeaItem must contain at least one hero_leftover line.',
        path: ['ingredients'],
      });
    }
  });
export type IdeaItem = z.infer<typeof IdeaItemSchema>;

export const CatalogV1Schema = z
  .object({
    version: z.literal('catalog.v1'),
    foodKeeperRevision: z.string().trim().min(1),
    ingredients: z.array(IngredientSchema).min(1),
    ideas: z.array(IdeaItemSchema).min(1),
  })
  .superRefine((catalog, ctx) => {
    const ingredientMap = new Map<string, Ingredient>();
    catalog.ingredients.forEach((ing, idx) => {
      if (ingredientMap.has(ing.id)) {
        ctx.addIssue({
          code: 'custom',
          message: `Duplicate ingredient id "${ing.id}".`,
          path: ['ingredients', idx, 'id'],
        });
      } else {
        ingredientMap.set(ing.id, ing);
      }
    });

    for (const basicId of DEFAULT_PANTRY_BASIC_IDS) {
      const found = ingredientMap.get(basicId);
      if (!found || !found.isDefaultPantryBasic) {
        ctx.addIssue({
          code: 'custom',
          message: `Default pantry basic "${basicId}" must exist with isDefaultPantryBasic=true.`,
          path: ['ingredients'],
        });
      }
    }

    const seenIdeaIds = new Set<string>();
    catalog.ideas.forEach((idea, ideaIdx) => {
      if (seenIdeaIds.has(idea.id)) {
        ctx.addIssue({
          code: 'custom',
          message: `Duplicate idea id "${idea.id}".`,
          path: ['ideas', ideaIdx, 'id'],
        });
      } else {
        seenIdeaIds.add(idea.id);
      }

      const expectedAllergens = new Set<AllergenId>();
      let expectedVegetarian = true;
      let expectedVegan = true;

      idea.ingredients.forEach((line, lineIdx) => {
        for (const allergen of line.allergens) {
          expectedAllergens.add(allergen);
        }
        if (!line.dietaryFlags.includes('vegetarian')) {
          expectedVegetarian = false;
        }
        if (!line.dietaryFlags.includes('vegan')) {
          expectedVegan = false;
        }

        if (line.ingredientId) {
          const catalogIng = ingredientMap.get(line.ingredientId);
          if (!catalogIng) {
            ctx.addIssue({
              code: 'custom',
              message: `Unknown ingredientId "${line.ingredientId}" in idea "${idea.id}".`,
              path: ['ideas', ideaIdx, 'ingredients', lineIdx, 'ingredientId'],
            });
          } else {
            for (const allergen of catalogIng.allergens) {
              expectedAllergens.add(allergen);
            }
            if (!catalogIng.dietaryFlags.includes('vegetarian')) {
              expectedVegetarian = false;
            }
            if (!catalogIng.dietaryFlags.includes('vegan')) {
              expectedVegan = false;
            }
            if (
              line.role === 'pantry_basic' &&
              !catalogIng.isDefaultPantryBasic
            ) {
              ctx.addIssue({
                code: 'custom',
                message: `Editable staple or niche item "${catalogIng.id}" must use role "extra_addition" or "hero_leftover", not "pantry_basic".`,
                path: ['ideas', ideaIdx, 'ingredients', lineIdx, 'role'],
              });
            }
          }
        }
      });

      const actualAllergens = new Set(idea.propagatedAllergens);
      if (
        actualAllergens.size !== expectedAllergens.size ||
        [...expectedAllergens].some((a) => !actualAllergens.has(a))
      ) {
        ctx.addIssue({
          code: 'custom',
          message: `Idea "${idea.id}" propagatedAllergens mismatch. Expected [${[...expectedAllergens].sort().join(', ')}], got [${[...actualAllergens].sort().join(', ')}].`,
          path: ['ideas', ideaIdx, 'propagatedAllergens'],
        });
      }

      const expectedDietSet = new Set<DietaryFlag>();
      if (expectedVegetarian) expectedDietSet.add('vegetarian');
      if (expectedVegan) expectedDietSet.add('vegan');

      const actualDietSet = new Set(idea.propagatedDietaryFlags);
      if (
        actualDietSet.size !== expectedDietSet.size ||
        [...expectedDietSet].some((d) => !actualDietSet.has(d))
      ) {
        ctx.addIssue({
          code: 'custom',
          message: `Idea "${idea.id}" propagatedDietaryFlags mismatch. Expected [${[...expectedDietSet].sort().join(', ')}], got [${[...actualDietSet].sort().join(', ')}].`,
          path: ['ideas', ideaIdx, 'propagatedDietaryFlags'],
        });
      }

      idea.swaps.forEach((swap, swapIdx) => {
        if (swap.swapIngredientId) {
          const swapCatalogIng = ingredientMap.get(swap.swapIngredientId);
          if (!swapCatalogIng) {
            ctx.addIssue({
              code: 'custom',
              message: `Unknown swapIngredientId "${swap.swapIngredientId}" in idea "${idea.id}".`,
              path: ['ideas', ideaIdx, 'swaps', swapIdx, 'swapIngredientId'],
            });
          } else {
            const expectedSwapAllergens = new Set(swapCatalogIng.allergens);
            const actualSwapAllergens = new Set(swap.swapAllergens);
            if (
              expectedSwapAllergens.size !== actualSwapAllergens.size ||
              [...expectedSwapAllergens].some(
                (a) => !actualSwapAllergens.has(a),
              )
            ) {
              ctx.addIssue({
                code: 'custom',
                message: `Swap "${swap.swapWithName}" in idea "${idea.id}" swapAllergens mismatch with catalog ingredient "${swap.swapIngredientId}".`,
                path: ['ideas', ideaIdx, 'swaps', swapIdx, 'swapAllergens'],
              });
            }
            const expectedSwapDiets = new Set(swapCatalogIng.dietaryFlags);
            const actualSwapDiets = new Set(swap.swapDietaryFlags);
            if (
              expectedSwapDiets.size !== actualSwapDiets.size ||
              [...expectedSwapDiets].some((d) => !actualSwapDiets.has(d))
            ) {
              ctx.addIssue({
                code: 'custom',
                message: `Swap "${swap.swapWithName}" in idea "${idea.id}" swapDietaryFlags mismatch with catalog ingredient "${swap.swapIngredientId}".`,
                path: ['ideas', ideaIdx, 'swaps', swapIdx, 'swapDietaryFlags'],
              });
            }
          }
        }
      });
    });
  });

export type CatalogV1 = z.infer<typeof CatalogV1Schema>;
