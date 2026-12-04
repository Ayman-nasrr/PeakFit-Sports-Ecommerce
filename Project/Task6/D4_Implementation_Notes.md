# Section 6 — D4 Mini Cart (UI State)

## Official requirement
- Header cart icon with item count and subtotal.
- Cart state kept in local state or localStorage.

## Implemented
- Header cart trigger shows total quantities and subtotal.
- Mini-cart panel shows product image, name, selected variant, unit price, quantity controls and line total.
- Same product + same variant merges into a single line; different variants remain separate.
- Increase/decrease, remove and clear actions update totals immediately.
- Empty-cart state appears after the final line is removed.
- Cart state persists under `peakfit-mini-cart-v1` in localStorage across refresh and navigation.
- Storage events synchronize other tabs.
- Cart consumes D2's `pf:add-to-cart` CustomEvent.
- Available stock is included in the event and enforced when merging or changing cart quantities.
- Cart toggle, close, Escape handling and controls have accessible labels.
- Subtotal is the sum of unit price × quantity. Shipping/payment is not calculated in this preview.

## Files
- `js/cart/cart-store.js`: storage, item merge/update/remove/clear, count and subtotal.
- `js/cart/cart-ui.js`: D2 event integration and mini-cart rendering.
- `js/components/site-header.js`: Header cart and panel markup.
- `css/section6.css`: mini-cart appearance and responsive styles.
- `js/pages/product-details.js`: dispatches product data, variant, quantity and available stock.
- `evidence/test_d4_mini_cart.py`: Chromium tests.

## Automated verification — PASS
Latest successful workflow:
https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/47418285692

The browser tests passed:
- D2 Add to Cart event updates header count and subtotal.
- Mini-cart panel displays products, variants and line totals.
- Increase/decrease updates totals.
- Same product + same variant merges; different variants remain separate.
- Remove item recalculates the summary.
- localStorage survives refresh and page navigation.
- Clear cart resets the state and empty-cart view.
- Storage event synchronizes other tabs.
- No uncaught JavaScript page errors.

## Scope boundary
This is a front-end mini-cart preview. It does not reserve real inventory, create orders, calculate shipping, process payments or persist data server-side. Those belong to later sections.
