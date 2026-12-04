# PeakFit Sports — E-Commerce Course Project

PeakFit Sports is a single-store B2C sports and fitness e-commerce project targeting customers in Egypt.

## Project progress

| Section | Scope | Status |
|---|---|---|
| 1 | Business Analysis & ERD | Prepared |
| 2 | Relational Schema & Database | Prepared |
| 3 | Requirements Analysis & UML | Prepared |
| 4 | UI/UX Design & Interactive Prototype | Prepared |
| 5 | Front-End I: Pages, Components & Responsive Layout | Prepared; team commits from all members remain required |
| 6 | Front-End II: Interactivity, Validation & Performance | In progress — D1 implemented and automated browser tests passed |
| 7–12 | Back-End, Admin, Cart/Orders, Payment/Security, Testing/Deployment, Final Delivery | Planned |

## Section 5 front-end

Source code: Project/Task5/PeakFit_Frontend/

Core pages:
- Home — index.html
- Product listing — products.html
- Product details — product-details.html
- About — about.html
- Contact — contact.html
- FAQ — faq.html

## Section 6

Official brief: Front-End II — Interactivity, Validation & Performance.

Section 6 deliverables and status are documented in Project/Task6/README_Section6.md.

D1 — Search, Filter, Sort and Pagination is implemented using JSON catalogue data and a Fetch-based repository adapter. Its Chromium browser tests passed in GitHub Actions:
https://github.com/Ayman-nasrr/PeakFit-Sports-Ecommerce/actions/runs/47407154912

D2 through D6 remain in progress/planned and must not be treated as complete until implemented and tested.

## Run locally

Open a terminal in Project/Task5/PeakFit_Frontend and run:

python -m http.server 5500

Then open http://localhost:5500.

## Team collaboration

Every student must work under their own GitHub account and use their own verified commit identity. See CONTRIBUTING.md. Do not fabricate contributions or commit under another member's identity.

## Scope note

The current product catalogue is mock JSON data. The frontend is prepared for a future API adapter; authentication, server-side authorization, database persistence, real order processing and payment belong to later sections.
