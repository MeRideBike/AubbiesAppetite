import type { Ingredient } from '../contracts/index.ts';

const MAX_NORMALIZED_LENGTH = 60;
const MAX_EDIT_LENGTH = 60;

// Static regex literals only (no `new RegExp(...)` per SEC-02 / eslint policy)
const COMBINING_MARKS_REGEX = /[\u0300-\u036f]/g;
const NON_ALNUM_REGEX = /[^a-z0-9]+/g;
const MULTI_SPACE_REGEX = /\s+/g;

function singularizeToken(token: string): string {
  if (token.length > 4 && token.endsWith('ies')) {
    return `${token.slice(0, -3)}y`;
  }
  if (
    token.length > 3 &&
    token.endsWith('s') &&
    !token.endsWith('ss') &&
    !token.endsWith('us') &&
    !token.endsWith('is')
  ) {
    return token.slice(0, -1);
  }
  return token;
}

/**
 * Normalizes ingredient / search text deterministically without dynamic RegExp:
 * 1. Unicode NFD diacritic folding
 * 2. Lowercase
 * 3. Strip non-alphanumeric punctuation to single collapsed spaces
 * 4. Basic English plural singularization (`ies -> y`, trailing `s` on tokens > 3 chars)
 * 5. Safely bounded to 60 characters
 */
export function normalizeText(input: string): string {
  if (typeof input !== 'string' || input.length === 0) {
    return '';
  }

  // Cap raw input early so pathological 500+ char strings stay O(1) bounded
  const boundedInput = input.slice(0, 120);

  const folded = boundedInput
    .normalize('NFD')
    .replace(COMBINING_MARKS_REGEX, '')
    .toLowerCase()
    .replace(NON_ALNUM_REGEX, ' ')
    .replace(MULTI_SPACE_REGEX, ' ')
    .trim();

  if (folded.length === 0) {
    return '';
  }

  const tokens = folded.split(' ').map(singularizeToken);
  const joined = tokens.join(' ').trim();

  return joined.slice(0, MAX_NORMALIZED_LENGTH).trim();
}

/**
 * Bounded Optimal String Alignment (restricted Damerau-Levenshtein) distance.
 * Linear in `a.length * b.length` capped at 60x60 = 3600 cells (< 0.1ms worst-case).
 */
export function damerauLevenshtein(
  source: string,
  target: string,
  maxDistance = 2,
): number {
  const a = source.slice(0, MAX_EDIT_LENGTH);
  const b = target.slice(0, MAX_EDIT_LENGTH);

  const lenA = a.length;
  const lenB = b.length;

  if (a === b) return 0;
  if (Math.abs(lenA - lenB) > maxDistance) return maxDistance + 1;
  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;

  const cols = lenB + 1;
  const matrix = new Int32Array((lenA + 1) * cols);

  for (let i = 0; i <= lenA; i += 1) {
    matrix[i * cols] = i;
  }
  for (let j = 0; j <= lenB; j += 1) {
    matrix[j] = j;
  }

  for (let i = 1; i <= lenA; i += 1) {
    const charA = a.charCodeAt(i - 1);

    for (let j = 1; j <= lenB; j += 1) {
      const charB = b.charCodeAt(j - 1);
      const cost = charA === charB ? 0 : 1;

      const del = (matrix[(i - 1) * cols + j] ?? 0) + 1;
      const ins = (matrix[i * cols + (j - 1)] ?? 0) + 1;
      const sub = (matrix[(i - 1) * cols + (j - 1)] ?? 0) + cost;

      let best = del < ins ? del : ins;
      if (sub < best) best = sub;

      if (
        i > 1 &&
        j > 1 &&
        charA === b.charCodeAt(j - 2) &&
        a.charCodeAt(i - 2) === charB
      ) {
        const trans = (matrix[(i - 2) * cols + (j - 2)] ?? 0) + cost;
        if (trans < best) best = trans;
      }

      matrix[i * cols + j] = best;
    }
  }

  return matrix[lenA * cols + lenB] ?? maxDistance + 1;
}

function getAllowedTypoDistance(tokenLength: number): number {
  if (tokenLength >= 7) return 2;
  if (tokenLength >= 4) return 1;
  return 0;
}

function scoreCandidateString(
  normalizedQuery: string,
  queryTokens: readonly string[],
  candidateRaw: string,
  baseBoost: number,
): number {
  const candidate = normalizeText(candidateRaw);
  if (candidate.length === 0 || normalizedQuery.length === 0) {
    return 0;
  }

  if (candidate === normalizedQuery) {
    return 1000 + baseBoost;
  }

  if (candidate.startsWith(normalizedQuery)) {
    const lengthPenalty = Math.min(80, candidate.length - normalizedQuery.length);
    return 860 + baseBoost - lengthPenalty;
  }

  const candidateTokens = candidate.split(' ');

  // Token prefix match (e.g., "cream" matching "whipping cream" or "heavy cream")
  for (const token of candidateTokens) {
    if (token === normalizedQuery) {
      return 820 + baseBoost;
    }
    if (normalizedQuery.length >= 2 && token.startsWith(normalizedQuery)) {
      return 740 + baseBoost - Math.min(40, token.length - normalizedQuery.length);
    }
  }

  // Substring match for queries >= 3 chars
  if (normalizedQuery.length >= 3 && candidate.includes(normalizedQuery)) {
    return 650 + baseBoost;
  }

  // Multi-word token containment
  if (
    queryTokens.length > 1 &&
    queryTokens.every((qt) =>
      candidateTokens.some(
        (ct) => ct === qt || (qt.length >= 3 && ct.startsWith(qt)),
      ),
    )
  ) {
    return 700 + baseBoost;
  }

  // Bounded typo tolerance for words >= 4 chars
  const fullAllowed = getAllowedTypoDistance(
    Math.max(normalizedQuery.length, candidate.length),
  );
  if (fullAllowed > 0 && normalizedQuery.length >= 4) {
    const dist = damerauLevenshtein(normalizedQuery, candidate, fullAllowed);
    if (dist <= fullAllowed) {
      return 520 + baseBoost - dist * 110;
    }
  }

  if (queryTokens.length === 1 && normalizedQuery.length >= 4) {
    const singleQuery = queryTokens[0] ?? '';
    const tokenAllowed = getAllowedTypoDistance(singleQuery.length);
    if (tokenAllowed > 0) {
      let bestTokenScore = 0;
      for (const ct of candidateTokens) {
        if (ct.length < 4) continue;
        const dist = damerauLevenshtein(singleQuery, ct, tokenAllowed);
        if (dist <= tokenAllowed) {
          const score = 460 + baseBoost - dist * 110;
          if (score > bestTokenScore) bestTokenScore = score;
        }
      }
      if (bestTokenScore > 0) return bestTokenScore;
    }
  }

  return 0;
}

export function scoreIngredientMatch(
  rawQuery: string,
  ingredient: Ingredient,
): number {
  const normalizedQuery = normalizeText(rawQuery);
  if (normalizedQuery.length === 0) {
    return 0;
  }

  const queryTokens = normalizedQuery.split(' ').filter((t) => t.length > 0);
  const nicheBonus = ingredient.isNicheOrphan ? 20 : 0;

  let bestScore = scoreCandidateString(
    normalizedQuery,
    queryTokens,
    ingredient.name,
    30 + nicheBonus,
  );

  const idLabel = ingredient.id.replaceAll('_', ' ');
  const idScore = scoreCandidateString(
    normalizedQuery,
    queryTokens,
    idLabel,
    20 + nicheBonus,
  );
  if (idScore > bestScore) bestScore = idScore;

  for (const alias of ingredient.aliases) {
    const aliasScore = scoreCandidateString(
      normalizedQuery,
      queryTokens,
      alias,
      10 + nicheBonus,
    );
    if (aliasScore > bestScore) {
      bestScore = aliasScore;
    }
  }

  return bestScore;
}

export function findIngredientSuggestions(
  query: string,
  ingredients: readonly Ingredient[],
  selectedIngredientIds: readonly string[],
  limit = 8,
): { suggestions: Ingredient[]; matchedSelectedOnly: boolean } {
  const normalizedQuery = normalizeText(query);
  if (normalizedQuery.length === 0) {
    return { suggestions: [], matchedSelectedOnly: false };
  }

  const selectedSet = new Set(selectedIngredientIds);
  const scored: { ingredient: Ingredient; score: number }[] = [];
  let hasSelectedMatch = false;

  for (const ingredient of ingredients) {
    const score = scoreIngredientMatch(query, ingredient);
    if (score <= 0) continue;

    if (selectedSet.has(ingredient.id)) {
      hasSelectedMatch = true;
      continue;
    }

    scored.push({ ingredient, score });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.ingredient.isNicheOrphan !== b.ingredient.isNicheOrphan) {
      return a.ingredient.isNicheOrphan ? -1 : 1;
    }
    return a.ingredient.name.localeCompare(b.ingredient.name);
  });

  return {
    suggestions: scored.slice(0, limit).map((item) => item.ingredient),
    matchedSelectedOnly: scored.length === 0 && hasSelectedMatch,
  };
}
