/* =====================================================================
   Norwood Recipes — user interface
   ===================================================================== */

let S = loadState();
let R = [];            // all recipes (starter + custom), normalised
let byId = {};
const UI = { view: "tonight", weekStart: null, boxCat: "all", boxSearch: "", boxTag: "", modalServ: null, modalId: null, ideaDiet: "all", ideaSearch: "", ideaChef: "", ideaStarred: false, ideaSort: "mob" };

const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const catOf = r => CATEGORIES[r.cat] || CATEGORIES.other;
const cs = r => `--c:${catOf(r).color};--s:${catOf(r).soft}`;
const safeUrl = u => typeof u === "string" && /^https:\/\//.test(u) ? u : "";

function persist() { saveState(S); }
function recompute() { R = allRecipes(S); byId = Object.fromEntries(R.map(r => [r.id, r])); }
function mealAt(key) { const d = S.meals[key]; return d && byId[d.id] ? d : null; }
function dinnerOn(iso) { return mealAt(mkey(iso, "dinner")); }
function setMeal(key, id, servings) {
  const prev = S.meals[key];
  S.meals[key] = { id, servings: servings || (prev && prev.servings) || S.people, cooked: false };
  unapprove();
}
const slotsOn = () => SLOTS.filter(x => S.slotsOn[x.k]);
function slotLabel(key) { const { iso, slot } = splitKey(key); return `${slotBy[slot].label.toLowerCase()} ${relDay(iso) === "tonight" ? "today" : relDay(iso)}`; }
/* moves a meal to another day and/or meal time; if that spot is taken, the two swap */
function moveMeal(fromKey, toKey) {
  if (!fromKey || !toKey || fromKey === toKey) return;
  const a = S.meals[fromKey]; if (!a) return;
  const b = S.meals[toKey];
  S.meals[toKey] = a;
  if (b) S.meals[fromKey] = b; else delete S.meals[fromKey];
  if (UI.calDay === splitKey(fromKey).iso && typeof UI.calDay !== "undefined") UI.calDay = splitKey(toKey).iso;
  unapprove(); persist(); render();
  const { iso, slot } = splitKey(toKey);
  toast(b ? `Swapped with ${byId[b.id] ? byId[b.id].title : "the other meal"}` : `Moved to ${slotBy[slot].label.toLowerCase()}, ${D.fmt(D.parse(iso), { weekday: "short", day: "numeric", month: "short" })}`);
}
function unapprove() { if (S.approved) S.approved = null; }

/* ----------------------------- tooltip ------------------------------ */
const tip = document.createElement("div");
tip.className = "tip"; tip.setAttribute("role", "tooltip");
document.body.appendChild(tip);
function showTip(e, html) {
  tip.innerHTML = html; tip.style.display = "block";
  const pad = 14, r = tip.getBoundingClientRect();
  let x = e.clientX + pad, y = e.clientY + pad;
  if (x + r.width > innerWidth - 8) x = e.clientX - r.width - pad;
  if (y + r.height > innerHeight - 8) y = e.clientY - r.height - pad;
  tip.style.left = x + "px"; tip.style.top = y + "px";
}
function hideTip() { tip.style.display = "none"; }

function toast(t) {
  let n = $("#toast");
  if (!n) { n = document.createElement("div"); n.id = "toast"; n.className = "toast"; n.setAttribute("role", "status"); document.body.appendChild(n); }
  n.textContent = t; n.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => n.classList.remove("show"), 2400);
}

/* ------------------------------ helpers ----------------------------- */
function relDay(iso) {
  if (!iso) return "";
  const n = D.diff(D.parse(iso), D.today());
  if (n === 0) return "tonight";
  if (n === 1) return "tomorrow";
  if (n === -1) return "last night";
  if (n > 1 && n < 7) return D.weekday(D.parse(iso));
  return D.fmt(D.parse(iso));
}
function recipeChip(r, act = "open-recipe", extra = "") {
  const on = nextPlanned(S, r.id);
  return `<button class="chip ${on ? "mine" : ""}" data-act="${act}" data-id="${esc(r.id)}" ${extra} style="${cs(r)}">
    <span class="em">${r.emoji}</span>${esc(r.title)}${on ? `<span class="tag">${esc(relDay(on))}</span>` : ""}</button>`;
}
/* a photo with the emoji behind it: if the photo can't load (offline, or none), the emoji shows */
function pic(url, emoji, cls = "") {
  return `<span class="ph ${cls} ${url ? "" : "noimg"}"><span class="ph-e" aria-hidden="true">${emoji || "🍽️"}</span>${url ? `<img src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('noimg');this.remove()">` : ""}</span>`;
}
const rpic = (r, cls) => pic(photoOf(r), r.emoji, cls);
function freshMatches(item) {
  const k = itemKey(item);
  return R.filter(r => r.ingredients.some(i => itemKey(i.item).includes(k) || k.includes(itemKey(i.item)) && itemKey(i.item).length > 3));
}

/* =========================== TONIGHT VIEW =========================== */
function viewTonight() {
  const t = D.today(), m = D.month(t), note = MONTH_NOTES[m];
  const ti = D.iso(t), tonight = dinnerOn(ti);
  const r = tonight && byId[tonight.id];
  const next7 = dinnersBetween(S, t, D.add(t, 6), R);
  const empty = 7 - next7.length;
  const list = buildList(S, R), need = list.filter(e => !e.have);
  const rng = shopRange(S);
  const stale = R.filter(x => !nextPlanned(S, x.id))
    .map(x => ({ x, last: lastCooked(S, x.id) }))
    .sort((a, b) => (a.last || "") < (b.last || "") ? -1 : 1).slice(0, 8);
  const fresh = note.fresh.map(f => ({ f, n: freshMatches(f).length }));

  return `
  <section class="hero season-${note.season.toLowerCase()}">
    <div class="hero-text">
      <div class="eyebrow">${D.fmtLong(t)} · ${note.season} in Aotearoa</div>
      ${r ? `
        <h1>Tonight: ${esc(r.title)}</h1>
        <p class="lede">${r.emoji} Dinner for <b>${tonight.servings}</b>${r.time ? ` · about ${esc(r.time)}` : ""}${r.starter ? " · example recipe" : r.source ? ` · from ${esc(r.source)}` : ""}.
          ${tonight.cooked ? "Ticked off as cooked." : ""}</p>
        <ul class="jobs">${r.method.slice(0, 4).map(j => `<li>${esc(j)}</li>`).join("")}${r.method.length > 4 ? `<li class="muted">…and ${r.method.length - 4} more step${r.method.length > 5 ? "s" : ""}</li>` : ""}</ul>
        <div class="actions"><button class="btn" data-act="open-recipe" data-id="${esc(r.id)}" data-serv="${tonight.servings}">📖 Open the recipe</button>
          <label class="tog"><input type="checkbox" data-act="cooked" data-key="${mkey(ti, "dinner")}" ${tonight.cooked ? "checked" : ""}> Cooked it</label></div>`
      : `
        <h1>${esc(note.title)}</h1>
        <p class="lede">Nothing is planned for tonight yet. ${next7.length ? `${next7.length} of the next 7 dinners are planned.` : "Pick a few dinners for the week and the shopping list builds itself."}</p>
        <ul class="jobs">${note.tips.map(j => `<li>${esc(j)}</li>`).join("")}</ul>
        <div class="actions"><a class="btn" href="#planner">🧮 Plan this week</a><button class="btn ghost" data-act="surprise" data-key="${mkey(ti, "dinner")}">🎲 Pick something for tonight</button></div>`}
    </div>
    <div class="hero-art ${r && photoOf(r) ? "has-photo" : ""}" aria-hidden="true">${r && photoOf(r) ? rpic(r, "hero-ph") : heroArt(note.season)}</div>
  </section>

  <section class="card today-meals">
    <div class="card-h"><h2>Today</h2><span class="muted">${D.fmt(t, { weekday: "long", day: "numeric", month: "long" })} · click a meal to open it</span></div>
    <div class="tm-row">${SLOTS.map(sl => {
      const k = mkey(ti, sl.k), d = mealAt(k), x = d && byId[d.id];
      return x ? `<button class="tm ${d.cooked ? "done" : ""}" data-act="open-recipe" data-id="${esc(x.id)}" data-serv="${d.servings}" style="${cs(x)}">
          <span class="tm-s">${sl.emoji} ${sl.label}</span>${rpic(x, "tm-ph")}<b>${esc(x.title)}</b><span class="muted small">for ${d.servings}${d.cooked ? " · ✓ done" : ""}</span></button>`
        : `<button class="tm empty" data-act="surprise" data-key="${k}" ${S.slotsOn[sl.k] ? "" : "hidden"}><span class="tm-s">${sl.emoji} ${sl.label}</span><span class="muted">Nothing planned</span><span class="linkish small">🎲 Pick something</span></button>`;
    }).join("")}</div>
  </section>

  <section class="card">
    <div class="card-h"><h2>Your recipes</h2><span class="muted">${R.length} in the box · click one to open it, or put it on the plan</span><a class="btn ghost small push" href="#recipes">See them all →</a></div>
    <div class="rstrip">${R.slice().sort((a, b) => (photoOf(b) ? 1 : 0) - (photoOf(a) ? 1 : 0) || ((lastCooked(S, a.id) || "") < (lastCooked(S, b.id) || "") ? -1 : 1)).map(x => {
      const nx = nextPlanned(S, x.id);
      return `<button class="rcard" data-act="open-recipe" data-id="${esc(x.id)}" style="${cs(x)}">${rpic(x, "rc-ph")}
        ${nx ? `<span class="pill tiny ok rc-on">on ${esc(relDay(nx))}</span>` : ""}
        <span class="rc-t">${esc(x.title)}</span><span class="muted small">${x.time ? esc(x.time) + " · " : ""}${catOf(x).label}</span></button>`;
    }).join("")}</div>
  </section>

  <div class="grid-today">
    <section class="card">
      <div class="card-h"><h2>Next two weeks</h2><span class="muted">click a day to change it · drag a meal to another day</span></div>
      ${weekStrip(14)}
      ${empty > 0 && S.slotsOn.dinner ? `<p class="overdue">🍽️ ${empty} of the next 7 nights ${empty > 1 ? "have" : "has"} no dinner yet. <a href="#planner">Fill them in</a></p>` : ""}
      <div class="card-f"><a class="btn ghost" href="#plan">Open the meal calendar →</a></div>
    </section>

    <section class="card">
      <div class="card-h"><h2>Shopping</h2><span class="muted">${esc(rng.label)}</span></div>
      <div class="stats">
        <div><b>${need.length}</b><span>items to buy</span></div>
        <div><b>${list.length - need.length}</b><span>already in the pantry</span></div>
      </div>
      <p class="${S.approved ? "plan-line" : "muted"}" style="--c:var(--leaf)">${S.approved ? `✅ List approved ${esc(S.approved.at)}. Ask Claude in the project chat to fill the New World cart.` : list.length ? "The list is a draft. Tick off what you have, then approve it." : "Plan some dinners and the list fills itself."}</p>
      <div class="card-f"><a class="btn" href="#shop">🛒 Open the shopping list</a></div>
    </section>
  </div>

  <section class="card">
    <div class="card-h"><h2>In season in ${MONTHS_LONG[m - 1]}</h2><span class="muted">good value right now · click one to find recipes that use it</span></div>
    <div class="chips">${fresh.map(({ f, n }) => `<button class="chip ${n ? "mine" : ""}" data-act="box-search" data-q="${esc(f)}" style="--c:var(--leaf);--s:#d5ead3"><span class="em">🥬</span>${esc(f)}${n ? `<span class="tag">${n} recipe${n > 1 ? "s" : ""}</span>` : ""}</button>`).join("")}</div>
    ${stale.length ? `<h3 class="sub">⏳ Not on the menu lately</h3><div class="chips">${stale.map(({ x, last }) => `<button class="chip" data-act="open-recipe" data-id="${esc(x.id)}" style="${cs(x)}"><span class="em">${x.emoji}</span>${esc(x.title)}<span class="muted small">${last ? "last " + D.fmt(D.parse(last)) : "not tried yet"}</span></button>`).join("")}</div>` : ""}
  </section>`;
}

function heroArt(season) {
  const glow = season === "Winter" ? "#f6e7b0" : season === "Summer" ? "#f4b63f" : "#f2c14e";
  return `<svg viewBox="0 0 320 200" width="100%" height="100%">
    <circle cx="250" cy="52" r="28" fill="${glow}" opacity=".9"/>
    <g fill="none" stroke="#cfe8f5" stroke-width="3" stroke-linecap="round" opacity=".55">
      <path d="M120 92 q-10 -14 0 -28 q10 -14 0 -28"/><path d="M150 88 q-10 -14 0 -28 q10 -14 0 -28"/><path d="M180 92 q-10 -14 0 -28 q10 -14 0 -28"/>
    </g>
    <rect x="0" y="168" width="320" height="32" fill="#4a0f14"/>
    <rect x="0" y="164" width="320" height="6" fill="#34090d"/>
    <path d="M92 108 H208 V150 Q208 166 190 166 H110 Q92 166 92 150Z" fill="#9fd6f0"/>
    <rect x="86" y="100" width="128" height="12" rx="6" fill="#c9ecfb"/>
    <rect x="70" y="118" width="24" height="7" rx="3" fill="#5fb4dc"/><rect x="206" y="118" width="24" height="7" rx="3" fill="#5fb4dc"/>
    <path d="M30 166 C30 140 60 140 60 166Z" fill="#e2794f"/><path d="M45 140 v-8" stroke="#5aa64a" stroke-width="3"/>
    <g transform="translate(250 166)"><path d="M0 0 C-2 -14 -10 -18 -16 -20 C-12 -10 -6 -4 0 0Z" fill="#3d8b37"/><path d="M0 0 C2 -16 10 -22 18 -24 C14 -12 7 -4 0 0Z" fill="#5aa64a"/><path d="M0 2 V-10" stroke="#2f5d2a" stroke-width="2"/></g>
    <g transform="translate(280 166)"><path d="M0 0 C-2 -12 -8 -15 -13 -17 C-10 -8 -5 -3 0 0Z" fill="#5aa64a"/><path d="M0 0 C2 -13 8 -18 14 -20 C11 -10 6 -3 0 0Z" fill="#3d8b37"/></g>
  </svg>`;
}

/* ========================= MENU PLANNER VIEW ======================== */
function plannerWeek() { if (!UI.weekStart) UI.weekStart = D.weekStart(D.today()); return UI.weekStart; }

function viewPlanner() {
  const ws = plannerWeek();
  const days = Array.from({ length: 7 }, (_, i) => D.add(ws, i));
  const inWeek = new Set(mealsBetween(S, ws, D.add(ws, 6), R).map(m => m.id));
  const groups = [["dinner", "Dinners & lunches"], ["breakfast", "Breakfasts"], ["morning", "Baking, bread & snacks"]];
  return `
  <section class="page-h">
    <h1>Menu planner</h1>
    <p class="lede">Plan each day's breakfast, lunch and dinner, plus baking or bread for mid-morning and mid-afternoon. Quantities scale to the servings,
      and the shopping list adds everything up by aisle. Plans changed? Drag any meal onto another day or meal time, and if that spot's taken the two swap.</p>
  </section>
  <div class="planner">
    <aside class="side">
      <div class="card sticky" id="side-summary">${sideSummary(days)}</div>
    </aside>
    <div class="cards">
      <div class="week-nav card">
        <button class="icon-btn big" data-act="wk-prev" aria-label="Previous week">◀</button>
        <h2>Week of ${D.fmt(ws, { weekday: "short", day: "numeric", month: "long" })}</h2>
        <button class="icon-btn big" data-act="wk-next" aria-label="Next week">▶</button>
        ${D.iso(ws) !== D.iso(D.weekStart(D.today())) ? `<button class="btn ghost small" data-act="wk-this">This week</button>` : ""}
      </div>
      ${days.map(dayCard).join("")}
      <section class="card add-crops">
        <div class="card-h"><h2>Add to this week</h2><span class="muted">click a recipe to put it in the next free spot that suits it</span></div>
        ${groups.map(([slot, label]) => {
          const list = R.filter(r => bestSlot(r) === slot || (slot === "morning" && bestSlot(r) === "afternoon")).filter(r => !inWeek.has(r.id));
          return list.length ? `<h3 class="sub">${label}</h3><div class="chips">${list.map(r =>
            `<button class="chip add" data-act="add-to-week" data-id="${esc(r.id)}" style="${cs(r)}"><span class="em">${r.emoji}</span>${esc(r.title)} <b>+</b></button>`).join("")}</div>` : "";
        }).join("") || `<p class="empty">Every recipe in the box is already on this week. <a href="#recipes">Add more recipes</a>.</p>`}
      </section>
    </div>
  </div>`;
}

function sideSummary(days) {
  const from = days[0], to = days[6];
  const ms = mealsBetween(S, from, to, R).filter(m => S.slotsOn[m.slot]);
  const spots = 7 * slotsOn().length;
  const serv = ms.reduce((a, d) => a + (d.servings || 0), 0);
  const saved = { range: S.range, from: S.from, to: S.to };
  Object.assign(S, { range: "custom", from: D.iso(from), to: D.iso(to) });
  const items = buildList(S, R).filter(e => !e.have).length;
  Object.assign(S, saved);
  return `
    <h2>Your household</h2>
    <div class="field">
      <label>People eating</label>
      <div class="stepper big"><button data-act="people" data-d="-1" aria-label="fewer people">−</button><output>${S.people}</output><button data-act="people" data-d="1" aria-label="more people">+</button></div>
      <small class="muted">New meals start at this many servings. Change any meal on its own.</small>
    </div>
    <div class="field">
      <label>Meals I plan</label>
      <div class="slot-toggles">${SLOTS.map(sl => `<label class="tog"><input type="checkbox" data-change="slot-on" data-k="${sl.k}" ${S.slotsOn[sl.k] ? "checked" : ""}> ${sl.emoji} ${sl.label}</label>`).join("")}</div>
      <small class="muted">Untick any you don't want to plan. Hidden meals stay saved.</small>
    </div>
    <hr>
    <div class="stats">
      <div><b>${ms.length}/${spots}</b><span>meals planned</span></div>
      <div><b>${serv}</b><span>servings</span></div>
      <div><b>${items}</b><span>things to buy</span></div>
      <div><b>${new Set(ms.map(m => m.id)).size}</b><span>different recipes</span></div>
    </div>
    ${varietyChart()}
    <div class="side-actions actions">
      <button class="btn" data-act="fill-week">🎲 Fill empty meals</button>
      <button class="btn ghost" data-act="shop-week">🛒 Shop for this week</button>
      <button class="btn danger small" data-act="clear-week">Clear this week</button>
    </div>
    <p class="muted small">The dice fill breakfasts, lunches and dinners. Baking and snacks are left for you to choose.</p>`;
}

/* stacked bars: meals planned per week for 12 weeks, coloured by kind */
function varietyChart() {
  const W = 280, H = 70, n = 12, bw = W / n, start = D.weekStart(D.today());
  const per = Math.max(7, 7 * slotsOn().length);
  let bars = "";
  for (let w = 0; w < n; w++) {
    const a = D.add(start, w * 7), list = mealsBetween(S, a, D.add(a, 6), R).filter(m => S.slotsOn[m.slot]);
    list.forEach((d, i) => {
      bars += `<rect x="${w * bw + 1}" y="${H - (i + 1) * (H / per)}" width="${bw - 2}" height="${Math.max(1, H / per - 1)}" rx="1" fill="${catOf(d.recipe).color}"
        data-tiph="${esc(`${D.fmt(d.date, { weekday: "short", day: "numeric", month: "short" })} ${slotBy[d.slot].label}: ${d.recipe.title}`)}"/>`;
    });
    if (!list.length) bars += `<rect x="${w * bw + 1}" y="${H - 2}" width="${bw - 2}" height="2" fill="#9cc4da"/>`;
  }
  return `<div class="spacechart"><div class="muted small">Meals planned, next 12 weeks (colour = kind)</div>
  <svg viewBox="0 0 ${W} ${H + 14}" width="100%">${bars}
    ${[0, 4, 8].map(w => `<text x="${w * bw}" y="${H + 12}" class="ax">${D.fmt(D.add(start, w * 7))}</text>`).join("")}
  </svg></div>`;
}

function recipeOptions(slot, current) {
  const fit = R.filter(r => suitsSlot(r, slot)), rest = R.filter(r => !suitsSlot(r, slot));
  const opt = r => `<option value="${esc(r.id)}">${r.emoji} ${esc(r.title)}</option>`;
  return `<option value="">${current ? "Swap for…" : "Choose…"}</option>` +
    (fit.length ? `<optgroup label="Good for ${esc(slotBy[slot].label.toLowerCase())}">${fit.map(opt).join("")}</optgroup>` : "") +
    (rest.length ? `<optgroup label="Everything else">${rest.map(opt).join("")}</optgroup>` : "");
}

function dayCard(date) {
  const iso = D.iso(date), past = date < D.today(), isToday = iso === D.iso(D.today());
  const shown = slotsOn();
  const filled = shown.filter(sl => mealAt(mkey(iso, sl.k))).length;
  return `
  <article class="crop-card daycard ${past ? "pastnight" : ""} ${isToday ? "todaycard" : ""}" data-drop="${iso}" style="--c:${isToday ? "var(--red)" : "var(--line-2)"}">
    <header>
      <div class="ch"><div class="eyebrow">${D.weekday(date)}${isToday ? " · today" : ""}</div><h3>${D.fmt(date, { day: "numeric", month: "long" })}</h3></div>
      <span class="muted small">${filled}/${shown.length} planned</span>
    </header>
    <div class="slots">${shown.map(sl => slotRow(iso, sl)).join("") || `<p class="empty">Tick some meals under "Meals I plan".</p>`}</div>
  </article>`;
}

function slotRow(iso, sl) {
  const key = mkey(iso, sl.k), d = mealAt(key);
  const lab = `<div class="sl-l"><span>${sl.emoji}</span><b>${sl.label}</b></div>`;
  if (!d) return `<div class="slot-row empty ${sl.extra ? "extra" : ""}" data-drop-key="${key}">${lab}
    <div class="sl-m"><select data-change="set-meal" data-key="${key}" aria-label="Choose ${esc(sl.label)} for ${D.fmt(D.parse(iso))}">${recipeOptions(sl.k, false)}</select></div>
    <div class="sl-a">${sl.extra ? "" : `<button class="btn ghost small" data-act="surprise" data-key="${key}" title="Pick something">🎲</button>`}</div></div>`;
  const r = byId[d.id], f = d.servings / (r.servings || 1);
  return `<div class="slot-row ${d.cooked ? "done" : ""} ${sl.extra ? "extra" : ""}" draggable="true" data-meal="${key}" data-drop-key="${key}" style="${cs(r)}">${lab}
    <div class="sl-m">
      <span class="grip" aria-hidden="true" title="Drag to another day or meal">⠿</span>
      ${rpic(r, "thumb")}
      <div class="sl-t"><button class="linkish" data-act="open-recipe" data-id="${esc(r.id)}" data-serv="${d.servings}">${esc(r.title)}</button>
        <span class="muted small">${r.time ? esc(r.time) + " · " : ""}${f === 1 ? "as written" : `× ${fmtNum(f) || f.toFixed(2)} the recipe`}${suitsSlot(r, sl.k) ? "" : ` · <span title="Usually a ${esc(slotBy[bestSlot(r)].label.toLowerCase())}">usually ${esc(slotBy[bestSlot(r)].label.toLowerCase())}</span>`}</span></div>
    </div>
    <div class="sl-a">
      <div class="stepper"><button data-act="serv" data-key="${key}" data-d="-1" aria-label="fewer">−</button><output>${d.servings}</output><button data-act="serv" data-key="${key}" data-d="1" aria-label="more">+</button></div>
      <select class="swap" data-change="set-meal" data-key="${key}" aria-label="Swap">${recipeOptions(sl.k, true)}</select>
      <label class="tog" title="Done"><input type="checkbox" data-act="cooked" data-key="${key}" ${d.cooked ? "checked" : ""}> Done</label>
      <button class="icon-btn" data-act="clear-meal" data-key="${key}" title="Remove" aria-label="Remove ${esc(r.title)}">✕</button>
    </div>
  </div>`;
}

function pickFor(key, exclude = []) {
  const { iso, slot } = splitKey(key);
  const used = new Set(exclude);
  const ws = D.weekStart(D.parse(iso));
  for (let i = 0; i < 7; i++) { const d = mealAt(mkey(D.iso(D.add(ws, i)), slot)); if (d) used.add(d.id); }
  SLOTS.forEach(sl => { const d = mealAt(mkey(iso, sl.k)); if (d) used.add(d.id); }); // not the same thing twice in a day
  const near = [-1, 1].map(n => mealAt(mkey(D.iso(D.add(D.parse(iso), n)), slot))).filter(Boolean);
  const avoidCats = new Set(near.map(d => byId[d.id].cat));
  let fit = R.filter(r => suitsSlot(r, slot));
  if (!fit.length) return null;
  let pool = fit.filter(r => !used.has(r.id));
  if (!pool.length) pool = fit.slice();
  // lunches lean towards lunch recipes and quick ones (30 min or less); dinners away from lunch-only ideas
  const mins = r => { const m = String(r.time || "").match(/(\d+)\s*(min|hr|hour)/); return m ? Number(m[1]) * (m[2] === "min" ? 1 : 60) : 60; };
  const fitBonus = r => slot === "lunch" ? (suits(r)[0] === "lunch" ? 1500 : 0) + (mins(r) <= 30 ? 800 : 0)
    : slot === "dinner" ? (suits(r)[0] === "lunch" ? -600 : 0) : 0;
  const score = r => { const l = lastCooked(S, r.id); return Math.min(l ? D.diff(D.parse(iso), D.parse(l)) : 999, 999) + fitBonus(r) + (avoidCats.has(r.cat) ? -400 : 0) + Math.random() * 200; };
  pool.sort((a, b) => score(b) - score(a));
  return pool[0];
}

/* ========================= SHOPPING LIST VIEW ======================= */
function viewShop() {
  const rng = shopRange(S);
  const items = buildList(S, R);
  const need = items.filter(e => !e.have);
  const meals = mealsBetween(S, rng.from, rng.to, R);
  const cooked = meals.filter(m => m.cooked).length;
  const segs = [["next7", "Next 7 days"], ["thisweek", "Rest of this week"], ["nextweek", "Next week"], ["next14", "Next 14 days"], ["custom", "Pick dates"]];
  return `
  <section class="page-h">
    <h1>Shopping list</h1>
    <p class="lede">Everything the meals in <b>${esc(rng.label)}</b> need, added up and sorted by aisle. Tick off what's already in the pantry.
      "Always have" keeps a staple ticked every week. When it looks right, approve it and Claude can fill your New World cart.</p>
    <div class="actions">
      <button class="btn" data-act="copy-list">📋 Copy list</button>
      <button class="btn ghost" data-act="download-list">⬇️ Download (.txt)</button>
      <button class="btn ghost" data-act="print">🖨️ Print</button>
    </div>
  </section>
  <div class="toolbar">
    <div class="seg">${segs.map(([k, l]) => `<button class="${S.range === k ? "on" : ""}" data-act="range" data-k="${k}">${l}</button>`).join("")}</div>
    ${S.range === "custom" ? `<label class="tog">From <input type="date" class="dpick" value="${D.iso(rng.from)}" data-change="from"></label>
      <label class="tog">to <input type="date" class="dpick" value="${D.iso(rng.to)}" data-change="to"></label>` : ""}
  </div>
  ${meals.length ? `<div class="pick-list meals-row">${meals.map(m => `<button class="chip ${m.cooked ? "" : "mine"}" data-act="open-recipe" data-id="${esc(m.recipe.id)}" data-serv="${m.servings}" style="${cs(m.recipe)}">
      ${rpic(m.recipe, "chip-ph")}${esc(m.recipe.title)}<span class="tag">${D.fmt(m.date, { weekday: "short" })} ${slotBy[m.slot].emoji} · ${m.servings}</span>${m.cooked ? `<span class="muted small">cooked, not counted</span>` : ""}</button>`).join("")}</div>`
    : `<section class="card"><p class="empty">No meals are planned for ${esc(rng.label)}. Plan some in the <a href="#planner">Menu planner</a>, or pick other dates.</p></section>`}
  ${S.approved ? `<p class="note">✅ <b>Approved ${esc(S.approved.at)}</b> (${S.approved.items.length} items). Ask Claude in the project chat to fill the New World cart, and paste the list if asked:
     <button class="linkish small" data-act="copy-claude">copy the approved list for Claude</button>. Changing anything here un-approves it.</p>` : ""}
  <div class="shop-grid">
    ${Object.keys(AISLES).map(a => {
      const rows = items.filter(e => e.aisle === a).sort((x, y) => x.item.localeCompare(y.item));
      if (!rows.length) return "";
      const left = rows.filter(e => !e.have).length;
      return `<section class="card aisle-card">
        <div class="card-h"><h2>${AISLE_EMOJI[a]} ${AISLES[a]}</h2><span class="pill ${left ? "mid" : "ok"}">${left ? left + " to buy" : "✓ all set"}</span></div>
        <ul class="srows">${rows.map(e => `<li class="srow ${e.have ? "have" : ""}" data-tipi="${esc(e.key)}">
          <label><input type="checkbox" data-act="have" data-k="${esc(e.hk)}" ${e.have ? "checked" : ""} aria-label="Already have ${esc(e.item)}">
            <span class="sq">${esc(e.display)}</span><span class="si">${esc(e.item)}<span class="sfrom">${e.extra ? "added by you" : e.from.map(f => f.emoji).join(" ")}</span></span></label>
          ${e.extra ? `<button class="pinb" data-act="rm-extra" data-k="${esc(e.item)}">Remove</button>`
            : `<button class="pinb ${S.always[e.hk] ? "on" : ""}" data-act="always" data-k="${esc(e.hk)}" aria-pressed="${!!S.always[e.hk]}">${S.always[e.hk] ? "★ Always have" : "☆ Always have"}</button>`}
        </li>`).join("")}</ul>
      </section>`;
    }).join("")}
    <section class="card aisle-card">
      <div class="card-h"><h2>➕ Anything else?</h2></div>
      <form class="extra-form" data-form="extra">
        <input class="search" name="item" placeholder="e.g. 2L milk, dish liquid" aria-label="Add an extra item" required>
        <select name="aisle" aria-label="Aisle">${Object.entries(AISLES).map(([k, v]) => `<option value="${k}" ${k === "other" ? "selected" : ""}>${v}</option>`).join("")}</select>
        <button class="btn small" type="submit">Add</button>
      </form>
      ${Object.keys(S.always).length ? `<h3 class="sub">Always in the pantry</h3><div class="chips">${Object.keys(S.always).sort().map(k => `<button class="chip" data-act="always" data-k="${esc(k)}" style="--c:var(--sky);--s:#f6d5d1">${esc(k)} <b>✕</b></button>`).join("")}</div>` : ""}
    </section>
  </div>
  <div class="shop-sum">
    <span><b>${need.length}</b> to buy · ${items.length - need.length} already have${cooked ? ` · ${cooked} cooked meal${cooked > 1 ? "s" : ""} left out` : ""}</span>
    ${S.approved ? `<button class="btn ghost" data-act="unapprove">Edit again</button>` : `<button class="btn" data-act="approve" ${need.length ? "" : "disabled"}>✅ Approve list</button>`}
  </div>`;
}

function approvedText() {
  const a = S.approved;
  if (!a) return "";
  return `Approved Norwood Recipes shopping list (${a.at}, meals ${a.range}):\n\n` +
    Object.keys(AISLES).map(k => { const rows = a.items.filter(i => i.aisle === k); return rows.length ? AISLES[k] + "\n" + rows.map(i => "- " + (i.display + " " + i.item).trim()).join("\n") : ""; }).filter(Boolean).join("\n\n");
}

/* =========================== RECIPE BOX VIEW ======================== */
function viewRecipes() {
  const q = UI.boxSearch.toLowerCase().trim();
  const tags = [...new Set(R.flatMap(r => r.tags))].sort();
  const list = R.filter(r => (UI.boxCat === "all" || r.cat === UI.boxCat) && (!UI.boxTag || r.tags.includes(UI.boxTag)) &&
    (!q || [r.title, r.source, ...r.tags, ...r.ingredients.map(i => i.item)].join(" ").toLowerCase().includes(q)));
  return `
  <section class="page-h">
    <h1>Recipe box</h1>
    <p class="lede">${R.length} recipes. Search by name or by an ingredient you want to use up. Open one to scale it, read the method or put it on a night.</p>
    <div class="actions"><button class="btn" data-act="new-recipe">＋ Add a recipe</button>
      <span class="muted small">Or send Claude a screenshot, cookbook photo or Mob link in the project chat and it'll be filed here.</span></div>
  </section>
  <div class="toolbar">
    <div class="seg">${[["all", "All"], ...Object.entries(CATEGORIES).filter(([k]) => R.some(r => r.cat === k)).map(([k, v]) => [k, v.label])].map(([k, l]) =>
      `<button class="${UI.boxCat === k ? "on" : ""}" data-act="box-cat" data-k="${k}">${l}</button>`).join("")}</div>
    ${tags.length ? `<select data-change="box-tag" aria-label="Filter by tag"><option value="">Any tag</option>${tags.map(t => `<option ${UI.boxTag === t ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>` : ""}
    <input class="search" type="search" placeholder="Search recipes or ingredients…" value="${esc(UI.boxSearch)}" data-input="box-search">
  </div>
  ${list.length ? `<div class="guide-grid">${list.map(r => {
    const nx = nextPlanned(S, r.id), last = lastCooked(S, r.id);
    return `
    <button class="gcard photo" data-act="open-recipe" data-id="${esc(r.id)}" style="${cs(r)}">
      <div class="g-ph">${rpic(r, "card-ph")}${nx ? `<span class="pill tiny ok rc-on">on ${esc(relDay(nx))}</span>` : ""}</div>
      <h3>${esc(r.title)}</h3>
      <div class="muted small">serves ${r.servings}${r.time ? " · " + esc(r.time) : ""} · ${r.ingredients.length} ingredients</div>
      <div class="tagrow">${r.tags.slice(0, 4).map(t => `<span class="pill tiny">${esc(t)}</span>`).join("")}</div>
      <div class="gfoot">${catOf(r).label}${r.source ? " · " + esc(r.source) : ""}${last ? ` · last had ${D.fmt(D.parse(last))}` : ""}</div>
    </button>`;
  }).join("")}</div>` : `<section class="card"><p class="empty">No recipes match that. <button class="linkish small" data-act="box-reset">Clear the filters</button></p></section>`}`;
}

function recipeModal(id, servOverride) {
  const r = byId[id]; if (!r) return "";
  const serv = UI.modalServ || servOverride || S.people;
  const f = serv / (r.servings || 1);
  const src = safeUrl(r.sourceUrl);
  const nx = nextPlanned(S, r.id), last = lastCooked(S, r.id);
  const bs = bestSlot(r);
  const firstFree = (() => { for (let i = 0; i < 60; i++) { const iso = D.iso(D.add(D.today(), i)); if (!S.meals[mkey(iso, bs)]) return iso; } return D.iso(D.today()); })();
  return `<div class="modal-bg" data-act="close-modal"></div>
  <div class="modal wide" role="dialog" aria-modal="true" aria-label="${esc(r.title)}" style="${cs(r)}">
    <button class="icon-btn close" data-act="close-modal" aria-label="Close">✕</button>
    ${photoOf(r) ? `<div class="m-ph">${rpic(r, "modal-ph")}</div>` : ""}
    <header><span class="em huge">${r.emoji}</span><div><div class="eyebrow">${catOf(r).label}${r.source ? " · " + esc(r.source) : ""}</div><h2>${esc(r.title)}</h2></div></header>
    <div class="servrow">
      <span>Cooking for</span>
      <div class="stepper big"><button data-act="mserv" data-d="-1" aria-label="fewer">−</button><output>${serv}</output><button data-act="mserv" data-d="1" aria-label="more">+</button></div>
      <span class="muted">${f === 1 ? "as written" : `recipe serves ${r.servings}, quantities × ${fmtNum(f) || f.toFixed(2)}`}</span>
    </div>
    <dl class="facts">
      <div><dt>Time</dt><dd>${esc(r.time || "not noted")}</dd></div>
      <div><dt>Recipe serves</dt><dd>${r.servings}</dd></div>
      <div><dt>On the menu</dt><dd>${nx ? esc(D.fmtLong(D.parse(nx))) : "not planned"}</dd></div>
      <div><dt>Last had</dt><dd>${last ? esc(D.fmtLong(D.parse(last))) : "not yet"}</dd></div>
      ${r.tags.length ? `<div><dt>Tags</dt><dd>${r.tags.map(esc).join(", ")}</dd></div>` : ""}
      ${src ? `<div><dt>Original</dt><dd><a href="${esc(src)}" target="_blank" rel="noopener">Open the source ↗</a></dd></div>` : ""}
    </dl>
    <div class="two">
      <div><h3>Ingredients</h3>
        <ul class="ing">${r.ingredients.map(i => `<li><span class="q">${esc(ingLine(i, f))}</span><span>${esc(i.item)}${i.note ? ` <span class="muted">${esc(i.note)}</span>` : ""}</span></li>`).join("")}</ul></div>
      <div><h3>Method</h3><ol class="mth">${r.method.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
        ${r.notes ? `<p class="note">📝 ${esc(r.notes)}</p>` : ""}</div>
    </div>
    <div class="modal-actions">
      <input type="date" class="dpick" value="${firstFree}" id="m-date" aria-label="Night to cook it">
      <select id="m-slot" aria-label="Meal">${SLOTS.map(sl => `<option value="${sl.k}" ${sl.k === bs ? "selected" : ""}>${sl.emoji} ${sl.label}</option>`).join("")}</select>
      <button class="btn" data-act="add-on-date" data-id="${esc(r.id)}">📅 Add to the plan</button>
      ${r.custom ? `<button class="btn ghost" data-act="edit-recipe" data-id="${esc(r.id)}">✏️ Edit</button><button class="btn danger" data-act="delete-recipe" data-id="${esc(r.id)}">Delete</button>` : ""}
    </div>
  </div>`;
}

function recipeForm(id) {
  const r = id ? (S.custom.find(x => x.id === id) || null) : null;
  const n = r ? normaliseRecipe(r) : null;
  const ingText = n ? n.ingredients.map(i => [i.qty != null ? fmtNum(i.qty) || i.qty : "", i.unit, i.item].filter(Boolean).join(" ") + (i.note ? ", " + i.note : "")).join("\n") : "";
  return `<div class="modal-bg" data-act="close-modal"></div>
  <div class="modal wide" role="dialog" aria-modal="true" aria-label="Add a recipe" style="--c:var(--leaf)">
    <button class="icon-btn close" data-act="close-modal" aria-label="Close">✕</button>
    <header><span class="em huge">📝</span><div><div class="eyebrow">Recipe box</div><h2>${r ? "Edit recipe" : "Add a recipe"}</h2></div></header>
    <form class="rform" data-form="recipe" data-id="${esc(id || "")}">
      <div class="fgrid">
        <label class="span2">Name<input name="title" required value="${esc(r ? r.title : "")}" placeholder="e.g. Butter chicken"></label>
        <label>Kind<select name="cat">${Object.entries(CATEGORIES).map(([k, v]) => `<option value="${k}" ${n && n.cat === k ? "selected" : ""}>${v.label}</option>`).join("")}</select></label>
        <label>Emoji<input name="emoji" value="${esc(r ? r.emoji || "" : "🍽️")}" maxlength="4"></label>
        <label>Serves<input name="servings" type="number" min="1" max="40" value="${esc(r ? r.servings : 4)}"></label>
        <label>Time<input name="time" value="${esc(r ? r.time || "" : "")}" placeholder="40 min"></label>
        <label>Source<input name="source" value="${esc(r ? r.source || "" : "")}" placeholder="Mob, a cookbook, Nana"></label>
        <label>Link<input name="sourceUrl" type="url" value="${esc(r ? r.sourceUrl || "" : "")}" placeholder="https://…"></label>
        <label class="span2">Tags <small class="muted">comma separated</small><input name="tags" value="${esc(r ? (r.tags || []).join(", ") : "")}" placeholder="quick, kids, freezer"></label>
        <label class="span2">Ingredients <small class="muted">one per line, like "500 g beef mince, browned"</small><textarea name="ingredients" rows="8" required>${esc(ingText)}</textarea></label>
        <label class="span2">Method <small class="muted">one step per line</small><textarea name="method" rows="7">${esc(r ? (r.method || []).join("\n") : "")}</textarea></label>
        <label class="span2">Notes<textarea name="notes" rows="2">${esc(r ? r.notes || "" : "")}</textarea></label>
      </div>
      <p class="muted small">Aisles are guessed from each ingredient's name. Use the same names across recipes ("brown onion", "garlic") so the shopping list adds them together.</p>
      <div class="modal-actions"><button class="btn" type="submit">💾 Save recipe</button><button class="btn ghost" type="button" data-act="close-modal">Cancel</button></div>
    </form>
  </div>`;
}

/* ========================= IDEAS FOR LATER VIEW ===================== */
/* Mob recipes Art hasn't saved yet: titles and links only. They are kept
   apart from the recipe box and never feed the menu or the shopping list. */
function ideaMins(t) {
  const m = String(t || "").toLowerCase(); let n = 0;
  const h = m.match(/(\d+(?:\.\d+)?)\s*(?:hr|hour)/); const mi = m.match(/(\d+)\s*min/);
  if (h) n += Number(h[1]) * 60; if (mi) n += Number(mi[1]);
  return n || 9999;
}
function viewIdeas() {
  const st = S.starred || {};
  const q = UI.ideaSearch.toLowerCase().trim();
  const diets = [...new Set(IDEAS.map(i => i.diet).filter(Boolean))].sort();
  const chefs = [...new Set(IDEAS.map(i => i.chef).filter(Boolean))].sort();
  let list = IDEAS.filter(i => (UI.ideaDiet === "all" || i.diet === UI.ideaDiet) && (!UI.ideaChef || i.chef === UI.ideaChef) &&
    (!UI.ideaStarred || st[i.id]) && (!q || [i.title, i.chef, i.diet].join(" ").toLowerCase().includes(q)));
  if (UI.ideaSort === "quick") list = list.slice().sort((a, b) => ideaMins(a.time) - ideaMins(b.time));
  if (UI.ideaSort === "az") list = list.slice().sort((a, b) => a.title.localeCompare(b.title));
  const nStar = IDEAS.filter(i => st[i.id]).length;
  return `
  <section class="page-h">
    <h1>Ideas for later</h1>
    <p class="lede">${IDEAS.length} more recipes from Mob to browse when you want something new. These are just titles and links, kept separate from your
      recipe box, so they don't go on the menu or the shopping list. Star the ones you like. To cook one, ask Claude in the project chat to file it into your recipes.</p>
    ${nStar ? `<div class="actions"><button class="btn" data-act="copy-starred">📋 Copy my ${nStar} starred idea${nStar > 1 ? "s" : ""} for Claude</button></div>` : ""}
  </section>
  <div class="toolbar">
    <div class="seg">${[["all", "All"], ...diets.map(d => [d, d])].map(([k, l]) => `<button class="${UI.ideaDiet === k ? "on" : ""}" data-act="idea-diet" data-k="${esc(k)}">${esc(l)}</button>`).join("")}</div>
    <select data-change="idea-chef" aria-label="Filter by chef"><option value="">Any chef</option>${chefs.map(c => `<option ${UI.ideaChef === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
    <select data-change="idea-sort" aria-label="Sort"><option value="mob" ${UI.ideaSort === "mob" ? "selected" : ""}>Mob's order</option><option value="quick" ${UI.ideaSort === "quick" ? "selected" : ""}>Quickest first</option><option value="az" ${UI.ideaSort === "az" ? "selected" : ""}>A to Z</option></select>
    <label class="tog"><input type="checkbox" data-change="idea-starred" ${UI.ideaStarred ? "checked" : ""}> Starred only (${nStar})</label>
    <input class="search" type="search" placeholder="Search ideas…" value="${esc(UI.ideaSearch)}" data-input="idea-search">
  </div>
  ${list.length ? `<div class="guide-grid">${list.map(i => {
    const url = safeUrl(i.sourceUrl);
    return `<article class="gcard idea photo ${st[i.id] ? "starred" : ""}" style="--c:var(--red);--s:#fbe9ea">
      <div class="g-ph">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener" tabindex="-1">` : ""}${pic(PHOTOS[i.id], "💡", "card-ph")}${url ? "</a>" : ""}
        <button class="icon-btn star" data-act="star" data-id="${esc(i.id)}" aria-pressed="${!!st[i.id]}" title="${st[i.id] ? "Unstar" : "Star for later"}">${st[i.id] ? "★" : "☆"}</button></div>
      <div class="gtop"><span class="pill tiny">${esc(i.diet || "Mob")}</span></div>
      <h3>${esc(i.title)}</h3>
      <div class="muted small">${esc(i.time || "")}${i.chef ? " · " + esc(i.chef) : ""}</div>
      <div class="idea-acts">${url ? `<a class="btn ghost small" href="${esc(url)}" target="_blank" rel="noopener">Open on Mob ↗</a>` : ""}
        <button class="linkish small" data-act="copy-idea" data-id="${esc(i.id)}">Ask Claude to file it</button></div>
    </article>`;
  }).join("")}</div>` : `<section class="card"><p class="empty">No ideas match that. <button class="linkish small" data-act="idea-reset">Clear the filters</button></p></section>`}`;
}
function ideaRequest(list) {
  return `Please file ${list.length > 1 ? "these Mob recipes" : "this Mob recipe"} into my Norwood Recipes box:\n` + list.map(i => `- ${i.title}: ${i.sourceUrl}`).join("\n");
}

/* =========================== ABOUT VIEW ============================ */
function viewAbout() {
  const starters = RECIPES.filter(r => r.starter).length;
  return `
  <section class="page-h"><h1>How it works</h1></section>
  <div class="grid-2">
  <section class="card prose">
    <h2>From recipe to trolley</h2>
    <p>Every recipe keeps its ingredients as quantity, unit and a plain shopping name, plus the supermarket aisle.
      When you put a dinner on a night, the planner scales the recipe to the number you're feeding:</p>
    <pre>amount needed = amount in recipe × (servings tonight ÷ recipe serves)</pre>
    <p>The shopping list then adds up every dinner in the dates you choose. Ingredients merge when they have the same name and a
      compatible unit: grams and kilograms add together, as do millilitres and litres, and teaspoons and tablespoons. Counted things
      (2 onions, 4 cloves of garlic) add as counts.</p>
    <h3>Breakfast to dinner</h3>
    <p>Each day has five spots: breakfast, mid-morning, lunch, mid-afternoon and dinner. The two in-between spots are for baking, bread or snacks.
      Each recipe knows which meals it suits, so the choices and the 🎲 dice offer sensible things first, but you can put anything anywhere.
      Turn off any meal you don't plan under "Meals I plan" in the Menu planner.</p>
    <h3>The New World cart</h3>
    <ol>
      <li>Plan the week in the <a href="#planner">Menu planner</a> or on the <a href="#plan">Dinner calendar</a>.</li>
      <li>On the <a href="#shop">Shopping list</a>, tick off what's in the pantry and press <b>Approve list</b>.</li>
      <li>Ask Claude in the Norwood Recipes project chat to fill the cart. Paste the approved list (there's a copy button) so it has the exact items.</li>
      <li>You sign in to New World yourself. Claude only adds to the cart, never checks out or pays, and tells you about substitutions or anything it couldn't find.</li>
    </ol>
    <h3>Adding recipes</h3>
    <p>Use <b>＋ Add a recipe</b> in the <a href="#recipes">Recipe box</a>, or send Claude a screenshot, a cookbook photo or a Mob link and ask
      for it to be added. Claude copies the quantities faithfully and never invents amounts the recipe doesn't give.
      Your saved Mob recipes are already in the box. More Mob recipes to try are under <a href="#ideas">Ideas for later</a>.</p>
  </section>
  <section class="card prose">
    <h2>Seasons</h2>
    <p>The Tonight page shows what's in season in New Zealand each month and which of your recipes use it, so it's easy to
      cook with what's cheap.</p>
    <h2>Example recipes</h2>
    <p>The box started with ${starters} everyday example recipes so the planner has something to work with. They're marked "example recipe".</p>
    <label class="tog"><input type="checkbox" data-change="hide-starters" ${S.hideStarters ? "checked" : ""}> Hide the example recipes</label>
    <h2 style="margin-top:18px">Your data</h2>
    <p>Your recipes, plan and shopping list are saved in this browser on this computer. Nothing is sent anywhere. Back it up or move it to another computer:</p>
    <div class="actions">
      <button class="btn ghost" data-act="export-json">⬇️ Save my recipes & plan (file)</button>
      <label class="btn ghost">⬆️ Load a saved file<input type="file" accept="application/json" data-change="import" hidden></label>
      <button class="btn danger" data-act="reset-all">Start over</button>
    </div>
  </section>
  </div>`;
}

/* ============================== router ============================== */
const VIEWS = { tonight: viewTonight, planner: viewPlanner, plan: () => viewPlan(), shop: viewShop, recipes: viewRecipes, ideas: viewIdeas, about: viewAbout };

function render() {
  recompute(); hideTip();
  const v = VIEWS[UI.view] ? UI.view : "tonight";
  $("#view").innerHTML = VIEWS[v]();
  document.querySelectorAll(".nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + v));
  document.body.dataset.view = v;
  const m = $("#modal");
  if (m && UI.modalId && m.dataset.kind === "recipe") m.innerHTML = recipeModal(UI.modalId);
}
function route() {
  const h = (location.hash || "#tonight").slice(1);
  UI.view = VIEWS[h] ? h : "tonight";
  render(); window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

/* ============================== events ============================== */
document.addEventListener("click", e => {
  const a = e.target.closest("[data-act]");
  if (!a) return;
  const act = a.dataset.act, id = a.dataset.id, day = a.dataset.day;
  switch (act) {
    case "open-recipe": openRecipe(id, Number(a.dataset.serv) || null); break;
    case "close-modal": closeModal(); break;
    case "mserv": UI.modalServ = Math.max(1, Math.min(40, (UI.modalServ || S.people) + Number(a.dataset.d))); $("#modal").innerHTML = recipeModal(UI.modalId); break;
    case "add-on-date": {
      const v = $("#m-date").value; if (!v) return;
      const slot = $("#m-slot").value || "dinner", key = mkey(v, slot);
      const had = mealAt(key);
      S.slotsOn[slot] = true;
      setMeal(key, id, UI.modalServ || S.people); persist(); closeModal(); render();
      toast(`${byId[id].title} is ${slotLabel(key)}${had ? ` (replaced ${byId[had.id] ? byId[had.id].title : "the old one"})` : ""}`);
      break;
    }
    case "new-recipe": openForm(null); break;
    case "edit-recipe": openForm(id); break;
    case "delete-recipe":
      if (confirm("Delete this recipe? Dinners that use it come off the calendar.")) {
        S.custom = S.custom.filter(r => r.id !== id);
        for (const k of Object.keys(S.meals)) if (S.meals[k].id === id) delete S.meals[k];
        unapprove(); persist(); closeModal(); render(); toast("Recipe deleted");
      }
      break;
    case "box-cat": UI.boxCat = a.dataset.k; render(); break;
    case "idea-diet": UI.ideaDiet = a.dataset.k; render(); break;
    case "idea-reset": Object.assign(UI, { ideaDiet: "all", ideaSearch: "", ideaChef: "", ideaStarred: false }); render(); break;
    case "star": { S.starred = S.starred || {}; if (S.starred[id]) delete S.starred[id]; else S.starred[id] = true; persist(); render(); break; }
    case "copy-idea": { const i = IDEAS.find(x => x.id === id); if (i) copy(ideaRequest([i]), "Copied. Paste it in the project chat."); break; }
    case "copy-starred": copy(ideaRequest(IDEAS.filter(i => (S.starred || {})[i.id])), "Copied. Paste it in the project chat."); break;
    case "box-reset": UI.boxCat = "all"; UI.boxTag = ""; UI.boxSearch = ""; render(); break;
    case "box-search": UI.boxSearch = a.dataset.q; UI.boxCat = "all"; UI.boxTag = ""; location.hash = "#recipes"; break;
    case "people": S.people = Math.max(1, Math.min(20, S.people + Number(a.dataset.d))); persist(); render(); break;
    case "wk-prev": UI.weekStart = D.add(plannerWeek(), -7); render(); break;
    case "wk-next": UI.weekStart = D.add(plannerWeek(), 7); render(); break;
    case "wk-this": UI.weekStart = D.weekStart(D.today()); render(); break;
    case "serv": { const d = S.meals[a.dataset.key]; d.servings = Math.max(1, Math.min(40, d.servings + Number(a.dataset.d))); unapprove(); persist(); render(); break; }
    case "cooked": { const d = S.meals[a.dataset.key]; if (d) { d.cooked = a.checked; persist(); render(); } return; }
    case "clear-meal": delete S.meals[a.dataset.key]; unapprove(); persist(); render(); break;
    case "move": { const { iso, slot } = splitKey(a.dataset.key); moveMeal(a.dataset.key, mkey(D.iso(D.add(D.parse(iso), Number(a.dataset.d))), slot)); break; }
    case "surprise": { const k = a.dataset.key, r = pickFor(k); if (r) { setMeal(k, r.id); persist(); render(); toast(`${r.emoji} ${r.title} for ${slotLabel(k)}`); } else toast("No recipes suit that meal yet"); break; }
    case "add-to-week": {
      const ws = plannerWeek(), r = byId[id]; let placed = null;
      const order = [...suits(r), ...SLOTS.map(x => x.k)].filter((v, i, arr) => arr.indexOf(v) === i);
      outer: for (const pastOk of [false, true]) for (const slot of order) for (let i = 0; i < 7; i++) {
        const d = D.add(ws, i), k = mkey(D.iso(d), slot);
        if (!S.meals[k] && (pastOk || d >= D.today())) { placed = k; break outer; }
      }
      if (!placed) { toast("Every spot this week is taken"); break; }
      S.slotsOn[splitKey(placed).slot] = true;
      setMeal(placed, id); persist(); render(); toast(`Added: ${slotLabel(placed)}`); break;
    }
    case "fill-week": {
      const ws = plannerWeek(); let n = 0;
      for (let i = 0; i < 7; i++) {
        const d = D.add(ws, i); if (d < D.today()) continue;
        for (const sl of slotsOn()) { if (sl.extra) continue; const k = mkey(D.iso(d), sl.k); if (!S.meals[k]) { const r = pickFor(k); if (r) { setMeal(k, r.id); n++; } } }
      }
      persist(); render(); toast(n ? `Filled ${n} meal${n > 1 ? "s" : ""}. Swap any you don't fancy.` : "Nothing left to fill this week"); break;
    }
    case "clear-week": {
      const ws = plannerWeek();
      if (!confirm("Clear every meal in this week?")) break;
      for (let i = 0; i < 7; i++) for (const sl of SLOTS) delete S.meals[mkey(D.iso(D.add(ws, i)), sl.k)];
      unapprove(); persist(); render(); break;
    }
    case "shop-week": { const ws = plannerWeek(); Object.assign(S, { range: "custom", from: D.iso(ws), to: D.iso(D.add(ws, 6)) }); persist(); location.hash = "#shop"; break; }
    case "range": S.range = a.dataset.k; if (S.range === "custom" && !S.from) { S.from = D.iso(D.today()); S.to = D.iso(D.add(D.today(), 6)); } unapprove(); persist(); render(); break;
    case "have": { S.have[a.dataset.k] = a.checked; unapprove(); persist(); render(); return; }
    case "always": {
      const k = a.dataset.k;
      if (S.always[k]) { delete S.always[k]; delete S.have[k]; } else { S.always[k] = true; delete S.have[k]; }
      unapprove(); persist(); render(); break;
    }
    case "rm-extra": S.extras = S.extras.filter(x => x.item !== a.dataset.k); unapprove(); persist(); render(); break;
    case "approve": {
      const rng = shopRange(S);
      const items = buildList(S, R).filter(x => !x.have).map(x => ({ item: x.item, qty: Math.round(x.qty * 100) / 100, unit: x.unit, display: x.display, aisle: x.aisle, from: x.from.map(f => f.title) }));
      S.approved = { at: new Date().toLocaleString("en-NZ", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }), range: `${D.fmt(rng.from)}–${D.fmt(rng.to)}`, items };
      persist(); render(); toast("Approved. Ask Claude to fill the New World cart."); break;
    }
    case "unapprove": S.approved = null; persist(); render(); break;
    case "copy-list": copy(listText(buildList(S, R)), "List copied"); break;
    case "copy-claude": copy(approvedText() + "\n\nPlease fill my New World cart with this list (add to cart only, don't check out).", "Copied. Paste it in the project chat."); break;
    case "download-list": download("norwood-shopping-list.txt", `Norwood Recipes shopping list: ${shopRange(S).label}\n\n` + listText(buildList(S, R)), "text/plain"); break;
    case "print": window.print(); break;
    case "export-json": download("norwood-recipes.json", JSON.stringify(S, null, 2), "application/json"); break;
    case "reset-all":
      if (confirm("Clear your plan, shopping list and added recipes, and start again?")) { S = defaultState(); persist(); render(); }
      break;
  }
});

document.addEventListener("input", e => {
  const t = e.target, k = t.dataset.input;
  if (k === "box-search" || k === "idea-search") {
    UI[k === "box-search" ? "boxSearch" : "ideaSearch"] = t.value;
    const pos = t.selectionStart; render();
    const n = document.querySelector(`[data-input="${k}"]`); n.focus(); n.setSelectionRange(pos, pos);
  }
});

document.addEventListener("change", e => {
  const t = e.target, k = t.dataset.change;
  if (!k) return;
  if (k === "set-meal" && t.value) { setMeal(t.dataset.key, t.value); persist(); render(); }
  if (k === "slot-on") { S.slotsOn[t.dataset.k] = t.checked; persist(); render(); }
  if (k === "box-tag") { UI.boxTag = t.value; render(); }
  if (k === "idea-chef") { UI.ideaChef = t.value; render(); }
  if (k === "idea-sort") { UI.ideaSort = t.value; render(); }
  if (k === "idea-starred") { UI.ideaStarred = t.checked; render(); }
  if (k === "from" || k === "to") { S[k] = t.value || null; unapprove(); persist(); render(); }
  if (k === "hide-starters") { S.hideStarters = t.checked; persist(); render(); }
  if (k === "import") {
    const f = t.files[0]; if (!f) return;
    f.text().then(txt => {
      try { const obj = JSON.parse(txt); if (!obj.meals && !obj.dinners) throw 0; localStorage.setItem(STORE_KEY, JSON.stringify(obj)); S = loadState(); render(); toast("Loaded."); }
      catch (err) { alert("That file doesn't look like a Norwood Recipes backup."); }
    });
  }
});

document.addEventListener("submit", e => {
  const f = e.target, kind = f.dataset.form;
  if (!kind) return;
  e.preventDefault();
  const fd = new FormData(f);
  if (kind === "extra") {
    const item = String(fd.get("item") || "").trim(); if (!item) return;
    S.extras = (S.extras || []).filter(x => x.item !== item).concat({ item, aisle: fd.get("aisle") || "other" });
    unapprove(); persist(); render(); toast("Added to the list");
  }
  if (kind === "recipe") {
    const title = String(fd.get("title") || "").trim(); if (!title) return;
    const oldId = f.dataset.id;
    let id = oldId || slug(title);
    if (!oldId) { const base = id; let n = 2; while (byId[id]) id = `${base}-${n++}`; }
    const url = String(fd.get("sourceUrl") || "").trim();
    const rec = {
      id, title, cat: fd.get("cat"), emoji: String(fd.get("emoji") || "🍽️").trim() || "🍽️",
      servings: Math.max(1, Number(fd.get("servings")) || 4), time: String(fd.get("time") || "").trim(),
      source: String(fd.get("source") || "").trim(), sourceUrl: /^https:\/\//.test(url) ? url : "",
      tags: String(fd.get("tags") || "").split(",").map(s => s.trim().toLowerCase()).filter(Boolean),
      ingredients: String(fd.get("ingredients") || "").split("\n").map(parseIngredient).filter(Boolean),
      method: String(fd.get("method") || "").split("\n").map(s => s.trim().replace(/^\d+[.)]\s*/, "")).filter(Boolean),
      notes: String(fd.get("notes") || "").trim(), addedAt: D.iso(D.today())
    };
    S.custom = (S.custom || []).filter(r => r.id !== oldId).concat(rec);
    unapprove(); persist(); recompute(); openRecipe(id); render(); toast(oldId ? "Recipe updated" : "Recipe added to the box");
  }
});

/* tooltips via delegation */
document.addEventListener("mousemove", e => {
  const t = e.target;
  if (t.closest && t.closest("[data-tipt]")) return; // calendar.js handles these
  const row = t.closest && t.closest("[data-tipi]");
  if (row) {
    const it = buildList(S, R).find(x => x.key === row.dataset.tipi);
    if (it && it.from.length) return showTip(e, `<div class="th">${esc(it.item)}</div>${it.from.map(f => `<div class="tr"><span>${f.emoji} ${esc(f.title)} <span class="muted">${D.fmt(f.date, { weekday: "short" })} ${esc(slotBy[f.slot].label.toLowerCase())}</span></span><b>${esc(f.amount)}</b></div>`).join("")}
      ${it.from.length > 1 ? `<div class="tr tot"><span>Total</span><b>${esc(it.display || "—")}</b></div>` : ""}`);
    return hideTip();
  }
  if (t.dataset && t.dataset.tiph) return showTip(e, esc(t.dataset.tiph));
  hideTip();
});
document.addEventListener("mouseleave", hideTip);

function openRecipe(id, serv) {
  if (!byId[id]) return;
  closeModal();
  UI.modalId = id; UI.modalServ = serv || null;
  const wrap = document.createElement("div");
  wrap.id = "modal"; wrap.dataset.kind = "recipe"; wrap.innerHTML = recipeModal(id, serv);
  document.body.appendChild(wrap);
  document.body.classList.add("noscroll");
  $(".modal .close").focus();
}
function openForm(id) {
  closeModal();
  const wrap = document.createElement("div");
  wrap.id = "modal"; wrap.dataset.kind = "form"; wrap.innerHTML = recipeForm(id);
  document.body.appendChild(wrap);
  document.body.classList.add("noscroll");
  $(".modal input[name=title]").focus();
}
function closeModal() { const m = $("#modal"); if (m) m.remove(); UI.modalId = null; UI.modalServ = null; document.body.classList.remove("noscroll"); }
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch (err) { download("norwood-recipes.txt", text, "text/plain"); toast("Copy isn't allowed here, so it downloaded instead"); }
}
function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

window.addEventListener("DOMContentLoaded", route);
