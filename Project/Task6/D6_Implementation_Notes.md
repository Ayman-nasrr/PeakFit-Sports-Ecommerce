# Section 6 — D6 Performance & Live Demo

**Status: Completed.** Official requirement: Lighthouse before/after screenshots with at least three improvements, a hosted or local demo URL, and a PDF report.

## Measurement method

- Lighthouse version: 13.7.0.
- Baseline captured before optimization on 2026-12-04.
- After audit captured on 2026-12-04 using the same version and the same URL/device profiles.
- Targets:
  - Home — mobile (390 × 844)
  - Home — desktop (1440 × 1000)
  - Product Listing — mobile (390 × 844)
  - Product Details — mobile (390 × 844)
- The workflow stores raw Lighthouse JSON for each target, a Markdown report, matching before/after screenshots and a PDF comparison report.

## Before / after results

| Page / Device | Performance Before | Performance After | LCP Before | LCP After | CLS Before | CLS After | Transfer Before | Transfer After |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Home / Mobile | 99 | 100 | 1.7 s | 0.9 s | 0.005 | 0 | 117 KiB | 70 KiB |
| Home / Desktop | 100 | 100 | 0.5 s | 0.2 s | 0.001 | 0 | 117 KiB | 70 KiB |
| Product Listing / Mobile | 99 | 100 | 1.7 s | 0.9 s | 0 | 0 | 125 KiB | 78 KiB |
| Product Details / Mobile | 89 | 100 | 2.2 s | 1.2 s | 0.184 | 0.022 | 123 KiB | 77 KiB |

All four profiles reached Performance 100. Product Details mobile gained 11 Performance points; LCP improved by about 45%, CLS fell by about 88%, and transferred bytes fell by about 37%. Home mobile and Product Listing mobile LCP improved by about 47%; Home desktop LCP improved by about 60%. TBT remained 0 ms in all four matched audits. Accessibility scores were unchanged.

## Implemented performance improvements

1. **Font delivery:** Removed the external Google Fonts CSS import and changed to a system-first font stack, eliminating the third-party font stylesheet request.
2. **CSS request chain:** Consolidated the seven modular CSS sources into one first-party `css/main.css` bundle. Individual source files remain editable; rebuild the bundle after changing them.
3. **LCP image discovery:** Added a route-specific preload in the Product Details document head, `fetchpriority=high`, and asynchronous image decoding. The after audit confirms the image is discoverable in the initial document and marked high priority.
4. **Product loading layout:** Replaced the short Product Details loading panel with a skeleton structure that reserves the product gallery, details and reviews area while JSON loads.
5. **Header layout stability:** Reserved the custom header element's desktop/mobile height before its JavaScript component attaches, eliminating the header-induced main-content layout shift observed in the first after run.

## Evidence files

Successful D6 Lighthouse comparison:
https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/47429073118

The `PeakFit-D6-Performance-Comparison` workflow artifact contains:
- Four raw Lighthouse JSON reports for the after run.
- Lighthouse Markdown summary with before/after metrics.
- Four before/after full-page screenshot pairs.
- `D6_Performance_Report.pdf`.

Baseline audit remains separately preserved as `PeakFit-D6-Lighthouse-Baseline` from workflow run 47427748878.

## Demo

The storefront is a static front-end and can be run locally. From `Project/Task5/PeakFit_Frontend`:

```bash
python -m http.server 5500
```

Open `http://localhost:5500`.

This local demo URL satisfies the D6 hosted-or-local demo option. It is not a public hosted deployment.

## Rebuild the stylesheet

After editing any modular CSS source file:

```bash
python Project/Task5/PeakFit_Frontend/scripts/build_css_bundle.py
```

## Remaining sign-off

D1–D6 automated browser, responsive and performance checks have passed. A separate manual keyboard-only walkthrough remains before final course submission. The current project remains front-end only: authentication is not backed by a server and the cart is a UI preview, not a real order or stock reservation.
