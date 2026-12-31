# Accessibility, SAHM UX Parity & Semantic Testing Review (Stage 1B — Panel B)

**Project:** Aubbie's Appetite (`c:\AubbiesAppetite`)  
**Stage:** Stage 1B Pre-Coding Reconciliation (`R3`, `R4`, `R5`)  
**Skills Applied:** `/accessibility-review`, `/semantic-testing`, `/update-system-memory`, `/build-feature`  
**Status:** Pre-Coding Review Complete — Ready for ADR Reconciliation & Stage 1C `/plan`  
**Date:** 2026-12-30  

**Evidence & Authority Basis:**
- **REQUIRED:** `ORIGINAL_REQUEST.md` (`R1`–`R5`, Acceptance Criteria), `.engineering/BUSINESS_RULES.md` (`BR-01`..`BR-08`), `.engineering/PRODUCT_VISION.md`.
- **REQUIRED / UX & RISK AUTHORITY:** `docs/research/competitive-research-report.md` (`R1`), `docs/research/sahm-ux-and-adversarial-report.md` (`SAHM-UX-01`..`14`, `ADV-01`..`16`).
- **OBSERVED:** Repository currently has no application source code or ADR files; color-contrast ratios in Section 1.2 were directly verified via WCAG 2.2 relative-luminance calculation.

---

## Executive Summary & Cross-Artifact Reconciliation

1. **Zero-Friction Kitchen Ergonomics Are Mandatory for Accessibility & Retention:** Both WCAG 2.2 AA and the SAHM UX panel (`SAHM-UX-01`..`14`) converge on the same core constraints: `>=48x48px` tap targets with `>=8px` gaps, `>=16px` input font sizes, `100dvh` + `env(safe-area-inset-bottom)` layouts, zero horizontal overflow from `320px` to `1440px+`, zero hover-only disclosures, and explicit `aria-live="polite"` feedback for dynamic filtering and Undo toasts.
2. **Terminology Reconciliation (`BR-04` vs. `SAHM-UX-05`):**
   - **OBSERVED Conflict:** `BR-04` specifies **3 output lanes** (*5-Minute Flavor Pivots*, *Preserve & Stretch*, *Low-Friction Meals*), whereas `SAHM-UX-05` specifies a compact **segmented toggle** (*All* | *Quick Ideas & Boosts* | *Full Meals*) so mobile 320px–375px viewports do not crowd.
   - **RECOMMENDATION:** Reconcile both cleanly in the UI and data model without losing either capability:
     - Top segmented filter (`role="tablist"`): **`All`** | **`Quick Ideas & Saves`** | **`Full Meals`**.
     - Every item inside **`Quick Ideas & Saves`** carries an explicit sub-lane badge & filter pill: **`5-Min Pivot`** or **`Preserve & Stretch`** (including shelf-life extension). This satisfies `BR-04`'s 3-lane culinary model while keeping the primary mobile segmented control to 3 spacious `>=48px` tabs (`SAHM-UX-05`, `ADV-12`).
3. **Multi-Layer Semantic Assurance Over Line Coverage:** Application quality will be gated by a 4-layer strategy (`Unit/Domain Invariants` -> `Catalog Contract Integrity` -> `Component/Integration` -> `Automated Axe + Playwright E2E Desktop/Mobile /browser Pass`), mapped 1:1 in `.engineering/ASSURANCE.md`.

---

## Part I: Accessibility & Mobile/Web Parity Review (`/accessibility-review` + R4)

### 1.1 Scope & Applicable Flows Audited
Every planned v1 user flow is audited against WCAG 2.2 Level AA and `SAHM-UX-01`..`14`, `ADV-09`, `ADV-11`, and `ADV-12`:
1. **Landing & 15-Second Match Flow:** Hero prompt, search bar, niche orphan chips, multi-chip selection, `Clear all`.
2. **Filtering & Ranking Controls:** Lane segmented tabs (`All` / `Quick Ideas & Saves` / `Full Meals`), Pantry Reality toggle (`Use Only What I Have` vs. `+1–2 Easy Extras`), Top-9 Allergen/Dietary exclusions.
3. **Result Cards & Honest Fallback:** Scannable badges (`Active Time`, `ROI/Stretch`, `Effort/Kid-Friendly`, `Match Status`, `Allergen Warning`), empty/incompatible combo fallback.
4. **Idea Detail & Kitchen-Proof Cook Mode:** Ingredients & swaps, kid-friendly hints, USDA FoodKeeper storage/safety box, interactive ingredient/step checklists, Screen Wake Lock toggle, portion/batch scaling.
5. **Saved (`Use This Week`), Rescued & Pantry Basics:** Save/Rescued/Dismiss actions with Undo toast, 1-tap Pantry Basics customization, optional state export/reset.

---

### 1.2 Verified WCAG 2.2 AA Warm Kitchen Palette & Non-Color Cues (`SAHM-UX-11`, `ADV-11`)

Warm kitchen aesthetics often fail contrast when pastel peach/sage backgrounds are paired with light brown or white text. All tokens below are **verified via WCAG relative luminance math** to exceed `4.5:1` for normal text and `3.0:1` for UI borders/icons:

| Token Role | Foreground Hex | Background Hex | Verified Contrast (**OBSERVED**) | WCAG 2.2 AA Threshold | Usage |
|---|---|---|---|---|---|
| Primary Ink on Linen Surface | `#231C16` (Espresso) | `#FAF6F0` (Warm Cream) | **15.61:1** | `>= 4.5:1` | Headings, body copy, recipe steps |
| Primary Ink on Card Surface | `#231C16` (Espresso) | `#FFFFFF` (Pure Linen) | **16.81:1** | `>= 4.5:1` | Card titles, ingredient quantities |
| Secondary Ink on Cream / Card | `#5C4D42` (Warm Cocoa) | `#FAF6F0` / `#FFFFFF` | **7.52:1** / **8.09:1** | `>= 4.5:1` | Subtitles, metadata, safety notes |
| Primary CTA Button | `#FFFFFF` | `#A8431B` (Terracotta) | **6.03:1** | `>= 4.5:1` | Primary actions, active CTA |
| Accent Link / Active Tab Text | `#A8431B` (Terracotta) | `#FAF6F0` / `#FFFFFF` | **5.60:1** / **6.03:1** | `>= 4.5:1` | Active links, interactive accents |
| Herb Sage CTA / Ready Status | `#FFFFFF` / `#2D5E40` | `#2D5E40` / `#FAF6F0` | **7.54:1** / **7.00:1** | `>= 4.5:1` | `Ready now` status, `Rescued` CTA |
| Badge: Ready / Preserve (Sage) | `#1E462D` (Deep Herb) | `#E7F3EB` (Soft Sage) | **9.35:1** | `>= 4.5:1` | `0 extra needed`, `Freezer-friendly` |
| Badge: Quick Boost / +Extras (Saffron) | `#5C3A00` (Deep Ochre) | `#FFF3D6` (Soft Saffron) | **9.24:1** | `>= 4.5:1` | `5-Min Pivot`, `Needs 1 item` |
| Badge: Allergen / Caution (Rust) | `#8C2D0B` (Deep Rust) | `#FCEAE3` (Soft Peach) | **7.22:1** | `>= 4.5:1` | Allergen warnings, food-safety cues |
| Input / Chip / Card Border | `#7A6B5E` (Warm Stone) | `#FAF6F0` / `#FFFFFF` | **4.77:1** / **5.13:1** | `>= 3.0:1` | Input outlines, unselected chip borders |
| Undo Toast Surface & Action | `#FAF6F0` / `#F4B860` | `#231C16` (Espresso) | **15.61:1** / **9.50:1** | `>= 4.5:1` | Toast message + `Undo` button |
| Focus Ring (`:focus-visible`) | `#231C16` (3px solid + 2px `#FAF6F0` halo) | Any light or `#A8431B` surface | **15.61:1** | `>= 3.0:1` (WCAG 2.4.11/13) | Keyboard focus indicator on all controls |

**Non-Color Cue Invariant (`SAHM-UX-11`, `ADV-11`):**
- **REQUIRED:** Color must NEVER be the sole carrier of meaning.
  - `Ready now (0 extras)` pairs sage tint + checkmark icon (`✓`) + explicit text `"0 extras needed"`.
  - `+1–2 Extras` pairs saffron tint + plus/basket icon (`+`) + explicit item list (`"Needs: eggs"`).
  - `Allergen Warning` pairs rust tint + warning triangle icon (`▲`) + explicit allergen names (`"Contains: Sesame, Soy"`).
  - `Preserve & Stretch` vs. `5-Min Pivot` vs. `Full Meal` each render distinct text labels and inline SVG icons (`aria-hidden="true"`).

---

### 1.3 Touch Targets, Viewport Safety & Virtual Keyboard Rules (`SAHM-UX-02`, `ADV-09`, `ADV-12`)

| Requirement | Concrete Engineering Specification | Verification Target |
|---|---|---|
| **Touch Target Size (`SAHM-UX-02`)** | Every interactive `<button>`, `<a>`, `<input type="checkbox">` wrapper, chip, tab, and close/remove `X` control MUST render a minimum hit box of **`48x48px`** (`min-height: 48px; min-width: 48px`). Primary CTAs (`View Idea`, `Cook Mode`, `Mark Rescued`, `Undo`) target **`52px`** height. | Automated Playwright bounding-box scan on `375x812` & `320x568`. |
| **Target Spacing (`SAHM-UX-02`)** | Minimum **`8px`** (`0.5rem`) gap between adjacent interactive hit boxes in chip rows, segmented tabs, card action footers, and bottom nav items to prevent wet-hand mis-taps. | CSS gap tokens + bounding-box edge-distance check (`>= 8px`). |
| **No iOS Auto-Zoom (`ADV-09`)** | All `<input>`, `<select>`, and `<textarea>` elements MUST compute to **`font-size >= 16px` (`1rem`)**. | Computed style assertion on search input and Pantry/quantity controls. |
| **Viewport Height & Safe Areas (`ADV-09`)** | Root shell uses `min-height: 100dvh` (never `100vh`) and bottom navigation / sticky drawers add `padding-bottom: env(safe-area-inset-bottom)`. | CSS audit + mobile browser test. |
| **Zero Horizontal Overflow (`ADV-12`)** | `document.documentElement.scrollWidth <= window.innerWidth` across **`320px`**, **`375px`**, **`768px`**, **`1280px`**, **`1440px`**, AND at **200% browser text zoom**. Chip groups wrap (`flex-wrap: wrap`) or provide safe horizontal scrolling contained within their own `max-width: 100%` track without expanding page width; segmented tabs wrap gracefully or stack cleanly at `320px`. | Playwright overflow assertions at `320x568`, `375x812`, `1280x800`, plus 200% zoom check. |
| **Virtual Keyboard Non-Occlusion (`ADV-09`)** | On touch/narrow viewports (`max-width: 767px`), when the search input or filter input has focus (`:focus-within` / input-focused state or `visualViewport` shrink), the fixed bottom nav bar MUST **un-pin or hide cleanly** so autocomplete suggestions and top results are never trapped behind the virtual keyboard or sticky nav. | Component/Playwright focus-state simulation on `375x812`. |
| **Zero Hover-Only Content (`ADV-09`)** | Never rely on `:hover` or HTML `title="..."` for ingredient swaps, allergen explanations, shelf-life details, or kid-friendly tips. Every disclosure is visible inline or toggled via an explicit `<button aria-expanded="...">` control. | Code/DOM review + touch Playwright test. |

---

### 1.4 Landmarks, Accessible Names, `aria-live`, Keyboard & Reduced Motion (`ADV-11`, `SAHM-UX-09`, `SAHM-UX-10`, `SAHM-UX-12`)

1. **Semantic Landmarks & Heading Hierarchy:**
   - Skip link: `<a href="#main-content" class="skip-link">Skip to main content</a>` (visible on `:focus-visible`, `>=48px` hit area).
   - `<header>`: App identity + desktop primary `<nav aria-label="Primary">` (hidden on `<768px`, replaced by bottom thumb `<nav aria-label="Primary">`—only ONE visible `<nav aria-label="Primary">` rendered/exposed to AT at any viewport so screen readers do not see duplicate nav landmarks!).
   - `<main id="main-content">`: Single `<h1>` per active view (*"What's staring at you in the fridge?"*, *"Saved for This Week"*, *"My Pantry Basics"*, *"Allergens & Safety"*, or active Idea title in Detail/Cook view). Strictly monotonic `h1 -> h2 -> h3`.
   - `<footer>`: Concise USDA FoodKeeper attribution + food-safety disclaimer (non-intrusive).
2. **Accessible Names & States for All Controls:**
   - Selected ingredient chip remove button: `<button aria-label="Remove Tomato paste">` (each chip's remove `×` must still satisfy `48x48px` tap target or the entire chip acts as a `48px`-tall removable button with clear `"Remove Tomato paste"` label so two tiny sub-targets don't collide!). **RECOMMENDATION:** Make each selected ingredient pill a single unified `min-height: 48px` `<button>` labeled `"Remove [Ingredient]"` (with visual `×`), eliminating tiny sub-target hit errors.
   - Quick-pick chips: `<button type="button" aria-pressed="true|false">[Ingredient]</button>`.
   - Icon buttons (`Clear all`, `Save to This Week`, `Mark Rescued`, `Dismiss`, `Close`, `Keep screen awake`): Always include explicit `aria-label` or visible text + `aria-pressed` where stateful.
3. **Dynamic Status (`aria-live="polite"`) & Undo Toasts (`SAHM-UX-09`, `ADV-11`):**
   - **Result Count Region:** `<div role="status" aria-live="polite" aria-atomic="true">` announcing e.g. `"Showing 6 quick ideas and 3 full meals for miso"` (debounced ~300ms during typing so screen readers aren't flooded on every character).
   - **Action & Undo Toast:** `<div role="status" aria-live="polite">` announces `"Marked rescued — Coconut Lime Rice. Undo available."` or `"Dismissed. Undo available."`.
     - **Focus & Timing Safety (WCAG 2.2.1):** Toast does NOT hijack focus while the user is browsing; auto-dismiss timer (`8 seconds` for Undo) **pauses while hovered or keyboard-focused**; Undo button is reachable via keyboard (`Tab` into toast region or a dedicated Undo control) and has `>=48x48px` target size.
4. **Keyboard Navigation Matrix:**
   - **`Tab` / `Shift+Tab`:** Logical reading order: Skip link -> Header/Nav -> Search input -> Clear button -> Quick-pick chips -> Lane tabs -> Pantry filter toggle -> Result cards -> Footer/Mobile Nav.
   - **`ArrowLeft` / `ArrowRight` / `Home` / `End`:** Roving `tabindex` inside the segmented Lane `tablist` (`All`, `Quick Ideas & Saves`, `Full Meals`).
   - **`ArrowDown` / `ArrowUp` / `Enter` / `Escape`:** Inside search autocomplete listbox (`role="combobox"` + `role="listbox"` + `aria-activedescendant` or explicit visible suggestion buttons below input). `Escape` closes the suggestion list without clearing already-selected chips.
   - **Detail / Cook Modal or Route:**
     - **RECOMMENDATION:** Implement Idea Detail / Cook Mode as a **route/view transition** (or accessible `role="dialog" aria-modal="true"` with focus trap + `Escape` close + focus restoration to the opening card button). A dedicated URL/view state with an explicit `<= Back to matches` button (`>=48px`) naturally preserves scroll/filter state (`SAHM-UX-12`), avoids nested modal traps on iOS VoiceOver, and supports browser Back cleanly! If a drawer/dialog is used for Pantry/Allergens or Detail, it MUST trap focus, close on `Escape`, and restore focus to the trigger element on close.
5. **Reduced Motion (`prefers-reduced-motion: reduce`):**
   - Wrap transitions/animations (toast slides, celebration micro-animations, card transitions) in `@media (prefers-reduced-motion: reduce)` disabling motion (`animation: none; transition: none;`) while preserving immediate visual state updates.
6. **Cook Mode Ergonomics (`SAHM-UX-10`):**
   - Step text `>= 17px` (`1.0625rem`–`1.125rem`), `line-height: 1.55`.
   - Ingredient & step checklists use native `<input type="checkbox">` inside `>= 48px`-tall `<label>` rows with `>= 8px` vertical spacing and persisted check state per `ideaId` in validated storage.
   - `Keep screen awake` switch uses `<button role="switch" aria-checked="true|false">` (or native checkbox toggle). If `navigator.wakeLock` is unavailable (older browser/HTTP/desktop), display a clear non-blocking helper note (*"Auto-awake isn't supported in this browser — your checklists stay saved if your screen dims"*) instead of throwing an error.

---

### 1.5 Web & Mobile Capability Parity Matrix (`R4`, `BR-08`, `SAHM-UX-14`)

Both Desktop (`>= 1024px`, verified at `1280x800` & `1440x900`) and Mobile (`320px–767px`, verified at `375x812` & `320x568`) share **100% identical capabilities** with zero "mobile-lite" feature removal:

| Capability / Flow | Desktop Web (`1280x800` / `1440px`) | Mobile Web / PWA (`375x812` & `320x568`) | Parity Invariant Verified |
|---|---|---|---|
| **Navigation Chrome** | Top header bar (max 4 destinations: `Match`, `Saved`, `Pantry`, `Safety`) | Bottom thumb-zone nav bar (`48px+` items, safe-area inset; hides when keyboard active) | Identical 4 destinations, identical labels & active `aria-current="page"` |
| **Zero-Login Hero Start** | Search input (`>=16px`) + wrapping Niche Orphan Chips | Search input (`>=16px`) + wrapping/contained Niche Orphan Chips | Identical 1–2 tap start, `<15s` time-to-first-idea |
| **Multi-Ingredient & Amount Selector** | Chip removal (`48px+`), optional amount (`Splash/Tbsp`, `Half Cup/Jar`, `Full Bunch`) | Identical chip removal (`48px+`) + touch-friendly amount pills | Same matching & portion-scaling engine |
| **3-Lane / Segmented Filter** | `All` / `Quick Ideas & Saves` / `Full Meals` + sub-tag badges | Identical segmented control (wraps cleanly at `320px`, arrow-key & tap friendly) | Same filtering & ROI sort order |
| **Pantry Reality & Basics Editor** | `Use Only What I Have` vs `+1–2 Extras` toggle + `Pantry` view | Identical toggle + `Pantry` bottom-nav destination | Same conservative defaults & instant re-ranking |
| **Allergen & Dietary Hard Exclusion** | `Safety` view (Top-9 allergens + Veg/Vegan) | Identical `Safety` bottom-nav destination | Same hard-exclusion including swap propagation |
| **Idea Detail & Cook Mode** | `<= Back to matches` restores exact filters & scroll; checkboxes + Wake Lock status | Identical view, `>=17px` steps, `48px+` check rows, Wake Lock toggle + Back restore | Zero hover-only swaps; identical checklist persistence |
| **Saved / Rescued + Undo** | `Saved` view + `aria-live` Undo toast (8s, pause on hover/focus) | Identical `Saved` view + bottom/top non-occluding Undo toast | Same Undo stack & zero-guilt celebratory copy |
| **Honest Empty Fallback** | Spotlight + `+1–2 Extras` + USDA storage/freezing tips | Identical fallback stack | Zero dead-end empty screens |
| **Offline / Spotty Wi-Fi** | Bundled/cached local dataset works offline after first load | Identical local-first/PWA offline capability | Zero network failure during kitchen use |

---

## Part II: Multi-Layer Semantic Testing Strategy (`/semantic-testing` + R5)

Testing protects **product meaning, food safety, allergen accuracy, and cross-viewport parity**—not vanity line-coverage percentages. Every test runs at the **lowest reliable layer** without mocking away the domain behavior under test.

### 2.1 Layer 1: Unit & Domain Invariant Tests (Deterministic Core Engine)

Target: Pure matching, normalization, scaling, allergen filtering, storage parsing, and shelf-life mapping functions.

| Semantic Area | Mandatory Test Partitions (Positive, Negative, Boundary, Failure) | Linked Rule / Risk IDs |
|---|---|---|
| **Culinary Search & Typo Tolerance** | - Synonyms resolve identically (`scallions`=`green onions`, `cilantro`=`fresh coriander`, `garbanzo`=`chickpeas`, `heavy cream`=`whipping cream`).<br>- Singular/plural & diacritics (`jalapeño`/`jalapeno`, `crème fraîche`/`creme fraiche`).<br>- Typo tolerance (`ricota`->`ricotta`, `tahina`->`tahini`, `marscapone`->`mascarpone`, `gochujang` common misspellings).<br>- Negative: unrelated query returns empty suggestion list cleanly without crash. | `SAHM-UX-04` |
| **Linear / Safe Search Input (`ADV-03`, `ADV-01`)** | - Regex metacharacters (`[`, `(`, `.*+?^$\`), 500-char strings, HTML/script snippets (`<img onerror=alert(1)>`) execute in `<5ms` without `SyntaxError` or ReDoS.<br>- Input length cap (`<=60` chars) and chip cap (`<=15`) enforced cleanly. | `ADV-01`, `ADV-03` |
| **Corrupted `localStorage` & URL Recovery** | - Malformed JSON, truncated strings, wrong schema version (`version: 999`), unknown ingredient/idea IDs, XSS strings in `?i=` URL params recover safely to valid default state without throwing. | `ADV-01`, `ADV-03` |
| **Pantry Basics & ROI Ranking** | - Default Pantry Basics contains ONLY conservative basics (`salt`, `black pepper`, `cooking oil`, `water`) — never `fish sauce`, `pine nuts`, `mirin`, `shallots`.<br>- `Use Only What I Have` excludes any suggestion with `missingNonPantryCount > 0`.<br>- Ranking orders `0 extra` strictly above `+1 extra`, `+1 common` above `+2`, and penalizes specialty missing items. | `BR-02`, `BR-03`, `SAHM-UX-06`, `ADV-08` |
| **Quantity Awareness & Zero Ghost Ingredients** | - Selecting `Splash / 1–3 tbsp` flags batch-sized recipes (`Needs ~1 cup+`) vs. small-batch-friendly pivots.<br>- Scaling (`0.5x`, `1x`, `2x`) scales all ingredient amounts proportionally.<br>- **Ghost Ingredient Detector:** Every ingredient token referenced in recipe steps must map to an item in the recipe's measured ingredient list. | `BR-05`, `ADV-08` |
| **Three-Lane Output & Culinary Coherence** | - Single niche ingredient returns both `Quick Ideas & Saves` (`5-Min Pivot` + `Preserve & Stretch`) and `Full Meals`.<br>- Clashing multi-ingredient combo (e.g., `tahini` + `watermelon`) triggers honest fallback (individual spotlights + preservation + `+1–2 extras`) rather than empty crash or forced mashup. | `BR-04`, `BR-07`, `SAHM-UX-05`, `SAHM-UX-13` |
| **Top-9 Allergens + Swap Propagation** | - Enabling any Top-9 allergen (`dairy`, `eggs`, `peanuts`, `tree_nuts`, `soy`, `wheat_gluten`, `fish`, `shellfish`, `sesame`) hard-excludes all matching recipes/ideas.<br>- **Swap Propagation:** Excluded allergen also suppresses/blocks any inline `"No X? Swap with Y"` suggestion containing that allergen (e.g., `sesame` hides `tahini` swap; `tree_nuts` hides `pine nuts` / `almond` swap; `dairy` hides `butter` / `ricotta` swap). | `ADV-06`, `SAHM-UX-08` |
| **USDA FoodKeeper & Safety Guardrails** | - Storage lookups return distinct `fridge`, `freezer`, and `pantry` windows with `quality` vs `safety` distinction.<br>- No recipe/tip ever asserts unsafe room-temp meat/rice/oil preservation. | `BR-06`, `ADV-05` |

---

### 2.2 Layer 2: Catalog & Data Contract Integrity Tests (CI Gate on Dataset)

Because Aubbie's Appetite uses a curated, structured culinary dataset (`ADV-07`, `ADV-14`, `ADV-15`), **dataset bugs are runtime safety bugs**. Every CI run MUST validate the full catalog:

1. **Strict Schema Validation:** Every ingredient, idea/recipe, swap, and FoodKeeper entry passes strict schema parsing (non-empty IDs/titles, valid lane/effort/time bounds `> 0`, valid allergen enum values, explicit `amountTier`).
2. **Referential Integrity:** Every `ingredientId` referenced in `recipes/ideas`, `swaps`, `quickChips`, and `pantryBasics` exists in the canonical `ingredients` table. Zero orphaned references.
3. **Automated Allergen Propagation Audit (`ADV-06`):**
   - For every idea/recipe, compute the union of allergens of all its ingredients; assert that the idea's declared `allergens` contains every inherited allergen (e.g., any recipe using `tahini` MUST carry `sesame`; `miso` -> `soy`; `gochujang` -> `wheat_gluten`, `soy`; `pesto` -> `tree_nuts`, `dairy`; `fish sauce` -> `fish`).
   - For every swap suggestion `swapIngredientId`, assert it carries accurate allergen metadata so runtime filtering never leaks hidden allergens.
4. **Banned Unsafe Preservation Lint (`ADV-05`):**
   - Assert zero entries recommend room-temperature garlic/herb-in-oil storage, unverified home canning, or eating cooked rice/meat/dairy left out `>2h`.
   - Assert every `herb oil` or `compound butter` preservation item specifies **refrigeration limit or freezing**.
5. **Zero Ghost Ingredients Static Audit (`BR-05`):**
   - Verify every recipe/idea includes explicit non-empty `quantity` & `unit` (or `"to taste"` strictly for salt/pepper) and no step references unmeasured surprise sauces/condiments absent from the ingredient list.
6. **Niche Ingredient Coverage Contract (`BR-04`, `SAHM-UX-05`):**
   - Assert that **100% of featured niche/orphan chips** (e.g., `harissa`, `miso`, `tahini`, `gochujang`, `buttermilk`, `ricotta`, `tomato paste`, `coconut milk`, `fresh herbs/dill`, `tamarind paste`, `chipotle in adobo`, `mascarpone`) have **at least 1 `5-Min Pivot`, 1 `Preserve & Stretch`, and 1 `Low-Friction Meal`** in the catalog.
7. **USDA FoodKeeper Traceability (`BR-06`):**
   - Every storage timeline entry carries a non-empty `sourceRef` (USDA FoodKeeper reference) and distinguishes `quality` vs `safety` guidance.

---

### 2.3 Layer 3: Component & Integration Tests (Full Client State & UI Semantics)

Target: Mounted app/components with real matcher, real catalog, and simulated storage/DOM (no mocking away the matcher or allergen filter!).

1. **15-Second / 2-Tap Hero Flow (`SAHM-UX-01`, `SAHM-UX-03`, `BR-01`):** Render app cold (empty `localStorage`) -> assert zero login/modal gate -> tap 1 niche chip -> assert results render with lane badges, time, ROI/stretch, and `0 extra needed` or exact missing item names.
2. **Saved, Rescued & Dismissed + Undo Stack (`SAHM-UX-09`):** Click `Save` -> appears in `Saved` tab; click `Rescued` or `Dismiss` -> celebratory/confirming status updates `aria-live="polite"` toast -> click `Undo` -> exact card and storage state restored.
3. **Allergen & Pantry Reality Live Re-Evaluation (`SAHM-UX-06`, `ADV-06`):** Toggle `Sesame` allergen -> `tahini` matches & `tahini` swap hints disappear immediately. Uncheck `Butter` in Pantry Basics -> butter-dependent ideas flip from `Ready now` to `Needs: butter` (or hide under `Use Only What I Have`).
4. **Cook Mode Checklists & Wake Lock Fallback (`SAHM-UX-10`):** Open Idea Detail -> check 2 ingredients and 1 step -> unmount/remount app -> assert checkboxes remain checked. Toggle Wake Lock both with mocked `navigator.wakeLock` support and `undefined` (assert graceful non-crashing fallback message).
5. **Back-Navigation & Clear State (`SAHM-UX-12`):** Select 2 chips + switch to `Full Meals` -> open Detail -> click `Back to matches` -> assert both chips and `Full Meals` tab remain selected. Click `Clear all` -> resets selection cleanly.
6. **Honest Fallback Empty State (`SAHM-UX-13`):** Select incompatible combination under `Use Only What I Have` -> assert non-empty fallback view offering individual ingredient spotlights, `+1–2 Extras`, and storage tips.

---

### 2.4 Layer 4: Automated Accessibility (`axe-core`) & `/browser` E2E Verification (`R4`, `R5`)

Run against the **actual built production preview/bundle** in Playwright across **Desktop (`1280x800`)**, **Mobile (`375x812`)**, and **Small Mobile (`320x568`)**:

1. **Automated `axe-core` Audit (`@axe-core/playwright`):**
   - Run WCAG 2.0/2.1/2.2 A & AA rulesets on every view (`Match` empty, `Match` with results, `Idea Detail / Cook Mode`, `Saved`, `Pantry`, `Safety`) -> **0 critical/serious/moderate violations**.
2. **Programmatic Ergonomics & Parity Assertions:**
   - `scrollWidth <= innerWidth` at `320x568`, `375x812`, `1280x800`, `1440x900`.
   - Every visible interactive element (`button`, `a`, `input`, `[role="tab"]`, `[role="switch"]`) on `375x812` & `320x568` has bounding box `width >= 48` and `height >= 48` (or `48x48` hit target) and `>= 8px` spacing from neighbors.
   - Search `<input>` computed `fontSize >= 16px`.
   - Zero console errors, zero uncaught `pageerror`, zero HTTP `>=400` responses.
3. **Keyboard-Only & Focus-Management E2E:**
   - Navigate entire primary journey using only `Tab`, `ArrowLeft`/`ArrowRight`, `Enter`, `Space`, and `Escape`; verify visible focus indicators and focus return when closing popovers/drawers.
4. **Offline / Spotty Kitchen Reload Test (`ADV-10`):**
   - Load app, switch Playwright context to `offline: true`, perform ingredient search, toggle filters, and open Cook Mode -> verify full functionality without network errors (once PWA/offline caching from ADR is active).
5. **Security Header & CSP Check (`ADV-01`):**
   - Verify XSS payload in `?i=<script>alert(1)</script>` renders safely as inert text or is rejected without dialog/script execution; verify CSP/security headers on static host config.
6. **Final `/browser` Visual & Interactive Sign-Off (`R5`):**
   - Interactive walkthrough inspecting desktop and mobile screenshots/DOM for visual warmth, readability, non-occlusion when input focused, and zero layout clipping before `/ship-readiness`.

---

## Part III: System Memory Update Protocol (`/update-system-memory`)

To prevent knowledge drift or repeated archaeology during Stage 2 implementation, every `/build-feature` slice MUST follow the `.engineering/` memory protocol:

1. **Work Package Directory:** Create `.engineering/work/WP-<id>-<slug>/` containing:
   - `CONTEXT.md` (goal, rules/ADRs in scope, Git baseline);
   - `DISCOVERY.md` (concrete findings, edge cases uncovered);
   - `PLAN.md` (bounded files & acceptance criteria);
   - `EVIDENCE.md` (exact test/build/axe/Playwright commands & pass outputs);
   - `REVIEW.md` (diff review & adversarial findings);
   - `COMPLETION.md` (outcome, residual risks, next work).
2. **Assurance Traceability:** Update `.engineering/ASSURANCE.md` status from `PLANNED` -> `VERIFIED` only with concrete test file paths and observed run evidence.
3. **Structural Memory:**
   - Update `.engineering/TRAVERSAL_MAP.md` with new module paths, role, `Last Verified Ref` (Git commit), and `CURRENT` status.
   - Create/update concise module summaries under `.engineering/modules/` (e.g., `matcher-engine.md`, `culinary-catalog.md`, `ui-cook-mode.md`).
   - Record real defects/gotchas in `KNOWN_FAILURES.md` / `LESSONS_LEARNED.md`.
   - Refresh `CONTEXT_INDEX.md` and `RECENT_CONTEXT.md`.
4. **Invariants:** Never mark stale memory as `CURRENT` after tracked files change; never promote unverified inference as `OBSERVED`; never edit governing framework rules during feature work (log process ideas in `FRAMEWORK_IMPROVEMENTS.md` instead).

---

## Part IV: `/build-feature` Quality Gates for Implementation Slices

Every Stage 2 `/build-feature` work package MUST clear all four gates before being marked complete:

| Gate | Requirement | Blocking Rule |
|---|---|---|
| **Gate 1 — Intent & Contract Check** | Slice maps to approved ADR + `BR-*` / `SAHM-UX-*` / `ADV-*` IDs in `ASSURANCE.md`; bounded scope confirmed; no `BLOCKED` or `DECISION NEEDED` open. | Do not code around unresolved rule conflicts. |
| **Gate 2 — Domain & Catalog Integrity** | Layer 1 (Unit) + Layer 2 (Catalog Schema, Allergen Propagation, Zero Ghost Ingredients, Banned Preservation, Niche Coverage) pass with zero skipped assertions. | Any allergen-propagation or food-safety test failure blocks merge. |
| **Gate 3 — UI Integration, A11y & Parity** | Layer 3 (Component Integration) + Layer 4 (`axe-core` AA, `320px/375px/1280px` overflow/48px target checks, keyboard walkthrough, XSS/storage safety) pass with recorded command outputs. | Any `axe-core` AA violation, `320px` overflow, or `<48px` touch target blocks completion. |
| **Gate 4 — Independent Review & Memory Writeback** | Independent diff review checks for silent test weakening, `dangerouslySetInnerHTML`, client secrets, or hover-only traps; `.engineering/ASSURANCE.md`, `WORK_QUEUE.md`, `TRAVERSAL_MAP.md`, and `RECENT_CONTEXT.md` updated. | Feature cannot close without verified `EVIDENCE.md` and updated `ASSURANCE.md`. |
