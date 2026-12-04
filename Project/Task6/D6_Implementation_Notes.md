# Section 6 — D6 Performance & Live Demo

Official requirement: Lighthouse before/after screenshots with at least three improvements, a hosted or local demo URL, and a PDF report.

## Baseline collected

Lighthouse 13.7.0 baseline captured on 2026-12-04, before the optimizations:
- Home mobile: Performance 99, Accessibility 92, Best Practices 100, SEO 100.
- Home desktop: Performance 100, Accessibility 88, Best Practices 100, SEO 100.
- Product Listing mobile: Performance 99, Accessibility 96, Best Practices 100, SEO 100.
- Product Details mobile: Performance 89, Accessibility 93, Best Practices 100, SEO 100.
- Product Details mobile CLS: 0.184; LCP: 2.2 s; TBT: 0 ms.
- Lighthouse identified about 1.05 s potential render-blocking savings on Product Details, including the remote font stylesheet and the chained CSS imports.

Baseline artifact: GitHub Actions run 47427748878 (retained as a separate artifact).

## Implemented changes being measured

1. Removed the Google Fonts CSS import and switched to a system-first font stack to avoid a third-party font request.
2. Consolidated the seven modular CSS sources into a single first-party main.css bundle to remove the CSS @import request chain. The source modules remain separately editable; run scripts/build_css_bundle.py after CSS source edits.
3. Added asynchronous image decoding and high fetch priority for the primary product image; gallery thumbnails remain lazy-loaded.
4. Replaced the short Product Details loading panel with a skeleton layout that reserves the page's content area to reduce the footer layout shift while product data loads.

## Measurement scope

The comparison workflow audits the same four page/device profiles as the baseline: Home mobile and desktop, Product Listing mobile, and Product Details mobile. It uses Lighthouse 13.7.0 in CI for both runs and saves raw JSON, a Markdown summary, matching before/after screenshots and the final PDF report.

## Demo

Local static demo: from Project/Task5/PeakFit_Frontend, run:

```bash
python -m http.server 5500
```

Open http://localhost:5500.

The site can be hosted using GitHub Pages. The repository must have Pages enabled with Source set to GitHub Actions (Settings → Pages → Source → GitHub Actions) before deployment.

## Local CSS build

After changing modular styles:
```bash
python Project/Task5/PeakFit_Frontend/scripts/build_css_bundle.py
```
