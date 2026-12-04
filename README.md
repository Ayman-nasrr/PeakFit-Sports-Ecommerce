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
| 6 | Front-End II: Interactivity, Validation & Performance | D1–D6 implemented; automated browser, responsive and Lighthouse checks passed |
| 7–12 | Back-End, Admin, Cart/Orders, Payment/Security, Testing/Deployment, Final Delivery | Planned |

## Section 5 front-end

Source code: Project/Task5/PeakFit_Frontend/

Core pages: Home, Product Listing, Product Details, About, Contact, FAQ, Register and Login.

## Section 6

Official section title: Front-End II: Interactivity, Validation & Performance.

- D1: JSON-backed product search, combined filters, sorting and pagination without page reload.
- D2: product galleries, variants, stock-aware quantity controls and Add-to-Cart feedback.
- D3: client-side Register, Login and Contact validation with field-level errors and a password-strength hint.
- D4: persistent mini-cart with header count/subtotal, quantity controls, remove/clear, localStorage persistence and cross-tab sync.
- D5: catalogue and product loading/empty/error states, retry paths, typed toast notifications and accessible alerts.
- D6: Lighthouse before/after evidence, five measured performance improvements, comparison PDF and documented local demo.

**Latest D1–D5 automated verification:**  
https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/47430849936

**Latest D6 Lighthouse comparison:**  
https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/47430849834

D6 results: all four Lighthouse Performance profiles reached 100; Product Details mobile LCP improved from 2.2s to 1.2s and CLS from 0.184 to 0.022. The local demo runs at http://localhost:5500.

Authentication is browser-side only; D4 is a front-end cart preview, not a real order or stock reservation.

## Run locally

Open a terminal in Project/Task5/PeakFit_Frontend and run:

```bash
python -m http.server 5500
```

Then open http://localhost:5500.

## Team collaboration

Every student must work under their own GitHub account and use their own verified commit identity. See CONTRIBUTING.md. Do not fabricate contributions or commit under another member's identity.

## Scope note

The current product catalogue is mock JSON data. The frontend is prepared for a future API adapter; authentication, server-side authorization, database persistence, real order processing and payment belong to later sections.
