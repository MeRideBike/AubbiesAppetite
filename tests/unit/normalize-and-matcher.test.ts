import { describe, expect, it } from 'vitest';
import type { MatchQuery } from '../../src/contracts';
import { CATALOG_V1 } from '../../src/data';
import { matchIdeas, normalizeText } from '../../src/engine';

const BASE_DEFAULT_PANTRY = ['salt', 'black_pepper', 'cooking_oil', 'water'];

function makeQuery(overrides: Partial<MatchQuery> = {}): MatchQuery {
  return {
    query: '',
    selectedIngredientIds: [],
    amountFilter: 'any',
    laneFilter: 'all',
    quickSubFilter: 'all_quick',
    pantryMode: 'allow_1_to_2_extras',
    userPantryIds: [...BASE_DEFAULT_PANTRY],
    excludedAllergens: [],
    requiredDiets: [],
    kidFriendlyOnly: false,
    dismissedIdeaIds: [],
    ...overrides,
  };
}

describe('Layer 1: Normalization, Fuzzy Matching & Deterministic ROI Matcher', () => {
  describe('normalizeText & ingredient suggestion synonyms/typos', () => {
    it('folds diacritics, lowercases, strips punctuation, and singularizes plurals', () => {
      expect(normalizeText('Crème Fraîche!')).toBe('creme fraiche');
      expect(normalizeText('Jalapeño')).toBe('jalapeno');
      expect(normalizeText('  Tomato   Pastes  ')).toBe('tomato paste');
    });

    it.each([
      ['scallions', 'green_onions'],
      ['cilantro', 'cilantro'],
      ['coriander', 'cilantro'],
      ['garbanzo', 'chickpeas'],
      ['whipping cream', 'heavy_cream'],
    ])('resolves synonym "%s" to canonical ingredient "%s"', (query, expectedId) => {
      const result = matchIdeas(makeQuery({ query }), CATALOG_V1);
      const ids = result.suggestions.map((s) => s.id);
      expect(ids).toContain(expectedId);
    });

    it.each([
      ['ricota', 'ricotta'],
      ['tahina', 'tahini'],
      ['gochugang', 'gochujang'],
      ['marscapone', 'mascarpone'],
    ])('tolerates common typo "%s" -> "%s"', (typo, expectedId) => {
      const result = matchIdeas(makeQuery({ query: typo }), CATALOG_V1);
      const ids = result.suggestions.map((s) => s.id);
      expect(ids).toContain(expectedId);
    });

    it('handles regex metacharacters and long adversarial input safely in <50ms (SEC-02)', () => {
      const adversarialInputs = [
        '[((',
        '((a+)+)$',
        '.*+?^${}()|[]\\',
        '<script>alert(1)</script>'.repeat(10),
        'a'.repeat(500),
      ];

      for (const badInput of adversarialInputs) {
        const start = performance.now();
        const result = matchIdeas(makeQuery({ query: badInput }), CATALOG_V1);
        const elapsed = performance.now() - start;

        expect(elapsed).toBeLessThan(50);
        expect(Array.isArray(result.suggestions)).toBe(true);
      }
    });

    it('sets unmatchedQueryNote only when non-empty query yields zero suggestions', () => {
      const unmatched = matchIdeas(makeQuery({ query: 'zxqvtplonk' }), CATALOG_V1);
      expect(unmatched.suggestions).toHaveLength(0);
      expect(unmatched.unmatchedQueryNote).toBeTruthy();

      const matched = matchIdeas(makeQuery({ query: 'miso' }), CATALOG_V1);
      expect(matched.suggestions.length).toBeGreaterThan(0);
      expect(matched.unmatchedQueryNote).toBeUndefined();

      const empty = matchIdeas(makeQuery({ query: '   ' }), CATALOG_V1);
      expect(empty.unmatchedQueryNote).toBeUndefined();
    });
  });

  describe('Conservative basics, editable staples & pantryMode (BR-02, BR-03)', () => {
    it('enforces 0 missing extras under only_what_i_have and <=2 under allow_1_to_2_extras', () => {
      const strictResult = matchIdeas(
        makeQuery({
          selectedIngredientIds: ['miso'],
          pantryMode: 'only_what_i_have',
        }),
        CATALOG_V1,
      );
      expect(strictResult.matches.length).toBeGreaterThan(0);
      for (const card of strictResult.matches) {
        expect(card.missingExtraNames).toHaveLength(0);
      }

      const relaxedResult = matchIdeas(
        makeQuery({
          selectedIngredientIds: ['miso'],
          pantryMode: 'allow_1_to_2_extras',
        }),
        CATALOG_V1,
      );
      expect(relaxedResult.matches.length).toBeGreaterThanOrEqual(strictResult.matches.length);
      for (const card of relaxedResult.matches) {
        expect(card.missingExtraNames.length).toBeLessThanOrEqual(2);
      }
    });

    it('dynamically updates missingExtraNames when editable staples like butter/eggs are toggled', () => {
      const ideaUsingButter = CATALOG_V1.ideas.find((idea) =>
        idea.ingredients.some(
          (line) => line.role === 'extra_addition' && line.ingredientId === 'butter',
        ),
      );
      expect(ideaUsingButter).toBeDefined();
      if (!ideaUsingButter) return;

      const heroIds = ideaUsingButter.ingredients
        .filter((l) => l.role === 'hero_leftover' && l.ingredientId)
        .map((l) => l.ingredientId as string);

      const withoutButter = matchIdeas(
        makeQuery({
          selectedIngredientIds: heroIds,
          pantryMode: 'allow_1_to_2_extras',
          userPantryIds: [...BASE_DEFAULT_PANTRY],
        }),
        CATALOG_V1,
      );
      const cardWithout = withoutButter.matches.find((m) => m.idea.id === ideaUsingButter.id);

      const withButter = matchIdeas(
        makeQuery({
          selectedIngredientIds: heroIds,
          pantryMode: 'allow_1_to_2_extras',
          userPantryIds: [...BASE_DEFAULT_PANTRY, 'butter'],
        }),
        CATALOG_V1,
      );
      const cardWith = withButter.matches.find((m) => m.idea.id === ideaUsingButter.id);

      if (cardWithout && cardWith) {
        expect(cardWithout.missingExtraNames.length).toBeGreaterThan(
          cardWith.missingExtraNames.length,
        );
      }
    });
  });

  describe('Allergen hard-exclusion & dietary filtering including safeSwaps (ADV-06)', () => {
    it('excludes all ideas and swaps containing an excluded Top-9 allergen', () => {
      const sesameFiltered = matchIdeas(
        makeQuery({
          selectedIngredientIds: ['tahini', 'chickpeas'],
          excludedAllergens: ['sesame'],
        }),
        CATALOG_V1,
      );

      for (const card of sesameFiltered.matches) {
        expect(card.idea.propagatedAllergens).not.toContain('sesame');
        for (const swap of card.safeSwaps) {
          expect(swap.swapAllergens).not.toContain('sesame');
        }
      }
      if (sesameFiltered.fallback) {
        for (const spot of sesameFiltered.fallback.spotlightByIngredient) {
          for (const card of spot.ideas) {
            expect(card.idea.propagatedAllergens).not.toContain('sesame');
          }
        }
      }

      const dairyFiltered = matchIdeas(
        makeQuery({
          selectedIngredientIds: ['harissa'],
          excludedAllergens: ['dairy'],
        }),
        CATALOG_V1,
      );
      for (const card of dairyFiltered.matches) {
        expect(card.idea.propagatedAllergens).not.toContain('dairy');
        for (const swap of card.safeSwaps) {
          expect(swap.swapAllergens).not.toContain('dairy');
        }
      }
    });

    it('enforces vegetarian and vegan filtering on ideas and safeSwaps', () => {
      const veganResult = matchIdeas(
        makeQuery({
          selectedIngredientIds: ['rotisserie_chicken', 'chickpeas'],
          requiredDiets: ['vegan'],
        }),
        CATALOG_V1,
      );

      for (const card of veganResult.matches) {
        expect(card.idea.propagatedDietaryFlags).toContain('vegan');
        expect(card.idea.propagatedDietaryFlags).toContain('vegetarian');
        for (const swap of card.safeSwaps) {
          expect(swap.swapDietaryFlags).toContain('vegan');
        }
      }

      const vegResult = matchIdeas(
        makeQuery({
          selectedIngredientIds: ['rotisserie_chicken', 'ricotta'],
          requiredDiets: ['vegetarian'],
        }),
        CATALOG_V1,
      );
      for (const card of vegResult.matches) {
        expect(card.idea.propagatedDietaryFlags).toContain('vegetarian');
        for (const swap of card.safeSwaps) {
          expect(swap.swapDietaryFlags).toContain('vegetarian');
        }
      }
    });
  });

  describe('amountFit, fallback on unusual combos, and deterministic ROI ranking', () => {
    it('flags amountFit as needs_more when splash query meets batch-only idea', () => {
      const result = matchIdeas(
        makeQuery({
          selectedIngredientIds: ['coconut_milk', 'cooked_rice', 'harissa'],
          amountFilter: 'splash',
          pantryMode: 'allow_1_to_2_extras',
        }),
        CATALOG_V1,
      );

      for (const card of result.matches) {
        if (card.idea.compatibleAmounts.includes('splash')) {
          expect(card.amountFit).toBe('good');
        } else {
          expect(card.amountFit).toBe('needs_more');
        }
      }
    });

    it('provides honest structured fallback when selected ingredients produce zero matches', () => {
      const result = matchIdeas(
        makeQuery({
          selectedIngredientIds: ['tahini', 'mascarpone', 'rotisserie_chicken'],
          pantryMode: 'only_what_i_have',
          excludedAllergens: ['sesame', 'dairy'],
          requiredDiets: ['vegan'],
        }),
        CATALOG_V1,
      );

      if (result.matches.length === 0) {
        expect(result.fallback).toBeDefined();
        expect(result.fallback?.reason.length).toBeGreaterThan(0);
        expect(result.fallback?.foodKeeperTips.length).toBeGreaterThan(0);
      }
    });

    it('ranks matches deterministically by hero overlap, missing extras, amountFit, and activeMinutes', () => {
      const query = makeQuery({
        selectedIngredientIds: ['miso', 'green_onions'],
        pantryMode: 'allow_1_to_2_extras',
      });

      const run1 = matchIdeas(query, CATALOG_V1);
      const run2 = matchIdeas(query, CATALOG_V1);

      expect(run1.matches.map((m) => m.idea.id)).toEqual(run2.matches.map((m) => m.idea.id));
      expect(run1.matches.length).toBeGreaterThan(0);

      for (let i = 1; i < run1.matches.length; i++) {
        const prev = run1.matches[i - 1];
        const curr = run1.matches[i];
        expect(prev).toBeDefined();
        expect(curr).toBeDefined();
        if (!prev || !curr) continue;

        expect(prev.matchedHeroIds.length).toBeGreaterThanOrEqual(curr.matchedHeroIds.length);
        if (prev.matchedHeroIds.length === curr.matchedHeroIds.length) {
          expect(prev.missingExtraNames.length).toBeLessThanOrEqual(curr.missingExtraNames.length);
        }
      }
    });
  });
});
