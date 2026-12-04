# PeakFit Sports — Section 6: Front-End II

Official section title: Front-End II: Interactivity, Validation & Performance.

## Official deliverables

| ID | Deliverable | Expected result | Status |
|---|---|---|---|
| D1 | Search, Filter, Sort and Pagination | Name search; category, price and rating filters; price and newest sorting; pagination; no full reload; JSON/API-ready data. | Implemented; automated Chromium tests passed. |
| D2 | Product Details Interactions | Image gallery, variant selection, quantity selector, add-to-cart feedback. | Implemented; automated Chromium tests passed. |
| D3 | Forms and Validation | Register, login and contact forms; field-level client validation; password strength hint. | Implemented; automated Chromium tests passed. Manual keyboard walkthrough pending. |
| D4 | Mini Cart (UI State) | Header cart count and subtotal; cart state in local state or localStorage. | Pending |
| D5 | UX States | Loading, empty-result and error states; toast/alert messages for user actions. | D1 states and D2/D3 feedback implemented; remaining states pending |
| D6 | Performance Report and Live Demo | Lighthouse screenshots before/after; at least 3 improvements; hosted or local demo URL; PDF report. | Pending |

## D1 — Search, Filter, Sort and Pagination

- Product data is separated in \`assets/data/products.json\`.
- \`js/data/product-repository.js\` loads JSON through Fetch and can later be replaced with a real API adapter.
- Debounced search, combined category/price/rating filters, sorting and six-item pagination update without page reload.
- Loading, empty-result and error states are included.
- Browser test: \`evidence/test_d1_catalogue.py\`.

## D2 — Product Details Interactions

- All eight products have a JSON-driven gallery with three or four views.
- Variants are populated from product data.
- Quantity controls enforce positive whole numbers and stock limits.
- Out-of-stock products cannot be added.
- Add to Cart emits a structured \`pf:add-to-cart\` event and displays inline/toast feedback.
- Browser test: \`evidence/test_d2_product_details.py\`.

## D3 — Forms and Validation

- \`register.html\`: full name, email, password, confirmation and terms agreement.
- \`login.html\`: email and password.
- \`contact.html\`: name, email, topic and message.
- Each field shows its own validation message and exposes invalid state to assistive technology using \`aria-invalid\` and \`aria-describedby\`.
- Registration password policy: at least 8 characters, uppercase, lowercase and a number.
- Password strength meter checks length, lowercase, uppercase, number and special-character criteria.
- Password visibility can be toggled.
- Valid forms display confirmation feedback only. Passwords are not saved, no account is created and no contact message is sent; backend integration belongs to Section 7.
- Shared helper: \`js/utils/form-validation.js\`.
- Browser test: \`evidence/test_d3_forms.py\`.

## Latest automated verification

Successful GitHub Actions run:
https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/47415224293

The run passed D1, D2 and D3 Chromium tests and regenerated the 18-page D4 responsive PDF. Responsive checks recorded zero horizontal-overflow cases, zero broken images, zero JavaScript page errors and zero non-200 page responses. D3 mobile tests confirmed that Register, Login and Contact render at 390px without horizontal overflow.

## Remaining work

D1 through D3 implementations and automated tests are complete. A manual keyboard-only walkthrough remains before final sign-off. D4 through D6 will be implemented next.

D4 Mini Cart will subscribe to the D2 \`pf:add-to-cart\` event and persist UI state in localStorage. This is not a real order backend. D6 requires measured Lighthouse before/after evidence and a stable demo URL.

## Run locally

From \`Project/Task5/PeakFit_Frontend\`, run \`python -m http.server 5500\` and open \`http://localhost:5500\`.
