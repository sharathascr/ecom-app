# Authentication Flow

## Implemented mechanism

The backend issues separate JWT access and refresh tokens:

| Token | Secret | Lifetime | Claim fields |
|---|---|---|---|
| Access | `JWT_ACCESS_SECRET` | 15 minutes | `sub`, `role`, `tokenVersion`, `type=access`, issuer |
| Refresh | `JWT_REFRESH_SECRET` | 7 days | `sub`, `role`, `tokenVersion`, `type=refresh`, issuer |

Passwords use bcrypt with 12 salt rounds. The `passwordHash` and `tokenVersion` fields are excluded from normal Mongoose reads.

## Registration

`POST /api/v1/auth/register` is rate-limited and Zod-validated. `authService.register` hashes the password, creates a customer user, and returns public user data plus both tokens.

Duplicate email is handled through the MongoDB unique index and becomes `409`.

## Login

`Signin.jsx` calls `authService.signin`. The backend loads password/token version, compares bcrypt, and returns tokens. The frontend stores the user and tokens in `sessionStorage` and dispatches `setLogin`.

After login, `AppLayout` dispatches `loadCart`; if guest items exist, `cartService.mergeItems` merges them.

## Login trace

```mermaid
sequenceDiagram
  participant UI as Signin
  participant AS as authService
  participant AC as apiClient
  participant Route as authRoutes
  participant Ctrl as authController
  participant Service as authService
  participant Mongo as User

  UI->>AS: signin(email,password)
  AS->>AC: POST /auth/login
  AC->>Route: JSON + login limiter
  Route->>Ctrl: login
  Ctrl->>Service: login(validated body)
  Service->>Mongo: findOne(email).select passwordHash/tokenVersion
  Mongo-->>Service: user
  Service->>Service: bcrypt.compare
  Service->>Service: jwt.sign access/refresh
  Service-->>Ctrl: public user + tokens
  Ctrl-->>AC: success envelope
  AC-->>AS: data
  AS->>AS: saveAuthSession(sessionStorage)
  AS-->>UI: user
  UI->>UI: Redux setLogin / navigate
```

## Refresh

`apiClient.request` on a `401` refreshes once if a refresh token exists and the route is not public-auth. `/auth/refresh` verifies the refresh secret/type/issuer and the stored `tokenVersion`.

Concurrent requests share one `refreshRequest` promise.

## Logout

`POST /auth/logout` requires bearer authentication and increments `tokenVersion`, invalidating access/refresh sessions. The frontend clears sessionStorage and Redux state even if server logout fails.

## Protected routes

Frontend `RequireAuth` protects `/profile` and `/orders/:orderId`.

Backend:

- All cart and order routes use `authenticate`.
- Profile routes use `authenticate`.
- Product create/update/delete use `authenticate` then `authorize("admin")`.
- Public product/auth login/register/refresh routes do not require access authentication.

## Password operations

Change password requires the current password and new password. It hashes the new password and increments `tokenVersion`.

Missing functionality:

- Password reset/forgot-password.
- Email verification.
- Refresh-token rotation.
- Refresh-token server allowlist/revoke-by-session; only all-user-session revocation exists.
- Secure HttpOnly refresh cookie/CSRF handling.
- Account lockout; only per-IP rate limiting exists.
