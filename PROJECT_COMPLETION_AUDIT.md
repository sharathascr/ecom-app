# Project Completion Audit

Audit scope: the checked-in React/Vite storefront and Express/Mongoose API, as inspected on 2026-12-18. This is a code and workflow audit, not a penetration test or a review of a live MongoDB deployment.

## Architecture

- Frontend: React 19, Vite 8, React Router, Redux Toolkit, React Hook Form, and plain CSS.
- Backend: Node.js ESM, Express 5, Mongoose 9, Zod, JWT, bcrypt, Helmet, CORS, and express-rate-limit.
- Persistence: MongoDB `users`, `products`, and `carts` collections. Product records may also have an optional `legacyId` for existing numeric storefront IDs.
- API base: `/api/v1`; frontend calls the API through `VITE_API_BASE_URL`. Vite proxies `/api` to the backend in development.
- Verification currently available: root `npm run lint`, root `npm run build`, and `npm test` from `backend`.

## Feature audit

| Feature | Current status | Missing functionality / evidence | Required changes | Priority |
|---|---|---|---|---|
| Storefront catalog and product details | Partially implemented | Catalog and product detail read API data; no reviews, product variants, or image management. | Keep catalog and details API-backed; define variants/reviews only if required. | P1 |
| Product search, category, price filters and sorting | Partially implemented | Search, category, discounted price bounds, and price sort now reach the API; pagination resets when query controls change. Frontend interaction coverage remains manual. | Add focused frontend tests for query changes, debounce, and returned results. | P1 |
| Catalog pagination / infinite scroll | Partially implemented | API pagination metadata is used; the grid appends 12-item pages and has an observer, loading/error states, and a manual fallback. Browser smoke test loaded 12 then 5 products from a two-page dataset. Needs broader coverage (failed-page retry and filter changes). | Preserve duplicate-request guard; add focused frontend integration tests. | P1 |
| Registration and sign-in | Partially implemented | Backend hashes passwords, validates requests, issues access/refresh JWTs, and limits auth endpoints. Frontend stores both tokens in `sessionStorage`; no email verification or password reset. | Before production, prefer HttpOnly Secure SameSite refresh-token cookies with CSRF protection; add account recovery and verification if the business requires them. | P1 |
| Logout, session refresh, protected profile | Partially implemented | Token-version revocation, refresh, protected profile and profile edits exist. Client tokens remain accessible to JavaScript; only one browser-tab session behavior is covered by the design. | Adopt a production session strategy and test expiry/revocation across concurrent requests. | P1 |
| Cart | Partially implemented | Guest cart is in Redux memory; it is lost on reload. Authenticated cart is stored in MongoDB, with stock checks and server-calculated totals. | Persist guest carts if reload persistence is required; decide behavior for deleted/inactive products and stock changes. | P1 |
| Checkout, orders and payments | Partially implemented | Authenticated Stripe Elements checkout creates USD orders, reserves stock transactionally for 15 minutes, verifies signed payment webhooks, and expires unpaid intents. Late captured payments are flagged for manual review and block further checkout. Shipping/tax, automatic refunds, fulfillment, admin order review, and automated late-payment resolution are not implemented. | Configure test/live Stripe keys and webhooks; add an operator workflow for manual-review payments; define shipping/tax and fulfillment before launch. | P1 |
| Admin product management | Partially implemented | Admin-only product create/update/delete endpoints exist; no admin UI, audit log, or media upload workflow. | Add operational UI and audit trail if administrators need self-service catalog management. | P2 |
| Responsive UI and accessibility | Needs verification | Responsive CSS and reduced-motion behavior exist; only limited mobile width checks have been performed. No automated accessibility tests are configured. | Test mobile/tablet/desktop routes and keyboard/screen-reader flows; add automated accessibility checks. | P2 |
| API validation and error handling | Partially implemented | Zod validation, consistent response envelopes, centralized Express error handling, and rate limits exist. API has no request correlation IDs or external error monitoring. | Add production observability and verify error envelopes at frontend boundaries. | P2 |
| Security configuration | Partially implemented | Helmet, input validation, authentication, authorization, CORS allow-list, and rate limiting exist. Browser-stored refresh tokens increase impact of XSS; no security assessment has been performed. | Move refresh credentials to secure cookies, review deployment CORS/proxy trust, add CSP strategy, and perform security review before launch. | P1 |
| Operations and deployment | Partially implemented | Environment validation, MongoDB-first startup, health endpoint, and shutdown handlers exist. No CI pipeline, deployment manifests, backups, migrations, or monitoring are present in the repository. | Define hosting/CI, backup/restore, index deployment, and alerting policies. | P2 |
| Frontend automated tests | Partially implemented | Vitest and Testing Library now cover catalog paging and search query changes; auth, cart and failure-path component tests are still absent. | Add focused tests for API client, auth forms, cart workflows, and page-load failure/retry. | P2 |
| Backend automated tests | Partially implemented | Vitest/Supertest tests cover auth, products, admin authorization, carts and guest-cart merge; no live deployment integration test. | Extend regression coverage for imported product data and pagination/filter edge cases. | P2 |

## Frontend-to-backend mapping

| Frontend page/workflow | API endpoint(s) | MongoDB model(s) |
|---|---|---|
| Home/catalog, filters, search, product paging | `GET /api/v1/products`, `GET /api/v1/products/categories` | `Product` |
| Product detail | `GET /api/v1/products/:id` | `Product` |
| Registration and sign-in | `POST /api/v1/auth/register`, `POST /api/v1/auth/login` | `User` |
| Session restore/refresh/logout | `GET /api/v1/auth/me`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout` | `User` |
| Profile and password | `PATCH /api/v1/auth/me`, `PATCH /api/v1/auth/password` | `User` |
| Signed-in cart | `GET /api/v1/cart`, `POST /api/v1/cart/items`, `PATCH /api/v1/cart/items/:productId`, `DELETE /api/v1/cart/items/:productId`, `DELETE /api/v1/cart` | `Cart`, `Product`, `User` |
| Guest cart merge | `POST /api/v1/cart/merge` | `Cart`, `Product`, `User` |
| Authenticated checkout and order confirmation | `POST /api/v1/orders/checkout`, `GET /api/v1/orders/:orderId`, Stripe webhook at `POST /api/v1/orders/webhook` | `Order`, `Cart`, `Product`, `User`, Stripe PaymentIntent |
| Admin catalog writes (API only) | `POST/PATCH/DELETE /api/v1/products` | `Product`, `User` |

## Dependencies and implementation order

1. Configure Stripe test credentials and a signed webhook endpoint; validate end-to-end payment in Stripe test mode.
2. Add admin/support tooling for resolving late-payment manual-review cases and define refund/fulfillment operations.
3. Decide shipping and tax behavior before calculating or collecting those amounts.
4. Select secure production session/token handling before deploying customer accounts; add CI/deployment, monitoring, backup/restore, accessibility, and responsive verification.

## Completed in this audit pass

- Replaced the template root README with project setup, environment, seed, verification, and current-scope guidance.
- Removed unused root dependencies duplicated by the backend, removed the obsolete incompatible JSON Server script, and updated the lockfile. Full npm audits report zero vulnerabilities for both packages.
- Removed plaintext user records from `db.json`; product seed records were retained.
- Connected catalog search, categories, discounted-price bounds/sorting, and pagination to the API. Query changes restart the pagination sequence.
- Kept imported products without an `active` field visible in both catalog and cart responses; explicit `active: false` products remain hidden.
- Added frontend Vitest/Testing Library infrastructure and tests for infinite-scroll page loading and server-backed search changes.
- Added authenticated Stripe checkout, server-priced USD orders, transactional inventory reservation, verified/idempotent webhooks, 15-minute expiry and inventory release, order confirmation polling, and late-success manual-review handling.
- Documented Stripe environment configuration, webhook events, local MongoDB replica-set requirement, and the current shipping/tax/refund/fulfillment limitations.
- Marked pre-integration frontend backlog/checklist documents as historical so they are not mistaken for current status.

### Verification run

- `npm run lint` (repository root): passed.
- `npm test` (repository root): passed, 2 frontend tests.
- `npm run build` (repository root): passed.
- `npm test` (`backend`): passed, 22 tests including mocked Stripe checkout, webhook, expiry, and manual-review cases.
- `npm audit` (root and `backend`): passed, zero vulnerabilities in each package.
- Browser smoke test against an isolated in-memory database: verified API-backed search, category filtering, discounted-price filtering/sorting, 12-item pagination, loading the remaining 5 items, and the end-of-catalog state. No live MongoDB data was modified.

## Verified behavior and known limitations

- Backend product listing excludes documents explicitly marked `active: false`, but includes imported documents where `active` is missing.
- Cart reads also keep imported products with a missing `active` field visible; explicitly inactive products remain excluded.
- Catalog search, category, discounted-price filters, and sorting are sent to the paginated API; changing a query starts a fresh page sequence.
- The backend API uses the `products` collection through the Mongoose `Product` model.
- `backend/src/scripts/seed.js` upserts the sample products from root `db.json`; it is not required when the configured database already contains products.
- Root package dependencies no longer duplicate unused backend or mock-server packages; both frontend and backend npm audits report zero vulnerabilities after compatible updates.
- The old root seed file contained plaintext user records unrelated to product seeding; those records were removed, leaving product seed data intact.
- The root README now documents setup and currently implemented scope; deployment-specific instructions still depend on the target hosting platform.
- Checkout inventory updates require a MongoDB replica set because they use transactions; the sample local URI now includes `replicaSet=rs0`.
- Stripe calls and webhooks are mocked in tests. No real Stripe account, production webhook, live MongoDB deployment, or external security assessment has been verified.
- A late successful payment after expiry is not automatically refunded or fulfilled; the order is cancelled and flagged for manual resolution. No admin interface for resolving this state is included.
