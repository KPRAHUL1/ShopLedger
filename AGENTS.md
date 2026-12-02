# ShopLedger Agent Guide

## Stack
- Node.js with CommonJS modules.
- Express 4.17.1 and body-parser 1.19.0 serve the API and static browser UI.
- Application state is stored in `data/db.json`.
- Tests use Node's built-in `node:test` and `node:assert`.

## Module map
- `routes/customers.js` — lists customer/settlement data and records Khata settlements.
- `routes/orders.js` — lists, fetches, creates, and cancels orders.
- `routes/products.js` — returns product catalog and active coupons.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and admin export endpoints.
- `lib/coupons.js` — normalizes, validates, lists, and calculates coupon discounts.
- `lib/dates.js` — formats today's date, normalizes date keys, and derives fiscal years.
- `lib/inventory.js` — finds products, checks sellable stock, reserves/releases stock, and summarizes inventory.
- `lib/invoice.js` — calculates printable invoice figures and renders invoice HTML.
- `lib/ledger.js` — customer balances, Khata order debits/reversals, and settlements.
- `lib/orders.js` — creates, finds, lists, and cancels orders.
- `lib/pricing.js` — computes order subtotal, discount, tax, and totals.
- `lib/reports.js` — dashboard summary and comparison of stored order totals to invoice calculations.
- `lib/store.js` — reads/writes `data/db.json` and appends audit entries.
- `lib/tax.js` — resolves tax rates and splits tax into CGST and SGST.

## Commands
- Start the app: `npm start`
- Run tests: `node --test`

## Rules
1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; they use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket
Invoice total and GST breakdown do not match what the customer was billed.
Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
