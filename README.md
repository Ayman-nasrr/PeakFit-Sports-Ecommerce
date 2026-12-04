# PeakFit Sports — E-Commerce Course Project

PeakFit Sports is a single-store B2C sports and fitness e-commerce project targeting customers in Egypt.

## Project progress

| Section | Scope | Status |
|---|---|---|
| 1 | Business Analysis & ERD | Prepared |
| 2 | Relational Schema & Database | Prepared |
| 3 | Requirements Analysis & UML | Prepared |
| 4 | UI/UX Design & Interactive Prototype | Prepared |
| 5 | Front-End I: Pages, Components & Responsive Layout | Prepared; genuine commits from all team members remain required |
| 6 | Front-End II: Interactivity, Validation & Performance | In progress — D1 and D2 implemented and automated browser tests passed |
| 7–12 | Back-End, Admin, Cart/Orders, Payment/Security, Testing/Deployment, Final Delivery | Planned |

## Section 5 front-end

Source code: Project/Task5/PeakFit_Frontend/

Core pages: Home, Product Listing, Product Details, About, Contact and FAQ.

## Section 6

Official section title: Front-End II: Interactivity, Validation & Performance.

D1 implements JSON-backed product search, combinable filters, sorting and pagination without page reload. D2 implements product galleries, product variants, stock-aware quantity controls and Add-to-Cart feedback.

Latest successful Chromium test run:
https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/47412327190

D3 through D6 remain pending. D4 Mini Cart will subscribe to the D2 \`pf:add-to-cart\` event.

## Run locally

Open a terminal in Project/Task5/PeakFit_Frontend and run:

\`\`\`bash
python -m http.server 5500
\`\`\`

Then open http://localhost:5500.

## Team collaboration

Every student must work under their own GitHub account and use their own verified commit identity. See CONTRIBUTING.md. Do not fabricate contributions or commit under another member's identity.

## Scope note

The current product catalogue is mock JSON data. The frontend is prepared for a future API adapter; authentication, server-side authorization, database persistence, real order processing and payment belong to later sections.
