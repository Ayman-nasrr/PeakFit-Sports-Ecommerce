import { getProduct, formatEGP } from "../data/product-repository.js";

const productId = new URLSearchParams(window.location.search).get("id") || "bands";
const el = (selector) => document.querySelector(selector);
const ui = {
  name: el("[data-product-name]"), category: el("[data-product-category]"),
  price: el("[data-product-price]"), stock: el("[data-product-stock]"),
  description: el("[data-product-description]"), rating: el("[data-product-rating]"),
  sku: el("[data-product-sku]"), mainImage: el("[data-gallery-main]"),
  thumbs: el("[data-gallery-thumbs]"), caption: el("[data-gallery-caption]"),
  variants: el("[data-product-variants]"), quantity: el("[data-product-quantity]"),
  decrease: el("[data-quantity-decrease]"), increase: el("[data-quantity-increase]"),
  hint: el("[data-quantity-hint]"), quantityError: el("[data-quantity-error]"),
  addButton: el("[data-add-to-cart]"), feedback: el("[data-add-feedback]"),
  loading: el("[data-product-loading]"), errorPanel: el("[data-product-error]"),
  errorMessage: el("[data-product-error-message]"), retry: el("[data-product-retry]"),
  layout: el(".pf-product-layout"), reviews: el(".pf-reviews")
};
let product;

function toast(title, message, type = "info") {
  window.dispatchEvent(new CustomEvent("pf:toast", { detail: { title, message, type } }));
}
function setProductState(name, message = "") {
  ui.loading.hidden = name !== "loading";
  ui.errorPanel.hidden = name !== "error";
  ui.layout.hidden = name !== "ready";
  ui.reviews.hidden = name !== "ready";
  if (name === "error") ui.errorMessage.textContent = message || "Please check your connection and try again.";
}
function showGalleryImage(index, gallery) {
  const image = gallery[index];
  if (!image) return;
  ui.mainImage.fetchPriority = "high";
  ui.mainImage.decoding = "async";
  ui.mainImage.loading = "eager";
  ui.mainImage.src = image.src;
  ui.mainImage.alt = image.alt || product.alt;
  ui.thumbs.querySelectorAll("button").forEach((button) => {
    const active = Number(button.dataset.galleryIndex) === index;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  ui.caption.textContent = "Image " + (index + 1) + " of " + gallery.length;
}
function renderGallery(item) {
  const gallery = Array.isArray(item.gallery) && item.gallery.length
    ? item.gallery : [{ src: item.image, alt: item.alt }];
  ui.thumbs.replaceChildren();
  gallery.forEach((image, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pf-gallery-thumb" + (index === 0 ? " is-active" : "");
    button.dataset.galleryIndex = String(index);
    button.setAttribute("aria-label", "Show product image " + (index + 1));
    button.setAttribute("aria-pressed", String(index === 0));
    const img = document.createElement("img");
    img.src = image.src; img.alt = ""; img.loading = "lazy"; img.decoding = "async"; img.width = 80; img.height = 64;
    button.append(img);
    button.addEventListener("click", () => showGalleryImage(index, gallery));
    ui.thumbs.append(button);
  });
  showGalleryImage(0, gallery);
}
function clearError() {
  ui.quantityError.hidden = true;
  ui.quantityError.textContent = "";
  ui.quantity.classList.remove("is-invalid");
  ui.quantity.removeAttribute("aria-invalid");
}
function quantityError(message) {
  ui.quantityError.textContent = message;
  ui.quantityError.hidden = false;
  ui.quantity.classList.add("is-invalid");
  ui.quantity.setAttribute("aria-invalid", "true");
  ui.quantity.focus();
  toast("Check quantity", message, "error");
}
function validateQuantity() {
  const raw = ui.quantity.value.trim();
  const value = Number(raw);
  if (!raw || !Number.isInteger(value) || value < 1) {
    quantityError("Enter a whole-number quantity of at least 1.");
    return null;
  }
  if (value > product.stock) {
    quantityError("Only " + product.stock + " units are available.");
    return null;
  }
  clearError();
  return value;
}
function updateQuantityButtons() {
  const value = Number(ui.quantity.value);
  ui.decrease.disabled = !Number.isInteger(value) || value <= 1;
  ui.increase.disabled = !Number.isInteger(value) || value >= product.stock;
}
function initializeQuantity() {
  ui.quantity.min = "1";
  ui.quantity.max = String(product.stock);
  ui.quantity.step = "1";
  ui.quantity.value = product.stock > 0 ? "1" : "0";
  ui.quantity.disabled = product.stock <= 0;
  ui.decrease.disabled = product.stock <= 0;
  ui.increase.disabled = product.stock <= 0;
  ui.addButton.disabled = product.stock <= 0;
  ui.hint.textContent = product.stock > 0
    ? "Maximum " + product.stock + " units per item." : "This product is out of stock.";

  ui.quantity.addEventListener("input", () => { clearError(); updateQuantityButtons(); });
  ui.quantity.addEventListener("change", updateQuantityButtons);
  ui.decrease.addEventListener("click", () => {
    const value = Number(ui.quantity.value);
    if (Number.isInteger(value) && value > 1) {
      ui.quantity.value = String(value - 1); clearError(); updateQuantityButtons();
    }
  });
  ui.increase.addEventListener("click", () => {
    const value = Number(ui.quantity.value);
    if (Number.isInteger(value) && value < product.stock) {
      ui.quantity.value = String(value + 1); clearError(); updateQuantityButtons();
    }
  });
}
function addToCartPreview() {
  const quantity = validateQuantity();
  if (quantity === null) return;
  const variant = ui.variants.value || "";
  const item = {
    productId: product.id, productName: product.name,
    unitPrice: Number(product.price), quantity, variant,
    image: product.image, sku: product.sku, availableStock: Number(product.stock)
  };

  window.dispatchEvent(new CustomEvent("pf:add-to-cart", { detail: item }));
  const message = quantity + " × " + product.name +
    (variant ? " (" + variant + ")" : "") + " added to your cart.";
  ui.feedback.textContent = message;
  ui.feedback.hidden = false;
  toast("Added to cart", message, "success");
}
async function loadProductDetails({ announceSuccess = false } = {}) {
  setProductState("loading");
  ui.addButton.disabled = true;
  try {
    product = await getProduct(productId);
    if (!product) throw new Error("This product could not be found in the catalogue.");
    ui.name.textContent = product.name;
    ui.category.textContent = product.category;
    ui.price.textContent = formatEGP(product.price);
    ui.stock.textContent = product.stock > 0 ? product.stock + " units available" : "Currently out of stock";
    ui.description.textContent = product.description;
    ui.rating.textContent = "★ " + product.rating + " (" + product.reviews + " customer ratings)";
    ui.sku.textContent = "SKU: " + product.sku;
    renderGallery(product);

    ui.variants.replaceChildren(...(product.variants || []).map((variant) => {
      const option = document.createElement("option");
      option.value = variant; option.textContent = variant;
      return option;
    }));
    ui.variants.disabled = !product.variants?.length;

    initializeQuantity();
    setProductState("ready");
    if (announceSuccess) toast("Product loaded", "Product details are ready.", "success");
  } catch (error) {
    console.error("Product details could not be loaded:", error);
    setProductState("error", "We could not load this product. Check your connection and try again.");
    toast("Product unavailable", "We could not load this product. Please try again.", "error");
  }
}

ui.retry.addEventListener("click", () => loadProductDetails({ announceSuccess: true }));
ui.addButton.addEventListener("click", addToCartPreview);
loadProductDetails();
