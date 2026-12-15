# StockSmart

Inventory and sales tracker for a small electronics and stationery shop, built with MongoDB, Express, React (Vite), and Node.js.

## Setup

### 1. Server
```bash
cd server
npm install
cp .env.example .env
# Update MONGODB_URI and JWT_SECRET in .env
npm run dev
```

### 2. Client
```bash
cd client
npm install
cp .env.example .env
npm run dev
```

## Environment Variables

**Server (`server/.env`)**
- `PORT` (default `5000`)
- `MONGODB_URI` (MongoDB connection string; database `stocksmart` is selected)
- `JWT_SECRET`
- `JWT_EXPIRES_IN` (default `1d`)
- `CLIENT_URL` (default `http://localhost:5173`)
- `NODE_ENV`

**Client (`client/.env`)**
- `VITE_API_URL` (default `http://localhost:5000/api`)

## REST API

- `POST /api/auth/register` — Register shop owner (`201`)
- `POST /api/auth/login` — Login (`200`, or `401` on invalid credentials)
- `GET /api/auth/me` — Current authenticated user (`200`)
- `GET /api/products` — List owner products with `search`, `category`, `lowStock=true`, `page`, `limit`
- `POST /api/products` — Create product with SKU + paise validation (`201`)
- `GET /api/products/:id` — Get owner-scoped product (`404` if missing/not owned)
- `PUT /api/products/:id` — Update product (`200`)
- `DELETE /api/products/:id` — Delete product and cascade-delete movements (`200`)
- `GET /api/products/:id/movements` — List movements newest first, optional `type` filter
- `POST /api/products/:id/movements` — Record `in`, `sale` (atomic optimistic concurrency), or `adjustment` (`201`)
- `GET /api/sales?from=&to=` — IST-dated sales report with GST, taxable, cost, profit, and totals
- `GET /api/dashboard/stats` — Owner-scoped aggregation stats and low-stock watchlist
- `GET /api/admin/owners` — Admin-only (`403` for owners) summary of all owners

## Business Rules & Assumptions

- **Money:** All monetary amounts are stored and computed in integer paise using `BigInt` half-up rounding (`mulDivRound`). Rupees are converted via string splitting (`rupeesToPaise`) and formatted with Indian digit grouping (`₹12,34,567.50`).
- **Low Stock:** Strictly `quantity < lowStockThreshold` (e.g., quantity `5` with threshold `5` is not low).
- **Adjustments:** Negative adjustments remove value at the current weighted-average cost (`round(stockValue * |q| / quantity)`) with no GST or profit; positive adjustments add value at the current weighted-average cost (`0` if current quantity is `0`). Every movement stores a signed `valueChange` so `product.stockValue === Σ valueChange` and `product.quantity === Σ quantity`.
- **IST Dates:** Computed via pure UTC arithmetic with a `+330` minute offset.

## Acceptance Test Output

Executed via `cd server && npm test` (`node tests/run-acceptance.js` against `mongodb-memory-server`):

```
Unit tests: Money, SKU, IST utilities
  PASS: formatINR formats Indian digit grouping with 2 decimals
  PASS: mulDivRound rounds half up using BigInt
  PASS: rupeesToPaise parses string without float inaccuracy
  PASS: SKU validation: 4 valid and 2 invalid cases from section 4.5
  PASS: IST date: 2026-12-08T19:00:00Z belongs to 2026-12-09

Auth, Ownership, Low Stock, Cascade Delete
  PASS: Protected route without token returns 401
  PASS: Admin route returns 403 for owner
  PASS: Ownership isolation: another owner gets 404
  PASS: Low stock is strictly quantity < lowStockThreshold (qty 5 / threshold 5 is NOT low)
  PASS: Cascade delete removes all movements for deleted product

Acceptance sequence (4.7a), Concurrency, and IST Sales Report
  PASS: Full costing sequence from section 4.7a
  PASS: Concurrency: quantity 5, two simultaneous sales of 5 -> one 201, one 400, final qty 0
  PASS: Sales report IST date boundary: 2026-12-08T19:00:00Z shows as 2026-12-09

Summary: 13 passed, 0 failed
```
