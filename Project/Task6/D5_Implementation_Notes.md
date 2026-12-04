# Section 6 — D5 UX States

## Official requirement
- Loading, empty-result and error states.
- Toast / alert messages for user actions.

## Implemented states
1. Catalogue page: loading panel, no-results panel, network-error panel and retry action.
2. Product cards: skeleton while data loads, retryable inline error panel when a product is unavailable, and image-unavailable fallback.
3. Product details: explicit loading panel, error panel with retry, then normal product details when data is available.
4. Toast feedback: info, success, warning and error variants; appropriate live-region roles; auto-dismiss; keyboard-accessible dismiss control.
5. Alert feedback: safe text rendering, with `role=status` for informational/success/warning messages and `role=alert` for errors.
6. Action feedback: catalogue retry, filter reset, product added, invalid quantity, form confirmation and cart operations use the shared toast event where appropriate. Inline field errors remain beside their fields.

## Reliability fix
The catalogue retry action is bound before the first request. An initial Fetch failure therefore still leaves a working Try Again control.

## Accessibility and safety
- Loading states use status semantics and `aria-busy`.
- Empty results use a clear status message.
- Error panels use alert semantics and actionable recovery controls.
- Toast errors use an assertive live region; non-error toasts use polite announcements.
- Toasts can be dismissed by keyboard or pointer.
- Alert and card error text is inserted using `textContent` rather than interpreted HTML.

## Files
- `js/pages/product-listing.js`
- `js/pages/product-details.js`
- `js/components/product-card.js`
- `js/components/toast.js`
- `js/components/alert.js`
- `css/section6.css`
- `css/components.css`
- `evidence/test_d5_ux_states.py`

## Browser test
The Playwright test checks listing loading → ready, empty search results, initial network failure → successful retry, product-details loading/error/retry, product-card skeleton/error state, alert role and safe text handling, typed toast and dismiss, mobile overflow and uncaught JavaScript errors.
