# E-Commerce Features

## Status summary

| Feature | Status | Evidence |
|---|---|---|
| Account/profile/password | Implemented | Auth routes/services/pages |
| Product browsing/detail | Implemented | Product routes, `Home`, `ProductDetails` |
| Search/filter/sort/pagination | Implemented | Product aggregation and sidebar/query state |
| Guest cart | Implemented locally | Redux memory only |
| Authenticated cart | Implemented | MongoDB cart, stock and totals |
| Guest-cart merge | Implemented | `/cart/merge` and `AppLayout` |
| Checkout/payment | Implemented in test/code scope | Stripe checkout, transactions, webhook |
| Order confirmation | Implemented | Polling page and order read endpoint |
| Wishlist | Missing | No route/model/component |
| Address book/shipping | Missing | No address model/API/UI |
| Coupons/discount codes | Missing | Product discounts only |
| Reviews/ratings | Missing | Rating/review count fields are display-only |
| Admin product UI | Missing | API only |
| Admin orders/support | Missing | No order admin endpoint/UI |

## Product discovery

`Home` debounces search and sends search/category/price/sort/page/limit to `productService`. The backend runs a MongoDB aggregation, calculates discounted price in `$addFields`, sorts, skips, limits, and returns metadata.

The frontend supports manual load-more and a viewport IntersectionObserver sentinel.

## Product details

`ProductDetails` fetches `/products/:id`, accepts Mongo ObjectId or `legacyId`, and dispatches add-to-cart. Stock changes UI availability.

## Cart

Guest cart items are held in Redux. Authenticated cart operations call `/cart` APIs and return server-calculated totals. The backend validates stock and live product availability.

Stock quantity UI is capped at 5 options in `CartItem`, although backend permits quantity up to 100 and then checks actual stock.

## Checkout

```mermaid
sequenceDiagram
  participant C as Checkout
  participant A as orderService
  participant O as Backend
  participant T as Transaction
  participant S as Stripe

  C->>A: POST checkoutKey
  A->>O: POST /orders/checkout
  O->>T: reserve stock/create Order
  T-->>O: order snapshot
  O->>S: create PaymentIntent
  S-->>O: clientSecret
  O-->>C: order + clientSecret
  C->>S: confirmPayment
  S-->>C: redirect/status
  S->>O: signed webhook succeeded/canceled
  O->>T: confirm/cancel + inventory
  C->>O: poll GET /orders/:id
```

Checkout is USD-only. It reserves stock for 15 minutes and stores cents-based snapshot prices. Shipping and tax are not calculated.

A successful Stripe payment after expiry is cancelled and flagged `manual_review`; no automatic refund or fulfillment exists.

## Missing business features

- Address book and shipping methods.
- Tax calculation.
- Coupon/discount-code redemption.
- Inventory transfer/warehouse/fulfillment.
- Refund and cancellation workflows.
- Wishlist persistence.
- Reviews, user-generated ratings, and moderation.
- Admin dashboard, order administration, and manual-review resolution.
- Email receipt/order notifications.
