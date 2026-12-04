# PeakFit Sports — Section 6: Front-End II

Official section title: Front-End II: Interactivity, Validation & Performance.

## Official deliverables

| ID | Deliverable | Expected result | Status |
|---|---|---|---|
| D1 | Search, Filter, Sort and Pagination | Name search; category, price and rating filters; price and newest sorting; pagination; no full reload; JSON/API-ready data. | Implemented; automated Chromium tests passed. Manual keyboard walkthrough pending. |
| D2 | Product Details Interactions | Image gallery, variant selection, quantity selector, add-to-cart feedback. | Implemented; automated Chromium tests passed. |
| D3 | Forms and Validation | Register, login and contact forms; field-level client validation; password strength hint. | Pending |
| D4 | Mini Cart (UI State) | Header item count and subtotal; cart state in local state or localStorage. | Pending |
| D5 | UX States | Loading, empty-result and error states; toast/alert feedback for user actions. | D1 catalogue states and D2 action feedback implemented; remaining states pending |
| D6 | Performance Report and Live Demo | Lighthouse screenshots before/after; at least three improvements; hosted or local demo URL; PDF report. | Pending |

## D1 — Search, Filter, Sort and Pagination

- Product data is separated in \`assets/data/products.json\`.
- \`js/data/product-repository.js\` loads JSON through Fetch and can later be replaced with a real API adapter.
- Header search is debounced and updates results without page reload.
- Category, minimum/maximum price and minimum rating filters combine.
- Sorting includes recommended, price low-to-high, price high-to-low and newest first.
- Pagination displays six products per page.
- Loading, empty and error states are included.

Browser test: \`evidence/test_d1_catalogue.py\`.

## D2 — Product Details Interactions

- Every product loads a selectable image gallery (3–4 distinct views from JSON).
- Thumbnail selection updates the main image, selected state, accessible \`aria-pressed\` state and image counter.
- Variant options are populated from the product record.
- Quantity increment/decrement controls and manual numeric entry are validated against positive whole-number and stock limits.
- Out-of-stock products cannot be added.
- Add to Cart dispatches a structured \`pf:add-to-cart\` event containing product ID, name, unit price, quantity, variant, image and SKU.
- Inline confirmation and toast feedback are displayed.
- The event is the planned integration point for D4 Mini Cart. D2 does not yet persist cart data.

Browser test: \`evidence/test_d2_product_details.py\`.

## Latest automated verification

GitHub Actions run:
https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/47412327190

The run passed D1 and D2 Chromium tests and regenerated all 18 D4 responsive screenshots. The responsive report recorded zero horizontal-overflow cases, zero broken image instances, zero JavaScript page errors and zero non-200 page responses.

## Remaining work

D1 still needs a manual keyboard-only walkthrough before final sign-off. D3 through D6 are not complete yet and will be implemented in order.

D3 register/login validation is client-side only in this section; real authentication and server-side checks belong to Section 7. The D4 Mini Cart will add localStorage persistence; it will not be a real order backend. Performance evidence must be measured with Lighthouse before and after documented improvements.

## Run locally

From \`Project/Task5/PeakFit_Frontend\`, run \`python -m http.server 5500\` and open \`http://localhost:5500\`.
