import { getProduct, formatEGP } from "../data/product-repository.js";

class PFProductCard extends HTMLElement {
  async connectedCallback() {
    if (this.dataset.initialized === "true") return;
    this.dataset.initialized = "true";
    this.setAttribute("aria-busy", "true");

    try {
      const product = await getProduct(this.getAttribute("product-id"));
      if (!product) throw new Error("Product was not found.");
      this.dataset.category = product.category;
      this.dataset.price = String(product.price);
      this.dataset.rating = String(product.rating);
      this.dataset.createdAt = product.createdAt || "";

      const stock = product.stock > 0
        ? '<span class="pf-stock">In stock</span>'
        : '<span class="pf-stock pf-stock--out">Sold out</span>';

      this.innerHTML =
        '<article class="pf-product-card">' +
          '<a href="product-details.html?id=' + encodeURIComponent(product.id) + '" aria-label="View ' + escapeHtml(product.name) + ' details">' +
            '<div class="pf-product-image">' +
              '<img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.alt) + '" width="300" height="220" loading="lazy">' +
              '<span class="pf-product-tag">' + escapeHtml(product.tag) + '</span>' +
            '</div>' +
            '<div class="pf-product-info">' +
              '<div class="pf-rating" aria-label="Rated ' + Number(product.rating).toFixed(1) + ' out of 5">★★★★★ <span>(' + Number(product.reviews) + ' reviews)</span></div>' +
              '<h3 class="pf-product-name">' + escapeHtml(product.name) + '</h3>' +
              '<div class="pf-product-meta"><span class="pf-price">' + formatEGP(product.price) + '</span>' + stock + '</div>' +
            '</div>' +
          '</a>' +
        '</article>';
    } catch (error) {
      this.innerHTML = '<div class="pf-alert pf-alert--error" role="alert"><strong>Product unavailable</strong><span>' + escapeHtml(error.message) + '</span></div>';
    } finally {
      this.removeAttribute("aria-busy");
    }
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

customElements.define("pf-product-card", PFProductCard);
