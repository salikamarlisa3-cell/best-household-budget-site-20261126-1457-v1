[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/salikamarlisa3-cell/best-household-budget-site-20261126-1457-v1/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/salikamarlisa3-cell/best-household-budget-site-20261126-1457-v1/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# KasRumah — Anggaran Keluarga

Entry for **[best-household-budget-site-20261126-1457](https://make.fun/bounty/best-household-budget-site-20261126-1457)** on make.fun: a complete, original household budget site for an Indonesian family, in Rupiah, that runs offline in a desktop or phone browser from its own static files.

## What it does

- **Ringkasan (dashboard)** — income, spending, remaining balance and transaction count for November 2026, all computed live from the transactions, plus a hand-drawn SVG bar chart of spending per category.
- **Transaksi** — add, edit and delete income and expense entries with categories, dates, amounts and notes. Totals everywhere update immediately. A filter narrows the list to income only, expenses only, or a single category, and shows the filtered count and net total.
- **Anggaran** — a monthly limit per expense category with progress bars; a category that passes its limit turns red and raises a visible warning banner on every page (the seed data deliberately puts Hiburan & Jajan over its limit, as a real family would see mid-month). Limits are editable.
- **Tabungan** — three savings goals with progress, monthly-pace estimates, top-up forms, and a form to create a new goal.
- **Laporan** — a monthly report with a hand-drawn SVG donut of where the money went, income by source, savings rate, daily average spend, and a written conclusion generated from the actual figures.

Data persists in the browser's localStorage, seed figures are realistic Indonesian household amounts (Rp7.950.000 in, Rp6.217.000 out, Rp1.733.000 left), and a header button reloads the seed example. No accounts, no network requests, no external assets.

## Layout

- `app/` — the site itself: `index.html`, `style.css`, `data.js` (categories and seed data), `views.js` (rendering and SVG charts), `main.js` (state, routing, forms). No build step; serve `app/` with any static server.
- `main.ts` — the competition program (Node 22+, standard library only): copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun frontend library in `vendor/`, unchanged from the kit.
- `serve.ts` — a tiny local static server: `node serve.ts` then open http://localhost:8080.
- `screenshots/` — four real browser renders of the site (three desktop views and one 390×844 phone view), described in `shots.json`.

## Run locally

```
node serve.ts
# open http://localhost:8080
```

SPDX-License-Identifier: MIT
