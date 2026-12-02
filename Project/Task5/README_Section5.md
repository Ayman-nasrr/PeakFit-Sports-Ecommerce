# PeakFit Sports — Section 5: Front-End I

## Deliverable status

| Deliverable | Current status | Notes |
|---|---|---|
| D1 — Source Code Repository | Repository created and Section 5 source published | README, `.gitignore`, `.gitattributes`, and contribution instructions are available. Genuine commits from all team members are still required. |
| D2 — Core Pages | Initial implementation prepared | Home, Product Listing, Product Details, About, Contact and FAQ are included. |
| D3 — Reusable Components | Implemented in source | Shared header/navigation, footer, product card, breadcrumbs, alerts and toast are reusable custom elements. |
| D4 — Responsive Design Evidence | Capture workflow prepared; screenshots/PDF pending | Automated Chromium capture and manual Chrome DevTools instructions cover six pages at desktop, tablet and mobile. |
| D5 — Style Guide Implementation | Implemented in source | Section 4 colors, font family, spacing, radii, buttons, inputs and alerts are centralized in `css/tokens.css` and shared component CSS. |

## Technology choice

HTML5 + CSS3 + Vanilla JavaScript (ES modules). This is an option explicitly allowed in the Section 5 student brief. The static storefront has no npm dependencies and can run with Python's built-in HTTP server or VS Code Live Server.

## D1 — Source Code Repository

The shared repository is:
https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce

The Section 5 front-end source is tracked under `Project/Task5/PeakFit_Frontend/`. The team must create genuine commits from each member's own GitHub account. Do not fabricate contributions or commit under another student's identity.

## D4 — Responsive Design Evidence

See `PeakFit_Frontend/evidence/README.md`. The capture script is designed to create 18 responsive screenshots (six pages × three viewport sizes), a PDF evidence pack, a JSON test summary and a Markdown report. The final evidence remains pending until the team runs the script or captures the pages manually through Chrome DevTools, reviews the results, and adds the screenshots/PDF.

## Scope boundary

This is the static responsive storefront foundation for Section 5. Advanced search/filtering, cart persistence, checkout, authentication, API/database access and payment processing remain in their later sections. Product names, prices, ratings, stock and images are static presentation data, not live database data.
