# Frontend Test Plan

## Purpose

Define how the frontend backlog will be verified without requiring a running Express/MongoDB backend. Test cases are listed in [`FRONTEND_TEST_CASES.md`](./FRONTEND_TEST_CASES.md); feature tasks and their test IDs are in [`FRONTEND_MASTER_BACKLOG.md`](./FRONTEND_MASTER_BACKLOG.md).

## Current test capability

- [`package.json`](../../package.json) has no `test` script.
- No Jest, Vitest, React Testing Library, jsdom, or browser-test configuration is present.
- [`test.js`](../../test.js) is an unfinished practice function, not an application test.
- [`react-assessment-test.md`](../../react-assessment-test.md) is a React quiz, not an executable test suite.
- `npm run lint` currently fails on unused variables in [`AppNavbar.jsx`](../../src/components/AppNavbar.jsx) and [`test.js`](../../test.js), and reports a React Hook Form `watch()` compatibility warning in [`Signup.jsx`](../../src/pages/Signup.jsx).

**No executable test scripts or test dependencies were added in this documentation-only step.** The app's current testing framework is therefore “none configured”; marking scenarios Passed would be inaccurate.

## Recommended framework

Because this app is built with Vite and has no existing runner, **Vitest + React Testing Library** is the recommended option for the next approved testing-infrastructure task. Vitest fits Vite's module handling; React Testing Library exercises components through user-visible behavior. A DOM environment such as jsdom is needed for component interaction tests. `@testing-library/user-event` is recommended for realistic keyboard and pointer actions, and `@testing-library/jest-dom` for readable DOM assertions.

These are new dependencies and should be added only after approval of FE-034. They are necessary for the requested React component, form, router, accessibility, and interaction tests; Node's built-in test runner alone cannot render React components in a browser-like DOM.

API tests should mock the service/Axios boundary with deterministic responses. MSW is optional; do not add it unless request-level mocking is needed beyond the service mocks. Tests must not require port 7071 or a real backend.

## Test layers

| Layer | What to verify | Example areas |
|---|---|---|
| Unit | Pure calculations, Redux reducers/selectors, input normalization | Cart add/remove/quantity, totals, discount price, filtering/sorting |
| Component | Rendering and direct interactions | Search clear, price inputs, radio sort, cart controls, form validation |
| Integration | User flow across routed pages and Redux | Product listing → details → add to cart → cart summary; mock sign-up/sign-in |
| Resilience | Loading, empty, API failure, unknown route, missing product | Home fetch states, product detail direct URL, 404 |
| Accessibility | Semantic roles/names, labels, keyboard operation, focus | Search, radio controls, password toggle, clickable product navigation |
| Responsive/manual | Actual viewport layout and visual regressions | Navbar, sidebar/grid, details, cart, forms at mobile/tablet/desktop |

## Mock data and API isolation

Use the product fixture shape found in [`db.json`](../../db.json): `id`, `name`, `category`, `price`, `currency`, `rating`, `reviews`, `stock`, `description`, `discountPercentage`, `image`, and `tags`. A stable small fixture should include:

- a discounted product and a full-price product;
- two products in one category and one in another;
- a product at a filter boundary;
- a product with stock `0` and one with stock `1`;
- an empty response and a simulated rejected request.

Mock service return values, not the physical network. Avoid hard-coded `localhost` calls inside tests. Tests should be deterministic and restore mocks between cases.

## Execution policy

1. Implement only a task approved by the user.
2. Add or update tests associated with that task's IDs.
3. Run focused tests first, then the suite and lint when related shared behavior changes.
4. Record the command and actual result. A test remains **Not Run** until it has actually executed.
5. Mark a task **Passed** only after its acceptance criteria and relevant regressions pass.
6. If a desired feature does not exist yet, keep its scenario Not Run; do not encode it as a passing placeholder.

## Proposed commands after FE-034

Exact scripts depend on the approved test setup. The intended interface is:

```text
npm test -- --run
npm run test:watch
npm run lint
npm run build
```

These commands are proposals only; they are not currently present in [`package.json`](../../package.json).

## Coverage priorities

1. P0: mock API/service states, filter/sort business rules, cart reducer/calculations, auth state/forms, checkout validation/mock order.
2. P1: routes, error boundaries, wishlist/account interactions, responsive and accessibility-critical controls.
3. P2/P3: merchandising sections, recommendations, recently viewed, advanced image/variant interactions.

