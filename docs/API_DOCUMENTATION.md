# API Documentation

Base URL: `/api/v1`

Success format:

```json
{ "success": true, "message": "string", "data": {}, "meta": {} }
```

Error format:

```json
{ "success": false, "message": "string", "errors": [] }
```

Private endpoints require `Authorization: Bearer <accessToken>`.

## Authentication

| Method | Endpoint | Purpose | Auth | Body/query |
|---|---|---|---|---|
| POST | `/auth/register` | Create account and tokens | No | `name,email,password,confirmPassword?` |
| POST | `/auth/login` | Authenticate | No | `email,password` |
| POST | `/auth/refresh` | Rotate to new token pair | No | `refreshToken` |
| POST | `/auth/logout` | Revoke token version | Bearer | none |
| GET | `/auth/me` | Get profile | Bearer | none |
| PATCH | `/auth/me` | Update name/email | Bearer | `name?`, `email?` |
| PATCH | `/auth/password` | Change password | Bearer | `currentPassword,newPassword` |

Errors include `401` invalid credentials/token, `409` duplicate email, `422` validation, and `500` auth configuration failure.

## Products

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/products` | Search/list/paginate | Public |
| GET | `/products/categories` | Distinct active categories | Public |
| GET | `/products/:id` | Product detail | Public |
| POST | `/products` | Create product | Admin |
| PATCH | `/products/:id` | Update product | Admin |
| DELETE | `/products/:id` | Delete product | Admin |

Product list query:

`page`, `limit`, `search`, `category`, `minPrice`, `maxPrice`, `sortBy` (`name|price|createdAt|rating`), `order` (`asc|desc`).

The backend filters `active !== false`, so missing `active` remains visible.

## Cart

All routes require bearer auth.

| Method | Endpoint | Purpose | Body |
|---|---|---|---|
| GET | `/cart` | Cart plus totals | none |
| POST | `/cart/items` | Add item | `productId,quantity` |
| POST | `/cart/merge` | Merge guest items | `items:[{productId,quantity}]` |
| PATCH | `/cart/items/:productId` | Set quantity | `quantity` |
| DELETE | `/cart/items/:productId` | Remove item | none |
| DELETE | `/cart` | Clear cart | none |

Possible `404` missing cart/item/product and `409` unavailable/insufficient stock.

## Orders and payments

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/orders/checkout` | Reserve cart stock/create Stripe PaymentIntent | Bearer |
| GET | `/orders/:orderId` | Read owned order | Bearer |
| POST | `/orders/webhook` | Signed Stripe event | Stripe signature |

Checkout body: `{ "checkoutKey": "<UUID>" }`.

Possible `400` cart/Stripe issues, `409` empty or unavailable cart/reservation conflict, `503` webhook configuration, `404` order ownership mismatch.

## Utility

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Database status |
| GET | `/api/openapi.json` | OpenAPI JSON |
| GET | `/api/docs` | Swagger UI |

## Documentation inconsistencies

- DELETE product sends `204` with no JSON success envelope; this differs from normal envelope conventions.
- OpenAPI descriptions are incomplete for request bodies and full response schemas.
- Webhook response is `{ received: true }`, not the standard success envelope.
- There is no frontend/admin endpoint for addresses, wishlist, reviews, coupons, refunds, or order administration.
