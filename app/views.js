// HomeLedger views — one hash-routed page per section. State lives in
// localStorage (key "homeledger-v1") so every control the visitor uses —
// adding a transaction, ticking a bill paid, nudging a goal, moving a budget
// — sticks between visits; "Reset demo data" restores the November figures.
import {
  HOUSEHOLD, CATEGORIES, MONTHS, TRANSACTIONS, OCTOBER_TOTALS,
  BILLS, GOALS, PLAN_RULE, fmt, fmt0,
} from "./data.js";
import { drawDonut, drawBars } from "./charts.js";

const LS_KEY = "homeledger-v1";

function seedState() {
  return {
    month: "2026-11",
    tx: structuredClone(TRANSACTIONS),
    bills: structuredClone(BILLS),
    goals: structuredClone(GOALS),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    // The Riveras' own split: 58 / 22 / 20 (needs run high with Austin rent).
    plan: { needs: 58, wants: 22, savings: 20 },
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return seedState();
    const s = JSON.parse(raw);
    if (!s.tx || !s.bills || !s.goals || !s.budgets) return seedState();
    return s;
  } catch {
    return seedState();
  }
}
export function saveState(s) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch { /* private mode */ }
}
export function resetState() {
  localStorage.removeItem(LS_KEY);
  return seedState();
}

const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

function monthTx(state) {
  if (state.month === "2026-10") {
    // October is a closed month: rebuild its transactions from the recorded
    // per-category totals so the month switcher shows real October figures.
    return Object.entries(OCTOBER_TOTALS.byCategory).map(([category, amount], i) => ({
      id: "oct-" + category,
      date: "2026-10-15",
      merchant: "October total — " + (catById[category]?.label || category),
      category,
      amount,
      note: "Closed month, category total",
    }));
  }
  return state.tx.filter((t) => t.date.startsWith(state.month));
}
function spentByCat(state) {
  const out = {};
  for (const t of monthTx(state)) out[t.category] = (out[t.category] || 0) + t.amount;
  return out;
}
function totalSpent(state) {
  return monthTx(state).reduce((s, t) => s + t.amount, 0);
}
function monthLabel(state) {
  return (MONTHS.find((m) => m.id === state.month) || MONTHS[1]).label;
}
function budgetRows(state) {
  const spent = spentByCat(state);
  return CATEGORIES.map((c) => {
    const budget = state.budgets[c.id] ?? c.budget;
    const used = spent[c.id] || 0;
    return { ...c, budget, used, left: budget - used, pct: budget > 0 ? (used / budget) * 100 : 0 };
  });
}
function barClass(pct) { return pct >= 100 ? "over" : pct >= 85 ? "warn" : ""; }
function statusPill(pct) {
  if (pct >= 100) return '<span class="pill over">Over budget</span>';
  if (pct >= 85) return '<span class="pill warn">Almost there</span>';
  return '<span class="pill">On track</span>';
}

function txTable(rows, { showDelete = false, onDelete = null } = {}) {
  if (!rows.length) return '<p class="empty">No transactions match. Try clearing the filters.</p>';
  return `<table><thead><tr><th>Date</th><th>Where</th><th class="hide-phone">Category</th><th class="num">Amount</th>${showDelete ? "<th></th>" : ""}</tr></thead><tbody>` +
    rows.map((t) => {
      const c = catById[t.category] || { label: t.category, color: "#999" };
      return `<tr><td>${t.date.slice(5)}</td><td><b>${esc(t.merchant)}</b>${t.note ? `<br><span class="muted small">${esc(t.note)}</span>` : ""}</td>` +
        `<td class="hide-phone"><span class="cat-dot" style="background:${c.color}"></span>${c.label}</td>` +
        `<td class="num">${fmt(t.amount)}</td>` +
        (showDelete ? `<td><button class="icon-btn" type="button" data-del="${t.id}" aria-label="Delete ${esc(t.merchant)}">✕</button></td>` : "") +
        `</tr>`;
    }).join("") + `</tbody></table>`;
}

function budgetBarRow(r) {
  return `<div class="budget-row">
    <div class="row-top"><b><span class="cat-dot" style="background:${r.color}"></span>${r.label}</b><span>${fmt(r.used)} of ${fmt0(r.budget)}</span></div>
    <div class="bar"><i class="${barClass(r.pct)}" style="width:${Math.min(100, r.pct)}%"></i></div>
    <div class="row-sub"><span>${Math.round(r.pct)}% used</span><span>${r.left >= 0 ? fmt(r.left) + " left" : fmt(-r.left) + " over"}</span></div>
  </div>`;
}

// ---------------- Dashboard ----------------
function viewDashboard(state) {
  const spent = totalSpent(state);
  const income = HOUSEHOLD.incomeMonthly;
  const saved = income - spent;
  const rows = budgetRows(state);
  const spentCat = spentByCat(state);
  const slices = CATEGORIES.map((c) => ({ label: c.label, color: c.color, value: spentCat[c.id] || 0 }))
    .filter((s) => s.value > 0).sort((a, b) => b.value - a.value);
  const recent = [...monthTx(state)].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const topGoal = [...state.goals].sort((a, b) => (b.saved / b.target) - (a.saved / a.target))[0];

  return `
  <div class="page-head">
    <h1>November at a glance</h1>
    <p>${HOUSEHOLD.name} — ${HOUSEHOLD.members}, ${HOUSEHOLD.city}. Take-home pay ${fmt0(income)} a month. Here's where November stands with four days left in the month.</p>
  </div>
  <div class="grid grid-4">
    <div class="card stat"><div class="label">Take-home pay</div><div class="value">${fmt0(income)}</div><div class="sub">Maya ${fmt0(3900)} + Daniel ${fmt0(2500)}</div></div>
    <div class="card stat"><div class="label">Spent so far</div><div class="value">${fmt(spent)}</div><div class="sub">${fmt0(spent / 26)} a day, Nov 1–26</div></div>
    <div class="card stat"><div class="label">Left to spend</div><div class="value ${saved >= 0 ? "pos" : "neg"}">${fmt(saved)}</div><div class="sub">${Math.round((saved / income) * 100)}% of pay unspent</div></div>
    <div class="card stat"><div class="label">Bills still due</div><div class="value">${fmt0(unpaidTotal)}</div><div class="sub">${unpaid.length} of ${state.bills.length} bills unpaid</div></div>
  </div>
  <div class="grid grid-main" style="margin-top:1rem">
    <div class="card">
      <h2>Where the money went <a class="more" href="#/transactions">All transactions &rarr;</a></h2>
      <div class="chart-wrap">
        <canvas id="donut" width="220" height="220" role="img" aria-label="Donut chart of November spending by category"></canvas>
        <ul class="legend-list">
          ${slices.map((s) => `<li><span><span class="swatch" style="background:${s.color}"></span>${s.label}</span><b>${fmt(s.value)}</b></li>`).join("")}
        </ul>
      </div>
      <p class="small muted" style="margin-top:.6rem">Housing is the fixed ${fmt0(1850)} rent. Groceries are the biggest moving cost at ${fmt(spentCat.groceries || 0)} — Thanksgiving week pushed them up.</p>
    </div>
    <div class="card">
      <h2>Budgets this month <a class="more" href="#/budgets">Adjust &rarr;</a></h2>
      ${rows.map(budgetBarRow).join("")}
    </div>
  </div>
  <div class="grid grid-2" style="margin-top:1rem">
    <div class="card">
      <h2>October vs November</h2>
      <canvas id="bars" role="img" aria-label="Bar chart comparing October and November spending per category"></canvas>
      <p class="small muted">November is tracking ${fmt(totalSpent(state) - OCTOBER_TOTALS.spent)} ${totalSpent(state) > OCTOBER_TOTALS.spent ? "above" : "below"} October's ${fmt(OCTOBER_TOTALS.spent)} — mostly the Thanksgiving grocery run.</p>
    </div>
    <div>
      <div class="card">
        <h2>Top savings goal</h2>
        <p><b>${topGoal.emoji} ${esc(topGoal.name)}</b> — ${fmt(topGoal.saved)} of ${fmt0(topGoal.target)} (${Math.round((topGoal.saved / topGoal.target) * 100)}%)</p>
        <div class="bar"><i style="width:${Math.min(100, (topGoal.saved / topGoal.target) * 100)}%"></i></div>
        <p class="small muted" style="margin-top:.4rem">${esc(topGoal.note)} <a href="#/goals">See all goals &rarr;</a></p>
      </div>
      <div class="card" style="margin-top:1rem">
        <h2>Recent spending</h2>
        ${txTable(recent)}
      </div>
      <div style="margin-top:1rem"><button class="btn ghost small" id="reset-demo" type="button">Reset demo data</button>
      <span class="small muted">Restores the original November figures.</span></div>
    </div>
  </div>`;
}

function afterDashboard(state) {
  const spent = totalSpent(state);
  const spentCat = spentByCat(state);
  const slices = CATEGORIES.map((c) => ({ label: c.label, color: c.color, value: spentCat[c.id] || 0 }))
    .filter((s) => s.value > 0).sort((a, b) => b.value - a.value);
  drawDonut(document.getElementById("donut"), slices, { centerTop: fmt0(spent), centerBottom: "spent in Nov" });
  const rows = CATEGORIES.map((c) => ({
    label: c.label, color: c.color,
    a: OCTOBER_TOTALS.byCategory[c.id] || 0, b: spentCat[c.id] || 0,
  }));
  drawBars(document.getElementById("bars"), rows);
  document.getElementById("reset-demo").addEventListener("click", () => {
    state = resetState();
    saveState(state);
    render();
  });
}

// ---------------- Transactions ----------------
function viewTransactions(state, params) {
  const q = (params.get("q") || "").toLowerCase();
  const cat = params.get("cat") || "";
  let rows = [...monthTx(state)].sort((a, b) => b.date.localeCompare(a.date) || a.merchant.localeCompare(b.merchant));
  if (cat) rows = rows.filter((t) => t.category === cat);
  if (q) rows = rows.filter((t) => (t.merchant + " " + (t.note || "")).toLowerCase().includes(q));
  const total = rows.reduce((s, t) => s + t.amount, 0);
  return `
  <div class="page-head">
    <h1>Transactions — ${monthLabel(state)}</h1>
    <p>${rows.length} transactions, ${fmt(total)} in total. Add one below — it saves in your browser and updates the dashboard, budgets and charts at once.</p>
  </div>
  <div class="card">
    <div class="toolbar">
      <div class="field"><label for="f-q">Search</label><input id="f-q" type="search" placeholder="e.g. HEB, gas, tacos" value="${esc(params.get("q") || "")}"></div>
      <div class="field"><label for="f-cat">Category</label><select id="f-cat">
        <option value="">All categories</option>
        ${CATEGORIES.map((c) => `<option value="${c.id}" ${cat === c.id ? "selected" : ""}>${c.label}</option>`).join("")}
      </select></div>
      <button class="btn small" id="apply-filters" type="button">Filter</button>
      <a class="btn ghost small" href="#/transactions">Clear</a>
    </div>
    ${txTable(rows, { showDelete: true })}
  </div>
  <div class="card" style="margin-top:1rem">
    <h2>Add a transaction</h2>
    <form id="add-tx">
      <div class="form-row">
        <div class="field"><label for="tx-date">Date</label><input id="tx-date" type="date" value="2026-11-26" required></div>
        <div class="field"><label for="tx-amount">Amount ($)</label><input id="tx-amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
      </div>
      <div class="form-row">
        <div class="field"><label for="tx-merchant">Where</label><input id="tx-merchant" type="text" placeholder="e.g. HEB Grocery" maxlength="80" required></div>
        <div class="field"><label for="tx-cat">Category</label><select id="tx-cat">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join("")}</select></div>
      </div>
      <div class="field"><label for="tx-note">Note (optional)</label><input id="tx-note" type="text" placeholder="What was it for?" maxlength="120"></div>
      <div class="btn-row"><button class="btn" type="submit">Add transaction</button><span class="small muted" id="tx-msg"></span></div>
    </form>
  </div>`;
}

function afterTransactions(state) {
  const go = () => {
    const q = document.getElementById("f-q").value.trim();
    const cat = document.getElementById("f-cat").value;
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (cat) p.set("cat", cat);
    location.hash = "#/transactions" + (p.toString() ? "?" + p.toString() : "");
  };
  document.getElementById("apply-filters").addEventListener("click", go);
  document.getElementById("f-q").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } });
  document.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => {
    state.tx = state.tx.filter((t) => t.id !== b.dataset.del);
    saveState(state);
    render();
  }));
  document.getElementById("add-tx").addEventListener("submit", (e) => {
    e.preventDefault();
    const amount = Number(document.getElementById("tx-amount").value);
    const merchant = document.getElementById("tx-merchant").value.trim();
    if (!amount || amount <= 0 || !merchant) return;
    state.tx.push({
      id: "u" + Date.now(),
      date: document.getElementById("tx-date").value || "2026-11-26",
      merchant,
      category: document.getElementById("tx-cat").value,
      amount: Math.round(amount * 100) / 100,
      note: document.getElementById("tx-note").value.trim(),
    });
    saveState(state);
    document.getElementById("tx-msg").textContent = "Added — dashboard and budgets updated.";
    render();
  });
}

// ---------------- Budgets ----------------
function viewBudgets(state) {
  const rows = budgetRows(state);
  const totalBudget = rows.reduce((s, r) => s + r.budget, 0);
  const totalUsed = rows.reduce((s, r) => s + r.used, 0);
  const over = rows.filter((r) => r.pct >= 100);
  return `
  <div class="page-head">
    <h1>Monthly budgets</h1>
    <p>The Riveras budget ${fmt0(totalBudget)} of their ${fmt0(HOUSEHOLD.incomeMonthly)} take-home pay across ten categories and keep the rest for savings. ${fmt(totalUsed)} spent so far in November. ${over.length ? `<b class="neg">${over.map((r) => r.label).join(", ")} ${over.length === 1 ? "is" : "are"} over budget.</b>` : "Nothing is over budget yet."}</p>
  </div>
  <div class="grid grid-main">
    <div class="card">
      <h2>Budgets vs actual</h2>
      ${rows.map(budgetBarRow).join("")}
      <p class="small muted" style="margin-top:.6rem">Budgets are monthly caps the household sets together at the start of the month. Change a cap on the right and the bars move immediately.</p>
    </div>
    <div class="card">
      <h2>Set the caps</h2>
      <form id="budget-form">
        ${rows.map((r) => `
        <div class="field"><label for="b-${r.id}">${r.label} — spent ${fmt(r.used)} ${statusPill(r.pct)}</label>
        <input id="b-${r.id}" name="${r.id}" type="number" min="0" step="1" value="${r.budget}"></div>`).join("")}
        <div class="btn-row"><button class="btn" type="submit">Save budgets</button><span class="small muted" id="budget-msg"></span></div>
      </form>
      <div class="callout green" style="margin-top:1rem">
        <b>How the Riveras set theirs:</b> fixed costs first (rent, utilities, insurance), then groceries from last month's average, then a fun cap they actually stick to — ${fmt0(240)} a month, about one family outing a week.
      </div>
    </div>
  </div>`;
}

function afterBudgets(state) {
  document.getElementById("budget-form").addEventListener("submit", (e) => {
    e.preventDefault();
    for (const c of CATEGORIES) {
      const v = Number(document.getElementById("b-" + c.id).value);
      if (Number.isFinite(v) && v >= 0) state.budgets[c.id] = Math.round(v);
    }
    saveState(state);
    document.getElementById("budget-msg").textContent = "Saved.";
    render();
  });
}

// ---------------- Planner ----------------
function viewPlanner(state) {
  const income = HOUSEHOLD.incomeMonthly;
  const p = state.plan;
  const needs = Math.round(income * p.needs / 100);
  const wants = Math.round(income * p.wants / 100);
  const savings = income - needs - wants;
  const actualNeeds = (spentByCat(state).housing || 0) + (spentByCat(state).utilities || 0) + (spentByCat(state).transport || 0) + (spentByCat(state).groceries || 0) + (spentByCat(state).health || 0);
  const actualWants = (spentByCat(state).dining || 0) + (spentByCat(state).fun || 0) + (spentByCat(state).subs || 0) + (spentByCat(state).kids || 0) + (spentByCat(state).other || 0);
  const actualSaved = income - totalSpent(state);
  const onTrack = actualSaved >= savings * 0.8;
  return `
  <div class="page-head">
    <h1>The 50/30/20 planner</h1>
    <p>${PLAN_RULE.blurb} Drag the sliders and the dollar amounts move with them. The Riveras' own split is <b>58 / 22 / 20</b> — needs run high with Austin rent, so wants stay lean.</p>
  </div>
  <div class="grid grid-main">
    <div class="card">
      <h2>Your split of ${fmt0(income)} take-home pay</h2>
      <div class="split-viz" aria-hidden="true">
        <i style="width:${p.needs}%;background:#1f5c46"></i><i style="width:${p.wants}%;background:#e8a13a"></i><i style="width:${p.savings}%;background:#2f6f8f"></i>
      </div>
      <div class="legend"><span><span class="swatch" style="background:#1f5c46"></span>Needs ${p.needs}%</span><span><span class="swatch" style="background:#e8a13a"></span>Wants ${p.wants}%</span><span><span class="swatch" style="background:#2f6f8f"></span>Savings ${p.savings}%</span></div>
      <div class="slider-row"><div class="row-top"><span>🏠 Needs — rent, groceries, transport, utilities, health</span><span id="needs-val">${p.needs}% · ${fmt0(needs)}</span></div>
        <input type="range" id="s-needs" min="30" max="70" value="${p.needs}" aria-label="Needs percent"></div>
      <div class="slider-row"><div class="row-top"><span>🎬 Wants — dining out, fun, subscriptions, extras</span><span id="wants-val">${p.wants}% · ${fmt0(wants)}</span></div>
        <input type="range" id="s-wants" min="5" max="50" value="${p.wants}" aria-label="Wants percent"></div>
      <div class="slider-row"><div class="row-top"><span>💰 Savings &amp; extra debt payments</span><span id="savings-val">${p.savings}% · ${fmt0(savings)}</span></div>
        <input type="range" id="s-savings" min="5" max="50" value="${p.savings}" aria-label="Savings percent"></div>
      <p class="small muted">The three sliders always add up to 100% — moving one rebalances the others. <button class="btn ghost small" id="plan-reset" type="button">Back to 50 / 30 / 20</button></p>
    </div>
    <div>
      <div class="card">
        <h2>Plan vs actual — November</h2>
        <table><thead><tr><th>Bucket</th><th class="num">Planned</th><th class="num">Actual</th><th class="num">Gap</th></tr></thead><tbody>
          <tr><td>Needs</td><td class="num">${fmt0(needs)}</td><td class="num">${fmt0(actualNeeds)}</td><td class="num ${actualNeeds <= needs ? "pos" : "neg"}">${actualNeeds <= needs ? "−" : "+"}${fmt0(Math.abs(actualNeeds - needs))}</td></tr>
          <tr><td>Wants</td><td class="num">${fmt0(wants)}</td><td class="num">${fmt0(actualWants)}</td><td class="num ${actualWants <= wants ? "pos" : "neg"}">${actualWants <= wants ? "−" : "+"}${fmt0(Math.abs(actualWants - wants))}</td></tr>
          <tr><td>Savings</td><td class="num">${fmt0(savings)}</td><td class="num">${fmt0(actualSaved)}</td><td class="num ${actualSaved >= savings ? "pos" : "neg"}">${actualSaved >= savings ? "+" : "−"}${fmt0(Math.abs(actualSaved - savings))}</td></tr>
        </tbody></table>
        <div class="callout ${onTrack ? "green" : ""}" style="margin-top:.8rem"><b>${onTrack ? "On track." : "Behind plan."}</b> ${onTrack ? `November is saving about ${fmt0(actualSaved)} — well ahead of the ${fmt0(savings)} target with four days left.` : `November is saving ${fmt0(actualSaved)} against a ${fmt0(savings)} target. The Thanksgiving grocery run is the gap; December's plan trims dining to catch up.`}</div>
      </div>
      <div class="card" style="margin-top:1rem">
        <h2>What counts as what?</h2>
        <p class="small"><b>Needs:</b> rent, utilities, groceries, transport to work, insurance, minimum debt payments, basic health costs.</p>
        <p class="small"><b>Wants:</b> restaurants, movies, streaming, new clothes beyond replacements, the kids' extra activities.</p>
        <p class="small" style="margin:0"><b>Savings:</b> emergency fund, goals, extra payments on the car loan — anything that makes next year easier.</p>
      </div>
    </div>
  </div>`;
}

function afterPlanner(state) {
  const sync = () => {
    const needs = Number(document.getElementById("s-needs").value);
    const wants = Number(document.getElementById("s-wants").value);
    const savings = 100 - needs - wants;
    state.plan = { needs, wants, savings: Math.max(0, savings) };
    saveState(state);
    render();
  };
  document.getElementById("s-needs").addEventListener("change", sync);
  document.getElementById("s-wants").addEventListener("change", sync);
  document.getElementById("s-savings").addEventListener("change", () => {
    const savings = Number(document.getElementById("s-savings").value);
    const needs = state.plan.needs;
    const wants = 100 - needs - savings;
    state.plan = { needs, wants: Math.max(0, wants), savings };
    saveState(state);
    render();
  });
  document.getElementById("plan-reset").addEventListener("click", () => {
    state.plan = { needs: 50, wants: 30, savings: 20 };
    saveState(state);
    render();
  });
}

// ---------------- Goals ----------------
function viewGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <div class="page-head">
    <h1>Savings goals</h1>
    <p>${fmt(totalSaved)} saved toward ${fmt0(totalTarget)} across ${state.goals.length} goals. The household puts ${fmt0(250)} a month into the emergency fund first, then splits the rest. Tap “+ $50” to add to a goal — it updates everywhere.</p>
  </div>
  <div class="grid grid-main">
    <div class="card">
      <h2>Goals</h2>
      ${state.goals.map((g) => {
        const pct = Math.round((g.saved / g.target) * 100);
        return `<div class="goal"><span class="g-emoji" aria-hidden="true">${g.emoji}</span>
        <div class="g-body"><div class="g-top"><span>${esc(g.name)}</span><span>${fmt(g.saved)} / ${fmt0(g.target)}</span></div>
        <div class="bar"><i style="width:${Math.min(100, pct)}%"></i></div>
        <div class="row-sub small muted"><span>${pct}% there — ${fmt(g.target - g.saved)} to go</span></div>
        <p class="small muted">${esc(g.note)}</p></div>
        <button class="btn small" type="button" data-goal-add="${g.id}">+ $50</button></div>`;
      }).join("")}
    </div>
    <div>
      <div class="card">
        <h2>Start a new goal</h2>
        <form id="add-goal">
          <div class="field"><label for="goal-name">Goal name</label><input id="goal-name" type="text" placeholder="e.g. Christmas gifts" maxlength="60" required></div>
          <div class="form-row">
            <div class="field"><label for="goal-target">Target ($)</label><input id="goal-target" type="number" min="1" step="1" placeholder="1000" required></div>
            <div class="field"><label for="goal-saved">Saved so far ($)</label><input id="goal-saved" type="number" min="0" step="1" value="0"></div>
          </div>
          <button class="btn" type="submit">Add goal</button>
        </form>
      </div>
      <div class="callout" style="margin-top:1rem">
        <b>The Rivera rule:</b> one goal at a time gets the extra money. Right now that's the emergency fund — once it hits ${fmt0(10000)}, the ${fmt0(250)} a month rolls into the car fund.
      </div>
    </div>
  </div>`;
}

function afterGoals(state) {
  document.querySelectorAll("[data-goal-add]").forEach((b) => b.addEventListener("click", () => {
    const g = state.goals.find((x) => x.id === b.dataset.goalAdd);
    if (g) { g.saved = Math.min(g.target, g.saved + 50); saveState(state); render(); }
  }));
  document.getElementById("add-goal").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("goal-name").value.trim();
    const target = Number(document.getElementById("goal-target").value);
    const saved = Number(document.getElementById("goal-saved").value) || 0;
    if (!name || !target || target <= 0) return;
    state.goals.push({ id: "g" + Date.now(), emoji: "🎯", name, target: Math.round(target), saved: Math.min(Math.round(saved), Math.round(target)), note: "Added by the household." });
    saveState(state);
    render();
  });
}

// ---------------- Bills ----------------
function viewBills(state) {
  const unpaid = state.bills.filter((b) => !b.paid);
  const paid = state.bills.filter((b) => b.paid);
  const total = state.bills.reduce((s, b) => s + b.amount, 0);
  const dueTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  return `
  <div class="page-head">
    <h1>Bills — November</h1>
    <p>${fmt0(total)} in recurring bills this month. ${fmt0(dueTotal)} is still due across ${unpaid.length} bills; tick one off when it's paid and the dashboard updates.</p>
  </div>
  <div class="grid grid-main">
    <div class="card">
      <h2>Still to pay (${unpaid.length})</h2>
      ${unpaid.length ? unpaid.map((b) => billRow(b)).join("") : '<p class="empty">All bills paid — nice month.</p>'}
      <h2 style="margin-top:1.2rem">Paid (${paid.length})</h2>
      ${paid.map((b) => billRow(b)).join("")}
    </div>
    <div class="card">
      <h2>Where the bill money goes</h2>
      <table><tbody>
        <tr><td>Rent</td><td class="num">${fmt0(1850)}</td></tr>
        <tr><td>Utilities (electric + water)</td><td class="num">${fmt0(182.70)}</td></tr>
        <tr><td>Internet + phones</td><td class="num">${fmt0(189.99)}</td></tr>
        <tr><td>Insurance + gym</td><td class="num">${fmt0(157)}</td></tr>
        <tr><td>Streaming (3 services)</td><td class="num">${fmt(41.47)}</td></tr>
        <tr><td><b>Total recurring</b></td><td class="num"><b>${fmt(total)}</b></td></tr>
      </tbody></table>
      <div class="callout green" style="margin-top:1rem"><b>Autopay does the heavy lifting:</b> ${state.bills.filter((b) => b.autopay).length} of ${state.bills.length} bills are on autopay, so the only ones the household has to remember are water (15th) and the streaming renewals.</div>
      <p class="small muted">Income arrives on the 1st and 15th; rent leaves on the 1st, so payday and rent day are the same day on purpose.</p>
    </div>
  </div>`;
}
function billRow(b) {
  return `<div class="bill-row ${b.paid ? "paid" : ""}">
    <input type="checkbox" data-bill="${b.id}" ${b.paid ? "checked" : ""} aria-label="Mark ${esc(b.name)} paid">
    <div class="b-body"><div class="b-top"><b>${esc(b.name)}</b><span>${fmt(b.amount)}</span></div>
    <div class="small muted">Due ${esc(b.due)}${b.autopay ? " · autopay" : " · pay manually"}${b.paid ? " · paid" : ""}</div></div>
  </div>`;
}
function afterBills(state) {
  document.querySelectorAll("[data-bill]").forEach((cb) => cb.addEventListener("change", () => {
    const b = state.bills.find((x) => x.id === cb.dataset.bill);
    if (b) { b.paid = cb.checked; saveState(state); render(); }
  }));
}

// ---------------- Router ----------------
let state = loadState();

const ROUTES = {
  "": { render: viewDashboard, after: afterDashboard },
  "transactions": { render: viewTransactions, after: afterTransactions },
  "budgets": { render: viewBudgets, after: afterBudgets },
  "planner": { render: viewPlanner, after: afterPlanner },
  "goals": { render: viewGoals, after: afterGoals },
  "bills": { render: viewBills, after: afterBills },
};

export function render() {
  const hash = location.hash.replace(/^#\/?/, "");
  const [path, query] = hash.split("?");
  const route = ROUTES[path] || ROUTES[""];
  const params = new URLSearchParams(query || "");
  const view = document.getElementById("view");
  view.innerHTML = route.render(state, params);
  document.querySelectorAll(".mainnav a").forEach((a) => {
    a.classList.toggle("active", (a.dataset.route || "") === path);
  });
  document.getElementById("month-label").textContent = monthLabel(state);
  if (route.after) route.after(state);
}

export function initMonthSwitch() {
  const step = (dir) => {
    const i = MONTHS.findIndex((m) => m.id === state.month);
    const next = MONTHS[Math.min(MONTHS.length - 1, Math.max(0, i + dir))];
    if (next && next.id !== state.month) {
      state.month = next.id;
      saveState(state);
      render();
    }
  };
  document.getElementById("prev-month").addEventListener("click", () => step(-1));
  document.getElementById("next-month").addEventListener("click", () => step(1));
}
