# PeakFit Sports — Section 6: Front-End II

Official section title: Front-End II: Interactivity, Validation & Performance.

## Official deliverables

| ID | Deliverable | Expected result | Status |
|---|---|---|---|
| D1 | Search, Filter, Sort and Pagination | Name search; category, price and rating filters; price and newest sorting; pagination; no full reload; JSON/API-ready data. | Implemented; automated browser tests passed. Manual keyboard-only check pending. |
| D2 | Product Details Interactions | Image gallery, variant selection, quantity selector, add-to-cart feedback. | Implemented; automated browser tests running. |
| D3 | Forms and Validation | Register, login and contact forms; field-level client validation; password strength hint. | Pending |
| D4 | Mini Cart (UI State) | Header item count and subtotal; cart state in local state or localStorage. | Pending |
| D5 | UX States | Loading, empty-result and error states; toast/alert feedback for user actions. | D1 catalogue states implemented; remaining interaction states pending |
| D6 | Performance Report and Live Demo | Lighthouse screenshots before/after; at least three improvements; hosted or local demo URL; PDF report. | Pending |

## D1 — current implementation

Implemented in the cumulative front-end under Task5/PeakFit_Frontend:
- Product data is separated into assets/data/products.json.
- The repository adapter loads JSON using Fetch and can be replaced by an API adapter.
- Header search is debounced and updates results without reloading the page.
- Category, minimum/maximum price and minimum rating filters combine.
- Sorting supports recommended, price low-to-high, price high-to-low and newest first.
- Pagination displays six products per page.
- Catalogue loading, empty and error states are included.

The automated Chromium test suite passed:
- Search by product name, without page navigation.
- Combined category, price and rating filters.
- Price ascending and descending sort.
- Newest-first sort.
- Pagination without page reload.
- Empty-result state and clearing filters.
- No uncaught JavaScript page errors.

Test source: Task5/PeakFit_Frontend/evidence/test_d1_catalogue.py.

Successful GitHub Actions run:
https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/47407154912

## Remaining work

D1 still needs a manual keyboard-only walkthrough before final sign-off. D3 through D6 are not complete yet and will be implemented in order.

D3 register/login validation is client-side only in this section; real authentication and server-side checks belong to Section 7. Mini-cart UI state uses localStorage as a front-end preview and is not a real order/cart backend. Performance evidence must be measured with Lighthouse before and after documented improvements.

## Run the project

From Task5/PeakFit_Frontend, run Python's HTTP server on port 5500 and open http://localhost:5500.


## D2 — implemented
- Product gallery thumbnails update the main image and accessible selected state.
- Product variants are populated from the JSON data.
- Quantity increment/decrement controls enforce positive whole numbers and available stock.
- Out-of-stock items cannot be added.
- Add-to-cart validates the selection, dispatches a structured pf:add-to-cart event and shows inline + toast feedback.
- The event is the planned integration point for D4 Mini Cart persistence.

Browser test: Project/Task5/PeakFit_Frontend/evidence/test_d2_product_details.py.
