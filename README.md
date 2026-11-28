# Duka la Vifaa – Hardware Shop System (MVP)
Node.js + Express + PostgreSQL backend, React (Vite) mobile-first frontend.

## Run
1. `createdb hardware` then `psql hardware -f server/schema.sql`
2. `cd server && cp .env.example .env && npm i && npm start`  (Node 20+; first start creates admin / admin123 — change it)
3. `cd client && npm i && npm run dev`  (set VITE_API if the server is not on :4000)

## Rules built in
- Roles: **admin** (sees cost, profit, users, audit, can void sales) and **editor** (daily operations, never sees cost/profit).
- **Nothing is deleted**: no DELETE routes, and database triggers reject DELETE everywhere and UPDATE on stock movements and audit logs.
- Stock is a ledger (`stock_movements`); current stock = sum of movements. Voiding a sale adds reversing movements.
- Every create/update/void is written to `audit_logs`.
- Each variant (e.g. "Bati za kawaida futi 10") is its own product row with its own unit and price.

## Not yet built
Offline PWA queue, and Phase 2 (expenses/cash shifts, quotations, returns, stock-takes).
