# Backend architecture

The backend is a modular Express API. `src/app.js` assembles middleware and routes; `src/server.js` validates configuration, connects to MongoDB, and only then listens. `backend/app.js` remains a compatibility entry point to the modular server.

```text
HTTP request
  -> Helmet / CORS / JSON size limit / Morgan / API rate limit
  -> /api/v1 route
  -> request validator
  -> authentication / role authorization where required
  -> controller (HTTP mapping)
  -> service (business rules)
  -> Mongoose model
  -> centralized error handler
```

Authentication uses bcrypt password hashes and signed bearer access/refresh JWTs. `tokenVersion` lets logout and password changes revoke existing tokens. Product and cart totals are calculated from stored product records. Cart records are scoped to a user ID in the API and MongoDB.

Mongoose models: `User`, `Product`, and `Cart`. See [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) and [API_ENDPOINTS.md](./API_ENDPOINTS.md).

## Deliberate scope limits

The reviewed app implements product browsing/search/price filtering, signup/sign-in, and a Redux cart; its profile is a placeholder and checkout only displays a summary. No order submission, payment provider, addresses, wishlist, review, upload, or admin UI exists. Those systems are not represented as implemented features by this API. Admin-only product routes are included for catalog maintenance.
