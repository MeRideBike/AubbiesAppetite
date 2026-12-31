# ADR-0004: v1 Workflow Scope and UX Reconciliation

- **Status:** Accepted (Pre-Coding Democratic Consensus)
- **Date:** 2026-12-30
- **Decision Makers:** 4-Seat Expert Panel
- **Reconciles:** `ORIGINAL_REQUEST.md` (R1, R2, R4), `BR-01`..`BR-08`, `SAHM-UX-01`..`SAHM-UX-14`, `ADV-05`, `ADV-06`, `ADV-13`

---

## 1. Decision & Context

R1 established a **Three-Lane High-ROI Output** model (`5-Minute Flavor Pivots`, `Preserve & Stretch`, `Low-Friction Meals`) plus USDA FoodKeeper storage timelines and quantity-aware scaling. R2 (`SAHM-UX-01..14`) added busy-parent kitchen ergonomics: a **<=15-second zero-login start**, **3-way segmented filter (`All` / `Quick Ideas & Boosts` / `Full Meals`)**, **`Use Only What I Have` vs `+1–2 Easy Extras` toggle**, **48px+ thumb-zone navigation**, **Cook Mode with Screen Wake Lock**, **Undo toast**, **Top-9 allergen hard filtering (`ADV-06`)**, **Food Safety First guardrails (`ADV-05`)**, and a strict **v1 scope fence (`ADV-13`)**.

This ADR reconciles R1 and R2 into one cohesive, uncluttered v1 user workflow and information architecture.

---

## 2. Constraints & Quality Attributes

- **REQUIRED (`BR-01`, `SAHM-UX-01`):** Working matcher immediately on landing; `<=2 taps` and `<15s` to actionable idea.
- **REQUIRED (`BR-04`, `SAHM-UX-05`):** Support both fast non-recipe uses (5-min pivots & preservation/freezing) and low-friction full meals without overwhelming a 375px screen.
- **REQUIRED (`BR-02`, `BR-03`, `SAHM-UX-06`):** Conservative default pantry basics (`salt, black pepper, olive/cooking oil, water`) + editable `My Pantry Basics`; explicit missing-item transparency (`Ready now` vs `Needs 1: eggs`).
- **REQUIRED (`ADV-05`, `ADV-06`):** Hard-exclude Top-9 allergens (including hidden allergens in niche items & swaps); display USDA FoodKeeper storage timelines and safe-handling disclaimers; ban unsafe preservation advice (e.g., room-temp garlic/herb-in-oil).
- **REQUIRED (`ADV-13`):** Exclude auth, social feeds, barcode/receipt OCR, grocery cart upsells, and runtime LLM chat.

---

## 3. Options Considered

### Option A: Leftover-First 3-Lane Rescue Reconciled with R2 Segmented UI & 4-Tab Thumb Shell
- **Navigation (4 destinations — bottom thumb bar on mobile `<768px`, clean top nav on desktop `>=768px`):**
  1. **Match** (Home): *"What's staring at you in the fridge?"* search input (`>=16px`, synonym/typo tolerant) + horizontal/wrapping **Niche Orphan Chips** (`Harissa`, `Miso`, `Gochujang`, `Buttermilk`, `Ricotta`, `Tahini`, `Coconut milk`, `Tamarind paste`, `Fresh dill`, `Tomato paste`, etc.) + optional rough amount selector (`Splash / Tbsp`, `Half cup / jar`, `Full bunch / container`) + **Segmented Filter** (`All` | `Quick Ideas & Boosts` | `Full Meals`) + **Pantry Filter** (`Only What I Have` | `+1–2 Easy Extras`).
  2. **Saved** (`Use This Week` + gentle `Rescued` celebration badge with Undo—zero guilt counters).
  3. **Pantry** (`My Pantry Basics` 1-tap toggle checklist, separate from active leftover search).
  4. **Safety & Prefs** (Top-9 FDA Allergen & Dietary Exclusions, Food Safety First guide, USDA FoodKeeper quick reference, JSON backup export/import).
- **Reconciling R1's 3 Lanes with R2's Segmented Control:**
  - `Quick Ideas & Boosts` displays **both** R1 non-recipe lanes clearly badged on each card: **`5-Min Pivot`** (glazes, dressings, compound toppings, toast/rice/egg upgrades) and **`Preserve & Stretch`** (ice-cube tray freezing, compound butter logs, herb-oil *refrigerate/freeze* playbooks, quick pickles with shelf-life extension).
  - `Full Meals` displays R1's **`Low-Friction Meals`** ranked strictly by ROI (0 extra items first, then 1–2 common additions, scaled to leftover amount).
  - `All` surfaces top-ROI picks across all three lanes in priority order (`5-Min Pivot` & `Preserve & Stretch` + `Full Meals`).
- **Detail / Cook Mode Drawer or Route:** Large `>=17px` step text, tap-to-check ingredient & step checkboxes, `"No X? Swap with Y"` inline chips (filtered by active allergens!), `"Make It Kid-Friendly / Mild"` tip, USDA FoodKeeper storage card for selected ingredient(s), and progressive `navigator.wakeLock` *"Keep screen awake"* toggle.

### Option B: Full Pantry Inventory + Expiry Calendar + Recipe Matcher
Require users to log fridge items with purchase/expiry dates in a Pantry tab, auto-suggest expiring combos, and compute waste-saved dollar charts.

### Option C: Minimalist Single-Screen Search List (No Cook Mode, No Saved, No Allergen/Pantry Controls)
One search box returning static recipe text cards without Pantry Basics, Allergen filtering, Preservation lane, or Cook Mode.

---

## 4. Comparative Scoring Matrix (1 = Weak, 5 = Strong)

| Criterion | Option A: Reconciled 3-Lane Rescue + Cook Mode | Option B: Full Inventory + Expiry Ledger | Option C: Minimalist Search-Only |
|---|---|---|---|
| **Correctness / Rule Fidelity (`BR-01`..`BR-08`)** | **5** (Satisfies every R1 & R2 rule cleanly) | **2** (Reintroduces inventory fatigue) | **2** (Drops `BR-02`, `BR-04`, `SAHM-UX-06..10`) |
| **Food Safety & Allergen Integrity (`ADV-05`, `ADV-06`)** | **5** (Dedicated Safety tab + hard allergen filter + swap filtering) | **3** | **1** (Dangerous for allergen families) |
| **Simplicity** | **5** (4 focused views, <15s start) | **2** (Expiry dates + ledger bloat) | **5** |
| **Testability** | **5** (Clear state transitions, Undo, Cook Mode, filters) | **3** | **4** |
| **Maintainability** | **5** (Bounded component tree, clear v1 fence) | **2** | **5** |
| **Reliability / Operations** | **5** (Zero timers/notifications or OCR failures) | **2** | **5** |
| **Performance / Scale** | **5** (Instant client filtering & routing) | **3** | **5** |
| **Dependencies / Vendor Lock-In** | **5** (Zero external dependencies) | **3** (OCR/barcode libs) | **5** |
| **Migration / Rollback** | **5** (Modular tabs; easy v2 expansion) | **3** | **4** |
| **Cost / Effort** | **5** (Focused, shippable in v1) | **2** | **5** |
| **Total (Max 50)** | **50 / 50** | **25 / 50** | **41 / 50** |

---

## 5. Panel Votes & Minority Notes

| Panelist | Vote | Rationale & Notes |
|---|---|---|
| **Frontend / Mobile PWA Architect** | **Option A** | Merging R1's `5-Min Pivot` + `Preserve & Stretch` as clear badges inside R2's 3-option segmented control (`All` / `Quick Ideas & Boosts` / `Full Meals`) keeps mobile filter rows clean (no wrapping into 2 lines at 320px!) while giving full visibility to all 3 ROI lanes. |
| **API & Security Engineer** | **Option A** | Elevating Top-9 Allergen & Dietary Exclusions to a first-class persistent control—and propagating exclusions into `"Swap with"` chips—closes the `ADV-06` hidden-allergen trap. |
| **Culinary Data Systems Engineer** | **Option A** | Optional rough quantity selector (`Splash/Tbsp`, `Half cup/jar`, `Full bunch`) solves `ADV-08` quantity blindness without forcing grams/milliliters data entry. |
| **DevSecOps / Operations Lead** | **Option A** | Enforces `ADV-13` scope fence cleanly, keeping v1 lean enough for rigorous multi-layer testing and `/ship-readiness`. |

**Consensus:** **4–0 Unanimous for Option A.**

---

## 6. Consequences & Rollback / Reversibility

- **Positive:** Resolves the potential UI tension between R1's 3 output lanes and R2's 3-tab segmented toggle (`All` / `Quick Ideas & Boosts` / `Full Meals`); guarantees <15s time-to-idea, food-safety clarity, and mobile parity.
- **Trade-off:** Does not track pantry stock levels or send push expiry reminders (intentionally excluded per R1 & `ADV-13`).
- **Reversibility:** Segmented tabs and card badges are presentation-level views over the underlying `lane: 'pivot' | 'preserve' | 'meal'` field, easily adjusted without data refactoring.
- **Evidence That Would Change Choice:** User testing showing cooks strongly prefer 4 top-level segmented filter tabs instead of 3, or requesting a dedicated "Preservation Guide" top-level route.
