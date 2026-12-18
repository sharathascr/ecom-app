# Repository Structure

## Top level

| Path | Responsibility |
|---|---|
| `src/` | React storefront application |
| `backend/` | Node/Express/Mongoose API |
| `public/` | Static frontend assets |
| `docs/frontend/` | Historical/current frontend implementation and test plans |
| `index.html` | Vite HTML host document |
| `package.json` | Frontend dependencies and scripts |
| `vite.config.js` | Vite React plugin and `/api` proxy |
| `db.json` | Product seed data |
| `ecommerceData.json` | Additional e-commerce data file; not read by the seed script |
| `PROJECT_COMPLETION_AUDIT.md` | Repository implementation and verification audit |
| `test.js`, `react-assessment-test.md` | Standalone/assessment artifacts; not the main Vitest suite |

## Frontend structure

```text
src/
├── main.jsx                 # React root, Redux provider, error boundary, auth expiry hook
├── App.jsx                  # Router provider
├── App.css                  # Root application styling
├── index.css                # Global styles
├── components/
│   ├── AppLayout.jsx        # Shared header/main/footer and cart loading
│   ├── AppNavbar.jsx        # Navigation and logout
│   ├── AppRouter.jsx        # Route table
│   ├── RequireAuth.jsx      # Redirect-based route guard
│   ├── ProductsGrid.jsx     # Product grid/pagination sentinel
│   ├── ProductCard.jsx      # Catalog item actions
│   ├── CartItem.jsx         # Cart item quantity/remove controls
│   ├── Checkout.jsx         # Guest/auth checkout summary and Stripe Elements
│   ├── Sidebar.jsx          # Category, price, and sort filters
│   ├── SearchBox.jsx        # Catalog search input
│   └── Shimmer.jsx          # Loading skeleton
├── pages/
│   ├── Home.jsx             # Catalog orchestration
│   ├── ProductDetails.jsx   # Product detail and add-to-cart
│   ├── Cart.jsx             # Cart list
│   ├── Signin.jsx           # Login form
│   ├── Signup.jsx           # Registration form
│   ├── Profile.jsx          # Profile editing
│   ├── OrderConfirmation.jsx# Order/payment polling status
│   ├── NotFound.jsx         # 404 route
│   └── TestPage.jsx         # Test/demo route
├── services/
│   ├── apiClient.js         # Fetch wrapper, bearer tokens, refresh retry
│   ├── authSession.js       # sessionStorage token/session helpers
│   ├── authService.js       # Auth API operations
│   ├── cartService.js       # Cart API operations
│   ├── productService.js    # Catalog API operations
│   └── orderService.js      # Checkout/order API operations
├── store/
│   ├── store.js             # Redux store
│   └── slices/
│       ├── AuthSlice.js     # Login state and cached user
│       ├── cartSlice.js     # Guest/server cart and async thunks
│       └── filterSlice.js   # Catalog controls
├── custom-hooks/useFetch.js  # Mounted fetch lifecycle
├── error-boundary/           # Root and route error fallbacks
├── styles/                   # Component/page CSS
└── utils/                    # Price and currency formatting
```

## Backend structure

```text
backend/
├── src/server.js             # Environment validation, DB connection, HTTP startup
├── src/app.js                # Express middleware and route mounting
├── src/config/
│   ├── env.js                # Environment loading and validation
│   ├── db.js                 # Mongoose connection
│   └── stripe.js             # Stripe client
├── src/routes/               # Route-to-controller mapping
├── src/controllers/          # HTTP adapter functions
├── src/services/             # Business logic and database operations
├── src/models/               # Mongoose schemas
├── src/middlewares/          # Auth, authorization, validation, errors
├── src/validators/schemas.js # Zod request schemas
├── src/utils/                # AppError, asyncHandler, response envelope
├── src/openapi.js            # OpenAPI 3 metadata
├── src/scripts/seed.js       # Product/admin seed
├── tests/api.test.js         # Supertest/Vitest API suite
└── docs/                     # Existing backend-specific documentation
```

## Entry points and run scripts

- Frontend: `src/main.jsx` creates the React root.
- Frontend router: `src/components/AppRouter.jsx`.
- Backend: `backend/src/server.js`.
- Express app: `backend/src/app.js`.
- Root `npm run dev:full`: both processes.
- Backend `npm run dev`: `node --watch src/server.js`.
- Backend `npm run seed`: `node src/scripts/seed.js`.
