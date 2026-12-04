# PeakFit Sports Front-End

## Run locally
From this folder, run \`python -m http.server 5500\` and open \`http://localhost:5500\`.

## Pages
Home, Shop, Product Details, About, Contact and FAQ.

## Catalogue data
Product records and gallery images are stored in \`assets/data/products.json\`. The Fetch-based adapter is \`js/data/product-repository.js\`; it can be replaced by a real API adapter in later backend sections.

## Section 6 interactions
- D1: debounced product-name search, combinable category / price / rating filters, sorting and pagination without page reload.
- D2: data-driven image galleries, variant selection, quantity controls with stock validation, and Add to Cart feedback with a structured \`pf:add-to-cart\` event.
- D4 Mini Cart will later subscribe to that event and persist its state in localStorage.
