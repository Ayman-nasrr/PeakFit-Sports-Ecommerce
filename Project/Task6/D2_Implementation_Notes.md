# Section 6 — D2 Product Details Interactions

## Official requirements
- Image gallery.
- Variant selection (size / colour or a product-specific option).
- Quantity selector.
- Add-to-cart button with feedback message.

## Implemented
- Every product in the JSON catalogue includes 3–4 distinct gallery images.
- Selecting a thumbnail updates the main image, active border, accessible \`aria-pressed\` state and image counter.
- Variant choices are populated from each product's \`variants\` array.
- Quantity increment/decrement controls and manual numeric entry support whole-number quantities and enforce available stock.
- Out-of-stock products disable quantity selection and Add to Cart.
- A valid Add to Cart action dispatches a structured \`pf:add-to-cart\` CustomEvent containing product ID, product name, unit price, quantity, selected variant, image and SKU.
- Inline confirmation and toast feedback are displayed.
- The event is the integration point for D4 Mini Cart and localStorage persistence; D2 itself does not persist cart data.

## Automated browser test
Playwright test: \`Project/Task5/PeakFit_Frontend/evidence/test_d2_product_details.py\`.

The test covers all eight product galleries, image switching and image asset loading, variant population, quantity stepper and stock boundaries, add-to-cart event payload and success feedback, invalid quantity rejection, out-of-stock behavior and uncaught JavaScript errors.

Latest successful GitHub Actions run:
https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/47412327190

## Scope boundary
D2 does not persist cart data or display a live header item count/subtotal. Those are D4 Mini Cart requirements. D4 will subscribe to the \`pf:add-to-cart\` event.
