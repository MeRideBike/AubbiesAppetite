import {
  LaneFilterSchema,
  PantryModeSchema,
  type CatalogV1,
  type LaneFilter,
  type PantryMode,
} from '../contracts/index.ts';
import { CATALOG_V1 } from '../data/index.ts';

const MAX_SHARE_QUERY_LENGTH = 512;
const MAX_SHARE_INGREDIENTS = 10;
const INGREDIENT_TOKEN_REGEX = /^[a-z0-9_]{2,40}$/;
const DANGEROUS_TOKENS = new Set(['__proto__', 'constructor', 'prototype']);

export interface ParsedShareUrl {
  ingredientIds: string[];
  laneFilter?: LaneFilter;
  pantryMode?: PantryMode;
}

export function parseShareUrl(
  search: string,
  catalog: CatalogV1 = CATALOG_V1,
): ParsedShareUrl {
  if (
    typeof search !== 'string' ||
    search.length === 0 ||
    search.length > MAX_SHARE_QUERY_LENGTH
  ) {
    return { ingredientIds: [] };
  }

  const validIngredientIds = new Set(catalog.ingredients.map((ing) => ing.id));
  const rawQuery = search.startsWith('?') ? search.slice(1) : search;
  const params = new URLSearchParams(rawQuery);

  const ingredientIds: string[] = [];
  const seen = new Set<string>();
  const rawItems = params.get('i');
  if (rawItems) {
    for (const part of rawItems.split(',')) {
      const token = part.trim();
      if (
        !INGREDIENT_TOKEN_REGEX.test(token) ||
        DANGEROUS_TOKENS.has(token) ||
        !validIngredientIds.has(token) ||
        seen.has(token)
      ) {
        continue;
      }
      seen.add(token);
      ingredientIds.push(token);
      if (ingredientIds.length >= MAX_SHARE_INGREDIENTS) {
        break;
      }
    }
  }

  const laneParam = params.get('lane');
  const laneParsed = laneParam
    ? LaneFilterSchema.safeParse(laneParam)
    : { success: false as const };

  const pantryParam = params.get('pantry');
  const pantryParsed = pantryParam
    ? PantryModeSchema.safeParse(pantryParam)
    : { success: false as const };

  return {
    ingredientIds,
    ...(laneParsed.success ? { laneFilter: laneParsed.data } : {}),
    ...(pantryParsed.success ? { pantryMode: pantryParsed.data } : {}),
  };
}

export interface BuildShareUrlInput {
  ingredientIds?: readonly string[];
  selectedIngredientIds?: readonly string[];
  laneFilter?: LaneFilter;
  pantryMode?: PantryMode;
}

export function buildShareUrl(input: BuildShareUrlInput): string {
  const params = new URLSearchParams();
  const cleanIds: string[] = [];
  const seen = new Set<string>();
  const sourceIds = input.ingredientIds ?? input.selectedIngredientIds ?? [];

  for (const id of sourceIds) {
    const token = id.trim();
    if (
      !INGREDIENT_TOKEN_REGEX.test(token) ||
      DANGEROUS_TOKENS.has(token) ||
      seen.has(token)
    ) {
      continue;
    }
    seen.add(token);
    cleanIds.push(token);
    if (cleanIds.length >= MAX_SHARE_INGREDIENTS) {
      break;
    }
  }

  if (cleanIds.length > 0) {
    params.set('i', cleanIds.join(','));
  }
  if (input.laneFilter) {
    params.set('lane', input.laneFilter);
  }
  if (input.pantryMode) {
    params.set('pantry', input.pantryMode);
  }

  const serialized = params.toString();
  return serialized.length > 0 ? `?${serialized}` : '';
}
