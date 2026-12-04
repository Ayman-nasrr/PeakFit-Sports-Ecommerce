# PeakFit Sports — Section 6: Front-End II

Official section title: Front-End II: Interactivity, Validation & Performance.

## Official deliverables

| ID | Deliverable | Expected result | Status |
|---|---|---|---|
| D1 | Search, Filter, Sort and Pagination | Search by name; category, price and rating filters; price and newest sorting; pagination; no full reload; JSON/API-ready data. | Implemented; automated Chromium tests passed. |
| D2 | Product Details Interactions | Image gallery, variant selection, quantity selector, add-to-cart feedback. | Implemented; automated Chromium tests passed. |
| D3 | Forms and Validation | Register, login and contact forms; field-level client validation; password strength hint. | Implemented; automated Chromium tests passed. Manual keyboard walkthrough pending. |
| D4 | Mini Cart (UI State) | Header cart icon, item count and subtotal; localStorage cart state. | Implemented; automated Chromium tests passed. |
| D5 | UX States | Loading, empty-result and error states; toast/alert messages for user actions. | D1 states and D2–D4 feedback implemented; remaining states pending |
| D6 | Performance Report and Live Demo | Lighthouse before/after screenshots with at least 3 improvements; hosted or local demo URL; PDF report. | Pending |

## D1 — Search, Filter, Sort and Pagination
- Product data is separate in `assets/data/products.json`.
- Fetch-based repository adapter, debounced search, combined category/price/rating filters, sorting and six-item pagination.
- Results update without page reload. Loading, empty-result and error states are included.
- Test: `evidence/test_d1_catalogue.py`.

## D2 — Product Details Interactions
- All eight products have a JSON-driven gallery with three or four views.
- Variants are populated from product data.
- Quantity controls enforce positive whole numbers and stock limits.
- Add to Cart emits `pf:add-to-cart` and displays inline/toast feedback.
- Test: `evidence/test_d2_product_details.py`.

## D3 — Forms and Validation
- Register, Login and Contact pages use client-side validation with field-level errors.
- Register validates name, email, password policy, confirmation and terms.
- Password strength meter checks length, lowercase, uppercase, number and special-character criteria.
- Login validates email and password; Contact validates name, email, topic and message length.
- Valid forms display client-side confirmation only. No credentials are stored and no backend action is performed.
- Shared helper: `js/utils/form-validation.js`.
- Test: `evidence/test_d3_forms.py`.

## D4 — Mini Cart (UI State)
- The Header cart control shows total quantities and subtotal across all cart lines.
- The mini-cart panel displays product, variant, unit price, quantity controls and line total.
- Same product + same variant merges quantities; different variants remain separate lines.
- Increase, decrease, remove and Clear Cart actions update the summary.
- Cart contents are stored in localStorage and survive refresh/navigation.
- Storage events synchronize other tabs.
- The cart consumes D2's `pf:add-to-cart` event and checks available stock.
- Test: `evidence/test_d4_mini_cart.py`.

## Latest automated verification — PASS

GitHub Actions run:
https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/47418285692

D1, D2, D3 and D4 Chromium tests passed. The run also regenerated the 18-page responsive PDF. The responsive checks reported:
- 18 screenshots captured.
- Zero horizontal-overflow cases.
- Zero broken image instances.
- Zero JavaScript page errors.
- Zero non-200 responses.

## Remaining work
D1–D4 implementations and automated tests are complete. A manual keyboard-only walkthrough remains before final sign-off. D5 requires reviewing and standardizing loading/empty/error/toast states. D6 requires measured Lighthouse before/after evidence and a stable demo URL.

The cart is a front-end preview only; it does not create an order or reserve real stock. Checkout, database persistence and payments belong to later sections.

## Run locally
From `Project/Task5/PeakFit_Frontend`, run `python -m http.server 5500` and open `http://localhost:5500`.
