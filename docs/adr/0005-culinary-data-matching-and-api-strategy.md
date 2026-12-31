# ADR-0005: Culinary Data, Matching Engine, and API Strategy

- **Status:** Accepted (Pre-Coding Democratic Consensus)
- **Date:** 2026-12-30
- **Decision Makers:** 4-Seat Expert Panel
- **Reconciles:** `BR-02`..`BR-07`, `SAHM-UX-03`..`SAHM-UX-08`, `SAHM-UX-13`, `ADV-01`..`ADV-08`, `ADV-10`, `ADV-14`, `ADV-15`, `ORIGINAL_REQUEST.md` (R3 `/api-review`, `/integration-contract-review`)

---

## 1. Decision & Context

R1 and R2 documented three critical failures in existing pantry/recipe apps:
1. **External recipe APIs (Spoonacular, TheMealDB, Edamam)** focus on full multi-ingredient dinners, lack niche-orphan coverage and 5-minute/preservation micro-uses (`ADV-14`), require API keys/rate-limit handling (`ADV-02`), and break offline (`ADV-10`).
2. **Runtime LLMs (ChatGPT/DishGen/ChefGPT)** invent untested flavor slop (`ADV-07`), drop ingredients from lists ("ghost ingredients", `BR-05`), break scaling math, and hallucinate unsafe cooking/storage advice (`ADV-05`, `BR-06`).
3. **Uncurated static data** risks broken ingredient references, missing allergen tags on hidden ingredients (`ADV-06`), and schema drift (`ADV-15`).

This ADR selects the culinary data architecture, matching/ROI algorithm, and defines the exact contract boundaries in scope for `/api-review` and `/integration-contract-review`.

---

## 2. Constraints & Quality Attributes

- **REQUIRED (`BR-04`, `ADV-14`):** Rich coverage of high-waste niche/orphan ingredients (pastes, dairy, herbs, canned partials, cooked leftovers) across all 3 lanes (`5-Min Pivot`, `Preserve & Stretch`, `Low-Friction Meal`).
- **REQUIRED (`BR-05`, `BR-07`):** 100% tested/coherent instructions with **zero ghost ingredients** and consistent proportional scaling.
- **REQUIRED (`BR-06`, `ADV-05`):** Shelf-life guidance grounded in **USDA FoodKeeper** open dataset (`quality` vs `safety` distinction; zero unsafe room-temp oil infusions).
- **REQUIRED (`ADV-06`, `ADV-15`):** Structured FDA Top-9 allergens (`dairy`, `eggs`, `peanuts`, `tree_nuts`, `soy`, `wheat_gluten`, `fish`, `shellfish`, `sesame`) propagated automatically and verified by build/test assertions.
- **REQUIRED (`SAHM-UX-04`, `ADV-03`):** Forgiving synonym, plural, and typo matching using linear/bounded matching (zero `new RegExp(userInput)` ReDoS risk).
- **REQUIRED (`ADV-02`, `ADV-10`):** Zero client-bundled API keys; 100% offline-capable in the kitchen.

---

## 3. Options Considered

### Option A: Curated Verified Local Dataset + Deterministic Synonym/Fuzzy/ROI Matcher + Formal Schema Contracts
Bundle a strongly typed, chef-grounded culinary catalog (`ingredients`, `ideas`, `foodKeeperStorage`, `substitutions`) verified at build/test time via Zod + referential-integrity + allergen-propagation + zero-ghost-ingredient contract tests, paired with a pure deterministic TypeScript matching & ROI ranking engine. No remote HTTP API in v1; formalize internal/browser boundaries (`catalog.v1`, `matchIngredients`, URL share-state `?i=...`, `localStorage` state, `manifest.webmanifest`) under `/integration-contract-review` and `/api-review`.

### Option B: Curated Dataset + Optional Local/Serverless JSON API Contract
Host the catalog and matcher behind an HTTP JSON API (`GET /api/v1/ingredients`, `POST /api/v1/match`, `GET /api/v1/health`) deployed as serverless functions or a companion Node/ASP.NET backend, with client offline cache fallback.

### Option C: External Recipe APIs (Spoonacular / TheMealDB / Edamam)
Proxy or call third-party recipe search endpoints at runtime by ingredient string.

### Option D: Runtime LLM APIs (OpenAI / Gemini / Anthropic)
Send user leftover ingredients to an LLM backend proxy to generate recipes and tips dynamically.

---

## 4. Comparative Scoring Matrix (1 = Weak, 5 = Strong)

| Criterion | Option A: Curated Local Dataset + Deterministic Matcher | Option B: Serverless/Backend JSON API | Option C: External Recipe APIs | Option D: Runtime LLM APIs |
|---|---|---|---|---|
| **Correctness / Culinary & Safety Fidelity (`BR-04`..`BR-07`)** | **5** (Zero ghost ingredients, USDA grounded, 3-lane ROI) | **5** (Same engine, more infra) | **1** (No 5-min pivots/preservation, poor niche coverage) | **1** (Hallucinated ratios, ghost ingredients, safety risk) |
| **Security & Zero-Secret Posture (`ADV-02`)** | **5** (Zero API keys, zero outbound runtime calls) | **4** (Requires API origin/rate-limit ops) | **2** (Key/CORS/proxy exposure) | **1** (Prompt injection + billing abuse risk) |
| **Simplicity** | **5** (Single static bundle + pure matcher) | **3** (API server/edge deploy + CORS + sync) | **3** | **2** |
| **Testability** | **5** (100% deterministic unit + catalog contract tests) | **4** (Needs API + client integration mocks) | **2** (Flaky 3rd-party rate limits) | **1** (Non-deterministic outputs) |
| **Maintainability** | **5** (Strict schema + test suite catches drift immediately) | **4** | **2** (Upstream schema breaks) | **2** |
| **Reliability & Offline Kitchen Use (`ADV-10`)** | **5** (100% offline-ready via Workbox precache) | **3** (Degrades on first uncached query) | **1** (Fails offline / rate-limited) | **1** (Fails offline + 3–8s latency) |
| **Performance / Scale** | **5** (<5ms in-memory matching) | **4** (Network RTT 50–300ms) | **2** (300–1500ms RTT) | **1** (2000–8000ms latency) |
| **Dependencies / Vendor Lock-In** | **5** (Zero runtime vendor dependency) | **4** | **1** (Paid tiers/TOS changes) | **1** (Paid API + model churn) |
| **Migration / Rollback** | **5** (Pure `matchIngredients()` module easily wrapped in HTTP later) | **4** | **2** | **2** |
| **Cost / Effort** | **5** ($0 runtime cost) | **3** | **2** (Paid API quotas) | **1** (Per-token billing) |
| **Total (Max 50)** | **50 / 50** | **38 / 50** | **18 / 50** | **13 / 50** |

---

## 5. Panel Votes & Minority Notes

| Panelist | Vote | Rationale & Notes |
|---|---|---|
| **Frontend / Mobile PWA Architect** | **Option A** | <5ms instant typeahead, zero loading spinners on pantry toggles, and guaranteed offline Cook Mode at 4:45 PM. |
| **API & Security Engineer** | **Option A** | Eliminates third-party outbound connections (`restrict-outbound-connections` CSP `connect-src 'self'`), eliminates API keys, and gives crystal-clear contract boundaries for `/api-review` & `/integration-contract-review` (Catalog schema, Matcher interface, URL Share-State parser, `localStorage` persistence, and PWA Manifest). |
| **Culinary Data Systems Engineer** | **Option A** | Curating ~25–35 high-waste niche/leftover ingredients and ~45–60 multi-lane ideas (pivots, preservation, meals) with verified USDA FoodKeeper provenance, tested swaps, and Top-9 allergen propagation delivers dramatically higher culinary quality than 10,000 scraped generic recipes. *Growth Note:* Keep catalog JSON modular so community PRs or a v2 read-only catalog CDN/API can expand it cleanly. |
| **DevSecOps / Operations Lead** | **Option A** | Zero runtime servers or API quotas to monitor or pay for; catalog regressions are caught deterministically in CI before merge. |

**Consensus:** **4–0 Unanimous for Option A.**

---

## 6. Scope of `/api-review` and `/integration-contract-review`

Because Option A intentionally omits a remote HTTP backend in v1, `/api-review` and `/integration-contract-review` apply specifically to the **five authoritative data and boundary contracts** in scope (detailed with field-level schemas in `docs/reviews/architecture-security-ops-review.md`):
1. **Culinary Catalog & USDA FoodKeeper Provenance Contract (`catalog.v1`)** — Static structured dataset (`ingredients`, `ideas`, `substitutions`, `foodKeeperRefs`) verified at build/test time.
2. **Deterministic Matching & ROI Engine Interface (`matchIdeas(request: MatchRequest): MatchResponse`)** — Pure internal service contract enforcing input bounds, synonym/bounded-Levenshtein normalization, allergen hard-exclusion (direct + swaps), quantity-fit scoring, and honest non-empty fallback (`SAHM-UX-13`).
3. **URL Share-State Query Contract (`?i=...&lane=...&pantry=...`)** — Untrusted browser entry boundary parsed defensively with strict character/length/count bounds.
4. **Client Persistence Contract (`localStorage['aubbies_appetite_state_v1']`)** — Versioned Zod-validated persistence with safe corrupt-data recovery and JSON backup export/import validation.
5. **PWA Web App Manifest & Precache Contract (`manifest.webmanifest` + Service Worker assets)** — Versioned static asset contract guaranteeing atomic cache updates without stale catalog/code skew.

---

## 7. Consequences & Rollback / Reversibility

- **Positive:** Sub-5ms deterministic search; zero ghost ingredients; verified allergen propagation; USDA FoodKeeper grounding; 100% offline kitchen reliability; $0 operational cost.
- **Trade-off:** Catalog breadth is bounded to curated ingredients/ideas in v1 (if a user types an uncataloged obscure item like `durian`, the matcher must gracefully return honest search/fallback guidance per `SAHM-UX-13` rather than faking a recipe).
- **Reversibility:** `MatchRequest` / `MatchResponse` is already shaped as a serializable JSON contract; wrapping it in an HTTP `/api/v1/match` endpoint or syncing a remote `catalog.v1.json` in v2 requires zero UI redesign.
- **Evidence That Would Change Choice:** Requirement for user-submitted community recipes or >5,000-recipe remote catalog search exceeding reasonable client bundle budgets (~250KB gzipped).
