import { loadProducts } from "../data/product-repository.js";

const PAGE_SIZE = 6;
const ui = {
  grid: document.querySelector("[data-product-grid]"),
  count: document.querySelector("[data-result-count]"),
  pageInfo: document.querySelector("[data-page-info]"),
  pagination: document.querySelector("[data-pagination]"),
  previous: document.querySelector("[data-page-previous]"),
  next: document.querySelector("[data-page-next]"),
  loading: document.querySelector("[data-loading-state]"),
  empty: document.querySelector("[data-empty-state]"),
  error: document.querySelector("[data-error-state]"),
  retry: document.querySelector("[data-retry]"),
  clearButtons: document.querySelectorAll("[data-clear-filters]"),
  minPrice: document.querySelector("#min-price"),
  maxPrice: document.querySelector("#max-price"),
  rating: document.querySelector("#min-rating"),
  sort: document.querySelector("#sort-products")
};

const state = {
  products: null,
  query: new URLSearchParams(location.search).get("q") || "",
  categories: [],
  minPrice: "",
  maxPrice: "",
  minRating: 0,
  sort: "recommended",
  page: 1
};
let searchTimer;
let controlsBound = false;

const categoryMap = {
  gym: "Gym & Strength",
  football: "Football & Team Sports",
  running: "Running & Activewear"
};

function toast(title, message, type = "info") {
  window.dispatchEvent(new CustomEvent("pf:toast", {
    detail: { title, message, type }
  }));
}

function updateSearchInputs(value) {
  document.querySelectorAll("pf-site-header [data-header-search]").forEach((input) => {
    input.value = value;
  });
}

function showState(name) {
  ui.loading.hidden = name !== "loading";
  ui.empty.hidden = name !== "empty";
  ui.error.hidden = name !== "error";
  ui.grid.hidden = name !== "ready";
  ui.pagination.hidden = name !== "ready";
  ui.grid.setAttribute("aria-busy", String(name === "loading"));
}

function applyUrlFilters() {
  const params = new URLSearchParams(location.search);
  const selectedCategory = categoryMap[params.get("category")];

  document.querySelectorAll("[data-filter-category]").forEach((input) => {
    input.checked = Boolean(selectedCategory && input.value === selectedCategory);
  });

  state.minPrice = params.get("minPrice") || "";
  state.maxPrice = params.get("maxPrice") || "";
  state.minRating = Number(params.get("rating") || 0);
  ui.minPrice.value = state.minPrice;
  ui.maxPrice.value = state.maxPrice;
  ui.rating.value = String(state.minRating);
  updateSearchInputs(state.query);
  readFilters();
}

function readFilters() {
  state.categories = [...document.querySelectorAll("[data-filter-category]:checked")].map((input) => input.value);
  state.minPrice = ui.minPrice.value.trim();
  state.maxPrice = ui.maxPrice.value.trim();
  state.minRating = Number(ui.rating.value || 0);
  state.sort = ui.sort.value;
}

function filteredProducts() {
  if (!Array.isArray(state.products)) return [];

  const query = state.query.trim().toLocaleLowerCase();
  const result = state.products.filter((product) => {
    const nameMatch = !query || product.name.toLocaleLowerCase().includes(query);
    const categoryMatch = state.categories.length === 0 || state.categories.includes(product.category);
    const minMatch = state.minPrice === "" || product.price >= Number(state.minPrice);
    const maxMatch = state.maxPrice === "" || product.price <= Number(state.maxPrice);
    const ratingMatch = product.rating >= state.minRating;
    return nameMatch && categoryMatch && minMatch && maxMatch && ratingMatch;
  });

  if (state.sort === "price-low") result.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
  if (state.sort === "price-high") result.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
  if (state.sort === "newest") result.sort((a, b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0));
  return result;
}

function render() {
  if (!Array.isArray(state.products)) return;

  const products = filteredProducts();
  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  state.page = Math.min(Math.max(state.page, 1), totalPages);
  const start = (state.page - 1) * PAGE_SIZE;
  const visible = products.slice(start, start + PAGE_SIZE);

  ui.count.textContent = products.length + (products.length === 1 ? " product found" : " products found");
  ui.grid.replaceChildren();

  if (!products.length) {
    showState("empty");
    return;
  }

  visible.forEach((product) => {
    const card = document.createElement("pf-product-card");
    card.setAttribute("product-id", product.id);
    ui.grid.append(card);
  });

  showState("ready");
  ui.pageInfo.textContent = "Page " + state.page + " of " + totalPages;
  ui.previous.disabled = state.page === 1;
  ui.next.disabled = state.page === totalPages;
  ui.pagination.hidden = totalPages <= 1;
}

function debounceRender() {
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(() => {
    state.page = 1;
    render();
  }, 250);
}

function clearAll() {
  document.querySelectorAll("[data-filter-category]").forEach((input) => { input.checked = false; });
  ui.minPrice.value = "";
  ui.maxPrice.value = "";
  ui.rating.value = "0";
  ui.sort.value = "recommended";
  state.query = "";
  state.page = 1;
  updateSearchInputs("");
  readFilters();
  render();
  if (Array.isArray(state.products)) {
    toast("Filters cleared", "Showing all available products.", "info");
  }
}

async function loadCatalogue({ refresh = false, announceSuccess = false } = {}) {
  showState("loading");
  ui.count.textContent = "Loading products...";

  try {
    state.products = await loadProducts({ refresh });
    applyUrlFilters();
    render();
    if (announceSuccess) {
      toast("Catalogue updated", "Products have loaded successfully.", "success");
    }
  } catch (error) {
    console.error("Catalogue load failed:", error);
    state.products = null;
    showState("error");
    ui.count.textContent = "Products could not be loaded";
    toast("Catalogue unavailable", "Please check your connection and try again.", "error");
  }
}

function bindControls() {
  if (controlsBound) return;
  controlsBound = true;

  document.querySelectorAll("[data-filter-category]").forEach((input) => {
    input.addEventListener("change", () => { readFilters(); state.page = 1; render(); });
  });
  [ui.minPrice, ui.maxPrice].forEach((input) => {
    input.addEventListener("input", () => { readFilters(); debounceRender(); });
  });
  ui.rating.addEventListener("change", () => { readFilters(); state.page = 1; render(); });
  ui.sort.addEventListener("change", () => { readFilters(); state.page = 1; render(); });

  window.addEventListener("pf:search-input", (event) => {
    state.query = String(event.detail?.query || "");
    updateSearchInputs(state.query);
    debounceRender();
  });

  ui.clearButtons.forEach((button) => button.addEventListener("click", clearAll));
  ui.previous.addEventListener("click", () => {
    if (state.page > 1) { state.page -= 1; render(); }
  });
  ui.next.addEventListener("click", () => {
    const totalPages = Math.ceil(filteredProducts().length / PAGE_SIZE);
    if (state.page < totalPages) { state.page += 1; render(); }
  });

  // Bind retry before the first request so it also works after an initial load failure.
  ui.retry.addEventListener("click", () => loadCatalogue({ refresh: true, announceSuccess: true }));
}

function initialize() {
  bindControls();
  loadCatalogue();
}

initialize();
