/* Replace this JSON repository with the real API adapter in the backend sections. */
const PRODUCTS_URL = new URL("../../assets/data/products.json", import.meta.url);
let productsRequest;

export async function loadProducts({ refresh = false } = {}) {
  if (refresh || !productsRequest) {
    productsRequest = fetch(PRODUCTS_URL, {
      headers: { Accept: "application/json" }
    }).then(async (response) => {
      if (!response.ok) {
        throw new Error("Catalogue request failed (" + response.status + ").");
      }

      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new TypeError("The catalogue JSON must contain an array of products.");
      }
      return data;
    }).catch((error) => {
      productsRequest = null;
      throw error;
    });
  }
  return productsRequest;
}

export async function getProduct(id) {
  const catalogue = await loadProducts();
  return catalogue.find((product) => product.id === id) || null;
}

export function formatEGP(amount) {
  return "EGP " + Number(amount).toLocaleString("en-EG", { maximumFractionDigits: 0 });
}
