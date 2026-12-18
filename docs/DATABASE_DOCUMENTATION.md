# Database Documentation

## Connection

`backend/src/config/db.js` calls `mongoose.connect(getEnv().mongoUri, { serverSelectionTimeoutMS: 10000 })`.

Valid environment keys are `MONGO_URI` and legacy-compatible `MONGODB_CONNECTION_URL`. Startup rejects missing MongoDB configuration. Checkout transactions require a replica set.

## Collections and models

| Model | Collection | Purpose |
|---|---|---|
| `User` | `users` | Account identity, hashed password, role, token version |
| `Product` | `products` | Catalog, price, discount, inventory, and metadata |
| `Cart` | `carts` | One cart per user and product quantities |
| `Order` | `orders` | Checkout snapshot, Stripe PaymentIntent, status, expiry |

## Relationships

```mermaid
erDiagram
  USER ||--|| CART : owns
  USER ||--o{ ORDER : places
  CART ||--o{ CART_ITEM : contains
  PRODUCT ||--o{ CART_ITEM : referenced-by
  ORDER ||--o{ ORDER_ITEM : snapshots
```

- `Cart.user` is an ObjectId reference to `User` and unique.
- `Cart.items[].product` references `Product`.
- `Order.user` references `User`.
- `Order.items[].productId` stores a product ObjectId snapshot but is not a Mongoose `ref`.
- Orders store item names and cents in snapshots; future product changes do not alter an order.

## User

Fields: name, normalized unique email, hidden password hash, role, hidden token version, timestamps.

Indexes:

- Unique index on email, created by `unique: true`.
- No explicit compound account index.

## Product

Fields include legacy numeric ID, name, description, category, price/currency, brand, rating/reviews, stock, discount, image(s), tags, active status, timestamps.

Indexes:

- Unique sparse `legacyId`.
- `{ category: 1, active: 1 }`.
- `{ price: 1, active: 1 }`.
- Text index over name, description, brand, and tags.

The implementation does not use MongoDB text search; `productService.list` uses escaped case-insensitive regular expressions and an aggregation pipeline.

## Cart

`Cart.user` is unique. Product quantities are integer-valued and minimum 1.

The schema does not enforce unique product entries at the database level; `cartService` finds/updates existing entries by object ID.

## Order

Fields include user, checkout key, item snapshots, cents amount, USD currency, status, payment exception, PaymentIntent ID, expiry, timestamps.

Indexes:

- Unique `(user, checkoutKey)`.
- Unique partial index allowing only one pending order per user.
- `expiresAt` index.
- Sparse unique `paymentIntentId`.

## Operations

- `Product.aggregate` performs active filtering, discounted-price calculation, sorting, skip/limit, and projection.
- Product search uses regex on name, description, brand, and tags.
- Cart reads populate product documents.
- Checkout transactions:
  - Start a Mongoose session.
  - Read cart and decrement product stock atomically.
  - Create an order snapshot.
  - Create the Stripe PaymentIntent after the transaction.
  - Release inventory and cancel the order if Stripe creation fails.
- Signed webhook success/cancel handling uses transactions.

## Pagination

`GET /products` coerces `page` and `limit`; defaults are 1 and 12, maximum limit is 100. Count and aggregate query run concurrently.

## Potential database issues

- Text index exists but is unused.
- Search regexes are not indexed efficiently for substring search.
- Discounted-price filtering/sorting cannot use a normal index because it computes `_catalogPrice`.
- `Order.items.productId` could use a real `ref`, but snapshot semantics intentionally avoid population.
- Cart has no embedded stock reservation field.
- No migration framework or migration history exists.
- No TTL cleanup for completed/cancelled orders; expiry index is application-driven.
- No explicit compound index for order status/expiry beyond `expiresAt` and partial pending index.
- Stripe and MongoDB operations are not a distributed transaction; idempotency and manual recovery are application-managed.
