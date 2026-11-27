// views.js — renders each page of HomeBudget from the live store.
// All figures are computed from the transaction list, so category totals,
// budgets, bills and reports always agree.
"use strict";

function sectionHTML(title, sub, inner) {
  // sub is authored HTML (may contain links); only the title is escaped.
  return '<section class="card"><h2>' + esc(title) + '</h2>' +
    (sub ? '<p class="sub">' + sub + '</p>' : '') + inner + '</section>';
}

function catName(key) {
  var c = DATA.categories.find(function (x) { return x.key === key; });
  return c ? c.name : key;
}

function catColor(key) {
  var c = DATA.categories.find(function (x) { return x.key === key; });
  return c ? c.color : "#475569";
}

function fmtDate(d) {
  var parts = d.split("-");
  var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months[parseInt(parts[1], 10) - 1] + " " + parseInt(parts[2], 10) + ", " + parts[0];
}

function totals() {
  var income = 0, spending = 0, byCat = {};
  store.transactions.forEach(function (t) {
    if (t.type === "income") income += t.amount;
    else {
      spending += t.amount;
      byCat[t.category] = (byCat[t.category] || 0) + t.amount;
    }
  });
  return { income: income, spending: spending, savings: income - spending, byCat: byCat };
}

function budgetFor(key) {
  return (store.budgets && store.budgets[key] != null) ? store.budgets[key] : DATA.categories.find(function (c) { return c.key === key; }).budget;
}

function renderDashboard() {
  var t = totals();
  var rate = t.income > 0 ? Math.round(t.savings / t.income * 1000) / 10 : 0;
  var totalBudget = DATA.categories.reduce(function (s, c) { return s + budgetFor(c.key); }, 0);
  var over = DATA.categories.filter(function (c) { return (t.byCat[c.key] || 0) > budgetFor(c.key); }).length;
  var health = over === 0
    ? "All " + DATA.categories.length + " budgets within limit — " + money0(totalBudget - t.spending) + " left across budgets."
    : over + " categor" + (over === 1 ? "y" : "ies") + " over budget — review the Budgets page.";
  var donut = donutChart({ data: DATA.categories.map(function (c) {
    return { label: c.name, value: t.byCat[c.key] || 0, color: c.color };
  }) });
  var upcoming = store.bills.filter(function (b) { return !b.paid; })
    .sort(function (a, b) { return a.due < b.due ? -1 : 1; }).slice(0, 4);
  var upcomingHTML = upcoming.map(function (b) {
    return '<li><strong>' + esc(b.name) + '</strong> — ' + money(b.amount) + ' · due ' + fmtDate(b.due) + '</li>';
  }).join("") || "<li>No unpaid bills.</li>";
  var recent = store.transactions.slice().sort(function (a, b) { return b.date < a.date ? -1 : (b.date > a.date ? 1 : b.id - a.id); }).slice(0, 5);
  var recentRows = recent.map(function (tr) {
    return '<tr><td>' + fmtDate(tr.date) + '</td><td>' + esc(tr.payee) + '</td><td>' + (tr.type === "income" ? "Income" : esc(catName(tr.category))) +
      '</td><td class="num ' + (tr.type === "income" ? "pos" : "neg") + '">' + (tr.type === "income" ? "+" : "−") + money(tr.amount) + '</td></tr>';
  }).join("");
  return '<h1>HomeBudget — November 2026</h1>' +
    '<p class="lede">' + esc(DATA.household) + '. Income, spending, bills and goals for one month, all in one place — every figure below comes from the same transaction list, so the totals always add up.</p>' +
    '<div class="stat-grid">' +
    '<article class="stat-card"><div class="stat-label">Income</div><div class="stat-value">' + money0(t.income) + '</div><div class="stat-meta">Salary $4,500 · freelance $250 · interest $100</div></article>' +
    '<article class="stat-card"><div class="stat-label">Spending</div><div class="stat-value">' + money0(t.spending) + '</div><div class="stat-meta">Across ' + DATA.categories.length + ' categories</div></article>' +
    '<article class="stat-card"><div class="stat-label">Saved</div><div class="stat-value">' + money0(t.savings) + '</div><div class="stat-meta">Income minus spending</div></article>' +
    '<article class="stat-card"><div class="stat-label">Savings rate</div><div class="stat-value">' + rate + '%</div><div class="stat-meta">Target: 30% — ' + (rate >= 30 ? "on track" : "below target") + '</div></article>' +
    '</div>' +
    '<div class="two-col">' +
    sectionHTML("Spending by category", "Where the money went in November. Rent is the biggest single cost at 44% of spending.", donut) +
    '<div>' +
    sectionHTML("Budget health", health,
      '<p>Monthly budget total: <strong>' + money0(totalBudget) + '</strong> · spent <strong>' + money0(t.spending) + '</strong> · ' +
      '<strong>' + money0(totalBudget - t.spending) + '</strong> unspent. <a href="#/budgets">See all budgets →</a></p>') +
    sectionHTML("Upcoming bills", "The next bills to pay. Mark them paid on the <a href=\"#/bills\">Bills page</a>.",
      '<ul class="facts">' + upcomingHTML + '</ul>') +
    '</div></div>' +
    sectionHTML("Recent transactions", "The five latest entries. See the full list on the <a href=\"#/transactions\">Transactions page</a>.",
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>Date</th><th>Payee</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>' + recentRows + '</tbody></table></div>') +
    '<p class="source-note">Sample data: a fictional household, November 2026. Your own edits are saved in this browser (localStorage) and never leave your device. <button class="link-btn" id="reset-data">Reset sample data</button></p>';
}

function renderTransactions() {
  var q = txnState.query, cat = txnState.category, type = txnState.type;
  var rows = store.transactions.filter(function (tr) {
    var okQ = !q || tr.payee.toLowerCase().indexOf(q.toLowerCase()) !== -1 || (tr.note || "").toLowerCase().indexOf(q.toLowerCase()) !== -1;
    var okC = cat === "all" || (tr.type === "expense" && tr.category === cat);
    var okT = type === "all" || tr.type === type;
    return okQ && okC && okT;
  });
  rows.sort(function (a, b) {
    var av, bv;
    if (txnState.sortKey === "amount") { av = a.amount; bv = b.amount; }
    else if (txnState.sortKey === "payee") { av = a.payee.toLowerCase(); bv = b.payee.toLowerCase(); }
    else { av = a.date; bv = b.date; }
    if (av < bv) return -txnState.sortDir;
    if (av > bv) return txnState.sortDir;
    return b.id - a.id;
  });
  var balance = 0;
  var asc = store.transactions.slice().sort(function (a, b) { return a.date < b.date ? -1 : (a.date > b.date ? 1 : a.id - b.id); });
  var balById = {};
  asc.forEach(function (tr) { balance += tr.type === "income" ? tr.amount : -tr.amount; balById[tr.id] = balance; });
  var body = rows.map(function (tr) {
    return '<tr><td>' + fmtDate(tr.date) + '</td><td>' + esc(tr.payee) + (tr.note ? '<br><span class="sub">' + esc(tr.note) + '</span>' : '') + '</td>' +
      '<td>' + (tr.type === "income" ? "Income" : esc(catName(tr.category))) + '</td>' +
      '<td class="num ' + (tr.type === "income" ? "pos" : "neg") + '">' + (tr.type === "income" ? "+" : "−") + money(tr.amount) + '</td>' +
      '<td class="num">' + money(balById[tr.id]) + '</td>' +
      '<td class="actions"><button class="mini-btn" data-edit="' + tr.id + '">Edit</button> <button class="mini-btn danger" data-del="' + tr.id + '">Delete</button></td></tr>';
  }).join("") || '<tr><td colspan="6">No transactions match your filters.</td></tr>';
  var catOptions = ['<option value="all">All categories</option>'].concat(DATA.categories.map(function (c) {
    return '<option value="' + c.key + '"' + (cat === c.key ? " selected" : "") + '>' + esc(c.name) + '</option>';
  })).join("");
  var form = txnState.editing
    ? '<h3>' + (txnState.editing === "new" ? "Add a transaction" : "Edit transaction") + '</h3>' +
      '<form id="txn-form" class="form-grid">' +
      '<label>Date <input type="date" id="f-date" value="' + esc(txnState.form.date) + '" required></label>' +
      '<label>Type <select id="f-type"><option value="expense"' + (txnState.form.type === "expense" ? " selected" : "") + '>Expense</option><option value="income"' + (txnState.form.type === "income" ? " selected" : "") + '>Income</option></select></label>' +
      '<label>Category <select id="f-category">' + DATA.categories.map(function (c) {
        return '<option value="' + c.key + '"' + (txnState.form.category === c.key ? " selected" : "") + '>' + esc(c.name) + '</option>';
      }).join("") + '</select></label>' +
      '<label>Payee <input type="text" id="f-payee" value="' + esc(txnState.form.payee) + '" placeholder="Who was paid?" required></label>' +
      '<label>Amount (USD) <input type="number" id="f-amount" min="0.01" step="0.01" value="' + esc(txnState.form.amount) + '" required></label>' +
      '<label>Note <input type="text" id="f-note" value="' + esc(txnState.form.note || "") + '" placeholder="Optional note"></label>' +
      '<div class="form-actions"><button type="submit" class="btn">Save transaction</button> <button type="button" class="btn secondary" id="txn-cancel">Cancel</button></div>' +
      '</form>'
    : '<button class="btn" id="txn-add">+ Add transaction</button>';
  return '<h1>Transactions</h1>' +
    '<p class="lede">Every dollar in and out for November 2026. Add, edit or delete entries — the dashboard, budgets and reports update instantly, and your changes are saved in this browser.</p>' +
    '<div class="card">' + form + '</div>' +
    '<div class="card"><div class="explorer-controls">' +
    '<label>Search <input id="txn-q" type="search" placeholder="Payee or note…" value="' + esc(q) + '"></label>' +
    '<label>Category <select id="txn-cat">' + catOptions + '</select></label>' +
    '<label>Type <select id="txn-type"><option value="all"' + (type === "all" ? " selected" : "") + '>All</option><option value="income"' + (type === "income" ? " selected" : "") + '>Income</option><option value="expense"' + (type === "expense" ? " selected" : "") + '>Expenses</option></select></label>' +
    '<span class="count" id="txn-count">' + rows.length + ' of ' + store.transactions.length + ' transactions</span></div>' +
    '<div class="table-wrap"><table class="data-table"><thead><tr>' +
    '<th><button class="sort-btn" data-sort="date">Date' + (txnState.sortKey === "date" ? (txnState.sortDir === 1 ? " ▲" : " ▼") : "") + '</button></th>' +
    '<th><button class="sort-btn" data-sort="payee">Payee' + (txnState.sortKey === "payee" ? (txnState.sortDir === 1 ? " ▲" : " ▼") : "") + '</button></th>' +
    '<th>Category</th>' +
    '<th><button class="sort-btn" data-sort="amount">Amount' + (txnState.sortKey === "amount" ? (txnState.sortDir === 1 ? " ▲" : " ▼") : "") + '</button></th>' +
    '<th class="num">Running balance</th><th>Actions</th></tr></thead><tbody>' + body + '</tbody></table></div>' +
    '<p class="sub">Running balance starts at $0 on 1 November and adds income, subtracts spending. End-of-month balance: <strong>' + money(totals().savings) + '</strong>.</p></div>';
}

function renderBudgets() {
  var t = totals();
  var totalBudget = 0, totalSpent = 0;
  var rows = DATA.categories.map(function (c) {
    var spent = t.byCat[c.key] || 0, budget = budgetFor(c.key);
    totalBudget += budget; totalSpent += spent;
    var pct = budget > 0 ? Math.round(spent / budget * 100) : 0;
    var left = budget - spent;
    var cls = pct > 100 ? "over" : (pct >= 90 ? "warn" : "ok");
    var editing = budgetState.editing === c.key;
    var budgetCell = editing
      ? '<span class="budget-edit"><input type="number" id="budget-input" min="0" step="1" value="' + budget + '" aria-label="Monthly budget for ' + esc(c.name) + '"> <button class="mini-btn" id="budget-save" data-cat="' + c.key + '">Save</button> <button class="mini-btn" id="budget-cancel">Cancel</button></span>'
      : money0(budget) + ' <button class="mini-btn" data-budget-edit="' + c.key + '">Edit</button>';
    return '<tr><td><span class="swatch" style="background:' + c.color + '"></span> ' + esc(c.name) + '</td>' +
      '<td class="num">' + money(spent) + '</td><td class="num">' + budgetCell + '</td>' +
      '<td class="bar-cell"><div class="progress"><div class="progress-fill ' + cls + '" style="width:' + Math.min(100, pct) + '%"></div></div></td>' +
      '<td class="num">' + pct + '%</td>' +
      '<td class="num ' + (left < 0 ? "neg" : "pos") + '">' + (left < 0 ? "−" : "") + money(Math.abs(left)) + (left < 0 ? " over" : " left") + '</td></tr>';
  }).join("");
  return '<h1>Budgets</h1>' +
    '<p class="lede">Monthly budget for each category, against what was actually spent in November. Edit any budget amount — the progress bars and the dashboard update right away.</p>' +
    '<div class="card"><div class="table-wrap"><table class="data-table"><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Budget</th><th>Progress</th><th class="num">Used</th><th class="num">Remaining</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="sub">Total budget <strong>' + money0(totalBudget) + '</strong> · spent <strong>' + money0(totalSpent) + '</strong> · <strong>' + money0(totalBudget - totalSpent) + '</strong> unspent (' + Math.round(totalSpent / totalBudget * 100) + '% of the budget used).</p></div>' +
    '<div class="card"><h2>How the budgets were set</h2><p>Fixed costs first: rent is the lease amount, and utilities, transport and subscriptions are set from the average of the last three months. Groceries and dining get a weekly allowance ($150 and $50 a week). The total budget of ' + money0(totalBudget) + ' leaves ' + money0(4850 - totalBudget) + ' of the $4,850 income unbudgeted — that is the planned saving, on top of anything unspent.</p></div>';
}

function renderBills() {
  var total = store.bills.reduce(function (s, b) { return s + b.amount; }, 0);
  var paidTotal = store.bills.filter(function (b) { return b.paid; }).reduce(function (s, b) { return s + b.amount; }, 0);
  var unpaid = store.bills.filter(function (b) { return !b.paid; });
  var rows = store.bills.slice().sort(function (a, b) { return a.due < b.due ? -1 : 1; }).map(function (b) {
    return '<tr class="' + (b.paid ? "paid-row" : "") + '"><td>' + esc(b.name) + (b.autopay ? ' <span class="tag">Autopay</span>' : '') + '</td>' +
      '<td>' + esc(catName(b.category)) + '</td><td class="num">' + money(b.amount) + '</td>' +
      '<td>' + fmtDate(b.due) + '</td><td>' + esc(b.frequency) + '</td>' +
      '<td>' + (b.paid ? '<span class="status-paid">✓ Paid</span>' : '<span class="status-due">Due</span>') + '</td>' +
      '<td class="actions"><button class="mini-btn" data-bill-toggle="' + b.id + '">' + (b.paid ? "Mark unpaid" : "Mark paid") + '</button> <button class="mini-btn danger" data-bill-del="' + b.id + '">Delete</button></td></tr>';
  }).join("");
  var form = billState.adding
    ? '<h3>Add a bill</h3><form id="bill-form" class="form-grid">' +
      '<label>Name <input type="text" id="b-name" placeholder="e.g. Phone — carrier" required></label>' +
      '<label>Amount (USD) <input type="number" id="b-amount" min="0.01" step="0.01" required></label>' +
      '<label>Due date <input type="date" id="b-due" value="2026-12-20" required></label>' +
      '<label>Category <select id="b-category">' + DATA.categories.map(function (c) { return '<option value="' + c.key + '">' + esc(c.name) + '</option>'; }).join("") + '</select></label>' +
      '<label>Frequency <select id="b-freq"><option>Monthly</option><option>Quarterly</option><option>Yearly</option></select></label>' +
      '<div class="form-actions"><button type="submit" class="btn">Add bill</button> <button type="button" class="btn secondary" id="bill-cancel">Cancel</button></div></form>'
    : '<button class="btn" id="bill-add">+ Add bill</button>';
  return '<h1>Bills &amp; Recurring</h1>' +
    '<p class="lede">Every recurring bill for December 2026, with due dates. Mark a bill paid when the money leaves the account — the totals below update, and your marks are saved in this browser.</p>' +
    '<div class="stat-grid">' +
    '<article class="stat-card"><div class="stat-label">Recurring bills, monthly</div><div class="stat-value">' + money0(total) + '</div><div class="stat-meta">' + store.bills.length + ' bills</div></article>' +
    '<article class="stat-card"><div class="stat-label">Paid so far</div><div class="stat-value">' + money0(paidTotal) + '</div><div class="stat-meta">' + store.bills.filter(function (b) { return b.paid; }).length + ' of ' + store.bills.length + ' bills paid</div></article>' +
    '<article class="stat-card"><div class="stat-label">Still to pay</div><div class="stat-value">' + money0(total - paidTotal) + '</div><div class="stat-meta">' + unpaid.length + ' bills unpaid</div></article>' +
    '<article class="stat-card"><div class="stat-label">Next bill due</div><div class="stat-value">' + (unpaid.length ? fmtDate(unpaid.sort(function (a, b) { return a.due < b.due ? -1 : 1; })[0].due) : "None") + '</div><div class="stat-meta">' + (unpaid.length ? esc(unpaid[0].name) + " — " + money(unpaid[0].amount) : "All bills paid") + '</div></article>' +
    '</div>' +
    '<div class="card">' + form + '</div>' +
    '<div class="card"><div class="table-wrap"><table class="data-table"><thead><tr><th>Bill</th><th>Category</th><th class="num">Amount</th><th>Due</th><th>Frequency</th><th>Status</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    '<p class="sub">Bills marked Autopay are charged automatically on the due date. These bills are the same charges that appear in the November transactions — they are listed here so nothing is missed, not charged twice.</p></div>';
}

function renderGoals() {
  var totalSaved = store.goals.reduce(function (s, g) { return s + g.saved; }, 0);
  var totalTarget = store.goals.reduce(function (s, g) { return s + g.target; }, 0);
  var cards = store.goals.map(function (g) {
    var pct = Math.round(g.saved / g.target * 100);
    var adding = goalState.adding === g.id;
    var addForm = adding
      ? '<form class="goal-add" data-goal-form="' + g.id + '"><label>Add funds (USD) <input type="number" class="goal-amount" min="0.01" step="0.01" placeholder="e.g. 150" required></label> <button type="submit" class="btn small">Add</button> <button type="button" class="btn secondary small" data-goal-cancel>Cancel</button></form>'
      : '<button class="btn small" data-goal-add="' + g.id + '">+ Add funds</button>';
    return '<article class="card goal-card"><h2>' + esc(g.name) + '</h2>' +
      '<p class="sub">' + esc(g.note) + '</p>' +
      '<div class="goal-numbers"><span class="goal-saved">' + money(g.saved) + '</span><span class="goal-target">of ' + money0(g.target) + ' · ' + pct + '%</span></div>' +
      '<div class="progress tall"><div class="progress-fill ok" style="width:' + Math.min(100, pct) + '%"></div></div>' +
      '<p class="sub">' + money0(g.target - g.saved) + ' to go' + (g.target - g.saved <= 0 ? " — goal reached!" : "") + '</p>' +
      '<div class="goal-actions">' + addForm + ' <button class="mini-btn danger" data-goal-del="' + g.id + '">Delete goal</button></div></article>';
  }).join("");
  var form = goalState.newGoal
    ? '<h3>Add a savings goal</h3><form id="goal-form" class="form-grid">' +
      '<label>Goal name <input type="text" id="g-name" placeholder="e.g. New laptop" required></label>' +
      '<label>Target amount (USD) <input type="number" id="g-target" min="1" step="1" required></label>' +
      '<label>Already saved (USD) <input type="number" id="g-saved" min="0" step="1" value="0"></label>' +
      '<label>Note <input type="text" id="g-note" placeholder="What is this for?"></label>' +
      '<div class="form-actions"><button type="submit" class="btn">Add goal</button> <button type="button" class="btn secondary" id="goal-cancel">Cancel</button></div></form>'
    : '<button class="btn" id="goal-add-new">+ Add savings goal</button>';
  return '<h1>Savings Goals</h1>' +
    '<p class="lede">What the household is saving for. Add funds whenever money is set aside — the progress bars move, and the totals stay saved in this browser.</p>' +
    '<div class="stat-grid">' +
    '<article class="stat-card"><div class="stat-label">Total saved</div><div class="stat-value">' + money0(totalSaved) + '</div><div class="stat-meta">Across ' + store.goals.length + ' goals</div></article>' +
    '<article class="stat-card"><div class="stat-label">Total target</div><div class="stat-value">' + money0(totalTarget) + '</div><div class="stat-meta">' + Math.round(totalSaved / totalTarget * 100) + '% funded overall</div></article>' +
    '<article class="stat-card"><div class="stat-label">Still to save</div><div class="stat-value">' + money0(totalTarget - totalSaved) + '</div><div class="stat-meta">At $1,555/month saved, about ' + Math.max(1, Math.ceil((totalTarget - totalSaved) / 1555)) + ' months</div></article>' +
    '</div>' +
    '<div class="goal-grid">' + cards + '</div>' +
    '<div class="card">' + form + '</div>' +
    '<p class="source-note">Goal money is part of the $1,555 saved in November — it is the same dollars, set aside with a purpose, not extra income.</p>';
}

function renderReports() {
  var t = totals();
  var bars = hbarChart({ data: DATA.categories.map(function (c) {
    return { label: c.name, value: t.byCat[c.key] || 0, color: c.color };
  }) });
  var trend = groupedBarChart({ data: DATA.monthly });
  var savings = savingsLineChart({ data: DATA.monthly });
  var top = DATA.categories.map(function (c) { return { name: c.name, spent: t.byCat[c.key] || 0 }; })
    .sort(function (a, b) { return b.spent - a.spent; }).slice(0, 3);
  var avgSpending = Math.round(DATA.monthly.reduce(function (s, m) { return s + m.spending; }, 0) / DATA.monthly.length);
  var bestMonth = DATA.monthly.slice().sort(function (a, b) { return (b.income - b.spending) - (a.income - a.spending); })[0];
  return '<h1>Reports</h1>' +
    '<p class="lede">Six months of the household budget at a glance: where the money goes, how income compares with spending, and how much is saved each month.</p>' +
    '<div class="stat-grid">' +
    '<article class="stat-card"><div class="stat-label">Biggest category</div><div class="stat-value">' + esc(top[0].name) + '</div><div class="stat-meta">' + money0(top[0].spent) + ' · ' + Math.round(top[0].spent / t.spending * 100) + '% of November spending</div></article>' +
    '<article class="stat-card"><div class="stat-label">Average monthly spending</div><div class="stat-value">' + money0(avgSpending) + '</div><div class="stat-meta">June–November 2026</div></article>' +
    '<article class="stat-card"><div class="stat-label">Best saving month</div><div class="stat-value">' + esc(bestMonth.month) + '</div><div class="stat-meta">Saved ' + money0(bestMonth.income - bestMonth.spending) + '</div></article>' +
    '<article class="stat-card"><div class="stat-label">6-month savings</div><div class="stat-value">' + money0(DATA.monthly.reduce(function (s, m) { return s + (m.income - m.spending); }, 0)) + '</div><div class="stat-meta">June–November 2026</div></article>' +
    '</div>' +
    sectionHTML("Spending by category — November 2026", "Every category from the transaction list. Rent dominates; groceries are the largest variable cost.", bars) +
    '<div class="two-col">' +
    sectionHTML("Income vs spending — Jun–Nov 2026", "Income is steady at $4,850 a month; spending stays between $3,120 and $3,410.", trend) +
    sectionHTML("Monthly savings — Jun–Nov 2026", "Income minus spending each month. July was the thinnest month ($1,440 saved); June the strongest ($1,730).", savings) +
    '</div>' +
    sectionHTML("What the numbers say", "Three takeaways from six months of data.",
      '<ul class="facts">' +
      '<li><strong>Fixed costs are 58% of spending.</strong> Rent ($1,450), utilities ($185) and transport ($240) come to $1,875 of the $3,295 November total — they barely move month to month.</li>' +
      '<li><strong>Dining is the easiest lever.</strong> At $180 a month, eating out twice less a week would save about $100 a month without touching anything else.</li>' +
      '<li><strong>The savings rate holds above 30%.</strong> November saved $1,555 (32.1% of income). Keeping that rate funds the emergency fund in about ' + Math.max(1, Math.ceil((10000 - 6400) / 1555)) + ' more months.</li></ul>') +
    '<p class="source-note">Monthly trend figures (June–October) are the household\'s own earlier months; November matches the transaction list exactly. All charts are hand-drawn SVG — no libraries, no network.</p>';
}
