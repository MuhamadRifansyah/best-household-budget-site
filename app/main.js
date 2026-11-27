// main.js — hash router, localStorage store, and all page bindings.
// No network, no placeholders: every control on every page works.
"use strict";

var STORE_KEY = "homebudget-v1";

function deepCopy(o) { return JSON.parse(JSON.stringify(o)); }

function defaultStore() {
  return {
    transactions: deepCopy(DATA.transactions),
    bills: deepCopy(DATA.bills),
    goals: deepCopy(DATA.goals),
    budgets: {}
  };
}

function loadStore() {
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultStore();
    var s = JSON.parse(raw);
    if (!Array.isArray(s.transactions) || !Array.isArray(s.bills) || !Array.isArray(s.goals)) return defaultStore();
    if (!s.budgets || typeof s.budgets !== "object") s.budgets = {};
    return s;
  } catch (e) { return defaultStore(); }
}

function saveStore() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* storage unavailable; app still works in-memory */ }
}

var store = loadStore();

function nextId(list) {
  return list.reduce(function (m, x) { return Math.max(m, x.id || 0); }, 0) + 1;
}

var txnState = { query: "", category: "all", type: "all", sortKey: "date", sortDir: -1, editing: null, form: null };
var budgetState = { editing: null };
var billState = { adding: false };
var goalState = { adding: null, newGoal: false };

var ROUTES = {
  dashboard: { title: "Dashboard", render: renderDashboard },
  transactions: { title: "Transactions", render: renderTransactions },
  budgets: { title: "Budgets", render: renderBudgets },
  bills: { title: "Bills & Recurring", render: renderBills },
  goals: { title: "Savings Goals", render: renderGoals },
  reports: { title: "Reports", render: renderReports }
};

function blankTxnForm() {
  return { date: "2026-11-26", type: "expense", category: "groceries", payee: "", amount: "", note: "" };
}

function bindDashboard() {
  var btn = document.getElementById("reset-data");
  if (btn) btn.addEventListener("click", function () {
    if (confirm("Reset all data back to the November 2026 sample household? Your edits will be lost.")) {
      store = defaultStore(); saveStore(); route();
    }
  });
}

function bindTransactions() {
  var q = document.getElementById("txn-q");
  if (q) q.addEventListener("input", function () { txnState.query = q.value; route(false); var el = document.getElementById("txn-q"); el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
  var cat = document.getElementById("txn-cat");
  if (cat) cat.addEventListener("change", function () { txnState.category = cat.value; route(false); });
  var type = document.getElementById("txn-type");
  if (type) type.addEventListener("change", function () { txnState.type = type.value; route(false); });
  document.querySelectorAll(".sort-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var key = b.getAttribute("data-sort");
      if (txnState.sortKey === key) txnState.sortDir *= -1;
      else { txnState.sortKey = key; txnState.sortDir = key === "payee" ? 1 : -1; }
      route(false);
    });
  });
  var add = document.getElementById("txn-add");
  if (add) add.addEventListener("click", function () {
    txnState.editing = "new"; txnState.form = blankTxnForm(); route(false);
  });
  var cancel = document.getElementById("txn-cancel");
  if (cancel) cancel.addEventListener("click", function () { txnState.editing = null; txnState.form = null; route(false); });
  var form = document.getElementById("txn-form");
  if (form) form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var date = document.getElementById("f-date").value;
    var typeV = document.getElementById("f-type").value;
    var catV = document.getElementById("f-category").value;
    var payee = document.getElementById("f-payee").value.trim();
    var amount = parseFloat(document.getElementById("f-amount").value);
    var note = document.getElementById("f-note").value.trim();
    if (!date || !payee || !(amount > 0)) { alert("Please fill in the date, payee and an amount above $0."); return; }
    if (txnState.editing === "new") {
      store.transactions.push({ id: nextId(store.transactions), date: date, type: typeV, category: typeV === "income" ? null : catV, payee: payee, amount: Math.round(amount * 100) / 100, note: note });
    } else {
      var tr = store.transactions.find(function (x) { return x.id === txnState.editing; });
      if (tr) { tr.date = date; tr.type = typeV; tr.category = typeV === "income" ? null : catV; tr.payee = payee; tr.amount = Math.round(amount * 100) / 100; tr.note = note; }
    }
    saveStore(); txnState.editing = null; txnState.form = null; route(false);
  });
  document.querySelectorAll("[data-edit]").forEach(function (b) {
    b.addEventListener("click", function () {
      var tr = store.transactions.find(function (x) { return x.id === parseInt(b.getAttribute("data-edit"), 10); });
      if (!tr) return;
      txnState.editing = tr.id;
      txnState.form = { date: tr.date, type: tr.type, category: tr.category || "groceries", payee: tr.payee, amount: String(tr.amount), note: tr.note || "" };
      route(false);
    });
  });
  document.querySelectorAll("[data-del]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = parseInt(b.getAttribute("data-del"), 10);
      var tr = store.transactions.find(function (x) { return x.id === id; });
      if (tr && confirm("Delete this transaction?\n" + tr.payee + " — " + money(tr.amount))) {
        store.transactions = store.transactions.filter(function (x) { return x.id !== id; });
        saveStore(); route(false);
      }
    });
  });
}

function bindBudgets() {
  document.querySelectorAll("[data-budget-edit]").forEach(function (b) {
    b.addEventListener("click", function () { budgetState.editing = b.getAttribute("data-budget-edit"); route(false); });
  });
  var cancel = document.getElementById("budget-cancel");
  if (cancel) cancel.addEventListener("click", function () { budgetState.editing = null; route(false); });
  var save = document.getElementById("budget-save");
  if (save) save.addEventListener("click", function () {
    var input = document.getElementById("budget-input");
    var v = parseFloat(input.value);
    if (!(v >= 0)) { alert("Please enter a budget of $0 or more."); return; }
    store.budgets[save.getAttribute("data-cat")] = Math.round(v);
    saveStore(); budgetState.editing = null; route(false);
  });
}

function bindBills() {
  var add = document.getElementById("bill-add");
  if (add) add.addEventListener("click", function () { billState.adding = true; route(false); });
  var cancel = document.getElementById("bill-cancel");
  if (cancel) cancel.addEventListener("click", function () { billState.adding = false; route(false); });
  var form = document.getElementById("bill-form");
  if (form) form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var name = document.getElementById("b-name").value.trim();
    var amount = parseFloat(document.getElementById("b-amount").value);
    var due = document.getElementById("b-due").value;
    var catV = document.getElementById("b-category").value;
    var freq = document.getElementById("b-freq").value;
    if (!name || !(amount > 0) || !due) { alert("Please fill in the bill name, an amount above $0 and a due date."); return; }
    store.bills.push({ id: nextId(store.bills), name: name, amount: Math.round(amount * 100) / 100, due: due, frequency: freq, category: catV, autopay: false, paid: false });
    saveStore(); billState.adding = false; route(false);
  });
  document.querySelectorAll("[data-bill-toggle]").forEach(function (b) {
    b.addEventListener("click", function () {
      var bill = store.bills.find(function (x) { return x.id === parseInt(b.getAttribute("data-bill-toggle"), 10); });
      if (bill) { bill.paid = !bill.paid; saveStore(); route(false); }
    });
  });
  document.querySelectorAll("[data-bill-del]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = parseInt(b.getAttribute("data-bill-del"), 10);
      var bill = store.bills.find(function (x) { return x.id === id; });
      if (bill && confirm("Delete this bill?\n" + bill.name + " — " + money(bill.amount))) {
        store.bills = store.bills.filter(function (x) { return x.id !== id; });
        saveStore(); route(false);
      }
    });
  });
}

function bindGoals() {
  document.querySelectorAll("[data-goal-add]").forEach(function (b) {
    b.addEventListener("click", function () { goalState.adding = parseInt(b.getAttribute("data-goal-add"), 10); route(false); });
  });
  document.querySelectorAll("[data-goal-cancel]").forEach(function (b) {
    b.addEventListener("click", function () { goalState.adding = null; route(false); });
  });
  document.querySelectorAll("[data-goal-form]").forEach(function (f) {
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var id = parseInt(f.getAttribute("data-goal-form"), 10);
      var amount = parseFloat(f.querySelector(".goal-amount").value);
      if (!(amount > 0)) { alert("Please enter an amount above $0."); return; }
      var g = store.goals.find(function (x) { return x.id === id; });
      if (g) { g.saved = Math.round((g.saved + amount) * 100) / 100; saveStore(); }
      goalState.adding = null; route(false);
    });
  });
  document.querySelectorAll("[data-goal-del]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = parseInt(b.getAttribute("data-goal-del"), 10);
      var g = store.goals.find(function (x) { return x.id === id; });
      if (g && confirm("Delete this goal?\n" + g.name + " — " + money(g.saved) + " saved")) {
        store.goals = store.goals.filter(function (x) { return x.id !== id; });
        saveStore(); route(false);
      }
    });
  });
  var addNew = document.getElementById("goal-add-new");
  if (addNew) addNew.addEventListener("click", function () { goalState.newGoal = true; route(false); });
  var cancel = document.getElementById("goal-cancel");
  if (cancel) cancel.addEventListener("click", function () { goalState.newGoal = false; route(false); });
  var form = document.getElementById("goal-form");
  if (form) form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var name = document.getElementById("g-name").value.trim();
    var target = parseFloat(document.getElementById("g-target").value);
    var saved = parseFloat(document.getElementById("g-saved").value) || 0;
    var note = document.getElementById("g-note").value.trim();
    if (!name || !(target > 0)) { alert("Please give the goal a name and a target above $0."); return; }
    store.goals.push({ id: nextId(store.goals), name: name, target: Math.round(target), saved: Math.round(saved * 100) / 100, note: note || "A new savings goal." });
    saveStore(); goalState.newGoal = false; route(false);
  });
}

function route(scrollTop) {
  var hash = (location.hash || "#/dashboard").replace(/^#\//, "");
  var key = ROUTES[hash] ? hash : "dashboard";
  var r = ROUTES[key];
  document.querySelectorAll(".nav-link").forEach(function (a) {
    a.classList.toggle("active", a.getAttribute("href") === "#/" + key);
    a.setAttribute("aria-current", a.classList.contains("active") ? "page" : "false");
  });
  document.getElementById("view").innerHTML = r.render();
  document.title = r.title + " — HomeBudget";
  if (key === "dashboard") bindDashboard();
  if (key === "transactions") bindTransactions();
  if (key === "budgets") bindBudgets();
  if (key === "bills") bindBills();
  if (key === "goals") bindGoals();
  if (scrollTop !== false) window.scrollTo(0, 0);
}

window.addEventListener("hashchange", function () { route(); });
document.addEventListener("DOMContentLoaded", function () { route(); });
