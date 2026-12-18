# Frontend API integration

The React app is wired to the backend API. Locally, the root `.env` uses `VITE_API_BASE_URL=/api/v1` and Vite proxies `/api` requests to `http://127.0.0.1:8081`, avoiding local CORS issues. Deployments should set the variable to the API's HTTPS origin plus `/api/v1`.

The API client unwraps the success envelope's `data` property and raises an `ApiError` with HTTP status and validation details for non-2xx responses.

Suggested client mappings:

| Existing UI operation | Backend endpoint |
|---|---|
| Product grid (up to 100 products) | `GET /products?limit=100` |
| Product detail | `GET /products/:id` |
| Sign up / sign in | `POST /auth/register` / `POST /auth/login` |
| Logout / profile | `POST /auth/logout` / `GET /auth/me` |
| Profile update | `PATCH /auth/me` |
| Cart display | `GET /cart` |
| Add item / merge guest cart | `POST /cart/items` / `POST /cart/merge` |
| Quantity update / remove / clear | `PATCH /cart/items/:productId`, `DELETE /cart/items/:productId`, `DELETE /cart` |

The client holds the access and refresh tokens in `sessionStorage`, automatically refreshes an expired access token once, then clears the session if refresh fails. Guest cart lines remain in Redux memory and are submitted to `/cart/merge` after signup/sign-in; the backend checks availability and prices. Cart quantity changes and totals are server-backed for authenticated users.

The current checkout is still a display-only order summary. This app does not create orders or claim to process payments. Before production, prefer HttpOnly Secure SameSite refresh-token cookies with CSRF protection instead of browser-readable refresh tokens, and decide a durable guest-cart strategy.
