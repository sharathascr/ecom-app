# Frontend Deep Dive

## Entry point

`src/main.jsx` creates the React root, wraps the app in `StrictMode`, `ErrorBoundary`, and the Redux `Provider`, and registers `setAuthExpiredHandler` for API refresh failures. `src/App.jsx` exposes `RouterProvider`.

## Routing

`src/components/AppRouter.jsx` uses `createBrowserRouter`:

| Route | Component | Guard |
|---|---|---|
| `/` | `Home` | none |
| `/signin` | `Signin` | none |
| `/signup` | `Signup` | none |
| `/cart` | `Cart` | none |
| `/orders/:orderId` | `OrderConfirmation` | `RequireAuth` |
| `/profile` | `Profile` | `RequireAuth` |
| `/products/:id` | `ProductDetails` | none |
| `/test` | `TestPage` | none |
| `*` | `NotFound` | none |

`RequireAuth` reads `auth.isLoggedIn` and redirects to `/signin`, preserving `location.state.from`.

## Important components

### `AppLayout`

`AppLayout` owns the shared page frame and reacts to auth transitions. On login, it calls `dispatch(loadCart())` once for the current user ID. It renders `AppNavbar`, the routed `Outlet`, the footer, and the Toastify container.

### `AppNavbar`

It derives navigation and cart count from Redux auth/cart state. `handleLogout` calls `authService.logout()`, then clears Redux auth and cart regardless of server response.

### `Home` and `CatalogResults`

`Home` combines local debounced search with Redux filters. Search waits 350 ms before changing the API query. `CatalogResults` fetches page 1 using `useFetch`, appends later pages, and guards duplicate load-more requests with `loadingMoreRef`.

The catalog supports categories, discounted price bounds, price/name/date/rating backend sort values, and 12-item frontend pages.

### `ProductCard` / `ProductDetails`

Both display server-provided discounted price and stock. `ProductCard` dispatches `addCartItem` with quantity 1. `ProductDetails` adds a quantity selector bounded by available stock.

### `Cart` / `CartItem`

`Cart` renders the Redux cart and `Checkout`. `CartItem` allows quantity 1–`stock`, limited to 5 visible options plus the current quantity, and removes or updates through cart thunks.

### `Checkout`

For a remote signed-in cart, `startCheckout` posts `crypto.randomUUID()` as `checkoutKey`, then opens Stripe Elements with the returned `clientSecret`. It polls a timer for the 15-minute reservation and confirms payment with `stripe.confirmPayment`.

Guest checkout cannot start: the UI requires an account and remote cart.

### Auth and profile pages

`Signin` and `Signup` use React Hook Form and Redux dispatch. Signup maps backend field errors into form fields. `Profile` loads `/auth/me`, edits name/email, and dispatches the returned user.

### `OrderConfirmation`

The page polls the order every two seconds for up to 30 pending attempts. It maps `confirmed`, `cancelled`, and `manual_review` states to UI status. After confirmation it reloads the cart.

## API service layer

`src/services/apiClient.js` is a thin Fetch wrapper.

- Prefixes requests with `VITE_API_BASE_URL`, defaulting to `http://localhost:8081/api/v1`.
- Adds `Content-Type: application/json` for bodies.
- Adds `Authorization: Bearer <accessToken>` when present.
- Parses JSON success/error payloads.
- Throws `ApiError` with `status` and `errors`.
- Retries one request after using `/auth/refresh`.
- Calls `onAuthExpired` and clears storage if refresh fails.

Tokens and user data are stored in `sessionStorage` by `src/services/authSession.js`. This is browser-tab scoped and is explicitly an insecure prototype design for refresh tokens.

## Redux state

### `AuthSlice`

Restores a user only when both stored user and access token exist. `setLogin` and `setLogout` control `isLoggedIn`.

### `cartSlice`

Guest operations stay local. `loadCart` merges a local guest cart into the server cart after login or loads the server cart. `addCartItem`, `updateCartItem`, and `removeCartItem` call backend endpoints only when the Redux cart is already remote and the user is logged in.

This means guest cart state is not persisted across reload. Server cart operations use live product prices and totals.

### `filterSlice`

Stores `minPrice`, `maxPrice`, `sortByPrice`, and `category`.

## CSS and accessibility

Component/page styling uses plain CSS files under `src/styles/` and global styles in `src/App.css`/`src/index.css`. The app uses semantic sections, labels, `aria-live`, `aria-invalid`, `role=alert/status`, alt text, and reduced-motion media behavior.

No automated accessibility suite is implemented.
