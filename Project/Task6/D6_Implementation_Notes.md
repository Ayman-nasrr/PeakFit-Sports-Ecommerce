# Section 6 — D6 Performance & Live Demo

Official requirement: Lighthouse before/after screenshots with at least three improvements, plus a hosted or local demo URL and PDF report.

## Demo

Local static demo: from Project/Task5/PeakFit_Frontend, run:

```bash
python -m http.server 5500
```

Open http://localhost:5500.

## Measurement scope

Lighthouse audits the same representative routes before and after:
- Home — mobile and desktop.
- Product Listing — mobile.
- Product Details — mobile.

The workflow stores raw Lighthouse JSON reports, matching viewport screenshots, a summary and a baseline PDF as a GitHub Actions artifact.

## Planned optimization hypotheses

These are targets to measure, not claimed results:
1. Remove the remote Google Fonts CSS import and use a system-first font stack.
2. Replace nested CSS imports with a single first-party stylesheet bundle.
3. Add asynchronous image decoding and explicit image fetch priorities.
4. Keep below-the-fold product/gallery imagery lazy-loaded.

Lighthouse requires Node.js 22 LTS or later. Reference: https://github.com/GoogleChrome/lighthouse
