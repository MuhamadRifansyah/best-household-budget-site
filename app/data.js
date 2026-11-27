// data.js — HomeBudget sample household data (November 2026, USD).
// One consistent data set: every category total, budget figure, bill and
// report number on the site is computed from these transactions, so the
// figures always agree with each other. All figures are sample data for a
// fictional household, shown to demonstrate the app — not real finances.
"use strict";

var DATA = {
  month: "November 2026",
  household: "The Alvarez household — 2 adults, 1 child, Chicago, IL",
  currency: "USD",

  categories: [
    { key: "rent", name: "Rent & Housing", color: "#0f4c81", budget: 1450 },
    { key: "groceries", name: "Groceries", color: "#15803d", budget: 650 },
    { key: "utilities", name: "Utilities", color: "#b45309", budget: 200 },
    { key: "transport", name: "Transport", color: "#6d28d9", budget: 260 },
    { key: "dining", name: "Dining Out", color: "#be185d", budget: 200 },
    { key: "entertainment", name: "Entertainment", color: "#0e7490", budget: 150 },
    { key: "health", name: "Health", color: "#b91c1c", budget: 180 },
    { key: "subscriptions", name: "Subscriptions", color: "#4d7c0f", budget: 70 },
    { key: "clothing", name: "Clothing", color: "#a16207", budget: 120 },
    { key: "personal", name: "Personal", color: "#9d174d", budget: 120 },
    { key: "misc", name: "Household & Misc", color: "#475569", budget: 100 }
  ],

  // Income, November 2026: salary $4,500 + freelance $250 + interest $100 = $4,850.
  // Expenses sum to $3,295; savings $1,555 (32.1% savings rate).
  transactions: [
    { id: 1, date: "2026-11-01", type: "income", category: null, payee: "Northwind Logistics — salary", amount: 4500.00, note: "Monthly salary, direct deposit" },
    { id: 2, date: "2026-11-01", type: "expense", category: "rent", payee: "Maple Court Apartments", amount: 1450.00, note: "Monthly rent" },
    { id: 3, date: "2026-11-01", type: "expense", category: "subscriptions", payee: "TuneWave Music", amount: 11.00, note: "Monthly plan" },
    { id: 4, date: "2026-11-01", type: "expense", category: "subscriptions", payee: "CloudDrive Storage", amount: 10.00, note: "100 GB plan" },
    { id: 5, date: "2026-11-02", type: "expense", category: "transport", payee: "Shell — fuel", amount: 48.00, note: "Full tank" },
    { id: 6, date: "2026-11-03", type: "expense", category: "groceries", payee: "FreshMart", amount: 148.00, note: "Weekly shop" },
    { id: 7, date: "2026-11-04", type: "expense", category: "dining", payee: "Corner Cafe", amount: 24.00, note: "Lunch with a friend" },
    { id: 8, date: "2026-11-05", type: "expense", category: "utilities", payee: "City Power — electric", amount: 95.00, note: "October usage" },
    { id: 9, date: "2026-11-05", type: "expense", category: "misc", payee: "HomeDepot", amount: 38.00, note: "Cleaning supplies" },
    { id: 10, date: "2026-11-06", type: "expense", category: "entertainment", payee: "Riverside Cinema", amount: 36.00, note: "Movie night, 2 tickets" },
    { id: 11, date: "2026-11-07", type: "expense", category: "utilities", payee: "City Water", amount: 35.00, note: "Monthly water bill" },
    { id: 12, date: "2026-11-07", type: "expense", category: "personal", payee: "Clip & Co. Barbers", amount: 35.00, note: "Haircut" },
    { id: 13, date: "2026-11-08", type: "expense", category: "transport", payee: "CTA — transit pass", amount: 60.00, note: "Monthly pass" },
    { id: 14, date: "2026-11-09", type: "expense", category: "groceries", payee: "FreshMart", amount: 132.00, note: "Weekly shop" },
    { id: 15, date: "2026-11-09", type: "expense", category: "subscriptions", payee: "StreamPlus Video", amount: 15.00, note: "Monthly plan" },
    { id: 16, date: "2026-11-10", type: "expense", category: "utilities", payee: "FiberNet Internet", amount: 55.00, note: "Monthly broadband" },
    { id: 17, date: "2026-11-10", type: "expense", category: "clothing", payee: "North Peak Outfitters", amount: 90.00, note: "Winter jacket" },
    { id: 18, date: "2026-11-11", type: "expense", category: "dining", payee: "Bella Trattoria", amount: 58.00, note: "Family dinner" },
    { id: 19, date: "2026-11-12", type: "expense", category: "health", payee: "CVS Pharmacy", amount: 42.00, note: "Prescriptions" },
    { id: 20, date: "2026-11-13", type: "expense", category: "entertainment", payee: "Grand Hall — concert", amount: 64.00, note: "2 tickets" },
    { id: 21, date: "2026-11-14", type: "expense", category: "transport", payee: "Shell — fuel", amount: 52.00, note: "Full tank" },
    { id: 22, date: "2026-11-14", type: "income", category: null, payee: "Freelance design — invoice #104", amount: 250.00, note: "Logo work, weekend client" },
    { id: 23, date: "2026-11-15", type: "expense", category: "dining", payee: "Noodle House", amount: 32.00, note: "Takeout" },
    { id: 24, date: "2026-11-15", type: "expense", category: "subscriptions", payee: "Daily Post — news", amount: 9.00, note: "Monthly subscription" },
    { id: 25, date: "2026-11-16", type: "expense", category: "groceries", payee: "FreshMart", amount: 155.00, note: "Weekly shop" },
    { id: 26, date: "2026-11-17", type: "expense", category: "health", payee: "BrightSmile Dental", amount: 78.00, note: "Check-up and cleaning" },
    { id: 27, date: "2026-11-18", type: "expense", category: "personal", payee: "Gift Shop on Main", amount: 45.00, note: "Birthday gift for Mom" },
    { id: 28, date: "2026-11-19", type: "expense", category: "dining", payee: "Corner Cafe", amount: 28.00, note: "Lunch" },
    { id: 29, date: "2026-11-20", type: "expense", category: "entertainment", payee: "StreamPlus — movie rental", amount: 20.00, note: "Family movie night" },
    { id: 30, date: "2026-11-21", type: "expense", category: "transport", payee: "Shell — fuel", amount: 40.00, note: "Top-up" },
    { id: 31, date: "2026-11-21", type: "expense", category: "misc", payee: "Pet Palace", amount: 47.00, note: "Dog food, 15 lb bag" },
    { id: 32, date: "2026-11-22", type: "expense", category: "subscriptions", payee: "FitTrack App", amount: 20.00, note: "Annual plan, monthly share" },
    { id: 33, date: "2026-11-23", type: "expense", category: "groceries", payee: "FreshMart", amount: 141.00, note: "Weekly shop" },
    { id: 34, date: "2026-11-24", type: "expense", category: "health", payee: "IronWorks Gym", amount: 30.00, note: "Monthly membership" },
    { id: 35, date: "2026-11-25", type: "expense", category: "transport", payee: "City Parking", amount: 40.00, note: "Downtown parking" },
    { id: 36, date: "2026-11-26", type: "expense", category: "dining", payee: "Bella Trattoria", amount: 38.00, note: "Dinner" },
    { id: 37, date: "2026-11-28", type: "income", category: null, payee: "First National — savings interest", amount: 100.00, note: "Monthly interest" },
    { id: 38, date: "2026-11-28", type: "expense", category: "groceries", payee: "Corner Market", amount: 44.00, note: "Top-up shop" },
    { id: 39, date: "2026-11-27", type: "expense", category: "personal", payee: "Glow Pharmacy", amount: 30.00, note: "Toiletries" }
  ],

  // Recurring bills for December 2026. Each bill is also an ordinary
  // November expense above (same payee and amount), so the bills total is
  // a subset of the month's spending, not an extra charge.
  bills: [
    { id: 1, name: "Rent — Maple Court Apartments", amount: 1450.00, due: "2026-12-01", frequency: "Monthly", category: "rent", autopay: true, paid: false },
    { id: 2, name: "TuneWave Music", amount: 11.00, due: "2026-12-01", frequency: "Monthly", category: "subscriptions", autopay: true, paid: true },
    { id: 3, name: "CloudDrive Storage", amount: 10.00, due: "2026-12-01", frequency: "Monthly", category: "subscriptions", autopay: true, paid: true },
    { id: 4, name: "IronWorks Gym", amount: 30.00, due: "2026-12-03", frequency: "Monthly", category: "health", autopay: false, paid: false },
    { id: 5, name: "City Power — electric", amount: 95.00, due: "2026-12-05", frequency: "Monthly", category: "utilities", autopay: true, paid: false },
    { id: 6, name: "CTA — transit pass", amount: 60.00, due: "2026-12-08", frequency: "Monthly", category: "transport", autopay: false, paid: false },
    { id: 7, name: "StreamPlus Video", amount: 15.00, due: "2026-12-09", frequency: "Monthly", category: "subscriptions", autopay: true, paid: false },
    { id: 8, name: "FiberNet Internet", amount: 55.00, due: "2026-12-10", frequency: "Monthly", category: "utilities", autopay: true, paid: false },
    { id: 9, name: "City Water", amount: 35.00, due: "2026-12-12", frequency: "Monthly", category: "utilities", autopay: false, paid: false },
    { id: 10, name: "Daily Post — news", amount: 9.00, due: "2026-12-15", frequency: "Monthly", category: "subscriptions", autopay: false, paid: false },
    { id: 11, name: "FitTrack App", amount: 20.00, due: "2026-12-22", frequency: "Monthly", category: "subscriptions", autopay: false, paid: false }
  ],

  goals: [
    { id: 1, name: "Emergency fund", target: 10000, saved: 6400, note: "6 months of essential expenses, kept in a high-yield savings account." },
    { id: 2, name: "Japan trip — spring 2027", target: 3000, saved: 1250, note: "Flights and hotels for a 10-day family trip to Tokyo and Kyoto." },
    { id: 3, name: "New car down payment", target: 8000, saved: 2150, note: "Replacing the 2014 sedan; aiming to put 20% down." },
    { id: 4, name: "Home renovation — kitchen", target: 5000, saved: 900, note: "New countertops and cabinets, planned for summer 2027." }
  ],

  // Monthly trend, June–November 2026. Income is the same $4,850 every
  // month (salary $4,500 + freelance $250 + interest $100); spending varies.
  // November spending ($3,295) matches the transaction list above.
  monthly: [
    { month: "Jun 2026", income: 4850, spending: 3120 },
    { month: "Jul 2026", income: 4850, spending: 3410 },
    { month: "Aug 2026", income: 4850, spending: 3280 },
    { month: "Sep 2026", income: 4850, spending: 3195 },
    { month: "Oct 2026", income: 4850, spending: 3360 },
    { month: "Nov 2026", income: 4850, spending: 3295 }
  ]
};
