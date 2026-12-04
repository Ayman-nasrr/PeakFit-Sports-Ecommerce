import { getProduct, formatEGP } from "../data/product-repository.js";

const params = new URLSearchParams(window.location.search);
const productId = params.get("id") || "dumbbells";
const setText = (selector, value) => {
  const element = document.querySelector(selector);
  if (element) element.textContent = value;
};

async function initializeProductDetails() {
  const product = await getProduct(productId);
  if (!product) {
    setText("[data-product-name]", "Product not found");
    setText("[data-product-description]", "The product may have been removed from the catalogue.");
    const button = document.querySelector("[data-add-to-cart-preview]");
    if (button) button.disabled = true;
    return;
  }

  setText("[data-product-name]", product.name);
  setText("[data-product-category]", product.category);
  setText("[data-product-price]", formatEGP(product.price));
  setText("[data-product-stock]", product.stock > 0 ? product.stock + " units available" : "Currently out of stock");
  setText("[data-product-description]", product.description);
  setText("[data-product-rating]", "★ " + product.rating + "  (" + product.reviews + " customer ratings)");
  setText("[data-product-sku]", "SKU: " + product.sku);

  const mainImage = document.querySelector("[data-gallery-main]");
  if (mainImage) {
    mainImage.src = product.image;
    mainImage.alt = product.alt;
  }

  document.querySelectorAll("[data-gallery-thumb]").forEach((thumb) => {
    thumb.src = product.image;
    thumb.alt = "Alternate view of " + product.name;
    thumb.addEventListener("click", () => {
      if (mainImage) mainImage.src = thumb.src;
      document.querySelectorAll(".pf-gallery-thumb").forEach((item) => {
        item.classList.toggle("is-active", item === thumb.closest(".pf-gallery-thumb"));
      });
    });
  });

  const variantSelect = document.querySelector("[data-product-variants]");
  if (variantSelect) {
    variantSelect.replaceChildren(...product.variants.map((variant) => {
      const option = document.createElement("option");
      option.value = variant;
      option.textContent = variant;
      return option;
    }));
  }

  const quantityInput = document.querySelector("#product-quantity");
  if (quantityInput) {
    quantityInput.max = String(product.stock);
    quantityInput.value = product.stock > 0 ? "1" : "0";
    quantityInput.disabled = product.stock <= 0;
  }

  const addButton = document.querySelector("[data-add-to-cart-preview]");
  if (addButton && product.stock <= 0) {
    addButton.disabled = true;
    addButton.textContent = "Currently unavailable";
  }
  addButton?.addEventListener("click", () => {
    window.dispatchEvent(new CustomEvent("pf:toast", {
      detail: { title: "Product selected", message: "Cart functionality will be implemented in the Cart & Orders stage." }
    }));
  });
}

initializeProductDetails().catch((error) => {
  console.error("Product details could not be loaded:", error);
  setText("[data-product-name]", "Product details unavailable");
  setText("[data-product-description]", "Please refresh the page and try again.");
});
