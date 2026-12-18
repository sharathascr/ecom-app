# Frontend Master Backlog

> Historical pre-integration backlog. The app now has a real Express/MongoDB API and several frontend flows have been implemented since this backlog was written. Use the current [`PROJECT_COMPLETION_AUDIT.md`](../../PROJECT_COMPLETION_AUDIT.md) as the source of truth; task statuses and baseline notes below are not current.

## Scope and baseline

This backlog is based on the current working tree audit. It covers frontend work and mock-data behavior only; it does not implement Express, MongoDB, real authentication, or payment processing.

The current app uses Vite, React Router, Redux Toolkit, React Hook Form, and Axios. Product data is available in [`db.json`](../../db.json) and [`ecommerceData.json`](../../ecommerceData.json). The latter duplicates the products array from the former. Pages currently call `http://localhost:7071` directly, but there is no script to start a mock API. [`backend/server.js`](../../backend/server.js) currently only serves “Hello World” on port 3000.

There is no configured test runner, no Jest/Vitest setup, and no React Testing Library dependency. Test IDs in this backlog link to manual/automatable scenarios in [`FRONTEND_TEST_CASES.md`](./FRONTEND_TEST_CASES.md). Automated test infrastructure should be approved and added before implementing automated suites; see [`FRONTEND_TEST_PLAN.md`](./FRONTEND_TEST_PLAN.md).

**Status meanings:** Missing = absent; Partial = exists but incomplete or broken; Improvement = works in basic form but needs quality, UX, accessibility, or performance work.

**Priority meanings:** P0 = core frontend must work before backend integration; P1 = important; P2 = enhancement; P3 = optional advanced scope.

**Effort meanings:** Small = about half a day; Medium = roughly 1–2 days; Large = 3+ days. Estimates are relative and exclude backend work.

## Phase 1 — Application foundation and architecture

| Task ID | Feature | Task title | Current status | Priority | Dependencies | Files involved | Test case IDs | Effort |
|---|---|---|---|---|---|---|---|---|
| FE-001 | Mock/API boundary | Add mock service layer and repeatable local API startup | Partial | P0 | — | [`Home.jsx`](../../src/pages/Home.jsx), [`Signin.jsx`](../../src/pages/Signin.jsx), [`Signup.jsx`](../../src/pages/Signup.jsx), [`useFetch.js`](../../src/custom-hooks/useFetch.js), `NEW: src/services/*`, `NEW: package.json scripts` | TC-API-001–004 | Medium |
| FE-002 | Request states | Standardize request lifecycle, retry, loading, error, and empty states | Partial | P0 | FE-001 | [`useFetch.js`](../../src/custom-hooks/useFetch.js), [`Home.jsx`](../../src/pages/Home.jsx), [`ProductsGrid.jsx`](../../src/components/ProductsGrid.jsx), `NEW: reusable state components` | TC-API-002–006 | Medium |
| FE-003 | Routes and fallback | Add dedicated not-found page and consistent route fallback behavior | Partial | P1 | FE-001 | [`AppRouter.jsx`](../../src/components/AppRouter.jsx), `NEW: src/pages/NotFound.jsx` | TC-ROUTE-001 | Small |
| FE-004 | App shell | Complete navigation semantics, cart count, and logout control behavior | Partial | P1 | FE-023, FE-026 | [`AppNavbar.jsx`](../../src/components/AppNavbar.jsx), [`AppNavbar.css`](../../src/styles/AppNavbar.css), [`AppLayout.jsx`](../../src/components/AppLayout.jsx) | TC-NAV-001–004 | Small |
| FE-005 | Shared UI/feedback | Consolidate field errors, empty/loading views, buttons, and toast placement | Improvement | P1 | FE-002 | [`Signin.jsx`](../../src/pages/Signin.jsx), [`Signup.jsx`](../../src/pages/Signup.jsx), [`CartItem.jsx`](../../src/components/CartItem.jsx), [`ProductDetails.jsx`](../../src/pages/ProductDetails.jsx), `NEW: src/components/ui/*` | TC-UI-001–003 | Medium |

## Phase 2 — Core reusable components

| Task ID | Feature | Task title | Current status | Priority | Dependencies | Files involved | Test case IDs | Effort |
|---|---|---|---|---|---|---|---|---|
| FE-006 | Form controls | Make search, price, quantity, and password controls consistently labeled and keyboard-operable | Improvement | P1 | FE-005 | [`SearchBox.jsx`](../../src/components/SearchBox.jsx), [`Sidebar.jsx`](../../src/components/Sidebar.jsx), [`CartItem.jsx`](../../src/components/CartItem.jsx), [`Signin.jsx`](../../src/pages/Signin.jsx), [`Signup.jsx`](../../src/pages/Signup.jsx) | TC-A11Y-001–004 | Medium |
| FE-007 | Notifications | Use one intentional toast host and provide actionable messages for cart/auth flows | Partial | P2 | FE-005 | [`Signin.jsx`](../../src/pages/Signin.jsx), [`Signup.jsx`](../../src/pages/Signup.jsx), [`CartItem.jsx`](../../src/components/CartItem.jsx), [`ProductDetails.jsx`](../../src/pages/ProductDetails.jsx), `NEW: src/components/AppNotifications.jsx` | TC-UI-001–003 | Small |

## Phase 3 — Home page and product browsing

| Task ID | Feature | Task title | Current status | Priority | Dependencies | Files involved | Test case IDs | Effort |
|---|---|---|---|---|---|---|---|---|
| FE-008 | Product search | Search by the agreed product fields and preserve debounce/clear behavior | Partial | P1 | FE-001, FE-002 | [`SearchBox.jsx`](../../src/components/SearchBox.jsx), [`ProductsGrid.jsx`](../../src/components/ProductsGrid.jsx) | TC-BROWSE-001–003 | Small |
| FE-009 | Price filters | Keep slider and numeric fields synchronized; define inclusive boundaries and invalid-range behavior | Partial | P0 | FE-008 | [`Sidebar.jsx`](../../src/components/Sidebar.jsx), [`filterSlice.js`](../../src/store/slices/filterSlice.js), [`ProductsGrid.jsx`](../../src/components/ProductsGrid.jsx) | TC-BROWSE-004–007 | Medium |
| FE-010 | Category filtering | Filter products by their existing category field and support clearing the filter | Missing | P1 | FE-001, FE-008 | [`Sidebar.jsx`](../../src/components/Sidebar.jsx), [`filterSlice.js`](../../src/store/slices/filterSlice.js), [`ProductsGrid.jsx`](../../src/components/ProductsGrid.jsx), `NEW: src/styles/Sidebar.css updates` | TC-BROWSE-008–010 | Medium |
| FE-011 | Sorting | Sort by the displayed/effective price, including discounted prices | Partial | P1 | FE-009 | [`Sidebar.jsx`](../../src/components/Sidebar.jsx), [`filterSlice.js`](../../src/store/slices/filterSlice.js), [`ProductsGrid.jsx`](../../src/components/ProductsGrid.jsx), [`calculateDiscountPrice.js`](../../src/utils/calculateDiscountPrice.js) | TC-BROWSE-011–013 | Small |
| FE-012 | Result navigation | Add pagination or another explicit strategy for navigating the full catalogue | Missing | P2 | FE-008, FE-010 | [`ProductsGrid.jsx`](../../src/components/ProductsGrid.jsx), [`ProductGrid.css`](../../src/styles/ProductGrid.css), `NEW: pagination component/state` | TC-BROWSE-014–016 | Medium |
| FE-013 | Loading and empty catalogue | Show accessible skeletons and distinct empty-catalogue/no-match states | Partial | P1 | FE-002 | [`Shimmer.jsx`](../../src/components/Shimmer.jsx), [`ShimmerCard.css`](../../src/styles/ShimmerCard.css), [`Home.jsx`](../../src/pages/Home.jsx), [`ProductsGrid.jsx`](../../src/components/ProductsGrid.jsx) | TC-API-003–006, TC-BROWSE-002 | Small |
| FE-014 | Home merchandising | Add hero, category entry points, featured/promotional content, and optional newsletter UI | Missing | P2 | FE-008, FE-010 | [`Home.jsx`](../../src/pages/Home.jsx), `NEW: src/components/home/*`, `NEW: src/styles/Home.css updates` | TC-HOME-001–003 | Large |

## Phase 4 — Product details and interactions

| Task ID | Feature | Task title | Current status | Priority | Dependencies | Files involved | Test case IDs | Effort |
|---|---|---|---|---|---|---|---|---|
| FE-015 | Product detail route/data | Use a product ID route and fetch product details from the service layer | Partial | P0 | FE-001, FE-003 | [`ProductCard.jsx`](../../src/components/ProductCard.jsx), [`AppRouter.jsx`](../../src/components/AppRouter.jsx), [`ProductDetails.jsx`](../../src/pages/ProductDetails.jsx), `NEW: src/services/productService.js` | TC-ROUTE-002–004, TC-PDP-001–003 | Medium |
| FE-016 | Product information | Present price/currency, discount, stock, ratings/reviews, and product metadata consistently | Partial | P1 | FE-015 | [`ProductCard.jsx`](../../src/components/ProductCard.jsx), [`ProductDetails.jsx`](../../src/pages/ProductDetails.jsx), [`calculateDiscountPrice.js`](../../src/utils/calculateDiscountPrice.js), [`ProductDetails.css`](../../src/styles/ProductDetails.css) | TC-PDP-004–006 | Medium |
| FE-017 | Product interactions | Enforce stock-aware quantity bounds and verify add-to-cart behavior from card and detail page | Partial | P0 | FE-015, FE-019 | [`ProductCard.jsx`](../../src/components/ProductCard.jsx), [`ProductDetails.jsx`](../../src/pages/ProductDetails.jsx), [`cartSlice.js`](../../src/store/slices/cartSlice.js) | TC-PDP-007–010, TC-CART-001 | Medium |
| FE-018 | Product enhancements | Decide and implement image gallery, variants, and related products where supported | Missing | P2 | FE-015 | [`ProductDetails.jsx`](../../src/pages/ProductDetails.jsx), [`ProductDetails.css`](../../src/styles/ProductDetails.css), `NEW: image/variant components` | TC-PDP-011–014 | Large |

## Phase 5 — Cart and wishlist

| Task ID | Feature | Task title | Current status | Priority | Dependencies | Files involved | Test case IDs | Effort |
|---|---|---|---|---|---|---|---|---|
| FE-019 | Cart add/merge | Define and implement duplicate-product behavior when adding from cards/details | Partial | P0 | — | [`ProductCard.jsx`](../../src/components/ProductCard.jsx), [`ProductDetails.jsx`](../../src/pages/ProductDetails.jsx), [`cartSlice.js`](../../src/store/slices/cartSlice.js) | TC-CART-001–002 | Small |
| FE-020 | Cart removal | Correct remove action payload and reducer predicate to remove only the chosen item | Partial | P0 | — | [`CartItem.jsx`](../../src/components/CartItem.jsx), [`cartSlice.js`](../../src/store/slices/cartSlice.js) | TC-CART-003–004 | Small |
| FE-021 | Cart quantity | Normalize numeric quantities and provide bounded increment/decrement or selection behavior | Partial | P0 | FE-017 | [`CartItem.jsx`](../../src/components/CartItem.jsx), [`cartSlice.js`](../../src/store/slices/cartSlice.js), [`Checkout.jsx`](../../src/components/Checkout.jsx) | TC-CART-005–007 | Medium |
| FE-022 | Cart calculations | Centralize subtotal, discount, item count, currency formatting, and boundary rules | Partial | P0 | FE-021 | [`Checkout.jsx`](../../src/components/Checkout.jsx), [`CartItem.jsx`](../../src/components/CartItem.jsx), [`calculateDiscountPrice.js`](../../src/utils/calculateDiscountPrice.js), `NEW: cart selectors` | TC-CART-008–011 | Medium |
| FE-023 | Cart persistence/summary | Persist mock cart and complete empty/summary actions | Partial | P1 | FE-019, FE-020, FE-022 | [`cartSlice.js`](../../src/store/slices/cartSlice.js), [`Cart.jsx`](../../src/pages/Cart.jsx), [`Checkout.jsx`](../../src/components/Checkout.jsx) | TC-CART-012–015 | Medium |
| FE-024 | Wishlist | Add wishlist state/page, toggle/remove, move-to-cart, empty state, and mock persistence | Missing | P1 | FE-019 | `NEW: src/store/slices/wishlistSlice.js`, `NEW: src/pages/Wishlist.jsx`, `NEW: src/components/WishlistItem.jsx`, [`AppRouter.jsx`](../../src/components/AppRouter.jsx), [`ProductCard.jsx`](../../src/components/ProductCard.jsx) | TC-WISH-001–006 | Medium |

## Phase 6 — Authentication UI and user account

| Task ID | Feature | Task title | Current status | Priority | Dependencies | Files involved | Test case IDs | Effort |
|---|---|---|---|---|---|---|---|---|
| FE-025 | Registration | Correct form/data field mapping, duplicate-email handling, validation, and error states | Partial | P0 | FE-001, FE-005 | [`Signup.jsx`](../../src/pages/Signup.jsx), [`AuthSlice.js`](../../src/store/slices/AuthSlice.js), [db.json](../../db.json) | TC-AUTH-001–005 | Medium |
| FE-026 | Sign-in/session UI | Correct initial/logout state, mock sign-in, session behavior, and route gating for UX | Partial | P0 | FE-001, FE-025 | [`Signin.jsx`](../../src/pages/Signin.jsx), [`AuthSlice.js`](../../src/store/slices/AuthSlice.js), [`AppNavbar.jsx`](../../src/components/AppNavbar.jsx), [`AppRouter.jsx`](../../src/components/AppRouter.jsx) | TC-AUTH-006–011 | Medium |
| FE-027 | Password recovery | Make visibility controls accessible; add mock forgot/reset-password flow or explicitly defer it | Partial | P2 | FE-025 | [`Signin.jsx`](../../src/pages/Signin.jsx), [`Signup.jsx`](../../src/pages/Signup.jsx), `NEW: forgot/reset pages if in scope` | TC-AUTH-012–014, TC-A11Y-002 | Medium |
| FE-028 | Account/profile | Replace profile placeholder with mock profile view/edit and agreed account settings | Partial | P1 | FE-026 | [`Profile.jsx`](../../src/pages/Profile.jsx), [`AppRouter.jsx`](../../src/components/AppRouter.jsx), `NEW: profile service/form` | TC-ACCOUNT-001–004 | Medium |

## Phase 7 — Checkout and orders

| Task ID | Feature | Task title | Current status | Priority | Dependencies | Files involved | Test case IDs | Effort |
|---|---|---|---|---|---|---|---|---|
| FE-029 | Checkout form | Add shipping/billing address, validation, delivery options, and order review | Missing | P0 | FE-022, FE-005 | [`Checkout.jsx`](../../src/components/Checkout.jsx), [`Cart.jsx`](../../src/pages/Cart.jsx), [`Checkout.css`](../../src/styles/Checkout.css), `NEW: checkout form components` | TC-CHECKOUT-001–006 | Large |
| FE-030 | Mock order placement | Add a simulated payment choice and create an order without real payment processing | Missing | P0 | FE-029 | `NEW: src/services/orderService.js`, `NEW: order slice/mock store`, `NEW: confirmation page`, [`AppRouter.jsx`](../../src/components/AppRouter.jsx) | TC-CHECKOUT-007–010 | Medium |
| FE-031 | Order history/details | Add mock order history, details, status, empty state, and allowed cancel/tracking UI | Missing | P1 | FE-030, FE-026 | `NEW: orders page/components/service`, [`AppRouter.jsx`](../../src/components/AppRouter.jsx) | TC-ORDER-001–006 | Medium |

## Phase 8 — Responsive design and accessibility

| Task ID | Feature | Task title | Current status | Priority | Dependencies | Files involved | Test case IDs | Effort |
|---|---|---|---|---|---|---|---|---|
| FE-032 | Responsive layout | Add and verify mobile/tablet layouts for navigation, product grid, sidebar, detail, cart, and forms | Improvement | P1 | FE-004, FE-016, FE-023, FE-028, FE-029 | [`AppNavbar.css`](../../src/styles/AppNavbar.css), [`Home.css`](../../src/styles/Home.css), [`ProductGrid.css`](../../src/styles/ProductGrid.css), [`ProductDetails.css`](../../src/styles/ProductDetails.css), [`Cart.css`](../../src/styles/Cart.css), [`Signin.css`](../../src/styles/Signin.css), [`Signup.css`](../../src/styles/Signup.css) | TC-RESP-001–006 | Medium |
| FE-033 | Accessibility | Add semantic controls, labels, keyboard support, focus states, and reduced-motion behavior | Improvement | P1 | FE-005, FE-006 | [`ProductCard.jsx`](../../src/components/ProductCard.jsx), [`SearchBox.jsx`](../../src/components/SearchBox.jsx), [`Sidebar.jsx`](../../src/components/Sidebar.jsx), auth pages, shared CSS | TC-A11Y-001–008 | Medium |

## Phase 9 — Performance and testing

| Task ID | Feature | Task title | Current status | Priority | Dependencies | Files involved | Test case IDs | Effort |
|---|---|---|---|---|---|---|---|---|
| FE-034 | Automated testing | Select and configure a test runner; add unit/component/integration tests incrementally | Missing | P0 | FE-001 | `NEW: test config and test utilities`, `NEW: *.test.jsx/js` | TC-TEST-001–006 | Medium |
| FE-035 | Code quality/performance | Resolve lint errors, remove exercise-only lint noise, lazy-load images, and review unnecessary rerenders | Improvement | P1 | — | [`AppNavbar.jsx`](../../src/components/AppNavbar.jsx), [`test.js`](../../test.js), [`ProductsGrid.jsx`](../../src/components/ProductsGrid.jsx), product images | TC-REG-001–006 | Small |

## Phase 10 — Final frontend quality assurance

| Task ID | Feature | Task title | Current status | Priority | Dependencies | Files involved | Test case IDs | Effort |
|---|---|---|---|---|---|---|---|---|
| FE-036 | Release QA | Run complete mock-mode workflow, route, regression, responsive, accessibility, lint, and build checks | Missing | P0 | FE-001–FE-035 | `NEW: QA checklist`, [`package.json`](../../package.json), all feature files | TC-REG-001–012 | Small |

## Deferred until backend exists

Frontend mocks can validate user journeys, but they cannot make these production-ready: credential security/session authorization, real user and order persistence, inventory reservation, shipping/tax rules, payment processing, and server-side validation. Mock payment UI must never imply that a real payment was taken.
