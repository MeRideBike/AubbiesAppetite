# Architecture Decision Register — Aubbie's Appetite

All pre-coding architectural and product-scope decisions were reached by **4–0 unanimous vote** of the Stage 1B Expert Panel and reconciled into `docs/architecture.md` and the Stage 1C implementation plan.

| ID | Decision | Chosen Option | Status | Authority / Record |
|---|---|---|---|---|
| **ADR-0001** | Licensing & Repository Governance | PolyForm Noncommercial 1.0.0 + DCO + `MeRideBike` Hardened GitHub Standards (SHA-pinned Actions, CodeQL, Dependabot, Rulesets, SLSA Releases) | Accepted (4–0) | [docs/adr/0001-licensing-and-repository-governance.md](../docs/adr/0001-licensing-and-repository-governance.md) |
| **ADR-0002** | Target Audience & Zero-Login Privacy Posture | Local-First Zero-Login v1 (`localStorage` Zod-validated) + Client JSON Backup + Bounded URL Share-State (`?i=...`), zero PII | Accepted (4–0) | [docs/adr/0002-target-audience-and-zero-login-privacy-posture.md](../docs/adr/0002-target-audience-and-zero-login-privacy-posture.md) |
| **ADR-0003** | Web & Mobile Delivery Architecture | Vite + React 19 + TypeScript Responsive PWA (`vite-plugin-pwa` / Workbox, `100dvh`, `>=48px` targets, static hosting) | Accepted (4–0) | [docs/adr/0003-web-and-mobile-delivery-architecture.md](../docs/adr/0003-web-and-mobile-delivery-architecture.md) |
| **ADR-0004** | v1 Workflow Scope & UX Reconciliation | Leftover-First 3-Lane Rescue (`5-Min Pivot`, `Preserve & Stretch`, `Low-Friction Meal`) inside 3-tab Segmented Control (`All` \| `Quick Ideas & Boosts` \| `Full Meals`) + 4-destination thumb/top shell + Cook Mode | Accepted (4–0) | [docs/adr/0004-v1-workflow-scope-and-ux-reconciliation.md](../docs/adr/0004-v1-workflow-scope-and-ux-reconciliation.md) |
| **ADR-0005** | Culinary Data, Matching & API Strategy | Curated Verified Local Dataset (`catalog.v1` + USDA FoodKeeper provenance) + Deterministic Synonym/Fuzzy/ROI Matcher + Formal Zod Boundary Contracts (no runtime LLM/external recipe APIs) | Accepted (4–0) | [docs/adr/0005-culinary-data-matching-and-api-strategy.md](../docs/adr/0005-culinary-data-matching-and-api-strategy.md) |

## Key Pre-Coding Reconciliations
1. **3-Lane Model vs. 3-Tab Segmented Control:** Segmented control uses exact labels `All` | `Quick Ideas & Boosts` | `Full Meals`; items inside `Quick Ideas & Boosts` display explicit `5-Min Pivot` and `Preserve & Stretch` sub-lane badges + optional sub-filter pills so `BR-04` and `SAHM-UX-05` are both satisfied without `320px` wrapping.
2. **Contract & Test Layout Standardization:** Contracts live in `src/contracts/` (`Ingredient`, `IdeaItem`, `SwapRule`, `FoodSafetyGuidance`, `UserLocalState`, `MatchQuery`, `MatchResult`); Layer 3 component/integration tests live in `tests/component/` alongside `tests/unit/`, `tests/contract/`, and `tests/e2e/`.
3. **Static CSP:** `<meta>` CSP in `index.html` enforces `script-src 'self'`, `style-src 'self'`, `connect-src 'self'` (zero inline scripts/styles); reverse-proxy deployments additionally emit HTTP `frame-ancestors 'none'` and `X-Content-Type-Options: nosniff`.
