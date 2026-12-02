# PeakFit Sports — Front-End I

Responsive static storefront for the PeakFit Sports e-commerce course project.

## Current scope (Section 5)

- Home page with hero banner, categories and featured products.
- Product listing with category heading, product-card grid and pagination layout.
- Product details with gallery, price, stock, options and reviews area.
- Static About, Contact and FAQ pages.
- Shared Web Components: header/navigation, footer, breadcrumbs, product cards, alerts and toast.
- Centralized D4 design tokens and responsive CSS.

This stage is the front-end foundation only. Authentication, cart persistence, advanced search/filtering, checkout, payment and backend integration are reserved for later sections.

## Requirements

- Modern browser (Chrome, Edge or Firefox).
- Python 3 (for the simple local server) or VS Code Live Server.
- No npm packages are required for this vanilla HTML/CSS/JavaScript version.

## Run locally

Open a terminal inside `PeakFit_Frontend` and run:

```bash
python -m http.server 5500
```

Then open:
- http://localhost:5500/
- http://localhost:5500/products.html
- http://localhost:5500/product-details.html?id=dumbbells
- http://localhost:5500/about.html
- http://localhost:5500/contact.html
- http://localhost:5500/faq.html

## Project structure

```text
PeakFit_Frontend/
├── assets/images/           # Brand and product SVG artwork
├── css/
│   ├── tokens.css           # Section 4 design tokens
│   ├── base.css             # Reset, typography and global elements
│   ├── layout.css           # Header, navigation and footer
│   ├── components.css       # Cards, buttons, forms, alerts and toast
│   ├── pages.css            # Page-specific layout
│   ├── responsive.css       # Mobile / tablet / desktop breakpoints
│   └── main.css              # CSS entry point
├── js/
│   ├── components/          # Reusable custom elements
│   ├── data/                # Static catalogue data
│   ├── pages/                # Page-specific presentation logic
│   └── main.js               # Front-end bootstrap
├── evidence/                 # D4 responsive capture guide and script
├── index.html
├── products.html
├── product-details.html
├── about.html
├── contact.html
└── faq.html
```

## Design system

The interface follows the approved Section 4 style guide. Main tokens are defined in `css/tokens.css`:
- Navy: `#14283D`
- Blue: `#2F6BDE`
- Lime: `#B9E36A`
- Slate: `#556273`
- Canvas: `#F5F7FA`
- Surface: `#FFFFFF`

## Scope notes

Product names, images, ratings, prices and stock quantities are static presentation data. The cart and purchase buttons are preview-only in Section 5. Do not implement full cart/checkout or account authentication in this section.
