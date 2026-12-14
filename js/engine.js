/* =====================================================================
   Norwood Recipes — engine
   Pure functions: dates, saved state, recipes, scaling, the shopping
   list and calendar export. No DOM in here.
   ===================================================================== */

const DAY = 86400000;

/* ---------- dates (all dates are UTC midnight, so no DST surprises) -- */
const D = {
  make(y, m, d) { return new Date(Date.UTC(y, m - 1, d)); },
  today() { const n = new Date(); return D.make(n.getFullYear(), n.getMonth() + 1, n.getDate()); },
  add(date, days) { return new Date(date.getTime() + Math.round(days) * DAY); },
  diff(a, b) { return Math.round((a.getTime() - b.getTime()) / DAY); },
  month(date) { return date.getUTCMonth() + 1; },
  year(date) { return date.getUTCFullYear(); },
  iso(date) { return date.toISOString().slice(0, 10); },
  parse(iso) { const [y, m, d] = iso.split("-").map(Number); return D.make(y, m, d); },
  firstOfNextMonth(date) { return D.make(D.year(date) + (D.month(date) === 12 ? 1 : 0), D.month(date) === 12 ? 1 : D.month(date) + 1, 1); },
  fmt(date, opts) { return date.toLocaleDateString("en-NZ", Object.assign({ day: "numeric", month: "short", timeZone: "UTC" }, opts || {})); },
  fmtLong(date) { return D.fmt(date, { weekday: "short", day: "numeric", month: "short", year: "numeric" }); },
  weekday(date) { return date.toLocaleDateString("en-NZ", { weekday: "long", timeZone: "UTC" }); },
  weekStart(date) { const wd = (date.getUTCDay() + 6) % 7; return D.add(date, -wd); } // Monday
};

/* ------------------------------- state ------------------------------ */
const STORE_KEY = "norwoodrecipes.v1";

function defaultState() {
  const always = {}; DEFAULT_ALWAYS.forEach(i => always[i] = true);
  return {
    version: 1, people: 4,
    meals: {},              // "ISO date|slot" -> { id, servings, cooked }
    slotsOn: { breakfast: true, morning: true, lunch: true, afternoon: true, dinner: true },
    custom: [],             // recipes added on the page
    hideStarters: false,
    have: {},               // shopping item -> true (ticked off for this list)
    always,                 // shopping item -> true (always in the pantry)
    extras: [],             // [{ item, aisle }]
    range: "next7", from: null, to: null,
    approved: null,         // { at, from, to, items: [...] }
    starred: {}             // idea id -> true (Ideas for later)
  };
}
function loadState() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { s = null; }
  const def = defaultState();
  if (!s || typeof s !== "object") return def;
  // older saves kept only dinners, keyed by date
  if (s.dinners && !s.meals) { s.meals = {}; for (const [iso, d] of Object.entries(s.dinners)) s.meals[iso + "|dinner"] = d; }
  delete s.dinners;
  s = Object.assign(def, s);
  s.slotsOn = Object.assign(defaultState().slotsOn, s.slotsOn || {});
  return s;
}
function saveState(s) { try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) {} }

/* ------------------------------ recipes ----------------------------- */
// Art's saved Mob recipes (js/mob-saved.js) are real recipes in the box
if (typeof MOB_SAVED !== "undefined") RECIPES.push(...MOB_SAVED.filter(r => !RECIPES.some(x => x.id === r.id)));
const IDEAS = typeof MOB_IDEAS !== "undefined" ? MOB_IDEAS : [];
/* Photos: a recipe's own image (https link, or a file in the images/ folder), else Mob's photo if it has one */
const PHOTOS = typeof MOB_IMAGES !== "undefined" ? MOB_IMAGES : {};
function photoOf(r) {
  const own = r && r.image;
  if (typeof own === "string" && (/^https:\/\//.test(own) || /^images\/[\w.-]+$/.test(own))) return own;
  const m = r && PHOTOS[r.id];
  return typeof m === "string" && /^https:\/\//.test(m) ? m : "";
}
function normaliseRecipe(r) {
  const ing = (r.ingredients || []).map(i => Array.isArray(i)
    ? { qty: i[0], unit: i[1] || "", item: String(i[2] || ""), aisle: i[3] || "other", note: i[4] || "" }
    : { qty: i.qty ?? null, unit: i.unit || "", item: String(i.item || ""), aisle: aisleKey(i.aisle), note: i.note || "" });
  return Object.assign({ tags: [], method: [], servings: 4, cat: "other", emoji: "🍽️", source: "" }, r, {
    ingredients: ing, cat: CATEGORIES[r.cat] ? r.cat : "other"
  });
}
function aisleKey(a) {
  if (!a) return "other";
  if (AISLES[a]) return a;
  const k = Object.keys(AISLES).find(k => AISLES[k].toLowerCase() === String(a).toLowerCase());
  return k || "other";
}
function allRecipes(s) {
  return [...RECIPES.filter(r => !(s.hideStarters && r.starter)), ...(s.custom || []).map(r => Object.assign({ custom: true }, r))]
    .map(normaliseRecipe)
    .sort((a, b) => a.title.localeCompare(b.title));
}

/* ------------------------- quantities & units ----------------------- */
const UNITS = { g: ["g", 1], gram: ["g", 1], grams: ["g", 1], kg: ["g", 1000], ml: ["ml", 1], l: ["ml", 1000], litre: ["ml", 1000], litres: ["ml", 1000],
  tsp: ["tsp", 1], teaspoon: ["tsp", 1], teaspoons: ["tsp", 1], tbsp: ["tsp", 3], tablespoon: ["tsp", 3], tablespoons: ["tsp", 3], cup: ["cup", 1], cups: ["cup", 1] };

function norm(q, u) {
  const k = String(u || "").toLowerCase().trim().replace(/\.$/, "");
  const m = UNITS[k];
  return m ? [(Number(q) || 0) * m[1], m[0]] : [Number(q) || 0, k];
}
function fmtNum(n) {
  if (!isFinite(n) || n <= 0) return "";
  const r = Math.round(n * 100) / 100, w = Math.floor(r), f = Math.round((r - w) * 100) / 100;
  const fr = { 0.25: "¼", 0.5: "½", 0.75: "¾", 0.33: "⅓", 0.67: "⅔" }[f];
  if (fr && r < 20) return (w || "") + fr;
  return String(r >= 20 ? Math.round(r) : r);
}
function qtyStr(q, u) {
  if (!q) return "";
  if (u === "g" && q >= 1000) return fmtNum(q / 1000) + " kg";
  if (u === "ml" && q >= 1000) return fmtNum(q / 1000) + " L";
  if (u === "tsp" && q >= 3 && Math.abs(q / 3 - Math.round(q / 3 * 4) / 4) < .01) return fmtNum(q / 3) + " tbsp";
  const plain = !u || u === "count";
  return fmtNum(q) + (plain ? "" : " " + u + (q > 1 && /^(clove|can|bag|bunch|head|packet|jar|tin|stalk|cup)$/.test(u) ? "s" : ""));
}
function ingLine(i, factor) {
  const [q, u] = norm(i.qty, i.unit);
  return q ? qtyStr(q * factor, u) : (i.unit || "");
}
const itemKey = item => String(item || "").toLowerCase().trim().replace(/\s+/g, " ");

/* ------------------------ meals of the day ------------------------- */
const SLOTS = [
  { k: "breakfast", label: "Breakfast",     short: "Bkfst",  emoji: "🥣", time: "7:30" },
  { k: "morning",   label: "Mid-morning",   short: "AM",     emoji: "☕", time: "10:00", extra: true },
  { k: "lunch",     label: "Lunch",         short: "Lunch",  emoji: "🥪", time: "12:30" },
  { k: "afternoon", label: "Mid-afternoon", short: "PM",     emoji: "🫖", time: "15:00", extra: true },
  { k: "dinner",    label: "Dinner",        short: "Dinner", emoji: "🍽️", time: "18:00" }
];
const slotBy = Object.fromEntries(SLOTS.map((x, i) => [x.k, Object.assign({ i }, x)]));
const mkey = (iso, slot) => iso + "|" + slot;
const splitKey = k => { const [iso, slot] = k.split("|"); return { iso, slot: slot || "dinner" }; };

/* Which meal times a recipe suits. A recipe can say so itself with
   meals: ["breakfast", "lunch"]; otherwise it's worked out from its kind and tags. */
const EXTRA_TAGS = ["baking", "bread", "snack", "dessert", "sweet", "morning tea", "afternoon tea"];
function suits(r) {
  if (Array.isArray(r.meals) && r.meals.length) return r.meals;
  const tags = r.tags || [];
  if (r.cat === "breakfast" || tags.includes("breakfast")) return ["breakfast"];
  if (r.cat === "baking" || tags.some(t => EXTRA_TAGS.includes(t))) return ["morning", "afternoon"];
  if (tags.includes("lunch")) return ["lunch", "dinner"];
  return ["dinner", "lunch"];
}
const suitsSlot = (r, slot) => suits(r).includes(slot);
function bestSlot(r) { return suits(r)[0]; }

function mealsBetween(s, from, to, recipes, slot) {
  const byId = Object.fromEntries(recipes.map(r => [r.id, r]));
  return Object.entries(s.meals)
    .map(([k, d]) => { const { iso, slot: sl } = splitKey(k); return { key: k, iso, slot: sl, date: D.parse(iso), ...d, recipe: byId[d.id] }; })
    .filter(d => d.recipe && d.date >= from && d.date <= to && (!slot || d.slot === slot))
    .sort((a, b) => a.date - b.date || slotBy[a.slot].i - slotBy[b.slot].i);
}
const dinnersBetween = (s, from, to, recipes) => mealsBetween(s, from, to, recipes, "dinner");
function lastCooked(s, id) {
  const t = D.iso(D.today());
  return Object.entries(s.meals).filter(([k, d]) => d.id === id && splitKey(k).iso <= t).map(([k]) => splitKey(k).iso).sort().pop() || null;
}
function nextPlanned(s, id) {
  const t = D.iso(D.today());
  return Object.entries(s.meals).filter(([k, d]) => d.id === id && splitKey(k).iso >= t).map(([k]) => splitKey(k).iso).sort()[0] || null;
}

/* ---------------------------- shopping ------------------------------ */
function shopRange(s) {
  const t = D.today();
  switch (s.range) {
    case "thisweek": { const a = D.weekStart(t); return { from: t, to: D.add(a, 6), label: "rest of this week" }; }
    case "nextweek": { const a = D.add(D.weekStart(t), 7); return { from: a, to: D.add(a, 6), label: "next week (Mon–Sun)" }; }
    case "next14": return { from: t, to: D.add(t, 13), label: "the next 14 days" };
    case "custom": {
      const from = s.from ? D.parse(s.from) : t, to = s.to ? D.parse(s.to) : D.add(t, 6);
      return { from, to: to < from ? from : to, label: `${D.fmt(from)} to ${D.fmt(to)}` };
    }
    default: return { from: t, to: D.add(t, 6), label: "the next 7 days" };
  }
}

function buildList(s, recipes) {
  const { from, to } = shopRange(s);
  const meals = mealsBetween(s, from, to, recipes).filter(d => !d.cooked);
  const map = new Map();
  for (const m of meals) {
    const r = m.recipe, f = (m.servings || s.people) / (Number(r.servings) || 1);
    for (const i of r.ingredients) {
      if (/^(warm |cold |boiling |hot )?water$/.test(itemKey(i.item))) continue; // tap water isn't shopping
      const [q, u] = norm(i.qty, i.unit);
      const k = itemKey(i.item) + "|" + u;
      const e = map.get(k) || { key: k, hk: itemKey(i.item), item: i.item, unit: u, qty: 0, aisle: i.aisle, from: [] };
      e.qty += q * f;
      e.from.push({ title: r.title, emoji: r.emoji, date: m.date, slot: m.slot, amount: q ? qtyStr(q * f, u) : (i.unit || "some") });
      map.set(k, e);
    }
  }
  for (const x of s.extras || []) {
    const k = itemKey(x.item) + "|extra";
    map.set(k, { key: k, hk: itemKey(x.item), item: x.item, unit: "", qty: 0, aisle: aisleKey(x.aisle), from: [], extra: true });
  }
  // you can't buy 3½ onions: round counted things up to whole ones on the list
  // and weights/volumes rounded to a sensible pack-friendly figure (83 g -> 85 g)
  for (const e of map.values()) {
    if (!e.qty) continue;
    if (!["g", "ml", "tsp", "cup"].includes(e.unit)) e.qty = Math.ceil(e.qty - 0.05);
    else if (e.unit === "g" || e.unit === "ml") e.qty = Math.ceil(e.qty / (e.qty >= 100 ? 10 : 5)) * (e.qty >= 100 ? 10 : 5);
  }
  return [...map.values()].map(e => Object.assign(e, {
    have: e.hk in s.have ? !!s.have[e.hk] : !!s.always[e.hk],
    display: qtyStr(e.qty, e.unit)
  }));
}

function listText(items) {
  return Object.keys(AISLES).map(a => {
    const rows = items.filter(e => e.aisle === a && !e.have).sort((x, y) => x.item.localeCompare(y.item));
    return rows.length ? AISLES[a] + "\n" + rows.map(e => "- " + (e.display + " " + e.item).trim()).join("\n") : "";
  }).filter(Boolean).join("\n\n");
}

/* -------------------------- parse a recipe -------------------------- */
const UNIT_ALIAS = { gram: "g", grams: "g", litre: "l", litres: "l", teaspoon: "tsp", teaspoons: "tsp", tablespoon: "tbsp", tablespoons: "tbsp",
  cups: "cup", cloves: "clove", cans: "can", tin: "can", tins: "can", bunches: "bunch", bags: "bag", heads: "head", packets: "packet", jars: "jar", stalks: "stalk" };
/* Turns a pasted ingredient line like "500 g beef mince, browned" into an ingredient */
function parseIngredient(line) {
  let t = line.trim().replace(/^[-•*]\s*/, "");
  if (!t) return null;
  const fr = { "½": .5, "¼": .25, "¾": .75, "⅓": .33, "⅔": .67 };
  let qty = null, unit = "";
  const m = t.match(/^(\d+(?:[.,]\d+)?)?\s*([½¼¾⅓⅔])?(?:\s*(\d+)\/(\d+))?\s*/);
  if (m && (m[1] || m[2] || m[3])) {
    qty = (m[1] ? Number(m[1].replace(",", ".")) : 0) + (m[2] ? fr[m[2]] : 0) + (m[3] ? Number(m[3]) / Number(m[4]) : 0);
    t = t.slice(m[0].length);
  }
  const um = t.match(/^(kg|g|grams?|ml|l|litres?|tsp|teaspoons?|tbsp|tablespoons?|cups?|cloves?|cans?|tins?|bunch(?:es)?|bags?|heads?|packets?|jars?|stalks?)\b\.?\s*(of\s+)?/i);
  if (um) { const u = um[1].toLowerCase(); unit = UNIT_ALIAS[u] || u; t = t.slice(um[0].length); }
  let note = "";
  const c = t.indexOf(",");
  if (c > 0) { note = t.slice(c + 1).trim(); t = t.slice(0, c); }
  const item = t.trim().toLowerCase();
  return { qty, unit, item, aisle: guessAisle(item), note };
}
const AISLE_WORDS = [
  ["intl", /coconut milk|curry paste|miso|sesame|noodle|taco|tamari|fish sauce|mirin/],
  ["meat", /chicken|beef|lamb|pork|mince|bacon|sausage|salmon|fish|prawn|steak|ham|fillet|thigh|breast|drumstick/],
  ["dairy", /milk|butter|cream|yoghurt|yogurt|egg|cheese(?!.*parmesan)|sour cream/],
  ["deli", /parmesan|feta|halloumi|hummus|chorizo|salami|mozzarella/],
  ["bakery", /bread|tortilla|wrap|bun|roll|flatbread|naan|pita/],
  ["frozen", /frozen/],
  ["spice", /cumin|paprika|oregano|thyme|cinnamon|chilli flakes|turmeric|curry powder|garam|salt|pepper|spice|dried/],
  ["sauce", /sauce|ketchup|mayo|mustard|vinegar|dressing|chutney/],
  ["pantry", /rice|pasta|spaghetti|flour|sugar|oil|stock|can|tinned|lentil|bean|chickpea|honey|oats|tomato paste|chopped tomatoes/],
  ["veg", /onion|garlic|carrot|potato|kūmara|kumara|pumpkin|tomato|lettuce|spinach|cabbage|broccoli|capsicum|courgette|cucumber|lemon|lime|avocado|mushroom|leek|celery|ginger|herb|coriander|parsley|mint|basil|apple|corn|bean|pea|kale|rocket/]
];
function guessAisle(item) { for (const [k, re] of AISLE_WORDS) if (re.test(item)) return k; return "other"; }
function slug(t) { return String(t).toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 50) || "recipe"; }

/* ------------------------------ export ------------------------------ */
function icsFor(meals) {
  const e = t => String(t).replace(/[,;\\]/g, m => "\\" + m).replace(/\n/g, "\\n");
  const ymd = d => D.iso(d).replace(/-/g, "");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Norwood Recipes//Meal Planner//EN", "CALSCALE:GREGORIAN", "X-WR-CALNAME:Norwood meals"];
  meals.forEach(d => {
    const r = d.recipe, sl = slotBy[d.slot], [hh, mm] = sl.time.split(":");
    const start = ymd(d.date) + "T" + hh.padStart(2, "0") + mm + "00";
    const endMin = Number(hh) * 60 + Number(mm) + (d.slot === "dinner" ? 60 : 30);
    const end = ymd(d.date) + "T" + String(Math.floor(endMin / 60)).padStart(2, "0") + String(endMin % 60).padStart(2, "0") + "00";
    lines.push("BEGIN:VEVENT", `UID:${d.iso}-${d.slot}-${r.id.replace(/[^a-z0-9-]/gi, "")}@norwoodrecipes.local`, `DTSTAMP:${stamp}`,
      `DTSTART:${start}`, `DTEND:${end}`,
      `SUMMARY:${e(sl.label + ": " + r.emoji + " " + r.title)}`,
      `DESCRIPTION:${e(`For ${d.servings}${r.time ? " · " + r.time : ""}\n\n` + r.ingredients.map(i => `${ingLine(i, d.servings / (r.servings || 1))} ${i.item}`.trim()).join("\n"))}`,
      "END:VEVENT");
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
