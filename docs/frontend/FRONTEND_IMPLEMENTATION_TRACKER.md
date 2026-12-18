# Frontend Implementation Tracker

> Historical tracker snapshot. Its task statuses and implementation notes predate the current React/API integration. Refer to [`PROJECT_COMPLETION_AUDIT.md`](../../PROJECT_COMPLETION_AUDIT.md) for audited status.

## Status policy

Allowed task statuses: **Not Started**, **In Progress**, **Code Complete**, **Testing**, **Passed**, **Blocked**.

Test status values are separate: **Not Run**, **Pass**, or **Fail**. A task is not Passed until its acceptance criteria and associated tests have actually passed. The task list below is initialized from [`FRONTEND_MASTER_BACKLOG.md`](./FRONTEND_MASTER_BACKLOG.md).

All tasks are **Not Started** because none has been selected for implementation. Existing partial code is recorded in Notes; it does not count as completion of the planned task.

| Task ID | Feature | Status | Priority | Test Status | Notes |
|---|---|---|---|---|---|
| FE-001 | Mock/API boundary | Not Started | P0 | Not Run | Axios calls exist; no service layer or mock start script. |
| FE-002 | Request states | Not Started | P0 | Not Run | Loading/error exist; retry, cancellation, and empty states are incomplete. |
| FE-003 | Routes and fallback | Not Started | P1 | Not Run | Several routes exist; no designed 404 and detail route is not deep-linkable. |
| FE-004 | App shell | Not Started | P1 | Not Run | Navbar exists; cart badge empty and logout semantics need work. |
| FE-005 | Shared UI/feedback | Not Started | P1 | Not Run | Validation/toasts exist but are inconsistent and duplicated. |
| FE-006 | Form controls | Not Started | P1 | Not Run | Some labels exist; search, icons, and controls need accessibility improvements. |
| FE-007 | Notifications | Not Started | P2 | Not Run | Toasts exist in multiple pages/items; standardize after shared UI. |
| FE-008 | Product search | Not Started | P1 | Not Run | Name-only debounced search exists; behavior needs a defined contract and tests. |
| FE-009 | Price filters | Not Started | P0 | Not Run | Slider/numeric inputs exist; boundary and normalization behavior needs validation. |
| FE-010 | Category filtering | Not Started | P1 | Not Run | Product categories exist in fixtures; no category UI/filter. |
| FE-011 | Sorting | Not Started | P1 | Not Run | Radio controls exist; sorting currently uses original rather than effective price. |
| FE-012 | Result navigation | Not Started | P2 | Not Run | No pagination/infinite scrolling. |
| FE-013 | Loading and empty catalogue | Not Started | P1 | Not Run | Grey cards render; empty/no-results states are missing and shimmer is not animated. |
| FE-014 | Home merchandising | Not Started | P2 | Not Run | No hero, featured, or promotional sections. |
| FE-015 | Product detail route/data | Not Started | P0 | Not Run | Details use router state; direct URL/reload loses selected product. |
| FE-016 | Product information | Not Started | P1 | Not Run | Basic image/description/price; rating, stock, and consistent currency are incomplete. |
| FE-017 | Product interactions | Not Started | P0 | Not Run | Quantity and add-to-cart exist; stock bounds and end-to-end behavior need work. |
| FE-018 | Product enhancements | Not Started | P2 | Not Run | Gallery, variants, wishlist toggle, related products are absent. |
| FE-019 | Cart add/merge | Not Started | P0 | Not Run | Adds currently append duplicates. |
| FE-020 | Cart removal | Not Started | P0 | Not Run | Action payload/predicate mismatch makes removal incorrect. |
| FE-021 | Cart quantity | Not Started | P0 | Not Run | Quantity can be stored as string; bounds and controls need work. |
| FE-022 | Cart calculations | Not Started | P0 | Not Run | Basic summary exists; calculations/formatting need centralization and tests. |
| FE-023 | Cart persistence/summary | Not Started | P1 | Not Run | No persistence; empty state exists; header count is empty. |
| FE-024 | Wishlist | Not Started | P1 | Not Run | No implementation. |
| FE-025 | Registration | Not Started | P0 | Not Run | Form exists; `name`/`username` mapping is inconsistent. |
| FE-026 | Sign-in/session UI | Not Started | P0 | Not Run | Initial state is logged in; logout returns to that state; no route gating. |
| FE-027 | Password recovery | Not Started | P2 | Not Run | Visibility exists but is not accessible; forgot/reset flow absent. |
| FE-028 | Account/profile | Not Started | P1 | Not Run | Profile route is a placeholder. |
| FE-029 | Checkout form | Not Started | P0 | Not Run | Current Checkout component only displays a summary. |
| FE-030 | Mock order placement | Not Started | P0 | Not Run | No order creation or confirmation. |
| FE-031 | Order history/details | Not Started | P1 | Not Run | No order page/state. |
| FE-032 | Responsive layout | Not Started | P1 | Not Run | No responsive media queries found. |
| FE-033 | Accessibility | Not Started | P1 | Not Run | Keyboard, labels, focus, and semantic-control coverage is incomplete. |
| FE-034 | Automated testing | Not Started | P0 | Not Run | No test runner or test dependencies configured. |
| FE-035 | Code quality/performance | Not Started | P1 | Not Run | Lint currently fails; performance pass remains. |
| FE-036 | Release QA | Not Started | P0 | Not Run | Must wait for implementation and verification of prerequisite work. |

## Update log

| Date | Task ID | Change | Evidence |
|---|---|---|---|
| 2026-12-16 | — | Tracker initialized from the read-only frontend audit. No implementation task has been approved or started. | `npm run lint` reported three errors and one warning; no application test runner is configured. |

