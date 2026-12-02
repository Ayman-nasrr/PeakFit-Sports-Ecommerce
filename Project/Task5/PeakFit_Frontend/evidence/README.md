# D4 — Responsive Design Evidence

The Section 5 brief requires browser screenshots for every core page at mobile, tablet and desktop sizes, submitted as a PDF.

## Required coverage

| Page | URL | Desktop | Tablet | Mobile |
|---|---|---:|---:|---:|
| Home | `/` | 1440×900 | 768×1024 | 390×844 |
| Product Listing | `/products.html` | 1440×900 | 768×1024 | 390×844 |
| Product Details | `/product-details.html?id=dumbbells` | 1440×900 | 768×1024 | 390×844 |
| About | `/about.html` | 1440×900 | 768×1024 | 390×844 |
| Contact | `/contact.html` | 1440×900 | 768×1024 | 390×844 |
| FAQ | `/faq.html` | 1440×900 | 768×1024 | 390×844 |

Total: **18 screenshots**.

## Automated capture

From this `evidence` folder:

```bash
python -m pip install -r requirements-evidence.txt
python -m playwright install chromium
python capture_responsive.py
```

The script starts a temporary local server, opens the pages at the required viewport sizes, saves full-page screenshots in `screenshots/`, creates `D4_Responsive_Design_Evidence.pdf`, and writes a JSON + Markdown report with horizontal-overflow, broken-image, HTTP and JavaScript-error checks.

On Windows, double-click `RUN_D4_CAPTURE.bat`.

The repository also contains a GitHub Actions workflow at `.github/workflows/d4-responsive-evidence.yml`. It captures the 18 screenshots and uploads the PDF, PNGs and reports as a downloadable Actions artifact.

## Latest successful capture

[GitHub Actions run — D4 Responsive Evidence](https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/46780069114)

The run generated 18 full-page Chromium screenshots and an 18-page PDF. The recorded results were:
- HTTP 200 for all 18 page/viewport runs.
- Zero horizontal-overflow cases.
- Zero broken image instances.
- Zero JavaScript page errors.

The screenshots were produced through Playwright controlling Chromium at the required viewport sizes. They are actual browser renders, not screenshots of the Chrome DevTools panel itself.

## Manual Chrome DevTools capture

1. Run the site from `PeakFit_Frontend`: `python -m http.server 5500`.
2. Open `http://localhost:5500/` in Chrome.
3. Press `F12` to open Developer Tools, then `Ctrl+Shift+M` to enable the Device Toolbar.
4. Select **Responsive** and enter the exact width and height from the table above.
5. Use DevTools' command menu (`Ctrl+Shift+P`) and search for **Capture full size screenshot**.
6. Save captures as `home-desktop.png`, `home-tablet.png`, `home-mobile.png`, and follow the same pattern for the other pages.
7. Repeat for all six pages and all three viewport sizes.
8. Combine all 18 screenshots into `D4_Responsive_Design_Evidence.pdf`.

Use this manual route only if an instructor explicitly requires evidence showing the Chrome DevTools Device Toolbar. Review every screenshot for clipped content and visual issues before final submission.
