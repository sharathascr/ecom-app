# Database schema

MongoDB stores three collections. IDs are MongoDB ObjectIds. Product `legacyId` preserves the numeric IDs from the existing mock catalog, allowing the API to resolve either a Mongo ID or legacy product ID.

```mermaid
erDiagram
  USER ||--o| CART : owns
  CART }o--o{ PRODUCT : contains
  USER {
    ObjectId _id
    string name
    string email UK
    string passwordHash
    string role
    number tokenVersion
    date createdAt
    date updatedAt
  }
  PRODUCT {
    ObjectId _id
    string legacyId UK
    string name
    string category
    number price
    number stock
    number discountPercentage
    boolean active
  }
  CART {
    ObjectId _id
    ObjectId user UK
    array items
    date createdAt
    date updatedAt
  }
```

## User

- `email` is normalized to lowercase and uniquely indexed.
- `passwordHash` uses bcrypt and is excluded from normal queries.
- `role` is `customer` by default; public registration cannot set `admin`.
- `tokenVersion` revokes issued JWTs after logout or password change.

## Product

- Catalog fields retain the existing data shape: name, description, category, price, currency, brand, rating, reviews, stock, discount percentage, image, images, and tags.
- Indexed for category/active and price/active filtering, plus text search across name/description/brand/tags.
- `legacyId` is optional, unique, and sparse. Inactive products are hidden from public listing/details and cart addition.

## Cart

- One cart per user, with a unique user reference.
- Each item stores a product reference and a positive integer quantity.
- Product name, price, discount, stock and availability are read from the current product document; the client cannot set final prices.
- Cart values are derived in responses. The cart does not reserve inventory; orders/checkout are not part of the current UI scope.

## Relationships

- `Cart.user -> User._id` (one-to-one).
- `Cart.items[].product -> Product._id` (many cart lines can reference one product).
- There are no separate category documents; category values are stored on products.
