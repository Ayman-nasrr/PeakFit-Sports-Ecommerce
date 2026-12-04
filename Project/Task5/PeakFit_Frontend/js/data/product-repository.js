/* JSON-backed catalogue repository. Replace this adapter with fetch('/api/products') later. */
const PRODUCTS_URL = new URL("../../assets/data/products.json", import.meta.url);
let productsPromise = null;

export async function loadProducts({ refresh = false } = {}) {
  if (refresh || !productsPromise) {
    productsPromise = fetch(PRODUCTS_URL, {
      headers: { Accept: "application/json" }
    }).then(async (response) => {
      if (!response.ok) {
        throw new Error("Catalogue request failed with status " + response.status + ".");
      }
      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new TypeError("The product catalogue must be a JSON array.");
      }
      return data;
    }).catch((error) => {
      productsPromise = null;
      throw error;
    });
  }
  return productsPromise;
}

export async function getProduct(id) {
  const products = await loadProducts();
  return products.find((product) => product.id === id) || null;
}

export function formatEGP(amount) {
  return "EGP " + Number(amount).toLocaleString("en-EG", {
    maximumFractionDigits: 0
  });
}
