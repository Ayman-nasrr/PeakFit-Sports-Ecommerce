import { loadProducts } from "../data/product-repository.js";

const PAGE_SIZE = 6;
const elements = {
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
  products: [],
  query: new URLSearchParams(window.location.search).get("q") || "",
  categories: [],
  minPrice: "",
  maxPrice: "",
  minRating: 0,
  sort: "recommended",
  page: 1
};

let searchTimer;

function categoryFromQuery(value) {
  const map = {
    gym: "Gym & Strength",
    football: "Football & Team Sports",
    running: "Running & Activewear"
  };
  return map[value] || "";
}

function setHeaderSearchValue(value) {
  document.querySelectorAll("pf-site-header [data-header-search]").forEach((input) => {
    input.value = value;
  });
}

function showState(name) {
  elements.loading.hidden = name !== "loading";
  elements.empty.hidden = name !== "empty";
  elements.error.hidden = name !== "error";
  elements.grid.hidden = name !== "ready";
  elements.pagination.hidden = name !== "ready";
  elements.grid.setAttribute("aria-busy", name === "loading" ? "true" : "false");
}

function readFilters() {
  state.categories = [...document.querySelectorAll("[data-filter-category]:checked")]
    .map((input) => input.value);
  state.minPrice = elements.minPrice.value;
  state.maxPrice = elements.maxPrice.value;
  state.minRating = Number(elements.rating.value || 0);
  state.sort = elements.sort.value;
}

function getFilteredProducts() {
  const query = state.query.trim().toLocaleLowerCase();
  let filtered = state.products.filter((product) => {
    const matchesName = !query || product.name.toLocaleLowerCase().includes(query);
    const matchesCategory = state.categories.length === 0 || state.categories.includes(product.category);
    const matchesMinPrice = state.minPrice === "" || product.price >= Number(state.minPrice);
    const matchesMaxPrice = state.maxPrice === "" || product.price <= Number(state.maxPrice);
    const matchesRating = product.rating >= state.minRating;
    return matchesName && matchesCategory && matchesMinPrice && matchesMaxPrice && matchesRating;
  });

  if (state.sort === "price-low") {
    filtered.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
  } else if (state.sort === "price-high") {
    filtered.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
  } else if (state.sort === "newest") {
    filtered.sort((a, b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0));
  }

  return filtered;
}

function createCard(product) {
  const card = document.createElement("pf-product-card");
  card.setAttribute("product-id", product.id);
  return card;
}

function render() {
  const filtered = getFilteredProducts();
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  state.page = Math.min(Math.max(state.page, 1), totalPages);
  const start = (state.page - 1) * PAGE_SIZE;
  const pageProducts = filtered.slice(start, start + PAGE_SIZE);

  elements.count.textContent = total + (total === 1 ? " product found" : " products found");
  elements.grid.replaceChildren();

  if (!total) {
    showState("empty");
    return;
  }

  pageProducts.forEach((product) => elements.grid.append(createCard(product)));
  showState("ready");
  elements.pageInfo.textContent = "Page " + state.page + " of " + totalPages;
  elements.previous.disabled = state.page === 1;
  elements.next.disabled = state.page === totalPages;
  elements.pagination.hidden = totalPages <= 1;
}

function scheduleRender() {
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(() => {
    state.page = 1;
    render();
  }, 250);
}

function syncInitialControls() {
  const params = new URLSearchParams(window.location.search);
  const category = categoryFromQuery(params.get("category"));
  if (category) {
    const checkbox = [...document.querySelectorAll("[data-filter-category]")]
      .find((input) => input.value === category);
    if (checkbox) checkbox.checked = true;
  }

  state.minPrice = params.get("minPrice") || "";
  state.maxPrice = params.get("maxPrice") || "";
  state.minRating = Number(params.get("rating") || 0);
  elements.minPrice.value = state.minPrice;
  elements.maxPrice.value = state.maxPrice;
  elements.rating.value = String(state.minRating);
  setHeaderSearchValue(state.query);
  readFilters();
}

async function retryProducts() {
  showState("loading");
  try {
    state.products = await loadProducts({ refresh: true });
    render();
  } catch (error) {
    console.error("PeakFit catalogue retry failed:", error);
    showState("error");
    elements.count.textContent = "Products could not be loaded";
  }
}

async function initialize() {
  showState("loading");
  elements.count.textContent = "Loading products...";

  try {
    state.products = await loadProducts();
    syncInitialControls();

    document.querySelectorAll("[data-filter-category]").forEach((input) => {
      input.addEventListener("change", () => {
        readFilters();
        state.page = 1;
        render();
      });
    });

    [elements.minPrice, elements.maxPrice].forEach((input) => {
      input.addEventListener("input", () => {
        readFilters();
        scheduleRender();
      });
    });

    elements.rating.addEventListener("change", () => {
      readFilters();
      state.page = 1;
      render();
    });

    elements.sort.addEventListener("change", () => {
      readFilters();
      state.page = 1;
      render();
    });

    window.addEventListener("pf:search-input", (event) => {
      state.query = String(event.detail?.query || "");
      setHeaderSearchValue(state.query);
      scheduleRender();
    });

    elements.clearButtons.forEach((button) => button.addEventListener("click", () => {
      document.querySelectorAll("[data-filter-category]").forEach((input) => { input.checked = false; });
      elements.minPrice.value = "";
      elements.maxPrice.value = "";
      elements.rating.value = "0";
      elements.sort.value = "recommended";
      state.query = "";
      state.page = 1;
      setHeaderSearchValue("");
      readFilters();
      render();
    }));

    elements.previous.addEventListener("click", () => {
      if (state.page > 1) {
        state.page -= 1;
        render();
      }
    });

    elements.next.addEventListener("click", () => {
      const totalPages = Math.ceil(getFilteredProducts().length / PAGE_SIZE);
      if (state.page < totalPages) {
        state.page += 1;
        render();
      }
    });

    elements.retry.addEventListener("click", retryProducts);
    render();
  } catch (error) {
    console.error("PeakFit catalogue could not be loaded:", error);
    showState("error");
    elements.count.textContent = "Products could not be loaded";
  }
}

initialize();
