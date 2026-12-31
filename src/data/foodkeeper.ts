import type { FoodSafetyGuidance } from '../contracts/index.ts';

export const FOODKEEPER_REVISION = 'USDA-FoodKeeper-2024.1';

const FOODKEEPER_APP_URL =
  'https://www.foodsafety.gov/keep-food-safe/foodkeeper-app';
const USDA_LEFTOVERS_URL =
  'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety';

export const FOODKEEPER_GUIDANCE = {
  // === 4 Default Pantry Basics ===
  salt: {
    foodKeeperId: 'fk-salt',
    foodKeeperName: 'Salt (Table / Kosher / Sea)',
    openedFridge: 'Do not refrigerate (keep dry)',
    freezer: 'Do not freeze',
    pantry: 'Indefinite when kept dry and airtight',
    safetyNote:
      'Pure salt does not spoil; clumping from kitchen steam only affects texture, not safety.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  black_pepper: {
    foodKeeperId: 'fk-ground-spices',
    foodKeeperName: 'Black Pepper (Ground / Whole)',
    openedFridge: 'Not required; store cool and dark',
    freezer: 'Not required',
    pantry: '2–3 years ground (3–4 years whole peppercorns) for best aroma',
    safetyNote:
      'Timeline reflects flavor quality, not spoilage. Discard if moisture causes clumping or mold.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  cooking_oil: {
    foodKeeperId: 'fk-cooking-oil',
    foodKeeperName: 'Olive & Vegetable Cooking Oils',
    openedFridge: '3–5 months (may turn cloudy when cold, clears at room temp)',
    freezer: 'Not recommended',
    pantry: '3–5 months after opening in a cool dark cabinet',
    safetyNote:
      'Time window is for flavor quality; stale or paint-like smell indicates rancidity and should be discarded.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  water: {
    foodKeeperId: 'fk-water',
    foodKeeperName: 'Potable Drinking Water',
    openedFridge: '3–5 days in a clean covered pitcher',
    freezer: 'Indefinite as ice (6 months for best taste)',
    pantry: 'Use fresh tap or filtered water for each dish',
    safetyNote:
      'Always use clean, safe drinking water when thinning pastes, glazes, or dressings.',
    sourceUrl: FOODKEEPER_APP_URL,
  },

  // === 14 Editable Pantry Staples ===
  butter: {
    foodKeeperId: 'fk-butter',
    foodKeeperName: 'Butter (Salted / Unsalted)',
    openedFridge: '1–3 months tightly wrapped (salted lasts longest)',
    freezer: '6–9 months well wrapped',
    pantry: 'Leave out only 1–2 days max if salted and kitchen is cool',
    safetyNote:
      'Compound butters with fresh herbs or garlic must stay refrigerated (4–5 days) or frozen (up to 3 months) — never leave herb/garlic butter at room temperature.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  garlic: {
    foodKeeperId: 'fk-garlic',
    foodKeeperName: 'Fresh Garlic Bulbs',
    openedFridge: '1–2 weeks once cloves are peeled; never store raw garlic in oil at room temp',
    freezer: 'Up to 3–6 months (minced or pureed in airtight tray)',
    pantry: '3–5 months whole unpeeled in a cool, ventilated spot',
    safetyNote:
      'SAFETY WARNING: Never store raw garlic in oil at room temperature (Clostridium botulinum risk). Any garlic-oil mixture must be refrigerated and used within 4 days or frozen.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  onion: {
    foodKeeperId: 'fk-onion',
    foodKeeperName: 'Dry Onions (Yellow / Red / White)',
    openedFridge: '7–10 days once cut and wrapped tightly',
    freezer: '3–6 months diced in freezer bags (best for cooked dishes)',
    pantry: '1–2 months whole in a cool, dark, ventilated spot',
    safetyNote:
      'Uncut onions keep at room temp (quality declines if sprouted or soft). Once sliced, refrigerate within 2 hours.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  eggs: {
    foodKeeperId: 'fk-eggs',
    foodKeeperName: 'Fresh Shell Eggs',
    openedFridge: '3–5 weeks refrigerated at 40°F or below in original carton',
    freezer: 'Up to 1 year (beaten whole eggs or whites, never in shell)',
    safetyNote:
      'Cook egg dishes to 160°F (or until yolk and white are firm) unless using pasteurized eggs; refrigerate cooked egg dishes within 2 hours and eat within 3–4 days.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  flour: {
    foodKeeperId: 'fk-flour',
    foodKeeperName: 'All-Purpose Flour',
    openedFridge: '1 year airtight',
    freezer: '2 years airtight',
    pantry: '6–8 months in an airtight container',
    safetyNote:
      'SAFETY WARNING: Raw flour is not a ready-to-eat ingredient (E. coli / Salmonella risk). Always bake, boil, or cook flour thoroughly before eating.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  sugar: {
    foodKeeperId: 'fk-sugar',
    foodKeeperName: 'Granulated / Brown Sugar',
    openedFridge: 'Not needed',
    freezer: 'Not needed',
    pantry: '2 years for best quality (indefinite if kept dry and sealed)',
    safetyNote:
      'Sugar does not support bacterial growth when dry; hardened brown sugar can be softened safely.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  soy_sauce: {
    foodKeeperId: 'fk-soy-sauce',
    foodKeeperName: 'Soy Sauce / Tamari',
    openedFridge: '2–3 years after opening (refrigeration preserves bright flavor)',
    freezer: 'Not recommended',
    pantry: 'Up to 1 year after opening (unopened 3 years)',
    safetyNote:
      'High salt preserves safety, while fridge storage prevents flavor oxidation. Check label for wheat if gluten-free is required.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  vinegar: {
    foodKeeperId: 'fk-vinegar',
    foodKeeperName: 'Vinegar (Rice / Apple Cider / Red Wine)',
    openedFridge: 'Not required',
    freezer: 'Not required',
    pantry: 'Almost indefinite; best quality within 2–3 years',
    safetyNote:
      'High acidity keeps vinegar safe; cloudiness ("mother") in natural vinegars is harmless.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  lemon: {
    foodKeeperId: 'fk-lemon',
    foodKeeperName: 'Fresh Lemons (Whole & Juiced)',
    openedFridge: '3–4 weeks whole refrigerated; 3–5 days cut or juiced',
    freezer: 'Up to 3–4 months (juice in ice cube trays + zest in bag)',
    pantry: '1 week whole on counter',
    safetyNote:
      'Discard whole lemons with soft fuzzy mold. Freezing juice in 1-tbsp cubes rescues aging citrus cleanly.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  honey: {
    foodKeeperId: 'fk-honey',
    foodKeeperName: 'Honey',
    openedFridge: 'Do not refrigerate (speeds crystallization)',
    freezer: 'Not needed',
    pantry: 'Indefinite quality & safety when tightly capped',
    safetyNote:
      'Do not feed honey to infants under 12 months (infant botulism risk). Crystallized honey is safe and melts gently in warm water.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  rice: {
    foodKeeperId: 'fk-dry-rice',
    foodKeeperName: 'Dry White / Brown Rice',
    openedFridge: 'Brown rice lasts longer chilled (6–12 months)',
    freezer: '1–2 years airtight',
    pantry: 'White rice 2+ years; brown rice 6 months (oil in bran goes rancid)',
    safetyNote:
      'Dry rice is shelf-stable; once cooked, chill leftovers within 2 hours and use within 3–4 days.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  pasta: {
    foodKeeperId: 'fk-dry-pasta',
    foodKeeperName: 'Dry Pasta',
    openedFridge: 'Not needed for dry pasta; cooked pasta 3–5 days in fridge',
    freezer: 'Cooked pasta freezes 1–2 months in sauce',
    pantry: '1–2 years dry in airtight jar or box',
    safetyNote:
      'Dry pasta is a quality timeline; once cooked, refrigerate leftovers within 2 hours.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  mayo: {
    foodKeeperId: 'fk-mayonnaise',
    foodKeeperName: 'Commercial Mayonnaise',
    openedFridge: '2 months in refrigerator after opening',
    freezer: 'Do not freeze (emulsion separates)',
    pantry: 'Unopened 3–6 months; MUST refrigerate after opening',
    safetyNote:
      'Use clean utensils to avoid introducing crumbs/bacteria; discard if left above 40°F for over 2 hours.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  bread: {
    foodKeeperId: 'fk-bread',
    foodKeeperName: 'Sandwich / Artisan Bread',
    openedFridge: 'Not recommended (stales faster), though safe 1–2 weeks',
    freezer: '2–3 months sliced in freezer bag',
    pantry: '5–7 days at room temperature (artisanal 2–4 days)',
    safetyNote:
      'Discard the whole loaf if visible mold appears (mold roots spread invisibly through porous bread).',
    sourceUrl: FOODKEEPER_APP_URL,
  },

  // === 24+ Niche / Orphan Leftover Ingredients ===
  harissa: {
    foodKeeperId: 'fk-harissa',
    foodKeeperName: 'Harissa Chili Paste (Jarred / Tube)',
    openedFridge: '2–4 weeks refrigerated; keep paste surface clean and sealed',
    freezer: 'Up to 3 months in 1-tbsp frozen dollops or cubes',
    pantry: 'Unopened 12–18 months in cool pantry',
    safetyNote:
      'Use a clean spoon every time; discard immediately if surface mold or sour fermentation odor appears.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  miso: {
    foodKeeperId: 'fk-miso',
    foodKeeperName: 'Miso Paste (White / Yellow / Red)',
    openedFridge: '6–12 months tightly sealed in refrigerator',
    freezer: 'Up to 1 year (paste stays scoopable even when frozen)',
    pantry: 'Unopened paste-tub usually requires refrigeration after purchase; check label',
    safetyNote:
      'Fermented salt content preserves miso well in the fridge; slight darkening is normal quality change, but discard if fuzzy mold develops.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  gochujang: {
    foodKeeperId: 'fk-gochujang',
    foodKeeperName: 'Gochujang (Korean Chili Paste)',
    openedFridge: '6–12 months tightly covered in refrigerator',
    freezer: 'Up to 1 year airtight',
    pantry: 'Unopened 12–18 months cool/dry; refrigerate after opening',
    safetyNote:
      'High salt and fermentation preserve quality in the fridge; use a clean spoon and discard if mold appears.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  tahini: {
    foodKeeperId: 'fk-tahini',
    foodKeeperName: 'Tahini (Sesame Paste)',
    openedFridge: '3–6 months refrigerated (slows oil separation & rancidity)',
    freezer: 'Not recommended (separates texture)',
    pantry: 'Up to 1 month opened in cool dark cupboard; 6+ months unopened',
    safetyNote:
      'Natural oil separation is normal—stir thoroughly. Discard if it smells bitter, stale, or paint-like (rancid).',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  tamarind_paste: {
    foodKeeperId: 'fk-tamarind',
    foodKeeperName: 'Tamarind Concentrate / Paste',
    openedFridge: '3–6 months refrigerated in clean sealed jar',
    freezer: 'Up to 6 months in 1-tbsp ice-cube portions',
    pantry: 'Unopened 12–18 months',
    safetyNote:
      'Always scoop with a clean dry spoon; refrigerate promptly after opening and discard if moldy.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  tomato_paste: {
    foodKeeperId: 'fk-tomato-paste',
    foodKeeperName: 'Tomato Paste (Canned / Tube)',
    openedFridge: 'Canned: transfer out of tin into airtight glass/plastic, 5–7 days; Tube: 30–45 days',
    freezer: 'Up to 3 months as 1-tbsp dollops on parchment or ice-cube tray',
    pantry: 'Unopened 12–18 months',
    safetyNote:
      'Do not store leftovers inside an opened metal can; transfer to a covered non-reactive container or freeze right away.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  curry_paste: {
    foodKeeperId: 'fk-curry-paste',
    foodKeeperName: 'Thai Red or Green Curry Paste',
    openedFridge: '2–3 months refrigerated tightly sealed',
    freezer: 'Up to 6 months in 1-tbsp freezer cubes',
    pantry: 'Unopened 12–18 months',
    safetyNote:
      'Use a clean spoon each time; check ingredient label for shrimp paste or fish sauce before serving guests with seafood allergies.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  chipotle_adobo: {
    foodKeeperId: 'fk-chipotle-adobo',
    foodKeeperName: 'Chipotle Peppers in Adobo Sauce',
    openedFridge: '7–10 days transferred out of metal can into airtight glass jar',
    freezer: 'Up to 3–4 months (chopped peppers + sauce in small bag or ice-cube tray)',
    pantry: 'Unopened 18–24 months',
    safetyNote:
      'Transfer out of opened tin can immediately; freezing single-pepper portions prevents waste.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  pesto: {
    foodKeeperId: 'fk-pesto',
    foodKeeperName: 'Basil Pesto (Jarred or Fresh)',
    openedFridge: '5–7 days refrigerated (jarred up to 7–10 days; check label)',
    freezer: 'Up to 3–4 months in ice-cube tray or flat zip bag',
    pantry: 'Shelf-stable unopened only; MUST refrigerate immediately after opening',
    safetyNote:
      'Never leave opened pesto at room temp over 2 hours; freezing in 1-tbsp cubes preserves bright basil flavor safely.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  buttermilk: {
    foodKeeperId: 'fk-buttermilk',
    foodKeeperName: 'Cultured Buttermilk',
    openedFridge: '7–14 days refrigerated at 40°F or below',
    freezer: 'Up to 3 months (great in ice-cube trays for baking & marinades; shake after thawing)',
    safetyNote:
      'Keep cold at 40°F or below; discard if sour beyond normal tang, curdled abnormally, or moldy.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  ricotta: {
    foodKeeperId: 'fk-ricotta',
    foodKeeperName: 'Ricotta Cheese',
    openedFridge: '5–7 days tightly covered at 40°F or below',
    freezer: 'Up to 1–2 months (grainier texture after thawing—best for baked pasta or pancakes)',
    safetyNote:
      'High-moisture soft cheese spoils quickly; discard at first sign of pink/green spots, sliminess, or sour off-odor.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  mascarpone: {
    foodKeeperId: 'fk-mascarpone',
    foodKeeperName: 'Mascarpone Cheese',
    openedFridge: '5–7 days tightly sealed at 40°F or below',
    freezer: 'Not recommended alone (separates); freeze once baked into desserts up to 2 months',
    safetyNote:
      'Treat like fresh cream cheese—keep chilled below 40°F and discard if moldy or sour.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  heavy_cream: {
    foodKeeperId: 'fk-heavy-cream',
    foodKeeperName: 'Heavy Whipping Cream',
    openedFridge: '5–7 days after opening (up to 1 month unopened ultra-pasteurized)',
    freezer: 'Up to 2–3 months (will not whip smoothly after thawing, ideal for soups, sauces, or baking)',
    safetyNote:
      'Keep at 40°F or below; discard if sour, thickened unexpectedly, or past safety limits.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  greek_yogurt: {
    foodKeeperId: 'fk-yogurt',
    foodKeeperName: 'Plain Greek Yogurt',
    openedFridge: '7–10 days tightly sealed at 40°F or below',
    freezer: '1–2 months (for smoothies, marinades, or frozen yogurt bark)',
    safetyNote:
      'Clear whey liquid on top is normal—stir back in. Discard immediately if any fuzzy mold appears.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  coconut_milk: {
    foodKeeperId: 'fk-coconut-milk',
    foodKeeperName: 'Canned Coconut Milk',
    openedFridge: '4–5 days transferred out of can into airtight jar',
    freezer: 'Up to 3 months in ice-cube tray or freezer container (whisk smooth when thawed)',
    pantry: 'Unopened 1–2 years',
    safetyNote:
      'Never store opened coconut milk in the metal can; refrigerate within 2 hours and discard if sour or curdled.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  fresh_dill: {
    foodKeeperId: 'fk-fresh-herbs',
    foodKeeperName: 'Fresh Dill',
    openedFridge: '5–10 days wrapped in damp paper towel or upright in water with loose bag',
    freezer: 'Up to 3–4 months chopped in freezer bag or frozen with water/butter',
    safetyNote:
      'Rinse gently right before use; discard slimy or blackening stems. Never keep herb-in-oil mixtures at room temperature.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  fresh_tarragon: {
    foodKeeperId: 'fk-fresh-herbs',
    foodKeeperName: 'Fresh Tarragon',
    openedFridge: '5–7 days wrapped in lightly damp paper towel inside zip bag',
    freezer: 'Up to 3–4 months stripped leaves frozen flat or in compound butter',
    safetyNote:
      'Wash before using; freeze or chill in compound butter rather than room-temp oil infusions.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  cilantro: {
    foodKeeperId: 'fk-fresh-herbs',
    foodKeeperName: 'Fresh Cilantro (Coriander)',
    openedFridge: '7–10 days stems-down in a jar of water loosely tented in fridge',
    freezer: 'Up to 3 months finely chopped with a splash of water or lime juice in ice-cube trays',
    safetyNote:
      'Rinse well and dry before chopping; compost slimy or foul-smelling leaves.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  green_onions: {
    foodKeeperId: 'fk-green-onions',
    foodKeeperName: 'Green Onions / Scallions',
    openedFridge: '7–10 days in crisper drawer (or upright in 1 inch water, changing water every 2 days)',
    freezer: 'Up to 3–4 months sliced cleanly on a tray then bagged (no thawing needed for hot dishes)',
    safetyNote:
      'Trim slimy outer tips; rinse thoroughly before raw garnish use.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  roasted_squash: {
    foodKeeperId: 'fk-cooked-vegetables',
    foodKeeperName: 'Leftover Cooked / Roasted Squash',
    openedFridge: '3–4 days in shallow airtight container at 40°F or below',
    freezer: 'Up to 3 months mashed or cubed in airtight freezer bags',
    safetyNote:
      'Follow USDA cooked-leftover rules: chill within 2 hours of roasting and reheat thoroughly to 165°F.',
    sourceUrl: USDA_LEFTOVERS_URL,
  },
  cooked_rice: {
    foodKeeperId: 'fk-cooked-rice',
    foodKeeperName: 'Leftover Cooked Rice',
    openedFridge: '3–4 days ONLY if cooled rapidly in shallow container within 2 hours of cooking',
    freezer: 'Up to 1–2 months portioned flat in freezer bags',
    safetyNote:
      'CRITICAL SAFETY RULE (Bacillus cereus): Never leave cooked rice at room temperature over 2 hours (1 hour above 90°F). Chill fast in shallow layers, use within 3–4 days, and reheat steaming hot to 165°F once only.',
    sourceUrl: USDA_LEFTOVERS_URL,
  },
  rotisserie_chicken: {
    foodKeeperId: 'fk-cooked-poultry',
    foodKeeperName: 'Leftover Roast / Rotisserie Chicken',
    openedFridge: '3–4 days tightly wrapped or covered at 40°F or below',
    freezer: 'Up to 4 months shredded/portioned in airtight freezer bags',
    safetyNote:
      'CRITICAL SAFETY RULE: Refrigerate within 2 hours of purchase or cooking (1 hour above 90°F), use within 3–4 days, and reheat leftovers thoroughly to 165°F.',
    sourceUrl: USDA_LEFTOVERS_URL,
  },
  chickpeas: {
    foodKeeperId: 'fk-canned-beans',
    foodKeeperName: 'Opened Canned Chickpeas (Garbanzo Beans)',
    openedFridge: '3–4 days drained or in clean water inside non-metal airtight container',
    freezer: 'Up to 3 months drained and patted dry in freezer bag',
    pantry: 'Unopened cans 2–5 years',
    safetyNote:
      'Never store unused beans in the opened metal can; refrigerate within 2 hours and discard if cloudy, slimy, or sour.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  ripe_bananas: {
    foodKeeperId: 'fk-bananas',
    foodKeeperName: 'Overripe / Spotted Bananas',
    openedFridge: '3–5 days (peel darkens, fruit inside stays fine)',
    freezer: 'Up to 2–3 months peeled and sliced/halved in airtight freezer bag',
    pantry: '2–5 days at room temp depending on ripeness',
    safetyNote:
      'Brown spots mean sweeter sugar content—safe and ideal for baking/smoothies. Discard if skin splits with oozing mold or fermented alcohol smell.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  preserved_lemon: {
    foodKeeperId: 'fk-pickles-condiments',
    foodKeeperName: 'Preserved Lemons (Salt-Brined)',
    openedFridge: '6–12 months submerged in brine in refrigerator',
    freezer: 'Up to 6 months chopped rind in airtight container',
    safetyNote:
      'Keep lemons submerged under brine with clean utensils; discard if cloudy film or mold develops.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  cream_cheese: {
    foodKeeperId: 'fk-cream-cheese',
    foodKeeperName: 'Cream Cheese (Block or Tub)',
    openedFridge: '10–14 days tightly wrapped at 40°F or below',
    freezer: 'Up to 2 months (texture becomes crumbly—great for baked dishes, dips, or frostings)',
    safetyNote:
      'Do not scrape mold off soft cheese—discard the entire tub/block if mold appears.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
  stale_bread: {
    foodKeeperId: 'fk-bread',
    foodKeeperName: 'Day-Old / Stale Bread',
    openedFridge: 'Use within 3–5 days if chilled; better to freeze',
    freezer: 'Up to 3 months cubed for croutons, strata, or breadcrumbs',
    pantry: '2–4 days dry (safe if dry and mold-free)',
    safetyNote:
      'Stale/dry bread is delicious to rescue into croutons or French toast; however, ANY visible mold means discard the entire loaf immediately.',
    sourceUrl: FOODKEEPER_APP_URL,
  },
} as const satisfies Record<string, FoodSafetyGuidance>;

export type FoodKeeperKey = keyof typeof FOODKEEPER_GUIDANCE;
