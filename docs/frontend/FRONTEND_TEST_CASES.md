# Frontend Test Cases

## How to use

These are behavior-focused scenarios derived from the current app and backlog. They are **Not Run** because no test runner is configured. “Actual result” is intentionally blank until execution. Test IDs are referenced from [`FRONTEND_MASTER_BACKLOG.md`](./FRONTEND_MASTER_BACKLOG.md).

### Test data conventions

- `P1`: `{id: 1, name: "Headphones", category: "Audio", price: 100, currency: "USD", discountPercentage: 20, stock: 5, rating: 4.5, reviews: 10}`
- `P2`: `{id: 2, name: "Speaker", category: "Audio", price: 80, currency: "USD", discountPercentage: 0, stock: 1}`
- `P3`: `{id: 3, name: "Lamp", category: "Home", price: 50, currency: "USD", discountPercentage: 0, stock: 0}`
- `P4`: `{id: 4, name: "Watch", category: "Wearables", price: 100, currency: "USD", discountPercentage: 0, stock: 1}`
- Valid mock account: `buyer@example.test`; use a fake password only in mock tests.
- All fixture objects should include any additional fields required by the component under test.

## Mock API and request states

| Test case ID | Task ID | Scenario | Preconditions | Test data | Execution steps | Expected result | Actual result | Status | Priority |
|---|---|---|---|---|---|---|---|---|---|
| TC-API-001 | FE-001 | Product list loads from mocked service | Service mock resolves | `[P1, P2]` | Render Home; resolve product request | Product cards appear; no request is sent to a real host |  | Not Run | P0 |
| TC-API-002 | FE-002 | Product request rejects | Service mock rejects with a network error | Error: `Network unavailable` | Render Home; reject request | Error state is visible, loading ends, and retry is available |  | Not Run | P0 |
| TC-API-003 | FE-002, FE-013 | Product request is pending | Service promise is unresolved | Pending product request | Render Home before resolving | Loading skeleton/state is visible and announced appropriately |  | Not Run | P1 |
| TC-API-004 | FE-002, FE-013 | Product API returns no products | Service resolves to `[]` | Empty list | Render Home and resolve request | Catalogue empty state appears; no blank product grid is presented |  | Not Run | P1 |
| TC-API-005 | FE-002 | Retry after initial failure | First request rejects, second resolves | Retry resolves `[P1]` | Trigger retry | Error clears and product card appears |  | Not Run | P1 |
| TC-API-006 | FE-001 | Tests never require a live API | Mock service configured | Any fixture | Run the focused suite with port 7071 unavailable | Tests pass using mocks and make no external network request |  | Not Run | P0 |

## Shared UI and home page

| Test case ID | Task ID | Scenario | Preconditions | Test data | Execution steps | Expected result | Actual result | Status | Priority |
|---|---|---|---|---|---|---|---|---|---|
| TC-UI-001 | FE-005, FE-007 | Shared notification appears once | Notification host mounted | Successful mock cart/auth action | Trigger one success action | One accessible notification appears; it does not duplicate per cart row or page |  | Not Run | P1 |
| TC-UI-002 | FE-005 | Field errors are consistent | Shared field/error UI implemented | Required field omitted | Submit form | Error text and invalid state are presented consistently and associated with the field |  | Not Run | P1 |
| TC-UI-003 | FE-005, FE-007 | Notification error is actionable | Mock action rejects | API error | Trigger action | Error message is understandable and does not claim success |  | Not Run | P1 |
| TC-HOME-001 | FE-014 | Home hero links to a valid destination | Home merchandising implemented | Fixture category/product | Activate hero CTA | Destination exists and is reachable by keyboard |  | Not Run | P2 |
| TC-HOME-002 | FE-014 | Featured products come from mock data | Home rendered | `[P1, P2]` | Resolve mock data | Featured cards show valid product details and actions |  | Not Run | P2 |
| TC-HOME-003 | FE-014 | Optional newsletter validation and feedback | Newsletter included in approved scope | Valid/invalid fake email | Submit both values | Invalid email is rejected; valid mock submit gives truthful simulated feedback |  | Not Run | P3 |

## Routes and product details

| Test case ID | Task ID | Scenario | Preconditions | Test data | Execution steps | Expected result | Actual result | Status | Priority |
|---|---|---|---|---|---|---|---|---|---|
| TC-ROUTE-001 | FE-003 | Unknown URL shows a 404 page | Router mounted | `/not-a-route` | Navigate to unknown path | Designed not-found content and a working Home link appear |  | Not Run | P1 |
| TC-ROUTE-002 | FE-015 | Product card opens its own details | Product list rendered | `P1` | Activate the product card | Details correspond to ID 1, not a stale/other product |  | Not Run | P0 |
| TC-ROUTE-003 | FE-015 | Detail page survives direct URL/refresh | Product service mock available | `/products/1` resolves `P1` | Open product URL directly and refresh | Product details load by ID without relying on navigation state |  | Not Run | P0 |
| TC-ROUTE-004 | FE-015 | Unknown product ID is handled | Product service returns not found | `/products/999` | Open unknown product URL | Product not-found state appears; app does not crash |  | Not Run | P1 |
| TC-PDP-001 | FE-016 | Discounted and full-price display | Details page has product | `P1`, `P2` | Render each product | Discounted effective price and original price are distinguishable; full price is not shown as discounted |  | Not Run | P0 |
| TC-PDP-002 | FE-016 | Product metadata and stock are visible | Detail fixture contains rating/reviews/stock | `P1`, `P3` | Render detail view | Supported rating/review/stock values are shown accurately; unavailable stock is clear |  | Not Run | P1 |
| TC-PDP-003 | FE-017 | Quantity cannot go below one or exceed stock | Detail page rendered | Stock `1` and stock `5` | Decrement at 1; increment to stock; attempt one more increment | Quantity remains within `1..stock`; invalid action is disabled or safely ignored |  | Not Run | P0 |
| TC-PDP-004 | FE-017 | Detail add-to-cart uses selected quantity | Cart store mounted | `P1`, quantity `3` | Set quantity to 3; click Add to Cart; open cart | Cart contains the product with quantity 3 |  | Not Run | P0 |
| TC-PDP-005 | FE-018 | Product enhancement controls are usable | Gallery/variant are in scope | Product with multiple images/variants | Select each supported option | Selection updates displayed image/variant and is keyboard-operable |  | Not Run | P2 |
| TC-PDP-006 | FE-016 | Currency and decimal formatting follow product data | Detail page has product | USD product with fractional price | Render card and details | Currency/rounding match the supported product currency and price precision |  | Not Run | P1 |
| TC-PDP-007 | FE-017 | Stock-one product quantity boundary | Product detail rendered | `P2` stock 1 | Try increment and decrement at boundary | Quantity remains 1; controls expose disabled boundary state |  | Not Run | P0 |
| TC-PDP-008 | FE-017 | Out-of-stock product cannot be added | Product detail rendered | `P3` stock 0 | Attempt add-to-cart | Add action is disabled or produces an explicit unavailable message; cart is unchanged |  | Not Run | P0 |
| TC-PDP-009 | FE-017 | Card add-to-cart does not trigger card navigation | Product card rendered | `P1` | Activate Add to Cart | Cart updates; route remains on listing |  | Not Run | P0 |
| TC-PDP-010 | FE-017 | Repeated detail add follows cart merge policy | Product details and cart store mounted | `P1`, add twice | Add same product twice | Cart follows the defined merge rule and does not create an accidental duplicate row |  | Not Run | P0 |
| TC-PDP-011 | FE-018 | Gallery selection updates main image | Gallery implemented | Product with multiple image URLs | Select thumbnail by pointer and keyboard | Main image and accessible description update |  | Not Run | P2 |
| TC-PDP-012 | FE-018 | Variant selection updates product option | Variant data exists | Two valid variants | Select each variant | Selected variant is visible and is used by cart action |  | Not Run | P2 |
| TC-PDP-013 | FE-018 | Related product navigation selects correct product | Related products implemented | P1 plus related P2 | Open related product | Route shows the related product, not the current product |  | Not Run | P2 |
| TC-PDP-014 | FE-018 | Missing optional gallery data degrades gracefully | Product has one/no gallery images | P3 | Open details | Layout remains usable and does not render broken thumbnail controls |  | Not Run | P2 |

## Search, filters, sorting, and navigation

| Test case ID | Task ID | Scenario | Preconditions | Test data | Execution steps | Expected result | Actual result | Status | Priority |
|---|---|---|---|---|---|---|---|---|---|
| TC-BROWSE-001 | FE-008 | Search matches product name | Product grid rendered | `[P1, P2, P3]` | Type `head` in search | Only Headphones remains after debounce |  | Not Run | P0 |
| TC-BROWSE-002 | FE-008, FE-013 | No search results and clear action | Product grid rendered | Query `no-match` | Search; verify empty state; activate clear control | No-results message appears; clear restores all eligible products |  | Not Run | P1 |
| TC-BROWSE-003 | FE-008 | Search ignores case and trims agreed whitespace | Product grid rendered | Query `"  HEAD "` | Enter query | Matching behavior follows the documented normalization rule |  | Not Run | P2 |
| TC-BROWSE-004 | FE-009 | Minimum and maximum include documented boundaries | Filters applied | Product effective prices at min/max | Set min/max equal to boundary values | Boundary inclusion/exclusion matches the documented rule, consistently |  | Not Run | P0 |
| TC-BROWSE-005 | FE-009 | Slider and numeric fields stay synchronized | Sidebar rendered | Range 0–1000 | Change slider, then numeric field | Both controls and filtered products reflect the same normalized values |  | Not Run | P0 |
| TC-BROWSE-006 | FE-009 | Empty, reversed, and out-of-range values are handled | Sidebar rendered | Empty min, min > max, values outside range | Enter each condition | Inputs do not snap unexpectedly; invalid range is blocked or clearly handled |  | Not Run | P1 |
| TC-BROWSE-007 | FE-009, FE-011 | Filters use discounted effective price | Products include discounted `P1` | Min/max around P1’s effective price | Apply range and inspect results | Product inclusion uses the same displayed price as sorting |  | Not Run | P0 |
| TC-BROWSE-008 | FE-010 | Category filter selects matching category | Product grid rendered | `[P1, P3, P4]` | Select `Audio` | Only audio products appear |  | Not Run | P1 |
| TC-BROWSE-009 | FE-010 | Clear category restores products | Category filter active | `[P1, P3, P4]` | Clear category | All products matching other active filters return |  | Not Run | P1 |
| TC-BROWSE-010 | FE-010 | Empty category has a useful result state | Category has no products in fixture | `Books` | Select category | No-results state appears; other filters remain usable |  | Not Run | P2 |
| TC-BROWSE-011 | FE-011 | Ascending sort uses effective price | Grid and sort radios rendered | `[P1, P2, P3]` | Choose Low to High | Display order is ascending by the same effective price used in cards/filters |  | Not Run | P0 |
| TC-BROWSE-012 | FE-011 | Descending sort uses effective price | Grid and sort radios rendered | `[P1, P2, P3]` | Choose High to Low | Display order is descending; selecting radio is reflected in state |  | Not Run | P0 |
| TC-BROWSE-013 | FE-011 | Reset sort restores default order | Sort selected | Stable fixture order | Reset sort | Default ordering is restored without mutating source fixture data |  | Not Run | P1 |
| TC-BROWSE-014 | FE-012 | Pagination changes the visible page | Pagination implemented | More products than page size | Go to next page | New page shows expected products without duplicates |  | Not Run | P2 |
| TC-BROWSE-015 | FE-012 | Pagination boundaries disable invalid navigation | First/last page | Small fixture | Attempt previous on first and next on last | No invalid page is selected; controls expose disabled state |  | Not Run | P2 |
| TC-BROWSE-016 | FE-012 | Filter change resets or reconciles current page | User is on a later page | Filter leaves fewer pages | Apply filter | No blank page due to stale page index |  | Not Run | P2 |
| TC-NAV-001 | FE-004 | Primary navigation routes work | App shell rendered | Home/sign-in/cart routes | Activate each nav item | Correct route appears and active state is accurate |  | Not Run | P1 |
| TC-NAV-002 | FE-004, FE-023 | Cart count matches cart contents | Cart has multiple quantities | Two products, quantities 2 and 3 | Inspect header badge | Badge follows the explicitly chosen count rule (items or units) |  | Not Run | P1 |
| TC-NAV-003 | FE-026 | Logout is a button with working action | Mock signed-in state | Current user | Activate logout by keyboard and pointer | Session clears and guest navigation appears |  | Not Run | P0 |
| TC-NAV-004 | FE-032 | Navigation remains usable on a narrow viewport | Mobile viewport | Standard routes | Open/close responsive navigation; activate a route | No overflow; menu is keyboard-accessible and closes after navigation |  | Not Run | P1 |

## Cart and wishlist

| Test case ID | Task ID | Scenario | Preconditions | Test data | Execution steps | Expected result | Actual result | Status | Priority |
|---|---|---|---|---|---|---|---|---|---|
| TC-CART-001 | FE-017, FE-019 | Add a new product to cart | Empty cart | `P1` | Click Add to Cart on card | One cart item appears with quantity 1; card action does not navigate |  | Not Run | P0 |
| TC-CART-002 | FE-019 | Re-adding a product follows merge rule | Cart has `P1` quantity 1 | `P1` | Add same product again | Exactly one row remains and quantity follows documented merge behavior |  | Not Run | P0 |
| TC-CART-003 | FE-020 | Remove one item and preserve others | Cart has P1/P2 | Two different IDs | Remove P1 | P1 disappears; P2 remains with unchanged quantity |  | Not Run | P0 |
| TC-CART-004 | FE-020 | Removing unknown ID is a no-op | Cart has P1 | Unknown ID 999 | Dispatch/remove unknown ID | Existing cart remains unchanged |  | Not Run | P1 |
| TC-CART-005 | FE-021 | Quantity update is numeric | Cart has P1 | Quantity `"3"` from select/input | Update quantity | Stored quantity is numeric 3; summary arithmetic remains numeric |  | Not Run | P0 |
| TC-CART-006 | FE-021 | Quantity lower and upper bounds are enforced | Cart has stock-limited product | P3 stock 0; P2 stock 1 | Attempt 0, negative, and above-stock values | Invalid quantities cannot be committed; stock-0 behavior is explicit |  | Not Run | P0 |
| TC-CART-007 | FE-021 | Increment/decrement controls respect bounds | Cart rendered | Quantity 1 and stock 1 | Decrement at 1; increment at stock limit | Controls disable/block invalid transitions |  | Not Run | P1 |
| TC-CART-008 | FE-022 | Subtotal uses unit price × quantity | Cart has P1/P2 | P1 qty 2, P2 qty 1 | Inspect summary | Pre-discount subtotal equals expected arithmetic |  | Not Run | P0 |
| TC-CART-009 | FE-022 | Discount total and final total are correct | Cart has discounted and full-price products | P1 qty 2, P2 qty 1 | Inspect summary | Discount and final total match per-item calculations to currency precision |  | Not Run | P0 |
| TC-CART-010 | FE-022 | Zero discount and decimal rounding | Cart has full-price items | P2 price 80.00 | Inspect values | No discount is shown; currency rounding is stable |  | Not Run | P1 |
| TC-CART-011 | FE-022 | Empty cart totals are zero and safe | Cart empty | `[]` | Render summary if applicable | No reduce errors, NaN, or stale totals |  | Not Run | P0 |
| TC-CART-012 | FE-023 | Cart survives reload in mock mode | Persistence enabled | P1 qty 2 | Add item; reload app | Same item/quantity appears once after reload |  | Not Run | P1 |
| TC-CART-013 | FE-023 | Removing last item restores empty state | Cart has one item | P1 | Remove item | Empty message and appropriate shopping CTA appear |  | Not Run | P1 |
| TC-CART-014 | FE-023 | Summary and cart count agree | Cart contains multiple quantities | P1 qty 2, P2 qty 1 | Compare cart and header | Badge and summary match their documented count semantics |  | Not Run | P1 |
| TC-CART-015 | FE-023 | Cart mock storage handles malformed data | Persisted value is invalid JSON/schema | Invalid fixture | Load app | App recovers to a safe empty cart and surfaces/logs the issue appropriately |  | Not Run | P2 |
| TC-WISH-001 | FE-024 | Add/remove wishlist item | Wishlist empty | P1 | Toggle wishlist on then off | Item appears once, then is removed |  | Not Run | P1 |
| TC-WISH-002 | FE-024 | Repeated toggle does not duplicate item | Wishlist has P1 | P1 | Toggle add twice | Only one wishlist entry exists |  | Not Run | P1 |
| TC-WISH-003 | FE-024 | Move wishlist item to cart | Wishlist has P1 | P1 | Move item to cart | Cart receives item and wishlist behavior matches documented move/copy rule |  | Not Run | P1 |
| TC-WISH-004 | FE-024 | Empty wishlist state | Wishlist empty | `[]` | Open wishlist route | Clear empty message and browse link appear |  | Not Run | P1 |
| TC-WISH-005 | FE-024 | Wishlist persists and recovers | Persistence enabled | P1 | Add item, reload; then simulate invalid storage | Valid state restores; invalid state recovers safely |  | Not Run | P2 |
| TC-WISH-006 | FE-024 | Wishlist actions are accessible | Product card/detail rendered | P1 | Use keyboard and inspect accessible name/state | Toggle has a descriptive name and exposes pressed/selected state |  | Not Run | P1 |

## Authentication and account

| Test case ID | Task ID | Scenario | Preconditions | Test data | Execution steps | Expected result | Actual result | Status | Priority |
|---|---|---|---|---|---|---|---|---|---|
| TC-AUTH-001 | FE-025 | Valid mock registration | Registration service resolves | Name, unique test email, valid fake password | Complete form and submit | Request uses the entered name/username consistently; success feedback appears |  | Not Run | P0 |
| TC-AUTH-002 | FE-025 | Duplicate email is rejected | Mock user with same email exists | Same email | Submit registration | Field-level duplicate error appears; no duplicate user is created |  | Not Run | P0 |
| TC-AUTH-003 | FE-025 | Invalid email/password validation | Registration form rendered | Malformed email, short/weak password | Submit each invalid value | Submission is blocked and useful field errors are associated with controls |  | Not Run | P0 |
| TC-AUTH-004 | FE-025 | Registration API failure | Service rejects | Network/server error | Submit valid form | Error feedback appears; fields are not falsely reported as registered |  | Not Run | P1 |
| TC-AUTH-005 | FE-025 | Confirm password mismatch | Registration form rendered | Different password and confirmation | Submit | Mismatch is reported and no request is made |  | Not Run | P0 |
| TC-AUTH-006 | FE-026 | Valid mock sign-in changes UI state | Known fake account | Valid email/password | Submit sign-in | Redux mock session updates; guest links are replaced by signed-in links |  | Not Run | P0 |
| TC-AUTH-007 | FE-026 | Invalid credentials do not authenticate | Known fake account | Wrong password/unknown email | Submit | Error feedback appears; auth remains logged out |  | Not Run | P0 |
| TC-AUTH-008 | FE-026 | Initial app state is logged out | Fresh store | No stored mock session | Load app | Guest navigation appears; protected UX routes redirect or prompt sign-in |  | Not Run | P0 |
| TC-AUTH-009 | FE-026 | Logout clears user and session | Signed-in mock state | Current user | Activate logout | State clears and guest navigation appears; reload does not restore logged-in UI |  | Not Run | P0 |
| TC-AUTH-010 | FE-026 | Auth service failure is visible | Sign-in request rejects | Network error | Submit valid fields | User sees an error/retry path; failure is not only console output |  | Not Run | P1 |
| TC-AUTH-011 | FE-026 | Protected route behavior | Logged out then logged in | `/profile` or protected route | Navigate directly in both states | Logged-out user gets intended prompt/redirect; logged-in mock user can access |  | Not Run | P1 |
| TC-AUTH-012 | FE-027 | Password visibility toggle works by keyboard | Sign-in/up form rendered | Password value | Focus toggle and activate with keyboard | Input type changes; value is preserved; control announces its action |  | Not Run | P1 |
| TC-AUTH-013 | FE-027 | Forgot/reset mock flow | If feature remains in scope | Registered fake email | Request reset; submit invalid/valid reset token mock | UI feedback and validation are correct; no real email is claimed |  | Not Run | P2 |
| TC-AUTH-014 | FE-027 | Password fields remain non-exposed by default | Auth form rendered | Fake password | Load page | Password is masked until user intentionally toggles visibility |  | Not Run | P1 |
| TC-ACCOUNT-001 | FE-028 | Profile displays current mock user | Signed in | Fake user profile | Open profile | Correct mock user fields are shown |  | Not Run | P1 |
| TC-ACCOUNT-002 | FE-028 | Profile edit validates and saves | Profile form rendered | Valid and invalid fields | Edit and save | Valid changes persist in mock mode; invalid values are rejected with errors |  | Not Run | P1 |
| TC-ACCOUNT-003 | FE-028 | Address management validates and preserves saved addresses | Address management in scope | Two fake addresses | Add, edit, and remove an address | The selected address changes correctly; unrelated addresses remain intact |  | Not Run | P2 |
| TC-ACCOUNT-004 | FE-028 | Signed-out account route has clear behavior | Mock user is signed out | `/profile` | Navigate directly to profile | User sees sign-in prompt/redirect, not stale private mock data |  | Not Run | P1 |

## Checkout and orders

| Test case ID | Task ID | Scenario | Preconditions | Test data | Execution steps | Expected result | Actual result | Status | Priority |
|---|---|---|---|---|---|---|---|---|---|
| TC-CHECKOUT-001 | FE-029 | Empty cart cannot start checkout | Cart empty | `[]` | Open checkout/attempt submit | Checkout is blocked with an empty-cart message and browse link |  | Not Run | P0 |
| TC-CHECKOUT-002 | FE-029 | Required shipping fields validate | Cart has item | Missing address fields | Submit checkout | Submission is blocked; errors identify missing fields |  | Not Run | P0 |
| TC-CHECKOUT-003 | FE-029 | Valid address passes validation | Cart has item | Valid mock address | Fill required fields | Order review displays the entered shipping details accurately |  | Not Run | P0 |
| TC-CHECKOUT-004 | FE-029 | Billing address selection works | Checkout rendered | Same/different billing address | Toggle “same as shipping”; enter separate address | Billing fields show/hide and submitted review uses the correct address |  | Not Run | P1 |
| TC-CHECKOUT-005 | FE-029 | Delivery choice updates summary | Checkout rendered | Available mock delivery choices | Select each choice | Selected option and any mock cost are reflected in summary |  | Not Run | P1 |
| TC-CHECKOUT-006 | FE-029 | Order summary remains consistent | Cart totals available | P1 qty 2 | Compare cart and checkout summary | Subtotal/discount/fees/final total match defined calculations |  | Not Run | P0 |
| TC-CHECKOUT-007 | FE-030 | Mock payment choice does not charge | Checkout valid | Mock payment method | Complete simulated placement | UI clearly labels simulation; no real payment request is sent |  | Not Run | P0 |
| TC-CHECKOUT-008 | FE-030 | Successful mock order confirms and clears/retains cart by policy | Valid cart/address | P1 qty 1 | Place mock order | Confirmation includes order reference and summary; cart policy is applied |  | Not Run | P0 |
| TC-CHECKOUT-009 | FE-030 | Simulated order service failure | Order mock rejects | Service error | Place order | Error is shown; no false confirmation or duplicate order appears |  | Not Run | P1 |
| TC-CHECKOUT-010 | FE-030 | Repeated submission does not duplicate order | Order request pending | Valid checkout | Double-click submit | Submit is disabled/guarded; one order is created |  | Not Run | P1 |
| TC-ORDER-001 | FE-031 | Order history lists placed mock order | At least one mock order exists | Created order | Open orders page | Order summary and status appear |  | Not Run | P1 |
| TC-ORDER-002 | FE-031 | Order detail route shows correct order | Order exists | Order ID | Open detail | Line items, quantities, totals, address summary, and status match order |  | Not Run | P1 |
| TC-ORDER-003 | FE-031 | No-order state is useful | No orders exist | `[]` | Open orders page | Empty state and path back to browse appear |  | Not Run | P1 |
| TC-ORDER-004 | FE-031 | Cancel action respects allowed status | Order in cancellable and non-cancellable states | Two orders | Attempt cancel on each | Only allowed order changes; confirmation is requested if specified |  | Not Run | P2 |
| TC-ORDER-005 | FE-031 | Tracking UI reflects available mock status | Order has mock tracking/status | Order in shipped and processing states | Open each detail | Status/tracking text is consistent; no real carrier tracking is implied |  | Not Run | P2 |
| TC-ORDER-006 | FE-031 | Order list is scoped to current mock user | Two mock users have separate orders | Two user IDs | Sign in as each user and open orders | Each user sees only their own mock orders |  | Not Run | P1 |

## Responsive, accessibility, error boundaries, and regressions

| Test case ID | Task ID | Scenario | Preconditions | Test data | Execution steps | Expected result | Actual result | Status | Priority |
|---|---|---|---|---|---|---|---|---|---|
| TC-RESP-001 | FE-032 | Home layout at phone width | Viewport 360×800 | Full fixture | Open Home and scroll | No unintended horizontal page overflow; controls remain reachable |  | Not Run | P1 |
| TC-RESP-002 | FE-032 | Product detail at tablet/mobile widths | Viewport 768×1024 and 360×800 | P1 | Open details at both widths | Image, content, and CTAs reflow without clipping |  | Not Run | P1 |
| TC-RESP-003 | FE-032 | Cart and checkout at phone width | Viewport 360×800 | Two cart items | Open cart/checkout | Summary and item controls remain usable without overlap |  | Not Run | P1 |
| TC-RESP-004 | FE-032 | Auth form at narrow width | Viewport 320×700 | Sign-in/up | Open forms and trigger validation | Form fits viewport; errors do not cause horizontal overflow |  | Not Run | P1 |
| TC-RESP-005 | FE-032 | Reduced-motion preference | `prefers-reduced-motion: reduce` | Shimmer/loading view | Render with media preference | Nonessential animation is disabled or reduced |  | Not Run | P2 |
| TC-RESP-006 | FE-032 | Desktop grid and sidebar remain aligned | Desktop viewport | Full fixture | Open Home | Sidebar keeps intended width and grid uses remaining space without overlap |  | Not Run | P1 |
| TC-A11Y-001 | FE-033 | Search input has accessible name | Search rendered | — | Query by role/name with testing library | Search field has a meaningful accessible label |  | Not Run | P1 |
| TC-A11Y-002 | FE-033 | All form inputs have associated labels/errors | Sign-in/up rendered | Invalid form | Submit and inspect labels/error associations | Inputs have names; errors are programmatically connected and announced |  | Not Run | P1 |
| TC-A11Y-003 | FE-033 | Product navigation works by keyboard | Product card rendered | P1 | Tab to card/action and activate with Enter/Space | Product details can be reached without a pointer; add-to-cart remains a distinct action |  | Not Run | P1 |
| TC-A11Y-004 | FE-033 | Radio sorting is keyboard-operable | Sort controls rendered | asc/desc | Tab and use arrow keys/Space | Selection updates state and result order |  | Not Run | P1 |
| TC-A11Y-005 | FE-033 | Focus is visible on controls | App rendered | — | Keyboard-tab through main controls | Focus indicator remains visible and not clipped |  | Not Run | P1 |
| TC-A11Y-006 | FE-033 | Icon-only controls have names | Search clear, password visibility, cart | — | Inspect accessible roles/names | Each actionable icon has an accessible name and correct state |  | Not Run | P1 |
| TC-A11Y-007 | FE-033 | Error/empty/loading states are announced appropriately | Each state rendered | Error/empty/pending | Inspect roles and live regions | Important state changes are exposed to assistive technology |  | Not Run | P2 |
| TC-A11Y-008 | FE-033 | Error boundary catches render failure | Error boundary mounted | Child throws during render | Render failing child | Fallback appears; app does not expose a blank screen |  | Not Run | P1 |
| TC-REG-001 | FE-035, FE-036 | Existing routes remain accessible | App mounted | Home/sign-in/sign-up/cart/profile/detail | Navigate through every route | Shared shell and expected route content render; no broken imports |  | Not Run | P0 |
| TC-REG-002 | FE-035, FE-036 | Existing product-card interactions remain distinct | Product card rendered | P1 | Click card; separately click Add to Cart | Card opens detail; Add to Cart updates cart without navigating |  | Not Run | P0 |
| TC-REG-003 | FE-035, FE-036 | Filter and sort state do not mutate fixture | Grid rendered | `[P1, P2, P3]` | Apply filters/sort, then reset | Fixture order/data remain unchanged; visible results are correct |  | Not Run | P1 |
| TC-REG-004 | FE-035, FE-036 | Redux cart/filter/auth states do not cross-contaminate | Fresh configured store | Cart, filters, auth values | Update each slice independently | An action updates only its intended state; reset behavior is scoped |  | Not Run | P0 |
| TC-REG-005 | FE-035, FE-036 | Signup validation and password visibility still work | Signup rendered | Valid/invalid fake data | Exercise validation and visibility toggle | Existing form rules remain intact after shared-control changes |  | Not Run | P1 |
| TC-REG-006 | FE-035, FE-036 | StrictMode does not leave duplicate listeners/timers | App under StrictMode | Resize/search/unmount | Mount, interact, unmount, repeat | No duplicate resize handlers, timers, or notifications remain |  | Not Run | P2 |
| TC-REG-007 | FE-036 | Lint and production build are clean | Code changes complete | — | Run `npm run lint` and `npm run build` | Both commands exit successfully |  | Not Run | P0 |
| TC-REG-008 | FE-032, FE-036 | Responsive layouts remain intact after shared CSS changes | Supported viewports | 320px, 360px, 768px, desktop | Visit core routes at each width | No horizontal overflow, clipped CTA, or overlapping sidebar/grid |  | Not Run | P1 |
| TC-REG-009 | FE-033, FE-036 | Keyboard flow remains intact after component changes | Core routes rendered | Keyboard only | Tab/activate navigation, filters, forms, cart controls | Focus order is logical and each action remains operable |  | Not Run | P1 |
| TC-REG-010 | FE-036 | Error boundary retains recovery behavior | Route and app boundaries mounted | Render error | Trigger a test-only child error | Fallback is visible, diagnostic is recorded, and app can navigate away |  | Not Run | P1 |
| TC-REG-011 | FE-034, FE-036 | Test output is deterministic and isolated | Test runner configured | Mocked timers/API | Run suite repeatedly and in a different order | No order-dependent state, real timers, or live requests affect results |  | Not Run | P1 |
| TC-REG-012 | FE-001, FE-036 | Mock-mode end-to-end journey runs offline | Mock service configured | P1, fake account, cart | Browse → detail → cart → mock checkout → confirmation | Full journey completes without Express/MongoDB or a live network call |  | Not Run | P0 |

## Test infrastructure acceptance scenarios

| Test case ID | Task ID | Scenario | Preconditions | Test data | Execution steps | Expected result | Actual result | Status | Priority |
|---|---|---|---|---|---|---|---|---|---|
| TC-TEST-001 | FE-034 | Test runner is configured and discoverable | Test setup approved and installed | One passing smoke test | Run documented test command | Runner discovers and executes the smoke test with exit code 0 |  | Not Run | P0 |
| TC-TEST-002 | FE-034 | Reducer tests are isolated | Test utilities configured | Fresh Redux state per test | Run cart/filter/auth reducer tests in different orders | Each test starts from independent initial state |  | Not Run | P0 |
| TC-TEST-003 | FE-034 | Component interaction tests use user-visible behavior | React Testing Library configured | Product/search/form fixtures | Query by role/name; perform realistic action | Assertions use rendered behavior, not implementation-only internals |  | Not Run | P1 |
| TC-TEST-004 | FE-034 | API failures are tested without a server | Service boundary mockable | Resolved/rejected promises | Run API state tests with port 7071 unavailable | Tests cover loading/success/error without opening a socket |  | Not Run | P0 |
| TC-TEST-005 | FE-034 | Timers/debounce are deterministic | Fake timers supported | Search query and debounce delay | Advance timers explicitly | Search assertions are stable and tests restore timers afterward |  | Not Run | P1 |
| TC-TEST-006 | FE-034 | Failed assertions produce nonzero exit status | Runner configured | Intentionally failing local test | Run isolated failure check, then remove fixture | Runner reports failure and exits nonzero; normal suite remains clean afterward |  | Not Run | P1 |

