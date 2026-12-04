# Section 6 — Implementation Notes

## D1 — Search, Filter, Sort and Pagination
- Catalogue records are stored in \`assets/data/products.json\`.
- \`js/data/product-repository.js\` loads catalogue data using Fetch and exposes API-ready functions.
- Header search is debounced and filters by product name without reloading the page.
- Category, minimum/maximum price and minimum rating filters combine.
- Sort choices include recommended, price low-to-high, price high-to-low and newest first.
- Pagination displays six products per page.
- Loading, empty and error states are included.
- Automated browser test: \`evidence/test_d1_catalogue.py\`.

## D2 — Product Details Interactions
- Each product has a JSON-driven image gallery with selectable thumbnails (3 or 4 images per product).
- Variants are populated from each product's variants array.
- Quantity controls support whole numbers and enforce stock availability.
- Out-of-stock products disable quantity selection and Add to Cart.
- A valid Add to Cart action emits a structured \`pf:add-to-cart\` event and displays inline + toast feedback.
- D4 Mini Cart will subscribe to the event and persist the cart. D2 does not persist cart data yet.
- Automated browser test: \`evidence/test_d2_product_details.py\`.

## Browser test notes
The GitHub Actions workflow runs D1 and D2 tests before rebuilding responsive D4 evidence. Tests cover search, combinable filters, sort, pagination, empty states, gallery switching on all products, variant selection, quantity boundaries, add-to-cart feedback/event payload, out-of-stock behavior and uncaught page errors.

The sample \`createdAt\` values in the mock JSON are demonstration data for newest-first sort, not production catalogue timestamps.
