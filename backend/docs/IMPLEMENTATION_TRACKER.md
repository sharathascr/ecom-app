# Backend implementation tracker

| Area | Status | Notes |
|---|---|---|
| Environment config and MongoDB startup | Implemented | Root legacy Mongo/port variable names are supported as fallbacks; database connection is required before listen. |
| User model and authentication | Implemented | bcrypt, access/refresh JWT, logout revocation, profile/password APIs. |
| Product catalog | Implemented | Public list/detail/search/filter/sort/page; admin-only create/update/delete. |
| Persistent cart | Implemented | User-owned cart, live product price/stock checks, and guest-cart merge. |
| Security/error middleware | Implemented | Helmet, CORS allow-list, body limits, rate limits, validation, centralized errors. |
| Seed | Implemented | Repeatable product upsert from root `db.json`; optional admin upsert. |
| Tests | Implemented | Vitest + Supertest + ephemeral MongoDB; see `BACKEND_TEST_PLAN.md`. |
| OpenAPI/Postman | Implemented | Swagger endpoint and importable collection. |
| React integration | Implemented | API base, auth/session refresh, profile, catalog/detail, guest/local and remote cart, and guest-cart merge wired. |
| Orders, payments, addresses, wishlist, reviews, image uploads | Out of current UI scope | No corresponding complete workflow exists in inspected frontend. |
