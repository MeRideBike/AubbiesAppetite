# Candidate Business Rules & Invariants — Aubbie's Appetite

> **Status:** CANDIDATE (derived from `ORIGINAL_REQUEST.md` and R1 Competitive Research; subject to R2 UX Consultation and R3 ADR/Plan approval before implementation).

## BR-01: Zero-Setup Leftover-First Entry
- **Rule:** A user must be able to search/explore ideas for 1–3 leftover or niche ingredients immediately on landing without creating an account, scanning barcodes, or populating a full pantry inventory.
- **Rationale:** R1 shows barcode/data-entry fatigue causes 2–3 week churn in pantry trackers.

## BR-02: Pantry Staple Conservative Default & Transparency
- **Rule:** The app must never silently assume the user owns uncommon condiments, specialty oils, or dozens of spices. Any baseline pantry assumption must be minimal, visible, and user-overridable, and every suggested idea must explicitly distinguish **(a) ingredients you entered**, **(b) assumed basic staples**, and **(c) additional items needed**.
- **Rationale:** Directly addresses SuperCook/LLM "100-staple assumption" complaints.

## BR-03: ROI-Ranked Suggestions (Minimize Extra Purchases)
- **Rule:** Suggestions must prioritize **0 extra non-staple ingredients** first, then **1–2 low-cost/common additions**. A suggestion requiring expensive or equally niche extra ingredients must be penalized or excluded unless explicitly requested.
- **Rationale:** Buying $9 specialty items to rescue $2 of leftover tamarind paste is negative ROI.

## BR-04: Three-Lane Actionable Output (Beyond Full Recipes)
- **Rule:** Every supported leftover/niche ingredient query must support practical non-recipe outputs alongside meal recipes:
  1. **5-Minute Flavor Pivots** (sauces, glazes, dressings, toppers, quick stir-ins);
  2. **Preserve & Stretch** (freezing, compound butter, herb oil, pickling, batch prep) with shelf-life extension guidance;
  3. **Low-Friction Meals** (coherent recipes tuned to leftover quantities).
- **Rationale:** Small leftover quantities (e.g., 2 tbsp miso, 1/3 cup buttermilk) are often better served by a 5-minute pivot or freezer cube than a 45-minute dinner recipe.

## BR-05: Quantity-Aware Scaling & Zero "Ghost Ingredients"
- **Rule:** Every ingredient referenced in instructions/steps must appear in the ingredient/supply list with an explicit quantity or clear unit (no unmeasured "ghost ingredients"), and portion scaling must scale all proportional components consistently.
- **Rationale:** Fixes LLM missing-measurement and broken-scaling failures observed in R1.

## BR-06: Grounded Shelf-Life & Food-Safety Boundaries
- **Rule:** Storage/shelf-life guidance (fridge, freezer, pantry; opened vs. unopened) must trace to authoritative sources (e.g., USDA FoodKeeper open dataset) and distinguish **quality** windows from **food safety** rules. The app must never invent unverified safe minimum internal cooking temperatures or shorten safe cooking times for raw meats/poultry/seafood/egg dishes.
- **Rationale:** R1 documented dangerous LLM cook-time hallucinations and ReFED's finding that date-label confusion causes ~20% of household food waste.

## BR-07: Culinary Coherence Over Generic Slop
- **Rule:** Multi-ingredient suggestions must preserve the niche ingredient's culinary role (acid, umami, fat, heat, aromatic, body) using tested pairings/techniques rather than forcing unrelated leftovers into a single dish. If two inputs clash or work better separately, the app should recommend using them separately rather than generating an unappetizing mashup.
- **Rationale:** Avoids SuperCook "random blog mashup" and DishGen/ChatGPT "everything-into-a-stir-fry" failures.

## BR-08: Identical Web & Mobile Capability Parity
- **Rule:** All core workflows, navigation, interactive controls, and accessibility semantics must work equivalently across desktop Web and mobile viewports with no feature lockout or horizontal overflow.
- **Rationale:** Required by R4 (`ORIGINAL_REQUEST.md`).
