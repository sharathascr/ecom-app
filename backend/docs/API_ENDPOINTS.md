# API endpoints

Base path: `/api/v1`. Private endpoints require `Authorization: Bearer <accessToken>`. API responses use:

```json
{ "success": true, "message": "…", "data": {}, "meta": {} }
```

Validation errors return HTTP 422 with `{ "success": false, "message": "Request validation failed", "errors": [{ "field": "…", "message": "…" }] }`. Other errors use the same envelope. Product list `data` is an array and `meta` contains `page`, `limit`, `total`, and `totalPages`.

## Health

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Service and MongoDB connection state |

## Authentication

| Method | Path | Access | Request |
|---|---|---|---|
| POST | `/auth/register` | Public, rate-limited | `{ name, email, password, confirmPassword? }` |
| POST | `/auth/login` | Public, rate-limited | `{ email, password }` |
| POST | `/auth/refresh` | Public, rate-limited | `{ refreshToken }` |
| POST | `/auth/logout` | Authenticated | Bearer token |
| GET | `/auth/me` | Authenticated | Bearer token |
| PATCH | `/auth/me` | Authenticated | `{ name? , email? }` |
| PATCH | `/auth/password` | Authenticated | `{ currentPassword, newPassword }` |

Registration creates customer accounts only. Passwords must be at least eight characters with uppercase, lowercase, and a digit. Auth responses include `user`, `accessToken`, and `refreshToken`; user objects never include password hashes.

## Products

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/products` | Public | Search/list/filter/sort/paginate |
| GET | `/products/categories` | Public | Distinct active category names |
| GET | `/products/:id` | Public | Product detail |
| POST | `/products` | Admin | Create product |
| PATCH | `/products/:id` | Admin | Update product |
| DELETE | `/products/:id` | Admin | Delete product |

Supported list query: `page` (1+), `limit` (1–100), `search`, `category`, `minPrice`, `maxPrice`, `sortBy` (`name|price|createdAt|rating`), `order` (`asc|desc`). Price bounds are inclusive and use the discounted selling price; they can be combined with search/category. IDs accept either Mongo ObjectIds or seeded legacy IDs.

Product create fields: `name`, `category`, `price`, optional `description`, `currency`, `brand`, `rating`, `reviews`, `stock`, `discountPercentage`, `image`, `images`, `tags`, and `active`. Product edits require at least one valid field.

## Cart

| Method | Path | Access | Request |
|---|---|---|---|
| GET | `/cart` | Authenticated | — |
| POST | `/cart/items` | Authenticated | `{ productId, quantity }` |
| POST | `/cart/merge` | Authenticated | `{ items: [{ productId, quantity }] }` |
| PATCH | `/cart/items/:productId` | Authenticated | `{ quantity }` |
| DELETE | `/cart/items/:productId` | Authenticated | — |
| DELETE | `/cart` | Authenticated | — |

Quantity must be an integer from 1 to 100 and cannot exceed available stock. `productId` accepts a string or the existing numeric mock-product ID; quantity accepts a JSON number or numeric string. A cart response includes `items`, `itemCount`, `subtotal`, `originalTotal`, and `discountTotal`; each item includes a live product and server-computed original, discount, and final line totals.

The merge endpoint validates all requested guest items and stock before saving the combined cart.

## Checkout and orders

| Method | Path | Access | Request |
|---|---|---|---|
| POST | `/orders/checkout` | Authenticated | `{ "checkoutKey": "<UUID>" }` |
| GET | `/orders/:orderId` | Authenticated, owner only | — |
| POST | `/orders/webhook` | Stripe signature | Stripe-signed raw event body |

Checkout snapshots the current discounted product prices in integer USD cents, reserves available inventory in a MongoDB transaction, and creates a Stripe PaymentIntent. Repeating checkout while an order is pending returns the existing PaymentIntent rather than reserving stock twice. The order is `pending` until the server verifies Stripe's `payment_intent.succeeded` webhook; browser confirmation alone does not confirm an order.

Unpaid PaymentIntents are cancelled after 15 minutes. A background sweep runs in the API process every 30 seconds; canceled orders release their reserved inventory transactionally. MongoDB must support transactions (use a replica set, including for local development). Stripe webhook signing is verified against the unparsed request body.

If Stripe reports success after the reservation has expired or the order was already cancelled, the order remains cancelled, inventory is released, and `paymentException` is set to `manual_review`. The app does not automatically refund or fulfill that payment. Operations must review the payment in Stripe; another checkout for that account is blocked while this exception remains unresolved.

Configure backend `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`, and frontend `VITE_STRIPE_PUBLISHABLE_KEY`. The webhook must deliver `payment_intent.succeeded` and `payment_intent.canceled` events to `/api/v1/orders/webhook`. Stripe test mode should be used until live keys and webhook signing are configured in the deployment environment. Shipping and tax are currently omitted; the displayed USD amount is the full payment amount.

## API documentation

Swagger UI: `/api/docs`. OpenAPI JSON: `/api/openapi.json`. An importable Postman collection is at `postman/ecommerce-backend.postman_collection.json`.
