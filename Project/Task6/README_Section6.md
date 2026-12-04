# PeakFit Sports — Section 6: Front-End II

Official section title: Front-End II: Interactivity, Validation & Performance.

## Official deliverables

| ID | Deliverable | Expected result | Status |
|---|---|---|---|
| D1 | Search, Filter, Sort and Pagination | Search by name; category, price and rating filters; price and newest sorting; pagination; no full reload; JSON/API-ready data. | Completed; automated Chromium tests passed. |
| D2 | Product Details Interactions | Image gallery, variant selection, quantity selector, add-to-cart feedback. | Completed; automated Chromium tests passed. |
| D3 | Forms and Validation | Register, login and contact forms; field-level client validation; password strength hint. | Completed; automated Chromium tests passed. Manual keyboard walkthrough pending. |
| D4 | Mini Cart (UI State) | Header cart icon, item count and subtotal; localStorage cart state. | Completed; automated Chromium tests passed. |
| D5 | UX States | Loading, empty-result and error states; toast/alert messages for user actions. | Completed; automated Chromium tests passed. |
| D6 | Performance Report and Live Demo | Lighthouse before/after screenshots with at least 3 improvements; hosted or local demo URL; PDF report. | Completed; before/after report and local demo documented. |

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
- Contact form controls fit their grid columns at tablet widths.
- Test: `evidence/test_d5_ux_states.py`.

## D6 — Performance Report and Live Demo

### Measured Lighthouse results

Lighthouse 13.7.0 was run before and after on the same four URL/device profiles.

| Page / Device | Performance Before | Performance After | LCP Before | LCP After | CLS Before | CLS After | Transfer Before | Transfer After |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Home / Mobile | 99 | 100 | 1.7 s | 1.2 s | 0.005 | 0 | 117 KiB | 70 KiB |
| Home / Desktop | 100 | 100 | 0.5 s | 0.2 s | 0.001 | 0 | 117 KiB | 70 KiB |
| Product Listing / Mobile | 99 | 100 | 1.7 s | 0.9 s | 0 | 0.022 | 125 KiB | 78 KiB |
| Product Details / Mobile | 89 | 100 | 2.2 s | 1.2 s | 0.184 | 0.022 | 123 KiB | 77 KiB |

All four audited profiles reached Performance 100. Product Details mobile improved by 11 Lighthouse points; its LCP improved by about 45%, CLS decreased by about 88%, and transferred bytes decreased by about 37%. Home mobile LCP improved by about 29%, Product Listing mobile by about 47%, and desktop Home by about 60%. Total Blocking Time remained 0 ms in all four profiles. Accessibility scores were unchanged between the matched before/after audits.

### Implemented improvements
1. Removed the remote Google Fonts CSS import and adopted a system-first font stack.
2. Replaced the nested CSS `@import` chain with one first-party stylesheet bundle. The source modules remain separately editable; run `scripts/build_css_bundle.py` after CSS source edits.
3. Added asynchronous image decoding, high fetch priority and route-specific preload for the Product Details LCP image.
4. Replaced the short Product Details loading panel with a skeleton that reserves the page content area.
5. Reserved custom-element header height before JavaScript attaches, preventing a main-content layout shift.

### Evidence and demo
- [D6 Lighthouse comparison workflow](https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/47430849834)
- [D1–D5 browser and responsive verification](https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/47430849936)
- The D6 artifact contains Lighthouse JSON reports, Markdown summary, four matched before/after screenshot pairs and the final PDF report.
- Local demo: from `Project/Task5/PeakFit_Frontend`, run `python -m http.server 5500` and open `http://localhost:5500`.

## Final Section 6 status

D1–D6 implementations and automated browser/performance evidence are complete. A manual keyboard-only walkthrough remains before final course submission. Authentication is browser-side only; the D4 cart is a front-end preview and does not create orders or reserve real stock. Backend, checkout, database persistence and payments belong to later sections.
