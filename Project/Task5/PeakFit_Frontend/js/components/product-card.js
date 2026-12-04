import { getProduct, formatEGP } from "../data/product-repository.js";

class PFProductCard extends HTMLElement {
  connectedCallback() {
    if (this.dataset.initialized === "true") return;
    this.dataset.initialized = "true";
    this.loadProduct();
  }

  renderLoading() {
    this.setAttribute("aria-busy", "true");
    this.setAttribute("aria-label", "Loading product details");
    this.innerHTML =
      '<div class="pf-product-card pf-product-card--loading" aria-hidden="true">' +
        '<div class="pf-product-skeleton-image"><span></span></div>' +
        '<div class="pf-product-skeleton-info"><span></span><span></span><span></span></div>' +
      '</div>';
  }

  renderError(error) {
    this.removeAttribute("aria-label");
    this.innerHTML =
      '<div class="pf-product-card pf-product-card--state pf-product-card--error" data-card-error role="alert">' +
        '<strong>Product unavailable</strong>' +
        '<p data-card-error-message></p>' +
        '<button class="pf-btn pf-btn--secondary pf-btn--small" type="button" data-card-retry>Try again</button>' +
      '</div>';
    this.querySelector("[data-card-error-message]").textContent =
      error?.message || "This product could not be loaded.";
    this.querySelector("[data-card-retry]").addEventListener("click", () => this.loadProduct());
  }

  renderProduct(product) {
    this.removeAttribute("aria-label");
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
            '<img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.alt) + '" width="300" height="220" loading="lazy" decoding="async">' +
            '<span class="pf-product-tag">' + escapeHtml(product.tag) + '</span>' +
          '</div>' +
          '<div class="pf-product-info">' +
            '<div class="pf-rating" aria-label="Rated ' + Number(product.rating).toFixed(1) + ' out of 5">★★★★★ <span>(' + Number(product.reviews) + ' reviews)</span></div>' +
            '<h3 class="pf-product-name">' + escapeHtml(product.name) + '</h3>' +
            '<div class="pf-product-meta"><span class="pf-price">' + formatEGP(product.price) + '</span>' + stock + '</div>' +
          '</div>' +
        '</a>' +
      '</article>';

    const image = this.querySelector(".pf-product-image img");
    image?.addEventListener("error", () => {
      const fallback = document.createElement("span");
      fallback.className = "pf-product-image-fallback";
      fallback.textContent = "Image unavailable";
      image.replaceWith(fallback);
    }, { once: true });
  }

  async loadProduct() {
    this.renderLoading();
    try {
      const product = await getProduct(this.getAttribute("product-id"));
      if (!product) throw new Error("Product was not found in the catalogue.");
      this.renderProduct(product);
    } catch (error) {
      this.renderError(error);
    } finally {
      this.setAttribute("aria-busy", "false");
    }
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

customElements.define("pf-product-card", PFProductCard);
