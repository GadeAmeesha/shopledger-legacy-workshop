# ShopLedger

ShopLedger is an internal wholesale and retail billing, inventory, and Khata (customer credit) app. The backend uses Node.js, CommonJS, Express 4, and body-parser. The browser UI uses plain HTML, CSS, and JavaScript. The app persists its state in a local JSON file.

## Module map

- `server.js` serves the static UI, mounts the API routers, and serves printable invoices. `public/` contains the point-of-sale UI.
- `routes/` contains routers for products and coupons, orders, customers and settlements, and reports and pricing previews. The reports router also serves the admin export.
- `lib/orders.js`, `lib/inventory.js`, and `lib/dates.js` handle order records, stock, and dates.
- `lib/pricing.js`, `lib/coupons.js`, and `lib/tax.js` calculate checkout totals. `lib/ledger.js` manages Khata balances and settlements. `lib/invoice.js` calculates and renders invoices. `lib/reports.js` computes dashboard metrics and reconciles invoice and order totals.
- `lib/store.js` reads and writes `data/db.json` and appends audit entries. `config.js` defines shop details, tax rates, promotions, and inventory defaults.

[Architecture diagram](docs/architecture.png)

## Commands

- `npm install` installs the dependencies already declared in `package.json`.
- `npm start` runs `node server.js`. The server uses `PORT` when set and defaults to `3000`.
- `npm test` runs a placeholder that prints `Error: no test specified` and exits with status 1. There is no configured test suite.

## Rules

- Write characterization tests that capture current behaviour before changing it.
- Change only the module the ticket is about.
- Tests must never read or write `data/db.json`.
- Add no dependencies.
