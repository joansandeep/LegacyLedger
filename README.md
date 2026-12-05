# ShopLedger

ShopLedger is a small Node.js and Express application for shop billing, inventory, customer ledgers, and sales reports. It includes a browser interface and a local JSON data store.

## Requirements

- Node.js
- npm

## Run locally

Install the dependencies and start the server:

```powershell
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). To use another port, set `PORT` before starting:

```powershell
$env:PORT = "3001"
npm start
```

## Tests

Run the tests with Node's built-in test runner:

```powershell
node --test
```

## Project layout

- `server.js` — Express app setup and invoice route
- `routes/` — API endpoints for products, orders, customers, and reports
- `lib/` — pricing, tax, inventory, ledger, invoice, and storage logic
- `public/` — browser interface and static assets
- `data/db.json` — local application data
- `docs/architecture.svg` — architecture diagram

The application uses `data/db.json` for local persistence. Keep real customer or business data out of public repositories.
