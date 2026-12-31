# Module: Contracts & Culinary Catalog (`src/contracts/`, `src/data/`)

- **Status:** `CURRENT` (Pre-commit working tree; verified by `typecheck`, `lint`, and `tests/contract/catalog.contract.test.ts` 8/8 on 2026-12-31)
- **Owned Files:**
  - `src/contracts/{index,catalog,matcher,state}.ts`
  - `src/data/{index,foodkeeper,ingredients,ideas}.ts`
- **Public Contracts (`src/contracts/`):**
  - Zod schemas & inferred types: `Ingredient`, `IdeaItem`, `SwapRule`, `FoodSafetyGuidance`, `CatalogV1`, `MatchQuery`, `MatchedIdeaCard`, `MatchResult`, `UserLocalState`, `AllergenId` (Top-9 FDA), `DietaryFlag` (`'vegetarian' | 'vegan'`).
  - Editable pantry staples (`butter`, `eggs`, `garlic`, etc.) use `role: 'extra_addition'` with mandatory `ingredientId` so matcher treats them dynamically via `userPantryIds`.
- **Dataset Scope (`src/data/`):**
  - `CATALOG_V1` validated at module load via `CatalogV1Schema.parse(...)`.
  - **45 ingredients** (**27 featured niche orphans**), conservative default basics (`salt`, `black_pepper`, `cooking_oil`, `water`), **101 curated ideas** across 3 lanes (`pivot`, `preserve`, `meal`), `foodKeeperRevision: USDA-FoodKeeper-2024.1`.
- **Invariants & Invalidations:** Zero ghost ingredients (`referencedIngredientNames` matched trimmed case-insensitively to `displayName`), exact Top-9 allergen union + dietary intersection propagation, zero room-temp oil/canning preservation. Invalidated if any catalog item, schema field, or USDA FoodKeeper record changes.
