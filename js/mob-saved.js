/* Art's 11 saved Mob recipes, copied from mob.co.uk on 10 Dec 2026 (Mob's own
   structured recipe data). Same shape as RECIPES in js/data.js.
   Quantities are exactly as Mob lists them; null = Mob gives no amount. */
const MOB_SAVED = [
  {
    id: "ginger-turmeric-coconut-lentils", title: "Immune-Boosting Ginger, Turmeric & Coconut Lentils", cat: "veg", emoji: "🍲",
    source: "Mob", sourceUrl: "https://www.mob.co.uk/recipes/immune-boosting-ginger-turmeric-coconut-lentils",
    servings: 4, time: "55 min", tags: ["vegan", "one pot", "comfort"],
    ingredients: [
      [1, "kg", "butternut squash", "veg", "peeled, 2cm pieces"],
      [2, "", "carrot", "veg", "2cm pieces"],
      [1, "", "white onion", "veg", "diced"],
      [4, "clove", "garlic", "veg", "diced"],
      [15, "g", "ginger", "veg", "grated"],
      [2, "tsp", "ground turmeric", "spice"],
      [1, "tsp", "ground cumin", "spice"],
      [1, "l", "vegetable stock", "pantry"],
      [400, "ml", "coconut milk", "intl"],
      [200, "g", "red lentils", "pantry", "dried"],
      [4, "tbsp", "nutritional yeast", "pantry"],
      [1, "", "lemon", "veg", "juiced"],
      [25, "g", "kale", "veg", "shredded"],
      [null, "", "olive oil", "pantry"],
      [null, "", "sourdough", "bakery", "to serve, 2 slices each toasted"]
    ],
    method: [
      "Peel the butternut squash. Chop butternut squash and carrot into bite-size 2cm pieces. Dice onion and garlic cloves, grate the ginger, and shred the kale.",
      "Heat a good glug of olive oil on a non-stick saucepan over a medium heat. Once hot, add the onion and fry until it begins to develop some colour. Add the garlic and ginger with a pinch of salt and let cook for another 2 mins until fragrant.",
      "Add the turmeric and cumin and let the spices toast for a minute but don’t let them burn. If the pan is too dry, add a ladleful of vegetable stock.",
      "Stir through the carrots, butternut squash, the remaining vegetable stock and coconut milk and leave to simmer for 25 mins until the carrots and the squash are tender.",
      "Add the split lentils and leave to simmer, stirring regularly, for another 10 mins or until the lentils are fully cooked. The lentils will absorb a lot of the liquid so if it gets too dry, add a couple more ladles of water or vegetable stock.",
      "Turn off the heat and mash about ⅓ of the carrot and squash chunks with a fork.",
      "Stir through the nutritional yeast, the juice of the lemon and the shredded kale. Continue stirring until the kale just starts to wilt. Season to taste with salt and pepper.",
      "Divide between bowls and serve with 2 slices of toasted sourdough each."
    ],
    notes: ""
  },
  {
    id: "spicy-gochujang-beef-pasta", title: "Spicy Gochujang Beef Pasta", cat: "pasta", emoji: "🍝",
    source: "Mob", sourceUrl: "https://www.mob.co.uk/recipes/spicy-gochujang-beef-pasta",
    servings: 4, time: "20 min", tags: ["quick", "beef"],
    ingredients: [
      [2, "", "shallot", "veg", "finely diced"],
      [10, "g", "ginger", "veg", "finely diced"],
      [3, "clove", "garlic", "veg", "crushed"],
      [1, "", "red chilli", "veg", "thinly sliced, to garnish"],
      [1, "", "spring onion", "veg", "thinly sliced, to garnish"],
      [500, "g", "beef mince", "meat", "5% fat"],
      [300, "g", "conchiglioni pasta", "pantry"],
      [1.5, "tbsp", "tomato paste", "pantry"],
      [2, "tbsp", "gochujang", "intl"],
      [1.5, "tbsp", "dark soy sauce", "intl"],
      [1.5, "tsp", "honey", "pantry"],
      [1, "tbsp", "sesame oil", "intl"],
      [1, "", "lime", "veg"],
      [1, "tsp", "sesame seeds", "intl"]
    ],
    method: [
      "Finely dice the shallots and ginger, and crush the garlic. Thinly slice the chilli and spring onions and set aside for garnish.",
      "Fill a large saucepan with salted water and bring it to the boil over a medium-high heat. Once boiling, drop in your pasta and cook following packet instructions until al dente.",
      "Meanwhile, heat a glug of oil in a separate large pan set over a high heat. When the oil starts to sizzle, add the beef mince and use a wooden spoon to spread into a thin layer. Leave the beef to cook for a few mins until nicely browned then flip it over and cook the other side for a couple of mins, using your spoon to break it up. Transfer the beef to a plate and set aside, leaving the juices in the pan.",
      "Return the pan with the juices to the hob and reduce the heat to medium. Add the shallots, garlic and ginger and cook for around 7 mins until softened.",
      "Return the beef to the pan with the softened aromatics then add the tomato purée, gochujang paste, soy sauce and honey. Add a couple of ladles of the pasta cooking water then mix to combine and bring to a simmer - don't skip step as it creates a lovely glossy sauce.",
      "Drain the cooked pasta and add to the sauce, along with the sesame oil and another ladle of pasta water if it needs loosening up. Stir to coat and continue to simmer for a minute or two until the pasta is cooked to your liking. Season to taste with salt and lime juice.",
      "To serve, divide the pasta between bowls and top with the sliced spring onions and chillies, and sesame seeds."
    ],
    notes: "Mob calls for tomato purée (NZ: tomato paste)."
  },
  {
    id: "saucy-sausage-sweet-potato-beans", title: "Saucy Sausage, Sweet Potato & Beans", cat: "pork", emoji: "🌭",
    source: "Mob", sourceUrl: "https://www.mob.co.uk/recipes/saucy-sausage-sweet-potato-beans",
    servings: 4, time: "25 min", tags: ["one pot", "comfort"],
    ingredients: [
      [2, "", "kumara", "veg", "peeled, 3cm cubes"],
      [8, "", "sausage", "meat"],
      [1, "", "onion", "veg", "finely sliced"],
      [2, "clove", "garlic", "veg", "finely sliced"],
      [2, "tbsp", "tomato paste", "pantry"],
      [1, "sprig", "rosemary", "veg"],
      [240, "g", "cannellini beans", "pantry"],
      [250, "ml", "water", "other"],
      [15, "g", "parsley", "veg", "finely minced"],
      [1, "", "lemon", "veg", "zest strips and juice"],
      [null, "", "olive oil", "pantry"],
      [null, "", "salt", "spice"]
    ],
    method: [
      "Peel and dice the sweet potato into roughly 3cm cubes.",
      "Place a large pan over a medium heat and add a drizzle of olive oil. Add the sausages and potatoes and cook for 5 mins until well coloured.",
      "Reduce the heat to low, finely slice the onions and garlic and add along with the tomato puree and rosemary. Cook for another few mins until the onion softens.",
      "Pour in the beans and the water. Pop a lid on the pan and cook for about 10 mins until the potatoes have softened.",
      "Peel a few strips of the lemon zest using a vegetable peeler. Finely mince the lemon zest and the parsley and mix together to make a gremolata.",
      "Plate up with sausages and beans and sprinkle over the gremolata and a drizzle of olive oil. Finish with a squeeze of the lemon juice."
    ],
    notes: "Mob says sweet potato (NZ: kumara)."
  },
  {
    id: "crispy-sweet-chilli-mince-bowl", title: "Crispy Sweet Chilli Mince Bowl", cat: "beef", emoji: "🍚",
    source: "Mob", sourceUrl: "https://www.mob.co.uk/recipes/sweet-chilli-mince-bowl",
    servings: 4, time: "30 min", tags: ["fakeaway", "quick"],
    ingredients: [
      [500, "g", "beef mince", "meat"],
      [4, "tbsp", "sweet chilli sauce", "sauce"],
      [4, "clove", "garlic", "veg", "finely chopped"],
      [4, "", "spring onion", "veg", "finely sliced, whites and greens separated"],
      [1, "head", "broccoli", "veg", "small florets"],
      [200, "g", "long grain rice", "pantry"],
      [50, "g", "peanuts", "pantry", "roughly crushed, to serve"],
      [1, "", "avocado", "veg", "sliced, to serve (optional)"],
      [1, "", "lime", "veg", "zest, then wedges"],
      [1, "", "red capsicum", "veg", "thin strips"],
      [2, "tbsp", "soy sauce", "intl"],
      [2, "tbsp", "olive oil", "pantry"],
      [null, "", "salt", "spice"],
      [null, "", "pepper", "spice", "to serve"]
    ],
    method: [
      "Add the olive oil to a large frying pan set over a medium-high heat. Once hot, add the beef mince and smoosh it down with the back of a wooden spoon so it spreads into an even layer. Leave it to crisp up before breaking it apart. You may need to do this in two batches to get proper caramelisation. Cook until golden and crispy, then lift out with a slotted spoon and set aside.",
      "Meanwhile, finely slice the spring onions, separating the whites from the greens. Finely chop the garlic. Slice the pepper into thin strips. Cut the broccoli into small florets.",
      "Rinse the rice, then add it to a saucepan with salted water. Bring to the boil, cover with a lid and simmer for 6 mins. Add the broccoli on top, pop the lid back on and remove from the heat. Leave to steam for 10 mins until the rice is fluffy and the broccoli is tender. Finely zest the lime and stir it through the rice and broccoli.",
      "Return the frying pan to a medium heat. Add the garlic and the spring onion whites and cook for another 2 mins until fragrant. Then add the peppers and cook for another 5 mins until softened. Tip the beef back into the pan along with the sweet chilli sauce and soy sauce. Stir well to coat everything and cook for a couple of minutes until sticky and glossy. Season with black pepper.",
      "Roughly crush the peanuts. Slice the avocado, if using, and cut the lime into wedges.",
      "Divide the broccoli rice between bowls and top with the crispy sweet chilli beef. Finish with the crushed peanuts, spring onion greens and avocado. Serve with lime wedges for squeezing."
    ],
    notes: "Mob says red bell pepper (NZ: red capsicum)."
  },
  {
    id: "harissa-tuna-rice-bowl", title: "Harissa Tuna Rice Bowl", cat: "seafood", emoji: "🐟",
    source: "Mob", sourceUrl: "https://www.mob.co.uk/recipes/harissa-tuna-rice-bowl",
    servings: 2, time: "15 min", tags: ["quick", "lunch", "storecupboard"],
    ingredients: [
      [25, "g", "parsley", "veg", "finely chopped"],
      [100, "g", "cucumber", "veg", "smacked, 2-3cm chunks"],
      [3, "", "vine tomato", "veg", "2-3cm chunks"],
      [80, "g", "kalamata olives", "deli", "pitted"],
      [1, "", "lemon", "veg", "half for salad, half for sauce"],
      [2, "tbsp", "harissa paste", "intl"],
      [2, "tbsp", "honey", "pantry"],
      [3, "tbsp", "extra virgin olive oil", "pantry"],
      [250, "g", "microwave basmati rice", "pantry", "1 x 250g pouch"],
      [250, "g", "tuna in olive oil", "pantry", "tinned"],
      [null, "", "salt", "spice"]
    ],
    method: [
      "Finely chop the parsley, then trim and smack the cucumber. Chop the cucumber and tomatoes into 2-3cm chunks and add to a bowl with the olives. Squeeze in the juice of your half lemon, season with salt, then toss together and set aside.",
      "Now for the sauce. Squeeze the juice of the remaining half lemon into a bowl, then stir in the harissa, honey and extra virgin olive oil and season with salt. The harissa is the main flavour provider here, so use your favourite one.",
      "Reheat the rice according to the packet instructions, then add it to a bowl with the parsley and a third of the tuna. Drizzle over half the sauce and toss together until evenly combined.",
      "Share the rice between bowls, top with the salad and the remaining tuna, then drizzle over the rest of the sauce and dig in."
    ],
    notes: "Mob lists the lemon as two halves; combined here as 1 lemon."
  },
  {
    id: "super-berry-chia-pot", title: "Super Berry Chia Pot", cat: "breakfast", emoji: "🫐",
    source: "Mob", sourceUrl: "https://www.mob.co.uk/recipes/super-berry-chia-pudding",
    servings: 7, time: "15 min", tags: ["breakfast", "meal prep", "no cook"],
    ingredients: [
      [70, "g", "peanut butter", "pantry"],
      [80, "g", "pitted dates", "pantry"],
      [50, "g", "hemp seeds", "pantry"],
      [2, "tbsp", "ground flaxseed", "pantry"],
      [400, "ml", "water", "other"],
      [250, "g", "frozen mixed berries", "frozen"],
      [140, "g", "chia seeds", "pantry"],
      [450, "g", "vanilla greek yoghurt", "dairy", "to top"],
      [100, "g", "mixed nuts", "pantry", "crushed, for cinnamon nuts"],
      [0.25, "tsp", "ground cinnamon", "spice"],
      [2, "tbsp", "honey", "pantry"],
      [null, "", "salt", "spice"]
    ],
    method: [
      "Add all the ingredients for the smoothie into a blender and blend until smooth. Stir the chia through and pour into boxes/jars, cover and place in the fridge until the chia swells up and the mixture thickens.",
      "Crush or roughly chop the nuts. Place into a dry frying pan over medium heat and cook, stirring, until the nuts have toasted, 5-6 mins. Then, remove from the heat and stir the cinnamon and honey through until evenly coated. Season with a touch of salt, add to a plate and let cool fully. Transfer to an airtight container, and leave at room temperature.",
      "Once you’re ready to serve, top the chia pudding with vanilla Greek yoghurt and some cinnamon nuts."
    ],
    notes: "The method blends the \"smoothie ingredients\": my reading is the peanut butter, dates, hemp seeds, flaxseed, water and berries."
  },
  {
    id: "date-bark", title: "Date Bark", cat: "baking", emoji: "🍫",
    source: "Mob", sourceUrl: "https://www.mob.co.uk/recipes/date-bark",
    servings: 6, time: "20 min", tags: ["snack", "sweet", "no cook"],
    ingredients: [
      [12, "", "pitted dates", "pantry"],
      [30, "g", "smooth peanut butter", "pantry"],
      [30, "g", "peanuts", "pantry", "chopped"],
      [100, "g", "dark chocolate", "pantry"],
      [10, "g", "coconut oil", "pantry"]
    ],
    method: [
      "Line a small baking sheet with parchment paper. Split dates open and press each one, sticky side down onto the sheet making sure they overlap and stick together. Cover the top with more parchment paper and press firmly until you have a homogenous rectangle of dates. Flip them over so they are sticky side up and remove the top layer of parchment.",
      "Drizzle peanut butter over the top and spread evenly. You can pop the peanut butter in the microwave for 20 seconds to loosen, if needed.",
      "Chop up the peanuts and sprinkle them over the top of the peanut butter.",
      "Melt the chocolate in the microwave with the coconut oil in 30-second bursts, stirring between each go until smooth and spread over the top.",
      "Pop in the freezer for 15-20 minutes and portion. Finish with a sprinkling of flakey salt if you fancy.",
      "Store in the fridge or freezer."
    ],
    notes: ""
  },
  {
    id: "crispy-pork-fennel-marry-me-pasta", title: "Crispy Pork & Fennel \"Marry Me\" Pasta", cat: "pasta", emoji: "🍝",
    source: "Mob", sourceUrl: "https://www.mob.co.uk/recipes/pork-fennel-marry-me-pasta",
    servings: 2, time: "30 min", tags: ["date night", "pork"],
    ingredients: [
      [250, "g", "pork mince", "meat"],
      [2, "tsp", "fennel seeds", "spice", "lightly crushed"],
      [1, "tsp", "chilli flakes", "spice"],
      [1, "tsp", "dried oregano", "spice"],
      [1, "", "lemon", "veg", "zested"],
      [2, "tbsp", "olive oil", "pantry", "1 for the pork, 1 for the sauce"],
      [160, "g", "fusilli", "pantry"],
      [80, "g", "spinach", "veg"],
      [2, "", "shallot", "veg", "finely diced"],
      [2, "clove", "garlic", "veg", "grated"],
      [3, "tbsp", "tomato paste", "pantry"],
      [25, "ml", "vodka", "drinks"],
      [3, "tbsp", "crème fraîche", "dairy"],
      [40, "g", "parmesan", "dairy", "grated, plus extra to serve"],
      [5, "g", "chives", "veg", "sliced"],
      [null, "", "salt", "spice"],
      [null, "", "pepper", "spice"]
    ],
    method: [
      "Zest the lemon and lightly crush your fennel seeds with the back of a knife or with a pestle and mortar. Slice the chives for your garnish and set aside. Then finely dice your shallots, grate the garlic and parmesan for the pasta sauce ready to throw in later.",
      "Heat the olive oil in a wide frying pan over a medium-high heat. Add the pork mince and fry for around 10 mins, until deeply browned and crispy at the edges, breaking it up as it cooks. Stir through the crushed fennel seeds, chilli flakes, oregano, lemon zest and a generous pinch of salt and pepper. Cook for another minute until fragrant, then scrape out from the pan and set aside.",
      "Meanwhile, bring a large pan of salted water to the boil and cook the fusilli until al dente. Reserve a good mugful of pasta water before draining.",
      "Returning to the frying pan you used for the mince, add the olive oil to start the sauce. Chuck in the shallots with a pinch of salt and cook for 3-4 mins, until soft and translucent, then add the garlic and cook gently for another 30 seconds. Stir in the tomato purée and cook it out until it darkens and turns glossy. Deglaze with the vodka and let it bubble for a minute.",
      "Lower the heat and stir through the crème fraîche with a decent splash of reserved pasta water (about 4 tbsp) to create a silky sauce. Remove from the heat and mix in the parmesan until melted and smooth. Taste it, and see whether you'd like to add any lemon juice. Add the pasta and spinach, tossing until the spinach wilts and the sauce coats every piece. Loosen with extra pasta water if needed.",
      "Spoon into bowls and top generously with the crispy fennel pork. Finish with chopped chives, extra parmesan and plenty of black pepper."
    ],
    notes: "Mob lists olive oil twice (1 tbsp pork, 1 tbsp sauce); combined here."
  },
  {
    id: "turmeric-braised-chicken", title: "Turmeric Braised Chicken", cat: "chicken", emoji: "🍗",
    source: "Mob", sourceUrl: "https://www.mob.co.uk/recipes/batch-turmeric-braised-chicken-chickpeas",
    servings: 6, time: "55 min", tags: ["batch cook", "gluten free"],
    ingredients: [
      [1.5, "kg", "chicken thigh", "meat", "skin on"],
      [1.5, "tsp", "ground turmeric", "spice"],
      [2, "", "onion", "veg", "finely sliced"],
      [4, "clove", "garlic", "veg", "grated"],
      [1.5, "tsp", "ground cumin", "spice"],
      [1, "tsp", "paprika", "spice"],
      [1, "", "preserved lemon", "intl", "finely chopped"],
      [450, "ml", "chicken stock", "pantry"],
      [1, "", "cinnamon stick", "spice"],
      [25, "g", "coriander", "veg", "chopped"],
      [100, "g", "green olives", "deli"],
      [null, "", "olive oil", "pantry", "to serve"],
      [null, "", "salt", "spice"]
    ],
    method: [
      "Heat the oven to 190°C. Rub the chicken in ½ tsp turmeric and salt, then brown it in a hot frying pan for 6 mins on each side, until the fat has rendered out and it has browned a bit. Remove the chicken from the pan.",
      "Finely slice the onions, then get these into the same pan over a medium heat. Cook for about 20 mins until softened.",
      "Grate in the garlic and add the remaining turmeric, cumin and paprika. Cook these out for a minute.",
      "Finely chop the preserved lemon and add to the pan, along with the chicken stock, cinnamon stick and chicken. Bring it up to a simmer. Pop in the oven and bake for 30 mins.",
      "Finely chop most of the coriander leaves and add some to the pan, along with the olives. Adjust the seasoning."
    ],
    notes: "Mob's page URL mentions chickpeas but its ingredient list has none."
  },
  {
    id: "spiced-arayes-cucumber-salad", title: "Spiced Arayes & Cucumber Salad", cat: "beef", emoji: "🥙",
    source: "Mob", sourceUrl: "https://www.mob.co.uk/recipes/spiced-arayes-cucumber-salad",
    servings: 4, time: "35 min", tags: ["fakeaway", "summer"],
    ingredients: [
      [500, "g", "beef mince", "meat"],
      [3, "tbsp", "panko breadcrumbs", "pantry"],
      [1, "", "red onion", "veg", "coarsely grated"],
      [3, "tbsp", "harissa paste", "intl"],
      [2, "tbsp", "pomegranate molasses", "intl"],
      [1, "tbsp", "tomato paste", "pantry"],
      [2, "tsp", "salt", "spice", "plus extra to season"],
      [4, "", "pita bread", "bakery", "halved"],
      [null, "", "olive oil", "pantry"],
      [1, "", "cucumber", "veg", "finely sliced"],
      [200, "g", "white cabbage", "veg", "finely sliced"],
      [10, "g", "dill", "veg", "finely chopped"],
      [80, "g", "sour cream", "dairy"],
      [1, "tbsp", "dijon mustard", "sauce"],
      [1, "", "lemon", "veg"],
      [null, "", "pepper", "spice"]
    ],
    method: [
      "Heat the oven to 200°C fan.",
      "Add the beef mince to a mixing bowl with the panko breadcrumbs, harissa, pomegranate molasses, tomato paste and salt. Coarsely grate in the red onion. Use your hands to mix everything together until evenly combined.",
      "Halve the pittas, then stuff each half with a portion of the meat mixture, pressing it in evenly. Brush both sides with olive oil.",
      "Arrange the pittas meat-side down on an oiled wire rack set over a baking tray. Slide into the oven and cook for 10–15 mins or until the meat is cooked through and the pittas are crisp and golden.",
      "Meanwhile, use a mandolin or sharp knife to finely slice the cucumber and cabbage. Tip into a sieve, season with salt and toss well. Leave to sit for 10 mins to soften.",
      "Finely chop the dill, stalks and all. In a bowl, mix together the soured cream, mustard, the zest of ¼ of the lemon, and as much juice as you like. Season with salt and black pepper, then stir through the drained cabbage and cucumber. Add more lemon juice to taste.",
      "Once the arayes are cooked, plate them up with the slaw and any extra lemon wedges for squeezing."
    ],
    notes: ""
  },
  {
    id: "mini-sticky-toffee-cakes", title: "Mini Sticky Toffee Cakes", cat: "baking", emoji: "🧁",
    source: "Mob", sourceUrl: "https://www.mob.co.uk/recipes/mini-sticky-toffee-cakes",
    servings: 15, time: "50 min", tags: ["baking", "dessert"],
    ingredients: [
      [225, "g", "pitted dates", "pantry"],
      [175, "ml", "boiling water", "other"],
      [0.5, "tsp", "ground cardamom", "spice"],
      [0.25, "tsp", "ground nutmeg", "spice"],
      [1, "tsp", "ground cinnamon", "spice"],
      [85, "g", "unsalted butter", "dairy", "plus extra to grease"],
      [140, "g", "dark brown sugar", "pantry"],
      [2, "", "egg", "dairy"],
      [175, "g", "self raising flour", "pantry"],
      [1, "tsp", "baking soda", "pantry"],
      [100, "ml", "milk", "dairy", "whole"],
      [600, "g", "caster sugar", "pantry", "for the caramel"],
      [500, "ml", "cream", "dairy", "double cream in the UK; for the caramel"],
      [30, "g", "sea salt", "spice", "for the caramel, to taste"],
      [null, "", "vanilla ice cream", "frozen", "to serve"]
    ],
    method: [
      "Grease a cupcake tin with butter and set aside. Heat the oven to fan 160°C.",
      "Soak the dates in the boiling water with the spices. Leave to steep for a minimum of 30 mins or up to overnight. Once cooled, blitz into a paste.",
      "Add the butter and sugar to a bowl and whisk together for 5-7 mins until fluffy and pale.",
      "Add the eggs, one at a time, beating together until thoroughly combined.",
      "In another bowl, whisk the flour and bicarbonate of soda until combined. Add to the butter mixture until a paste forms, then fold in the date mixture.",
      "Slowly add the milk to the date batter until a loose cake batter forms – it will split, but don't worry.",
      "Pour the batter evenly into the cupcake tin – around 60g of batter per cupcake. Bake for 15-20 mins until a toothpick inserted comes out clean. Remove from the oven and allow to fully cool in the tins.",
      "Meanwhile, make the salted caramel sauce: Add about ⅕ of the sugar to a large pan and set it over a medium heat. Gently ‘swipe’ the sugar from side to side to ensure it’s heating evenly. Turn the heat down if you think it's looking too dark – you want a lovely light caramel colour. Once this first layer looks like it’s starting to melt, add another layer (about ⅕ of the sugar again), and so on until all the sugar has dissolved and caramelised. This will take a while but is worth it!",
      "Gently warm the cream in another pan, then slowly add it to your caramelised sugar, stirring to incorporate it gradually. Leave it to cool slightly then add the sea salt to taste.",
      "Transfer the cooled cakes from their tins to a plate or wire rack then drizzle the salted caramel. Finish with an extra sprinkling of sea salt and serve with vanilla ice cream, if you like."
    ],
    notes: "Bicarbonate of soda = baking soda. Double cream: use NZ cream."
  }
];
