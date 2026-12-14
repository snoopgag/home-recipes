/* =====================================================================
   Norwood Recipes — the recipe box
   ---------------------------------------------------------------------
   Every recipe lives in RECIPES below. Recipes you add on the page
   (Recipe box → "＋ Add a recipe") are saved in this browser and shown
   alongside these. To make one permanent, or to have Claude file a
   recipe from a screenshot, cookbook photo or Mob link, add it here.

   Field guide
     id          short kebab-case name, unique
     title       recipe name
     cat         one of the CATEGORIES keys (sets the colour)
     emoji       one emoji for cards and the calendar
     source      where it came from ("Mob", a cookbook, a website)
     sourceUrl   https link to the original (optional)
     servings    how many the recipe as written feeds
     time        rough time, e.g. "35 min"
     tags        free words for filtering ("quick", "freezer", "kids")
     ingredients [qty, unit, item, aisle, note]
                   qty   number, or null when the recipe doesn't say
                   unit  g kg ml l tsp tbsp cup, or a count word
                         ("clove", "can", "") — kept as written
                   item  plain shopping name, lower case, the SAME
                         name in every recipe so the list merges
                         ("brown onion", "garlic", "olive oil")
                   aisle a key of AISLES (veg, meat, deli, dairy, ...)
                   note  prep ("finely diced") — optional
     method      the steps, in order
     notes       anything else worth knowing
     meals       optional: which meal times it suits, any of "breakfast",
                 "morning", "lunch", "afternoon", "dinner". Left out, it's
                 worked out: kind "breakfast" -> breakfast; kind "baking" or
                 tags baking/bread/snack/dessert -> mid-morning & mid-afternoon;
                 everything else -> dinner and lunch
     image       optional photo: an https link, or a file you put in the
                 images/ folder, e.g. "images/nanas-pie.jpg". Mob recipes get
                 Mob's photo automatically (js/mob-images.js)
     starter     true on the example recipes Claude wrote to get the
                 box going (they can be hidden under How it works)
   ===================================================================== */

const CATEGORIES = {
  // strong colour for borders and accents, light tint for chip backgrounds (on light-blue panels)
  chicken:  { label: "Chicken",          color: "#c0392b", soft: "#f6d5d1" },
  beef:     { label: "Beef & lamb",      color: "#b5651d", soft: "#f5dfc8" },
  pork:     { label: "Pork",             color: "#a8457f", soft: "#f1d6e6" },
  seafood:  { label: "Fish & seafood",   color: "#2a6fb8", soft: "#d3e4f6" },
  veg:      { label: "Vegetarian",       color: "#2e7d32", soft: "#d5ead3" },
  pasta:    { label: "Pasta & noodles",  color: "#8a6d0b", soft: "#efe4bf" },
  breakfast:{ label: "Breakfast",        color: "#c77700", soft: "#fbe6c2" },
  baking:   { label: "Baking & bread",   color: "#7b4f2c", soft: "#ecdccd" },
  other:    { label: "Everything else",  color: "#13806f", soft: "#cdeae4" }
};

/* Shopping aisles, in the order you walk a New World store */
const AISLES = {
  veg:     "Fruit & vegetables",
  meat:    "Meat & seafood",
  deli:    "Deli & chilled",
  dairy:   "Dairy & eggs",
  bakery:  "Bakery",
  pantry:  "Pantry",
  spice:   "Herbs & spices",
  sauce:   "Sauces & condiments",
  intl:    "International",
  frozen:  "Frozen",
  drinks:  "Drinks",
  house:   "Household",
  other:   "Other"
};
const AISLE_EMOJI = { veg: "🥬", meat: "🥩", deli: "🧀", dairy: "🥛", bakery: "🍞", pantry: "🥫", spice: "🌿", sauce: "🫙", intl: "🌏", frozen: "🧊", drinks: "🧃", house: "🧽", other: "🛒" };

/* Things that are in the cupboard every week, ticked off the list by default */
const DEFAULT_ALWAYS = ["salt", "pepper", "olive oil"];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MONTHS_LONG = ["January","February","March","April","May","June","July","August","September","October","November","December"];

/* ---------------------------------------------------------------------
   Starter recipes. These are ordinary weeknight dinners Claude wrote so
   the planner has something in it. Swap them for your own: send Claude
   your recipes and they'll be filed here with the real quantities.
   --------------------------------------------------------------------- */
const RECIPES = [
  {
    id: "chicken-tray-bake", title: "Lemon & garlic chicken tray bake", cat: "chicken", emoji: "🍗",
    source: "Example recipe", servings: 4, time: "50 min", tags: ["one tray", "easy"], starter: true,
    ingredients: [
      [1, "kg", "chicken thigh", "meat", "bone-in, skin on"],
      [800, "g", "agria potato", "veg", "cut in wedges"],
      [2, "", "red onion", "veg", "cut in wedges"],
      [1, "", "lemon", "veg", "zest and juice"],
      [4, "clove", "garlic", "veg", "smashed"],
      [2, "tbsp", "olive oil", "pantry"],
      [2, "tsp", "dried oregano", "spice"],
      [1, "bag", "baby spinach", "veg", "to serve"],
      [null, "", "salt", "spice"],
      [null, "", "pepper", "spice"]
    ],
    method: [
      "Heat the oven to 220°C fan bake.",
      "Toss the potato, onion and garlic with the oil, oregano, lemon zest, salt and pepper in a big roasting tray.",
      "Sit the chicken on top, skin up. Season the skin well.",
      "Roast 40–45 minutes until the skin is crisp and the potatoes are golden.",
      "Squeeze over the lemon juice and toss the spinach through the hot tray just before serving."
    ],
    notes: "Drumsticks work too; add 10 minutes."
  },
  {
    id: "beef-mince-tacos", title: "Beef tacos with quick slaw", cat: "beef", emoji: "🌮",
    source: "Example recipe", servings: 4, time: "25 min", tags: ["quick", "kids"], starter: true,
    ingredients: [
      [500, "g", "beef mince", "meat"],
      [1, "", "brown onion", "veg", "finely diced"],
      [2, "clove", "garlic", "veg", "crushed"],
      [1, "packet", "taco seasoning", "intl"],
      [1, "can", "black beans", "pantry", "drained"],
      [12, "", "soft tortilla", "bakery"],
      [0.25, "", "red cabbage", "veg", "finely shredded"],
      [2, "", "carrot", "veg", "grated"],
      [1, "", "lime", "veg"],
      [150, "g", "grated cheese", "dairy"],
      [250, "g", "sour cream", "dairy"],
      [1, "tbsp", "olive oil", "pantry"]
    ],
    method: [
      "Fry the onion in the oil for 5 minutes, add the garlic and mince and brown well, breaking it up.",
      "Stir in the taco seasoning, beans and a splash of water. Simmer 5 minutes.",
      "Toss the cabbage and carrot with the lime juice and a pinch of salt.",
      "Warm the tortillas and let everyone build their own with mince, slaw, cheese and sour cream."
    ]
  },
  {
    id: "salmon-rice-bowls", title: "Teriyaki salmon rice bowls", cat: "seafood", emoji: "🍣",
    source: "Example recipe", servings: 4, time: "30 min", tags: ["quick"], starter: true,
    ingredients: [
      [600, "g", "salmon fillet", "meat", "skin off, cubed"],
      [2, "cup", "jasmine rice", "pantry"],
      [4, "tbsp", "soy sauce", "sauce"],
      [2, "tbsp", "honey", "pantry"],
      [1, "tbsp", "rice vinegar", "intl"],
      [1, "tbsp", "fresh ginger", "veg", "grated"],
      [2, "", "telegraph cucumber", "veg", "sliced"],
      [2, "", "avocado", "veg"],
      [1, "bunch", "spring onion", "veg"],
      [1, "tbsp", "sesame seeds", "intl"]
    ],
    method: [
      "Cook the rice.",
      "Mix the soy, honey, vinegar and ginger.",
      "Sear the salmon in a hot pan 2 minutes, pour in the sauce and bubble until sticky.",
      "Serve on rice with cucumber, avocado, spring onion and sesame seeds."
    ]
  },
  {
    id: "pumpkin-risotto", title: "Roast pumpkin & feta risotto", cat: "veg", emoji: "🎃",
    source: "Example recipe", servings: 4, time: "45 min", tags: ["vegetarian", "comfort"], starter: true,
    ingredients: [
      [800, "g", "pumpkin", "veg", "peeled, 2 cm cubes"],
      [1.5, "cup", "arborio rice", "pantry"],
      [1, "", "brown onion", "veg", "finely diced"],
      [2, "clove", "garlic", "veg", "crushed"],
      [1.25, "l", "vegetable stock", "pantry"],
      [50, "g", "parmesan", "deli", "grated"],
      [100, "g", "feta", "deli", "crumbled"],
      [30, "g", "butter", "dairy"],
      [1, "bag", "baby spinach", "veg"],
      [2, "tbsp", "olive oil", "pantry"]
    ],
    method: [
      "Roast the pumpkin with half the oil at 200°C for 25 minutes.",
      "Meanwhile soften the onion and garlic in the rest of the oil, stir in the rice for a minute.",
      "Add hot stock a ladle at a time, stirring, for about 20 minutes until creamy.",
      "Stir through the butter, parmesan, spinach and half the pumpkin, mashing it a little.",
      "Top with the rest of the pumpkin and the feta."
    ]
  },
  {
    id: "spag-bol", title: "Family spaghetti bolognese", cat: "pasta", emoji: "🍝",
    source: "Example recipe", servings: 6, time: "1 hr", tags: ["freezer", "kids"], starter: true,
    ingredients: [
      [750, "g", "beef mince", "meat"],
      [1, "", "brown onion", "veg", "finely diced"],
      [2, "", "carrot", "veg", "grated"],
      [2, "", "celery stalk", "veg", "finely diced"],
      [3, "clove", "garlic", "veg", "crushed"],
      [2, "can", "chopped tomatoes", "pantry"],
      [2, "tbsp", "tomato paste", "pantry"],
      [500, "g", "spaghetti", "pantry"],
      [50, "g", "parmesan", "deli", "to serve"],
      [2, "tbsp", "olive oil", "pantry"],
      [2, "tsp", "dried oregano", "spice"]
    ],
    method: [
      "Soften the onion, carrot and celery in the oil for 10 minutes.",
      "Add the garlic and mince, brown well.",
      "Stir in tomato paste, tomatoes, oregano and a can of water. Simmer gently 30–40 minutes.",
      "Cook the spaghetti, toss with the sauce and serve with parmesan."
    ],
    notes: "Freezes well. Makes enough for a second meal if you cook for four."
  },
  {
    id: "pork-stir-fry", title: "Pork & broccoli stir-fry", cat: "pork", emoji: "🥢",
    source: "Example recipe", servings: 4, time: "20 min", tags: ["quick"], starter: true,
    ingredients: [
      [500, "g", "pork stir-fry strips", "meat"],
      [1, "head", "broccoli", "veg", "small florets"],
      [1, "", "red capsicum", "veg", "sliced"],
      [2, "clove", "garlic", "veg", "crushed"],
      [1, "tbsp", "fresh ginger", "veg", "grated"],
      [3, "tbsp", "oyster sauce", "intl"],
      [2, "tbsp", "soy sauce", "sauce"],
      [1, "tsp", "cornflour", "pantry"],
      [2, "cup", "jasmine rice", "pantry"],
      [1, "tbsp", "vegetable oil", "pantry"]
    ],
    method: [
      "Cook the rice.",
      "Mix the oyster sauce, soy, cornflour and 3 tbsp water.",
      "Stir-fry the pork in the oil over high heat in two batches, set aside.",
      "Stir-fry broccoli and capsicum 3 minutes, add garlic and ginger, then the pork and sauce. Toss until glossy."
    ]
  },
  {
    id: "lamb-kofta", title: "Lamb kofta with tzatziki & flatbreads", cat: "beef", emoji: "🥙",
    source: "Example recipe", servings: 4, time: "35 min", tags: ["bbq", "summer"], starter: true,
    ingredients: [
      [500, "g", "lamb mince", "meat"],
      [1, "", "red onion", "veg", "half grated, half sliced"],
      [2, "clove", "garlic", "veg", "crushed"],
      [2, "tsp", "ground cumin", "spice"],
      [1, "bunch", "fresh mint", "veg"],
      [500, "g", "greek yoghurt", "dairy"],
      [1, "", "telegraph cucumber", "veg"],
      [3, "", "tomato", "veg"],
      [8, "", "flatbread", "bakery"],
      [1, "", "lemon", "veg"]
    ],
    method: [
      "Mix the lamb with the grated onion, garlic, cumin, half the chopped mint, salt and pepper. Shape into 12 sausages.",
      "Grate half the cucumber into the yoghurt with lemon juice and the rest of the mint for tzatziki.",
      "Grill or barbecue the kofta 8–10 minutes, turning.",
      "Serve in warm flatbreads with sliced tomato, cucumber, onion and tzatziki."
    ]
  },
  {
    id: "fish-pie", title: "Smoked fish & leek pie", cat: "seafood", emoji: "🥧",
    source: "Example recipe", servings: 4, time: "1 hr", tags: ["comfort", "winter"], starter: true,
    ingredients: [
      [400, "g", "smoked fish", "meat", "flaked"],
      [300, "g", "white fish fillet", "meat", "cubed"],
      [2, "", "leek", "veg", "sliced"],
      [1, "kg", "agria potato", "veg", "peeled"],
      [600, "ml", "milk", "dairy"],
      [60, "g", "butter", "dairy"],
      [3, "tbsp", "plain flour", "pantry"],
      [1, "cup", "frozen peas", "frozen"],
      [100, "g", "grated cheese", "dairy"]
    ],
    method: [
      "Boil and mash the potato with a knob of the butter and a splash of the milk.",
      "Soften the leeks in the rest of the butter, stir in the flour, then whisk in the milk until thick.",
      "Fold through both fish and the peas, pour into a baking dish.",
      "Top with mash and cheese, bake at 200°C for 25 minutes until golden."
    ]
  }
  ,
  {
    id: "porridge-stewed-apple", title: "Porridge with stewed apple & cinnamon", cat: "breakfast", emoji: "🥣",
    source: "Example recipe", servings: 4, time: "15 min", tags: ["breakfast", "winter"], starter: true,
    ingredients: [
      [2, "cup", "rolled oats", "pantry"],
      [2, "cup", "milk", "dairy"],
      [2, "", "apple", "veg", "peeled, diced"],
      [1, "tsp", "ground cinnamon", "spice"],
      [2, "tbsp", "brown sugar", "pantry"],
      [null, "", "greek yoghurt", "dairy", "to serve"]
    ],
    method: [
      "Simmer the apple with the cinnamon, sugar and 3 tbsp water for 8 minutes until soft.",
      "Meanwhile bring the oats, milk and 2 cups water to a simmer, stirring, for 5 minutes until creamy.",
      "Serve the porridge topped with the stewed apple and a spoon of yoghurt."
    ]
  },
  {
    id: "chicken-avo-wraps", title: "Chicken, avocado & salad wraps", cat: "chicken", emoji: "🌯",
    source: "Example recipe", servings: 4, time: "10 min", tags: ["lunch", "quick", "no cook"], meals: ["lunch"], starter: true,
    ingredients: [
      [1, "", "cooked chicken", "deli", "shredded"],
      [8, "", "soft tortilla", "bakery"],
      [2, "", "avocado", "veg"],
      [1, "", "lettuce", "veg", "shredded"],
      [2, "", "tomato", "veg", "sliced"],
      [3, "tbsp", "mayonnaise", "sauce"]
    ],
    method: [
      "Mash the avocado with a pinch of salt.",
      "Spread each wrap with avocado and a little mayonnaise.",
      "Fill with chicken, lettuce and tomato, roll up tightly and cut in half."
    ]
  },
  {
    id: "cheese-scones", title: "Cheese scones", cat: "baking", emoji: "🧀",
    source: "Example recipe", servings: 12, time: "30 min", tags: ["baking", "morning tea"], starter: true,
    ingredients: [
      [3, "cup", "plain flour", "pantry"],
      [6, "tsp", "baking powder", "pantry"],
      [75, "g", "butter", "dairy", "cold, cubed"],
      [200, "g", "grated cheese", "dairy"],
      [1.25, "cup", "milk", "dairy"]
    ],
    method: [
      "Heat the oven to 220°C and line a tray.",
      "Rub the butter into the flour and baking powder with a pinch of salt until it looks like breadcrumbs. Stir in most of the cheese.",
      "Mix in the milk quickly with a knife to a soft dough. Don't overwork it.",
      "Pat out 3 cm thick, cut into 12 squares, top with the rest of the cheese and bake 12–15 minutes."
    ]
  },
  {
    id: "no-knead-bread", title: "Easy no-knead bread", cat: "baking", emoji: "🍞",
    source: "Example recipe", servings: 10, time: "3 hr (mostly rising)", tags: ["bread", "baking"], starter: true,
    ingredients: [
      [500, "g", "high grade flour", "pantry"],
      [7, "g", "dried yeast", "pantry", "1 sachet"],
      [2, "tsp", "salt", "spice"],
      [400, "ml", "warm water", "other"]
    ],
    method: [
      "Mix the flour, yeast and salt in a big bowl, then stir in the warm water to a sticky dough.",
      "Cover and leave somewhere warm for 2 hours until doubled and bubbly.",
      "Heat the oven to 230°C with a lidded casserole dish inside.",
      "Tip the dough onto floured baking paper, fold into a ball and lower it into the hot dish. Bake 30 minutes lid on, then 10–15 minutes lid off until deep golden."
    ]
  }
];
