# WP-001-mvp — Review Findings & Gate Outcomes

## 1. Stage 1 Specification Audit (`274545f8-95b2-47fb-a376-909b19fb724a`)
- **Initial Verdict:** `CHANGES REQUESTED` (6 findings: CSP vs `vite-plugin-pwa` inline registration & manifest collision, PNG PWA icons, Vegetarian/Vegan dietary exclusion parity, cross-milestone `ingredientId`/staple/ghost/`amountFit`/`checkedStepsByIdea`/`SavedView` precision, `MeRideBike` GitHub workflow/ruleset/upfront deps, and Windows Playwright/Vitest/terminology reconciliation).
- **Resolution:** All 6 findings reconciled in `SPEC.md`, `ASSURANCE.md`, `docs/architecture.md`, and `WP-001-mvp/PLAN.md` before Stage 2 coding began.

## 2. Stage 3 Gate 2 Independent Reviews
- **Cold-Start Reviewer:** **PASS**
- **Empirical Challenger:** **PASS** — surfaced 4 subtle behavioral edge cases during adversarial probing, all fixed and permanently regression-tested in `tests/unit/challenger-regression.test.tsx`:
  1. `BUG-1`: Undo toast restoration after `dismissIdea` could overwrite concurrent allergen/diet/pantry edits made during the 8s toast window -> fixed to apply inverse delta cleanly (`excludedAllergens` preserved).
  2. `BUG-2`: Searching `"herbs"` (referenced in `unmatchedQueryNote`) returned 0 suggestions -> fixed alias/category coverage so herb ingredients match `"herbs"`.
  3. `BUG-3`: Combobox suggestion listbox stayed open when focus left the combobox (`onBlur` / Tab / external button click) -> fixed blur/focus-leave dismissal.
  4. `BUG-4`: `SavedView` displayed `"Flexible amount"` instead of `"Works with ~1/2 cup+"` for `['half', 'full']` ideas -> unified `amountBadgeLabel` formatting between `MatchView` and `SavedView`.
- **Additional Permanent Regression Added (Post-Gate-2):** Explicit Wake Lock supported-mode assertions in `tests/component/app.component.test.tsx` (`requestMock('screen')`, `aria-checked="true"`, active status text, no spurious `releaseMock`).

## 3. `/ship-readiness` Evaluation
- **Verdict:** **READY WITH KNOWN RISKS** — see `docs/reviews/ship-readiness-report.md` (4 moderate dev-build-only `glob`/`minimatch` advisories in `vite-plugin-pwa`/`workbox-build`, static `<meta>` CSP `frame-ancestors` note, and pending final `/browser` visual check + GitHub bootstrap push).
