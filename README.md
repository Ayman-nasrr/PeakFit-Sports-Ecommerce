# PeakFit Sports — E-Commerce Course Project

A single-store B2C sports and fitness e-commerce storefront targeting customers in Egypt.

## Project roadmap

This repository collects the team's work across the 12 course sections. The current implementation includes the Section 5 static front-end foundation.

| Section | Scope | Status |
|---|---|---|
| 1 | Business Analysis & ERD | Prepared |
| 2 | Relational Schema & Database | Prepared |
| 3 | Requirements Analysis & UML | Prepared |
| 4 | UI/UX Design & Interactive Prototype | Prepared |
| 5 | Front-End I: Pages, Components & Responsive Layout | In progress |
| 6–12 | Remaining implementation, security, testing and delivery | Planned |

## Current front-end

The Section 5 storefront is in `Project/Task5/PeakFit_Frontend/`.

### Core pages
- Home — `index.html`
- Product listing — `products.html`
- Product details — `product-details.html`
- About — `about.html`
- Contact — `contact.html`
- FAQ — `faq.html`

### Run locally

No build step is required. From the front-end folder, run:

```bash
python -m http.server 5500
```

Then open [http://localhost:5500](http://localhost:5500).

You can also use the VS Code Live Server extension.

## Technology

- HTML5
- CSS3 (custom properties / design tokens)
- Vanilla JavaScript
- SVG assets
- Git and GitHub

## Project structure

```text
Project/
├── Task1/                 # Business idea, scope, team and ERD deliverables
├── Task2/                 # Relational schema, SQL scripts and database deliverables
├── Task3/                 # SRS-lite, use-case descriptions and UML assets
├── Task4/                 # Personas, sitemap, wireframes, style guide and D5 prototype
└── Task5/
    └── PeakFit_Frontend/  # Section 5 storefront source code
```

## Scope notes

Section 5 focuses on page structure, reusable interface components, responsive layout and implementation of the approved Section 4 style guide. Full cart, checkout and order processing are scheduled for later project sections.

## Team collaboration

Every team member should clone this repository, work on an assigned task or branch, and push commits using their own GitHub account. Do not share credentials or create commits on behalf of another member.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the collaboration workflow.

## Current status

This is an evolving course project. The responsive evidence PDF and full cross-device browser verification are not yet marked complete; they will be added after the team captures and reviews the required screenshots.
