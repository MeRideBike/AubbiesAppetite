import { z } from 'zod';
import {
  AllergenIdSchema,
  AmountBucketSchema,
  DietaryFlagSchema,
  FoodSafetyGuidanceSchema,
  IdeaItemSchema,
  IngredientSchema,
  SwapRuleSchema,
} from './catalog.ts';

export const LANE_FILTERS = ['all', 'quick', 'meal'] as const;
export const LaneFilterSchema = z.enum(LANE_FILTERS);
export type LaneFilter = z.infer<typeof LaneFilterSchema>;

export const QUICK_SUB_FILTERS = ['all_quick', 'pivot', 'preserve'] as const;
export const QuickSubFilterSchema = z.enum(QUICK_SUB_FILTERS);
export type QuickSubFilter = z.infer<typeof QuickSubFilterSchema>;

export const PANTRY_MODES = [
  'only_what_i_have',
  'allow_1_to_2_extras',
] as const;
export const PantryModeSchema = z.enum(PANTRY_MODES);
export type PantryMode = z.infer<typeof PantryModeSchema>;

export const AMOUNT_FITS = ['good', 'needs_more'] as const;
export const AmountFitSchema = z.enum(AMOUNT_FITS);
export type AmountFit = z.infer<typeof AmountFitSchema>;

export const AMOUNT_FILTER_VALUES = ['any', 'splash', 'half', 'full'] as const;
export const AmountFilterSchema = z.enum(AMOUNT_FILTER_VALUES);
export type AmountFilter = z.infer<typeof AmountFilterSchema>;

const INGREDIENT_ID_REGEX = /^[a-z0-9_]{2,40}$/;
const IDEA_ID_REGEX = /^[a-z0-9-]{3,64}$/;

export const MatchQuerySchema = z.object({
  query: z.string().trim().max(60),
  selectedIngredientIds: z
    .array(z.string().regex(INGREDIENT_ID_REGEX))
    .max(15)
    .refine((ids) => new Set(ids).size === ids.length, {
      message: 'selectedIngredientIds must be unique.',
    }),
  amountFilter: z.union([z.literal('any'), AmountBucketSchema]),
  laneFilter: LaneFilterSchema,
  quickSubFilter: QuickSubFilterSchema,
  pantryMode: PantryModeSchema,
  userPantryIds: z.array(z.string().regex(INGREDIENT_ID_REGEX)).max(100),
  excludedAllergens: z.array(AllergenIdSchema).max(9),
  requiredDiets: z.array(DietaryFlagSchema).max(2),
  kidFriendlyOnly: z.boolean(),
  dismissedIdeaIds: z.array(z.string().regex(IDEA_ID_REGEX)).max(200),
});
export type MatchQuery = z.infer<typeof MatchQuerySchema>;

export const MatchedIdeaCardSchema = z.object({
  idea: IdeaItemSchema,
  matchedHeroIds: z.array(z.string().regex(INGREDIENT_ID_REGEX)),
  assumedBasicNames: z.array(z.string()),
  missingExtraNames: z.array(z.string()),
  amountFit: AmountFitSchema,
  amountBadgeLabel: z.string().min(1),
  safeSwaps: z.array(SwapRuleSchema),
  roiScore: z.number().finite(),
});
export type MatchedIdeaCard = z.infer<typeof MatchedIdeaCardSchema>;

export const FallbackSpotlightSchema = z.object({
  ingredient: IngredientSchema,
  ideas: z.array(MatchedIdeaCardSchema),
});
export type FallbackSpotlight = z.infer<typeof FallbackSpotlightSchema>;

export const FallbackFoodKeeperTipSchema = z.object({
  ingredient: IngredientSchema,
  guidance: FoodSafetyGuidanceSchema,
});
export type FallbackFoodKeeperTip = z.infer<typeof FallbackFoodKeeperTipSchema>;

export const MatchFallbackSchema = z.object({
  reason: z.string().min(1),
  spotlightByIngredient: z.array(FallbackSpotlightSchema),
  relaxedExtraIdeas: z.array(MatchedIdeaCardSchema),
  foodKeeperTips: z.array(FallbackFoodKeeperTipSchema),
});
export type MatchFallback = z.infer<typeof MatchFallbackSchema>;

export const CountsByLaneSchema = z.object({
  all: z.number().int().nonnegative(),
  quick: z.number().int().nonnegative(),
  pivot: z.number().int().nonnegative(),
  preserve: z.number().int().nonnegative(),
  meal: z.number().int().nonnegative(),
});
export type CountsByLane = z.infer<typeof CountsByLaneSchema>;

export const MatchResultSchema = z.object({
  matches: z.array(MatchedIdeaCardSchema),
  suggestions: z.array(IngredientSchema).max(8),
  countsByLane: CountsByLaneSchema,
  fallback: MatchFallbackSchema.optional(),
  unmatchedQueryNote: z.string().min(1).optional(),
});
export type MatchResult = z.infer<typeof MatchResultSchema>;
