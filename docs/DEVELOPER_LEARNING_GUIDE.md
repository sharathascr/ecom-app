# Developer Learning Guide

## Node.js and Express

**Concept:** Node.js runs JavaScript outside the browser; Express adds routing and middleware.

**In this project:** `backend/src/server.js` creates an HTTP server and `backend/src/app.js` creates the Express app.

**Flow:** a request enters middleware, matches a route, runs validation/auth, invokes a controller, then a service, and returns JSON.

**Mistakes:** putting database/business logic directly in route callbacks; forgetting centralized error forwarding; trusting `req.body` without validation.

**Interview questions:** What is middleware? How does Express 5 handle rejected async functions? How do you secure and validate HTTP requests?

## MVC versus service layer

**Concept:** Routes and controllers handle HTTP while services contain domain behavior.

**In this project:** `authRoutes -> authController -> authService -> User`; `productRoutes -> productController -> productService -> Product`.

**Why:** it keeps transport concerns separate from reusable business logic.

**Mistake:** making controllers query models directly or duplicating business rules in frontend/backend.

**Interview question:** What responsibility should a controller own, and what belongs in a service or model?

## JWT authentication

**Concept:** JWTs are signed claims, not opaque server sessions.

**In this project:** `issueTokens` creates 15-minute access and 7-day refresh tokens with `sub`, `role`, `tokenVersion`, and `type`. `authenticate` verifies them.

**Common mistakes:** accepting wrong token types, omitting issuer verification, storing refresh tokens unsafely, or never rotating/revoking sessions.

**Interview questions:** JWT vs sessions? Access vs refresh tokens? What happens on logout or password reset?

## Middleware

**In this project:** `helmet`, CORS, Morgan, rate limiting, JSON parsing, authentication, authorization, Zod validation, and errors are middleware.

**Why:** middleware provides composable request/response rules.

**Execution detail:** `validate` stores parsed input as `req.validated`; `authenticate` stores the Mongoose user as `req.user`.

**Mistake:** calling `next()` after sending a response or changing headers after response start.

## Zod validation

**Concept:** Zod parses and validates runtime input.

**In this project:** `backend/src/validators/schemas.js` validates registration, login, products, cart, and checkout.

**Mistake:** using frontend validation as security. Always validate on the backend.

**Interview questions:** Validation vs sanitization? How do you map validation errors to a stable API response?

## MongoDB and Mongoose

**Concept:** MongoDB stores BSON documents; Mongoose adds schemas and model helpers.

**In this project:** `User`, `Product`, `Cart`, and `Order` are Mongoose models.

**ObjectId references:** `Cart.user` and `Cart.items[].product` are references; order items are snapshots.

**Population:** `Cart.findOne(...).populate("items.product")` replaces product references with product documents.

**Mistakes:** assuming a reference enforces referential integrity; missing indexes; using business logic inside models when it belongs in a service.

**Interview questions:** Embedded document vs reference? Populate cost? Transactions? When to denormalize?

## Aggregation and pagination

**Concept:** aggregation transforms documents in stages.

**In this project:** product listing uses `$match`, `$addFields`, `$sort`, `$skip`, `$limit`, and `$project`.

**Why:** discounted prices are calculated before sorting/filtering.

**Mistake:** paginating only the frontend or calculating total pages incorrectly.

**Interview questions:** `$lookup`, `$group`, aggregation pipelines, and offset pagination performance.

## Async JavaScript

**Concept:** async operations return promises.

**In this project:** frontend Redux thunks and `useFetch`; backend `asyncHandler`, Mongoose, bcrypt, JWT, and Stripe calls.

**Mistake:** not awaiting/catching promises, creating unmounted React updates, or losing errors across middleware.

**Interview questions:** Promise versus async/await; `Promise.all`; cancellation; transaction lifecycle.

## Transactions

**Concept:** transactions keep multiple operations atomic where supported.

**In this project:** checkout decrements stock and creates an order in a MongoDB session. Stripe is outside MongoDB, so distributed consistency is compensated with webhooks and recovery sweeps.

**Mistakes:** assuming Stripe/MongoDB atomicity or retrying failed checkout without idempotency.

**Interview questions:** ACID vs BASE; distributed transactions; idempotency; compensating transactions.

## Frontend authentication state

**Concept:** Redux stores UI auth state, while sessionStorage stores the prototype credentials.

**In this project:** `AuthSlice` restores auth from sessionStorage and `RequireAuth` redirects.

**Mistake:** trusting Redux alone for API authorization. The backend always verifies bearer JWTs.

**Interview question:** Where should auth state live in an SPA? Why is a client-side route guard not a security boundary?
