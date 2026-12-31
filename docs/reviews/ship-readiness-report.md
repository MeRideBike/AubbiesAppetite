# Ship Readiness Report — Aubbie's Appetite v0.1.0 (`WP-001-mvp`)

**Date:** 2026-12-31  
**Skill Applied:** `/ship-readiness`  
**Verdict:** **READY WITH KNOWN RISKS** (All local build, security, multi-layer semantic, accessibility, offline PWA, Gate 2 independent review, interactive `/browser` visual QA across `1280x800` and `375x812`, and GitHub repository publish to `https://github.com/MeRideBike/AubbiesAppetite` are PASS/complete, subject to the 3 documented low/moderate residual risks below.)

---

## 1. Dimension-by-Dimension Evaluation (Evidence-Backed)

| Dimension | Status | Observed Evidence |
|---|---|---|
| **1. Requested Behavior & Acceptance (`R1`–`R5`)** | **PASS** | Delivers zero-login leftover-first rescue across 3 lanes (`5-Min Pivot`, `Preserve & Stretch`, `Low-Friction Full Meals` inside `All` / `Quick Ideas & Boosts` / `Full Meals`), **45 ingredients** (**27 featured niche orphans**), **101 curated ideas**, USDA FoodKeeper (`USDA-FoodKeeper-2024.1`) timelines, Cook Mode (`0.5x/1x/2x` scaling, persisted `ing:<idx>`/`step:<idx>` checklists, Wake Lock fallback), and desktop/mobile parity (`1280x800`, `375x812`, `320x568`). |
| **2. Semantic Assurance & Known Failures** | **PASS** | All 38 tracked rules (`BR-01..08`, `SAHM-UX-01..14`, `ADV-01..16`) have automated verification in `tests/{unit,contract,component,e2e}/` (63/63 Vitest + 9/9 Playwright). Gate 2 Empirical Challenger identified 4 real edge-case bugs (`BUG-1`–`BUG-4`), all fixed with regression tests in `tests/unit/challenger-regression.test.tsx`. Post-QA polish resolved 5 additional defects caught during interactive `/browser` QA & stricter E2E coverage (mobile nav icon compression + corner badge layout, `Copy share link` chain-link icon, `1/6` & `5/6` kitchen fractions + countable unit pluralization, and 2 WCAG 2.5.3 `label-content-name-mismatch` fixes in `AppShell.tsx` & `UndoToast.tsx`). |
| **3. Build & Static Checks** | **PASS** | `npm run typecheck` (`tsc --noEmit`): 0 errors; `npm run lint` (`eslint .` w/ `jsx-a11y` & `react-hooks`): 0 errors, 0 warnings; `npm run build` (`vite build`): clean in 3.33s, `dist/sw.js` + 10 precache entries (597.66 KiB; `index-*.js` 155.20 kB gzipped + `index-*.css` 3.67 kB gzipped, well under 200 KiB budget). |
| **4. Security, Privacy & Config** | **PASS** | Zero PII, zero login, zero client-bundled secrets (`connect-src 'self'`), zero `dangerouslySetInnerHTML`/`eval(`. Strict `<meta>` CSP in `index.html` with `injectRegister: false` (zero inline scripts). Zod-validated `localStorage` (`aubbies_appetite_state_v1`), bounded `?i=` URL parser (`<=512` chars, `<=10` catalog IDs), `<=64 KB` JSON import rejecting `__proto__`. Repo scan found zero leaked credentials (`ghp_`/`gho_`/`AKIA`/`-----BEGIN`). |
| **5. Data / Catalog Integrity & Food Safety** | **PASS** | `tests/contract/catalog.contract.test.ts` (8/8) verifies `CatalogV1Schema`, referential integrity, exact Top-9 allergen propagation + Vegetarian/Vegan dietary intersection across ingredients, ideas, and swaps, zero ghost ingredients, 3-lane coverage for all 27 niche ingredients, USDA FoodKeeper provenance, and bans unsafe room-temp oil/canning preservation. |
| **6. Dependencies & Runtime Support** | **PASS (w/ Moderate Dev-Only Risk)** | `package-lock.json` pinned; `npm audit --audit-level=high` exits `0` (**0 high/critical** vulnerabilities). **Known Risk:** 4 moderate advisories in `glob` (`9.0.0–15.0.3`) and `minimatch` (`7.0.0–11.0.7`) pulled solely as **dev/build-time** transitive dependencies of `vite-plugin-pwa@2.0.0` / `workbox-build` (resolutions require breaking downgrade to `vite-plugin-pwa@1.1.0`). None of `glob`/`minimatch` execute in the browser or ship in `dist/`. |
| **7. External Integrations & Failure Behavior** | **PASS** | Zero runtime external recipe/LLM APIs (`ADR-0005`). `ErrorBoundary` catches render failures with calm recovery (`Reload` / `Reset local preferences`). Corrupted `localStorage` resets cleanly with a polite non-blocking warning. |
| **8. Reliability, Concurrency & Idempotency** | **PASS** | Pure deterministic matcher (`matchIdeas`); Service Worker (`cleanupOutdatedCaches: true`, `clientsClaim: true`, `registerType: 'prompt'`) prevents stale cache skew; `useAppState` Undo restores only the targeted action delta without clobbering concurrent allergen/diet/pantry edits (`BUG-1` fixed). |
| **9. Accessibility & Cross-Viewport UX** | **PASS** | `tests/e2e/kitchen-parity.spec.ts` passes `@axe-core/playwright` WCAG 2.2 AA (0 critical/serious violations, including active `Saved` badge & `UndoToast` WCAG 2.5.3 checks), zero horizontal overflow, `>=48px` touch targets, `>=16px` input font size, `>=16px` nav SVG icons with active badge, single visible `<nav aria-label="Primary">`, `<15s` cold-start flow, Cook Mode + Back state restore, Undo toast, and XSS `?i=` safety across `1280x800`, `375x812`, and `320x568`. `tests/e2e/offline-kitchen.spec.ts` passes 100% offline reload + Cook Mode across all 3 viewports. Interactive `/browser` visual QA & re-verification passed on `1280x800` and `375x812` with 0 console/page/network errors. |
| **10. Operations, Rollback & GitHub Governance** | **PASS** | Published to `https://github.com/MeRideBike/AubbiesAppetite` (`private` repo on `main`, initial commit `31ded23` + polish commit). Matches `MeRideBike` PolyForm Noncommercial 1.0.0 (`LICENSE`, `NOTICE` w/ `Required Notice:`, SemVer `0.1.0` synced across `package.json`/`CHANGELOG.md`/`SECURITY.md`), SHA-pinned `actions/*` & `github/*` workflows (`ci.yml`, `codeql.yml`, `pages.yml`, `release.yml` w/ SLSA provenance), `dependabot.yml`, `ruleset-main.json` (`build-and-test`, `Analyze (actions)`, `Analyze (javascript-typescript)`), and `ruleset-tags.json`. Rollback is `git revert` on `main` or re-deploying prior `v*` tag (~2 min); Workbox purges outdated client caches automatically. |
| **11. Documentation & Memory** | **PASS** | `README.md`, `docs/architecture.md`, `docs/adr/0001..0005`, `docs/research/*`, `docs/reviews/*`, `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `CHANGELOG.md`, and `.engineering/*` are complete and synchronized. |

---

## 2. Residual Risks & Non-Blocking Limitations (`READY WITH KNOWN RISKS`)

1. **Moderate Dev/Build-Only Transitive Advisories (`glob` / `minimatch` via `vite-plugin-pwa@2.0.0`):**
   - **Impact:** Build-time CLI/Node tooling only; **not** bundled into `dist/` and **not** reachable by untrusted user input in the browser.
   - **Mitigation:** `npm audit --audit-level=high` passes in CI (`0` high/critical); Dependabot (`npm` weekly grouped PRs) will pick up upstream `workbox-build` / `vite-plugin-pwa` patches cleanly without breaking Vite 7 compatibility.
2. **Static Hosting `frame-ancestors` Header Limitation (`SEC-05`):**
   - **Impact:** `<meta http-equiv="Content-Security-Policy">` enforces `script-src 'self'`, `style-src 'self'`, `connect-src 'self'`, `object-src 'none'`, and `base-uri 'self'` on GitHub Pages, but per HTML spec `frame-ancestors 'none'` requires HTTP response headers (not supported on raw GitHub Pages).
   - **Mitigation:** Explicitly documented in `SECURITY.md` and `docs/architecture.md` for reverse-proxy/edge deployments (Cloudflare/Netlify/Vercel).
3. **Private-Repo GitHub Ruleset / Fork-PR Policy Caveat:**
   - **Impact:** Because `https://github.com/MeRideBike/AubbiesAppetite` was bootstrapped as `private` on a free GitHub plan, GitHub returned HTTP 422/403 when applying fork-PR approval policy and `.github/ruleset-main.json` / `ruleset-tags.json`.
   - **Mitigation:** Switch repository visibility to `public` (if desired) and re-run `bootstrap-github-repo.ps1 -Visibility "public"` to activate those rulesets cleanly.
4. **Relative `base: './'` Asset Resolution:**
   - **Behavior:** `vite.config.ts` uses `base: './'` so the PWA works identically on both `https://meridebike.github.io/AubbiesAppetite/` and root static domains without path routing (`/idea/:id` is intentionally omitted in favor of React view state + `?i=` query params).

---

## 3. Exact Gate 1, Gate 2 & Post-QA Command Evidence

- `npm audit --audit-level=high` -> Exit `0` (0 high/critical; 4 moderate dev-only `glob`/`minimatch` advisories)
- `npm run typecheck` -> Exit `0`
- `npm run lint` -> Exit `0`
- `npm run test` -> Exit `0` (**6 files, 63/63 tests passed**)
- `npm run build` -> Exit `0` (**156 modules, `dist/sw.js` 10 precache entries / 597.66 KiB**)
- `npm run test:e2e` -> Exit `0` (**9/9 passed** across `desktop` `1280x800`, `mobile` `375x812`, `small-mobile` `320x568`, incl. active-badge nav SVG size & WCAG 2.5.3 axe checks)
- Gate 2 Independent Reviews: **Cold-Start Reviewer PASS**, **Empirical Challenger PASS** (4 bugs found, fixed, and regression-tested).
- Interactive `/browser` Visual QA & Re-Verification: **PASS** across `1280x800` and `375x812` (`0` console errors, `0` uncaught page errors, `0` failed network requests, `0` horizontal overflow; mobile nav corner badges render crisp `18x18px` icons, `Copy share link` shows chain-link icon, Cook Mode scales `1/3 cup` at `0.5x` -> `1/6 cup` and `1 clove` at `2x` -> `2 cloves`).
