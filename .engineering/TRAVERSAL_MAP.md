# Traversal Map

Records explored codebase paths, modules, and components to prevent unnecessary re-archaeology.

| Path / Module | Role / Purpose | Last Verified Ref | Status |
|---|---|---|---|
| `src/contracts/` | Zod schemas & TypeScript contracts (`Ingredient`, `IdeaItem`, `SwapRule`, `FoodSafetyGuidance`, `UserLocalState`, `MatchQuery`, `MatchResult`, `CatalogV1`) | Pre-commit `main` (2026-12-31 Gate 1/2) | `CURRENT` |
| `src/data/` | Curated culinary dataset (45 ingredients, 27 niche orphans, 101 3-lane ideas, `USDA-FoodKeeper-2024.1`) | Pre-commit `main` (2026-12-31 Gate 1/2) | `CURRENT` |
| `src/engine/` | Pure deterministic normalizer, ROI matcher, allergen/diet filter, batch scaler | Pre-commit `main` (2026-12-31 Gate 1/2) | `CURRENT` |
| `src/state/` | Validated `localStorage`, bounded `?i=` URL share parser, JSON backup, delta-scoped 8s Undo hook | Pre-commit `main` (2026-12-31 Gate 1/2) | `CURRENT` |
| `src/styles/` & `src/components/` | WCAG 2.2 AA warm kitchen tokens, responsive 4-view UI, Cook Mode w/ Wake Lock, `ErrorBoundary`, `UpdateBanner` | Pre-commit `main` (2026-12-31 Gate 1/2) | `CURRENT` |
| `tests/` & `vitest/playwright` configs | L1 unit/challenger (46), L2 catalog contract (8), L3 component (6), L4 Playwright + Axe + offline (9) | Pre-commit `main` (2026-12-31 Gate 1/2) | `CURRENT` |
| `.github/`, `public/`, root configs & governance | Vite PWA config, strict `<meta>` CSP, PNG icons, PolyForm NC 1.0.0, SHA-pinned CI/CodeQL/Pages/Release, rulesets | Pre-commit `main` (2026-12-31 Gate 1/2) | `CURRENT` |
| `docs/` | R1/R2 research, ADRs `0001..0005`, `architecture.md`, pre-coding reviews & `ship-readiness-report.md` | Pre-commit `main` (2026-12-31) | `CURRENT` |
