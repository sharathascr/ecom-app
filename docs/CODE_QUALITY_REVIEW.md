# Code Quality Review

## Strengths

- The backend separates routes, controllers, services, models, middleware, validators, and utilities.
- Zod validation is centralized and used before controllers.
- Mongoose models define validators and key indexes.
- Auth uses issuer/type checks and `tokenVersion`.
- Checkout uses MongoDB transactions and Stripe idempotency.
- Frontend API calls are centralized in services and `apiClient`.
- Redux uses async thunks for cart operations.
- Existing tests cover core backend modules and some catalog frontend behavior.

## Critical/high findings

1. **Refresh tokens in `sessionStorage`**
   - Location: `src/services/authSession.js`.
   - JavaScript-readable refresh tokens increase XSS impact. Move to Secure HttpOnly cookies and implement CSRF protections.

2. **No production CORS/CSP/deployment verification**
   - CORS is allow-list based, and Helmet is enabled, but CSP, HTTPS, proxy trust, and secret management are deployment concerns outside source code.

3. **Checkout/release consistency has operational edge cases**
   - Stripe is separate from MongoDB transactions. The code has recovery paths and manual review, but no operator/refund/fulfillment workflow.

4. **Cart race exposure**
   - Cart changes perform stock checks and save, but do not use a transaction for every cart update against product stock. Concurrent checkout/cart operations can race.

5. **Password login rate limit scope**
   - `loginLimiter` is in-memory and process-local. Multiple backend replicas do not share limits.

## Medium findings

- `useFetch` is effect-driven and has no cancellation/AbortController support.
- Product search uses escaped regex; text search index is unused.
- Guest cart is not reload-persistent.
- `CartItem` caps visible quantity options at 5, inconsistent with backend maximum 100 even though current quantity is appended.
- Filter numeric inputs dispatch strings, but backend coercion handles them. This weakens local state typing.
- `authService.updateProfile` only updates session storage if access/refresh tokens remain non-null.
- `Profile` frontend validation is not identical to all backend constraints, but server remains authoritative.
- `AppLayout` uses cart load once per user ID; it does not re-run on other cart mutations unless components dispatch explicit operations.
- Error UI is inconsistent: Toastify plus inline role alerts, with no shared error component.

## Low/optional improvements

- Remove unused `TestPage` route or mark it clearly as a demo.
- Consolidate duplicate state shape conversions in cart slice.
- Add frontend test coverage for auth, cart, profile, Stripe, and API refresh.
- Add request IDs and structured logs.
- Add backend migration/version tooling.
- Add explicit indexes for frequent order status/expiry operations.
- Add OpenAPI request/response schemas rather than generic placeholders.

## SOLID/separation assessment

The service/controller split is sound for the small codebase. `orderService` is large and has multiple responsibilities (reservation, payment events, expiry, serialization), making a domain-level split worthwhile as the system grows.

`cartService.formatCart` mixes population, serialization, and totals. This is acceptable but could be factored into dedicated cart pricing utilities.
