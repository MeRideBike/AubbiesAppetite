# WP-001-mvp — Granular Implementation & Verification Plan (`/plan`)

**Status:** Approved Pre-Coding Plan (Stage 1C) — Ready for Stage 2 Execution  
**Scope:** Build, verify, and publish **Aubbie's Appetite v1** across 5 disjoint `/build-feature` milestones (`M1`–`M5`), followed by multi-layer verification, `/adversarial-review`, `/browser` desktop & mobile verification, `/ship-readiness`, and `MeRideBike` GitHub delivery.

---

## 1. `/build-feature` Milestones & Parallel Execution Schedule

### Phase A — Foundation (Sequential Prerequisite)
- **M1: Project Scaffold, PWA Config, Security/CSP & GitHub Repo Hygiene**
  - **Owned Files:** `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `src/vite-env.d.ts`, `index.html`, `public/manifest.webmanifest`, `public/icons/*`, `LICENSE`, `NOTICE`, `.editorconfig`, `.gitattributes`, `.gitignore`, `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `CHANGELOG.md`, `README.md`, `.github/CODEOWNERS`, `.github/dependabot.yml`, `.github/pull_request_template.md`, `.github/ruleset-main.json`, `.github/ruleset-tags.json`, `.github/ISSUE_TEMPLATE/*`, `.github/workflows/{ci,codeql,release,pages}.yml`.
  - **Key Deliverables:**
    - Upfront `package.json` installing ALL M1–M5 packages (`react`, `react-dom`, `zod`, `@types/react`, `@types/react-dom`, `typescript`, `vite`, `@vitejs/plugin-react`, `vite-plugin-pwa`, `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `@playwright/test`, `@axe-core/playwright`).
    - `vite.config.ts` with `base: './'`, `injectRegister: false`, `manifest: false`, `registerType: 'prompt'`, `workbox: { clientsClaim: true, cleanupOutdatedCaches: true, globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'] }`, and `"vite-plugin-pwa/client"` in `tsconfig.json` + `src/vite-env.d.ts`.
    - Deterministic PNG icons (`public/icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`) + `favicon.svg` and `public/manifest.webmanifest` with separate `"purpose": "any"` and `"purpose": "maskable"` entries.
    - ESLint rules banning `dangerouslySetInnerHTML`, `eval`, and dynamic `RegExp` patterns where configured; `jsx-a11y` plugin enabled.
    - `<meta>` CSP (`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'; connect-src 'self'`), zero inline scripts/styles.
    - Full `MeRideBike` PolyForm Noncommercial 1.0.0 (`LICENSE`, `NOTICE` w/ `Required Notice:`, SemVer `0.1.0` synced across `package.json`/`CHANGELOG.md`/`SECURITY.md`), strictly `actions/*` & `github/*` SHA-pinned workflows (Chromium via `npx playwright install --with-deps chromium`), `ruleset-main.json` checks matching `build-and-test`, `Analyze (actions)`, `Analyze (javascript-typescript)`, and `release.yml` (`environment: release`, `origin/main` ancestry, `CHANGELOG.md`, `dist.tar.gz`, `SHA256SUMS.txt`, SLSA attestation).
  - **Acceptance Gate:** `npm ci`, `npm audit --audit-level=high`, `npm run typecheck`, `npm run lint` pass cleanly.

### Phase B — Parallel Core & Test Harness
Once **M1** lands (`package.json`, `tsconfig.json`, `vite.config.ts`), execute **M2** and **M5 (Harness + L1/L2 Specs)** in parallel, then **M3** alongside **M5 (L3/L4 Prep)**:

- **M2: Contracts, Curated Culinary Catalog & FoodKeeper Safety Dataset**
  - **Owned Files:** `src/contracts/{index,catalog,matcher,state}.ts`, `src/data/{index,foodkeeper,ingredients,ideas}.ts`.
  - **Key Deliverables:**
    - Zod schemas & TS types (`Ingredient`, `IdeaItem`, `SwapRule`, `FoodSafetyGuidance`, `UserLocalState`, `MatchQuery`, `MatchResult`, `CatalogV1`).
    - **24+ featured niche/orphan leftover ingredients** (`harissa`, `miso`, `gochujang`, `tahini`, `tamarind_paste`, `tomato_paste`, `curry_paste`, `chipotle_adobo`, `pesto`, `buttermilk`, `ricotta`, `mascarpone`, `heavy_cream`, `greek_yogurt`, `coconut_milk`, `fresh_dill`, `fresh_tarragon`, `cilantro`, `green_onions`, `roasted_squash`, `cooked_rice`, `rotisserie_chicken`, `chickpeas`, `ripe_bananas`), plus conservative defaults (`salt`, `black_pepper`, `cooking_oil`, `water`) and 14 editable pantry staples.
    - **72+ curated `IdeaItem` entries**: every featured niche ingredient has `>=1` `pivot` (5-Min Pivot), `>=1` `preserve` (Preserve & Stretch with explicit shelf-life extension & safe chill/freeze limits), and `>=1` `meal` (Low-Friction Meal), zero ghost ingredients (`referencedIngredientNames` matched trimmed case-insensitively to `ingredients.displayName`), required `ingredientId` on all hero/basic/editable-staple lines (editable staples using `role: 'extra_addition'`), Top-9 allergen + Vegetarian/Vegan propagation, inline swaps, kid-friendly notes, and USDA FoodKeeper provenance.
  - **Acceptance Gate:** `npm run typecheck`, `npm run lint`, and M5 Layer 2 Catalog Contract suite pass 100%.

- **M3: Deterministic Matching Engine, Fuzzy/Synonym Search & Validated Local State**
  - **Owned Files:** `src/engine/{index,normalize,matcher,scaling}.ts`, `src/state/{index,storage,urlShare,backup,useAppState}.ts`.
  - **Key Deliverables:**
    - Linear/bounded diacritic, plural, synonym, and typo normalizer (`query.length <= 60`, zero `new RegExp(userInput)`).
    - Deterministic ROI scorer & matcher with Top-9 allergen + Vegetarian/Vegan hard exclusion (ideas + swaps), `Only What I Have` vs `+1–2 Easy Extras`, `amountFit` & `amountBadgeLabel`, `unmatchedQueryNote` when `query` yields 0 suggestions, and non-empty honest fallback (`SAHM-UX-13`).
    - Kitchen-fraction quantity scaler (`0.5x`, `1x`, `2x`).
    - Zod-validated `localStorage` (`aubbies_appetite_state_v1`, standardized `ing:<idx>` / `step:<idx>` keys) with corrupt-data recovery, bounded `?i=` URL share parser/serializer (`<=512` bytes, `<=10` IDs), `<=64 KB` JSON export/import (rejecting `__proto__`), and 8s Undo stack.
  - **Acceptance Gate:** `npm run typecheck`, `npm run lint`, and M5 Layer 1 Unit tests pass 100%.

### Phase C — Kitchen UI & Multi-Layer Test Execution
- **M4: Mobile-First Responsive Kitchen UI, Cook Mode & WCAG 2.2 AA Styling**
  - **Owned Files:** `src/styles/{tokens,global}.css`, `src/components/{Icons,ErrorBoundary,UpdateBanner,UndoToast,AppShell,MatchView,IdeaCard,IdeaDetailCookMode,SavedView,PantryView,SafetyPrefsView}.tsx`, `src/App.tsx`, `src/main.tsx`.
  - **Key Deliverables:**
    - Verified WCAG 2.2 AA palette (`tokens.css`), `100dvh`, `env(safe-area-inset-bottom)`, `>=48px` touch targets w/ `>=8px` spacing, `>=16px` inputs, IME-safe `Enter`, virtual-keyboard bottom-nav hiding, zero `overflow-x: hidden` masking on root, zero hover-only info.
    - 4-view shell (`Match`, `Saved`, `Pantry`, `Safety & Prefs`) with single visible `<nav aria-label="Primary">` per viewport.
    - Exact 3-tab segmented control (`All` | `Quick Ideas & Boosts` | `Full Meals`) w/ `5-Min Pivot` & `Preserve & Stretch` sub-lane badges/filters, `Only What I Have` vs `+1–2 Easy Extras` toggle, `SavedView` allergen/diet conflict warning badges, and Cook Mode (`>=17px` steps, `0.5x/1x/2x` scaler, persisted `ing:<idx>`/`step:<idx>` check rows, `navigator.wakeLock` graceful toggle, `<= Back to matches` state/scroll restore).
    - Debounced `aria-live="polite"` result summary, non-guilty celebratory Undo toast (pauses on hover/focus), `ErrorBoundary`, and PWA `UpdateBanner` (registering via `virtual:pwa-register/react` with zero inline scripts).
  - **Acceptance Gate:** `npm run typecheck`, `npm run lint`, `npm run build`, and M5 Layer 3 & Layer 4 suites pass 100%.

- **M5: Multi-Layer Semantic Test Suite & Browser/A11y Verification (`teamwork_test_writer` — Parallel/Continuous)**
  - **Owned Files:** `vitest.config.ts`, `playwright.config.ts`, `tests/setup.ts`, `tests/unit/*`, `tests/contract/*`, `tests/component/*`, `tests/e2e/*`.
  - **Key Deliverables:**
    - **Vitest & Playwright Config:** `vitest.config.ts` (`environment: 'jsdom'`, `setupFiles: ['tests/setup.ts']` mocking `virtual:pwa-register/react`); `playwright.config.ts` bound to `http://127.0.0.1:4173` (`vite preview --host 127.0.0.1 --port 4173 --strictPort`) to avoid Windows IPv6 `::1` hangs.
    - **L1 (`tests/unit/`):** Synonym/typo normalization, ReDoS/metacharacter safety, corrupt `localStorage` & XSS `?i=` URL recovery, conservative pantry defaults & ROI ranking, fraction scaling, allergen + Vegetarian/Vegan + swap exclusion, coherent vs. clashing fallback.
    - **L2 (`tests/contract/`):** Full catalog Zod schema validation, referential integrity, automated Top-9 allergen + Vegetarian/Vegan propagation audit, banned unsafe preservation lint, zero ghost ingredients audit, 24+ niche ingredient 3-lane coverage, USDA FoodKeeper provenance check.
    - **L3 (`tests/component/`):** 15s cold-start hero flow, lane & pantry live filtering, allergen & diet live re-evaluation, Saved/Rescued/Dismissed + 8s Undo restore, Cook Mode persisted checkboxes + Wake Lock fallback, Back-nav state restore, honest empty fallback.
    - **L4 (`tests/e2e/`):** Production preview Playwright verification across `1280x800`, `375x812`, and `320x568` + 200% zoom: `@axe-core/playwright` WCAG 2.2 AA (0 violations), `>=48px` target & `>=8px` gap bounding-box audit, `>=16px` input font check, zero horizontal overflow, keyboard-only navigation, XSS `?i=` check, offline PWA reload (awaiting `navigator.serviceWorker.ready` + controller before `context.setOffline(true)`), and zero console/network errors.

---

## 2. Specialist Reviews, `/browser` Pass & Delivery Sequence (Stage 3–4)

1. **Stage 3A — Multi-Layer Automated Gate:** Run `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, `npm run test:e2e`, and `npm audit --audit-level=high`; record exact outputs in `WP-001-mvp/EVIDENCE.md` and promote `.engineering/ASSURANCE.md` items to `VERIFIED`.
2. **Stage 3B — Independent 3rd-Party Specialist Reviews (Fresh Context Subagents):**
   - **Adversarial & Security/Code Reviewer** (`/adversarial-review` + `/security-review` + `/api-review` + `/integration-contract-review`): Inspect full diff for XSS, CSP compliance, allergen leakage, ghost ingredients, unsafe preservation, or weakened tests.
   - **SAHM UX, Accessibility & Mobile Parity Reviewer** (`/accessibility-review` + `/web-app-review`): Inspect UI flows, contrast, keyboard focus, `48px` touch targets, and non-guilty tone.
   - **DevSecOps & Ship-Readiness Reviewer** (`/operate-project` + `/ship-readiness`): Audit GitHub workflows (SHA pinning, `ruleset-main.json` context parity), `LICENSE`/`NOTICE`, `CHANGELOG.md`, and leak scan (`git log -p --all`).
   - Loop until **0 actionable findings**.
3. **Stage 3C — Final `/browser` Verification Pass (`R5`):** Start local `vite preview` and visually/interactively verify desktop (`1280x800`) and mobile (`375x812`) flows across all 4 views + Cook Mode + Undo toast + zero console/404 errors.
4. **Stage 4 — Memory Writeback & GitHub Delivery (`R5`):**
   - Update `.engineering/` (`ASSURANCE.md`, `TRAVERSAL_MAP.md`, `modules/*`, `RECENT_CONTEXT.md`, `WORK_QUEUE.md`, `WP-001-mvp/COMPLETION.md`) and `CHANGELOG.md`.
   - Commit cleanly on `main` (never committing temp/internal artifacts unless intended), run mandatory pre-flight secret/history scan, bootstrap onto `MeRideBike/AubbiesAppetite` via `C:\PGG-Repos\bootstrap-github-repo.ps1` (`private` verify -> `public` + optional GitHub Pages verification), and confirm remote CI/CodeQL status.
