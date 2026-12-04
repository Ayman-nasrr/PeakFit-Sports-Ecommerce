import { getProduct, formatEGP } from '../data/products.js';

class PFProductCard extends HTMLElement {
  connectedCallback() {
    const product = getProduct(this.getAttribute('product-id'));
    const stockMarkup = product.stock > 0
      ? '<span class="pf-stock">In stock</span>'
      : '<span class="pf-stock pf-stock--out">Sold out</span>';
    this.dataset.category = product.category;
    this.innerHTML = `
      <article class="pf-product-card">
        <a href="product-details.html?id=${encodeURIComponent(product.id)}" aria-label="View ${product.name} details">
          <div class="pf-product-image">
            <img src="${product.image}" alt="${product.alt}" width="300" height="220" loading="lazy">
            <span class="pf-product-tag">${product.tag}</span>
          </div>
          <div class="pf-product-info">
            <div class="pf-rating" aria-label="Rated ${product.rating} out of 5">★★★★★ <span>(${product.reviews} reviews)</span></div>
            <h3 class="pf-product-name">${product.name}</h3>
            <div class="pf-product-meta">
              <span class="pf-price">${formatEGP(product.price)}</span>
              ${stockMarkup}
            </div>
          </div>
        </a>
      </article>`;
  }
}
customElements.define('pf-product-card', PFProductCard);
