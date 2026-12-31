# WP-001-mvp — Verification Evidence

**Status:** All Gate 1, Gate 2, Interactive `/browser` QA, Polish Fixes & GitHub Publish Complete (2026-12-31)  
**Source Authority:** `GATE_RESULT.md`, interactive `/browser` QA passes, & direct inspection of `c:\AubbiesAppetite`

---

## 1. Canonical Gate 1 & Post-QA Command Summary

| Check | Command | Exit Code | Result |
|---|---|---|---|
| Dependency Audit | `npm audit --audit-level=high` | `0` | **PASS** — 0 high/critical; 4 moderate dev-build-only (`glob`/`minimatch` via `vite-plugin-pwa`/`workbox-build`). Initial run hit transient `ECONNRESET` and succeeded on retry. |
| TypeScript Check | `npm run typecheck` (`tsc --noEmit`) | `0` | **PASS** — 0 errors across `src/`, `tests/`, configs. |
| ESLint + A11y | `npm run lint` (`eslint .`) | `0` | **PASS** — 0 errors, 0 warnings. |
| Vitest (L1–L3) | `npm run test` (`vitest run`) | `0` | **PASS** — **6 files, 63/63 tests passed** (9.45s). |
| Production PWA Build | `npm run build` (`vite build`) | `0` | **PASS** — 156 modules in 3.33s; `dist/sw.js` + `dist/workbox-9c191d2f.js` (10 precache entries, 597.66 KiB; `index-*.js` 555.83 kB / 155.20 kB gzip, `index-*.css` 19.51 kB / 3.67 kB gzip). |
| Playwright E2E + Axe (L4) | `npm run test:e2e` (`playwright test`) | `0` | **PASS** — **9/9 passed** (10.6s) across `desktop` (`1280x800`), `mobile` (`375x812`), and `small-mobile` (`320x568`), including active-badge nav SVG icon sizes (`>=16px`) and WCAG 2.5.3 `label-content-name-mismatch` checks. |
| Interactive `/browser` QA | Visual & functional pass on `http://127.0.0.1:4173/` | `PASS` | **PASS** across `1280x800` and `375x812`: 0 console errors, 0 uncaught page errors, 0 failed network requests, 0 horizontal overflow; re-verified crisp `18x18px` mobile nav icons with corner badges (`Saved 1`, `Safety 1`), chain-link `Copy share link` icon, and `1/3 cup` -> `1/6 cup` (`0.5x`) + `1 clove` -> `2 cloves` (`2x`) Cook Mode scaling. |

---

## 2. Detailed Test Suite Breakdown

| File | Layer | Count | Verified Coverage |
|---|---|---|---|
| `tests/unit/scaling.test.ts` | L1 Unit | 14 | Kitchen fraction formatting (`1/4`..`2 1/4`, `1/6`, `5/6`), `0.5x`/`1x`/`2x` scaling, countable unit pluralization/singularization (`cup`/`cups`, `clove`/`cloves`), invariant units (`tbsp`, `tsp`, `oz`, `large`), `isToTaste` preservation |
| `tests/unit/state-security.test.ts` | L1 Unit | 12 | Malformed JSON / version mismatch `localStorage` recovery, `?i=` URL XSS & length bounds, `<=64 KB` JSON backup & `__proto__` rejection |
| `tests/unit/normalize-and-matcher.test.ts` | L1 Unit | 19 | Synonyms/diacritics/plurals/typos, ReDoS metacharacter safety, conservative pantry defaults, ROI ranking, `amountFit`, Top-9 allergen + Vegan/Veg + swap filtering, clashing combo fallback |
| `tests/unit/challenger-regression.test.tsx` | L1/L3 Regression | 4 | `BUG-1` Undo preserves concurrent allergen toggle; `BUG-2` `"herbs"` query matches herb items; `BUG-3` combobox listbox closes on blur; `BUG-4` `SavedView` `amountBadgeLabel` parity |
| `tests/contract/catalog.contract.test.ts` | L2 Contract | 8 | `CatalogV1Schema` strict validation, 45 ingredients / 27 niche orphans / 101 ideas uniqueness & 3-lane coverage, Top-9 allergen union + dietary intersection propagation, zero ghost ingredients, USDA FoodKeeper provenance, banned unsafe preservation lint |
| `tests/component/app.component.test.tsx` | L3 Component | 6 | Zero-login cold-start hero, 3-tab segmented + pantry modes, Cook Mode (`ing:<idx>`/`step:<idx>` persistence, scaling, filtered swaps, Wake Lock supported & unsupported fallback), Save/Dismiss + 8s Undo toast, `SavedView` allergen conflict badge, `PantryView` + `SafetyPrefsView` backup, `ErrorBoundary` |
| `tests/e2e/kitchen-parity.spec.ts` | L4 E2E + Axe | 6 (`3x2`) | Across `1280x800`, `375x812`, `320x568`: zero horizontal overflow, single visible primary `<nav>`, `>=48px` touch targets, `>=16px` input font, `<15s` hero flow, Cook Mode + Back state restore, Undo toast, `@axe-core/playwright` WCAG 2.2 AA across all views, zero console/page errors, XSS `?i=` safety |
| `tests/e2e/offline-kitchen.spec.ts` | L4 Offline PWA | 3 (`3x1`) | Across `1280x800`, `375x812`, `320x568`: awaits `navigator.serviceWorker.ready` (+ controller), switches `context.setOffline(true)`, reloads cached shell, matches niche ingredient, filters lanes, and runs Cook Mode checklists 100% offline |

---

## 3. Secret & Unsafe-Sink Scan

- PowerShell `Select-String` across `src/`, `tests/`, `public/`, `.github/`, and `index.html`: **0 matches** for `ghp_`, `gho_`, `AKIA`, `-----BEGIN`, `dangerouslySetInnerHTML`, or `eval(`.
