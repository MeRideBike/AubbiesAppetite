import {
  type AllergenId,
  type AmountBucket,
  type AmountFilter,
  type AmountFit,
  type CatalogV1,
  type CountsByLane,
  type DietaryFlag,
  type IdeaItem,
  type Ingredient,
  type MatchFallback,
  type MatchQuery,
  type MatchResult,
  type MatchedIdeaCard,
  type SwapRule,
} from '../contracts/index.ts';
import { CATALOG_V1 } from '../data/index.ts';
import { findIngredientSuggestions } from './normalize.ts';

function getEffectiveRequiredDiets(
  requiredDiets: readonly DietaryFlag[],
): DietaryFlag[] {
  const set = new Set<DietaryFlag>(requiredDiets);
  if (set.has('vegan')) {
    set.add('vegetarian');
  }
  return [...set];
}

function isIdeaSafeForUser(
  idea: IdeaItem,
  excludedAllergens: ReadonlySet<AllergenId>,
  effectiveDiets: readonly DietaryFlag[],
  dismissedIds: ReadonlySet<string>,
  kidFriendlyOnly: boolean,
): boolean {
  if (dismissedIds.has(idea.id)) {
    return false;
  }
  if (kidFriendlyOnly && !idea.kidFriendly) {
    return false;
  }
  for (const allergen of idea.propagatedAllergens) {
    if (excludedAllergens.has(allergen)) {
      return false;
    }
  }
  for (const diet of effectiveDiets) {
    if (!idea.propagatedDietaryFlags.includes(diet)) {
      return false;
    }
  }
  return true;
}

function filterSafeSwaps(
  swaps: readonly SwapRule[],
  excludedAllergens: ReadonlySet<AllergenId>,
  effectiveDiets: readonly DietaryFlag[],
): SwapRule[] {
  return swaps.filter((swap) => {
    for (const allergen of swap.swapAllergens) {
      if (excludedAllergens.has(allergen)) {
        return false;
      }
    }
    for (const diet of effectiveDiets) {
      if (!swap.swapDietaryFlags.includes(diet)) {
        return false;
      }
    }
    return true;
  });
}

export function getAmountFit(
  compatibleAmounts: readonly AmountBucket[],
  amountFilter: AmountFilter = 'any',
): AmountFit {
  if (amountFilter === 'splash' && !compatibleAmounts.includes('splash')) {
    return 'needs_more';
  }
  if (
    amountFilter === 'half' &&
    compatibleAmounts.length === 1 &&
    compatibleAmounts[0] === 'full'
  ) {
    return 'needs_more';
  }
  return 'good';
}

export function getAmountBadgeLabel(
  compatibleAmounts: readonly AmountBucket[],
  amountFilter: AmountFilter = 'any',
): string {
  void amountFilter;
  if (
    compatibleAmounts.includes('splash') &&
    compatibleAmounts.includes('full')
  ) {
    return 'Flexible amount';
  }
  if (compatibleAmounts.includes('splash')) {
    return 'Works with 1–3 tbsp';
  }
  if (compatibleAmounts.includes('half')) {
    return 'Works with ~1/2 cup+';
  }
  return 'Batch-sized (needs ~1 cup+)';
}

function computeAmountFit(
  idea: IdeaItem,
  amountFilter: MatchQuery['amountFilter'],
): { amountFit: AmountFit; amountBadgeLabel: string } {
  return {
    amountFit: getAmountFit(idea.compatibleAmounts, amountFilter),
    amountBadgeLabel: getAmountBadgeLabel(idea.compatibleAmounts, amountFilter),
  };
}

function evaluateIdeaCard(
  idea: IdeaItem,
  selectedSet: ReadonlySet<string>,
  userPantrySet: ReadonlySet<string>,
  excludedAllergens: ReadonlySet<AllergenId>,
  effectiveDiets: readonly DietaryFlag[],
  amountFilter: MatchQuery['amountFilter'],
): MatchedIdeaCard {
  const matchedHeroIds: string[] = [];
  const seenHeroIds = new Set<string>();
  const assumedBasicNames: string[] = [];
  const missingExtraNames: string[] = [];

  for (const line of idea.ingredients) {
    const ingId = line.ingredientId;
    if (ingId && selectedSet.has(ingId)) {
      if (!seenHeroIds.has(ingId)) {
        seenHeroIds.add(ingId);
        matchedHeroIds.push(ingId);
      }
      continue;
    }

    if (
      line.role === 'pantry_basic' ||
      (ingId !== undefined && userPantrySet.has(ingId))
    ) {
      assumedBasicNames.push(line.displayName);
      continue;
    }

    missingExtraNames.push(line.displayName);
  }

  const { amountFit, amountBadgeLabel } = computeAmountFit(idea, amountFilter);
  const safeSwaps = filterSafeSwaps(
    idea.swaps,
    excludedAllergens,
    effectiveDiets,
  );

  const roiScore =
    matchedHeroIds.length * 100 -
    missingExtraNames.length * 25 +
    (amountFit === 'good' ? 15 : 0) +
    (idea.lane !== 'meal' ? 8 : 0) -
    idea.activeMinutes * 0.2;

  return {
    idea,
    matchedHeroIds,
    assumedBasicNames,
    missingExtraNames,
    amountFit,
    amountBadgeLabel,
    safeSwaps,
    roiScore: Number(roiScore.toFixed(2)),
  };
}

function compareMatchedCards(
  a: MatchedIdeaCard,
  b: MatchedIdeaCard,
  amountFilter: MatchQuery['amountFilter'],
): number {
  if (b.matchedHeroIds.length !== a.matchedHeroIds.length) {
    return b.matchedHeroIds.length - a.matchedHeroIds.length;
  }
  if (a.missingExtraNames.length !== b.missingExtraNames.length) {
    return a.missingExtraNames.length - b.missingExtraNames.length;
  }
  const aGood = a.amountFit === 'good' ? 1 : 0;
  const bGood = b.amountFit === 'good' ? 1 : 0;
  if (bGood !== aGood) {
    return bGood - aGood;
  }
  const aQuickForSplash =
    amountFilter === 'splash' && a.idea.lane !== 'meal' ? 1 : 0;
  const bQuickForSplash =
    amountFilter === 'splash' && b.idea.lane !== 'meal' ? 1 : 0;
  if (bQuickForSplash !== aQuickForSplash) {
    return bQuickForSplash - aQuickForSplash;
  }
  if (a.idea.activeMinutes !== b.idea.activeMinutes) {
    return a.idea.activeMinutes - b.idea.activeMinutes;
  }
  if (a.idea.id < b.idea.id) return -1;
  if (a.idea.id > b.idea.id) return 1;
  return 0;
}

function buildFallback(
  query: MatchQuery,
  safeIdeas: readonly IdeaItem[],
  ingredientById: ReadonlyMap<string, Ingredient>,
  userPantrySet: ReadonlySet<string>,
  excludedAllergens: ReadonlySet<AllergenId>,
  effectiveDiets: readonly DietaryFlag[],
): MatchFallback {
  const selectedIngredients: Ingredient[] = [];
  for (const id of query.selectedIngredientIds) {
    const ing = ingredientById.get(id);
    if (ing) selectedIngredients.push(ing);
  }

  const spotlightByIngredient = selectedIngredients
    .map((ingredient) => {
      const singleSet = new Set<string>([ingredient.id]);
      const cards = safeIdeas
        .map((idea) =>
          evaluateIdeaCard(
            idea,
            singleSet,
            userPantrySet,
            excludedAllergens,
            effectiveDiets,
            query.amountFilter,
          ),
        )
        .filter((card) => card.matchedHeroIds.length > 0)
        .sort((a, b) => compareMatchedCards(a, b, query.amountFilter))
        .slice(0, 3);

      return { ingredient, ideas: cards };
    })
    .filter((entry) => entry.ideas.length > 0);

  const selectedSet = new Set(query.selectedIngredientIds);
  const relaxedExtraIdeas = safeIdeas
    .map((idea) =>
      evaluateIdeaCard(
        idea,
        selectedSet,
        userPantrySet,
        excludedAllergens,
        effectiveDiets,
        query.amountFilter,
      ),
    )
    .filter(
      (card) =>
        card.matchedHeroIds.length > 0 && card.missingExtraNames.length <= 2,
    )
    .sort((a, b) => compareMatchedCards(a, b, query.amountFilter))
    .slice(0, 4);

  const foodKeeperTips = selectedIngredients.map((ingredient) => ({
    ingredient,
    guidance: ingredient.foodKeeper,
  }));

  let reason =
    'No exact match combined all selected ingredients with your current filters.';
  if (query.excludedAllergens.length > 0 || query.requiredDiets.length > 0) {
    reason =
      'Your allergen or dietary settings excluded combinations with the selected ingredients. Check the safe spotlights and storage tips below.';
  } else if (query.pantryMode === 'only_what_i_have') {
    reason =
      'No idea matched using only your checked pantry items. Try "+1–2 easy extras" or explore individual ingredient spotlights below.';
  } else if (query.laneFilter !== 'all') {
    reason =
      'No ideas matched in this specific tab with your current filters. Try switching to All or exploring individual spotlights below.';
  }

  return {
    reason,
    spotlightByIngredient,
    relaxedExtraIdeas,
    foodKeeperTips,
  };
}

export function matchIdeas(
  query: MatchQuery,
  catalog: CatalogV1 = CATALOG_V1,
): MatchResult {
  const ingredientById = new Map<string, Ingredient>(
    catalog.ingredients.map((ing) => [ing.id, ing]),
  );

  const { suggestions, matchedSelectedOnly } = findIngredientSuggestions(
    query.query,
    catalog.ingredients,
    query.selectedIngredientIds,
    8,
  );

  let unmatchedQueryNote: string | undefined;
  if (query.query.trim().length > 0 && suggestions.length === 0) {
    unmatchedQueryNote = matchedSelectedOnly
      ? 'That ingredient is already selected — pick another item or clear the search.'
      : 'No matching ingredient found in our local catalog. Try a simpler name (e.g., "yogurt", "chili paste", or "herbs") or tap a quick chip below.';
  }

  const selectedSet = new Set(query.selectedIngredientIds);
  const userPantrySet = new Set(query.userPantryIds);
  const excludedAllergens = new Set(query.excludedAllergens);
  const dismissedIds = new Set(query.dismissedIdeaIds);
  const effectiveDiets = getEffectiveRequiredDiets(query.requiredDiets);

  // Steps 3–5: Hard-exclude unsafe allergens/diets, dismissed ideas, kid-friendly filter
  const safeIdeas = catalog.ideas.filter((idea) =>
    isIdeaSafeForUser(
      idea,
      excludedAllergens,
      effectiveDiets,
      dismissedIds,
      query.kidFriendlyOnly,
    ),
  );

  // Steps 6–8: Partition ingredients, enforce selected overlap & pantryMode, score amountFit
  const maxMissingExtras =
    query.pantryMode === 'only_what_i_have' ? 0 : 2;

  const eligibleCards = safeIdeas
    .map((idea) =>
      evaluateIdeaCard(
        idea,
        selectedSet,
        userPantrySet,
        excludedAllergens,
        effectiveDiets,
        query.amountFilter,
      ),
    )
    .filter((card) => {
      if (selectedSet.size > 0 && card.matchedHeroIds.length === 0) {
        return false;
      }
      return card.missingExtraNames.length <= maxMissingExtras;
    });

  // Step 9: Compute accurate lane counts before applying laneFilter / quickSubFilter
  const countsByLane: CountsByLane = {
    all: eligibleCards.length,
    quick: 0,
    pivot: 0,
    preserve: 0,
    meal: 0,
  };

  for (const card of eligibleCards) {
    if (card.idea.lane === 'pivot') {
      countsByLane.pivot += 1;
      countsByLane.quick += 1;
    } else if (card.idea.lane === 'preserve') {
      countsByLane.preserve += 1;
      countsByLane.quick += 1;
    } else {
      countsByLane.meal += 1;
    }
  }

  // Step 10: Apply laneFilter & quickSubFilter
  const laneFilteredCards = eligibleCards.filter((card) => {
    if (query.laneFilter === 'meal') {
      return card.idea.lane === 'meal';
    }
    if (query.laneFilter === 'quick') {
      if (card.idea.lane === 'meal') return false;
      if (query.quickSubFilter === 'pivot') {
        return card.idea.lane === 'pivot';
      }
      if (query.quickSubFilter === 'preserve') {
        return card.idea.lane === 'preserve';
      }
      return true;
    }
    return true;
  });

  // Step 11: Deterministic ranking
  const matches = [...laneFilteredCards].sort((a, b) =>
    compareMatchedCards(a, b, query.amountFilter),
  );

  // Step 12: Structured fallback when selected ingredients yield 0 matches
  const fallback =
    selectedSet.size > 0 && matches.length === 0
      ? buildFallback(
          query,
          safeIdeas,
          ingredientById,
          userPantrySet,
          excludedAllergens,
          effectiveDiets,
        )
      : undefined;

  return {
    matches,
    suggestions,
    countsByLane,
    ...(fallback ? { fallback } : {}),
    ...(unmatchedQueryNote ? { unmatchedQueryNote } : {}),
  };
}
