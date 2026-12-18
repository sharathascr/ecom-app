# Missing and Incomplete Implementations

## Password recovery and email verification

- **State:** Missing.
- **Evidence:** Auth routes only register/login/refresh/logout/me/password.
- **Missing:** Reset token lifecycle, email delivery, verification state, and expired-link handling.
- **Why:** Accounts cannot be recovered or verified without operator intervention.
- **Recommendation:** Add verification/reset models or signed opaque tokens, short expiry, one-time use, and email rate limiting.

## Wishlist

- **State:** Missing.
- **Evidence:** No Wishlist model, route, Redux slice, or UI.
- **Missing:** Add/remove/list operations and persistence.
- **Recommendation:** Define guest/signed-in behavior and add a dedicated collection or user relationship.

## Addresses/shipping/tax

- **State:** Missing.
- **Evidence:** Checkout only reserves and charges the Stripe total.
- **Missing:** Address validation, shipping options, tax engine, and checkout address capture.
- **Recommendation:** Add address model/API and Stripe payment/price calculation integration.

## Coupons and discounts

- **State:** Product-level discounts only.
- **Evidence:** `discountPercentage` exists on `Product`.
- **Missing:** Coupon codes, usage limits, cart-level discount, validation, and audit.
- **Recommendation:** Add coupon model, immutable order snapshot, and server-side redemption validation.

## Reviews and ratings

- **State:** Display fields only.
- **Evidence:** `rating` and `reviews` are static product fields; no review collection/routes.
- **Missing:** Create/edit/delete reviews, verified-purchase checks, aggregation, moderation.
- **Recommendation:** Add review model and transaction/aggregation update for product rating.

## Admin UI and operations

- **State:** Admin API exists; UI missing.
- **Evidence:** Product POST/PATCH/DELETE routes with role authorization.
- **Missing:** Catalog dashboard, order management, payment/manual-review resolution, refunds, fulfillment, audit log.
- **Recommendation:** Build protected admin routes and server operations with explicit authorization.

## Image upload

- **State:** Missing.
- **Evidence:** Product `image`/`images` are strings, with no upload route or media service.
- **Missing:** Signed upload, MIME validation, storage, resizing, and deletion.
- **Recommendation:** Use object storage with server-issued signed uploads or server multipart handling.

## Guest cart persistence

- **State:** Partially implemented.
- **Evidence:** Redux memory survives navigation but not reload.
- **Missing:** localStorage or server guest-cart session.
- **Recommendation:** Persist with versioned storage and sanitize/revalidate against server stock.

## Accessibility testing

- **State:** Partially implemented.
- **Evidence:** Semantic labels and ARIA states exist.
- **Missing:** Automated accessibility tests, keyboard/contrast/screen-reader review.
- **Recommendation:** Add jest-axe or equivalent and focused route tests.

## CI/CD/deployment

- **State:** Missing.
- **Evidence:** No deployment manifests or workflow files.
- **Missing:** CI, lint/test/build jobs, deployment, backups, migrations, monitoring.
- **Recommendation:** Add GitHub Actions or selected CI and environment-specific deployment configuration.
