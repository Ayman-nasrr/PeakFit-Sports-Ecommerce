const STORAGE_KEY = "peakfit-mini-cart-v1";
let items = readStored();

function keyFor(productId, variant) {
  return encodeURIComponent(String(productId)) + "::" + encodeURIComponent(String(variant || ""));
}
function normalize(raw) {
  if (!raw || typeof raw !== "object") return null;
  const productId = String(raw.productId || "").trim();
  const productName = String(raw.productName || "").trim();
  const unitPrice = Number(raw.unitPrice);
  const quantity = Number(raw.quantity);
  const stockValue = Number(raw.availableStock);
  const availableStock = Number.isInteger(stockValue) && stockValue >= 0 ? stockValue : Number.MAX_SAFE_INTEGER;
  if (!productId || !productName || !Number.isFinite(unitPrice) || unitPrice < 0 ||
      !Number.isInteger(quantity) || quantity < 1 || quantity > availableStock) return null;
  const variant = String(raw.variant || "");
  return { key:keyFor(productId, variant), productId, productName, unitPrice, quantity,
    variant, image:String(raw.image || ""), sku:String(raw.sku || ""), availableStock };
}
function readStored() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data.map(normalize).filter(Boolean) : [];
  } catch (error) {
    console.warn("PeakFit cart storage could not be read:", error);
    return [];
  }
}
function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); return true; }
  catch (error) { console.warn("PeakFit cart could not be saved:", error); return false; }
}
function summary() {
  return {
    itemCount:items.reduce((sum,item)=>sum+item.quantity,0),
    subtotal:items.reduce((sum,item)=>sum+item.unitPrice*item.quantity,0)
  };
}
function publish(persistent=true) {
  window.dispatchEvent(new CustomEvent("pf:cart-updated", {
    detail:{items:getCart(), summary:summary(), persistent}
  }));
}
export function getCart() { return items.map(item=>({...item})); }
export function getCartSummary() { return summary(); }
export function addCartItem(raw) {
  const incoming=normalize(raw);
  if (!incoming || incoming.availableStock < 1) return {ok:false,message:"This product is currently unavailable."};
  const index=items.findIndex(item=>item.key===incoming.key);
  const current=index>=0 ? items[index].quantity : 0;
  const next=current+incoming.quantity;
  if (next>incoming.availableStock) return {ok:false,message:"Only "+Math.max(0,incoming.availableStock-current)+" more units are available for this option."};
  if(index>=0) items[index]={...items[index],...incoming,quantity:next};
  else items.push(incoming);
  const persistent=persist(); publish(persistent);
  return {ok:true,persistent};
}
export function updateCartItem(key, quantity) {
  const item=items.find(entry=>entry.key===key);
  const value=Number(quantity);
  if(!item) return {ok:false,message:"Cart item was not found."};
  if(!Number.isInteger(value)||value<1) return {ok:false,message:"Quantity must be a whole number of at least 1."};
  if(value>item.availableStock) return {ok:false,message:"Only "+item.availableStock+" units are available."};
  item.quantity=value; const persistent=persist(); publish(persistent);
  return {ok:true,persistent};
}
export function removeCartItem(key) {
  const next=items.filter(item=>item.key!==key);
  if(next.length===items.length) return {ok:false};
  items=next; const persistent=persist(); publish(persistent); return {ok:true,persistent};
}
export function clearCart() { items=[]; const persistent=persist(); publish(persistent); return {ok:true,persistent}; }
export function syncCartFromStorage() { items=readStored(); publish(true); }
export function formatCartPrice(amount) {
  return "EGP "+Number(amount).toLocaleString("en-EG",{maximumFractionDigits:0});
}
export const CART_STORAGE_KEY=STORAGE_KEY;
