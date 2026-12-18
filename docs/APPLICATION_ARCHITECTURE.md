# Application Architecture

## MERN architecture

The project is a client-server MERN application:

- **MongoDB** stores users, products, carts, and orders.
- **Express 5** exposes JSON REST endpoints.
- **React 19** implements the browser application.
- **Node.js** executes the backend and Stripe integration.

The frontend does not use server-side rendering. It starts through `src/main.jsx`, then `App.jsx`, `AppRouter.jsx`, and nested routed pages.

## Request architecture

```mermaid
sequenceDiagram
  participant UI as React Page/Component
  participant S as Frontend Service
  participant C as apiClient
  participant E as Express
  participant Ctrl as Controller
  participant Biz as Service
  participant DB as MongoDB

  UI->>S: call operation
  S->>C: HTTP method + endpoint
  C->>E: JSON + optional Bearer token
  E->>E: Helmet/CORS/rate limit/JSON
  E->>Ctrl: route/controller
  Ctrl->>Biz: business operation
  Biz->>DB: Mongoose query/update
  DB-->>Biz: document/result
  Biz-->>Ctrl: serialized result
  Ctrl-->>C: success envelope
  C-->>S: payload data/meta
  S-->>UI: state/update
```

## MVC and service boundaries

The backend is an MVC-style REST API with an added service layer:

- **Routes**: URL/method mapping and middleware composition.
- **Controllers**: HTTP request/response adapters.
- **Services**: authentication, catalog, cart, and order business logic.
- **Models**: Mongoose schemas.
- **Middleware**: bearer authentication, roles, Zod validation, and errors.
- **Utilities**: standardized success/error structures.

The frontend is component-based and uses:

- Redux Toolkit for cross-page auth/cart/filter state.
- Service modules for API boundaries.
- `useFetch` for mounted asynchronous loading.
- React Hook Form for forms.
- A browser-route guard for profile and order pages.

## Middleware pipeline

`backend/src/app.js` installs middleware in this order:

1. `express` app and environment/CORS setup.
2. `helmet`.
3. CORS origin allow-list.
4. Morgan logging.
5. `/api` rate limiter.
6. Raw Stripe webhook body before JSON parsing.
7. JSON and URL-encoded parsers.
8. Health, auth, product, cart, order, and docs routes.
9. 404 handler.
10. Central error handler.

Authentication and authorization are route-local middleware in `backend/src/middlewares/authenticate.js` and `authorize.js`.

## State ownership

| State | Owner | Persistence |
|---|---|---|
| Logged-in user/tokens | Redux auth + sessionStorage | Browser tab session |
| Cart | Redux; MongoDB for signed-in users | Remote cart by user ID |
| Guest cart | Redux memory | Lost on page reload/tab close |
| Filters/search | Redux/filter slice + Home local state | Memory only |
| Catalog loading | `useFetch`/local page state | Memory only |
| Checkout | `Checkout` local state | Backend `Order` and Stripe |

## Error handling

Frontend API failures become `ApiError` in `src/services/apiClient.js`. Components generally use try/catch plus React Toastify or local `role=alert` states.

Backend `AppError` values flow to `backend/src/middlewares/errorHandler.js`. Zod failures become `422`; Mongoose validation becomes `422`; duplicate keys become `409`; cast errors become `400`; unknown 500-level errors are hidden as generic errors in production.
