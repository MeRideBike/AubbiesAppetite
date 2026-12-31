import {
  UserLocalStateSchema,
  type CatalogV1,
  type UserLocalState,
} from '../contracts/index.ts';
import { CATALOG_V1 } from '../data/index.ts';

export const STORAGE_KEY = 'aubbies_appetite_state_v1';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function hasDangerousKeys(value: unknown, depth = 0): boolean {
  if (depth > 20 || value === null || typeof value !== 'object') {
    return false;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      if (hasDangerousKeys(item, depth + 1)) {
        return true;
      }
    }
    return false;
  }

  const ownNames = Object.getOwnPropertyNames(value);
  for (const key of ownNames) {
    if (DANGEROUS_KEYS.has(key)) {
      return true;
    }
    const child = (value as Record<string, unknown>)[key];
    if (hasDangerousKeys(child, depth + 1)) {
      return true;
    }
  }
  return false;
}

export function safeJsonParse(raw: string): { ok: true; value: unknown } | { ok: false } {
  try {
    let sawDangerousKey = false;
    const parsed: unknown = JSON.parse(raw, (key, val: unknown) => {
      if (DANGEROUS_KEYS.has(key)) {
        sawDangerousKey = true;
      }
      return val;
    });
    if (sawDangerousKey || hasDangerousKeys(parsed)) {
      return { ok: false };
    }
    return { ok: true, value: parsed };
  } catch {
    return { ok: false };
  }
}

function dedupeStrings(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const val of values) {
    if (!seen.has(val)) {
      seen.add(val);
      result.push(val);
    }
  }
  return result;
}

export function sanitizeLocalState(
  state: UserLocalState,
  catalog: CatalogV1 = CATALOG_V1,
): UserLocalState {
  const validIngredientIds = new Set(catalog.ingredients.map((ing) => ing.id));
  const validIdeaIds = new Set(catalog.ideas.map((idea) => idea.id));

  const checkedStepsByIdea: Record<string, string[]> = {};
  for (const [ideaId, keys] of Object.entries(state.checkedStepsByIdea)) {
    if (!validIdeaIds.has(ideaId) || DANGEROUS_KEYS.has(ideaId)) {
      continue;
    }
    checkedStepsByIdea[ideaId] = dedupeStrings(keys);
  }

  return {
    schemaVersion: 1,
    pantryStapleIds: dedupeStrings(
      state.pantryStapleIds.filter((id) => validIngredientIds.has(id)),
    ),
    excludedAllergens: dedupeStrings(state.excludedAllergens) as UserLocalState['excludedAllergens'],
    requiredDiets: dedupeStrings(state.requiredDiets) as UserLocalState['requiredDiets'],
    savedIdeaIds: dedupeStrings(
      state.savedIdeaIds.filter((id) => validIdeaIds.has(id)),
    ),
    rescuedIdeaIds: dedupeStrings(
      state.rescuedIdeaIds.filter((id) => validIdeaIds.has(id)),
    ),
    dismissedIdeaIds: dedupeStrings(
      state.dismissedIdeaIds.filter((id) => validIdeaIds.has(id)),
    ),
    checkedStepsByIdea,
    updatedAt: state.updatedAt,
  };
}

export function getDefaultLocalState(
  catalog: CatalogV1 = CATALOG_V1,
): UserLocalState {
  const defaultPantryIds = catalog.ingredients
    .filter((ing) => ing.isDefaultPantryBasic || ing.isEditablePantryStaple)
    .map((ing) => ing.id);

  return {
    schemaVersion: 1,
    pantryStapleIds: defaultPantryIds,
    excludedAllergens: [],
    requiredDiets: [],
    savedIdeaIds: [],
    rescuedIdeaIds: [],
    dismissedIdeaIds: [],
    checkedStepsByIdea: {},
    updatedAt: new Date().toISOString(),
  };
}

export interface LoadLocalStateResult {
  state: UserLocalState;
  warning?: string;
}

export function loadLocalState(
  catalog: CatalogV1 = CATALOG_V1,
): LoadLocalStateResult {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { state: getDefaultLocalState(catalog) };
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw || raw.trim().length === 0) {
      return { state: getDefaultLocalState(catalog) };
    }

    const jsonResult = safeJsonParse(raw);
    if (!jsonResult.ok) {
      return {
        state: getDefaultLocalState(catalog),
        warning:
          'Saved kitchen preferences were corrupted and safely reset to defaults.',
      };
    }

    const parsed = UserLocalStateSchema.safeParse(jsonResult.value);
    if (!parsed.success) {
      return {
        state: getDefaultLocalState(catalog),
        warning:
          'Saved kitchen preferences did not match the current format and were safely reset.',
      };
    }

    return {
      state: sanitizeLocalState(parsed.data, catalog),
    };
  } catch {
    return {
      state: getDefaultLocalState(catalog),
      warning:
        'Browser storage could not be accessed; using temporary defaults for this session.',
    };
  }
}

export function saveLocalState(state: UserLocalState): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    const parsed = UserLocalStateSchema.safeParse(state);
    if (!parsed.success) {
      return false;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed.data));
    return true;
  } catch {
    return false;
  }
}
