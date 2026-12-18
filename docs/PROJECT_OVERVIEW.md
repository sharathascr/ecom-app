# Project Overview

## System summary

**Everyday Finds** is a React/Vite storefront backed by an Express/Mongoose API and MongoDB. The checked-in application implements:

- Customer registration, login, refresh/logout, profile editing, and password changes.
- Public product discovery, category listing, search, filters, sorting, pagination, and product details.
- Guest and authenticated Redux carts, guest-cart merge, server-calculated totals, and server-side stock checks.
- Authenticated Stripe Checkout Elements, transactional 15-minute inventory reservations, signed webhooks, order status, and manual-review handling.
- Admin-only product create/update/delete API operations. There is no admin UI.

The repository has two separate npm applications:

| Area | Entry point | Runtime |
|---|---|---|
| Frontend | `src/main.jsx` | Vite development server, normally port 5173 |
| Backend | `backend/src/server.js` | Node ESM/Express 5, normally port 8081 |
| Database | MongoDB via `backend/src/config/db.js` | Mongoose 9 |

## Core architecture

```mermaid
flowchart LR
  Browser["React 19 SPA"] -->|"REST /api/v1"| Express["Express 5 API"]
  Express --> Services["Backend services"]
  Services --> Mongoose["Mongoose models"]
  Mongoose --> MongoDB["MongoDB"]
  Express --> Stripe["Stripe API"]
  Stripe -->|"signed webhook"| Express
```

## Startup

From the repository root:

1. Install root and backend dependencies.
2. Configure `backend/.env` and the root frontend `.env`.
3. Run `npm run dev:full`, which uses `concurrently` to start Vite and `npm run dev --prefix backend`.
4. Vite serves `http://localhost:5173`.
5. Vite proxies `/api` to `http://127.0.0.1:8081`.
6. The backend validates environment configuration, connects to MongoDB, creates an HTTP server, and starts an order-expiry sweep every 30 seconds.

The backend requires MongoDB replica-set transaction support for checkout.

## Major dependencies

### Frontend

- `react`/`react-dom`: component rendering and SPA UI.
- `react-router-dom`: browser routing and route guards.
- `@reduxjs/toolkit`/`react-redux`: auth, cart, and filter state.
- `react-hook-form`: registration, login, and profile forms.
- `@stripe/react-stripe-js`/`@stripe/stripe-js`: Stripe PaymentElement and payment confirmation.
- `react-toastify`: transient success/error feedback.
- `react-icons`: SVG icon components.
- `vite`: development server and production bundling.
- `vitest`, Testing Library, jsdom: frontend tests.

### Backend

- `express`: HTTP routing and middleware.
- `mongoose`: MongoDB schemas, models, queries, and transactions.
- `bcrypt`: password hashing.
- `jsonwebtoken`: access/refresh JWT creation and verification.
- `zod`: request schema validation.
- `helmet`: baseline HTTP security headers.
- `cors`: origin allow-list.
- `express-rate-limit`: API and authentication throttling.
- `morgan`: HTTP request logging.
- `stripe`: PaymentIntent and webhook operations.
- `swagger-ui-express`: API documentation UI.
- `mongodb-memory-server`/`supertest`/`vitest`: isolated API tests.

## Verification boundary

The repository also contains audit and test evidence from previous runs, but this document is limited to source behavior. It does not verify a live MongoDB, Stripe account, or deployment.
