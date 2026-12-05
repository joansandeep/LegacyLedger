# Repository Guidelines

## Project Structure & Module Organization

This is a small Node.js/Express application. `server.js` wires middleware and routes; `routes/` contains API endpoints for products, orders, customers, and reports. Put reusable business rules and persistence helpers in `lib/` (for example, pricing, tax, inventory, ledger, and `store.js`). The browser UI lives in `public/` (`index.html`, `css/`, and `js/`). `data/db.json` is the local JSON database, and `docs/architecture.svg` documents the architecture. Keep route handlers focused on HTTP input/output and delegate calculations or storage to `lib/`.

## Build, Test, and Development Commands

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js`; open `http://localhost:3000` (or the configured `PORT`).
- `npm test` is currently a placeholder that exits with an error; no test suite, build step, or lint/format command is configured yet.

## Coding Style & Naming Conventions

Use the existing CommonJS style (`require`/`module.exports`) and match nearby code. JavaScript currently uses `var`, semicolons, and two-space indentation; preserve that style when editing adjacent files. Name modules and route files in lowercase (`orders.js`), use descriptive camelCase for functions and variables, and keep API route paths grouped under `/api`. Put static assets in the corresponding `public/css` or `public/js` directory.

## Testing Guidelines

There is no established testing framework or coverage requirement. For changes, manually exercise the affected flow against the local server and check relevant API responses and persisted data. If adding tests, first introduce a test runner and document a repeatable command; use descriptive names tied to the behavior being checked.

## Commit & Pull Request Guidelines

The Git history is empty, so no commit-message convention can be inferred. Use a short imperative summary (for example, `Add order invoice view`). In pull requests, explain the behavior changed, include steps to verify it, link any related issue, and add screenshots for visible UI changes. Call out any changes to `data/db.json` or configuration.

## Security & Configuration

The app reads `PORT` from the environment, with a default of 3000. Avoid committing secrets or real customer data. `data/db.json` contains application records; keep local or sensitive data out of reviews. Review admin/export/reset behavior carefully when changing configuration or storage code.
