# Frontend Regression Checklist

> This checklist contains proposed scenarios, including wishlist and checkout flows that are not implemented. Current feature status is documented in [`PROJECT_COMPLETION_AUDIT.md`](../../PROJECT_COMPLETION_AUDIT.md). The baseline notes below are retained as historical audit context only.

Run the relevant checks after each task, then run the full checklist before frontend completion. Detailed case IDs and test data are in [`FRONTEND_TEST_CASES.md`](./FRONTEND_TEST_CASES.md); task dependencies are in [`FRONTEND_MASTER_BACKLOG.md`](./FRONTEND_MASTER_BACKLOG.md).

## Navigation and app shell

- [ ] Home, sign-in, sign-up, cart, profile, product detail, wishlist, checkout, orders, and not-found routes render the expected page.
- [ ] Navbar active states match the current route; logo/home navigation works.
- [ ] Cart badge matches its documented count semantics.
- [ ] Logout works by pointer and keyboard and switches to guest navigation.
- [ ] Product detail deep links survive direct navigation and refresh.
- [ ] Error fallback renders on route/render failures without hiding recovery navigation.

## Product browsing

- [ ] Product fixtures load without a backend; loading, rejected request, retry, empty catalogue, and no-results states are distinct.
- [ ] Search matching, debounce, case/whitespace policy, and clear behavior remain correct.
- [ ] Price inputs and slider stay synchronized; minimum/maximum boundaries and invalid ranges behave as documented.
- [ ] Category filter combines correctly with search and price filters and can be reset.
- [ ] Ascending/descending sorting uses the defined effective price and does not mutate source data.
- [ ] Pagination/other result navigation resets or reconciles after filters change.
- [ ] Product card actions remain distinct: card opens details; Add to Cart adds without navigating.

## Product details

- [ ] Correct product image, name, description, price, discount, currency, rating/reviews, and stock display.
- [ ] Missing product ID shows a useful not-found state.
- [ ] Quantity cannot be less than one or more than available stock.
- [ ] Add-to-cart uses selected quantity and follows duplicate-product merge policy.
- [ ] Optional gallery/variant/wishlist/related-product actions remain keyboard-usable.
- [ ] Buy Now is either functional according to scope or not presented as an active button.

## Cart and wishlist

- [ ] Add, duplicate add, remove-one, unknown remove, and quantity updates preserve other items.
- [ ] Quantities remain numeric and are stock-bounded.
- [ ] Subtotal, discount, fees, final total, and item count agree between cart and checkout.
- [ ] Zero-discount, decimal rounding, empty cart, and last-item removal are covered.
- [ ] Cart persistence restores valid data and safely handles malformed saved data.
- [ ] Wishlist add/remove, duplicate toggle, move-to-cart, empty state, and persistence work.

## Authentication and account

- [ ] Fresh app state is signed out unless an explicit mock session exists.
- [ ] Valid sign-in, invalid credentials, network failure, logout, and refresh behavior are covered.
- [ ] Registration validates all fields, maps the form name correctly, and rejects duplicate email.
- [ ] Password confirmation, visibility control, and any reset flow remain correct.
- [ ] Protected-route UX does not imply server-side security.
- [ ] Profile edits and account navigation use the current mock user.

## Checkout and orders

- [ ] Empty cart cannot place an order.
- [ ] Address, billing, delivery, and order-review fields validate and summarize correctly.
- [ ] Mock payment is clearly simulated; no real payment request is made.
- [ ] Double submit cannot create duplicate mock orders.
- [ ] Confirmation, order history, order detail, empty orders, and cancel/tracking UI reflect order state consistently.

## Responsive and accessibility

- [ ] Check Home, product details, cart, forms, checkout, and navbar at phone, tablet, and desktop sizes.
- [ ] No unintended horizontal overflow, clipped controls, or overlapping content.
- [ ] All controls have accessible names; inputs have labels and associated validation messages.
- [ ] Product navigation, radio groups, quantity controls, password toggles, and dialogs work by keyboard.
- [ ] Focus is visible; error/loading/empty announcements are meaningful.
- [ ] Reduced-motion preference is respected.

## Engineering checks

- [ ] API tests use mocks and do not require port 7071 or a running backend.
- [ ] Redux reducer/selector tests cover cart, filters, auth, wishlist, and orders as implemented.
- [ ] No unhandled promise rejections, React key warnings, or duplicate listeners/timers under StrictMode.
- [ ] `npm run lint` exits successfully.
- [ ] Approved test command exits successfully.
- [ ] `npm run build` exits successfully.
- [ ] `dist/` output is not treated as source; no secrets or real credentials are in fixtures.
- [ ] Documentation accurately describes mock startup and known backend-only limitations.

## Current baseline blockers

The historical baseline above is superseded. Current checks and remaining gaps are recorded in [`PROJECT_COMPLETION_AUDIT.md`](../../PROJECT_COMPLETION_AUDIT.md).

