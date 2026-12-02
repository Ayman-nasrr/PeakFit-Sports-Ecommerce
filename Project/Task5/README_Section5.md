# PeakFit Sports — Section 5: Front-End I

## Deliverable status

| Deliverable | Current status | Notes |
|---|---|---|
| D1 — Source Code Repository | Repository created and Section 5 source published | README, `.gitignore`, `.gitattributes`, and contribution instructions are available. Genuine commits from all team members are still required. |
| D2 — Core Pages | Initial implementation prepared | Home, Product Listing, Product Details, About, Contact and FAQ are included. |
| D3 — Reusable Components | Implemented in source | Shared header/navigation, footer, product card, breadcrumbs, alerts and toast are reusable custom elements. |
| D4 — Responsive Design Evidence | Automated capture completed | 18 Chromium screenshots and an 18-page PDF were generated. The report recorded zero horizontal overflow, zero broken images, zero JavaScript page errors and HTTP 200 for all runs. |
| D5 — Style Guide Implementation | Implemented in source | Section 4 colors, font family, spacing, radii, buttons, inputs and alerts are centralized in `css/tokens.css` and shared component CSS. |

## Technology choice

HTML5 + CSS3 + Vanilla JavaScript (ES modules). This is an option explicitly allowed in the Section 5 student brief. The static storefront has no npm dependencies and can run with Python's built-in HTTP server or VS Code Live Server.

## D1 — Source Code Repository

The shared repository is:
https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce

The Section 5 front-end source is tracked under `Project/Task5/PeakFit_Frontend/`. The team must create genuine commits from each member's own GitHub account. Do not fabricate contributions or commit under another student's identity.

## D4 — Responsive Design Evidence

The automated capture used Chromium at these viewport sizes:
- Desktop: 1440 × 900
- Tablet: 768 × 1024
- Mobile: 390 × 844

The six pages captured were Home, Product Listing, Product Details, About, Contact and FAQ. This produced 18 full-page PNG screenshots and an 18-page PDF. The run used Playwright to control Chromium; it produced browser screenshots but not images of the DevTools panel itself.

[Open the successful GitHub Actions run and download the D4 artifact](https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/46780069114)

The artifact includes the PDF, all PNG captures, the Markdown test report and the raw JSON results. Review the screenshots and report before final instructor submission. Manual Chrome DevTools capture instructions remain available in `PeakFit_Frontend/evidence/README.md` if the instructor explicitly requires the DevTools toolbar to appear in the evidence.

## Scope boundary

This is the static responsive storefront foundation for Section 5. Advanced search/filtering, cart persistence, checkout, authentication, API/database access and payment processing remain in their later sections. Product names, prices, ratings, stock and images are static presentation data, not live database data.
