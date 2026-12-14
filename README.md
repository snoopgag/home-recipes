# Norwood Recipes: dinner planner & shopping list

The Norwood dinner library, rebuilt in the same look and layout as the Home Garden planner.
Pick dinners for each night, scale them to how many you're feeding, and get one shopping list
sorted by supermarket aisle, ready to approve for the New World cart.

## How to open it

Double-click **`index.html`** in this folder. It opens in your web browser (Edge or Chrome work best).
There is nothing to install and it works offline. Bookmark it or pin the tab.

Your recipes, plan and shopping list are saved automatically in that browser.
To move them to another computer, use **How it works → Save my recipes & plan (file)** and **Load a saved file**.

## What's inside

| Tab | What it does |
|---|---|
| 🍽️ Tonight | Tonight's dinner and its first steps, today's five meals, a two-week calendar of meals, the shopping list status, what's in season in NZ this month (and which recipes use it), and recipes you haven't had lately. |
| 🧮 Menu planner | A week at a time: one card per day with breakfast, mid-morning, lunch, mid-afternoon and dinner (the in-between spots are for baking, bread or snacks; turn off any meal you don't plan). Choose or swap a recipe, set how many it feeds, tick it off. Drag any meal onto another day or meal time; a taken spot swaps. "Fill empty meals" picks varied breakfasts, lunches and dinners. |
| 📅 Meal calendar | Month calendar of every meal. Click a day to plan, swap or remove its meals. Drag a meal to another day to move it (it keeps its meal time; drop on a taken spot to swap). Recipe rotation timeline below. Export to Google, Outlook or Apple calendars (.ics) or print. |
| 🛒 Shopping list | Everything the planned meals need for the dates you pick, added up and grouped by aisle. Tick what you have, mark pantry staples "Always have", add extras, then **Approve list**. Copy, download or print it. |
| 📖 Recipe box | All recipes, filtered by kind, tag or ingredient. Open one to scale it, read the method, or put it on a night. **＋ Add a recipe** to file your own. |
| 💡 Ideas for later | 132 more Mob recipes (titles and links only) to browse later, with search, diet and chef filters and stars. They don't go on the menu or shopping list. Ask Claude to file one into your recipes. |
| ℹ️ How it works | The scaling and merging maths, the New World cart steps, and backup and restore. |

## The New World cart

1. Plan the week, then approve the shopping list.
2. Ask Claude in the Norwood Recipes project chat to fill the cart, and paste the approved list (the page has a copy button).
3. You sign in to New World yourself. Claude only adds items to the cart, never checks out or pays.

## Recipes

The box has your 11 saved Mob recipes plus 8 everyday example recipes Claude wrote (hide those under How it works).
Add your own on the page, or send Claude a screenshot, cookbook photo or Mob link and it will be added to `js/data.js`.

## Files

* `index.html`: the page
* `css/style.css`: the look (dark red background, red header and buttons, light-blue panels, forest-green text)
* `js/data.js`: the recipe box, kinds of dinner and supermarket aisles. Edit this to add recipes permanently.
* `js/mob-saved.js`: your saved Mob recipes (added to the recipe box)
* `js/mob-ideas.js`: Mob recipes for Ideas for later
* `js/notes.js`: month-by-month NZ seasonal produce and kitchen notes
* `js/engine.js`: dates, scaling, unit merging and the shopping list
* `js/app.js`: the screens
* `js/calendar.js`: the interactive dinner calendar

---

© 2026 Art. All rights reserved. This code is not licensed for reuse, copying or redistribution.
