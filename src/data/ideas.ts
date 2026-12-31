import type {
  AllergenId,
  AmountBucket,
  DietaryFlag,
  EffortLevel,
  IdeaIngredientLine,
  IdeaItem,
  IdeaLane,
  IdeaStep,
  SwapRule,
} from '../contracts/index.ts';
import { INGREDIENT_BY_ID } from './ingredients.ts';

function requireCatalogIng(id: string) {
  const ing = INGREDIENT_BY_ID.get(id);
  if (!ing) {
    throw new Error(`Missing catalog ingredient "${id}" while building ideas.`);
  }
  return ing;
}

function hero(
  ingredientId: string,
  quantity: number,
  unit: string,
  displayName?: string,
  prepNote?: string,
): IdeaIngredientLine {
  const ing = requireCatalogIng(ingredientId);
  return {
    ingredientId,
    displayName: displayName ?? ing.name,
    quantity,
    unit,
    role: 'hero_leftover',
    allergens: [...ing.allergens],
    dietaryFlags: [...ing.dietaryFlags],
    ...(prepNote ? { prepNote } : {}),
  };
}

function basic(
  ingredientId: 'salt' | 'black_pepper' | 'cooking_oil' | 'water',
  quantity: number,
  unit: string,
  displayName?: string,
  isToTaste?: boolean,
): IdeaIngredientLine {
  const ing = requireCatalogIng(ingredientId);
  return {
    ingredientId,
    displayName: displayName ?? ing.name,
    quantity,
    unit,
    ...(isToTaste ? { isToTaste: true } : {}),
    role: 'pantry_basic',
    allergens: [...ing.allergens],
    dietaryFlags: [...ing.dietaryFlags],
  };
}

function staple(
  ingredientId: string,
  quantity: number,
  unit: string,
  displayName?: string,
  prepNote?: string,
): IdeaIngredientLine {
  const ing = requireCatalogIng(ingredientId);
  return {
    ingredientId,
    displayName: displayName ?? ing.name,
    quantity,
    unit,
    role: 'extra_addition',
    allergens: [...ing.allergens],
    dietaryFlags: [...ing.dietaryFlags],
    ...(prepNote ? { prepNote } : {}),
  };
}

function extra(
  displayName: string,
  quantity: number,
  unit: string,
  allergens: AllergenId[],
  dietaryFlags: DietaryFlag[],
  prepNote?: string,
): IdeaIngredientLine {
  return {
    displayName,
    quantity,
    unit,
    role: 'extra_addition',
    allergens,
    dietaryFlags,
    ...(prepNote ? { prepNote } : {}),
  };
}

function swapCatalog(
  forIngredientName: string,
  swapIngredientId: string,
  ratioNote: string,
  swapWithName?: string,
): SwapRule {
  const ing = requireCatalogIng(swapIngredientId);
  return {
    forIngredientName,
    swapIngredientId,
    swapWithName: swapWithName ?? ing.name,
    swapAllergens: [...ing.allergens],
    swapDietaryFlags: [...ing.dietaryFlags],
    ratioNote,
  };
}

function swapCustom(
  forIngredientName: string,
  swapWithName: string,
  swapAllergens: AllergenId[],
  swapDietaryFlags: DietaryFlag[],
  ratioNote: string,
): SwapRule {
  return {
    forIngredientName,
    swapWithName,
    swapAllergens,
    swapDietaryFlags,
    ratioNote,
  };
}

interface RawIdeaInput {
  id: string;
  title: string;
  lane: IdeaLane;
  summary: string;
  activeMinutes: number;
  totalMinutes: number;
  servings: number;
  compatibleAmounts: AmountBucket[];
  effort: EffortLevel;
  kidFriendly: boolean;
  kidAdaptationNote?: string;
  roiSummary: string;
  whyItWorks: string;
  shelfLifeExtension?: string;
  safetyWarning?: string;
  ingredients: IdeaIngredientLine[];
  steps: IdeaStep[];
  swaps: SwapRule[];
}

function buildIdea(input: RawIdeaInput): IdeaItem {
  const allergenSet = new Set<AllergenId>();
  let isVegetarian = true;
  let isVegan = true;

  for (const line of input.ingredients) {
    for (const allergen of line.allergens) {
      allergenSet.add(allergen);
    }
    if (!line.dietaryFlags.includes('vegetarian')) {
      isVegetarian = false;
    }
    if (!line.dietaryFlags.includes('vegan')) {
      isVegan = false;
    }
  }

  const propagatedDietaryFlags: DietaryFlag[] = [];
  if (isVegetarian) propagatedDietaryFlags.push('vegetarian');
  if (isVegan) propagatedDietaryFlags.push('vegan');

  return {
    ...input,
    propagatedAllergens: [...allergenSet].sort(),
    propagatedDietaryFlags,
  };
}

export const IDEAS: IdeaItem[] = [
  // =========================================================================
  // 1. HARISSA PASTE (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'harissa-honey-egg-drizzle',
    title: '5-Min Harissa Honey Butter Drizzle',
    lane: 'pivot',
    summary: 'Swirl warm harissa, butter, and honey over fried eggs, toast, or roasted veggies.',
    activeMinutes: 4,
    totalMinutes: 5,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'one_pan',
    kidFriendly: false,
    kidAdaptationNote: 'Drizzle only on adult plates and serve kids plain buttered toast or eggs.',
    roiSummary: 'Uses 1–2 tbsp harissa + 0 extra groceries',
    whyItWorks: 'Honey rounds out smoky chili heat while warm butter carries harissa aromatics cleanly.',
    ingredients: [
      hero('harissa', 1.5, 'tbsp'),
      staple('butter', 2, 'tbsp'),
      staple('honey', 1, 'tsp'),
      staple('lemon', 1, 'tsp', 'Lemon juice'),
      basic('salt', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Melt Butter gently in a small skillet over low heat until foaming stops.',
        referencedIngredientNames: ['Butter'],
      },
      {
        text: 'Remove from heat and whisk in Harissa paste, Honey, Lemon juice, and Salt until glossy.',
        referencedIngredientNames: ['Harissa paste', 'Honey', 'Lemon juice', 'Salt'],
      },
      {
        text: 'Spoon warm over eggs, grain bowls, or steamed vegetables immediately.',
        referencedIngredientNames: ['Harissa paste'],
      },
    ],
    swaps: [
      swapCatalog('Honey', 'sugar', 'Use 1 tsp brown or white sugar for vegan sweetness.'),
      swapCatalog('Butter', 'cooking_oil', 'Use 2 tbsp olive oil for a dairy-free warm chili drizzle.', 'Olive oil'),
    ],
  }),
  buildIdea({
    id: 'harissa-compound-butter-log',
    title: 'Freezer Harissa Citrus Compound Butter',
    lane: 'preserve',
    summary: 'Whip leftover harissa into softened butter and freeze sliceable flavor coins for months.',
    activeMinutes: 7,
    totalMinutes: 15,
    servings: 8,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: false,
    kidAdaptationNote: 'Slice half a coin for a mild warmth on corn or baked potatoes.',
    roiSummary: 'Rescues 1/4–1/2 cup harissa into 8 instant dinner finishers',
    whyItWorks: 'Freezing harissa in butter fat locks in volatile chili-caraway aroma without jar spoilage.',
    shelfLifeExtension: 'Refrigerates 5 days or freezes up to 3 months tightly wrapped',
    safetyWarning: 'Keep chilled or frozen—do not store compound butter at room temperature.',
    ingredients: [
      hero('harissa', 3, 'tbsp'),
      staple('butter', 8, 'tbsp', 'Butter (softened)', 'room temperature'),
      staple('lemon', 1, 'tsp', 'Lemon zest'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Mash Butter (softened) with Harissa paste, Lemon zest, and Salt in a bowl until evenly marbled.',
        referencedIngredientNames: ['Butter (softened)', 'Harissa paste', 'Lemon zest', 'Salt'],
      },
      {
        text: 'Scrape onto parchment or plastic wrap, roll into a tight log, and twist ends shut.',
        referencedIngredientNames: ['Butter (softened)'],
      },
      {
        text: 'Refrigerate up to 5 days or freeze up to 3 months; slice coins straight onto hot fish, chicken, or pasta.',
        referencedIngredientNames: ['Harissa paste'],
      },
    ],
    swaps: [
      swapCatalog('Lemon zest', 'preserved_lemon', 'Finely mince 1 tbsp preserved lemon rind instead of fresh zest.'),
    ],
  }),
  buildIdea({
    id: 'harissa-squash-chickpea-sheet-pan',
    title: 'Sheet-Pan Harissa Chickpeas & Squash',
    lane: 'meal',
    summary: 'Crisp leftover chickpeas and warm roasted squash in a smoky harissa-lemon glaze.',
    activeMinutes: 10,
    totalMinutes: 25,
    servings: 3,
    compatibleAmounts: ['half', 'full'],
    effort: 'sheet_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Toss half the squash with plain oil + salt for kids, and coat the rest in harissa.',
    roiSummary: 'Uses 3 leftovers at once with 0 extra shopping',
    whyItWorks: 'High oven heat blisters chickpea skins and caramelizes natural squash sugars against spiced harissa.',
    ingredients: [
      hero('harissa', 2, 'tbsp'),
      hero('chickpeas', 1.5, 'cup', 'Canned chickpeas (drained & patted dry)'),
      hero('roasted_squash', 2, 'cup', 'Roasted squash chunks'),
      basic('cooking_oil', 1.5, 'tbsp'),
      staple('lemon', 1, 'tbsp', 'Lemon juice'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Heat oven to 425°F and toss Canned chickpeas (drained & patted dry) with Cooking oil, Harissa paste, and Salt on a sheet pan.',
        referencedIngredientNames: ['Canned chickpeas (drained & patted dry)', 'Cooking oil', 'Harissa paste', 'Salt'],
      },
      {
        text: 'Roast 15 minutes until chickpeas crackle, then scatter Roasted squash chunks onto the pan for 8 minutes to heat through.',
        referencedIngredientNames: ['Roasted squash chunks', 'Canned chickpeas (drained & patted dry)'],
      },
      {
        text: 'Finish with Lemon juice right on the hot pan and serve over rice or greens.',
        referencedIngredientNames: ['Lemon juice'],
      },
    ],
    swaps: [
      swapCatalog('Lemon juice', 'vinegar', 'Use 2 tsp apple cider or red wine vinegar for bright acidity.'),
      swapCatalog('Roasted squash chunks', 'cooked_rice', 'Skip roasting squash and spoon crispy harissa chickpeas over reheated rice (165°F).'),
    ],
  }),

  // =========================================================================
  // 2. MISO PASTE (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'miso-butter-noodles-5min',
    title: '5-Min Miso Butter Garlic Noodles',
    lane: 'pivot',
    summary: 'Silky umami pasta sauce made in the hot pot using leftover miso and starchy cooking water.',
    activeMinutes: 10,
    totalMinutes: 12,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'stovetop',
    kidFriendly: true,
    kidAdaptationNote: 'Naturally mild, savory, and kid-beloved—like upgraded buttered noodles.',
    roiSummary: 'Uses 1.5 tbsp miso + pantry pasta & butter',
    whyItWorks: 'Pasta water emulsifies fermented miso and melted butter into a glossy, restaurant-level sauce.',
    ingredients: [
      hero('miso', 1.5, 'tbsp'),
      staple('pasta', 6, 'oz'),
      staple('butter', 2, 'tbsp'),
      staple('garlic', 1, 'clove', 'Garlic (minced)'),
      basic('water', 0.33, 'cup', 'Starchy pasta water'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Boil Dry pasta until al dente, scooping out Starchy pasta water before draining.',
        referencedIngredientNames: ['Dry pasta', 'Starchy pasta water'],
      },
      {
        text: 'Warm Butter and Garlic (minced) in the pot for 45 seconds over low heat without browning.',
        referencedIngredientNames: ['Butter', 'Garlic (minced)'],
      },
      {
        text: 'Turn off heat, whisk Miso paste with Starchy pasta water until smooth, then toss Dry pasta and Black pepper until coated.',
        referencedIngredientNames: ['Miso paste', 'Starchy pasta water', 'Dry pasta', 'Black pepper'],
      },
    ],
    swaps: [
      swapCatalog('Butter', 'cooking_oil', 'Use 2 tbsp olive oil for a dairy-free vegan umami pasta.', 'Olive oil'),
      swapCatalog('Dry pasta', 'cooked_rice', 'Toss warm reheated rice (165°F) with the miso butter instead of boiling pasta.'),
    ],
  }),
  buildIdea({
    id: 'miso-scallion-ginger-butter-cubes',
    title: 'Freezer Miso Scallion Finishing Cubes',
    lane: 'preserve',
    summary: 'Blend leftover miso and scallions with butter into freezer cubes for veggies, rice, or fish.',
    activeMinutes: 8,
    totalMinutes: 15,
    servings: 10,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Savory and zero heat; melt a cube over steamed broccoli or baked potatoes.',
    roiSummary: 'Rescues leftover miso + aging green onions in 1 batch',
    whyItWorks: 'Combines two common fridge orphans into a ready-to-melt flavor base that freezes cleanly.',
    shelfLifeExtension: 'Refrigerates 5 days or freezes up to 3 months in ice-cube tray',
    safetyWarning: 'Store strictly in refrigerator or freezer—never leave scallion-butter at room temp.',
    ingredients: [
      hero('miso', 4, 'tbsp'),
      hero('green_onions', 3, 'stalk', 'Green onions (finely sliced)'),
      staple('butter', 8, 'tbsp', 'Butter (softened)'),
      staple('honey', 1, 'tsp'),
    ],
    steps: [
      {
        text: 'Stir Butter (softened), Miso paste, Green onions (finely sliced), and Honey until smooth.',
        referencedIngredientNames: ['Butter (softened)', 'Miso paste', 'Green onions (finely sliced)', 'Honey'],
      },
      {
        text: 'Press into an ice-cube tray or roll in parchment; chill 5 days max or freeze up to 3 months.',
        referencedIngredientNames: ['Butter (softened)'],
      },
      {
        text: 'Drop 1 cube onto hot rice, roasted carrots, or pan-seared salmon right before serving.',
        referencedIngredientNames: ['Miso paste'],
      },
    ],
    swaps: [
      swapCatalog('Honey', 'sugar', 'Use 1 tsp sugar for a vegan-compatible sweet balance (also swap butter).'),
    ],
  }),
  buildIdea({
    id: 'miso-egg-drop-rice-bowl',
    title: '10-Min Miso Egg-Drop Rice Soup',
    lane: 'meal',
    summary: 'Turn leftover miso, cooked rice, and eggs into a comforting, restorative one-pot soup.',
    activeMinutes: 8,
    totalMinutes: 12,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Soft egg ribbons and rice are soothing and easy for toddlers to spoon.',
    roiSummary: 'Uses 2 tbsp miso + leftover rice with 0 store runs',
    whyItWorks: 'Gentle heat preserves miso probiotics and silky egg ribbons without heavy prep.',
    safetyWarning: 'Use cooked rice chilled within 2 hours and <= 3–4 days old; simmer soup until rice reaches 165°F before swirling in miso off-heat.',
    ingredients: [
      hero('miso', 2, 'tbsp'),
      hero('cooked_rice', 1.5, 'cup'),
      staple('eggs', 2, 'large', 'Eggs (beaten)'),
      basic('water', 3, 'cup'),
      staple('soy_sauce', 1, 'tsp'),
      hero('green_onions', 2, 'stalk', 'Green onions (sliced)'),
    ],
    steps: [
      {
        text: 'Bring Water and Soy sauce to a boil, add Leftover cooked rice, and simmer 3 minutes until piping hot (165°F).',
        referencedIngredientNames: ['Water', 'Soy sauce', 'Leftover cooked rice'],
      },
      {
        text: 'Stir in a slow circle while drizzling Eggs (beaten) so thin golden ribbons set immediately.',
        referencedIngredientNames: ['Eggs (beaten)'],
      },
      {
        text: 'Turn off heat, whisk Miso paste in a ladle of broth until dissolved, stir back in, and top with Green onions (sliced).',
        referencedIngredientNames: ['Miso paste', 'Green onions (sliced)'],
      },
    ],
    swaps: [
      swapCatalog('Soy sauce', 'salt', 'Use 1/4 tsp salt instead of soy sauce to skip extra soy/wheat.'),
    ],
  }),

  // =========================================================================
  // 3. GOCHUJANG (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'gochujang-5min-creamy-dip',
    title: '5-Min Sweet-Heat Gochujang Mayo',
    lane: 'pivot',
    summary: 'Whisk 1 tbsp gochujang into mayo and vinegar for an instant burger, fry, or grain-bowl sauce.',
    activeMinutes: 3,
    totalMinutes: 3,
    servings: 4,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: false,
    kidAdaptationNote: 'Keep plain mayo aside for kids and stir gochujang into adult portions.',
    roiSummary: 'Uses 1 tbsp gochujang + 3 pantry staples in 3 min',
    whyItWorks: 'Rich mayonnaise tames chili heat while vinegar sharpens the fermented umami.',
    ingredients: [
      hero('gochujang', 1, 'tbsp'),
      staple('mayo', 0.33, 'cup', 'Mayonnaise'),
      staple('vinegar', 1, 'tsp', 'Rice or apple cider vinegar'),
      staple('honey', 1, 'tsp'),
    ],
    steps: [
      {
        text: 'Whisk Gochujang, Mayonnaise, Rice or apple cider vinegar, and Honey in a small bowl until coral-pink and smooth.',
        referencedIngredientNames: ['Gochujang', 'Mayonnaise', 'Rice or apple cider vinegar', 'Honey'],
      },
      {
        text: 'Taste and spoon onto sandwiches, roasted potatoes, or rice bowls; refrigerate leftovers up to 5 days.',
        referencedIngredientNames: ['Gochujang'],
      },
    ],
    swaps: [
      swapCatalog('Mayonnaise', 'greek_yogurt', 'Use 1/3 cup plain Greek yogurt for a lighter, egg-free tangy sauce.'),
    ],
  }),
  buildIdea({
    id: 'gochujang-freezer-marinade-packs',
    title: 'Make-Ahead Gochujang Honey Glaze Jar',
    lane: 'preserve',
    summary: 'Batch leftover gochujang with soy, garlic, and honey into an all-purpose fridge/freezer glaze.',
    activeMinutes: 5,
    totalMinutes: 5,
    servings: 8,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: false,
    kidAdaptationNote: 'Brush lightly on chicken or tofu—honey softens the chili bite.',
    roiSummary: 'Empties a half-tub of gochujang into 2 weeks of instant dinners',
    whyItWorks: 'Pre-balancing salt, sweet, and garlic turns leftover paste into a 1-pour marinade.',
    shelfLifeExtension: 'Keeps 2 weeks refrigerated in clean jar or 3 months frozen in baggies',
    safetyWarning: 'Refrigerate immediately; discard any unused marinade that touched raw meat.',
    ingredients: [
      hero('gochujang', 4, 'tbsp'),
      staple('soy_sauce', 3, 'tbsp'),
      staple('honey', 2, 'tbsp'),
      staple('vinegar', 1, 'tbsp', 'Vinegar'),
      staple('garlic', 2, 'clove', 'Garlic (minced)'),
    ],
    steps: [
      {
        text: 'Whisk Gochujang, Soy sauce, Honey, Vinegar, and Garlic (minced) in a clean glass jar until dissolved.',
        referencedIngredientNames: ['Gochujang', 'Soy sauce', 'Honey', 'Vinegar', 'Garlic (minced)'],
      },
      {
        text: 'Label with date and refrigerate up to 14 days, or freeze flat in portion bags up to 3 months.',
        referencedIngredientNames: ['Gochujang'],
      },
    ],
    swaps: [
      swapCatalog('Honey', 'sugar', 'Use 2 tbsp brown sugar for a vegan glaze base.'),
    ],
  }),
  buildIdea({
    id: 'gochujang-fried-rice-skillet',
    title: '12-Min Gochujang Egg Fried Rice',
    lane: 'meal',
    summary: 'Crisp day-old rice in a hot skillet with smoky gochujang, scallions, and scrambled egg.',
    activeMinutes: 12,
    totalMinutes: 12,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'one_pan',
    kidFriendly: false,
    kidAdaptationNote: 'Scoop out plain soy-egg fried rice for kids before stirring gochujang into the pan.',
    roiSummary: 'Uses leftover rice + gochujang + 0 store runs',
    whyItWorks: 'Caramelizing gochujang in oil concentrates savory sweetness across dry leftover grains.',
    safetyWarning: 'Only use cooked rice chilled within 2 hours and <= 3–4 days old; stir-fry until steaming hot (165°F).',
    ingredients: [
      hero('gochujang', 1.5, 'tbsp'),
      hero('cooked_rice', 2, 'cup'),
      staple('eggs', 2, 'large'),
      hero('green_onions', 2, 'stalk', 'Green onions (sliced)'),
      staple('soy_sauce', 1, 'tbsp'),
      basic('cooking_oil', 1.5, 'tbsp'),
    ],
    steps: [
      {
        text: 'Heat Cooking oil in a wide skillet over medium-high heat and scramble Eggs softly, then push aside.',
        referencedIngredientNames: ['Cooking oil', 'Eggs'],
      },
      {
        text: 'Add Leftover cooked rice, Gochujang, and Soy sauce; press flat and sear 3–4 minutes until rice heats to 165°F and crisps.',
        referencedIngredientNames: ['Leftover cooked rice', 'Gochujang', 'Soy sauce'],
      },
      {
        text: 'Fold Eggs and Green onions (sliced) through the hot rice and serve right away.',
        referencedIngredientNames: ['Eggs', 'Green onions (sliced)'],
      },
    ],
    swaps: [
      swapCatalog('Eggs', 'chickpeas', 'Stir in 1 cup drained canned chickpeas for extra plant protein instead of eggs.'),
    ],
  }),

  // =========================================================================
  // 4. TAHINI (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'tahini-lemon-magic-sauce',
    title: '5-Min Lemon Garlic Tahini Drizzle',
    lane: 'pivot',
    summary: 'Whip stubborn thick tahini with ice-cold water and lemon into a pourable café-style sauce.',
    activeMinutes: 4,
    totalMinutes: 4,
    servings: 4,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Nutty, mild, and creamy—great as a veggie dip for picky eaters.',
    roiSummary: 'Uses 1/4 cup tahini + lemon/garlic/water',
    whyItWorks: 'Tahini thickens first when hitting water, then suddenly whips pale and silky with 1 more splash.',
    ingredients: [
      hero('tahini', 4, 'tbsp'),
      staple('lemon', 2, 'tbsp', 'Lemon juice'),
      staple('garlic', 1, 'clove', 'Garlic (finely grated)'),
      basic('water', 3, 'tbsp', 'Ice-cold water'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Whisk Tahini, Lemon juice, Garlic (finely grated), and Salt together—the paste will seize and thicken.',
        referencedIngredientNames: ['Tahini', 'Lemon juice', 'Garlic (finely grated)', 'Salt'],
      },
      {
        text: 'Whisk in Ice-cold water 1 tablespoon at a time until pale, fluffy, and pourable.',
        referencedIngredientNames: ['Ice-cold water', 'Tahini'],
      },
    ],
    swaps: [
      swapCatalog('Lemon juice', 'vinegar', 'Use 1.5 tbsp apple cider or white wine vinegar if out of lemons.'),
    ],
  }),
  buildIdea({
    id: 'tahini-honey-oat-freezer-bites',
    title: 'No-Bake Tahini Honey Energy Bites',
    lane: 'preserve',
    summary: 'Roll leftover tahini, honey, and oats into grab-and-go freezer snack bites.',
    activeMinutes: 10,
    totalMinutes: 25,
    servings: 12,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Nut-free school-lunch friendly (sesame—check school sesame policy). Swap honey for maple under age 1.',
    roiSummary: 'Clears half a jar of tahini into 12 high-protein snacks',
    whyItWorks: 'Tahini binds dry oats cleanly without baking and firms up like fudge when chilled.',
    shelfLifeExtension: 'Refrigerates 10 days or freezes up to 3 months in airtight box',
    safetyWarning: 'Contains honey (not for infants under 12 months) and sesame.',
    ingredients: [
      hero('tahini', 0.5, 'cup'),
      staple('honey', 3, 'tbsp'),
      extra('Rolled oats', 1, 'cup', [], ['vegetarian', 'vegan']),
      extra('Mini chocolate chips', 2, 'tbsp', ['dairy'], ['vegetarian']),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Stir Tahini, Honey, and Salt in a bowl until smooth.',
        referencedIngredientNames: ['Tahini', 'Honey', 'Salt'],
      },
      {
        text: 'Fold in Rolled oats and Mini chocolate chips, chill 15 minutes, then roll into 12 firm balls.',
        referencedIngredientNames: ['Rolled oats', 'Mini chocolate chips'],
      },
      {
        text: 'Store refrigerated up to 10 days or freeze up to 3 months for grab-and-go snacks.',
        referencedIngredientNames: ['Tahini'],
      },
    ],
    swaps: [
      swapCustom('Mini chocolate chips', 'Raisins or chopped dates', [], ['vegetarian', 'vegan'], 'Use 2 tbsp chopped dates or raisins for dairy-free vegan bites.'),
      swapCatalog('Honey', 'sugar', 'Use 3 tbsp warm maple syrup or brown sugar + 1 tbsp water for vegan bites.'),
    ],
  }),
  buildIdea({
    id: 'tahini-garlic-chickpea-skillet',
    title: '15-Min Creamy Tahini Smashed Chickpeas',
    lane: 'meal',
    summary: 'Warm spiced chickpeas folded with lemony tahini sauce and piled on crusty toast.',
    activeMinutes: 12,
    totalMinutes: 15,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Like warm creamy hummus on toast—very mild and cozy.',
    roiSummary: 'Rescues chickpeas + tahini + bread with 0 extras',
    whyItWorks: 'Lightly crushing warm chickpeas releases starch that turns tahini and water into rich gravy.',
    ingredients: [
      hero('tahini', 3, 'tbsp'),
      hero('chickpeas', 1.5, 'cup', 'Canned chickpeas (drained)'),
      staple('bread', 4, 'slice', 'Bread (toasted)'),
      staple('lemon', 1.5, 'tbsp', 'Lemon juice'),
      staple('garlic', 1, 'clove', 'Garlic (minced)'),
      basic('cooking_oil', 1, 'tbsp'),
      basic('water', 0.25, 'cup'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Warm Cooking oil and Garlic (minced) in a skillet for 30 seconds, then add Canned chickpeas (drained) and Salt; lightly mash a third with a fork.',
        referencedIngredientNames: ['Cooking oil', 'Garlic (minced)', 'Canned chickpeas (drained)', 'Salt'],
      },
      {
        text: 'Turn heat low and stir in Tahini, Lemon juice, and Water until creamy and steaming.',
        referencedIngredientNames: ['Tahini', 'Lemon juice', 'Water'],
      },
      {
        text: 'Spoon generously over Bread (toasted) and serve immediately.',
        referencedIngredientNames: ['Bread (toasted)'],
      },
    ],
    swaps: [
      swapCatalog('Bread (toasted)', 'cooked_rice', 'Spoon creamy tahini chickpeas over reheated rice (165°F) for a gluten-free bowl.'),
    ],
  }),

  // =========================================================================
  // 5. TAMARIND PASTE (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'tamarind-5min-sweet-sour-glaze',
    title: '5-Min Sweet-Tangy Tamarind Glaze',
    lane: 'pivot',
    summary: 'Simmer tamarind paste with honey and soy sauce into a glossy dipping or stir-fry drizzle.',
    activeMinutes: 5,
    totalMinutes: 5,
    servings: 3,
    compatibleAmounts: ['splash', 'half'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Sweet-and-sour tang kids love on crispy chicken, tofu, or rice bowls.',
    roiSummary: 'Uses 1.5 tbsp tamarind + 3 pantry staples in 5 min',
    whyItWorks: 'Tamarind’s bright fruity acidity mimics a complex restaurant sweet-and-sour reduction instantly.',
    ingredients: [
      hero('tamarind_paste', 1.5, 'tbsp'),
      staple('soy_sauce', 1.5, 'tbsp'),
      staple('honey', 1.5, 'tbsp'),
      basic('water', 2, 'tbsp'),
    ],
    steps: [
      {
        text: 'Whisk Tamarind paste, Soy sauce, Honey, and Water in a small saucepan over medium heat.',
        referencedIngredientNames: ['Tamarind paste', 'Soy sauce', 'Honey', 'Water'],
      },
      {
        text: 'Simmer 2 minutes until syrupy and spoon over roasted veggies, noodles, or grilled meat.',
        referencedIngredientNames: ['Tamarind paste'],
      },
    ],
    swaps: [
      swapCatalog('Honey', 'sugar', 'Use 1.5 tbsp brown sugar for a vegan sweet-and-sour glaze.'),
    ],
  }),
  buildIdea({
    id: 'tamarind-date-freezer-cubes',
    title: 'Portioned Tamarind Pad-Thai Starter Cubes',
    lane: 'preserve',
    summary: 'Whisk remaining tamarind jar with sugar and water into ready-to-drop weeknight sauce cubes.',
    activeMinutes: 6,
    totalMinutes: 10,
    servings: 8,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Naturally mild and tangy with zero chili heat.',
    roiSummary: 'Saves the whole jar of tamarind from molding in back of fridge',
    whyItWorks: 'Pre-dissolving sticky tamarind concentrate with sweetener makes future stir-fries take 30 seconds.',
    shelfLifeExtension: 'Refrigerates 3 weeks in clean jar or freezes up to 6 months in cube tray',
    ingredients: [
      hero('tamarind_paste', 0.5, 'cup'),
      staple('sugar', 4, 'tbsp', 'Sugar (brown or white)'),
      staple('soy_sauce', 2, 'tbsp'),
      basic('water', 0.25, 'cup', 'Warm water'),
    ],
    steps: [
      {
        text: 'Whisk Tamarind paste, Warm water, Sugar (brown or white), and Soy sauce until smooth.',
        referencedIngredientNames: ['Tamarind paste', 'Warm water', 'Sugar (brown or white)', 'Soy sauce'],
      },
      {
        text: 'Pour into ice-cube tray (about 1.5 tbsp per cube) and freeze up to 6 months, or keep jarred in fridge 3 weeks.',
        referencedIngredientNames: ['Tamarind paste'],
      },
    ],
    swaps: [
      swapCatalog('Soy sauce', 'salt', 'Use 1/2 tsp salt instead of soy sauce to keep the starter gluten-free and soy-free.'),
    ],
  }),
  buildIdea({
    id: 'tamarind-spiced-chickpea-skillet',
    title: '15-Min Tangy Tamarind Chickpeas & Rice',
    lane: 'meal',
    summary: 'Sweet-sour tamarind chickpeas with caramelized onions spooned over fluffy rice.',
    activeMinutes: 15,
    totalMinutes: 18,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Sweet, tangy, and zero spice—serve chickpeas beside plain rice if preferred.',
    roiSummary: 'Uses tamarind + chickpeas + leftover rice with 0 extras',
    whyItWorks: 'Caramelized onion sweetness balances tamarind’s sharp fruit tang in a hearty vegan bowl.',
    safetyWarning: 'Reheat leftover cooked rice thoroughly to 165°F; use only rice chilled within 2 hours and <= 3–4 days old.',
    ingredients: [
      hero('tamarind_paste', 2, 'tbsp'),
      hero('chickpeas', 1.5, 'cup', 'Canned chickpeas (drained)'),
      hero('cooked_rice', 2, 'cup'),
      staple('onion', 0.5, 'medium', 'Onion (thinly sliced)'),
      staple('sugar', 1, 'tbsp'),
      basic('cooking_oil', 1, 'tbsp'),
      basic('water', 0.33, 'cup'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Sauté Onion (thinly sliced) in Cooking oil and Salt for 6 minutes until golden.',
        referencedIngredientNames: ['Onion (thinly sliced)', 'Cooking oil', 'Salt'],
      },
      {
        text: 'Add Canned chickpeas (drained), Tamarind paste, Sugar, and Water; simmer 5 minutes until glossy.',
        referencedIngredientNames: ['Canned chickpeas (drained)', 'Tamarind paste', 'Sugar', 'Water'],
      },
      {
        text: 'Reheat Leftover cooked rice to 165°F and spoon tangy chickpeas over top.',
        referencedIngredientNames: ['Leftover cooked rice'],
      },
    ],
    swaps: [
      swapCatalog('Sugar', 'honey', 'Swap 1 tbsp honey for sugar (note: honey is vegetarian, not vegan).'),
    ],
  }),

  // =========================================================================
  // 6. TOMATO PASTE (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'tomato-paste-garlic-butter-toast',
    title: '5-Min Pizza-Style Tomato Butter Toast',
    lane: 'pivot',
    summary: 'Spread caramelized tomato paste and garlic butter on toasted bread for an instant savory snack.',
    activeMinutes: 5,
    totalMinutes: 7,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Tastes like crispy garlic-bread pizza; top with mozzarella if you have any.',
    roiSummary: 'Uses 2 tbsp tomato paste + bread/butter in 5 min',
    whyItWorks: 'Toasting tomato paste gently in butter turns raw canned tang into deep pizza-sauce sweetness.',
    ingredients: [
      hero('tomato_paste', 2, 'tbsp'),
      staple('bread', 4, 'slice'),
      staple('butter', 2, 'tbsp'),
      staple('garlic', 1, 'clove', 'Garlic (minced)'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Melt Butter in a small pan over low heat, stir in Garlic (minced) and Tomato paste, and cook 90 seconds with Salt.',
        referencedIngredientNames: ['Butter', 'Garlic (minced)', 'Tomato paste', 'Salt'],
      },
      {
        text: 'Toast Bread until crisp and spread warm tomato-garlic butter edge to edge.',
        referencedIngredientNames: ['Bread', 'Tomato paste'],
      },
    ],
    swaps: [
      swapCatalog('Butter', 'cooking_oil', 'Use 2 tbsp olive oil instead of butter for dairy-free bruschetta.', 'Olive oil'),
    ],
  }),
  buildIdea({
    id: 'tomato-paste-parchment-dollops',
    title: 'Flash-Frozen 1-Tbsp Tomato Paste Bombs',
    lane: 'preserve',
    summary: 'Drop leftover canned tomato paste in 1-tbsp parchment mounds and freeze so the can never molds.',
    activeMinutes: 4,
    totalMinutes: 60,
    servings: 6,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Saves 100% of an opened can in 4 minutes with 0 extras',
    whyItWorks: 'Pre-measured 1-tbsp frozen dollops drop straight into soups, chili, and sauces without thawing.',
    shelfLifeExtension: 'Freezes up to 3 months in airtight zip bag (never store in opened tin can)',
    safetyWarning: 'Transfer paste out of opened metal can immediately; freeze within 2 hours of opening.',
    ingredients: [
      hero('tomato_paste', 6, 'tbsp'),
      basic('cooking_oil', 1, 'tsp', undefined, false),
    ],
    steps: [
      {
        text: 'Scoop leftover Tomato paste in 1-tablespoon mounds onto a parchment-lined plate or small tray.',
        referencedIngredientNames: ['Tomato paste'],
      },
      {
        text: 'Freeze solid (about 1 hour), lightly coat or separate, then transfer into a dated freezer bag for up to 3 months.',
        referencedIngredientNames: ['Tomato paste'],
      },
      {
        text: 'Keep Cooking oil handy to lightly slick the bag if stacking dollops.',
        referencedIngredientNames: ['Cooking oil'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'tomato-paste-one-pot-vodka-less-pasta',
    title: '15-Min Creamy Tomato Paste Pantry Pasta',
    lane: 'meal',
    summary: 'Turn 3 tbsp tomato paste, garlic, and heavy cream (or pasta water) into a velvety weeknight pasta.',
    activeMinutes: 15,
    totalMinutes: 15,
    servings: 3,
    compatibleAmounts: ['half', 'full'],
    effort: 'stovetop',
    kidFriendly: true,
    kidAdaptationNote: 'Smooth, mild, creamy pink sauce that kids devour.',
    roiSummary: 'Uses leftover tomato paste + heavy cream + pantry pasta',
    whyItWorks: 'Browning tomato paste first builds roasted depth before cream and pasta water turn it glossy.',
    ingredients: [
      hero('tomato_paste', 3, 'tbsp'),
      hero('heavy_cream', 0.33, 'cup'),
      staple('pasta', 8, 'oz'),
      staple('garlic', 2, 'clove', 'Garlic (minced)'),
      basic('cooking_oil', 1.5, 'tbsp'),
      basic('water', 0.5, 'cup', 'Starchy pasta water'),
      basic('salt', 0.5, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Boil Dry pasta in salted water, saving Starchy pasta water before draining.',
        referencedIngredientNames: ['Dry pasta', 'Starchy pasta water'],
      },
      {
        text: 'Sauté Garlic (minced) in Cooking oil for 30 seconds, add Tomato paste, and caramelize 2 minutes until brick-red.',
        referencedIngredientNames: ['Garlic (minced)', 'Cooking oil', 'Tomato paste'],
      },
      {
        text: 'Stir in Heavy cream, Starchy pasta water, Salt, and Black pepper, then toss with Dry pasta for 1 minute until glossy.',
        referencedIngredientNames: ['Heavy cream', 'Starchy pasta water', 'Salt', 'Black pepper', 'Dry pasta'],
      },
    ],
    swaps: [
      swapCatalog('Heavy cream', 'coconut_milk', 'Use 1/3 cup canned coconut milk for a dairy-free vegan pink pasta.'),
    ],
  }),

  // =========================================================================
  // 7. THAI CURRY PASTE (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'curry-paste-5min-soup-noodle-cup',
    title: '5-Min Curry Coconut Broth Upgrade',
    lane: 'pivot',
    summary: 'Dissolve 1 tbsp Thai curry paste in hot water and coconut milk for an instant aromatic broth.',
    activeMinutes: 5,
    totalMinutes: 5,
    servings: 1,
    compatibleAmounts: ['splash'],
    effort: 'one_pan',
    kidFriendly: false,
    kidAdaptationNote: 'Use yellow curry paste or halve the paste and add extra coconut milk for mild warmth.',
    roiSummary: 'Uses 1 tbsp curry paste + leftover coconut milk in 5 min',
    whyItWorks: 'Blooming curry paste briefly unlocks lemongrass, galangal, and kaffir lime oils in seconds.',
    safetyWarning: 'Check curry paste jar for shrimp paste (shellfish) or fish sauce if cooking for allergies.',
    ingredients: [
      hero('curry_paste', 1, 'tbsp'),
      hero('coconut_milk', 0.33, 'cup'),
      basic('cooking_oil', 1, 'tsp'),
      basic('water', 1, 'cup'),
      staple('lemon', 1, 'tsp', 'Lemon or lime juice'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Sizzle Thai curry paste in Cooking oil for 30 seconds in a small pot until fragrant.',
        referencedIngredientNames: ['Thai curry paste', 'Cooking oil'],
      },
      {
        text: 'Whisk in Water, Canned coconut milk, and Salt; simmer 3 minutes and finish with Lemon or lime juice.',
        referencedIngredientNames: ['Water', 'Canned coconut milk', 'Salt', 'Lemon or lime juice'],
      },
    ],
    swaps: [
      swapCatalog('Canned coconut milk', 'heavy_cream', 'Use 1/4 cup heavy cream if out of coconut milk (adds dairy).'),
    ],
  }),
  buildIdea({
    id: 'curry-paste-freezer-flavor-cubes',
    title: 'Freezer Curry Paste Portion Cubes',
    lane: 'preserve',
    summary: 'Freeze remaining curry paste in 1-tbsp oiled cubes so it never dries out or molds in the jar.',
    activeMinutes: 5,
    totalMinutes: 90,
    servings: 8,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Preserves 1/2 cup curry paste for 6 months',
    whyItWorks: 'Chili-herb paste keeps full aromatic punch when portioned airtight in the freezer.',
    shelfLifeExtension: 'Freezes up to 6 months in airtight bag after solidifying in tray',
    safetyWarning: 'Check jar label for shellfish/fish ingredients before labeling bag.',
    ingredients: [
      hero('curry_paste', 8, 'tbsp'),
      basic('cooking_oil', 1, 'tbsp'),
    ],
    steps: [
      {
        text: 'Stir Thai curry paste with Cooking oil just to loosen into a smooth scoopable paste.',
        referencedIngredientNames: ['Thai curry paste', 'Cooking oil'],
      },
      {
        text: 'Spoon 1 tbsp into each ice-cube well, freeze solid, then pop cubes into a labeled freezer bag for up to 6 months.',
        referencedIngredientNames: ['Thai curry paste'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'curry-coconut-chickpea-bowl',
    title: '15-Min Coconut Curry Chickpeas & Rice',
    lane: 'meal',
    summary: 'Simmer leftover chickpeas in fragrant coconut curry sauce and serve over steaming rice.',
    activeMinutes: 12,
    totalMinutes: 15,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Start with 1 tbsp paste and extra coconut milk for a gentle, creamy curry.',
    roiSummary: 'Uses curry paste + coconut milk + chickpeas + rice',
    whyItWorks: 'Creamy coconut fat carries curry aromatics while chickpeas soak up sauce in 8 minutes.',
    safetyWarning: 'Check curry paste label for shellfish/fish; reheat leftover cooked rice to 165°F.',
    ingredients: [
      hero('curry_paste', 1.5, 'tbsp'),
      hero('coconut_milk', 0.75, 'cup'),
      hero('chickpeas', 1.5, 'cup', 'Canned chickpeas (drained)'),
      hero('cooked_rice', 2, 'cup'),
      basic('cooking_oil', 1, 'tbsp'),
      staple('sugar', 1, 'tsp'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Fry Thai curry paste in Cooking oil for 1 minute until fragrant.',
        referencedIngredientNames: ['Thai curry paste', 'Cooking oil'],
      },
      {
        text: 'Stir in Canned coconut milk, Canned chickpeas (drained), Sugar, and Salt; simmer 7 minutes until thickened.',
        referencedIngredientNames: ['Canned coconut milk', 'Canned chickpeas (drained)', 'Sugar', 'Salt'],
      },
      {
        text: 'Reheat Leftover cooked rice to 165°F and spoon curry chickpeas over top.',
        referencedIngredientNames: ['Leftover cooked rice'],
      },
    ],
    swaps: [
      swapCatalog('Canned chickpeas (drained)', 'rotisserie_chicken', 'Use 1.5 cups shredded rotisserie chicken instead of chickpeas and heat to 165°F.'),
    ],
  }),

  // =========================================================================
  // 8. CHIPOTLE IN ADOBO (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'chipotle-adobo-smoky-crema',
    title: '5-Min Smoky Chipotle Mayo or Crema',
    lane: 'pivot',
    summary: 'Stir 1–2 tsp adobo sauce into mayo or Greek yogurt for instant smoky taco & sandwich magic.',
    activeMinutes: 3,
    totalMinutes: 3,
    servings: 4,
    compatibleAmounts: ['splash'],
    effort: 'no_cook',
    kidFriendly: false,
    kidAdaptationNote: 'Use just 1/2 tsp adobo sauce (no pepper seeds) for mild smoky flavor.',
    roiSummary: 'Uses 1 tbsp adobo sauce + 2 staples in 3 min',
    whyItWorks: 'Cool dairy or mayo buffers smoky chipotle heat while lime/lemon keeps it bright.',
    ingredients: [
      hero('chipotle_adobo', 1, 'tbsp', 'Adobo sauce (from chipotle can)'),
      staple('mayo', 0.33, 'cup', 'Mayonnaise'),
      staple('lemon', 1, 'tsp', 'Lemon or lime juice'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Whisk Adobo sauce (from chipotle can), Mayonnaise, Lemon or lime juice, and Salt until smooth.',
        referencedIngredientNames: ['Adobo sauce (from chipotle can)', 'Mayonnaise', 'Lemon or lime juice', 'Salt'],
      },
      {
        text: 'Drizzle on tacos, quesadillas, roasted squash, or grain bowls.',
        referencedIngredientNames: ['Adobo sauce (from chipotle can)'],
      },
    ],
    swaps: [
      swapCatalog('Mayonnaise', 'greek_yogurt', 'Use 1/3 cup plain Greek yogurt for an egg-free smoky crema.'),
    ],
  }),
  buildIdea({
    id: 'chipotle-adobo-single-pepper-freeze',
    title: 'Freezer Single-Pepper Chipotle Packets',
    lane: 'preserve',
    summary: 'Freeze leftover chipotles individually with 1 tbsp adobo sauce so you never waste a whole can.',
    activeMinutes: 5,
    totalMinutes: 60,
    servings: 6,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Rescues an entire opened can out of the tin in 5 min',
    whyItWorks: 'Most recipes use 1 pepper; pre-portioned frozen pods snap right off the sheet.',
    shelfLifeExtension: 'Freezes up to 4 months in airtight zip bag (never store in opened tin)',
    safetyWarning: 'Remove peppers from the metal can immediately; refrigerate max 7–10 days or freeze.',
    ingredients: [
      hero('chipotle_adobo', 6, 'pepper', 'Chipotles in adobo (with sauce)'),
      basic('water', 1, 'tbsp', 'Water (if sauce is thick)'),
    ],
    steps: [
      {
        text: 'Place individual Chipotles in adobo (with sauce) spaced apart on a parchment-lined plate, spooning extra sauce over each; thin with Water only if needed.',
        referencedIngredientNames: ['Chipotles in adobo (with sauce)', 'Water (if sauce is thick)'],
      },
      {
        text: 'Freeze 1 hour until firm, then seal in a labeled freezer bag for up to 4 months.',
        referencedIngredientNames: ['Chipotles in adobo (with sauce)'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'chipotle-chicken-rice-skillet',
    title: '15-Min Smoky Chipotle Chicken & Rice',
    lane: 'meal',
    summary: 'Toss shredded rotisserie chicken and cooked rice with smoky chipotle adobo and honey.',
    activeMinutes: 12,
    totalMinutes: 15,
    servings: 3,
    compatibleAmounts: ['half', 'full'],
    effort: 'one_pan',
    kidFriendly: false,
    kidAdaptationNote: 'Use 1 tsp adobo sauce and extra honey for a gentle smoky BBQ glaze kids eat happily.',
    roiSummary: 'Rescues chipotles + rotisserie chicken + cooked rice',
    whyItWorks: 'Sweet honey and tangy tomato adobo turn dry leftover chicken juicy in 5 minutes.',
    safetyWarning: 'Reheat both rotisserie chicken and cooked rice thoroughly to 165°F.',
    ingredients: [
      hero('chipotle_adobo', 1.5, 'tbsp', 'Minced chipotle & adobo sauce'),
      hero('rotisserie_chicken', 2, 'cup', 'Shredded rotisserie chicken'),
      hero('cooked_rice', 2, 'cup'),
      staple('honey', 1, 'tbsp'),
      staple('garlic', 1, 'clove', 'Garlic (minced)'),
      basic('cooking_oil', 1, 'tbsp'),
      basic('water', 0.25, 'cup'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Warm Cooking oil and Garlic (minced) in a skillet, stir in Minced chipotle & adobo sauce, Honey, and Water.',
        referencedIngredientNames: ['Cooking oil', 'Garlic (minced)', 'Minced chipotle & adobo sauce', 'Honey', 'Water'],
      },
      {
        text: 'Toss in Shredded rotisserie chicken, Leftover cooked rice, and Salt; cook stirring 5 minutes until steaming at 165°F.',
        referencedIngredientNames: ['Shredded rotisserie chicken', 'Leftover cooked rice', 'Salt'],
      },
    ],
    swaps: [
      swapCatalog('Shredded rotisserie chicken', 'chickpeas', 'Use 1.5 cups canned chickpeas for a plant-based smoky skillet.'),
    ],
  }),

  // =========================================================================
  // 9. BASIL PESTO (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'pesto-scrambled-eggs-toast',
    title: '5-Min Pesto Swirled Eggs & Toast',
    lane: 'pivot',
    summary: 'Swirl 1 tbsp pesto into soft-scrambled eggs and pile onto crisp toast for instant café breakfast.',
    activeMinutes: 5,
    totalMinutes: 5,
    servings: 1,
    compatibleAmounts: ['splash'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Kids love "green superhero eggs"—mild basil and cheese flavor.',
    roiSummary: 'Uses 1 tbsp pesto + eggs & bread in 5 min',
    whyItWorks: 'Pesto seasons and enriches eggs in one stir without chopping herbs or grating cheese.',
    ingredients: [
      hero('pesto', 1, 'tbsp'),
      staple('eggs', 2, 'large'),
      staple('bread', 2, 'slice', 'Bread (toasted)'),
      basic('cooking_oil', 1, 'tsp'),
      basic('salt', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Whisk Eggs with Salt and scramble gently in Cooking oil over medium-low heat until nearly set.',
        referencedIngredientNames: ['Eggs', 'Salt', 'Cooking oil'],
      },
      {
        text: 'Remove from heat, fold in Basil pesto, and spoon onto Bread (toasted).',
        referencedIngredientNames: ['Basil pesto', 'Bread (toasted)'],
      },
    ],
    swaps: [
      swapCatalog('Eggs', 'ricotta', 'Spread 1/3 cup ricotta on toast and swirl pesto on top for an egg-free breakfast.'),
    ],
  }),
  buildIdea({
    id: 'pesto-ice-cube-freeze',
    title: 'Freezer Pesto Cubes (No Browning)',
    lane: 'preserve',
    summary: 'Freeze leftover pesto in ice-cube trays topped with a drop of oil to prevent dark oxidation.',
    activeMinutes: 4,
    totalMinutes: 90,
    servings: 8,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Rescues an aging pesto jar for 4 months in 4 minutes',
    whyItWorks: 'A thin seal of olive oil blocks freezer air so basil stays bright emerald green.',
    shelfLifeExtension: 'Freezes up to 4 months in ice-cube tray / zip bag',
    ingredients: [
      hero('pesto', 0.5, 'cup'),
      basic('cooking_oil', 2, 'tsp', 'Olive oil (for sealing tops)'),
    ],
    steps: [
      {
        text: 'Spoon Basil pesto into an ice-cube tray (1 tbsp per cube) and press down gently to remove air pockets.',
        referencedIngredientNames: ['Basil pesto'],
      },
      {
        text: 'Top each cube with a thin drop of Olive oil (for sealing tops), freeze solid, then bag for up to 4 months.',
        referencedIngredientNames: ['Olive oil (for sealing tops)'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'pesto-ricotta-pasta-12min',
    title: '12-Min Creamy Pesto Ricotta Pasta',
    lane: 'meal',
    summary: 'Melt ricotta and basil pesto together with hot pasta water for a lush 1-pot weeknight dinner.',
    activeMinutes: 12,
    totalMinutes: 12,
    servings: 3,
    compatibleAmounts: ['half', 'full'],
    effort: 'stovetop',
    kidFriendly: true,
    kidAdaptationNote: 'Ultra-creamy green pasta with gentle cheesy flavor.',
    roiSummary: 'Uses leftover pesto + ricotta + pantry pasta',
    whyItWorks: 'Ricotta softens pesto’s intensity into a clingy restaurant-style cream sauce without heavy cream.',
    ingredients: [
      hero('pesto', 0.33, 'cup'),
      hero('ricotta', 0.5, 'cup'),
      staple('pasta', 8, 'oz'),
      staple('lemon', 1, 'tbsp', 'Lemon juice'),
      basic('water', 0.5, 'cup', 'Starchy pasta water'),
      basic('salt', 0.25, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Boil Dry pasta in salted water, saving Starchy pasta water before draining.',
        referencedIngredientNames: ['Dry pasta', 'Starchy pasta water'],
      },
      {
        text: 'Off heat, whisk Ricotta cheese, Basil pesto, Lemon juice, Salt, Black pepper, and half the Starchy pasta water in the warm pot.',
        referencedIngredientNames: ['Ricotta cheese', 'Basil pesto', 'Lemon juice', 'Salt', 'Black pepper', 'Starchy pasta water'],
      },
      {
        text: 'Toss Dry pasta in the sauce, adding more water a splash at a time until silky.',
        referencedIngredientNames: ['Dry pasta'],
      },
    ],
    swaps: [
      swapCatalog('Ricotta cheese', 'greek_yogurt', 'Use 1/2 cup plain Greek yogurt off-heat for a tangier high-protein sauce.'),
    ],
  }),

  // =========================================================================
  // 10. BUTTERMILK (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'buttermilk-5min-herb-ranch',
    title: '5-Min Real Buttermilk Herb Ranch',
    lane: 'pivot',
    summary: 'Whisk leftover buttermilk with mayo, garlic, and dill for a crisp salad or veggie-tray dip.',
    activeMinutes: 5,
    totalMinutes: 5,
    servings: 6,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Instant kid-approved veggie dip for carrots, cucumbers, or chicken.',
    roiSummary: 'Uses 1/3 cup buttermilk + leftover dill',
    whyItWorks: 'True cultured buttermilk delivers the real tang bottled dressings fake with citric acid.',
    ingredients: [
      hero('buttermilk', 0.33, 'cup'),
      staple('mayo', 0.33, 'cup', 'Mayonnaise'),
      hero('fresh_dill', 2, 'tbsp', 'Fresh dill (finely chopped)'),
      staple('garlic', 0.5, 'clove', 'Garlic (finely grated)'),
      staple('lemon', 1, 'tsp', 'Lemon juice'),
      basic('salt', 0.25, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Whisk Buttermilk, Mayonnaise, Fresh dill (finely chopped), Garlic (finely grated), Lemon juice, Salt, and Black pepper until smooth.',
        referencedIngredientNames: ['Buttermilk', 'Mayonnaise', 'Fresh dill (finely chopped)', 'Garlic (finely grated)', 'Lemon juice', 'Salt', 'Black pepper'],
      },
      {
        text: 'Chill or serve immediately; keep refrigerated up to 5 days.',
        referencedIngredientNames: ['Buttermilk'],
      },
    ],
    swaps: [
      swapCatalog('Mayonnaise', 'greek_yogurt', 'Use 1/3 cup Greek yogurt for an egg-free tangy dressing.'),
      swapCatalog('Fresh dill (finely chopped)', 'green_onions', 'Use 2 tbsp finely minced green onions if out of fresh dill.'),
    ],
  }),
  buildIdea({
    id: 'buttermilk-baking-ice-cubes',
    title: 'Portioned Buttermilk Baking Ice Cubes',
    lane: 'preserve',
    summary: 'Freeze remaining buttermilk in 2-tbsp cubes so you always have exact baking amounts ready.',
    activeMinutes: 3,
    totalMinutes: 120,
    servings: 8,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Saves up to 2 cups of buttermilk for 3 months',
    whyItWorks: 'Thawed buttermilk separates slightly for drinking, but works identically in pancakes, biscuits, and marinades.',
    shelfLifeExtension: 'Freezes up to 3 months in airtight freezer bag',
    ingredients: [
      hero('buttermilk', 1, 'cup'),
      basic('salt', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Pour leftover Buttermilk into an ice-cube tray (2 tbsp per well); omit Salt if saving for sweet baking.',
        referencedIngredientNames: ['Buttermilk', 'Salt'],
      },
      {
        text: 'Freeze solid, transfer cubes to a dated freezer bag for up to 3 months, and thaw/whisk before baking.',
        referencedIngredientNames: ['Buttermilk'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'buttermilk-sheet-pan-pancakes',
    title: '15-Min Sheet-Pan Buttermilk Pancakes',
    lane: 'meal',
    summary: 'Pour one batch of tender buttermilk batter onto a sheet pan—no flipping required, freezes cleanly.',
    activeMinutes: 8,
    totalMinutes: 22,
    servings: 4,
    compatibleAmounts: ['half', 'full'],
    effort: 'bake',
    kidFriendly: true,
    kidAdaptationNote: 'Cut into fun snack squares; top sections with banana slices for kids.',
    roiSummary: 'Uses 1 cup buttermilk + pantry staples with 0 flipping',
    whyItWorks: 'Baking buttermilk batter on a sheet feeds the whole table at once and yields freezer breakfast squares.',
    ingredients: [
      hero('buttermilk', 1, 'cup'),
      staple('flour', 1.25, 'cup', 'All-purpose flour'),
      staple('eggs', 1, 'large'),
      staple('butter', 2, 'tbsp', 'Butter (melted)'),
      staple('sugar', 2, 'tbsp'),
      extra('Baking powder', 1.5, 'tsp', [], ['vegetarian', 'vegan']),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Heat oven to 425°F and grease a small rimmed baking sheet with Butter (melted) (reserving most for batter).',
        referencedIngredientNames: ['Butter (melted)'],
      },
      {
        text: 'Whisk Buttermilk, Eggs, remaining Butter (melted), and Sugar, then fold in All-purpose flour, Baking powder, and Salt just until combined.',
        referencedIngredientNames: ['Buttermilk', 'Eggs', 'Butter (melted)', 'Sugar', 'All-purpose flour', 'Baking powder', 'Salt'],
      },
      {
        text: 'Bake 12–14 minutes until golden and springy; slice into squares and refrigerate or freeze extras.',
        referencedIngredientNames: ['All-purpose flour'],
      },
    ],
    swaps: [
      swapCatalog('Eggs', 'ripe_bananas', 'Mash 1/2 ripe banana in place of the egg for egg-free pancakes.'),
    ],
  }),

  // =========================================================================
  // 11. RICOTTA CHEESE (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'ricotta-whipped-lemon-honey-toast',
    title: '5-Min Whipped Lemon Honey Ricotta Toast',
    lane: 'pivot',
    summary: 'Whip cold ricotta with lemon zest and drizzle with honey over warm crunchy toast.',
    activeMinutes: 5,
    totalMinutes: 5,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Tastes like light cheesecake on toast—great high-protein toddler breakfast.',
    roiSummary: 'Uses 1/2 cup ricotta + 3 pantry staples in 5 min',
    whyItWorks: 'Whisking ricotta turns grainy curds cloud-light while lemon zest lifts rich milk fat.',
    safetyWarning: 'Contains honey—omit honey if serving infants under 12 months.',
    ingredients: [
      hero('ricotta', 0.5, 'cup'),
      staple('bread', 2, 'slice', 'Bread (toasted)'),
      staple('lemon', 1, 'tsp', 'Lemon zest & juice'),
      staple('honey', 1, 'tbsp'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Whip Ricotta cheese briskly for 30 seconds with Lemon zest & juice and Salt until airy.',
        referencedIngredientNames: ['Ricotta cheese', 'Lemon zest & juice', 'Salt'],
      },
      {
        text: 'Swoosh onto warm Bread (toasted) and finish with Honey.',
        referencedIngredientNames: ['Bread (toasted)', 'Honey'],
      },
    ],
    swaps: [
      swapCatalog('Honey', 'sugar', 'Dust with 1 tsp sugar and cinnamon if avoiding honey.'),
    ],
  }),
  buildIdea({
    id: 'ricotta-freezer-pancake-batter-drops',
    title: 'Freezer Lemon Ricotta Mini Pancakes',
    lane: 'preserve',
    summary: 'Turn leftover ricotta into tender protein-packed mini pancakes to freeze for busy mornings.',
    activeMinutes: 12,
    totalMinutes: 20,
    servings: 4,
    compatibleAmounts: ['half', 'full'],
    effort: 'stovetop',
    kidFriendly: true,
    kidAdaptationNote: 'Silver-dollar size freezes fast and toasts crisp in 90 seconds.',
    roiSummary: 'Rescues 1 cup aging ricotta into 16 freezer pancakes',
    whyItWorks: 'Freezing cooked ricotta pancakes avoids the grainy texture raw frozen ricotta develops.',
    shelfLifeExtension: 'Refrigerates 4 days or freezes up to 2 months in zip bag',
    ingredients: [
      hero('ricotta', 1, 'cup'),
      staple('eggs', 2, 'large'),
      staple('flour', 0.5, 'cup', 'All-purpose flour'),
      staple('lemon', 1, 'tsp', 'Lemon zest'),
      staple('sugar', 1.5, 'tbsp'),
      basic('cooking_oil', 1, 'tbsp'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Whisk Ricotta cheese, Eggs, Lemon zest, Sugar, and Salt until smooth, then fold in All-purpose flour.',
        referencedIngredientNames: ['Ricotta cheese', 'Eggs', 'Lemon zest', 'Sugar', 'Salt', 'All-purpose flour'],
      },
      {
        text: 'Cook silver-dollar pancakes in lightly oiled skillet with Cooking oil 2 minutes per side until golden.',
        referencedIngredientNames: ['Cooking oil'],
      },
      {
        text: 'Cool completely on a rack, freeze flat, and bag up to 2 months for toaster reheating.',
        referencedIngredientNames: ['Ricotta cheese'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'ricotta-lemon-garlic-skillet-pasta',
    title: '12-Min Lemon Garlic Ricotta Pasta',
    lane: 'meal',
    summary: 'Creamy zero-cream pasta sauce made by melting ricotta into hot pasta water and lemon.',
    activeMinutes: 12,
    totalMinutes: 12,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'stovetop',
    kidFriendly: true,
    kidAdaptationNote: 'Mild, cheesy, and ready before hungry kids finish setting the table.',
    roiSummary: 'Uses 3/4 cup ricotta + pantry pasta with 0 extra groceries',
    whyItWorks: 'Hot starchy pasta water dissolves ricotta curds into a silky Alfredo-like glaze.',
    ingredients: [
      hero('ricotta', 0.75, 'cup'),
      staple('pasta', 8, 'oz'),
      staple('lemon', 1.5, 'tbsp', 'Lemon juice & zest'),
      staple('garlic', 1, 'clove', 'Garlic (minced)'),
      basic('cooking_oil', 1, 'tbsp'),
      basic('water', 0.5, 'cup', 'Starchy pasta water'),
      basic('salt', 0.5, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Boil Dry pasta in salted water, reserving Starchy pasta water before draining.',
        referencedIngredientNames: ['Dry pasta', 'Starchy pasta water'],
      },
      {
        text: 'Warm Cooking oil and Garlic (minced) in the pot for 30 seconds, turn off heat, and whisk in Ricotta cheese, Lemon juice & zest, Salt, Black pepper, and half the Starchy pasta water.',
        referencedIngredientNames: ['Cooking oil', 'Garlic (minced)', 'Ricotta cheese', 'Lemon juice & zest', 'Salt', 'Black pepper', 'Starchy pasta water'],
      },
      {
        text: 'Toss Dry pasta through the warm sauce until glossy.',
        referencedIngredientNames: ['Dry pasta'],
      },
    ],
    swaps: [
      swapCatalog('Ricotta cheese', 'mascarpone', 'Use 1/2 cup mascarpone for an even richer silky pasta sauce.'),
    ],
  }),

  // =========================================================================
  // 12. MASCARPONE (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'mascarpone-banana-cinnamon-toast',
    title: '5-Min Mascarpone & Banana French Toast Topping',
    lane: 'pivot',
    summary: 'Spread rich mascarpone on warm toast and layer with sliced ripe bananas and honey.',
    activeMinutes: 4,
    totalMinutes: 4,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Sweet, creamy, and naturally soft—kids feel like it is dessert for breakfast.',
    roiSummary: 'Uses 1/3 cup mascarpone + 1 ripe banana in 4 min',
    whyItWorks: 'Mascarpone’s sweet cream richness mirrors clotted cream without whipping.',
    safetyWarning: 'Omit honey for infants under 12 months.',
    ingredients: [
      hero('mascarpone', 0.33, 'cup'),
      hero('ripe_bananas', 1, 'medium', 'Overripe banana (sliced)'),
      staple('bread', 2, 'slice', 'Bread (toasted)'),
      staple('honey', 2, 'tsp'),
    ],
    steps: [
      {
        text: 'Spread Mascarpone thickly over warm Bread (toasted).',
        referencedIngredientNames: ['Mascarpone', 'Bread (toasted)'],
      },
      {
        text: 'Top with Overripe banana (sliced) and drizzle with Honey.',
        referencedIngredientNames: ['Overripe banana (sliced)', 'Honey'],
      },
    ],
    swaps: [
      swapCatalog('Honey', 'sugar', 'Sprinkle 1 tsp brown sugar over bananas instead of honey.'),
    ],
  }),
  buildIdea({
    id: 'mascarpone-cocoa-freezer-bark',
    title: 'Frozen Mascarpone Berry Swirl Bark',
    lane: 'preserve',
    summary: 'Spread sweetened mascarpone thin on parchment, swirl with jam or banana, and freeze into snap bark.',
    activeMinutes: 6,
    totalMinutes: 120,
    servings: 6,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Fun frozen yogurt-bark texture without iciness.',
    roiSummary: 'Rescues an aging tub of mascarpone in 6 minutes',
    whyItWorks: 'High butterfat prevents hard ice crystals, creating scoopable gelato-like bark.',
    shelfLifeExtension: 'Freezes up to 2 months tightly wrapped in parchment & zip bag',
    ingredients: [
      hero('mascarpone', 0.75, 'cup'),
      staple('honey', 2, 'tbsp'),
      hero('ripe_bananas', 1, 'medium', 'Overripe banana (mashed)'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Whisk Mascarpone, Honey, Overripe banana (mashed), and Salt until smooth.',
        referencedIngredientNames: ['Mascarpone', 'Honey', 'Overripe banana (mashed)', 'Salt'],
      },
      {
        text: 'Spread 1/4-inch thick onto parchment-lined sheet, freeze 2 hours until crisp, then break and store frozen up to 2 months.',
        referencedIngredientNames: ['Mascarpone'],
      },
    ],
    swaps: [
      swapCatalog('Honey', 'sugar', 'Use 2 tbsp powdered or granulated sugar in place of honey.'),
    ],
  }),
  buildIdea({
    id: 'mascarpone-tomato-pasta-12min',
    title: '12-Min Creamy Mascarpone Tomato Pasta',
    lane: 'meal',
    summary: 'Stir mascarpone and tomato paste into hot pasta water for a 10-minute rose sauce.',
    activeMinutes: 12,
    totalMinutes: 12,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'stovetop',
    kidFriendly: true,
    kidAdaptationNote: 'Velvety restaurant-style pink sauce that beats jarred alfredo.',
    roiSummary: 'Rescues mascarpone + tomato paste with pantry pasta',
    whyItWorks: 'Mascarpone melts cleanly without curdling even when paired with acidic tomato paste.',
    ingredients: [
      hero('mascarpone', 0.5, 'cup'),
      hero('tomato_paste', 2, 'tbsp'),
      staple('pasta', 6, 'oz'),
      staple('garlic', 1, 'clove', 'Garlic (minced)'),
      basic('cooking_oil', 1, 'tbsp'),
      basic('water', 0.5, 'cup', 'Starchy pasta water'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Boil Dry pasta in salted water and save Starchy pasta water before draining.',
        referencedIngredientNames: ['Dry pasta', 'Starchy pasta water'],
      },
      {
        text: 'Sauté Garlic (minced) in Cooking oil 30 seconds, cook Tomato paste 1 minute, then stir in Mascarpone, Starchy pasta water, and Salt until silky.',
        referencedIngredientNames: ['Garlic (minced)', 'Cooking oil', 'Tomato paste', 'Mascarpone', 'Starchy pasta water', 'Salt'],
      },
      {
        text: 'Toss Dry pasta in sauce and serve hot.',
        referencedIngredientNames: ['Dry pasta'],
      },
    ],
    swaps: [
      swapCatalog('Mascarpone', 'cream_cheese', 'Use 4 oz cream cheese cubed and whisked well into hot pasta water.'),
    ],
  }),

  // =========================================================================
  // 13. HEAVY CREAM (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'heavy-cream-pan-sauce-5min',
    title: '5-Min Tarragon Cream Skillet Drizzle',
    lane: 'pivot',
    summary: 'Simmer a splash of heavy cream with butter, lemon, and fresh tarragon for chicken or fish.',
    activeMinutes: 5,
    totalMinutes: 5,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Rich mild cream sauce—great over chicken, rice, or steamed veggies.',
    roiSummary: 'Uses 1/3 cup cream + fresh tarragon in 5 min',
    whyItWorks: 'Cream reduces by half in 2 minutes, locking tarragon’s subtle anise notes into silk.',
    ingredients: [
      hero('heavy_cream', 0.33, 'cup'),
      hero('fresh_tarragon', 1, 'tbsp', 'Fresh tarragon (chopped)'),
      staple('butter', 1, 'tbsp'),
      staple('lemon', 1, 'tsp', 'Lemon juice'),
      basic('salt', 0.125, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Melt Butter in a small skillet, pour in Heavy cream, and simmer 2 minutes until lightly thickened.',
        referencedIngredientNames: ['Butter', 'Heavy cream'],
      },
      {
        text: 'Remove from heat and stir in Fresh tarragon (chopped), Lemon juice, Salt, and Black pepper.',
        referencedIngredientNames: ['Fresh tarragon (chopped)', 'Lemon juice', 'Salt', 'Black pepper'],
      },
    ],
    swaps: [
      swapCatalog('Fresh tarragon (chopped)', 'fresh_dill', 'Use 1 tbsp chopped fresh dill for a bright Scandinavian-style cream sauce.'),
    ],
  }),
  buildIdea({
    id: 'heavy-cream-homemade-cultured-butter',
    title: '5-Min Jar-Shake Whipped Butter',
    lane: 'preserve',
    summary: 'Shake or blend expiring heavy cream into fresh spreadable butter + buttermilk bonus!',
    activeMinutes: 6,
    totalMinutes: 8,
    servings: 8,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Kids LOVE shaking the jar to watch cream magically turn into real butter.',
    roiSummary: 'Rescues 1 cup expiring cream into butter that keeps weeks longer',
    whyItWorks: 'Agitating cream splits butterfat from buttermilk, extending usable life up to 3 months frozen.',
    shelfLifeExtension: 'Refrigerates 2 weeks (salt-blended) or freezes 3 months',
    ingredients: [
      hero('heavy_cream', 1, 'cup'),
      basic('water', 0.25, 'cup', 'Ice-cold water (for rinsing)'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Shake Heavy cream in a sealed jar (or run in food processor 2 minutes) until golden butter clumps separate from liquid.',
        referencedIngredientNames: ['Heavy cream'],
      },
      {
        text: 'Strain off liquid (save buttermilk for pancakes!), rinse butter gently with Ice-cold water (for rinsing), and knead in Salt.',
        referencedIngredientNames: ['Ice-cold water (for rinsing)', 'Salt'],
      },
      {
        text: 'Pack into a covered dish in the fridge up to 2 weeks or freeze up to 3 months.',
        referencedIngredientNames: ['Salt'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'heavy-cream-garlic-rice-chicken-skillet',
    title: '15-Min Creamy Garlic Chicken & Rice',
    lane: 'meal',
    summary: 'One-pan cozy dinner turning leftover chicken, rice, and a splash of cream into creamy comfort.',
    activeMinutes: 12,
    totalMinutes: 15,
    servings: 3,
    compatibleAmounts: ['half', 'full'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Creamy, gentle, and soothing—zero spice and soft texture.',
    roiSummary: 'Uses heavy cream + rotisserie chicken + cooked rice',
    whyItWorks: 'Heavy cream coats leftover chicken and day-old rice so nothing tastes dry on reheat.',
    safetyWarning: 'Simmer chicken and cooked rice thoroughly until steaming at 165°F.',
    ingredients: [
      hero('heavy_cream', 0.5, 'cup'),
      hero('rotisserie_chicken', 2, 'cup', 'Shredded rotisserie chicken'),
      hero('cooked_rice', 2, 'cup'),
      staple('garlic', 2, 'clove', 'Garlic (minced)'),
      staple('butter', 1, 'tbsp'),
      basic('water', 0.25, 'cup'),
      basic('salt', 0.25, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Melt Butter in a skillet and warm Garlic (minced) 30 seconds until fragrant.',
        referencedIngredientNames: ['Butter', 'Garlic (minced)'],
      },
      {
        text: 'Add Heavy cream, Water, Shredded rotisserie chicken, Leftover cooked rice, Salt, and Black pepper.',
        referencedIngredientNames: ['Heavy cream', 'Water', 'Shredded rotisserie chicken', 'Leftover cooked rice', 'Salt', 'Black pepper'],
      },
      {
        text: 'Simmer stirring 5–6 minutes until creamy and steaming hot throughout (165°F).',
        referencedIngredientNames: ['Shredded rotisserie chicken'],
      },
    ],
    swaps: [
      swapCatalog('Heavy cream', 'coconut_milk', 'Use 1/2 cup canned coconut milk for a dairy-free creamy skillet.'),
    ],
  }),

  // =========================================================================
  // 14. GREEK YOGURT (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'greek-yogurt-dill-garlic-dip',
    title: '5-Min Cucumber-Free Dill Yogurt Sauce',
    lane: 'pivot',
    summary: 'Stir thick Greek yogurt with lemon, garlic, olive oil, and fresh dill for bowls or fish.',
    activeMinutes: 4,
    totalMinutes: 4,
    servings: 4,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Cool, creamy, and tangy dip for pita, carrots, or roasted potatoes.',
    roiSummary: 'Uses 1/2 cup Greek yogurt + fresh dill in 4 min',
    whyItWorks: 'Greek yogurt replaces sour cream or mayo with high protein and bright tang.',
    ingredients: [
      hero('greek_yogurt', 0.5, 'cup'),
      hero('fresh_dill', 2, 'tbsp', 'Fresh dill (chopped)'),
      staple('lemon', 1, 'tbsp', 'Lemon juice'),
      staple('garlic', 0.5, 'clove', 'Garlic (finely grated)'),
      basic('cooking_oil', 1, 'tbsp', 'Olive oil'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Stir Greek yogurt, Fresh dill (chopped), Lemon juice, Garlic (finely grated), Olive oil, and Salt together.',
        referencedIngredientNames: ['Greek yogurt', 'Fresh dill (chopped)', 'Lemon juice', 'Garlic (finely grated)', 'Olive oil', 'Salt'],
      },
      {
        text: 'Serve immediately or keep chilled up to 4 days.',
        referencedIngredientNames: ['Greek yogurt'],
      },
    ],
    swaps: [
      swapCatalog('Fresh dill (chopped)', 'cilantro', 'Swap fresh cilantro and lime/lemon for a zesty taco-bowl crema.'),
    ],
  }),
  buildIdea({
    id: 'greek-yogurt-banana-freezer-bark',
    title: 'Frozen Greek Yogurt Banana Bark',
    lane: 'preserve',
    summary: 'Swirl honey and mashed banana into plain Greek yogurt and freeze into crunchy snack bark.',
    activeMinutes: 5,
    totalMinutes: 120,
    servings: 6,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Naturally sweet frozen treat kids devour after daycare.',
    roiSummary: 'Saves aging Greek yogurt + spotted bananas in 5 min',
    whyItWorks: 'High-protein strained yogurt freezes firmer and creamier than runny regular yogurt.',
    shelfLifeExtension: 'Freezes up to 2 months in airtight freezer container',
    safetyWarning: 'Omit honey for children under 12 months.',
    ingredients: [
      hero('greek_yogurt', 1, 'cup'),
      hero('ripe_bananas', 1, 'medium', 'Overripe banana (mashed)'),
      staple('honey', 2, 'tbsp'),
    ],
    steps: [
      {
        text: 'Mix Greek yogurt, Overripe banana (mashed), and Honey until smooth.',
        referencedIngredientNames: ['Greek yogurt', 'Overripe banana (mashed)', 'Honey'],
      },
      {
        text: 'Spread thin on parchment-lined pan, freeze 2 hours, snap into pieces, and store frozen up to 2 months.',
        referencedIngredientNames: ['Greek yogurt'],
      },
    ],
    swaps: [
      swapCatalog('Honey', 'sugar', 'Use 2 tbsp maple syrup or brown sugar instead of honey.'),
    ],
  }),
  buildIdea({
    id: 'greek-yogurt-2ingredient-flatbreads',
    title: '15-Min 2-Ingredient Yogurt Skillet Flatbreads',
    lane: 'meal',
    summary: 'Knead Greek yogurt and flour into soft, puffy naan-style flatbreads cooked in a dry skillet.',
    activeMinutes: 12,
    totalMinutes: 15,
    servings: 4,
    compatibleAmounts: ['half', 'full'],
    effort: 'stovetop',
    kidFriendly: true,
    kidAdaptationNote: 'Soft, chewy, and fun to tear—wrap around chicken, eggs, or dip in hummus.',
    roiSummary: 'Uses 1 cup Greek yogurt + pantry flour with 0 yeast',
    whyItWorks: 'Acidic yogurt reacts with baking powder and hydrates flour into tender pocketless naan in minutes.',
    ingredients: [
      hero('greek_yogurt', 1, 'cup'),
      staple('flour', 1, 'cup', 'All-purpose flour'),
      extra('Baking powder', 1.5, 'tsp', [], ['vegetarian', 'vegan']),
      basic('salt', 0.5, 'tsp'),
      staple('butter', 1, 'tbsp', undefined, 'for brushing'),
    ],
    steps: [
      {
        text: 'Stir Greek yogurt, All-purpose flour, Baking powder, and Salt into a shaggy dough, then knead 1 minute until smooth.',
        referencedIngredientNames: ['Greek yogurt', 'All-purpose flour', 'Baking powder', 'Salt'],
      },
      {
        text: 'Divide into 4 balls, roll flat, and cook in a dry medium-hot skillet 2 minutes per side until blistered and cooked through.',
        referencedIngredientNames: ['All-purpose flour'],
      },
      {
        text: 'Brush warm breads with Butter and serve or freeze stacked with parchment.',
        referencedIngredientNames: ['Butter'],
      },
    ],
    swaps: [
      swapCatalog('Butter', 'cooking_oil', 'Brush warm flatbreads with olive oil instead of butter.'),
    ],
  }),

  // =========================================================================
  // 15. COCONUT MILK (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'coconut-milk-creamy-morning-oats',
    title: '5-Min Silky Coconut Stovetop Oats',
    lane: 'pivot',
    summary: 'Swap half the water in quick oats for leftover canned coconut milk for instant dessert-like warmth.',
    activeMinutes: 5,
    totalMinutes: 6,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'stovetop',
    kidFriendly: true,
    kidAdaptationNote: 'Naturally sweet and creamy—top with sliced ripe banana.',
    roiSummary: 'Uses 1/2 cup coconut milk + 1 easy staple in 5 min',
    whyItWorks: 'Coconut cream gives plain oats velvety richness without butter or heavy cream.',
    ingredients: [
      hero('coconut_milk', 0.5, 'cup'),
      extra('Rolled oats', 1, 'cup', [], ['vegetarian', 'vegan']),
      basic('water', 1.25, 'cup'),
      staple('sugar', 1, 'tbsp', 'Brown sugar or maple'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Bring Canned coconut milk, Water, and Salt to a gentle simmer in a small pot.',
        referencedIngredientNames: ['Canned coconut milk', 'Water', 'Salt'],
      },
      {
        text: 'Stir in Rolled oats and Brown sugar or maple; cook 4 minutes stirring until thick and creamy.',
        referencedIngredientNames: ['Rolled oats', 'Brown sugar or maple'],
      },
    ],
    swaps: [
      swapCatalog('Brown sugar or maple', 'ripe_bananas', 'Mash 1/2 overripe banana right into the simmering oats for fruit sweetness.'),
    ],
  }),
  buildIdea({
    id: 'coconut-milk-freezer-cubes',
    title: 'Freezer Coconut Milk Portion Cubes',
    lane: 'preserve',
    summary: 'Whisk separated canned coconut milk smooth and freeze in ice cubes so the half-can never sours.',
    activeMinutes: 3,
    totalMinutes: 90,
    servings: 8,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Saves 100% of an opened can in 3 minutes with 0 extras',
    whyItWorks: 'Ice-cube portions drop straight into smoothies, curries, and rice pots on demand.',
    shelfLifeExtension: 'Freezes up to 3 months in airtight bag (never store in opened tin)',
    safetyWarning: 'Transfer out of metal can immediately; chill or freeze within 2 hours.',
    ingredients: [
      hero('coconut_milk', 1, 'cup'),
      basic('water', 1, 'tbsp', 'Warm water (if cream is solid)'),
    ],
    steps: [
      {
        text: 'Whisk Canned coconut milk smooth (add Warm water (if cream is solid) only if thick coconut cream has separated).',
        referencedIngredientNames: ['Canned coconut milk', 'Warm water (if cream is solid)'],
      },
      {
        text: 'Pour into an ice-cube tray, freeze solid, and store cubes in a dated freezer bag for up to 3 months.',
        referencedIngredientNames: ['Canned coconut milk'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'coconut-milk-fragrant-jasmine-rice',
    title: '15-Min Creamy Coconut Rice Bowl Base',
    lane: 'meal',
    summary: 'Simmer dry rice in half coconut milk and half water for plush, aromatic takeout-style rice.',
    activeMinutes: 4,
    totalMinutes: 20,
    servings: 4,
    compatibleAmounts: ['half', 'full'],
    effort: 'stovetop',
    kidFriendly: true,
    kidAdaptationNote: 'Kids love subtly sweet coconut rice alongside chicken, beans, or veggies.',
    roiSummary: 'Uses 1 cup coconut milk + pantry dry rice',
    whyItWorks: 'Coconut milk infuses every grain with rich aroma using zero extra aromatics.',
    ingredients: [
      hero('coconut_milk', 1, 'cup'),
      staple('rice', 1, 'cup', 'Dry jasmine or white rice'),
      basic('water', 0.75, 'cup'),
      basic('salt', 0.5, 'tsp'),
    ],
    steps: [
      {
        text: 'Rinse Dry jasmine or white rice well, then combine in a pot with Canned coconut milk, Water, and Salt.',
        referencedIngredientNames: ['Dry jasmine or white rice', 'Canned coconut milk', 'Water', 'Salt'],
      },
      {
        text: 'Bring to a gentle boil, cover tightly, reduce to lowest heat for 14 minutes, then rest covered 5 minutes before fluffing.',
        referencedIngredientNames: ['Dry jasmine or white rice'],
      },
    ],
    swaps: [],
  }),

  // =========================================================================
  // 16. FRESH DILL (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'fresh-dill-lemon-butter-toss',
    title: '5-Min Lemon Dill Buttered Pasta or Potatoes',
    lane: 'pivot',
    summary: 'Toss hot pasta, potatoes, or peas with melted butter, lemon zest, and a handful of fresh dill.',
    activeMinutes: 5,
    totalMinutes: 5,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Fresh, bright, buttery—gentle herbal flavor.',
    roiSummary: 'Uses 1/4 cup fresh dill + 3 pantry basics in 5 min',
    whyItWorks: 'Residual heat wilts delicate dill fronds just enough to perfume melted butter without turning bitter.',
    ingredients: [
      hero('fresh_dill', 0.25, 'cup', 'Fresh dill (chopped)'),
      staple('pasta', 6, 'oz', 'Dry pasta (cooked hot)'),
      staple('butter', 2, 'tbsp'),
      staple('lemon', 1, 'tbsp', 'Lemon juice & zest'),
      basic('salt', 0.25, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Boil Dry pasta (cooked hot) until tender and drain well.',
        referencedIngredientNames: ['Dry pasta (cooked hot)'],
      },
      {
        text: 'Toss hot pasta immediately with Butter, Fresh dill (chopped), Lemon juice & zest, Salt, and Black pepper.',
        referencedIngredientNames: ['Butter', 'Fresh dill (chopped)', 'Lemon juice & zest', 'Salt', 'Black pepper'],
      },
    ],
    swaps: [
      swapCatalog('Butter', 'cooking_oil', 'Use 2 tbsp olive oil for a bright vegan lemon-dill pasta.', 'Olive oil'),
    ],
  }),
  buildIdea({
    id: 'fresh-dill-fridge-herb-oil',
    title: 'Chilled Vivid Dill Oil (Fridge/Freezer Safe)',
    lane: 'preserve',
    summary: 'Blanch and blend wilting dill with olive oil into emerald finishing oil stored safely cold.',
    activeMinutes: 8,
    totalMinutes: 12,
    servings: 12,
    compatibleAmounts: ['half', 'full'],
    effort: 'stovetop',
    kidFriendly: true,
    roiSummary: 'Transforms a whole bunch of wilting dill in 8 minutes',
    whyItWorks: 'Quick blanching locks bright green chlorophyll before blending with oil.',
    shelfLifeExtension: 'Refrigerates strictly up to 5 days or freezes up to 3 months in ice-cube tray',
    safetyWarning: 'CRITICAL FOOD SAFETY: Never store fresh herb-in-oil mixtures at room temperature (botulism risk). Refrigerate <= 5 days or freeze.',
    ingredients: [
      hero('fresh_dill', 1, 'cup', 'Fresh dill fronds (packed)'),
      basic('cooking_oil', 0.5, 'cup', 'Olive or neutral oil'),
      basic('water', 4, 'cup', 'Boiling water + ice bath'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Dunk Fresh dill fronds (packed) into Boiling water + ice bath for 10 seconds, then plunge straight into ice water and squeeze dry.',
        referencedIngredientNames: ['Fresh dill fronds (packed)', 'Boiling water + ice bath'],
      },
      {
        text: 'Blend squeezed dill with Olive or neutral oil and Salt until smooth emerald green.',
        referencedIngredientNames: ['Olive or neutral oil', 'Salt'],
      },
      {
        text: 'Pour into a clean jar and refrigerate for up to 5 days max, or freeze in cubes up to 3 months.',
        referencedIngredientNames: ['Fresh dill fronds (packed)'],
      },
    ],
    swaps: [
      swapCatalog('Fresh dill fronds (packed)', 'cilantro', 'Works identically with a full bunch of wilting cilantro.'),
    ],
  }),
  buildIdea({
    id: 'fresh-dill-chickpea-salad-smash',
    title: '10-Min Smashed Dill Chickpea Salad',
    lane: 'meal',
    summary: 'Bright tuna-salad-style smashed chickpeas loaded with fresh dill, lemon, mayo, and scallions.',
    activeMinutes: 10,
    totalMinutes: 10,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Scoop onto soft bread or crackers for an easy no-cook lunch.',
    roiSummary: 'Rescues dill + chickpeas + green onions with 0 cooking',
    whyItWorks: 'Fresh dill + lemon + mayo mimics classic deli salad flavor in 10 minutes flat.',
    ingredients: [
      hero('fresh_dill', 0.25, 'cup', 'Fresh dill (chopped)'),
      hero('chickpeas', 1.5, 'cup', 'Canned chickpeas (drained)'),
      hero('green_onions', 2, 'stalk', 'Green onions (finely sliced)'),
      staple('mayo', 3, 'tbsp', 'Mayonnaise'),
      staple('lemon', 1, 'tbsp', 'Lemon juice'),
      staple('bread', 4, 'slice'),
      basic('salt', 0.25, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Mash Canned chickpeas (drained) coarsely with a fork in a mixing bowl.',
        referencedIngredientNames: ['Canned chickpeas (drained)'],
      },
      {
        text: 'Fold in Mayonnaise, Fresh dill (chopped), Green onions (finely sliced), Lemon juice, Salt, and Black pepper.',
        referencedIngredientNames: ['Mayonnaise', 'Fresh dill (chopped)', 'Green onions (finely sliced)', 'Lemon juice', 'Salt', 'Black pepper'],
      },
      {
        text: 'Pile onto Bread for sandwiches or serve with crackers.',
        referencedIngredientNames: ['Bread'],
      },
    ],
    swaps: [
      swapCatalog('Mayonnaise', 'greek_yogurt', 'Use 3 tbsp Greek yogurt for an egg-free lighter salad.'),
      swapCatalog('Canned chickpeas (drained)', 'rotisserie_chicken', 'Swap chickpeas for 1.5 cups chopped rotisserie chicken for classic dill chicken salad.'),
    ],
  }),

  // =========================================================================
  // 17. FRESH TARRAGON (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'fresh-tarragon-dijon-vinaigrette',
    title: '5-Min French Tarragon Lemon Vinaigrette',
    lane: 'pivot',
    summary: 'Shake chopped fresh tarragon with vinegar, lemon, and olive oil for an instant bistro salad.',
    activeMinutes: 4,
    totalMinutes: 4,
    servings: 4,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Uses 2 tbsp tarragon + 4 pantry basics in 4 min',
    whyItWorks: 'Tarragon’s sweet-anise aroma elevates plain greens or roasted carrots into bistro fare.',
    ingredients: [
      hero('fresh_tarragon', 2, 'tbsp', 'Fresh tarragon (finely chopped)'),
      basic('cooking_oil', 4, 'tbsp', 'Olive oil'),
      staple('vinegar', 2, 'tbsp', 'White wine or cider vinegar'),
      staple('honey', 1, 'tsp'),
      basic('salt', 0.25, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Combine Olive oil, White wine or cider vinegar, Honey, Fresh tarragon (finely chopped), Salt, and Black pepper in a small jar.',
        referencedIngredientNames: ['Olive oil', 'White wine or cider vinegar', 'Honey', 'Fresh tarragon (finely chopped)', 'Salt', 'Black pepper'],
      },
      {
        text: 'Shake 15 seconds until emulsified; refrigerate unused dressing up to 5 days.',
        referencedIngredientNames: ['Fresh tarragon (finely chopped)'],
      },
    ],
    swaps: [
      swapCatalog('Honey', 'sugar', 'Use 1 tsp granulated sugar for a vegan bistro vinaigrette.'),
    ],
  }),
  buildIdea({
    id: 'fresh-tarragon-freezer-compound-butter',
    title: 'Freezer Tarragon Shallot Compound Butter',
    lane: 'preserve',
    summary: 'Mash leftover tarragon leaves and garlic into butter and freeze coins for steaks, fish, or corn.',
    activeMinutes: 6,
    totalMinutes: 15,
    servings: 8,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Rescues an entire clamshell of tarragon in 6 minutes',
    whyItWorks: 'Tarragon loses aroma when dried, but butter locks its fresh French herb oils for months frozen.',
    shelfLifeExtension: 'Refrigerates 4–5 days max or freezes up to 3 months tightly wrapped',
    safetyWarning: 'Never leave garlic-herb butter at room temperature; store strictly chilled (4–5 days) or frozen.',
    ingredients: [
      hero('fresh_tarragon', 3, 'tbsp', 'Fresh tarragon leaves (minced)'),
      staple('butter', 8, 'tbsp', 'Butter (softened)'),
      staple('garlic', 1, 'clove', 'Garlic (finely grated)'),
      staple('lemon', 1, 'tsp', 'Lemon zest'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Beat Butter (softened) with Fresh tarragon leaves (minced), Garlic (finely grated), Lemon zest, and Salt.',
        referencedIngredientNames: ['Butter (softened)', 'Fresh tarragon leaves (minced)', 'Garlic (finely grated)', 'Lemon zest', 'Salt'],
      },
      {
        text: 'Roll tightly in parchment, refrigerate up to 4–5 days max or freeze up to 3 months.',
        referencedIngredientNames: ['Fresh tarragon leaves (minced)'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'fresh-tarragon-creamy-chicken-salad',
    title: '10-Min Bistro Tarragon Chicken Salad',
    lane: 'meal',
    summary: 'Toss shredded rotisserie chicken with fresh tarragon, mayo, lemon, and crusty bread.',
    activeMinutes: 10,
    totalMinutes: 10,
    servings: 3,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Soft shredded chicken sandwiches are an effortless lunchbox or dinner hit.',
    roiSummary: 'Rescues fresh tarragon + rotisserie chicken + bread',
    whyItWorks: 'Classic French pairing: tarragon and chicken amplify each other effortlessly without cooking.',
    safetyWarning: 'Use rotisserie chicken chilled within 2 hours and <= 3–4 days old; keep salad chilled below 40°F.',
    ingredients: [
      hero('fresh_tarragon', 2, 'tbsp', 'Fresh tarragon (chopped)'),
      hero('rotisserie_chicken', 2, 'cup', 'Shredded rotisserie chicken'),
      staple('mayo', 0.33, 'cup', 'Mayonnaise'),
      staple('lemon', 1, 'tbsp', 'Lemon juice'),
      staple('bread', 6, 'slice'),
      basic('salt', 0.25, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Toss Shredded rotisserie chicken with Mayonnaise, Fresh tarragon (chopped), Lemon juice, Salt, and Black pepper.',
        referencedIngredientNames: ['Shredded rotisserie chicken', 'Mayonnaise', 'Fresh tarragon (chopped)', 'Lemon juice', 'Salt', 'Black pepper'],
      },
      {
        text: 'Serve immediately between slices of Bread or refrigerate up to 3 days.',
        referencedIngredientNames: ['Bread'],
      },
    ],
    swaps: [
      swapCatalog('Mayonnaise', 'greek_yogurt', 'Use 1/3 cup Greek yogurt for an egg-free tangy chicken salad.'),
    ],
  }),

  // =========================================================================
  // 18. FRESH CILANTRO (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'cilantro-lime-5min-crema',
    title: '5-Min Blender Cilantro Lime Yogurt Sauce',
    lane: 'pivot',
    summary: 'Blitz tender cilantro stems and leaves with Greek yogurt, garlic, and citrus for taco night.',
    activeMinutes: 5,
    totalMinutes: 5,
    servings: 6,
    compatibleAmounts: ['splash', 'half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Fun bright green sauce with zero chili heat.',
    roiSummary: 'Uses both leaves AND stems of wilting cilantro in 5 min',
    whyItWorks: 'Cilantro stems hold huge flavor; blending with tangy yogurt turns them silky green.',
    ingredients: [
      hero('cilantro', 1, 'cup', 'Fresh cilantro (leaves & tender stems)'),
      hero('greek_yogurt', 0.5, 'cup'),
      staple('lemon', 2, 'tbsp', 'Lime or lemon juice'),
      staple('garlic', 1, 'clove'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Blend Fresh cilantro (leaves & tender stems), Greek yogurt, Lime or lemon juice, Garlic, and Salt until bright green and smooth.',
        referencedIngredientNames: ['Fresh cilantro (leaves & tender stems)', 'Greek yogurt', 'Lime or lemon juice', 'Garlic', 'Salt'],
      },
      {
        text: 'Drizzle over rice bowls, roasted squash, or tacos; refrigerate leftovers up to 4 days.',
        referencedIngredientNames: ['Fresh cilantro (leaves & tender stems)'],
      },
    ],
    swaps: [
      swapCatalog('Plain Greek yogurt', 'mayo', 'Swap 1/2 cup mayonnaise for a dairy-free creamy green sauce.'),
    ],
  }),
  buildIdea({
    id: 'cilantro-garlic-freezer-cubes',
    title: 'Freezer Cilantro Citrus Flavor Bombs',
    lane: 'preserve',
    summary: 'Blend a whole bunch of wilting cilantro with oil and lemon juice into freezer cubes for soups & rice.',
    activeMinutes: 6,
    totalMinutes: 90,
    servings: 10,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Saves an entire bunch of cilantro before it turns slimy',
    whyItWorks: 'Acid and freezing halt enzymatic browning while keeping stems useful.',
    shelfLifeExtension: 'Freezes up to 3 months in ice-cube tray / airtight bag (or fridge 4 days max)',
    safetyWarning: 'Never leave cilantro-garlic-oil mixtures at room temperature; freeze or keep chilled <= 4 days.',
    ingredients: [
      hero('cilantro', 2, 'cup', 'Fresh cilantro (chopped with stems)'),
      basic('cooking_oil', 0.25, 'cup', 'Olive or neutral oil'),
      staple('lemon', 1, 'tbsp', 'Lime or lemon juice'),
      basic('water', 2, 'tbsp'),
    ],
    steps: [
      {
        text: 'Pulse Fresh cilantro (chopped with stems), Olive or neutral oil, Lime or lemon juice, and Water into a coarse green paste.',
        referencedIngredientNames: ['Fresh cilantro (chopped with stems)', 'Olive or neutral oil', 'Lime or lemon juice', 'Water'],
      },
      {
        text: 'Spoon into an ice-cube tray, freeze solid, and store cubes in a freezer bag up to 3 months.',
        referencedIngredientNames: ['Fresh cilantro (chopped with stems)'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'cilantro-lime-garlic-rice-skillet',
    title: '10-Min Cilantro Lime Rice & Chicken Bowl',
    lane: 'meal',
    summary: 'Brighten leftover cooked rice and rotisserie chicken with fresh cilantro, scallions, and citrus.',
    activeMinutes: 10,
    totalMinutes: 10,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Fresh, mild, burrito-bowl style meal ready in 10 minutes.',
    roiSummary: 'Clears cilantro + green onions + rice + chicken in 1 bowl',
    whyItWorks: 'Fresh herbs and citrus wake up cold leftover rice and chicken so it tastes newly cooked.',
    safetyWarning: 'Heat leftover rice and chicken together in skillet until steaming hot at 165°F before tossing herbs off-heat.',
    ingredients: [
      hero('cilantro', 0.5, 'cup', 'Fresh cilantro (chopped)'),
      hero('cooked_rice', 2, 'cup'),
      hero('rotisserie_chicken', 1.5, 'cup', 'Shredded rotisserie chicken'),
      hero('green_onions', 2, 'stalk', 'Green onions (sliced)'),
      staple('lemon', 2, 'tbsp', 'Lime or lemon juice'),
      basic('cooking_oil', 1, 'tbsp'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Warm Cooking oil in a skillet, add Leftover cooked rice, Shredded rotisserie chicken, and Salt, and toss 4–5 minutes until steaming hot (165°F).',
        referencedIngredientNames: ['Cooking oil', 'Leftover cooked rice', 'Shredded rotisserie chicken', 'Salt'],
      },
      {
        text: 'Remove from heat and fold in Fresh cilantro (chopped), Green onions (sliced), and Lime or lemon juice.',
        referencedIngredientNames: ['Fresh cilantro (chopped)', 'Green onions (sliced)', 'Lime or lemon juice'],
      },
    ],
    swaps: [
      swapCatalog('Shredded rotisserie chicken', 'chickpeas', 'Swap chicken for 1.5 cups drained chickpeas for a vegan cilantro-lime rice bowl.'),
    ],
  }),

  // =========================================================================
  // 19. GREEN ONIONS (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'green-onion-ginger-soy-drizzle',
    title: '5-Min Scallion Soy Sesame-Style Drizzle',
    lane: 'pivot',
    summary: 'Pour sizzling oil over sliced scallions and garlic with soy sauce for noodles, eggs, or rice.',
    activeMinutes: 4,
    totalMinutes: 4,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Savory, mild, and aromatic—drizzle onto plain rice or scrambled eggs.',
    roiSummary: 'Uses a whole handful of scallions + 3 staples in 4 min',
    whyItWorks: 'Hot oil flashes raw scallion bite into sweet toasted restaurant-style aroma in seconds.',
    ingredients: [
      hero('green_onions', 4, 'stalk', 'Green onions (thinly sliced)'),
      basic('cooking_oil', 2, 'tbsp'),
      staple('soy_sauce', 1.5, 'tbsp'),
      staple('garlic', 1, 'clove', 'Garlic (minced)'),
      staple('sugar', 0.5, 'tsp'),
    ],
    steps: [
      {
        text: 'Place Green onions (thinly sliced), Garlic (minced), and Sugar in a heatproof bowl.',
        referencedIngredientNames: ['Green onions (thinly sliced)', 'Garlic (minced)', 'Sugar'],
      },
      {
        text: 'Heat Cooking oil in a small pan until shimmering, pour carefully over scallions so they sizzle, then stir in Soy sauce.',
        referencedIngredientNames: ['Cooking oil', 'Soy sauce'],
      },
    ],
    swaps: [
      swapCatalog('Soy sauce', 'miso', 'Whisk 1 tbsp miso + 1 tbsp warm water instead of soy sauce for wheat-free option (check miso label).'),
    ],
  }),
  buildIdea({
    id: 'green-onion-tray-freeze-rings',
    title: 'Zero-Clump Frozen Scallion Rings',
    lane: 'preserve',
    summary: 'Slice aging scallions dry, freeze flat on a plate, and bag for instant handfuls straight into hot pans.',
    activeMinutes: 5,
    totalMinutes: 60,
    servings: 10,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Rescues an entire bunch of scallions in 5 min with 0 extras',
    whyItWorks: 'Drying rings well and flash-freezing flat keeps them free-pouring instead of an icy brick.',
    shelfLifeExtension: 'Freezes up to 4 months in airtight bag (cook straight from frozen)',
    ingredients: [
      hero('green_onions', 6, 'stalk', 'Green onions (washed, dried, sliced)'),
      basic('water', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Rinse Green onions (washed, dried, sliced) with Water, pat completely dry with a towel, and slice thinly.',
        referencedIngredientNames: ['Green onions (washed, dried, sliced)', 'Water'],
      },
      {
        text: 'Spread in a single layer on a plate for 45 minutes in the freezer, then funnel into a freezer bag for up to 4 months.',
        referencedIngredientNames: ['Green onions (washed, dried, sliced)'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'green-onion-crispy-egg-pancake',
    title: '10-Min Scallion Egg Foldover Skillet',
    lane: 'meal',
    summary: 'Sizzle sliced scallions in a skillet, pour beaten eggs over, and fold with soy or mayo on toast.',
    activeMinutes: 8,
    totalMinutes: 10,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Soft savory egg-scallion omelet—cut into strips for easy dipping.',
    roiSummary: 'Uses 1 bunch scallions + eggs & bread with 0 extras',
    whyItWorks: 'Crisping scallion whites first sweetens them before soft eggs lock them together.',
    ingredients: [
      hero('green_onions', 4, 'stalk', 'Green onions (sliced)'),
      staple('eggs', 4, 'large'),
      staple('bread', 2, 'slice', 'Bread (toasted)'),
      staple('soy_sauce', 1, 'tsp'),
      basic('cooking_oil', 1, 'tbsp'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Sauté Green onions (sliced) in Cooking oil for 2 minutes until fragrant and softened.',
        referencedIngredientNames: ['Green onions (sliced)', 'Cooking oil'],
      },
      {
        text: 'Beat Eggs with Soy sauce and Salt, pour into skillet, cook gently until set, and fold onto Bread (toasted).',
        referencedIngredientNames: ['Eggs', 'Soy sauce', 'Salt', 'Bread (toasted)'],
      },
    ],
    swaps: [
      swapCatalog('Bread (toasted)', 'cooked_rice', 'Serve scallion eggs over hot reheated rice (165°F) instead of toast.'),
    ],
  }),

  // =========================================================================
  // 20. ROASTED SQUASH (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'roasted-squash-miso-butter-mash',
    title: '5-Min Miso Butter Whipped Squash',
    lane: 'pivot',
    summary: 'Mash leftover roasted squash with warm butter and miso for a silky, savory side in 5 minutes.',
    activeMinutes: 5,
    totalMinutes: 5,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Silky sweet-savory puree toddlers eat straight off the spoon.',
    roiSummary: 'Uses 1 cup roasted squash + miso & butter in 5 min',
    whyItWorks: 'Savory miso cuts squash sweetness and eliminates needing brown sugar or bacon.',
    safetyWarning: 'Reheat leftover roasted squash until steaming hot at 165°F.',
    ingredients: [
      hero('roasted_squash', 1.5, 'cup'),
      hero('miso', 1, 'tbsp'),
      staple('butter', 1.5, 'tbsp'),
      basic('water', 2, 'tbsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Warm Roasted squash in a small pot with Water until steaming hot (165°F), then mash smooth.',
        referencedIngredientNames: ['Roasted squash', 'Water'],
      },
      {
        text: 'Stir in Butter, Miso paste, and Black pepper off-heat until velvety.',
        referencedIngredientNames: ['Butter', 'Miso paste', 'Black pepper'],
      },
    ],
    swaps: [
      swapCatalog('Butter', 'cooking_oil', 'Use 1.5 tbsp olive oil for dairy-free vegan whipped squash.', 'Olive oil'),
    ],
  }),
  buildIdea({
    id: 'roasted-squash-freezer-puree-cubes',
    title: 'Freezer Roasted Squash Sauce & Soup Base',
    lane: 'preserve',
    summary: 'Blend leftover roasted squash with water into smooth puree cubes for future pasta sauces or soups.',
    activeMinutes: 6,
    totalMinutes: 90,
    servings: 6,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Turns aging roasted squash into 3 months of mac-and-cheese or soup starters',
    whyItWorks: 'Pureed squash freezes without turning watery or stringy like raw chunks.',
    shelfLifeExtension: 'Freezes up to 3 months in flat freezer bags or cube trays',
    safetyWarning: 'Only freeze cooked squash chilled within 2 hours and <= 3–4 days old.',
    ingredients: [
      hero('roasted_squash', 2, 'cup'),
      basic('water', 0.25, 'cup'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Blend Roasted squash, Water, and Salt until completely velvety smooth.',
        referencedIngredientNames: ['Roasted squash', 'Water', 'Salt'],
      },
      {
        text: 'Freeze flat in dated bags or ice-cube trays for up to 3 months; reheat to 165°F when using.',
        referencedIngredientNames: ['Roasted squash'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'roasted-squash-creamy-pasta-sauce',
    title: '15-Min Velvety Roasted Squash Pasta',
    lane: 'meal',
    summary: 'Blend leftover roasted squash with garlic, pasta water, and ricotta or cream for golden mac.',
    activeMinutes: 15,
    totalMinutes: 15,
    servings: 3,
    compatibleAmounts: ['half', 'full'],
    effort: 'stovetop',
    kidFriendly: true,
    kidAdaptationNote: 'Looks just like bright golden mac-and-cheese with hidden veggies.',
    roiSummary: 'Uses leftover squash + pantry pasta with 0 extra shopping',
    whyItWorks: 'Starchy roasted squash thickens pasta water into a creamy sauce with barely any dairy.',
    safetyWarning: 'Reheat leftover roasted squash thoroughly to 165°F in the sauce.',
    ingredients: [
      hero('roasted_squash', 1.5, 'cup'),
      staple('pasta', 8, 'oz'),
      staple('butter', 1.5, 'tbsp'),
      staple('garlic', 1, 'clove', 'Garlic (minced)'),
      basic('water', 0.75, 'cup', 'Starchy pasta water'),
      basic('salt', 0.5, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Boil Dry pasta in salted water, saving Starchy pasta water before draining.',
        referencedIngredientNames: ['Dry pasta', 'Starchy pasta water'],
      },
      {
        text: 'Sauté Garlic (minced) in Butter 30 seconds, add Roasted squash and Starchy pasta water, and mash/blend smooth while simmering to 165°F.',
        referencedIngredientNames: ['Garlic (minced)', 'Butter', 'Roasted squash', 'Starchy pasta water'],
      },
      {
        text: 'Season with Salt and Black pepper, then toss with Dry pasta until creamy.',
        referencedIngredientNames: ['Salt', 'Black pepper', 'Dry pasta'],
      },
    ],
    swaps: [
      swapCatalog('Butter', 'coconut_milk', 'Use 1/4 cup canned coconut milk + 1 tbsp oil for vegan creamy squash pasta.'),
    ],
  }),

  // =========================================================================
  // 21. COOKED RICE (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'cooked-rice-crispy-garlic-butter-bowl',
    title: '6-Min Crispy Skillet Garlic Rice & Egg',
    lane: 'pivot',
    summary: 'Pan-fry leftover cold rice in butter and soy sauce until golden-crisp underneath and top with an egg.',
    activeMinutes: 6,
    totalMinutes: 6,
    servings: 1,
    compatibleAmounts: ['splash', 'half'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Crispy toasted rice bits are fun texture and zero spice.',
    roiSummary: 'Uses 1 cup leftover rice + 3 pantry staples in 6 min',
    whyItWorks: 'Pressing dry day-old rice into hot fat creates toasted crunch like tahdig or bibimbap.',
    safetyWarning: 'CRITICAL RICE SAFETY: Use only cooked rice chilled within 2 hours and <= 3–4 days old; heat thoroughly until steaming at 165°F.',
    ingredients: [
      hero('cooked_rice', 1, 'cup'),
      staple('butter', 1, 'tbsp'),
      staple('garlic', 1, 'clove', 'Garlic (minced)'),
      staple('soy_sauce', 1.5, 'tsp'),
      staple('eggs', 1, 'large'),
    ],
    steps: [
      {
        text: 'Melt Butter in a skillet, toast Garlic (minced) 20 seconds, then press Leftover cooked rice flat and drizzle Soy sauce.',
        referencedIngredientNames: ['Butter', 'Garlic (minced)', 'Leftover cooked rice', 'Soy sauce'],
      },
      {
        text: 'Sear undisturbed 3–4 minutes until bottom crisps and rice hits 165°F, then push aside and fry Eggs until white and yolk set.',
        referencedIngredientNames: ['Leftover cooked rice', 'Eggs'],
      },
    ],
    swaps: [
      swapCatalog('Eggs', 'chickpeas', 'Toss in 1/2 cup chickpeas for an egg-free crispy rice bowl.'),
    ],
  }),
  buildIdea({
    id: 'cooked-rice-flat-freezer-pouches',
    title: '1-Min Flat-Pack Frozen Rice Portions',
    lane: 'preserve',
    summary: 'Cool rice fast and freeze flat in single-cup zip bags that microwave or steam fluffy in 90 seconds.',
    activeMinutes: 4,
    totalMinutes: 10,
    servings: 4,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Stops Bacillus cereus waste and keeps rice ready for 2 months',
    whyItWorks: 'Flat 1/2-inch layers chill fast and steam evenly in their own moisture when reheated.',
    shelfLifeExtension: 'Freezes up to 2 months in flat airtight bags',
    safetyWarning: 'CRITICAL RICE SAFETY: Portion and chill cooked rice within 2 hours of cooking (1 hour above 90°F). Reheat frozen rice steaming hot to 165°F once only.',
    ingredients: [
      hero('cooked_rice', 3, 'cup'),
      basic('water', 1, 'tbsp', 'Water (sprinkled on reheat)'),
    ],
    steps: [
      {
        text: 'Within 2 hours of cooking, spread Leftover cooked rice flat (under 1 inch thick) inside dated zip bags, press air out, and seal.',
        referencedIngredientNames: ['Leftover cooked rice'],
      },
      {
        text: 'Freeze flat up to 2 months; when needed, sprinkle with Water (sprinkled on reheat) and reheat covered until steaming hot (165°F).',
        referencedIngredientNames: ['Water (sprinkled on reheat)'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'cooked-rice-creamy-banana-pudding',
    title: '10-Min Warm Cinnamon Banana Rice Pudding',
    lane: 'meal',
    summary: 'Simmer leftover cooked rice with coconut milk and mashed ripe banana into cozy 10-minute pudding.',
    activeMinutes: 10,
    totalMinutes: 10,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Naturally sweet, soft, and comforting breakfast or snack.',
    roiSummary: 'Rescues leftover rice + coconut milk + ripe bananas at once',
    whyItWorks: 'Already-cooked rice skips the 40-minute simmer and absorbs creamy coconut-banana sweetness fast.',
    safetyWarning: 'Use cooked rice chilled within 2 hours and <= 3–4 days old; simmer thoroughly to 165°F.',
    ingredients: [
      hero('cooked_rice', 1.5, 'cup'),
      hero('coconut_milk', 0.75, 'cup'),
      hero('ripe_bananas', 1, 'medium', 'Overripe banana (mashed)'),
      staple('sugar', 1, 'tbsp', 'Brown sugar'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Combine Leftover cooked rice, Canned coconut milk, Overripe banana (mashed), Brown sugar, and Salt in a saucepan.',
        referencedIngredientNames: ['Leftover cooked rice', 'Canned coconut milk', 'Overripe banana (mashed)', 'Brown sugar', 'Salt'],
      },
      {
        text: 'Simmer stirring gently 6–8 minutes until thick, creamy, and piping hot (165°F).',
        referencedIngredientNames: ['Leftover cooked rice'],
      },
    ],
    swaps: [
      swapCatalog('Canned coconut milk', 'heavy_cream', 'Use 1/2 cup heavy cream + 1/4 cup water for rich dairy rice pudding.'),
    ],
  }),

  // =========================================================================
  // 22. ROTISSERIE CHICKEN (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'rotisserie-chicken-harissa-yogurt-wraps',
    title: '5-Min Harissa Yogurt Chicken Salad',
    lane: 'pivot',
    summary: 'Toss shredded chicken with Greek yogurt, harissa, and lemon for instant wraps or cracker scoops.',
    activeMinutes: 5,
    totalMinutes: 5,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: false,
    kidAdaptationNote: 'Swap harissa for a pinch of salt + mayo for mild kids’ wraps.',
    roiSummary: 'Uses 1 cup leftover chicken + yogurt + harissa in 5 min',
    whyItWorks: 'Cool yogurt balances smoky harissa while hydrating leftover breast meat.',
    safetyWarning: 'Use chicken refrigerated within 2 hours and <= 3–4 days old; keep salad chilled below 40°F.',
    ingredients: [
      hero('rotisserie_chicken', 1.5, 'cup', 'Shredded rotisserie chicken'),
      hero('greek_yogurt', 0.33, 'cup'),
      hero('harissa', 2, 'tsp'),
      staple('lemon', 1, 'tbsp', 'Lemon juice'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Mix Greek yogurt, Harissa paste, Lemon juice, and Salt in a bowl.',
        referencedIngredientNames: ['Greek yogurt', 'Harissa paste', 'Lemon juice', 'Salt'],
      },
      {
        text: 'Fold in Shredded rotisserie chicken and serve on bread, greens, or crackers.',
        referencedIngredientNames: ['Shredded rotisserie chicken'],
      },
    ],
    swaps: [
      swapCatalog('Plain Greek yogurt', 'mayo', 'Use 1/3 cup mayonnaise for a richer deli-style spread.'),
    ],
  }),
  buildIdea({
    id: 'rotisserie-chicken-portion-freeze-packs',
    title: 'Shredded 2-Cup Chicken Freezer Packs',
    lane: 'preserve',
    summary: 'Pull leftover chicken off the bone while warm/cold and freeze flat in 2-cup soup & taco packs.',
    activeMinutes: 7,
    totalMinutes: 10,
    servings: 6,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Saves every ounce off the carcass before day 4',
    whyItWorks: 'Flat shredded packs thaw in 10 minutes inside hot soups, pastas, or skillets.',
    shelfLifeExtension: 'Freezes up to 4 months in airtight freezer bags',
    safetyWarning: 'CRITICAL POULTRY SAFETY: Refrigerate or freeze rotisserie chicken within 2 hours of purchase; reheat frozen portions to 165°F.',
    ingredients: [
      hero('rotisserie_chicken', 3, 'cup', 'Shredded rotisserie chicken'),
      basic('water', 2, 'tbsp', 'Water or broth splash (keeps moist)'),
    ],
    steps: [
      {
        text: 'Shred Shredded rotisserie chicken off bones within 2 hours of purchase (or within 3–4 days chilled), removing skin if freezing long-term.',
        referencedIngredientNames: ['Shredded rotisserie chicken'],
      },
      {
        text: 'Pack 1.5–2 cups per flat freezer bag with Water or broth splash (keeps moist), press air out, label date, and freeze up to 4 months.',
        referencedIngredientNames: ['Water or broth splash (keeps moist)'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'rotisserie-chicken-pesto-toast-melts',
    title: '10-Min Warm Pesto Chicken Open Melts',
    lane: 'meal',
    summary: 'Toss shredded chicken with basil pesto, spoon onto bread, and broil or toast until sizzling hot.',
    activeMinutes: 8,
    totalMinutes: 10,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'bake',
    kidFriendly: true,
    kidAdaptationNote: 'Crispy cheesy-pesto toastie ready in 10 minutes with zero skillet cleanup.',
    roiSummary: 'Uses rotisserie chicken + pesto + bread with 0 extras',
    whyItWorks: 'Pesto lubricates lean chicken meat while oven heat crisps the bread underneath.',
    safetyWarning: 'Heat chicken topping thoroughly until steaming at 165°F.',
    ingredients: [
      hero('rotisserie_chicken', 1.5, 'cup', 'Shredded rotisserie chicken'),
      hero('pesto', 3, 'tbsp'),
      staple('bread', 4, 'slice'),
      extra('Shredded mozzarella', 0.5, 'cup', ['dairy'], ['vegetarian']),
    ],
    steps: [
      {
        text: 'Toss Shredded rotisserie chicken with Basil pesto.',
        referencedIngredientNames: ['Shredded rotisserie chicken', 'Basil pesto'],
      },
      {
        text: 'Pile onto Bread slices, top with Shredded mozzarella, and toast/broil at 425°F for 6 minutes until bubbling and chicken hits 165°F.',
        referencedIngredientNames: ['Bread', 'Shredded mozzarella'],
      },
    ],
    swaps: [
      swapCatalog('Shredded mozzarella', 'ricotta', 'Dollop 1/3 cup ricotta over the pesto chicken instead of mozzarella.'),
    ],
  }),

  // =========================================================================
  // 23. CANNED CHICKPEAS (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'chickpeas-5min-crispy-skillet-topper',
    title: '7-Min Crispy Spiced Salad-Crouton Chickpeas',
    lane: 'pivot',
    summary: 'Pan-toast leftover drained chickpeas with oil and garlic until crunchy—instant gluten-free croutons.',
    activeMinutes: 7,
    totalMinutes: 7,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Crunchy salty "popcorn beans" kids snack on by the handful.',
    roiSummary: 'Uses leftover chickpeas + 3 pantry basics in 7 min',
    whyItWorks: 'Dry-sautéing drained chickpeas blisters their skins into nutty crunch in 6 minutes.',
    ingredients: [
      hero('chickpeas', 1, 'cup', 'Canned chickpeas (patted dry)'),
      basic('cooking_oil', 1, 'tbsp'),
      staple('garlic', 1, 'clove', 'Garlic (smashed)'),
      basic('salt', 0.25, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Heat Cooking oil in a skillet over medium-high heat and add Canned chickpeas (patted dry) and Garlic (smashed).',
        referencedIngredientNames: ['Cooking oil', 'Canned chickpeas (patted dry)', 'Garlic (smashed)'],
      },
      {
        text: 'Cook shaking pan 5–6 minutes until blistered and crisp; toss with Salt and Black pepper off-heat.',
        referencedIngredientNames: ['Salt', 'Black pepper'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'chickpeas-5min-freezer-hummus-tub',
    title: '5-Min Tahini Lemon Hummus (Freezable)',
    lane: 'preserve',
    summary: 'Blitz leftover chickpeas with tahini, lemon, and ice water into silky hummus that freezes great.',
    activeMinutes: 5,
    totalMinutes: 5,
    servings: 4,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Silky mild dip for cucumber, pita, or toast.',
    roiSummary: 'Turns an opened chickpea can + tahini into 4 snacks',
    whyItWorks: 'Blending with a splash of cold water whips hummus lighter than store-bought tubs.',
    shelfLifeExtension: 'Refrigerates 5 days or freezes up to 3 months with olive oil cap',
    safetyWarning: 'Store out of the tin can; chill within 2 hours.',
    ingredients: [
      hero('chickpeas', 1.5, 'cup', 'Canned chickpeas (drained)'),
      hero('tahini', 3, 'tbsp'),
      staple('lemon', 2, 'tbsp', 'Lemon juice'),
      staple('garlic', 1, 'clove'),
      basic('water', 3, 'tbsp', 'Ice water'),
      basic('cooking_oil', 1, 'tbsp', 'Olive oil'),
      basic('salt', 0.5, 'tsp'),
    ],
    steps: [
      {
        text: 'Blend Tahini, Lemon juice, Garlic, and Salt for 30 seconds until whipped pale.',
        referencedIngredientNames: ['Tahini', 'Lemon juice', 'Garlic', 'Salt'],
      },
      {
        text: 'Add Canned chickpeas (drained), Olive oil, and Ice water; blend 2 minutes until ultra-smooth. Chill up to 5 days or freeze up to 3 months.',
        referencedIngredientNames: ['Canned chickpeas (drained)', 'Olive oil', 'Ice water'],
      },
    ],
    swaps: [
      swapCatalog('Tahini', 'greek_yogurt', 'Use 3 tbsp Greek yogurt if out of tahini (removes sesame, adds dairy).'),
    ],
  }),
  buildIdea({
    id: 'chickpeas-lemon-garlic-pasta-skillet',
    title: '15-Min Lemon Garlic Chickpea Pasta',
    lane: 'meal',
    summary: 'Toss hot pasta with pan-seared chickpeas, garlic, lemon zest, and starchy pasta water.',
    activeMinutes: 15,
    totalMinutes: 15,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'stovetop',
    kidFriendly: true,
    kidAdaptationNote: 'Bright buttery-lemon noodle dish with tender protein.',
    roiSummary: 'Uses chickpeas + pantry pasta with 0 extra groceries',
    whyItWorks: 'Lightly crushing a few chickpeas thickens lemony olive oil into a savory vegan pan sauce.',
    ingredients: [
      hero('chickpeas', 1.5, 'cup', 'Canned chickpeas (drained)'),
      staple('pasta', 6, 'oz'),
      staple('garlic', 2, 'clove', 'Garlic (sliced)'),
      staple('lemon', 2, 'tbsp', 'Lemon juice & zest'),
      basic('cooking_oil', 2, 'tbsp', 'Olive oil'),
      basic('water', 0.33, 'cup', 'Starchy pasta water'),
      basic('salt', 0.5, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Boil Dry pasta in salted water, saving Starchy pasta water before draining.',
        referencedIngredientNames: ['Dry pasta', 'Starchy pasta water'],
      },
      {
        text: 'Sauté Garlic (sliced) and Canned chickpeas (drained) in Olive oil 4 minutes, lightly smashing a few beans.',
        referencedIngredientNames: ['Garlic (sliced)', 'Canned chickpeas (drained)', 'Olive oil'],
      },
      {
        text: 'Toss in Dry pasta, Starchy pasta water, Lemon juice & zest, Salt, and Black pepper until glossy.',
        referencedIngredientNames: ['Dry pasta', 'Starchy pasta water', 'Lemon juice & zest', 'Salt', 'Black pepper'],
      },
    ],
    swaps: [
      swapCatalog('Olive oil', 'butter', 'Use 2 tbsp butter for a richer non-vegan pan sauce.'),
    ],
  }),

  // =========================================================================
  // 24. RIPE BANANAS (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'ripe-bananas-5min-nice-cream',
    title: '5-Min Cinnamon Caramelized Skillet Bananas',
    lane: 'pivot',
    summary: 'Seared spotted bananas in butter and brown sugar turn into warm sundae or oatmeal topping in 4 minutes.',
    activeMinutes: 4,
    totalMinutes: 4,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Tastes like bananas foster—awesome over yogurt, oatmeal, or toast.',
    roiSummary: 'Uses 1–2 spotted bananas + butter & sugar in 4 min',
    whyItWorks: 'High natural sugars in spotted bananas caramelize cleanly in seconds without mushing.',
    ingredients: [
      hero('ripe_bananas', 2, 'medium', 'Overripe bananas (thickly sliced)'),
      staple('butter', 1, 'tbsp'),
      staple('sugar', 1, 'tbsp', 'Brown sugar'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Melt Butter with Brown sugar and Salt in a skillet over medium heat until bubbling.',
        referencedIngredientNames: ['Butter', 'Brown sugar', 'Salt'],
      },
      {
        text: 'Lay Overripe bananas (thickly sliced) flat and sear 90 seconds per side until caramelized.',
        referencedIngredientNames: ['Overripe bananas (thickly sliced)'],
      },
    ],
    swaps: [
      swapCatalog('Butter', 'coconut_milk', 'Use 1 tbsp coconut oil or 2 tbsp canned coconut milk for vegan caramel bananas.'),
    ],
  }),
  buildIdea({
    id: 'ripe-bananas-peeled-freezer-coins',
    title: 'Zero-Browning Peeled Banana Smoothie Coins',
    lane: 'preserve',
    summary: 'Peel spotted bananas BEFORE freezing—slice into coins for smoothies, baking, or 1-ingredient ice cream.',
    activeMinutes: 3,
    totalMinutes: 90,
    servings: 4,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Saves every spotted banana on the counter in 3 minutes',
    whyItWorks: 'Freezing with peels on turns into an unpeelable rock; pre-sliced coins blend straight from frozen.',
    shelfLifeExtension: 'Freezes up to 3 months in airtight freezer bag',
    ingredients: [
      hero('ripe_bananas', 3, 'medium', 'Overripe bananas (peeled & sliced)'),
      staple('lemon', 1, 'tsp', 'Lemon juice (optional anti-brown)'),
    ],
    steps: [
      {
        text: 'Peel Overripe bananas (peeled & sliced) and slice into 1/2-inch coins; toss with Lemon juice (optional anti-brown) only if desired.',
        referencedIngredientNames: ['Overripe bananas (peeled & sliced)', 'Lemon juice (optional anti-brown)'],
      },
      {
        text: 'Freeze flat on parchment for 1 hour, then transfer to a zip bag for up to 3 months.',
        referencedIngredientNames: ['Overripe bananas (peeled & sliced)'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'ripe-bananas-3ingredient-oat-pancakes',
    title: '10-Min Flourless Banana Egg Oat Pancakes',
    lane: 'meal',
    summary: 'Blend overripe bananas, eggs, and oats into naturally sweet, fluffy blender pancakes.',
    activeMinutes: 10,
    totalMinutes: 10,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Zero added sugar and soft texture—toddler breakfast hall-of-fame.',
    roiSummary: 'Uses 2 spotted bananas + eggs + 1 easy extra (oats)',
    whyItWorks: 'Banana starch + egg protein bind rolled oats without needing white flour.',
    ingredients: [
      hero('ripe_bananas', 2, 'medium'),
      staple('eggs', 2, 'large'),
      extra('Rolled oats', 0.5, 'cup', [], ['vegetarian', 'vegan']),
      basic('cooking_oil', 1, 'tbsp'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Blend Overripe bananas, Eggs, Rolled oats, and Salt for 20 seconds until smooth batter forms.',
        referencedIngredientNames: ['Overripe bananas', 'Eggs', 'Rolled oats', 'Salt'],
      },
      {
        text: 'Cook small pancakes in oiled skillet with Cooking oil 2 minutes per side over medium-low heat until golden.',
        referencedIngredientNames: ['Cooking oil'],
      },
    ],
    swaps: [
      swapCatalog('Rolled oats', 'flour', 'Use 1/3 cup all-purpose flour instead of oats if needed.'),
    ],
  }),

  // =========================================================================
  // 25. PRESERVED LEMON (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'preserved-lemon-harissa-yogurt-sauce',
    title: '5-Min Preserved Lemon & Dill Yogurt Drizzle',
    lane: 'pivot',
    summary: 'Mince 1 tbsp salty-floral preserved lemon rind into Greek yogurt for fish, chicken, or veggies.',
    activeMinutes: 4,
    totalMinutes: 4,
    servings: 3,
    compatibleAmounts: ['splash'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Uses 1/2 preserved lemon rind + yogurt in 4 min',
    whyItWorks: 'Preserved lemon rind gives fermented floral citrus depth fresh lemon cannot replicate.',
    ingredients: [
      hero('preserved_lemon', 1, 'tbsp', 'Preserved lemon rind (finely minced)'),
      hero('greek_yogurt', 0.5, 'cup'),
      basic('cooking_oil', 1, 'tbsp', 'Olive oil'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Rinse seeds/pulp off Preserved lemon rind (finely minced) and mince finely.',
        referencedIngredientNames: ['Preserved lemon rind (finely minced)'],
      },
      {
        text: 'Stir into Greek yogurt with Olive oil and Black pepper—skip extra salt since rind is brined.',
        referencedIngredientNames: ['Greek yogurt', 'Olive oil', 'Black pepper'],
      },
    ],
    swaps: [
      swapCatalog('Plain Greek yogurt', 'mayo', 'Stir minced preserved lemon rind into 1/2 cup mayonnaise for seafood or sandwiches.'),
    ],
  }),
  buildIdea({
    id: 'preserved-lemon-chopped-freezer-paste',
    title: 'Chopped Preserved Lemon Rind Freezer Jar',
    lane: 'preserve',
    summary: 'De-seed remaining preserved lemons, puree rinds with olive oil, and freeze for instant spooning.',
    activeMinutes: 6,
    totalMinutes: 10,
    servings: 10,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Makes a half-jar of whole lemons spoon-ready for 6 months',
    whyItWorks: 'Pre-chopping and freezing removes the fussy seeding step on busy weeknights.',
    shelfLifeExtension: 'Refrigerates 3 weeks under oil or freezes up to 6 months',
    safetyWarning: 'Store strictly in fridge (<= 3 weeks) or freezer—never at room temp.',
    ingredients: [
      hero('preserved_lemon', 0.5, 'cup', 'Preserved lemon rinds (seeded)'),
      basic('cooking_oil', 2, 'tbsp', 'Olive oil'),
    ],
    steps: [
      {
        text: 'Scoop pulp from Preserved lemon rinds (seeded) and mince or pulse with Olive oil into a coarse paste.',
        referencedIngredientNames: ['Preserved lemon rinds (seeded)', 'Olive oil'],
      },
      {
        text: 'Pack into a tiny jar refrigerated up to 3 weeks or freeze in 1-tsp dollops up to 6 months.',
        referencedIngredientNames: ['Preserved lemon rinds (seeded)'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'preserved-lemon-butter-chickpea-pasta',
    title: '15-Min Preserved Lemon Chickpea Pasta',
    lane: 'meal',
    summary: 'Toss hot pasta with minced preserved lemon rind, chickpeas, garlic, and butter.',
    activeMinutes: 15,
    totalMinutes: 15,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'stovetop',
    kidFriendly: true,
    roiSummary: 'Uses preserved lemon + chickpeas + pantry pasta',
    whyItWorks: 'Brined lemon rind seasons the pasta water emulsion like capers and lemon zest combined.',
    ingredients: [
      hero('preserved_lemon', 1.5, 'tbsp', 'Preserved lemon rind (minced)'),
      hero('chickpeas', 1, 'cup', 'Canned chickpeas (drained)'),
      staple('pasta', 6, 'oz'),
      staple('butter', 2, 'tbsp'),
      staple('garlic', 1, 'clove', 'Garlic (minced)'),
      basic('water', 0.33, 'cup', 'Starchy pasta water'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Boil Dry pasta, reserving Starchy pasta water before draining.',
        referencedIngredientNames: ['Dry pasta', 'Starchy pasta water'],
      },
      {
        text: 'Warm Butter, Garlic (minced), Preserved lemon rind (minced), and Canned chickpeas (drained) 3 minutes.',
        referencedIngredientNames: ['Butter', 'Garlic (minced)', 'Preserved lemon rind (minced)', 'Canned chickpeas (drained)'],
      },
      {
        text: 'Toss Dry pasta with Starchy pasta water and Black pepper until glossy.',
        referencedIngredientNames: ['Dry pasta', 'Starchy pasta water', 'Black pepper'],
      },
    ],
    swaps: [
      swapCatalog('Butter', 'cooking_oil', 'Use 2 tbsp olive oil instead of butter for a vegan lemon-chickpea pasta.'),
    ],
  }),

  // =========================================================================
  // 26. CREAM CHEESE (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'cream-cheese-scallion-whip',
    title: '5-Min Scallion Garlic Bagel Whip',
    lane: 'pivot',
    summary: 'Whip plain leftover cream cheese with sliced green onions and lemon for savory toast.',
    activeMinutes: 4,
    totalMinutes: 4,
    servings: 3,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Uses 1/2 block cream cheese + aging scallions in 4 min',
    whyItWorks: 'Fresh crunchy scallions turn plain cream cheese into deli-counter schmear.',
    ingredients: [
      hero('cream_cheese', 4, 'oz', 'Cream cheese (softened)'),
      hero('green_onions', 2, 'stalk', 'Green onions (finely sliced)'),
      staple('lemon', 1, 'tsp', 'Lemon juice'),
      basic('salt', 0.125, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Mash or beat Cream cheese (softened) with Lemon juice, Salt, and Black pepper until spreadable.',
        referencedIngredientNames: ['Cream cheese (softened)', 'Lemon juice', 'Salt', 'Black pepper'],
      },
      {
        text: 'Fold in Green onions (finely sliced) and chill up to 5 days.',
        referencedIngredientNames: ['Green onions (finely sliced)'],
      },
    ],
    swaps: [
      swapCatalog('Green onions (finely sliced)', 'fresh_dill', 'Fold in 2 tbsp chopped fresh dill instead of scallions.'),
    ],
  }),
  buildIdea({
    id: 'cream-cheese-sauce-cube-freeze',
    title: 'Portioned 1-Oz Cream Cheese Sauce Cubes',
    lane: 'preserve',
    summary: 'Cut remaining cream cheese block into 1-oz cubes and freeze on parchment for instant pasta & soup thickeners.',
    activeMinutes: 3,
    totalMinutes: 60,
    servings: 6,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Stops mold in half-used cream cheese blocks for 2 months',
    whyItWorks: 'Frozen cream cheese turns crumbly for spreading, but melts 100% smooth into hot sauces and soups.',
    shelfLifeExtension: 'Freezes up to 2 months tightly sealed (best for cooked sauces/baking)',
    ingredients: [
      hero('cream_cheese', 4, 'oz'),
      basic('water', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Slice remaining Cream cheese into 1-ounce cubes on parchment (keep dry—no Water needed).',
        referencedIngredientNames: ['Cream cheese', 'Water'],
      },
      {
        text: 'Freeze 1 hour until firm, seal in a freezer bag up to 2 months, and drop straight into hot pasta or soups.',
        referencedIngredientNames: ['Cream cheese'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'cream-cheese-12min-garlic-pasta',
    title: '12-Min Creamy Garlic Cream Cheese Pasta',
    lane: 'meal',
    summary: 'Melt leftover cream cheese with garlic and pasta water into an ultra-fast stovetop mac sauce.',
    activeMinutes: 12,
    totalMinutes: 12,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'stovetop',
    kidFriendly: true,
    kidAdaptationNote: 'Silky mild white cheese sauce kids devour immediately.',
    roiSummary: 'Uses 3 oz cream cheese + pantry pasta with 0 extra shopping',
    whyItWorks: 'Stabilizers in cream cheese emulsify pasta water instantly without flour or roux.',
    ingredients: [
      hero('cream_cheese', 3, 'oz'),
      staple('pasta', 6, 'oz'),
      staple('garlic', 1, 'clove', 'Garlic (minced)'),
      staple('butter', 1, 'tbsp'),
      basic('water', 0.5, 'cup', 'Starchy pasta water'),
      basic('salt', 0.25, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Boil Dry pasta in salted water, saving Starchy pasta water before draining.',
        referencedIngredientNames: ['Dry pasta', 'Starchy pasta water'],
      },
      {
        text: 'Warm Butter and Garlic (minced) 30 seconds, add cubed Cream cheese and half the Starchy pasta water, and whisk smooth.',
        referencedIngredientNames: ['Butter', 'Garlic (minced)', 'Cream cheese', 'Starchy pasta water'],
      },
      {
        text: 'Toss Dry pasta with Salt and Black pepper, loosening with extra water as needed.',
        referencedIngredientNames: ['Dry pasta', 'Salt', 'Black pepper'],
      },
    ],
    swaps: [
      swapCatalog('Cream cheese', 'ricotta', 'Use 1/2 cup ricotta off-heat instead of cream cheese.'),
    ],
  }),

  // =========================================================================
  // 27. STALE BREAD (pivot, preserve, meal)
  // =========================================================================
  buildIdea({
    id: 'stale-bread-6min-skillet-croutons',
    title: '6-Min Crispy Garlic Skillet Croutons',
    lane: 'pivot',
    summary: 'Toast cubed stale bread in olive oil and garlic right in a skillet—better than bagged croutons.',
    activeMinutes: 6,
    totalMinutes: 6,
    servings: 3,
    compatibleAmounts: ['splash', 'half'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Crunchy bite-sized toast squares kids snack on before dinner.',
    roiSummary: 'Rescues bread heels in 6 minutes with 0 oven heating',
    whyItWorks: 'Day-old dry bread absorbs just enough oil to turn glass-crisp outside and tender inside.',
    safetyWarning: 'Check bread carefully first—discard the entire loaf if any mold spots are visible.',
    ingredients: [
      hero('stale_bread', 2, 'cup', 'Stale bread (1-inch cubes)'),
      basic('cooking_oil', 2, 'tbsp', 'Olive oil'),
      staple('garlic', 1, 'clove', 'Garlic (minced)'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Toss Stale bread (1-inch cubes) in Olive oil and Salt inside a wide skillet over medium heat.',
        referencedIngredientNames: ['Stale bread (1-inch cubes)', 'Olive oil', 'Salt'],
      },
      {
        text: 'Toast tossing 5 minutes until golden; stir in Garlic (minced) for the final 30 seconds off-heat.',
        referencedIngredientNames: ['Garlic (minced)'],
      },
    ],
    swaps: [
      swapCatalog('Olive oil', 'butter', 'Use 2 tbsp melted butter for rich buttery croutons.'),
    ],
  }),
  buildIdea({
    id: 'stale-bread-toasted-freezer-crumbs',
    title: 'Oven-Toasted Freezer Breadcrumbs',
    lane: 'preserve',
    summary: 'Pulse stale bread into coarse crumbs, toast dry 8 minutes, and freeze for crisp pasta & cutlets.',
    activeMinutes: 6,
    totalMinutes: 14,
    servings: 8,
    compatibleAmounts: ['half', 'full'],
    effort: 'bake',
    kidFriendly: true,
    roiSummary: 'Turns half a stale loaf into 3 months of pantry/freezer crumbs',
    whyItWorks: 'Toasting removes lingering moisture so frozen crumbs stay sandy and clump-free.',
    shelfLifeExtension: 'Freezes up to 3 months in airtight freezer bag (use straight from frozen)',
    safetyWarning: 'Discard entire loaf if ANY visible mold appears—do not cut around mold.',
    ingredients: [
      hero('stale_bread', 4, 'slice', 'Stale bread (torn chunks)'),
      basic('cooking_oil', 1, 'tbsp', 'Olive oil (optional)'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Pulse Stale bread (torn chunks) in a blender/food processor (or grate coarsely) with Salt.',
        referencedIngredientNames: ['Stale bread (torn chunks)', 'Salt'],
      },
      {
        text: 'Spread on a sheet pan, drizzle Olive oil (optional) if making golden pangrattato, and bake at 325°F for 8–10 minutes until dry and crisp; cool and freeze up to 3 months.',
        referencedIngredientNames: ['Olive oil (optional)'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'stale-bread-savory-egg-strata-skillet',
    title: '15-Min Skillet Pesto Egg Bread Bake',
    lane: 'meal',
    summary: 'Soak cubed stale bread in beaten eggs and pesto or milk, then cook covered into a fluffy strata.',
    activeMinutes: 10,
    totalMinutes: 18,
    servings: 3,
    compatibleAmounts: ['half', 'full'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Like savory cheesy French toast—great breakfast-for-dinner.',
    roiSummary: 'Uses stale bread + eggs + leftover dairy or pesto',
    whyItWorks: 'Dry bread soaks up egg custard cleanly without turning soggy.',
    safetyWarning: 'Cook until eggs reach 160°F and center is completely set; discard moldy bread.',
    ingredients: [
      hero('stale_bread', 3, 'cup', 'Stale bread (cubed)'),
      staple('eggs', 4, 'large'),
      hero('pesto', 2, 'tbsp'),
      staple('butter', 1, 'tbsp'),
      basic('water', 0.33, 'cup'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Whisk Eggs, Water, Basil pesto, and Salt, then soak Stale bread (cubed) for 5 minutes.',
        referencedIngredientNames: ['Eggs', 'Water', 'Basil pesto', 'Salt', 'Stale bread (cubed)'],
      },
      {
        text: 'Melt Butter in an oven-safe or lidded skillet, pour in soaked bread, and cook covered on medium-low 8–10 minutes until puffed and set at 160°F.',
        referencedIngredientNames: ['Butter', 'Stale bread (cubed)'],
      },
    ],
    swaps: [
      swapCatalog('Basil pesto', 'ricotta', 'Whisk 1/3 cup ricotta into the eggs instead of pesto for nut-free savory strata.'),
    ],
  }),

  // =========================================================================
  // BONUS MULTI-INGREDIENT COMBO IDEAS (81 + 6 = 87 total ideas!)
  // =========================================================================
  buildIdea({
    id: 'combo-miso-mascarpone-banana-caramel',
    title: '5-Min Miso Caramel Banana Toast',
    lane: 'pivot',
    summary: 'Whisk a tiny dab of white miso into mascarpone and honey over caramelized bananas.',
    activeMinutes: 5,
    totalMinutes: 5,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Uses miso + mascarpone + ripe banana in 5 min',
    whyItWorks: 'White miso adds salted-caramel depth to sweet mascarpone and banana.',
    safetyWarning: 'Omit honey for infants under 12 months.',
    ingredients: [
      hero('miso', 1, 'tsp'),
      hero('mascarpone', 0.33, 'cup'),
      hero('ripe_bananas', 1, 'medium', 'Overripe banana (sliced)'),
      staple('bread', 2, 'slice', 'Bread (toasted)'),
      staple('honey', 1, 'tbsp'),
    ],
    steps: [
      {
        text: 'Whip Mascarpone, Miso paste, and Honey until smooth salted-caramel cream.',
        referencedIngredientNames: ['Mascarpone', 'Miso paste', 'Honey'],
      },
      {
        text: 'Spread on Bread (toasted) and top with Overripe banana (sliced).',
        referencedIngredientNames: ['Bread (toasted)', 'Overripe banana (sliced)'],
      },
    ],
    swaps: [
      swapCatalog('Mascarpone', 'cream_cheese', 'Use 3 oz softened cream cheese for tangier salted-caramel toast.'),
    ],
  }),
  buildIdea({
    id: 'combo-harissa-yogurt-squash-bowls',
    title: '15-Min Harissa Squash & Dill Yogurt Bowls',
    lane: 'meal',
    summary: 'Spoon warm harissa-roasted squash and chickpeas over cool lemon-dill Greek yogurt.',
    activeMinutes: 10,
    totalMinutes: 15,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Serve cool yogurt and mild squash separately for kids, drizzle harissa for adults.',
    roiSummary: 'Combines 4 common fridge leftovers into 1 café bowl',
    whyItWorks: 'Hot-spicy squash over cold tangy dill yogurt creates classic Mediterranean temperature contrast.',
    safetyWarning: 'Reheat leftover roasted squash thoroughly to 165°F before plating over chilled yogurt.',
    ingredients: [
      hero('harissa', 1.5, 'tbsp'),
      hero('roasted_squash', 2, 'cup'),
      hero('chickpeas', 1, 'cup', 'Canned chickpeas (drained)'),
      hero('greek_yogurt', 0.5, 'cup'),
      hero('fresh_dill', 2, 'tbsp', 'Fresh dill (chopped)'),
      staple('lemon', 1, 'tbsp', 'Lemon juice'),
      basic('cooking_oil', 1, 'tbsp'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Stir Greek yogurt with Fresh dill (chopped), half the Lemon juice, and half the Salt; swoosh onto bowls.',
        referencedIngredientNames: ['Greek yogurt', 'Fresh dill (chopped)', 'Lemon juice', 'Salt'],
      },
      {
        text: 'Crisp Canned chickpeas (drained) and Roasted squash in Cooking oil and Harissa paste for 6–8 minutes until steaming hot (165°F).',
        referencedIngredientNames: ['Canned chickpeas (drained)', 'Roasted squash', 'Cooking oil', 'Harissa paste'],
      },
      {
        text: 'Spoon hot squash and chickpeas over cool yogurt and finish with remaining Lemon juice.',
        referencedIngredientNames: ['Lemon juice'],
      },
    ],
    swaps: [
      swapCatalog('Plain Greek yogurt', 'tahini', 'Drizzle lemon-garlic tahini over top instead of yogurt for a vegan bowl.'),
    ],
  }),
  buildIdea({
    id: 'combo-buttermilk-rotisserie-chicken-salad',
    title: '10-Min Buttermilk Ranch Chicken Wraps',
    lane: 'meal',
    summary: 'Toss shredded rotisserie chicken with quick buttermilk-dill ranch and green onions for dinner wraps.',
    activeMinutes: 10,
    totalMinutes: 10,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Soft kid-favorite ranch chicken salad ready with zero stove heat.',
    roiSummary: 'Rescues buttermilk + dill + chicken + green onions',
    whyItWorks: 'Fresh buttermilk and dill turn plain leftover chicken into bright, juicy deli salad.',
    safetyWarning: 'Use rotisserie chicken chilled <= 3–4 days old and keep salad refrigerated below 40°F.',
    ingredients: [
      hero('buttermilk', 3, 'tbsp'),
      hero('rotisserie_chicken', 2, 'cup', 'Shredded rotisserie chicken'),
      hero('fresh_dill', 2, 'tbsp', 'Fresh dill (chopped)'),
      hero('green_onions', 2, 'stalk', 'Green onions (sliced)'),
      staple('mayo', 3, 'tbsp', 'Mayonnaise'),
      staple('bread', 4, 'slice', 'Bread or tortillas'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Whisk Buttermilk, Mayonnaise, Fresh dill (chopped), and Salt until creamy.',
        referencedIngredientNames: ['Buttermilk', 'Mayonnaise', 'Fresh dill (chopped)', 'Salt'],
      },
      {
        text: 'Toss with Shredded rotisserie chicken and Green onions (sliced), then pile into Bread or tortillas.',
        referencedIngredientNames: ['Shredded rotisserie chicken', 'Green onions (sliced)', 'Bread or tortillas'],
      },
    ],
    swaps: [
      swapCatalog('Mayonnaise', 'greek_yogurt', 'Use 3 tbsp Greek yogurt for an egg-free ranch chicken salad.'),
    ],
  }),
  buildIdea({
    id: 'combo-coconut-curry-squash-soup',
    title: '15-Min Creamy Coconut Curry Squash Soup',
    lane: 'meal',
    summary: 'Simmer leftover roasted squash, Thai curry paste, and coconut milk into a velvety blender soup.',
    activeMinutes: 10,
    totalMinutes: 15,
    servings: 3,
    compatibleAmounts: ['half', 'full'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Use 1 tbsp curry paste for mild sweet warmth; serve with toasted bread.',
    roiSummary: 'Rescues roasted squash + coconut milk + curry paste in 15 min',
    whyItWorks: 'Already-roasted squash cuts soup cook time from 45 minutes to 10 minutes.',
    safetyWarning: 'Check curry paste label for shellfish/fish; simmer soup thoroughly to 165°F.',
    ingredients: [
      hero('roasted_squash', 2, 'cup'),
      hero('coconut_milk', 1, 'cup'),
      hero('curry_paste', 1, 'tbsp'),
      basic('cooking_oil', 1, 'tbsp'),
      basic('water', 1, 'cup'),
      staple('lemon', 1, 'tbsp', 'Lime or lemon juice'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Sizzle Thai curry paste in Cooking oil 30 seconds in a pot, then add Roasted squash, Canned coconut milk, Water, and Salt.',
        referencedIngredientNames: ['Thai curry paste', 'Cooking oil', 'Roasted squash', 'Canned coconut milk', 'Water', 'Salt'],
      },
      {
        text: 'Simmer 6 minutes until hot (165°F), blend smooth, and brighten with Lime or lemon juice.',
        referencedIngredientNames: ['Lime or lemon juice'],
      },
    ],
    swaps: [
      swapCatalog('Canned coconut milk', 'heavy_cream', 'Use 3/4 cup heavy cream + 1/4 cup water if out of coconut milk (adds dairy).'),
    ],
  }),
  buildIdea({
    id: 'combo-tomato-paste-chipotle-beans',
    title: '12-Min Smoky Tomato Chipotle Chickpeas',
    lane: 'meal',
    summary: 'Simmer chickpeas with tomato paste, smoky adobo sauce, and garlic for instant taco or rice filling.',
    activeMinutes: 12,
    totalMinutes: 12,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'one_pan',
    kidFriendly: false,
    kidAdaptationNote: 'Use just 1 tsp adobo sauce and extra tomato paste for gentle smokiness.',
    roiSummary: 'Uses tomato paste + chipotle + chickpeas in 1 skillet',
    whyItWorks: 'Sweet-umami tomato paste balances smoky chipotle heat into a clingy vegan taco filling.',
    ingredients: [
      hero('tomato_paste', 2, 'tbsp'),
      hero('chipotle_adobo', 1, 'tbsp', 'Adobo sauce & minced pepper'),
      hero('chickpeas', 1.5, 'cup', 'Canned chickpeas (drained)'),
      staple('garlic', 1, 'clove', 'Garlic (minced)'),
      basic('cooking_oil', 1, 'tbsp'),
      basic('water', 0.5, 'cup'),
      basic('salt', 0.25, 'tsp'),
    ],
    steps: [
      {
        text: 'Sauté Garlic (minced) in Cooking oil 30 seconds, add Tomato paste and Adobo sauce & minced pepper, and stir 1 minute.',
        referencedIngredientNames: ['Garlic (minced)', 'Cooking oil', 'Tomato paste', 'Adobo sauce & minced pepper'],
      },
      {
        text: 'Add Canned chickpeas (drained), Water, and Salt; simmer 6 minutes until thick and spoon onto rice or tortillas.',
        referencedIngredientNames: ['Canned chickpeas (drained)', 'Water', 'Salt'],
      },
    ],
    swaps: [
      swapCatalog('Canned chickpeas (drained)', 'rotisserie_chicken', 'Use 1.5 cups shredded rotisserie chicken and simmer until 165°F.'),
    ],
  }),
  buildIdea({
    id: 'mascarpone-lemon-honey-dip',
    title: '5-Min Lemon Honey Whipped Mascarpone',
    lane: 'pivot',
    summary: 'Whip leftover mascarpone with honey and lemon zest into a 2-minute fruit dip or toast spread.',
    activeMinutes: 3,
    totalMinutes: 3,
    servings: 3,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Sweet, creamy, and lightly tangy—kids love dipping apple slices or toast fingers.',
    roiSummary: 'Uses 1/3 cup mascarpone + 0 extra groceries',
    whyItWorks: 'Bright lemon zest cuts mascarpone butterfat so it tastes fresh like cannoli cream.',
    safetyWarning: 'Omit honey if serving infants under 12 months.',
    ingredients: [
      hero('mascarpone', 0.33, 'cup'),
      staple('honey', 1, 'tbsp'),
      staple('lemon', 1, 'tsp', 'Lemon zest & juice'),
      staple('bread', 2, 'slice', 'Bread (toasted)'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Whisk Mascarpone, Honey, Lemon zest & juice, and Salt for 20 seconds until airy.',
        referencedIngredientNames: ['Mascarpone', 'Honey', 'Lemon zest & juice', 'Salt'],
      },
      {
        text: 'Spread over warm Bread (toasted) or serve as a fruit dip.',
        referencedIngredientNames: ['Bread (toasted)'],
      },
    ],
    swaps: [
      swapCatalog('Honey', 'sugar', 'Use 1 tbsp powdered or granulated sugar instead of honey.'),
    ],
  }),
  buildIdea({
    id: 'combo-tarragon-cream-mushroom-toast',
    title: '10-Min Creamy Tarragon Ricotta Toast',
    lane: 'pivot',
    summary: 'Fold chopped fresh tarragon and lemon into whipped ricotta or cream cheese for bright savory toast.',
    activeMinutes: 5,
    totalMinutes: 5,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: true,
    roiSummary: 'Uses fresh tarragon + ricotta + bread in 5 min',
    whyItWorks: 'Tarragon lifts mild creamy cheese just like fine herbs on warm sourdough.',
    ingredients: [
      hero('fresh_tarragon', 1.5, 'tbsp', 'Fresh tarragon (finely chopped)'),
      hero('ricotta', 0.5, 'cup'),
      staple('bread', 2, 'slice', 'Bread (toasted)'),
      staple('lemon', 1, 'tsp', 'Lemon zest & juice'),
      basic('salt', 0.125, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Stir Ricotta cheese with Fresh tarragon (finely chopped), Lemon zest & juice, Salt, and Black pepper.',
        referencedIngredientNames: ['Ricotta cheese', 'Fresh tarragon (finely chopped)', 'Lemon zest & juice', 'Salt', 'Black pepper'],
      },
      {
        text: 'Spread thickly over warm Bread (toasted) and serve immediately.',
        referencedIngredientNames: ['Bread (toasted)'],
      },
    ],
    swaps: [
      swapCatalog('Ricotta cheese', 'cream_cheese', 'Use 4 oz softened cream cheese for a firmer herb schmear.'),
    ],
  }),
  buildIdea({
    id: 'greek-yogurt-garlic-lemon-sauce',
    title: '5-Min Garlic Lemon Yogurt Drizzle',
    lane: 'pivot',
    summary: 'Stir plain Greek yogurt with grated garlic, lemon, and olive oil for an instant bowl or roasted-veg sauce.',
    activeMinutes: 3,
    totalMinutes: 3,
    servings: 3,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Mild creamy garlic sauce—great dip for pita, fries, or chicken.',
    roiSummary: 'Uses 1/2 cup Greek yogurt + 0 extra groceries',
    whyItWorks: 'Acidic yogurt mellows raw garlic bite into a bright Mediterranean crema in seconds.',
    ingredients: [
      hero('greek_yogurt', 0.5, 'cup'),
      staple('garlic', 0.5, 'clove', 'Garlic (finely grated)'),
      staple('lemon', 1, 'tbsp', 'Lemon juice'),
      basic('cooking_oil', 1, 'tbsp', 'Olive oil'),
      basic('salt', 0.25, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Whisk Greek yogurt, Garlic (finely grated), Lemon juice, Olive oil, Salt, and Black pepper until glossy.',
        referencedIngredientNames: ['Greek yogurt', 'Garlic (finely grated)', 'Lemon juice', 'Olive oil', 'Salt', 'Black pepper'],
      },
      {
        text: 'Spoon over grain bowls, roasted vegetables, or grilled meats; refrigerate leftovers up to 4 days.',
        referencedIngredientNames: ['Greek yogurt'],
      },
    ],
    swaps: [
      swapCatalog('Greek yogurt', 'mayo', 'Use 1/2 cup mayonnaise for a dairy-free garlic lemon sauce.'),
    ],
  }),

  // =========================================================================
  // BASE-PANTRY-ONLY (0 EDITABLE STAPLES REQUIRED) IDEAS
  // =========================================================================
  buildIdea({
    id: 'harissa-warm-finishing-oil-base',
    title: '4-Min Warm Harissa Finishing Oil',
    lane: 'pivot',
    summary: 'Gently warm leftover harissa paste in olive oil for an instant smoky drizzle over eggs, soups, or veggies.',
    activeMinutes: 4,
    totalMinutes: 4,
    servings: 4,
    compatibleAmounts: ['splash', 'half'],
    effort: 'one_pan',
    kidFriendly: false,
    kidAdaptationNote: 'Drizzle only on adult bowls; keep kids’ plates plain.',
    roiSummary: 'Uses 1.5 tbsp harissa + base cooking oil only',
    whyItWorks: 'Gentle warmth blooms caraway, cumin, and chili aromatics directly into oil without scorching.',
    safetyWarning: 'Refrigerate any unused harissa oil immediately and use within 5 days—never store chili/garlic oils at room temperature.',
    ingredients: [
      hero('harissa', 1.5, 'tbsp'),
      basic('cooking_oil', 3, 'tbsp', 'Olive oil'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Warm Olive oil in a small skillet over low heat, then whisk in Harissa paste and Salt for 60 seconds until fragrant.',
        referencedIngredientNames: ['Olive oil', 'Harissa paste', 'Salt'],
      },
      {
        text: 'Spoon immediately over roasted veggies, chickpeas, or fried eggs; chill leftovers up to 5 days.',
        referencedIngredientNames: ['Harissa paste'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'miso-savory-sipping-broth-base',
    title: '3-Min Savory Miso Sipping Broth',
    lane: 'pivot',
    summary: 'Whisk 1 tbsp miso paste into steaming-warm water for a restorative 3-minute umami mug.',
    activeMinutes: 3,
    totalMinutes: 3,
    servings: 1,
    compatibleAmounts: ['splash'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Mild, soothing warm broth—cool slightly before serving to kids.',
    roiSummary: 'Uses 1 tbsp miso + water only (0 extra groceries)',
    whyItWorks: 'Dissolving miso off-heat in warm water preserves sweet fermented aroma without boiling away depth.',
    ingredients: [
      hero('miso', 1, 'tbsp'),
      basic('water', 1, 'cup', 'Hot water (steaming, not boiling)'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Place Miso paste in a mug and whisk in a splash of Hot water (steaming, not boiling) until completely smooth.',
        referencedIngredientNames: ['Miso paste', 'Hot water (steaming, not boiling)'],
      },
      {
        text: 'Top with remaining Hot water (steaming, not boiling) and Black pepper, stir, and sip warm.',
        referencedIngredientNames: ['Hot water (steaming, not boiling)', 'Black pepper'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'gochujang-savory-drizzling-glaze-base',
    title: '3-Min Savory Gochujang Bowl Drizzle',
    lane: 'pivot',
    summary: 'Whisk gochujang with warm water and neutral oil into a glossy, pourable sauce for bowls or dumplings.',
    activeMinutes: 3,
    totalMinutes: 3,
    servings: 2,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: false,
    kidAdaptationNote: 'Serve on the side so kids can skip or dip lightly.',
    roiSummary: 'Uses 1.5 tbsp gochujang + base water & oil only',
    whyItWorks: 'Thinning sticky chili paste with warm water and oil turns a thick tub into an instant condiment.',
    ingredients: [
      hero('gochujang', 1.5, 'tbsp'),
      basic('water', 1.5, 'tbsp', 'Warm water'),
      basic('cooking_oil', 1, 'tbsp'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Whisk Gochujang and Warm water together until smooth and lump-free.',
        referencedIngredientNames: ['Gochujang', 'Warm water'],
      },
      {
        text: 'Stir in Cooking oil and Salt until glossy, then drizzle over rice, eggs, or veggies.',
        referencedIngredientNames: ['Cooking oil', 'Salt'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'tahini-salted-whipped-drizzle-base',
    title: '3-Min Salted Whipped Tahini Drizzle',
    lane: 'pivot',
    summary: 'Whip stubborn jar-bottom tahini with ice-cold water and salt into a silky café-style drizzle.',
    activeMinutes: 3,
    totalMinutes: 3,
    servings: 3,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Nutty, mild, and creamy over roasted veggies or crackers.',
    roiSummary: 'Uses 3 tbsp tahini + water & salt only',
    whyItWorks: 'Cold water triggers an emulsion that flips dense sesame paste light, pale, and pourable.',
    ingredients: [
      hero('tahini', 3, 'tbsp'),
      basic('water', 3, 'tbsp', 'Ice-cold water'),
      basic('salt', 0.25, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Stir Tahini with Salt and Black pepper, then whisk in Ice-cold water 1 tablespoon at a time until pale and pourable.',
        referencedIngredientNames: ['Tahini', 'Salt', 'Black pepper', 'Ice-cold water'],
      },
      {
        text: 'Drizzle over greens, roasted squash, or chickpeas; refrigerate leftovers up to 5 days.',
        referencedIngredientNames: ['Tahini'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'tamarind-salted-agua-fresca-base',
    title: '3-Min Tangy Tamarind Refresher',
    lane: 'pivot',
    summary: 'Whisk tangy tamarind paste into chilled water with a pinch of salt for a bright sweet-sour cooler.',
    activeMinutes: 3,
    totalMinutes: 3,
    servings: 1,
    compatibleAmounts: ['splash'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Tart, fruity, and naturally refreshing over ice.',
    roiSummary: 'Uses 1 tbsp tamarind paste + cold water & salt only',
    whyItWorks: 'A tiny pinch of salt amplifies tamarind’s natural fruit sweetness without needing extra sugar.',
    ingredients: [
      hero('tamarind_paste', 1, 'tbsp'),
      basic('water', 1, 'cup', 'Cold water'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Whisk Tamarind paste with 2 tablespoons of Cold water and Salt in a tall glass until completely dissolved.',
        referencedIngredientNames: ['Tamarind paste', 'Cold water', 'Salt'],
      },
      {
        text: 'Pour in remaining Cold water, stir well over ice if desired, and enjoy right away.',
        referencedIngredientNames: ['Cold water'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'ricotta-olive-oil-pepper-whip-base',
    title: '3-Min Whipped Pepper & Olive Oil Ricotta',
    lane: 'pivot',
    summary: 'Whip grainy ricotta with olive oil, salt, and cracked black pepper into an instant crostini or veg dip.',
    activeMinutes: 3,
    totalMinutes: 3,
    servings: 3,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Mild creamy cheese whip—keep black pepper light for kids.',
    roiSummary: 'Uses 1/2 cup ricotta + olive oil, salt & pepper only',
    whyItWorks: 'Olive oil coats ricotta curds so they whip cloud-smooth in 30 seconds.',
    ingredients: [
      hero('ricotta', 0.5, 'cup'),
      basic('cooking_oil', 1, 'tbsp', 'Olive oil'),
      basic('salt', 0.25, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Whip Ricotta cheese vigorously with Olive oil, Salt, and Black pepper for 30 seconds until creamy and light.',
        referencedIngredientNames: ['Ricotta cheese', 'Olive oil', 'Salt', 'Black pepper'],
      },
      {
        text: 'Serve immediately as a dip or spoon onto hot pasta or roasted vegetables.',
        referencedIngredientNames: ['Ricotta cheese'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'mascarpone-savory-pepper-whip-base',
    title: '3-Min Savory Pepper & Olive Oil Mascarpone',
    lane: 'pivot',
    summary: 'Swirl leftover mascarpone with olive oil, salt, and cracked pepper for an instant pasta or cracker topper.',
    activeMinutes: 3,
    totalMinutes: 3,
    servings: 3,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Ultra-creamy cacio-e-pepe style dip or pasta stir-in.',
    roiSummary: 'Uses 1/3 cup mascarpone + base oil, salt & pepper only',
    whyItWorks: 'Mascarpone + black pepper gives instant cacio e pepe richness with zero cooking.',
    ingredients: [
      hero('mascarpone', 0.33, 'cup'),
      basic('cooking_oil', 1, 'tsp', 'Olive oil'),
      basic('salt', 0.125, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Stir Mascarpone with Salt and generous Black pepper until fluffy.',
        referencedIngredientNames: ['Mascarpone', 'Salt', 'Black pepper'],
      },
      {
        text: 'Drizzle with Olive oil and serve with warm bread, crackers, or cooked vegetables.',
        referencedIngredientNames: ['Olive oil'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'greek-yogurt-labneh-olive-oil-base',
    title: '3-Min Olive Oil & Pepper Mezze Yogurt Dip',
    lane: 'pivot',
    summary: 'Swoosh thick Greek yogurt onto a plate with olive oil, salt, and black pepper for instant pita or veg dipping.',
    activeMinutes: 3,
    totalMinutes: 3,
    servings: 3,
    compatibleAmounts: ['splash', 'half'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Cool, mild, protein-rich dip for sliced cucumbers or crackers.',
    roiSummary: 'Uses 1/2 cup Greek yogurt + olive oil & salt only',
    whyItWorks: 'Thick strained yogurt mimics whipped labneh when dressed generously with olive oil and salt.',
    ingredients: [
      hero('greek_yogurt', 0.5, 'cup'),
      basic('cooking_oil', 1.5, 'tbsp', 'Olive oil'),
      basic('salt', 0.25, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Spoon Greek yogurt onto a small plate and swirl the back of a spoon to create shallow ridges.',
        referencedIngredientNames: ['Greek yogurt'],
      },
      {
        text: 'Drizzle Olive oil into the swirls and finish with Salt and Black pepper.',
        referencedIngredientNames: ['Olive oil', 'Salt', 'Black pepper'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'fresh-tarragon-chilled-herb-oil-base',
    title: 'Chilled Bright Tarragon Oil (Fridge/Freezer Safe)',
    lane: 'preserve',
    summary: 'Blanch wilting tarragon leaves and blend with olive oil into emerald finishing oil stored safely cold.',
    activeMinutes: 7,
    totalMinutes: 12,
    servings: 8,
    compatibleAmounts: ['half', 'full'],
    effort: 'stovetop',
    kidFriendly: true,
    roiSummary: 'Rescues an entire bunch of tarragon with base oil & water only',
    whyItWorks: 'Brief blanching locks vivid green flavor before cold storage prevents browning.',
    shelfLifeExtension: 'Refrigerates strictly up to 5 days or freezes up to 3 months in ice-cube tray',
    safetyWarning: 'CRITICAL FOOD SAFETY: Never keep fresh herb-in-oil mixtures at room temperature (botulism risk). Refrigerate <= 5 days or freeze.',
    ingredients: [
      hero('fresh_tarragon', 0.5, 'cup', 'Fresh tarragon leaves'),
      basic('cooking_oil', 0.33, 'cup', 'Olive or neutral oil'),
      basic('water', 3, 'cup', 'Boiling water + ice bath'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Dunk Fresh tarragon leaves in Boiling water + ice bath for 10 seconds, chill immediately in ice water, and squeeze dry.',
        referencedIngredientNames: ['Fresh tarragon leaves', 'Boiling water + ice bath'],
      },
      {
        text: 'Blend squeezed tarragon with Olive or neutral oil and Salt until smooth; refrigerate <= 5 days or freeze in cubes up to 3 months.',
        referencedIngredientNames: ['Olive or neutral oil', 'Salt'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'cilantro-chilled-herb-oil-base',
    title: 'Chilled Vivid Cilantro Oil (Fridge/Freezer Safe)',
    lane: 'preserve',
    summary: 'Blanch wilting cilantro leaves and stems, then blend with olive oil for safe chilled/frozen drizzle.',
    activeMinutes: 7,
    totalMinutes: 12,
    servings: 10,
    compatibleAmounts: ['half', 'full'],
    effort: 'stovetop',
    kidFriendly: true,
    roiSummary: 'Saves a whole bunch of wilting cilantro with base staples only',
    whyItWorks: 'Uses tender stems and leaves alike while locking bright color through quick blanching.',
    shelfLifeExtension: 'Refrigerates strictly up to 5 days or freezes up to 3 months in ice-cube tray',
    safetyWarning: 'CRITICAL FOOD SAFETY: Never store fresh herb-in-oil mixtures at room temperature (botulism risk). Refrigerate <= 5 days or freeze.',
    ingredients: [
      hero('cilantro', 1, 'cup', 'Fresh cilantro (leaves & tender stems)'),
      basic('cooking_oil', 0.5, 'cup', 'Olive or neutral oil'),
      basic('water', 4, 'cup', 'Boiling water + ice bath'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Blanch Fresh cilantro (leaves & tender stems) in Boiling water + ice bath for 10 seconds, plunge into ice water, and squeeze dry.',
        referencedIngredientNames: ['Fresh cilantro (leaves & tender stems)', 'Boiling water + ice bath'],
      },
      {
        text: 'Blend with Olive or neutral oil and Salt until smooth green; refrigerate <= 5 days or freeze in cubes up to 3 months.',
        referencedIngredientNames: ['Olive or neutral oil', 'Salt'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'chickpeas-blistered-salt-pepper-base',
    title: '7-Min Blistered Salt & Pepper Chickpeas',
    lane: 'pivot',
    summary: 'Pan-toast leftover chickpeas in oil with salt and pepper until crisp and nutty for snacking or bowls.',
    activeMinutes: 7,
    totalMinutes: 7,
    servings: 2,
    compatibleAmounts: ['splash', 'half', 'full'],
    effort: 'one_pan',
    kidFriendly: true,
    kidAdaptationNote: 'Crunchy protein-packed "bean croutons" kids munch warm.',
    roiSummary: 'Uses leftover chickpeas + base oil, salt & pepper only',
    whyItWorks: 'High-heat contact crisps chickpea skins cleanly without turning on the oven.',
    ingredients: [
      hero('chickpeas', 1, 'cup', 'Canned chickpeas (patted dry)'),
      basic('cooking_oil', 1, 'tbsp'),
      basic('salt', 0.25, 'tsp'),
      basic('black_pepper', 0, 'to taste', undefined, true),
    ],
    steps: [
      {
        text: 'Heat Cooking oil in a wide skillet over medium-high heat and add Canned chickpeas (patted dry).',
        referencedIngredientNames: ['Cooking oil', 'Canned chickpeas (patted dry)'],
      },
      {
        text: 'Cook shaking pan 5–6 minutes until blistered and golden, then season off-heat with Salt and Black pepper.',
        referencedIngredientNames: ['Salt', 'Black pepper'],
      },
    ],
    swaps: [],
  }),
  buildIdea({
    id: 'ripe-bananas-1ingredient-nice-cream-base',
    title: '5-Min 1-Ingredient Whipped Banana Nice Cream',
    lane: 'pivot',
    summary: 'Blend frozen spotted banana coins with a tiny pinch of salt into creamy soft-serve ice cream.',
    activeMinutes: 5,
    totalMinutes: 65,
    servings: 2,
    compatibleAmounts: ['half', 'full'],
    effort: 'no_cook',
    kidFriendly: true,
    kidAdaptationNote: 'Pure fruit soft-serve with zero added sugar—kids go wild for it.',
    roiSummary: 'Uses 2 spotted bananas + base water & salt only',
    whyItWorks: 'Pectin and natural sugars in overripe bananas whip into genuine soft-serve texture when frozen.',
    ingredients: [
      hero('ripe_bananas', 2, 'medium', 'Overripe bananas (peeled, sliced & frozen)'),
      basic('water', 1, 'tbsp', 'Water (splash to blend)'),
      basic('salt', 0.125, 'tsp'),
    ],
    steps: [
      {
        text: 'Blend Overripe bananas (peeled, sliced & frozen) in a food processor or blender, scraping down sides until crumbly.',
        referencedIngredientNames: ['Overripe bananas (peeled, sliced & frozen)'],
      },
      {
        text: 'Add Water (splash to blend) and Salt and blend 30 seconds more until smooth soft-serve forms.',
        referencedIngredientNames: ['Water (splash to blend)', 'Salt'],
      },
    ],
    swaps: [],
  }),
];
