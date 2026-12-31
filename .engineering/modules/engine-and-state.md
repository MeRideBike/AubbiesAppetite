# Module: Deterministic Engine & Validated Local State (`src/engine/`, `src/state/`)

- **Status:** `CURRENT` (Pre-commit working tree; verified by `tests/unit/*.test.ts` 46/46 tests on 2026-12-31)
- **Owned Files:**
  - `src/engine/{index,normalize,matcher,scaling}.ts`
  - `src/state/{index,storage,urlShare,backup,useAppState}.ts`
- **Core Responsibilities:**
  - `normalize.ts`: Diacritic folding, lowercase punctuation stripping, plural singularization, and linear/bounded Damerau-Levenshtein matching (`query <= 60` chars, zero dynamic `RegExp` construction).
  - `matcher.ts`: Hard-excludes Top-9 allergens and missing `requiredDiets` across both `IdeaItem` and `safeSwaps`; computes `assumedBasicNames`, `missingExtraNames`, `amountFit`/`amountBadgeLabel`, `unmatchedQueryNote`, ROI ranking, and non-empty `fallback` (`SAHM-UX-13`).
  - `scaling.ts`: Proportional scaling (`0.5x`, `1x`, `2x`) with kitchen fraction formatting (`1/4`..`2 1/4`), skipping `isToTaste` lines.
  - `storage.ts`, `urlShare.ts`, `backup.ts`, `useAppState.ts`: Zod-validated `localStorage['aubbies_appetite_state_v1']` with corrupt-data reset toast, bounded `?i=` query parser (`<=512` chars, `<=10` catalog IDs), `<=64 KB` JSON export/import (rejecting `__proto__`), Cook Mode `ing:<idx>`/`step:<idx>` checks, and delta-scoped 8s Undo stack (`BUG-1` fixed).
- **Invalidation:** Re-verify L1 unit tests if matching, ranking, state schema, or URL/backup parsing changes.
