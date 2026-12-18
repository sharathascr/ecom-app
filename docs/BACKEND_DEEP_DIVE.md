# Backend Deep Dive

## Server entry point

`backend/src/server.js`:

1. Validates environment configuration.
2. Connects MongoDB.
3. Creates the HTTP server with the Express app.
4. Starts a 30-second checkout-expiry sweep when Stripe secret configuration exists.
5. Handles SIGINT/SIGTERM, closes HTTP, disconnects Mongoose, and exits.

Startup fails and exits with a non-zero path if environment validation or initial MongoDB connection fails.

## Express initialization

`backend/src/app.js` creates the app, installs security/middleware, mounts routes, and adds not-found/error handlers.

Security middleware includes Helmet, CORS allow-list, JSON size limits, rate limits, and bearer authentication. Stripe webhook parsing occurs before `express.json` so signature verification receives the raw body.

## Routes

Route definitions are in:

- `src/routes/authRoutes.js`
- `src/routes/productRoutes.js`
- `src/routes/cartRoutes.js`
- `src/routes/orderRoutes.js`

## Middleware

### `authenticate`

Reads `Authorization: Bearer <token>`, verifies issuer/type/signature, loads the user, and compares `tokenVersion`. Invalid or expired tokens become `401`.

### `authorize(...roles)`

Checks `req.user.role`. It is used for admin product mutations.

### `validate(schema, source)`

Runs Zod `safeParse` and stores parsed input in `req.validated`. For route params and query, source is `"params"` or `"query"`; body is the default.

### Error handling

`AppError` carries status and field errors. `asyncHandler` forwards rejected promise/controller errors to Express. `errorHandler` centralizes status and JSON envelope behavior.

## Services

| Service | Responsibility |
|---|---|
| `authService` | Password hashing, JWTs, profile/password operations, token revocation |
| `productService` | Search/filter/aggregate/sort/pagination and product CRUD |
| `cartService` | Guest merge and server cart totals/stock |
| `orderService` | Stripe checkout, inventory reservation, webhooks, expiry |

## Request lifecycle

```mermaid
sequenceDiagram
  participant F as React
  participant R as Express Route
  participant V as Zod/Auth Middleware
  participant C as Controller
  participant S as Service
  participant M as Mongoose
  participant DB as MongoDB

  F->>R: HTTP request
  R->>V: validation/auth/roles
  V-->>C: req.validated / req.user
  C->>S: domain operation
  S->>M: Mongoose operation
  M->>DB: MongoDB command
  DB-->>M: document/result
  M-->>S: document/result
  S-->>C: serialized domain result
  C-->>F: success/error JSON
```

## Response structure

Success:

```json
{
  "success": true,
  "message": "Products retrieved successfully",
  "data": [],
  "meta": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Request validation failed",
  "errors": [
    { "field": "email", "message": "Invalid email" }
  ]
}
```

DELETE product returns raw `204`, not the normal success envelope.
