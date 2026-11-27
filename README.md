# best-household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/MuhamadRifansyah/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/MuhamadRifansyah/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeBudget — a household budget planner for a family keeping its budget in one place: month overview, transactions, per-category budgets, bills, savings goals and reports. Every figure on the site comes from a single transaction list, so income, spending, budgets and reports always agree — and every control works: add, edit and delete transactions, edit budgets, mark bills paid, add funds to goals, search, filter and sort.

## Run it

```sh
cd app
python3 -m http.server 8000
```

Then visit `http://localhost:8000/`. No build step, no network requests, no external fonts — everything is local. Your edits are saved in the browser (localStorage) and never leave your device; use "Reset sample data" on the Dashboard to restore the sample household.

---

<sub>Entered on [make.fun](https://make.fun/?ref=1fc9hzy4&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>

## Pages

- **Dashboard** — month overview for November 2026: income $4,850, spending $3,295, saved $1,555, savings rate 32.1%, budget health, a spending-by-category donut chart, upcoming bills and recent transactions.
- **Transactions** — all 39 transactions for the month, with add/edit/delete, income vs expense, categories, search, category and type filters, column sorting and a running balance.
- **Budgets** — monthly budget for each of the 11 categories with progress bars, percent used and amount remaining; edit any budget amount and the bars update.
- **Bills & Recurring** — 11 recurring bills for December 2026 ($1,790 a month) with due dates, autopay flags and mark-as-paid toggles, plus add/delete.
- **Goals** — four savings goals (emergency fund, Japan trip, car down payment, kitchen renovation) with progress bars and add-funds, plus add/delete.
- **Reports** — spending by category (bar chart), income vs spending June–November 2026 (grouped bars) and monthly savings (line chart), plus three written takeaways.

All charts are hand-written SVG (no libraries, no network). All navigation, forms, sorting and filtering work in plain vanilla JavaScript.

## Data note

All figures are **sample data for a fictional household** (the Alvarez household — 2 adults, 1 child, Chicago, IL; November 2026, USD), shown to demonstrate the app — not real finances. The set is internally consistent: income is salary $4,500 + freelance $250 + interest $100 = $4,850; the 36 expense transactions sum to $3,295 across 11 categories, matching every category total, budget figure and report; the June–October trend months use the same $4,850 income with spending between $3,120 and $3,410.

## How to run main.ts

`main.ts` copies `app/` and `screenshots/` into the output directory and writes `dossier.json` for the make.fun frontend entry format. It needs Node 22 (standard library only, plus the vendored `vendor/makefun-frontend.ts`).

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `out/app/`, `out/screenshots/` and `out/dossier.json`.

## Project layout

```
README.md
LICENSE
main.ts
vendor/makefun-frontend.ts
app/
  index.html
  style.css
  data.js        — the sample household: categories, budgets, transactions, bills, goals, monthly trend
  charts.js      — hand-written SVG donut / bar / line charts
  views.js       — one render function per page
  main.js        — hash router, localStorage store, and all page bindings
screenshots/
  1-dashboard.jpg
  2-budgets.jpg
  3-transactions.jpg
  4-dashboard-phone.jpg
```

## License

MIT — see `LICENSE`.

Try make.fun: https://make.fun/r/1fc9hzy4
