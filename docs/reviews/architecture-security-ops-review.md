# Consolidated Pre-Coding Review Report: Architecture, Modern Web, Security, API/Contracts & Operations

**Project:** Aubbie's Appetite (`c:\AubbiesAppetite`)  
**Stage:** Stage 1B Pre-Coding Expert Review & Reconciliation (R3)  
**Target Stack (per ADRs 0001–0005):** Vite + React + TypeScript Responsive PWA, Curated Verified Culinary Catalog, Local-First Zero-Login Persistence, PolyForm Noncommercial 1.0.0 + `MeRideBike` GitHub Governance  
**Evidence Standard:** **REQUIRED** = traced to `ORIGINAL_REQUEST.md` / `BUSINESS_RULES.md` / ADRs; **OBSERVED** = verified in `C:\PGG-Repos` templates, research reports, or `modern-web-guidance`; **RECOMMENDATION** = panel consensus engineering control.

---

## 1. Executive Reconciliation Summary

This report consolidates the pre-coding reviews across `/modern-web-guidance`, `/web-app-review`, `/security-review`, `/operate-project`, `/integration-contract-review`, and `/api-review` prior to writing application code. All findings are reconciled with:
- **R1** (`docs/research/competitive-research-report.md`): 3-lane ROI output (`5-Min Pivot`, `Preserve & Stretch`, `Low-Friction Meal`), USDA FoodKeeper shelf-life grounding, zero ghost ingredients.
- **R2** (`docs/research/sahm-ux-and-adversarial-report.md`): `SAHM-UX-01..14` and `ADV-01..16`.
- **Democratic ADRs** (`docs/adr/0001..0005`): 4–0 unanimous consensus on local-first zero-login Vite+React+TS PWA with curated verified culinary data and formal contract validation.

> **Scope Boundary Note:** Accessibility deep-dive and semantic testing architecture (`/accessibility-review`, `/semantic-testing`, `.engineering/ASSURANCE.md`) are owned by Panel B and reconciled alongside this report into the final implementation `/plan`.

---

## 2. `/modern-web-guidance` Review

Consulted `modern-web-guidance@latest` (`list` + `retrieve`) for all applicable browser UI, layout, form, accessibility, performance, privacy, and security capabilities.

### 2.1 Volatile Feature Gate Note
- **OBSERVED:** `modern-web-guidance` gated the `install-web-app` guide because it covers the volatile single-engine `navigator.install` API (`set-allow-volatile-features` was **not** bypassed).
- **Decision:** Do **not** use `navigator.install`. Use standards-based cross-browser Web App Manifest (`manifest.webmanifest`) + Workbox Service Worker installability and standard OS "Add to Home Screen" / browser install affordances.

### 2.2 Applied Guides & Non-Obvious Rules

- **`responsive-design`**: Enforce `dvh`/`dvw` instead of `vh`/`vw` and `clamp()` typography with font-relative bounds so mobile address-bar shifts and 200% zoom work cleanly (`"Use dynamic viewport units (dvh, dvw) instead of vh/vw to prevent layout breakage when mobile browser UI elements (like address bars) appear or disappear."`).
- **`form-factor-adaptation`**: Use `@container` queries for card/grid adaptation, `env(safe-area-inset-*)` + `scroll-padding-bottom` for bottom thumb navigation, `48px+` touch targets (exceeding the `44×44` coarse-pointer baseline), and never mask wide elements via root clipping (`"Make every control at least 24×24 CSS pixels (WCAG 2.5.8), and at least 44×44 on touch screens, where a fingertip is less precise than a mouse pointer (WCAG 2.5.5)."` / `"DO NOT set overflow-x: hidden or clip on html or body to stop the page scrolling sideways: content past the edge is cut off and users can't scroll to it."`).
- **`forms` & `ime-safe-enter-submit`**: Wrap ingredient search in `<search><form>`, associate `<label for>` with `<input id>`, enforce `>=16px` input font size, disable `autocorrect`/`spellcheck` on ingredient tag queries, and guard custom `Enter`-to-select handlers against IME composition in Safari (`"set font: inherit and font-size: max(1rem, 1em) on form controls to scale with larger containers while staying at least 1rem(16px) to prevent iOS zoom."` / `"Pairing event.isComposing with event.keyCode === 229 reliably catches Safari's out-of-order confirming Enter keydown."`).
- **`accessibility` & `color`**: Use native `<button>`, `<dialog>`, checkboxes, one `<main>`, `aria-live="polite"` for search/toast updates, non-color icons alongside status badges, `forced-colors` fallbacks, and never hide focusable items (`"Don't use color alone to indicate the presence of a user interface component or its state: Use iconography and/or shape to help differentiate."` / `"If an element can receive keyboard focus, it must not be hidden via aria-hidden=\"true\"."`).
- **`performance`**: Use Workbox `NetworkFirst` for HTML navigations, `CacheFirst` for content-hashed static bundles/catalog, and avoid `no-store` on static assets to keep browser Back-Forward Cache fast (`"DON'T use Cache-Control: no-store for non-sensitive resources: This directive prevents the browser from storing the page in the Back-Forward Cache (bfcache), leading to significantly slower perceived performance."`).
- **`security` & `privacy`**: Enforce zero PII, zero third-party trackers, zero raw HTML DOM sinks, hash-based/strict CSP compatible with static SPA hosting, and strict `Trusted Types` hygiene if any HTML sink is ever touched (`"Data Minimization: \"If you don't have the data, you can't lose it.\" Collect only the bare minimum required for the immediate task."` / `"For static/cached HTML (SPAs) where a per-response nonce is not possible, use hash-based CSP: compute the sha256- hash of each script and list the hashes in script-src alongside 'strict-dynamic' 'report-sample'."`).

---

## 3. `/web-app-review`

### 3.1 Routing, Navigation & State Preservation (`SAHM-UX-12`, `SAHM-UX-14`)
- **Structure:** Four primary views (`Match`, `Saved`, `Pantry`, `Safety & Prefs`) rendered inside one `<main>` landmark, paired with a Detail / Cook Mode `<dialog>` or route (`/idea/:id`) that preserves the underlying `Match` query, active filters (`All` / `Quick Ideas & Boosts` / `Full Meals` and `Only What I Have` / `+1–2 Easy Extras`), and scroll position on Back navigation.
- **Navigation Parity:**
  - Mobile (`<768px`): Fixed bottom thumb-zone `<nav aria-label="Primary">` padded with `env(safe-area-inset-bottom)` and matched `scroll-padding-bottom` on `html`; un-pinned or cleanly tucked when virtual keyboard opens (`visualViewport` height drop or `focusin` inside search when needed) so autocomplete chips are never covered (`ADV-09`).
  - Desktop (`>=768px`): Top header `<nav aria-label="Primary">` with identical destinations, `>=48px` targets, and no hover-only disclosures (`ADV-09`).
- **SPA `<title>` Updates:** Update `document.title` on view/idea changes (e.g., `Match | Aubbie's Appetite`, `Miso Honey Glaze | Aubbie's Appetite`) per WCAG 2.4.2.

### 3.2 Server vs. Client Trust Boundary
- **Client-Only Execution:** All UI rendering, ingredient matching, allergen exclusion, and persistence execute in the browser. There is **no** server-side session, cookie auth, upload endpoint, or database.
- **Untrusted Inputs:** Browser URL query strings (`?i=...`), text input in the ingredient search box, imported JSON backup files, and existing `localStorage` payloads are all treated as **untrusted** and parsed through strict Zod schemas with explicit size/count caps.

### 3.3 Search, Filter & Empty/Fallback/Error States (`SAHM-UX-04`, `SAHM-UX-13`)
- **Search Semantics:** Tokenized, case-insensitive, diacritic-folded matching across canonical names, aliases (`scallions` → `green_onions`, `garbanzo` → `chickpeas`), and bounded typo tolerance (Damerau-Levenshtein distance `<= 2` on tokens `>= 4` chars).
- **Zero Dead-End Guarantee (`SAHM-UX-13`):**
  - *Initial Empty Selection:* Shows welcoming hero prompt + quick-pick Niche Orphan Chips + recently saved preview (if any).
  - *Zero Exact Matches under `Only What I Have`:* Explains honestly (*"No single dish combines all of those using only basics"*), then surfaces (a) individual spotlight ideas per selected ingredient, (b) closest `+1–2 Easy Extras` matches, and (c) safe USDA FoodKeeper storage/freezing guidance.
  - *Unknown / Uncataloged Ingredient:* Explains clearly that the item isn't in the curated catalog yet, suggests closest ingredient family/category tips, and never fabricates recipes.
  - *Uncaught UI Error:* Top-level React `ErrorBoundary` displays a calm recovery card with *"Reload app"* and *"Reset local preferences (keep app working)"* actions.

### 3.4 Loading, Caching & Performance Budgets
- **Bundle Budget:** Target `< 200 KB` gzipped initial JS+CSS+catalog payload for sub-second First Contentful Paint on 3G/4G kitchen connections.
- **bfcache Compatibility:** Static hosts must **not** emit `Cache-Control: no-store`; use standard `Cache-Control: public, max-age=0, must-revalidate` on `index.html` and `sw.js`, and `public, max-age=31536000, immutable` on content-hashed `/assets/*`.

---

## 4. `/security-review`

### 4.1 Exposure, Actors & Rigor Classification
- **Exposure:** Public static web/PWA client (`https://meridebike.github.io/AubbiesAppetite` or custom static host), zero authentication, zero server database, zero PII.
- **Actors:**
  - *Home Cook / Household User* (legitimate user entering ingredients, toggling allergens/pantry, exporting/importing JSON, opening shared `?i=...` links).
  - *Malicious Link Crafter / Attacker* (crafts malicious `?i=` URL query strings or corrupted JSON import files attempting DOM XSS, prototype pollution, ReDoS, or UI spoofing).
  - *Supply-Chain / Build Threat* (compromised npm dependency or GitHub Action tag mutation).
- **Rigor Mode:** **STANDARD** (elevated on **Food Safety / Allergen Integrity** `ADV-05`/`ADV-06` and **Static Supply-Chain Hygiene**).

### 4.2 Trust Boundary Map

```text
[Untrusted: URL Query ?i=...] ──┐
[Untrusted: Search Input Box] ──┼──▶ [Boundary 1: Zod & Token Sanitizer] ──▶ [Pure Deterministic Matcher]
[Untrusted: localStorage JSON] ─┤                                                       │
[Untrusted: JSON Backup File] ──┘                                                       ▼
                                                                             [React Escaped VDOM]
[Trusted at Build: catalog.v1] ───(CI Schema + Allergen + Ghost Checks)─────────────────┘
```

### 4.3 Concrete Findings, Threats & Required Controls

| ID | Condition / Threat | Exploit / Failure Path | Impact | Required Remediation (Must-Fix vs Hardening) | Verification Method |
|---|---|---|---|---|---|
| **SEC-01** (`ADV-01`) | Reflected/DOM XSS via URL `?i=` params, search input, or imported JSON | Attacker sends `/?i=<img src=x onerror=alert(1)>`; if rendered via `innerHTML` or `dangerouslySetInnerHTML`, script executes in user origin. | **High** (Client script execution, preference tampering) | **MUST-FIX:** Ban `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `Function()`, and raw `javascript:` URLs in ESLint + code review. Resolve URL IDs strictly against an allowlisted `Set<IngredientId>` (`^[a-z0-9_]{1,40}$`, max `15` items, max `512` bytes query string). | Unit test XSS payloads in URL parser + ESLint `no-danger` rule + Playwright test. |
| **SEC-02** (`ADV-03`) | ReDoS / UI freeze via user search string | Passing raw search input into `new RegExp(query)` throws `SyntaxError` on `[`/`(` or causes catastrophic backtracking. | **Medium** (Browser tab freeze / crash at 4:45 PM) | **MUST-FIX:** Ban dynamic `RegExp` construction from user input. Cap query length at `60` chars; use deterministic `.toLowerCase()` tokenization + bounded Levenshtein (`O(m*n)` with `maxLen <= 60`). | Unit tests with regex metacharacters (`([a+]+)+$`, `\\`, `[`) and 500-char inputs. |
| **SEC-03** (`ADV-03`) | Prototype pollution / White Screen of Death from corrupted `localStorage` or JSON import | Stale v0 data, private-mode quota error, or crafted JSON (`__proto__`) crashes `JSON.parse` or React state tree. | **Medium** (App bricked until user clears site data) | **MUST-FIX:** Wrap all `storage` reads/writes in `try/catch`; validate with strict Zod schema (`z.object(...).strict()`), strip unknown keys, cap import file size (`<= 64 KB`), and fall back safely to default state while surfacing a non-blocking toast. | Unit tests with malformed JSON, missing fields, future `schemaVersion`, oversized files, and `__proto__` keys. |
| **SEC-04** (`ADV-02`, `ADV-04`) | Secret / PII leakage or unauthorized outbound exfiltration | Bundling third-party API keys or analytics scripts leaks keys or sends dietary/allergen habits externally. | **High** (Billing abuse, privacy violation) | **MUST-FIX:** Zero external runtime APIs, zero analytics/tracking scripts, zero secrets in `VITE_*` env vars. Enforce CSP `connect-src 'self'` (plus `ws:` only in Vite dev server, never in production build). | Build-bundle inspection + CSP check + secret scan (`git log -p` pre-push). |
| **SEC-05** (CSP & Headers) | Clickjacking, MIME-sniffing, or script injection on static host | Static host serves `index.html` without defensive headers, allowing iframe clickjacking or MIME confusion. | **Medium** (Hardening) | **MUST-FIX (in HTML/Host):** Include `<meta http-equiv="Content-Security-Policy">` fallback + document HTTP headers for static hosts (`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; connect-src 'self'; upgrade-insecure-requests`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), geolocation=(), microphone=()`. *(Note: On GitHub Pages where custom HTTP response headers cannot be set natively, `<meta>` CSP covers script/object/connect/base directives, while `frame-ancestors` requires Cloudflare/Netlify/Vercel edge headers if deployed behind a proxy; document this limitation explicitly.)* | Automated build check verifying zero inline `<script>` tags + header/CSP checklist in `/ship-readiness`. |
| **SEC-06** (`ADV-05`, `ADV-06`) | Foodborne illness or anaphylaxis from unsafe preservation or hidden allergens | (a) Suggesting room-temp garlic/herb oil (*C. botulinum*) or rescuing spoiled rice/meat; (b) Omitting `sesame` on tahini, `soy`/`wheat` on gochujang/miso, or suggesting a swap containing an excluded allergen. | **Critical** (Physical harm) | **MUST-FIX:** (1) Hard-exclude any idea OR swap whose propagated allergens intersect user exclusions; (2) Propagate allergens automatically from every ingredient ID in `ingredients`, `pantryBasics`, and `substitutions`—verified in CI tests; (3) Ban room-temp oil infusions from catalog; (4) Display persistent **Food Safety First** & **Check Packaged Labels** disclaimers in `Safety & Prefs` and allergen badge tooltips/cards. | Automated catalog contract tests (`ADV-15`) verifying allergen propagation, swap safety, and zero banned preservation patterns. |
| **SEC-07** (Supply Chain) | Compromised npm package or GitHub Action tag | Unpinned action tag or vulnerable transitive npm package executes in CI or bundle. | **High** | **MUST-FIX:** Commit `package-lock.json`; run `npm ci` + `npm audit --audit-level=high` in CI; pin all GitHub Actions by full 40-char commit SHA; enable Dependabot (`npm` + `github-actions`) and CodeQL (`javascript-typescript` + `actions`). | CI gate (`ci.yml` + `codeql.yml`). |

---

## 5. `/operate-project` (Build, Health, PWA Lifecycle, CI/CD & Rollback)

### 5.1 Ownership & Runtime Model
- **Owner:** `@MeRideBike` (`ethanbianchi@gmail.com`) via `.github/CODEOWNERS`.
- **Runtime Footprint:** Pure static PWA (HTML/CSS/JS/Webmanifest/Service Worker). Zero backend servers, zero databases, zero scheduled background jobs, zero TLS certs/secrets to rotate in runtime.

### 5.2 Build, Dev & Verification Commands (Target)
- `npm ci` — deterministic dependency install from `package-lock.json`
- `npm run lint` / `npm run typecheck` — ESLint + `tsc --noEmit` strict mode
- `npm run test` — Vitest unit, domain matcher, and catalog integrity contract tests
- `npm run test:e2e` — Playwright desktop (`1280×800`) + mobile (`375×812` & `320×568`) + `@axe-core/playwright` WCAG 2.1/2.2 AA verification
- `npm run build` — Vite production bundle + Workbox SW precache generation + bundle-size verification

### 5.3 Health, Error Boundaries & Client Diagnostics
- **Client Health Surface:** Top-level React `ErrorBoundary` + global `error` / `unhandledrejection` guard preventing blank white screens. Recovery UI lets a user reload or clear corrupted local preferences safely.
- **Diagnostics Footer (in `Safety & Prefs`):** Displays `App Version`, `Catalog Version (catalog.v1 + USDA FoodKeeper ref)`, and `Offline Cache Status` (`Ready offline` vs `Online only` + *"Check for app update"* / *"Reset local data"* button) so issues are diagnosable without DevTools.

### 5.4 PWA Service Worker Cache Invalidation & Versioning
- **Risk:** If a Service Worker caches `index.html` or `catalog` forever, users get stuck on stale safety data or mismatched JS/catalog chunks (`ADV-10` vs staleness).
- **Required Configuration (`vite-plugin-pwa` / Workbox):**
  - `registerType: 'prompt'` (or controlled `autoUpdate` with non-disruptive *"New kitchen ideas & safety updates available — Refresh"* banner so users mid-cook are never unexpectedly reloaded).
  - `cleanupOutdatedCaches: true` — automatically purges old Workbox precache buckets on activation.
  - Content-hashed filenames (`assets/[name]-[hash].js`) precached by Workbox manifest; `sw.js` and `index.html` served with short revalidation (`max-age=0, must-revalidate`).
  - Single-bundle catalog coupling: `catalog.v1` is imported into the content-hashed JS chunk graph so **app logic and catalog data are always version-locked**—zero version skew is possible.

### 5.5 CI/CD, GitHub Standards & Rollback (`MeRideBike`)
Adapting `C:\PGG-Repos\_template-dotnet` workflows to Node 22 + Vite PWA while preserving every security invariant:
1. **`.github/workflows/ci.yml`** (`push`/`pull_request` on `main`, `permissions: { contents: read }`, `persist-credentials: false`, SHA-pinned actions):
   - `npm ci`
   - `npm audit --audit-level=high` (fail on high/critical vulnerabilities)
   - `npm run typecheck` & `npm run lint`
   - `npm run test` (Vitest unit + catalog contract suite)
   - `npm run build` (verify zero build errors + bundle budget)
   - `npx playwright test` (desktop + mobile E2E + `axe-core` accessibility checks; upload failure screenshots/traces as artifacts on failure)
2. **`.github/workflows/codeql.yml`**: Weekly + PR analysis for `actions` and `javascript-typescript`.
3. **`.github/workflows/release.yml`**: Triggered on SemVer `v*` tags (`ruleset-tags.json` protects `v*` tags), verifies tag reaches `origin/main`, matches `package.json` version + `CHANGELOG.md` heading, builds reproducible `aubbies-appetite-vX.Y.Z-dist.tar.gz`, generates `SHA256SUMS.txt`, signs SLSA provenance (`actions/attest-build-provenance`), and publishes GitHub Release (plus optional GitHub Pages static deployment in `pages.yml`).
4. **`.github/dependabot.yml`**: Weekly Monday grouped PRs for `github-actions` and `npm`.
5. **`.github/ruleset-main.json` & `.github/ruleset-tags.json`**: Require PRs, linear squash/rebase merge, required CI + CodeQL status checks, and immutable release tags.
6. **Rollback Procedure:**
   - *Static/Pages Deploy:* Re-run deployment on prior passing `v*` tag or `git revert` on `main` (~2 min recovery).
   - *Client Cache Recovery:* Because `cleanupOutdatedCaches: true` and `NetworkFirst` HTML are active, pushing a reverted build immediately updates returning clients on next navigation.

---

## 6. `/integration-contract-review` & `/api-review`

### 6.1 Exact Scope Determination
- **OBSERVED / DECIDED (ADR-0005):** Aubbie's Appetite v1 runs **100% client-side with zero remote HTTP API endpoints** and zero external recipe/LLM API calls.
- Consequently, traditional HTTP auth, rate-limiting middleware, and SQL migrations do **not** exist in v1. Instead, `/integration-contract-review` and `/api-review` rigorously govern the **five authoritative data and module boundaries** in scope (and define the clean v2 HTTP adapter seam).

### 6.2 Boundary 1: Culinary Catalog & USDA FoodKeeper Provenance Contract (`catalog.v1`)
- **Authority:** `src/data/catalog.ts` (validated at runtime/test-time by Zod schemas in `src/domain/schema.ts`).
- **Provider:** Curated static catalog; **Consumers:** Deterministic Matcher UI, Detail/Cook Mode, Safety/FoodKeeper Card.

```ts
export type AllergenId =
  | 'dairy'
  | 'eggs'
  | 'peanuts'
  | 'tree_nuts'
  | 'soy'
  | 'wheat_gluten'
  | 'fish'
  | 'shellfish'
  | 'sesame';

export type IdeaLane = 'pivot' | 'preserve' | 'meal';
export type AmountBucket = 'splash' | 'half' | 'full';
export type EffortLevel = 'no_cook' | 'one_pan' | 'sheet_pan' | 'stovetop' | 'bake';

export interface FoodKeeperGuidance {
  foodKeeperId: string;       // Authoritative USDA FoodKeeper item reference / slug
  foodKeeperName: string;     // Canonical USDA FoodKeeper entry name
  openedFridge: string;       // e.g., "5–7 days (refrigerate after opening)"
  freezer: string;            // e.g., "Up to 3 months (freeze in 1-tbsp dollops)"
  pantry?: string;            // Optional shelf-stable unopened/opened note
  safetyNote: string;         // Explicit distinction between quality vs safety
  sourceUrl: string;          // Authoritative USDA FSIS / FoodKeeper provenance URL
}

export interface Ingredient {
  id: string;                 // ^[a-z0-9_]{2,40}$
  name: string;
  category: 'paste_sauce' | 'dairy' | 'herb_produce' | 'canned_jarred' | 'protein_grain' | 'pantry_staple';
  culinaryRole: ('acid' | 'umami' | 'fat' | 'heat' | 'aromatic' | 'sweet' | 'body')[];
  isNicheOrphan: boolean;     // Highlighted in Quick-Pick Orphan Chips
  isDefaultPantryBasic: boolean; // True ONLY for ultra-common basics (salt, pepper, oil, water)
  isEditablePantryStaple: boolean;
  aliases: string[];          // Synonyms + common misspellings ("scallions", "ricota")
  allergens: AllergenId[];    // Propagated automatically to every idea & swap referencing this ID
  allergenCaveat?: string;    // e.g., "Check label: barley/wheat miso contains gluten; white rice miso may be GF"
  foodKeeper: FoodKeeperGuidance;
}

export interface IdeaIngredientLine {
  ingredientId?: string;      // Canonical catalog ID when applicable
  displayName: string;        // Human-readable name
  quantity: number;           // Numeric base quantity (> 0) for proportional scaling
  unit: string;               // "tbsp", "cup", "clove", "pinch", etc.
  role: 'hero_leftover' | 'pantry_basic' | 'extra_addition';
  allergens: AllergenId[];    // Must be >= referenced Ingredient.allergens (enforced by test!)
  prepNote?: string;
}

export interface SubstitutionRule {
  forIngredientName: string;
  swapWithName: string;
  swapAllergens: AllergenId[]; // Filtered against user's active allergen exclusions!
  ratioNote: string;
}

export interface CulinaryIdea {
  id: string;                 // ^[a-z0-9-]{3,64}$
  title: string;
  lane: IdeaLane;             // 'pivot' | 'preserve' | 'meal'
  activeMinutes: number;      // Honest active prep+cook minutes (> 0)
  totalMinutes: number;
  servings: number;           // Base yield (>= 1)
  compatibleAmounts: AmountBucket[]; // e.g., ['splash', 'half']
  effort: EffortLevel;
  kidFriendly: boolean;
  kidAdaptationNote?: string;
  roiSummary: string;         // e.g., "Uses 2 tbsp leftover paste + 0 extra groceries"
  whyItWorks: string;         // Flavor affinity explanation
  safetyWarning?: string;     // Required for freezer/reheat/perishable items
  ingredients: IdeaIngredientLine[];
  steps: {
    text: string;
    referencedIngredientNames: string[]; // Enforces BR-05 zero ghost ingredients!
  }[];
  swaps: SubstitutionRule[];
  propagatedAllergens: AllergenId[]; // Computed union of all ingredient allergens (verified in CI)
}
```

- **Contract Invariants (Tested in CI):**
  1. **Zero Ghost Ingredients (`BR-05`):** Every item in `step.referencedIngredientNames` must match an entry in `idea.ingredients`.
  2. **Allergen Propagation (`ADV-06`):** `idea.propagatedAllergens` must equal the exact union of `line.allergens` and any referenced `Ingredient.allergens`.
  3. **Unsafe Preservation Ban (`ADV-05`):** No `preserve` idea may instruct storing garlic, herbs, or low-acid mixtures in oil at room temperature.
  4. **USDA FoodKeeper Provenance (`BR-06`):** Every `isNicheOrphan` ingredient must carry non-empty `openedFridge`, `freezer`, `safetyNote`, `foodKeeperId`, and valid `https://` USDA provenance URL.
  5. **Minimum Coverage (`SAHM-UX-05`):** Every featured niche orphan ingredient must map to at least one `pivot`/`preserve` idea AND one `meal` idea.

### 6.3 Boundary 2: Deterministic Matcher Interface (`matchIdeas` Service Contract)
- **Boundary Shape:** `matchIdeas(request: MatchRequest, catalog: CatalogV1): MatchResponse`
- **Input Bounds:**
  - `query`: string trimmed, `maxLength <= 60`
  - `selectedIngredientIds`: deduplicated array, `maxLength <= 15`
  - `amountFilter`: `'any' | 'splash' | 'half' | 'full'`
  - `laneFilter`: `'all' | 'quick' | 'meal'` (`'quick'` matches `'pivot' | 'preserve'`)
  - `pantryMode`: `'only_what_i_have' | 'allow_1_to_2_extras'`
  - `userPantryIds`: `Set<string>`
  - `excludedAllergens`: `Set<AllergenId>`
  - `kidFriendlyOnly`: `boolean`
- **Deterministic Rules:**
  1. **Hard Allergen Exclusion:** Exclude any `CulinaryIdea` where `idea.propagatedAllergens ∩ excludedAllergens !== ∅`. Inside surviving ideas, strip any `SubstitutionRule` where `swap.swapAllergens ∩ excludedAllergens !== ∅`.
  2. **Pantry Gap Math (`BR-02`, `BR-03`):** Each `IdeaIngredientLine` is satisfied if `ingredientId ∈ selectedIngredientIds ∪ userPantryIds` (or `role === 'pantry_basic'` AND user didn't uncheck it). Missing non-basic items count toward `missingExtras[]`. If `pantryMode === 'only_what_i_have'`, filter out ideas with `missingExtras.length > 0`; if `allow_1_to_2_extras`, allow `missingExtras.length <= 2`.
  3. **ROI Ranking Order:** (1) Matches more selected hero leftovers (`matchedHeroCount` desc), (2) Fewer `missingExtras.length` (asc), (3) `amountFilter` fit, (4) `quick` lane boost for small amounts (`splash`), (5) `activeMinutes` (asc), (6) stable alphabetical ID tie-breaker.
  4. **Zero Dead-End Guarantee (`SAHM-UX-13`):** When `results.length === 0` for multi-ingredient `selectedIngredientIds`, `MatchResponse` returns `fallback: { reason, spotlightIdeasByIngredient, relaxedExtraIdeas, foodKeeperTips }`.

### 6.4 Boundary 3: URL Share-State Query Contract (`?i=...`)
- **Contract:** Optional read-only deep-link format `/?i=miso,ricotta&lane=quick&pantry=strict`
- **Validation Rules:**
  - Total query string cap: `<= 512` chars; ignore oversized queries cleanly without crashing.
  - `i`: comma-separated canonical IDs matching `^[a-z0-9_]{2,40}$`, max `10` items; unknown IDs are silently dropped (never rendered raw into DOM).
  - `lane`: strict enum `'all' | 'quick' | 'meal'` (default `'all'`).
  - `pantry`: strict enum `'strict' | 'extras'` (default `'strict'`).
  - Never triggers state mutations on `GET` beyond pre-filling the search selection.

### 6.5 Boundary 4: Client Persistence & JSON Backup Contract (`localStorage`)
- **Key:** `aubbies_appetite_state_v1`
- **Schema (`schemaVersion: 1`):**
  ```ts
  {
    schemaVersion: 1,
    pantryStapleIds: string[],      // max 100
    excludedAllergens: AllergenId[],// max 9
    savedIdeaIds: string[],         // max 200
    rescuedIdeaIds: string[],       // max 500
    dismissedIdeaIds: string[],     // max 200
    checkedStepsByIdea: Record<string, string[]>, // Cook Mode progress, capped
    updatedAt: string               // ISO 8601
  }
  ```
- **Compatibility & Failure Behavior:**
  - Unknown/corrupt JSON or mismatched `schemaVersion` logs a sanitized warning in dev, preserves raw backup in memory if needed or resets cleanly to defaults, and surfaces a polite non-blocking status toast (*"Saved preferences were reset due to corrupted browser data"*).
  - JSON export downloads `aubbies-appetite-backup-v1.json`; import enforces `<= 64 KB` file size, strict Zod `.strict()` validation (rejecting `__proto__`/`constructor` keys), and filters all IDs against known catalog IDs.

### 6.6 Boundary 5: PWA Manifest & Precache Asset Contract
- **`manifest.webmanifest`:** `name`, `short_name`, `start_url: "./"`, `scope: "./"`, `display: "standalone"`, `theme_color`, `background_color`, `icons` (`192x192`, `512x512` SVG/PNG with `purpose: "any"` and `"maskable"`). Relative `./` paths ensure identical operation on both root domains and GitHub Pages project subpaths (`/AubbiesAppetite/`).

### 6.7 Future v2 HTTP API Seam (`/api-review` Readiness)
If a future release introduces optional household sync or a remote catalog service, the pure `matchIdeas` contract maps 1:1 to:
- `GET /api/v1/health` → `{ status: "ok", catalogVersion, foodKeeperRevision }`
- `GET /api/v1/catalog/manifest` → `{ version, sha256, ingredientCount, ideaCount }`
- `POST /api/v1/match` → accepts `MatchRequest` JSON (`Content-Type: application/json`, max body `16 KB`, strict Zod validation, structured `{ error: { code, message } }` 400 response, no PII).

---

## 7. Pre-Coding Gate Sign-Off

| Seat | Sign-Off | Blocking Conditions Before Coding |
|---|---|---|
| **Frontend / Mobile PWA Architect** | **Approved** | Enforce `>=48px` targets, `>=16px` inputs, `100dvh`, `@container`, relative `./` PWA base path. |
| **API & Security Engineer** | **Approved** | Enforce Zod schemas on URL/storage/import, zero `dangerouslySetInnerHTML`, zero dynamic `RegExp`, strict CSP & allergen propagation tests. |
| **Culinary Data Systems Engineer** | **Approved** | Enforce USDA FoodKeeper provenance, zero ghost ingredients, 3-lane coverage per orphan item, zero unsafe oil-preservation entries. |
| **DevSecOps / Operations Lead** | **Approved** | Enforce `MeRideBike` PolyForm NC 1.0.0 governance, SHA-pinned CI/CodeQL/Release workflows, Workbox `cleanupOutdatedCaches`, and `ErrorBoundary`. |
