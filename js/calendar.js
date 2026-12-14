/* =====================================================================
   Norwood Recipes — interactive meal calendar
   Month grid of every planned meal, breakfast to dinner. Click a day to
   choose, change or tick off its meals; drag a meal to another day to
   move it (it keeps its meal time). Drop it on another meal to swap.
   ===================================================================== */

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

Object.assign(UI, {
  calMonth: null,      // first day of the month on show
  calDay: null,        // selected ISO date
  calSlot: "dinner",   // meal time the day panel is choosing for
  calCat: "all",
  calShowCooked: true,
  calPick: ""          // search inside the day panel
});

function calVisible(key) {
  const d = mealAt(key); if (!d) return false;
  const r = byId[d.id], { slot } = splitKey(key);
  if (!S.slotsOn[slot]) return false;
  if (UI.calCat !== "all" && r.cat !== UI.calCat) return false;
  if (!UI.calShowCooked && d.cooked) return false;
  return true;
}

function evChip(key) {
  if (!calVisible(key)) return "";
  const d = mealAt(key), r = byId[d.id], sl = slotBy[splitKey(key).slot];
  return `<div class="ev s-${sl.k} ${d.cooked ? "done" : ""}" draggable="true" data-meal="${key}" data-tipt="${key}" style="${cs(r)}">
    ${rpic(r, "ev-ph")}<span class="evt">${esc(r.title)}</span><span class="evn">×${d.servings}</span></div>`;
}

function dayCell(date, opts = {}) {
  const iso = D.iso(date), today = D.iso(D.today());
  const chips = SLOTS.map(sl => evChip(mkey(iso, sl.k))).filter(Boolean);
  const done = SLOTS.filter(sl => { const d = mealAt(mkey(iso, sl.k)); return d && d.cooked; }).length;
  const cls = ["day", opts.other ? "other" : "", iso === today ? "today" : "", iso === UI.calDay ? "sel" : "",
    date < D.today() ? "past" : "", !chips.length && date >= D.today() ? "open" : ""].join(" ");
  return `<div class="${cls}" data-act="pick-day" data-day="${iso}" data-drop="${iso}" tabindex="0" role="gridcell" aria-label="${D.fmtLong(date)}, ${chips.length} meals">
    <div class="dn"><span>${opts.showMonth || date.getUTCDate() === 1 ? D.fmt(date) : date.getUTCDate()}</span>${done ? `<span class="fz" title="${done} done">✓${done > 1 ? done : ""}</span>` : ""}</div>
    <div class="evs">${chips.join("")}</div>
    ${!chips.length && date >= D.today() ? `<div class="pk">＋ meals</div>` : ""}
  </div>`;
}

function monthGrid(month) {
  const first = D.make(D.year(month), D.month(month), 1);
  const gridStart = D.weekStart(first);
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = D.add(gridStart, i);
    if (i >= 35 && D.month(d) !== D.month(first)) break;
    cells.push(dayCell(d, { other: D.month(d) !== D.month(first) }));
  }
  return `<div class="cal-grid" role="grid">${WEEKDAYS.map(w => `<div class="wd">${w}</div>`).join("")}${cells.join("")}</div>`;
}

function weekStrip(days) {
  const s = D.weekStart(D.today());
  return `<div class="cal-grid strip14" role="grid">${WEEKDAYS.map(w => `<div class="wd">${w}</div>`).join("")}
    ${Array.from({ length: days }, (_, i) => dayCell(D.add(s, i), { showMonth: i === 0 })).join("")}</div>`;
}

function yearStrip() {
  const t = D.today(), cur = UI.calMonth, months = [];
  for (let i = -1; i < 12; i++) {
    const idx = D.month(t) - 1 + i;
    const m = D.make(D.year(t) + Math.floor(idx / 12), ((idx % 12) + 12) % 12 + 1, 1);
    const next = D.firstOfNextMonth(m);
    const n = mealsBetween(S, m, D.add(next, -1), R).filter(x => S.slotsOn[x.slot]).length;
    const cap = D.diff(next, m) * Math.max(1, slotsOn().length);
    months.push(`<button class="ym ${D.iso(m) === D.iso(cur) ? "on" : ""}" data-act="cal-goto" data-m="${D.iso(m)}">
      <b>${MONTHS[D.month(m) - 1]}</b><span>${n || "·"}</span><i style="--h:${Math.round(n / cap * 100)}%"></i></button>`);
  }
  return `<div class="yearstrip" aria-label="Jump to month">${months.join("")}</div>`;
}

function dayPanel() {
  const iso = UI.calDay;
  if (!iso) return `<div class="panel-empty"><div class="em huge">🗓️</div><p>Click any day to plan its meals.<br>Drag a meal to another day to move it.</p></div>`;
  const date = D.parse(iso), note = MONTH_NOTES[D.month(date)];
  if (!S.slotsOn[UI.calSlot]) UI.calSlot = (slotsOn().find(x => !x.extra) || slotsOn()[0] || SLOTS[4]).k;
  const slot = UI.calSlot, cur = mealAt(mkey(iso, slot));
  const q = UI.calPick.toLowerCase().trim();
  const match = x => !q || [x.title, ...x.tags, ...x.ingredients.map(i => i.item)].join(" ").toLowerCase().includes(q);
  const fit = R.filter(x => suitsSlot(x, slot) && match(x)), rest = R.filter(x => !suitsSlot(x, slot) && match(x));
  const chip = x => `<button class="chip ${cur && cur.id === x.id ? "mine" : ""}" data-act="cal-set" data-id="${esc(x.id)}" data-key="${mkey(iso, slot)}" style="${cs(x)}">${rpic(x, "chip-ph")}${esc(x.title)}</button>`;
  return `
    <div class="dp-h"><div><div class="eyebrow">${note.season}${iso === D.iso(D.today()) ? " · today" : ""}</div><h2>${D.fmtLong(date)}</h2></div>
      <button class="icon-btn" data-act="cal-close" aria-label="Close day">✕</button></div>
    <ul class="dp-tasks">${slotsOn().map(sl => {
      const key = mkey(iso, sl.k), d = mealAt(key), r = d && byId[d.id];
      if (!r) return `<li class="dpt empty-slot ${slot === sl.k ? "picking" : ""}" data-drop-key="${key}" style="--c:var(--line-2)">
          <button class="dp-slot" data-act="cal-slot" data-k="${sl.k}"><span class="ti">${sl.emoji}</span><span><b>${sl.label}</b><span class="muted">${slot === sl.k ? "choose below ↓" : "nothing planned · click to choose"}</span></span></button></li>`;
      return `<li class="dpt ${d.cooked ? "done" : ""} ${slot === sl.k ? "picking" : ""}" draggable="true" data-meal="${key}" data-drop-key="${key}" style="${cs(r)}">
        <label class="dpl"><input type="checkbox" data-act="cooked" data-key="${key}" ${d.cooked ? "checked" : ""}>
          ${rpic(r, "thumb")}
          <span><span class="muted">${sl.emoji} ${sl.label}</span><b>${esc(r.title)}</b></span></label>
        <div class="dp-act"><div class="stepper"><button data-act="serv" data-key="${key}" data-d="-1">−</button><output>${d.servings}</output><button data-act="serv" data-key="${key}" data-d="1">+</button></div>
          <button data-act="open-recipe" data-id="${esc(r.id)}" data-serv="${d.servings}">📖 Recipe</button>
          <button data-act="cal-slot" data-k="${sl.k}">Swap</button>
          <button data-act="nudge" data-key="${key}" data-d="-1">−1 day</button>
          <button data-act="nudge" data-key="${key}" data-d="1">+1 day</button>
          <button class="skip" data-act="clear-meal" data-key="${key}">Remove</button></div>
      </li>`;
    }).join("")}</ul>
    <h3 class="sub">${cur ? "Swap" : "Choose"} ${esc(slotBy[slot].label.toLowerCase())}</h3>
    <div class="seg slotseg">${slotsOn().map(sl => `<button class="${slot === sl.k ? "on" : ""}" data-act="cal-slot" data-k="${sl.k}" title="${sl.label}">${sl.emoji} ${sl.short}</button>`).join("")}</div>
    <div class="actions" style="margin-top:8px"><input class="search dsearch" type="search" placeholder="Search recipes or ingredients…" value="${esc(UI.calPick)}" data-cal-search="1">
      <button class="btn small" data-act="surprise" data-key="${mkey(iso, slot)}">🎲 Surprise me</button></div>
    ${fit.length ? `<div class="pick-list" style="margin-top:8px">${fit.map(chip).join("")}</div>` : `<p class="empty">No recipes ${q ? "match" : "suit " + esc(slotBy[slot].label.toLowerCase()) + " yet"}.</p>`}
    ${rest.length ? `<details class="tips"><summary>Other recipes (${rest.length})</summary><div class="pick-list" style="margin-top:8px">${rest.map(chip).join("")}</div></details>` : ""}`;
}

function calendarBlock() {
  if (!UI.calMonth) { const t = D.today(); UI.calMonth = D.make(D.year(t), D.month(t), 1); }
  const m = UI.calMonth;
  return `
  <section class="card cal-card">
    <div class="cal-top">
      <div class="cal-nav">
        <button class="icon-btn big" data-act="cal-prev" aria-label="Previous month">◀</button>
        <h2 class="cal-title">${MONTHS_LONG[D.month(m) - 1]} <span>${D.year(m)}</span></h2>
        <button class="icon-btn big" data-act="cal-next" aria-label="Next month">▶</button>
        <button class="btn ghost small" data-act="cal-today">Today</button>
      </div>
      <div class="cal-filters">
        ${SLOTS.map(sl => `<button class="ftog ${S.slotsOn[sl.k] ? "on" : ""}" data-act="cal-slot-toggle" data-k="${sl.k}" aria-pressed="${S.slotsOn[sl.k]}" title="Show ${sl.label}">${sl.emoji} ${sl.short}</button>`).join("")}
        <button class="ftog ${UI.calShowCooked ? "on" : ""}" data-act="cal-cooked" aria-pressed="${UI.calShowCooked}">✓ Done</button>
        <select data-change="cal-cat" aria-label="Show one kind"><option value="all">All kinds</option>
          ${Object.entries(CATEGORIES).map(([k, v]) => `<option value="${k}" ${UI.calCat === k ? "selected" : ""}>${v.label}</option>`).join("")}</select>
      </div>
    </div>
    ${yearStrip()}
    <div class="cal-body">
      <div class="cal-main">${monthGrid(m)}</div>
      <aside class="day-panel" id="day-panel">${dayPanel()}</aside>
    </div>
    <div class="cal-legend">
      ${SLOTS.map(sl => `<span>${sl.emoji} ${sl.label}</span>`).join("")}<span>chip colour = kind · ×4 = servings</span>
      <span>Drag a meal to another day (it keeps its meal time), or onto a spot in the day panel to change the time. Drop on a taken spot to swap.</span>
    </div>
  </section>`;
}

/* rotation timeline: when each recipe was or will be eaten, 8 weeks back to 8 weeks ahead */
function rotation() {
  const t = D.today(), start = D.add(D.weekStart(t), -56), end = D.add(D.weekStart(t), 63), span = D.diff(end, start);
  const ms = mealsBetween(S, start, D.add(end, -1), R).filter(m => S.slotsOn[m.slot]);
  const used = R.filter(r => ms.some(m => m.id === r.id));
  if (!used.length) return `<p class="empty">Plan a few meals to see how often each recipe comes round.</p>`;
  const W = 1100, L = 260, top = 26, rh = 26;
  const xs = d => L + D.diff(d, start) / span * (W - L - 10);
  let rows = "", y = top;
  used.forEach(r => {
    rows += `<g class="grow-row"><rect x="0" y="${y}" width="${W}" height="${rh}" class="rowbg"/><text x="10" y="${y + rh / 2 + 4}" class="rl">${r.emoji} ${esc(r.title.length > 32 ? r.title.slice(0, 31) + "…" : r.title)}</text>`;
    ms.filter(m => m.id === r.id).forEach(m => {
      const x = xs(m.date);
      rows += `<circle cx="${x}" cy="${y + rh / 2}" r="7" fill="${m.cooked || m.date < t ? catOf(r).color : "#ffffff"}" stroke="${catOf(r).color}" stroke-width="2.5"
        data-tiph="${esc(`${D.fmtLong(m.date)} ${slotBy[m.slot].label}: ${r.title} for ${m.servings}${m.cooked ? " (done)" : ""}`)}" data-act="cal-jump" data-day="${m.iso}" data-k="${m.slot}" style="cursor:pointer"/>`;
    });
    rows += `</g>`; y += rh;
  });
  const H = y + 10;
  let grid = "";
  for (let d = start; d <= end; d = D.add(d, 7)) grid += `<line x1="${xs(d)}" x2="${xs(d)}" y1="${top}" y2="${H}" class="grid"/><text x="${xs(d) + 3}" y="${top - 8}" class="ax">${D.fmt(d)}</text>`;
  const tx = xs(t);
  return `<div class="gantt-scroll"><svg viewBox="0 0 ${W} ${H + 8}" width="100%" style="min-width:900px" class="gantt">${grid}${rows}
    <line x1="${tx}" x2="${tx}" y1="${top - 2}" y2="${H}" class="today"/><text x="${tx + 3}" y="${H + 6}" class="ax today-t">today</text></svg></div>`;
}

function viewPlan() {
  const ahead = mealsBetween(S, D.today(), D.add(D.today(), 365), R).filter(m => S.slotsOn[m.slot]);
  return `
  <section class="page-h">
    <h1>Meal calendar</h1>
    <p class="lede">Every meal on the plan, breakfast to dinner, day by day. Click a day to choose or change its meals, set how many each feeds, or tick them off.
      Plans changed? Drag a meal onto another day.</p>
    <div class="actions">
      <button class="btn" data-act="ics" ${ahead.length ? "" : "disabled"}>📆 Add meals to my calendar (.ics)</button>
      <button class="btn ghost" data-act="print">🖨️ Print</button>
    </div>
  </section>
  ${calendarBlock()}
  <section class="card gantt-card">
    <div class="card-h"><h2>Recipe rotation</h2><span class="muted">8 weeks back to 8 weeks ahead · filled dot = eaten, hollow = planned · click a dot to open that day</span></div>
    ${rotation()}</section>`;
}

/* ---------------------------- interaction --------------------------- */
document.addEventListener("click", e => {
  const a = e.target.closest("[data-act]");
  if (!a) return;
  switch (a.dataset.act) {
    case "pick-day": {
      UI.calDay = a.dataset.day; UI.calPick = "";
      const d = D.parse(UI.calDay);
      // start the chooser on the first empty main meal of that day
      const empty = slotsOn().find(sl => !sl.extra && !mealAt(mkey(UI.calDay, sl.k)));
      if (empty) UI.calSlot = empty.k;
      if (UI.view !== "plan") { UI.calMonth = D.make(D.year(d), D.month(d), 1); location.hash = "#plan"; return; }
      if (D.month(d) !== D.month(UI.calMonth)) UI.calMonth = D.make(D.year(d), D.month(d), 1);
      render(); break;
    }
    case "cal-jump": { const d = D.parse(a.dataset.day); UI.calDay = a.dataset.day; UI.calSlot = a.dataset.k || UI.calSlot; UI.calMonth = D.make(D.year(d), D.month(d), 1); render(); document.getElementById("day-panel").scrollIntoView({ behavior: "smooth", block: "center" }); break; }
    case "cal-prev": UI.calMonth = D.make(D.year(UI.calMonth) - (D.month(UI.calMonth) === 1 ? 1 : 0), D.month(UI.calMonth) === 1 ? 12 : D.month(UI.calMonth) - 1, 1); render(); break;
    case "cal-next": UI.calMonth = D.firstOfNextMonth(UI.calMonth); render(); break;
    case "cal-today": { const t = D.today(); UI.calMonth = D.make(D.year(t), D.month(t), 1); UI.calDay = D.iso(t); render(); break; }
    case "cal-goto": UI.calMonth = D.parse(a.dataset.m); render(); break;
    case "cal-cooked": UI.calShowCooked = !UI.calShowCooked; render(); break;
    case "cal-slot-toggle": S.slotsOn[a.dataset.k] = !S.slotsOn[a.dataset.k]; persist(); render(); break;
    case "cal-slot": UI.calSlot = a.dataset.k; UI.calPick = ""; render(); break;
    case "cal-close": UI.calDay = null; render(); break;
    case "cal-set": { const r = byId[a.dataset.id]; setMeal(a.dataset.key, a.dataset.id); persist(); render(); toast(`${r.emoji} ${r.title} for ${slotLabel(a.dataset.key)}`); break; }
    case "nudge": { const { iso, slot } = splitKey(a.dataset.key); moveMeal(a.dataset.key, mkey(D.iso(D.add(D.parse(iso), Number(a.dataset.d))), slot)); break; }
    case "ics": download("norwood-meals.ics", icsFor(mealsBetween(S, D.today(), D.add(D.today(), 365), R).filter(m => S.slotsOn[m.slot])), "text/calendar"); break;
  }
});

document.addEventListener("change", e => { if (e.target.dataset.change === "cal-cat") { UI.calCat = e.target.value; render(); } });
document.addEventListener("input", e => {
  if (!e.target.dataset.calSearch) return;
  UI.calPick = e.target.value;
  const pos = e.target.selectionStart;
  const panel = document.getElementById("day-panel"); if (!panel) return;
  panel.innerHTML = dayPanel();
  const n = panel.querySelector("[data-cal-search]"); n.focus(); n.setSelectionRange(pos, pos);
});

/* drag & drop: works on calendar chips, planner rows and the day panel.
   Drop on a meal spot (data-drop-key) to move to exactly that day and time;
   drop on a day (data-drop) to move to that day at the same meal time. */
let dragKey = null;
function dropTarget(e) {
  if (!e.target.closest) return null;
  const exact = e.target.closest("[data-drop-key]");
  if (exact) return { el: exact, key: exact.dataset.dropKey };
  const day = e.target.closest("[data-drop]");
  if (day && dragKey) return { el: day, key: mkey(day.dataset.drop, splitKey(dragKey).slot) };
  return null;
}
document.addEventListener("dragstart", e => {
  const ev = e.target.closest && e.target.closest("[data-meal]");
  if (!ev) return;
  dragKey = ev.dataset.meal;
  e.dataTransfer.effectAllowed = "move";
  e.dataTransfer.setData("text/plain", dragKey);
  ev.classList.add("dragging"); document.body.classList.add("is-dragging"); hideTip();
});
document.addEventListener("dragend", () => {
  dragKey = null; document.body.classList.remove("is-dragging");
  document.querySelectorAll(".drop-over,.dragging").forEach(n => n.classList.remove("drop-over", "dragging"));
});
document.addEventListener("dragover", e => {
  if (!dragKey) return;
  const t = dropTarget(e); if (!t) return;
  e.preventDefault(); e.dataTransfer.dropEffect = "move";
  document.querySelectorAll(".drop-over").forEach(n => n !== t.el && n.classList.remove("drop-over"));
  t.el.classList.add("drop-over");
});
document.addEventListener("drop", e => {
  if (!dragKey) return;
  const t = dropTarget(e); if (!t) return;
  e.preventDefault();
  const k = dragKey; dragKey = null;
  moveMeal(k, t.key);
});

document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.classList && e.target.classList.contains("day")) e.target.click();
});

/* tooltips for calendar chips */
document.addEventListener("mousemove", e => {
  const chip = e.target.closest && e.target.closest("[data-tipt]");
  if (!chip || dragKey) return;
  const d = mealAt(chip.dataset.tipt); if (!d) return;
  const r = byId[d.id], sl = slotBy[splitKey(chip.dataset.tipt).slot];
  showTip(e, `<div class="th">${sl.emoji} ${sl.label}: ${r.emoji} ${esc(r.title)}</div><div class="tr"><span>For</span><b>${d.servings}</b></div>${r.time ? `<div class="tr"><span>Time</span><b>${esc(r.time)}</b></div>` : ""}${d.cooked ? `<div class="muted">✓ done</div>` : ""}<div class="muted">Drag to another day · click the day for options</div>`);
}, true);
