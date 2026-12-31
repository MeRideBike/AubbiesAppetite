# WP-001-mvp — Discovery & Reconciliations

## Key Stage 1A/1B Discoveries (OBSERVED)
1. **Local Environment (`c:\AubbiesAppetite`):** Node.js `v22.15.1`, npm `11.5.2`, Git `main` initialized (`Luci <ethanbianchi@gmail.com>`), `gh` CLI `2.103.3` authenticated as `MeRideBike`.
2. **GitHub Governance Baseline (`C:\PGG-Repos\_template-dotnet` & `bootstrap-github-repo.ps1`):** PolyForm Noncommercial 1.0.0 (`LICENSE` + `NOTICE` + DCO), `SECURITY.md` (Private Vulnerability Reporting), `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `CHANGELOG.md`, `.editorconfig`, `.gitattributes`, `.github/CODEOWNERS`, `dependabot.yml`, SHA-pinned workflows, CodeQL, SLSA build provenance attestations, `ruleset-main.json`, `ruleset-tags.json`.
3. **Competitive Gaps (R1):** Pantry trackers churn in 2–3 weeks due to barcode/data-entry fatigue; pantry matchers assume ~100 staples and push low-ROI specialty additions; LLMs hallucinate ghost ingredients, broken scaling, and unsafe cook times while missing 5-min pivots & preservation.
4. **SAHM & Adversarial Constraints (R2):** Must pass the 15-second zero-login test, enforce `>=48px` touch targets, `>=16px` inputs, `100dvh`, virtual-keyboard bottom-nav hiding, Top-9 allergen propagation into swaps, and ban unsafe room-temp herb/garlic-in-oil preservation.

## Pre-Coding Reconciliations Resolved in Stage 1C
- **Segmented Filter Labels:** Standardized on `All` | `Quick Ideas & Boosts` | `Full Meals` (with sub-lane badges & optional sub-filter pills `5-Min Pivot` and `Preserve & Stretch` inside `Quick Ideas & Boosts`).
- **Module & Contract Names:** Standardized on `src/contracts/` (`Ingredient`, `IdeaItem`, `SwapRule`, `FoodSafetyGuidance`, `UserLocalState`, `MatchQuery`, `MatchResult`), `src/data/`, `src/engine/`, `src/state/`, `src/components/`, `src/styles/`, and `tests/{unit,contract,component,e2e}/`.
- **Static Hosting CSP:** `<meta>` CSP in `index.html` enforces `script-src 'self'`, `style-src 'self'`, `connect-src 'self'`; zero inline scripts/styles; `frame-ancestors 'none'` documented for reverse-proxy headers.
