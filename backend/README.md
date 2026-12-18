# Ecommerce backend

Express 5 and MongoDB API for customer authentication, product browsing, and customer-owned carts, wired to the existing React storefront.

## Requirements

- Node.js 22 or later
- MongoDB 7 or later (local or hosted)

## Configure

Copy `.env.example` to `backend/.env` and set unique secrets and a MongoDB URI. The backend also reads the repository-root `.env` for compatibility with the current project; variables already set by the shell take precedence.

Generate separate JWT secrets, for example:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Set that command's output independently for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`. Never commit either `.env` file.

## Run

```powershell
Set-Location backend
npm install
npm run dev
```

The API listens on `PORT` (or legacy `BACKEND_PORT`) and connects to MongoDB before accepting requests. `npm start` starts without file watching. Health: `GET /api/v1/health`. OpenAPI UI: `/api/docs`.

## Seed products and optional development admin

The script upserts products from the root `db.json`; it does not delete database contents. To create/update a local admin account, set both `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in the local environment before running:

```powershell
npm run seed
```

Do not use the development seed account or password in production. Seeded sample products use the source numeric IDs as `legacyId`, so clients can address them with their existing IDs.

## Test

```powershell
npm test
```

Tests use `mongodb-memory-server` and do not connect to a configured development database.

## API conventions

API endpoints are under `/api/v1`. Success and error payloads use `{ success, message, data, meta? }` and `{ success: false, message, errors }`. Private operations require `Authorization: Bearer <accessToken>`. Access tokens last 15 minutes; refresh tokens last 7 days and are exchanged at `/api/v1/auth/refresh`.

See `docs/API_ENDPOINTS.md`, `/api/openapi.json`, and `postman/ecommerce-backend.postman_collection.json`.

## Current scope and production caveats

- Implemented: registration/login/logout/token refresh/profile/password updates, public product search/filter/sort/pagination/detail, admin product CRUD, derived category listing, and persistent customer carts with server-side prices/stock checks.
- Not implemented: orders, address book, payments, wishlist, product image uploads, reviews, and admin dashboard. The current checkout only calculates a cart summary.
- The frontend stores JWTs in `sessionStorage` for this prototype. Before production, move refresh tokens to HttpOnly Secure SameSite cookies with CSRF protection.
- Before production, deploy behind HTTPS, configure a production MongoDB replica set/network policy, use a secret manager, monitor logs, back up data, choose secure token storage for the frontend, and complete operational/security review.
