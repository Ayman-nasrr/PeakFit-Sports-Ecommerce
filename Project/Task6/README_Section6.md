# PeakFit Sports — Section 6: Front-End II

Official section title: Front-End II: Interactivity, Validation & Performance.

## Official deliverables

| ID | Deliverable | Expected result | Status |
|---|---|---|---|
| D1 | Search, Filter, Sort and Pagination | Search by name; category, price and rating filters; price and newest sorting; pagination; no full reload; JSON/API-ready data. | Implemented; automated Chromium tests passed. |
| D2 | Product Details Interactions | Image gallery, variant selection, quantity selector, add-to-cart feedback. | Implemented; automated Chromium tests passed. |
| D3 | Forms and Validation | Register, login and contact forms; field-level client validation; password strength hint. | Implemented; automated Chromium tests passed. Manual keyboard walkthrough pending. |
| D4 | Mini Cart (UI State) | Header cart icon, item count and subtotal; localStorage cart state. | Implemented; automated Chromium tests passed. |
| D5 | UX States | Loading, empty-result and error states; toast/alert messages for user actions. | Implemented; automated Chromium tests passed. |
| D6 | Performance Report and Live Demo | Lighthouse before/after screenshots with at least 3 improvements; hosted or local demo URL; PDF report. | Pending |

## D1 — Search, Filter, Sort and Pagination
- Product data is separate in `assets/data/products.json`.
- Fetch-based repository adapter, debounced search, combined category/price/rating filters, sorting and six-item pagination.
- Results update without page reload. Loading, empty-result, error and retry states are included.
- Retry is registered before the first fetch, so recovery works even when the initial request fails.
- Test: `evidence/test_d1_catalogue.py`.

## D2 — Product Details Interactions
- All eight products have a JSON-driven gallery with three or four views.
- Variants are populated from product data.
- Quantity controls enforce positive whole numbers and stock limits.
- Add to Cart emits `pf:add-to-cart` and displays inline/toast feedback.
- Product details show loading and retryable error panels while the data request is pending or fails.
- Test: `evidence/test_d2_product_details.py`.

## D3 — Forms and Validation
- Register, Login and Contact pages use client-side validation with field-level errors.
- Register validates name, email, password policy, confirmation and terms.
- The password-strength meter checks length, lowercase, uppercase, number and special-character criteria.
- Valid forms display client-side confirmation only. No credentials are stored and no backend action is performed.
- Test: `evidence/test_d3_forms.py`.

## D4 — Mini Cart (UI State)
- Header cart shows total quantities and subtotal.
- Mini-cart panel displays product, variant, unit price, quantity controls and line total.
- Same product + same variant merges; different variants stay separate.
- Increase, decrease, remove and Clear Cart update the summary.
- localStorage persists state across refresh/navigation; storage events synchronize other tabs.
- Test: `evidence/test_d4_mini_cart.py`.

## D5 — UX States
- Catalogue: loading indicator, empty-result panel, error panel and working retry after an initial request failure.
- Product cards: skeleton loading, image fallback and retryable error panel.
- Product details: loading panel, error panel, retry action and success/error notification.
- Toast: info/success/warning/error variants, polite/assertive live-region behavior, auto-dismiss and a keyboard-accessible dismiss button.
- Alert: text-safe rendering and status/alert semantics based on severity.
- User actions emit typed feedback without replacing inline validation or empty/error panels.
- Contact form controls fit their grid columns at tablet widths.
- Test: `evidence/test_d5_ux_states.py`.

## Latest automated verification — PASS

GitHub Actions:
https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/47425087272

D1–D5 Chromium suites passed. The run also regenerated the responsive evidence:
- 18 screenshots captured across six pages and three viewports.
- Zero horizontal-overflow cases.
- Zero broken images.
- Zero JavaScript page errors.
- Zero non-200 page responses.

## Remaining work
D1–D5 implementations and automated tests are complete. A manual keyboard-only walkthrough remains before final sign-off. D6 requires measured Lighthouse before/after evidence and a stable demo URL.

The cart is a front-end preview only; it does not create an order or reserve real stock. Checkout, database persistence and payments belong to later sections.

## Run locally
From `Project/Task5/PeakFit_Frontend`, run `python -m http.server 5500` and open `http://localhost:5500`.
