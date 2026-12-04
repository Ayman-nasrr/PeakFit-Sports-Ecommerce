import { getProduct, formatEGP } from "../data/product-repository.js";

class PFProductCard extends HTMLElement {
  async connectedCallback() {
    if (this.dataset.initialized === "true") return;
    this.dataset.initialized = "true";
    this.setAttribute("aria-busy", "true");
    this.innerHTML = '<article class="pf-product-card pf-product-card--loading"><div class="pf-product-image"></div><div class="pf-product-info"><span class="pf-skeleton-line"></span><span class="pf-skeleton-line"></span></div></article>';

    try {
      const product = await getProduct(this.getAttribute("product-id"));
      if (!product) throw new Error("This product could not be found.");
      this.renderProduct(product);
    } catch (error) {
      this.innerHTML = '<div class="pf-alert pf-alert--error" role="alert"><strong>Product unavailable</strong><span>' +
        this.escape(error.message) + '</span></div>';
      this.dispatchEvent(new CustomEvent("pf:product-card-error", { bubbles: true, detail: { error } }));
    } finally {
      this.removeAttribute("aria-busy");
    }
  }

  renderProduct(product) {
    const stockMarkup = product.stock > 0
      ? '<span class="pf-stock">In stock</span>'
      : '<span class="pf-stock pf-stock--out">Sold out</span>';

    this.dataset.category = product.category;
    this.dataset.price = String(product.price);
    this.dataset.rating = String(product.rating);
    this.dataset.createdAt = product.createdAt || "";

    this.innerHTML =
      '<article class="pf-product-card">' +
        '<a href="product-details.html?id=' + encodeURIComponent(product.id) + '" aria-label="View ' + this.escape(product.name) + ' details">' +
          '<div class="pf-product-image">' +
            '<img src="' + this.escape(product.image) + '" alt="' + this.escape(product.alt) + '" width="300" height="220" loading="lazy">' +
            '<span class="pf-product-tag">' + this.escape(product.tag) + '</span>' +
          '</div>' +
          '<div class="pf-product-info">' +
            '<div class="pf-rating" aria-label="Rated ' + Number(product.rating).toFixed(1) + ' out of 5">★★★★★ <span>(' + Number(product.reviews) + ' reviews)</span></div>' +
            '<h3 class="pf-product-name">' + this.escape(product.name) + '</h3>' +
            '<div class="pf-product-meta">' +
              '<span class="pf-price">' + formatEGP(product.price) + '</span>' +
              stockMarkup +
            '</div>' +
          '</div>' +
        '</a>' +
      '</article>';
  }

  escape(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }
}

customElements.define("pf-product-card", PFProductCard);
