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

Supported list query: `page` (1+), `limit` (1–100), `search`, `category`, `minPrice`, `maxPrice`, `sortBy` (`name|price|createdAt|rating`), `order` (`asc|desc`). Price bounds are inclusive and can be combined with search/category. IDs accept either Mongo ObjectIds or seeded legacy IDs.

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

## API documentation

Swagger UI: `/api/docs`. OpenAPI JSON: `/api/openapi.json`. An importable Postman collection is at `postman/ecommerce-backend.postman_collection.json`.
