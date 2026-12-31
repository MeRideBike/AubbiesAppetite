# Aubbie's Appetite — SAHM Expert UX Consultation & Adversarial Review Report

**Document Type:** Stage 1A Research & Adversarial Review Deliverable (R2)  
**Target Product:** Aubbie's Appetite (Web & Mobile)  
**Status:** Complete — Ready for Architectural Reconciliation & Democratic ADRs  
**Date:** 2026-12-30  

## Evidence & Authority Basis
- **OBSERVED:** Repository root `c:\AubbiesAppetite` is currently empty (greenfield project; no existing code, package manifest, or `.engineering/` state).
- **REQUIRED:** Per `ORIGINAL_REQUEST.md` (R1–R5), the product must help home cooks—inspired by the user's fiancé—reduce food waste and make higher-ROI use of leftover, niche, or uncommon ingredients on hand (through new recipes or other useful, practical ideas), delivering an identical, accessible Web and Mobile experience meeting `/ship-readiness` standards.
- **INFERRED:** Behavioral patterns, abandonment triggers, and kitchen ergonomics synthesized from realistic Stay-at-Home-Mom (SAHM) / busy home-cook operational constraints and web/mobile adversarial threat modeling.
- **DECISION NEEDED:** Architectural choices surfaced below (data strategy, PWA/offline storage, Web+Mobile stack, share-state vs local-only) are flagged for the Stage 1B Democratic ADRs.

---

## Executive Verdict

**Would busy SAHMs and home cooks actually open and keep using Aubbie's Appetite?**  
**Conditional YES — ONLY if it solves the "15-Second 4:45 PM Test" and refuses to behave like a pantry-inventory spreadsheet.**

Most "reduce food waste / cook from your fridge" apps fail within 48 hours because they demand **upfront labor** (accounts, onboarding quizzes, barcode scanning 40 staples, tracking expiration dates) before delivering a single useful idea, and then return **fake AI slop** or **"leftover" recipes that require 8 new ingredients**.

Aubbie's Appetite wins retention if—and only if—a user holding a toddler in one arm or standing before an open fridge with half a jar of gochujang can:
1. Open the app with **zero login and zero onboarding wall**;
2. Tap or type **1–2 ingredients** in under 5 seconds (with forgiving typos & synonym chips);
3. Immediately see **high-ROI Quick Ideas (5-min boosts, sauces, freezes, snacks)** alongside **honest Full Meals** filtered by what they *actually* have on hand;
4. Execute one-handed in the kitchen with big targets, clear food-safety/allergen guardrails, and zero guilt-tripping.

---

## Part I: Stay-at-Home-Mom (SAHM) & Busy Home-Cook Expert Panel Consultation

### 1. Panel Composition & Real-World Contexts

| Panelist Archetype | Daily Reality & Constraints | Core Motivation | Primary Failure Trigger |
| :--- | :--- | :--- | :--- |
| **Panelist A: 4:45 PM Dinner-Rush Mom** | Holding a toddler on left hip, phone in right thumb; 20–30 min until meltdowns; zero ability to run to the store; picky eaters at the table. | Fast, foolproof, kid-adaptable meals using what is already in the fridge/pantry. | Tiny buttons, slow load, >2-tap search, recipes needing 6 extra items, dishonest "15-min" prep times. |
| **Panelist B: Budget-Focused Pantry & Grocery Stretcher** | Managing tight weekly grocery budget; facing half-used ricotta, 1/3 can coconut milk, wilting cilantro, lonely sweet potato before trash day. | Stretch every dollar; rescue perishable odds and ends before spoilage without eating boring mush. | Preachy waste-shaming ("you wasted $40!"), rigid exact-match search, forcing full fridge inventory entry. |
| **Panelist C: Creative Home Cook / Fiancé ("Aubbie" Archetype)** | Bought an exciting niche ingredient (miso paste, gochujang, tahini, preserved lemon, buttermilk, chipotle in adobo, mascarpone, harissa) for one recipe; 80% remains. | High-ROI, genuinely fun, varied ideas (compound butters, dressings, marinades, baking twists, fusion bowls) instead of bland repeats. | Repetitive boring results, generic "throw it in soup/pasta" filler, untested weird AI flavor combos. |
| **Panelist D: Messy-Hands / Low-Attention Kitchen Operator** | Flour/water on fingers, kitchen glare, phone screen timing out mid-step, spotty Wi-Fi near pantry/basement freezer. | Readable step cards at arm's length, screen stays awake, instant response even offline. | Hover-only info, tiny light-gray text, losing scroll position on screen lock, dead spinner on weak Wi-Fi. |

---

### 2. Trigger & Retention Analysis

#### Exact Triggers That Cause Users to Open the App
1. **The "Post-Recipe Orphan" Moment (Highest Unique Differentiator):** Just finished cooking a dish that used 2 tbsp of tomato paste, 1/4 cup buttermilk, or 1 tbsp red curry paste. User opens the app to ask: *"What cool, high-ROI things can I do with the rest of this jar over the next 7 days?"*
2. **The "4:45 PM Fridge Stare":** Dinner needs to happen *now*. Two random things are staring at the user (e.g., *wilting spinach + cream cheese* or *leftover roasted chicken + tortillas*). Needs instant ideas sorted by **fastest / fewest missing items**.
3. **The "Pre-Grocery Rescue" Sweep:** Night before shopping day—clearing out 2–3 aging items so nothing hits the bin.
4. **Weekend Curiosity / Playful Browsing:** *"I want to make dinner feel interesting without buying a whole new pantry."* Browsing niche ingredient spotlights or "Flavor Boosters."

#### Why Busy Home Cooks Abandon Similar Apps Immediately
1. **Mandatory Accounts / Onboarding Walls:** Asking for email, family size, diet quiz, and notification permissions before showing a single idea causes >70% immediate bounce at 4:45 PM.
2. **The "Inventory Chore" Trap:** Requiring users to scan barcodes or enter 50 pantry items with quantities and expiry dates feels like unpaid data entry.
3. **Fake / Untested AI Recipes:** Generated recipes with broken ratios (e.g., 2 tbsp baking powder, "caramelize onions in 3 minutes"), muddy flavors, or nonsensical steps destroy trust permanently on first try.
4. **The "8 Extra Store Runs" Betrayal:** Advertising "Cook with what you have!" and returning recipes that demand shallots, fresh thyme, white wine, and pine nuts when the user only typed `ricotta`.
5. **Cluttered Ads, Popups & SEO Life Stories:** Scrolling past 1,500 words of blog prose and jumping cookie/video banners while holding a wooden spoon.
6. **Preachy Food-Waste Guilt:** Red warning badges, guilt counters, or scolding copy ("You're wasting food!") makes exhausted parents feel judged rather than helped.
7. **Rigid Literal Search:** Typing `scallions`, `garbanzo`, `greek yogurt`, or a typo like `gochujang` -> `gochujang`/`ricota` and getting "0 results found."
8. **Desktop-First Micro-UI:** Tiny `x` buttons, hover-only tooltips, horizontal tables, and search bars hidden behind hamburger menus.

---

### 3. Concrete UI, Interaction & Low-Friction Recommendations (`SAHM-UX-*`)

#### `SAHM-UX-01`: Zero-Login, <15-Second Time-to-First-Idea Start
- **Design Rule:** Launch directly into the working ingredient-matching surface with zero signup wall, zero modal onboarding wizard, and zero cookie-wall bloat.
- **Persistence:** Store saved ideas, "My Pantry Basics," and dietary exclusions locally (`localStorage`/IndexedDB) automatically. Offer optional manual JSON/backup export later—never force auth.
- **Acceptance Criterion:** On cold load (Web & Mobile), a user can tap 1 ingredient chip and view actionable ideas in **<= 2 taps and < 15 seconds**.

#### `SAHM-UX-02`: One-Handed Thumb-Zone Layout & 48px+ Kitchen Tap Targets
- **Design Rule:** Place primary navigation and primary action controls in the lower **thumb zone** on mobile viewports (bottom nav bar with max 3–4 destinations: e.g., `Match`, `Saved`, `Pantry`, `Safety/Prefs`). On desktop, provide clean equivalent navigation without shrinking interactive targets.
- **Ergonomics:** All buttons, chips, checkboxes, and toggles MUST have a minimum interactive hit area of **`48x48px`** (prefer `52px+` for primary CTAs) with at least `8px` spacing between adjacent targets to tolerate one-handed use and wet/messy fingers.
- **Acceptance Criterion:** Automated layout/a11y checks verify >=48px target sizes and zero overlapping hit areas across 320px–1440px viewports.

#### `SAHM-UX-03`: "What's Staring at You?" 1–2 Ingredient Hero Start + Niche Orphan Chips
- **Design Rule:** Center the home screen on one warm, inviting prompt (*"What's staring at you in the fridge?"*) with a prominent search bar (`>=16px` font to prevent iOS auto-zoom) AND immediately visible, horizontally-scrollable/wrapping **Quick-Pick Niche & Leftover Chips** (e.g., `Tomato paste`, `Coconut milk`, `Gochujang`, `Ricotta`, `Miso`, `Buttermilk`, `Tahini`, `Fresh herbs`, `Ripe bananas`, `Pesto`).
- **Multi-Ingredient Selection:** Allow picking 1, 2, or 3+ ingredients effortlessly as removable pill chips—including a **"Single-Ingredient Spotlight"** mode when only 1 niche item is selected.
- **Acceptance Criterion:** Users get rich, high-ROI ideas from **just 1 ingredient** (especially niche/orphan items), and even sharper matches when adding a 2nd or 3rd.

#### `SAHM-UX-04`: Forgiving Culinary Search, Synonyms, Forms & Typo Tolerance
- **Design Rule:** Search MUST normalize synonyms (`scallions` = `green onions`, `cilantro` = `fresh coriander`, `garbanzo beans` = `chickpeas`, `heavy cream` = `whipping cream`, `yogurt` = `Greek yogurt`), singular/plural forms, common misspellings (`gochujang`/`gochujang`, `ricota`/`ricotta`, `tahini`/`tahina`, `mascarpone`/`marscapone`), and common leftovers (`rotisserie chicken`, `cooked rice`, `stale bread`).
- **Acceptance Criterion:** Misspelled or regional-synonym queries resolve cleanly to canonical ingredients with zero false "0 results" dead ends.

#### `SAHM-UX-05`: First-Class "Quick Ideas & Saves" vs "Full Meals" Toggle
- **Design Rule:** High-ROI waste reduction isn't always a 45-minute dinner. Provide a prominent segmented control right above/beside results:
  - **`All`**
  - **`Quick Ideas & Boosts`** (2–10 min uses: compound miso butter, gochujang mayo, coconut-milk oatmeal/smoothie, ricotta toast upgrades, herb oil, freeze-in-ice-cube-tray preservation)
  - **`Full Meals`** (complete breakfast/lunch/dinner recipes)
- **Acceptance Criterion:** Every niche ingredient in the curated dataset has both Quick Ideas/Boosts (including preservation/freeze hacks where safe) AND Full Meals.

#### `SAHM-UX-06`: Transparent Pantry Reality Filter ("Only What I Have" vs "Okay with 1–2 Extras")
- **Design Rule:** Never ambush the user with hidden missing ingredients. Provide a 1-tap toggle:
  - **`Use Only What I Have`** (relies only on selected item(s) + user's checked pantry basics)
  - **`+1–2 Easy Extras`** (transparently badges the exact missing item(s) like `Needs: eggs` right on the card)
- **Pantry Basics Setup:** Pre-populate a realistic, lightweight **Pantry Basics** checklist (salt, pepper, olive oil, butter, garlic, onion, soy sauce, flour, eggs, vinegar, sugar, rice, pasta) editable in 1 tap—so users who don't keep soy sauce or butter aren't lied to, and users aren't forced to type "salt and oil" every time.
- **Acceptance Criterion:** Cards explicitly display `"0 extra needed"` or exact missing ingredient names (`"Missing 1: tortillas"`) before the user taps into details.

#### `SAHM-UX-07`: Clear Scannable Decision Badges (`ROI`, `Time`, `Effort`, `Kid-Friendly`, `Allergens`)
- **Design Rule:** Each result card stays uncluttered (max 3–4 compact visual cues) showing:
  1. **Active Time** (honest prep+cook time, e.g. `10 min`)
  2. **ROI / Stretch Tag** (e.g., `Uses whole half-jar`, `Makes 4 servings`, `Freezer-friendly`, `5-min upgrade`)
  3. **Effort / Style Tag** (`No-Cook`, `1-Pan`, `Sheet Pan`, `Kid-Friendly` / `Easily Mild`)
  4. **Match Status** (`Ready now` vs `+1 item`) & **Allergen Warning** if relevant.
- **Acceptance Criterion:** A dinner-rush parent can evaluate whether an idea fits their evening in **< 3 seconds of scanning**.

#### `SAHM-UX-08`: Built-In Flavor Swaps & "Make It Kid-Friendly / Mild" Hints
- **Design Rule:** On detail views, include concise **"No [X]? Swap with [Y]"** inline chips (e.g., *"No lime? Use lemon or splash of rice vinegar"*, *"Spicy? Serve gochujang glaze on the side for kids"*).
- **Acceptance Criterion:** Every meal/idea detail card offers practical pantry swaps and/or family-adaptation tips where applicable, without hiding them in hover tooltips.

#### `SAHM-UX-09`: Non-Destructive Actions, "Saved for This Week," & Celebratory "Rescued It!" Feedback with Undo
- **Design Rule:** Let users tap **Save (`Use This Week`)**, **Mark Used / Made It**, or **Dismiss/Hide** with an immediate **5–8 second Undo toast** for accidental taps.
- **Tone:** Celebrate wins gently (*"Rescued! Another jar put to delicious work"*); NEVER show negative waste-guilt counters or scolding language.
- **Acceptance Criterion:** Dismissing or removing an item/saved card always surfaces an accessible Undo action; no punitive waste metrics exist.

#### `SAHM-UX-10`: Kitchen-Proof Cook Mode (Large Text, Step Checkboxes, Screen Wake Lock)
- **Design Rule:** When viewing a recipe/idea detail screen:
  - Body text `>= 16px`, step text `>= 17–18px` with generous line height (`1.5+`);
  - Interactive tap-to-check ingredient & step checkboxes (48px+ touch rows);
  - Progressive-enhancement **Screen Wake Lock toggle** (`navigator.wakeLock`, silently ignored if unsupported) labeled clearly (*"Keep screen awake while cooking"*) so flour-covered hands don't have to unlock the phone every 90 seconds.
- **Acceptance Criterion:** Cook view renders cleanly without horizontal scroll on 320px+ screens, preserves checked state across accidental refreshes, and handles unsupported Wake Lock gracefully.

#### `SAHM-UX-11`: Joyful Visual Warmth & High-Contrast Pantry Readability
- **Design Rule:** Avoid sterile dark-gray developer grids or clinical green-eco-guilt tropes. Use a warm, appetizing kitchen aesthetic (soft cream/linen surface, deep espresso/charcoal ink meeting WCAG AA `>=4.5:1` contrast, herb-sage & terracotta/saffron accents, distinct non-color icons alongside color badges).
- **Acceptance Criterion:** Automated contrast audit passes WCAG 2.1/2.2 AA (`4.5:1` text, `3:1` UI components) across all themes/states, with zero color-only meaning.

#### `SAHM-UX-12`: Persistent "Quick Clear / Reset" & Back-Navigation Safety
- **Design Rule:** Searching or adjusting filters must never trap the user. Provide a clear `Clear all` chip when >=1 ingredient or filter is active, preserve scroll/filter state when backing out of an idea detail view, and ensure virtual keyboard dismissal never obscures results.
- **Acceptance Criterion:** Navigating `Match -> Detail -> Back` restores exact selected ingredients, toggles, and scroll/result context.

#### `SAHM-UX-13`: Honest "No Exact Match? Here Are Closest Ideas & Safe Preservation Tips" Fallback
- **Design Rule:** If `Only What I Have` yields 0 exact matches for an unusual combo (e.g., `tahini + watermelon`), never show an empty dead-end screen. Instead explain clearly (*"No exact match using only those together"*) and offer: (a) individual spotlight ideas for each selected ingredient, (b) closest `+1–2 Extras` ideas, or (c) safe short-term storage/freezing tips.
- **Acceptance Criterion:** Valid ingredient selections never terminate in a blank dead-end state.

#### `SAHM-UX-14`: Identical Feature & Ergonomic Parity Across Web and Mobile
- **Design Rule:** Mobile is not a "lite" companion and Desktop is not a spreadsheet dashboard. Both viewports share identical capabilities, filtering, Cook Mode, Saved list, and Pantry Basics—adapting layout cleanly (bottom thumb bar on mobile, clean top/side rail on desktop) with zero feature loss or hover-only traps.
- **Acceptance Criterion:** Every user journey passes end-to-end verification on both desktop (`>=1280px`) and mobile (`375px`) viewports.

---

## Part II: Adversarial Review (`/adversarial-review`)

Let's aggressively challenge hidden assumptions across **Security & Privacy**, **Food Safety & Culinary Integrity**, **Web/Mobile UX & Accessibility**, and **Feasibility, Data & Scope**.

### Summary Risk Heat Map

| ID | Category | Severity | Core Failure Mode |
| :--- | :--- | :--- | :--- |
| `ADV-01` | Security / XSS | **High** | Untrusted ingredient query, URL share state, or imported JSON triggers XSS or DOM injection |
| `ADV-02` | Security / API Keys | **High** | Shipping external recipe/LLM API keys in client bundle leads to abuse & billing exposure |
| `ADV-03` | Security / Storage & ReDoS | **Medium** | Corrupted `localStorage`/URL state crashes app or naive regex search causes UI freeze |
| `ADV-04` | Privacy | **Medium** | Accidental PII collection, invasive analytics, or unpinned third-party embeds |
| `ADV-05` | Food Safety | **Critical** | Suggesting unsafe storage/leftover rescue (e.g., old cooked rice, garlic-in-oil botulism, raw flour/egg hazards) |
| `ADV-06` | Allergens | **Critical** | Hidden allergens in niche ingredients/swaps (sesame in tahini, wheat/soy in miso/gochujang, fish in sauces) |
| `ADV-07` | Culinary Quality | **High** | Hallucinated/untested AI recipes produce inedible food, ruining user trust on first use |
| `ADV-08` | Matching Logic | **High** | Quantity/unit blindness & dishonest "pantry staple" assumptions break the promise |
| `ADV-09` | Web/Mobile Parity | **High** | Virtual keyboard overlap, iOS `100vh` clipping, input zoom (<16px), hover-only disclosures |
| `ADV-10` | Kitchen Reliability | **Medium** | Spotty kitchen Wi-Fi breaks dynamic fetches if dataset/assets aren't locally bundled or cached |
| `ADV-11` | Accessibility | **High** | Low contrast warm palettes, unlabeled icon buttons, missing focus management in drawers/modals/toasts |
| `ADV-12` | Mobile Ergonomics | **Medium** | Horizontal overflow at 320px, trapped scroll, accidental swipe-back losing input |
| `ADV-13` | Scope Creep | **High** | Auth, social feed, barcode OCR, grocery commerce, smart-fridge expiry tracking bloat v1 |
| `ADV-14` | Feasibility / Data | **High** | Relying on flaky/rate-limited free recipe APIs that lack "Quick Boosts" & niche-ingredient coverage |
| `ADV-15` | Maintainability | **Medium** | Unvalidated recipe dataset schema causes silent runtime crashes when new ingredients/ideas are added |
| `ADV-16` | Testing / Verification | **Medium** | Testing only happy-path exact strings misses synonyms, allergens, empty/corrupt storage, and mobile viewports |

---

### Detailed Adversarial Findings & Required Mitigations

#### A. Security & Privacy

##### `ADV-01` — XSS & Injection via Search Input, URL Parameters, or Recipe Content
- **Assumption Challenged:** "It's just an ingredient matcher, so input sanitization doesn't matter."
- **Attack / Failure Mode:** If ingredient chips, URL share parameters (`?i=gochujang`), or recipe descriptions are rendered via `innerHTML` / `dangerouslySetInnerHTML` or unvalidated markdown, crafted URLs or corrupted storage can execute script in the browser.
- **Required Mitigation:**
  - Never use `dangerouslySetInnerHTML`, `eval`, or unescaped HTML interpolation. Render structured data through framework auto-escaped templates.
  - Validate and bound all URL query parameters and input strings (length cap e.g. `<= 60` chars per query, `<= 15` selected chips, character sanitization).
  - Configure strict HTTP security headers (Content Security Policy `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`) in hosting/app config.

##### `ADV-02` — API Key & Cost Exposure from Client-Side External API / LLM Calls
- **Assumption Challenged:** "We can just call Spoonacular / Edamam / OpenAI directly from the frontend."
- **Attack / Failure Mode:** Any API key embedded in client-side JavaScript is public and trivially stolen; third-party recipe APIs also introduce rate limits, CORS failures, latency spikes at 4:45 PM, and billing surprises.
- **Required Mitigation:**
  - **Prefer a curated, versioned, locally bundled/static dataset** (or backend proxy if any external API is ever added, keeping secrets strictly server-side). Never embed any secret or paid API key in client bundles.

##### `ADV-03` — Malformed `localStorage` / JSON State Crashes & Search ReDoS
- **Assumption Challenged:** "`localStorage.getItem` always returns valid state and regex search is harmless."
- **Attack / Failure Mode:** Schema changes between releases, user-edited storage, or corrupted JSON can throw uncaught exceptions (`White Screen of Death`) on startup. Constructing `new RegExp(userInput)` from raw ingredient text can cause syntax errors (`[` or `(`) or catastrophic backtracking.
- **Required Mitigation:**
  - Validate all persisted state (`savedIds`, `pantryIds`, `allergens`, `dismissedIds`) with a strict runtime schema validator (e.g., Zod or explicit safe parser) that falls back cleanly to safe defaults and migrates versions cleanly.
  - Never pass raw user input into `new RegExp(...)`. Use normalized string tokenization + bounded Levenshtein / prefix matching in linear/bounded time.

##### `ADV-04` — Zero Unnecessary PII & Strict Privacy Posture
- **Assumption Challenged:** "Add user profiles, family member names, or third-party tracking scripts to personalize."
- **Attack / Failure Mode:** Dietary restrictions, allergies, and household data can constitute sensitive personal/health-adjacent info; third-party trackers bloat load time and create compliance/privacy risk.
- **Required Mitigation:** Collect **zero PII**, require **zero login** in v1, load zero third-party ad/tracking scripts, and keep preferences strictly on-device unless the user explicitly exports/shares an ingredient selection.

---

#### B. Food Safety, Allergens & Culinary Integrity

##### `ADV-05` — Unsafe Leftover Rescue, Storage Timelines, & Botulism/Pathogen Hazards
- **Assumption Challenged:** "Every leftover can be rescued—just tell the user to mix it up or store it in oil!"
- **Failure Mode (CRITICAL):**
  - Suggesting DIY garlic-in-oil or herb-in-oil stored at room temperature risks *Clostridium botulinum*.
  - Encouraging users to "rescue" questionable meat, seafood, dairy, or multi-day room-temp cooked rice (*Bacillus cereus*) without a safety check can cause foodborne illness—especially dangerous when toddlers/pregnant family members eat the food.
  - Suggesting raw cookie-dough/batter snacks with raw flour or raw eggs without heat-treating/pasteurization warnings.
- **Required Mitigation:**
  - Embed an explicit **Food Safety First** guardrail in UI & copy: *"Smart rescue starts with safety: if it smells off, shows mold, or sat out >2 hours (>1 hour in hot weather), compost/toss it—don't try to mask spoilage."*
  - **Ban unsafe preservation ideas** (no room-temp garlic/herb oil infusions, no unverified home canning) from the dataset; all herb oils/compound butters must specify **refrigerate (use within X days) or freeze**.
  - Surface concise USDA-aligned storage/reheating cues where relevant (e.g., *"Reheat leftovers to steaming hot / 165°F; freeze extra portions within 3–4 days"*).

##### `ADV-06` — Hidden Allergens in Niche Ingredients & Substitutions
- **Assumption Challenged:** "Only flag obvious allergens like peanuts or milk."
- **Failure Mode (CRITICAL):** Niche/uncommon ingredients frequently hide major FDA Top-9 allergens:
  - **Tahini / Halva** -> **Sesame** (Top-9 allergen!)
  - **Miso / Tamari / Edamame** -> **Soy** (and often **Wheat/Barley** in mugi/awase miso)
  - **Gochujang / Soy sauce / Hoisin** -> **Wheat/Gluten & Soy**
  - **Pesto** -> **Tree Nuts (pine nuts/walnuts) & Dairy (parmesan)**
  - **Fish sauce / Worcestershire / Caesar dressing** -> **Fish (anchovy)**
  - **Oyster sauce** -> **Shellfish**
  - **Buttermilk / Ricotta / Mascarpone / Ghee** -> **Dairy**
- **Required Mitigation:**
  - Model structured allergen tags (`dairy`, `eggs`, `peanuts`, `tree_nuts`, `soy`, `wheat_gluten`, `fish`, `shellfish`, `sesame`) on **every ingredient, recipe, quick idea, AND suggested swap**.
  - Provide a persistent **Allergen & Dietary Filter** (e.g., Top-9 allergens + Vegetarian/Vegan) that **hard-excludes** conflicting recipes AND conflicting swap suggestions, plus visible allergen badges on every detail card.
  - Include a clear disclaimer that users must always verify packaged product labels (brands vary—e.g., some miso is gluten-free, some isn't).

##### `ADV-07` — Hallucinated / Untested AI Recipe Slop vs. Curated Culinary Reliability
- **Assumption Challenged:** "Let's wire up an LLM to invent recipes on the fly for any ingredient combination."
- **Failure Mode:** Unvetted generative recipes frequently produce unbalanced ratios, wrong cooking temperatures, missing binding/moisture, or gross flavor clashes—destroying credibility with experienced cooks (like the fiancé) and wasting even *more* groceries for budget-conscious parents.
- **Required Mitigation:**
  - **Curated-First Strategy (Strong Recommendation for ADR):** Build a rich, chef/home-cook-vetted structured dataset of **niche/orphan ingredients + tested Quick Ideas + tested Full Meals + proven flavor pairings/swaps**, ranked by a deterministic matching & ROI engine.
  - Include **"Why this works / Flavor payoff"** notes so cooks understand the culinary logic and gain confidence to improvise.

##### `ADV-08` — Quantity Blindness & Dishonest "Pantry Staple" Assumptions
- **Assumption Challenged:** "If a user has `tomato paste` and a recipe uses `tomato paste`, it's a 100% match."
- **Failure Mode:** A user with **2 tablespoons** left in a tube cannot make a stew requiring **2 full cans (12 oz)**. Similarly, marking `fish sauce`, `mirin`, or `pine nuts` as "assumed pantry staples" triggers the "8 extra store runs" abandonment loop.
- **Required Mitigation:**
  - Distinguish **Flexible/Small-Batch Friendly** (`Works with 1–3 tbsp`) vs **Batch-Sized** (`Needs ~1 cup+`) directly in metadata/badges.
  - Keep default "Universal Basics" ultra-conservative (`salt, black pepper, cooking oil, water`), with a 1-tap customizable **My Pantry Staples** list (`butter, garlic, onion, eggs, flour, soy sauce, vinegar, sugar, rice, pasta, lemon/lime`).

---

#### C. Web + Mobile Parity, Accessibility & Kitchen Ergonomics

##### `ADV-09` — Mobile Viewport, Virtual Keyboard, Zoom & Hover Traps
- **Assumption Challenged:** "Responsive CSS grid is enough for Web + Mobile parity."
- **Failure Mode:**
  - Classic `100vh` clips behind mobile Safari/Chrome address bars.
  - Inputs with `font-size < 16px` trigger forced zoom on iOS Safari, breaking layout.
  - Sticky bottom nav bars float *above* the mobile virtual keyboard, blocking search suggestions while typing.
  - `title="..."` or hover-only tooltips hide swap tips or allergen warnings on touchscreens.
- **Required Mitigation:**
  - Use `100dvh` + `env(safe-area-inset-bottom)`;
  - Enforce `>=16px` on all form inputs;
  - Hide or un-pin bottom nav cleanly / ensure results remain visible when keyboard opens;
  - **Zero hover-only information**: every badge, swap, and allergen explanation must be visible or tap-expandable via accessible `<button>` disclosures.

##### `ADV-10` — Spotty Kitchen Wi-Fi & Offline Resilience
- **Assumption Challenged:** "Home kitchens always have fast, reliable Wi-Fi and zero connection drops."
- **Failure Mode:** Basement pantries, thick walls, or switching apps mid-cook drops state or stalls API calls right when hands are covered in sauce.
- **Required Mitigation:**
  - Local-first bundled/cached dataset (or PWA Service Worker caching static assets & catalog) so core matching, Saved Ideas, Pantry Basics, and Cook Mode work **100% offline** after initial load.

##### `ADV-11` — Accessibility Gaps in Warm/Playful UI & Dynamic Controls
- **Assumption Challenged:** "Warm pastel kitchen colors and icon-only heart/trash buttons are cute and self-explanatory."
- **Failure Mode:** Peach/sage/cream palettes frequently fail `4.5:1` text contrast and `3:1` UI boundary contrast. Icon-only buttons (`X`, heart, checkmark) fail screen readers. Filter updates or "Saved / Undo" toasts go unannounced to assistive tech.
- **Required Mitigation:**
  - Enforce WCAG 2.1/2.2 AA contrast tokens (`>=4.5:1` text, `>=3:1` interactive borders/icons);
  - Explicit `aria-label` / visible labels on all icon buttons;
  - `aria-live="polite"` status announcements for result count updates, Saved toggles, and Undo toasts;
  - Full keyboard navigability (Tab/Enter/Escape/Arrow support for chip lists, tabs, and detail drawers/modals) with visible focus rings.

##### `ADV-12` — 320px Overflow & Accidental Navigation Loss
- **Assumption Challenged:** "Designing at 390px iPhone Pro width covers all mobile devices."
- **Failure Mode:** Small phones (320px–360px) or 200% browser zoom wrap segmented toggles or chip bars off-screen, creating horizontal scrollbars.
- **Required Mitigation:** Test and enforce zero horizontal overflow (`scrollWidth <= innerWidth`) from `320px` up to `1440px+` and at 200% text zoom.

---

#### D. Feasibility, Scope Creep & Engineering Assurance

##### `ADV-13` — Scope Creep Threatening Ship-Readiness
- **Assumption Challenged:** "V1 needs user accounts, community recipe uploads, camera barcode/receipt scanning, Instacart checkout, and AI meal-plan calendars."
- **Failure Mode:** Each feature multiplies auth, privacy, moderation, OCR accuracy, and API maintenance complexity—while actively *hurting* the SAHM 15-second zero-login experience.
- **Required Mitigation:** Strictly defer to post-v1:
  - User accounts / social feeds / comments;
  - Camera OCR / barcode / receipt scanning;
  - Grocery e-commerce integrations;
  - Runtime unvetted LLM recipe generation.
  Focus v1 100% on the **high-ROI Niche/Leftover Matching + Quick Ideas & Meals + Pantry/Allergen Filter + Cook Mode + Saved List** loop.

##### `ADV-14` — External Recipe API Dependency Risk vs. Curated Domain Coverage
- **Assumption Challenged:** "Just plug into an open recipe database like TheMealDB or Spoonacular."
- **Failure Mode:** Generic recipe APIs index standard full dinners, **not** non-recipe "Quick Ideas & Boosts" (e.g., *"swirl leftover gochujang into mayo for fries/sandwiches"*, *"whip leftover ricotta with lemon zest & honey for toast"*, *"freeze leftover tomato paste in 1-tbsp parchment dollops"*), and often miss niche/global pantry ingredients or have strict free-tier rate limits.
- **Required Mitigation:** Surface this explicitly in the **Recipe & Ingredient Data Strategy ADR**: combine a high-craft curated structured catalog (covering niche/uncommon ingredients + Quick Boosts + Full Meals + Swaps + Preservation) with deterministic scoring, ensuring zero external runtime fragility.

##### `ADV-15` — Dataset Integrity & Schema Validation Drift
- **Assumption Challenged:** "Static JSON data doesn't need automated validation."
- **Failure Mode:** A typo in an ingredient ID, missing allergen tag, negative time, or broken swap reference silently hides recipes or drops allergen warnings.
- **Required Mitigation:** Enforce strict build-time / test-time **Catalog Integrity Tests** (schema validation, referential integrity of ingredient IDs, allergen propagation checks—e.g., any recipe containing `tahini` MUST carry `sesame` allergen tag—and minimum coverage assertions per featured niche ingredient).

##### `ADV-16` — Shallow Testing Blind Spots
- **Assumption Challenged:** "Unit testing the happy path of 1 exact search query proves the matcher works."
- **Failure Mode:** Fails on typos, synonyms, allergen exclusions (including swap allergens!), corrupted `localStorage`, mobile 320px/375px layout, keyboard navigation, and Undo state restoration.
- **Required Mitigation:** Require multi-layer `/semantic-testing`:
  - Unit tests for fuzzy/synonym matching, ranking, pantry-gap calculation, allergen exclusion (direct + swaps), and corrupted-storage recovery;
  - Catalog integrity contract tests;
  - Component/integration tests for full user journeys + Undo + Cook Mode;
  - Automated accessibility checks (`axe` / Playwright a11y) + real `/browser` E2E verification across desktop and mobile viewports.

---

## Part III: Reconciliation Checklist for Stage 1B Architecture, ADRs & Plan

| Target Artifact / Gate | Must Reconcile These IDs | Key Decision / Action Required |
| :--- | :--- | :--- |
| **ADR-01: Target Audience & v1 Scope** | `SAHM-UX-01`, `SAHM-UX-05`, `ADV-04`, `ADV-13` | Confirm zero-login local-first v1; lock out accounts, social, OCR, and commerce; elevate **Quick Ideas/Boosts + Full Meals** dual mode. |
| **ADR-02: Web & Mobile Delivery Strategy** | `SAHM-UX-02`, `SAHM-UX-10`, `SAHM-UX-14`, `ADV-09`, `ADV-10`, `ADV-12` | Choose responsive Web + PWA/offline-capable mobile-first architecture ensuring identical desktop/mobile parity, `>=48px` tap targets, `100dvh`, and offline resilience. |
| **ADR-03: Data, Culinary Catalog & Matching Strategy** | `SAHM-UX-03`..`SAHM-UX-08`, `ADV-02`, `ADV-07`, `ADV-08`, `ADV-14`, `ADV-15` | Decide curated deterministic culinary catalog + synonym/fuzzy matcher vs external APIs; formalize quantity/batch-size & tiered pantry model. |
| **ADR-04: Safety, Allergens & State Persistence** | `ADV-01`, `ADV-03`, `ADV-05`, `ADV-06`, `SAHM-UX-09` | Mandate Top-9 allergen propagation & filtering, USDA-aligned safety rules/copy, validated `localStorage` schema, and Undo stack. |
| **`/security-review`** | `ADV-01`..`ADV-04`, `ADV-06` | Verify CSP headers, no `dangerouslySetInnerHTML`, zero client secrets, input/URL bounds, linear search, and validated storage parsing. |
| **`/accessibility-review` & `/modern-web-guidance`** | `SAHM-UX-02`, `SAHM-UX-10`, `SAHM-UX-11`, `ADV-09`, `ADV-11`, `ADV-12` | Verify WCAG 2.2 AA contrast, `48px+` targets, `aria-live` announcements, zero hover-only info, `>=16px` inputs, and 320px–1440px parity. |
| **`/semantic-testing` & `/browser` Gate** | `SAHM-UX-01`..`SAHM-UX-14`, `ADV-05`, `ADV-06`, `ADV-15`, `ADV-16` | Add catalog allergen-propagation tests, fuzzy/synonym tests, corrupt-storage tests, a11y checks, and desktop + mobile E2E browser passes. |
