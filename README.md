# Everyday Finds

React storefront and Express/MongoDB API for account management, product discovery, and shopping carts.

## Requirements

- Node.js 22 or later
- MongoDB 7 or later with replica-set transaction support (hosted clusters normally provide this)

## Configure

1. Copy `backend/.env.example` to `backend/.env`.
2. Set `MONGO_URI` to your MongoDB connection string.
3. Generate separate random values of at least 32 characters for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.
4. Set `CLIENT_URL` to the frontend origin. For local development, the default is `http://localhost:5173`.
5. In the root `.env`, set `VITE_API_BASE_URL="/api/v1"` when using the Vite proxy, or set it to the deployed API base URL.
6. Add your Stripe test publishable key as `VITE_STRIPE_PUBLISHABLE_KEY` in the root `.env`. Add `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` to `backend/.env`; never put secret keys in the frontend.

Never commit `.env` files or use sample secrets in production.

Checkout uses MongoDB transactions, so a local MongoDB server must run as a replica set (for example, launch `mongod` with `--replSet rs0` and initialize it once with `mongosh --eval "rs.initiate()"`). The backend sample URI includes `replicaSet=rs0`.

## Install and run

Install the frontend dependencies from the repository root and backend dependencies from `backend`:

```powershell
npm install
Set-Location backend
npm install
Set-Location ..
```

Run both development servers from the repository root:

```powershell
npm run dev:full
```

The frontend is served at `http://localhost:5173`; the API listens on port `8081` by default. To run one server independently, use `npm run dev` at the root for Vite or `npm run dev` in `backend` for the API.

## Seed sample products

To insert/update the sample catalog from root `db.json`, run from `backend`:

```powershell
npm run seed
```

## Stripe checkout (test mode)

Checkout requires a signed-in account. The backend reserves stock and snapshots USD prices when checkout begins, and unpaid reservations expire after 15 minutes. Configure a Stripe webhook for `payment_intent.succeeded` and `payment_intent.canceled` at `/api/v1/orders/webhook`. For local testing, use the Stripe CLI to forward webhook events to `http://localhost:8081/api/v1/orders/webhook`; put the CLI's signing secret in `backend/.env`.

Orders are confirmed only after the backend verifies the Stripe webhook. A successful payment arriving after its reservation expires is flagged for manual review; the app does not automatically refund or fulfill it. Shipping and tax are not calculated. Use Stripe test credentials until live webhook configuration and operational review procedures are in place.

The seed script upserts products by `legacyId`; it does not delete database records.

## Verify

```powershell
# Repository root
npm run lint
npm test
npm run build

# Backend directory
npm test
```

Frontend component tests cover catalog pagination and search using mocked API responses; backend API tests run independently from `backend`.

Backend API documentation is available at `/api/docs`, OpenAPI JSON at `/api/openapi.json`, and the health endpoint at `/api/v1/health`. Detailed endpoints are documented in [backend/docs/API_ENDPOINTS.md](./backend/docs/API_ENDPOINTS.md).

## Current scope

Implemented workflows include registration/sign-in, profile editing, product catalog/search/filtering, product details, guest and authenticated carts, guest-cart merge, and authenticated Stripe checkout with 15-minute inventory reservations. Shipping/tax calculation, automatic refunds, fulfillment automation, password recovery, email verification, order administration, and admin product-management UI are not implemented. See [PROJECT_COMPLETION_AUDIT.md](./PROJECT_COMPLETION_AUDIT.md) for audited status and priorities.

Before production, move refresh-token handling to secure HttpOnly cookies with CSRF protection, configure HTTPS and production CORS, add order/payment administration and support resolution, and establish deployment monitoring and database backup/restore procedures.
