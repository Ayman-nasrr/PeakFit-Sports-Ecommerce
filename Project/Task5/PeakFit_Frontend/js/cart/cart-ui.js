import {getCart,getCartSummary,addCartItem,updateCartItem,removeCartItem,clearCart,syncCartFromStorage,formatCartPrice,CART_STORAGE_KEY} from "./cart-store.js";

let header,panel,toggle;

function button(label,action,key,className="") {
  const el=document.createElement("button"); el.type="button"; el.textContent=label;
  el.className=className; el.dataset.cartAction=action;
  if(key) el.dataset.itemKey=key;
  el.setAttribute("aria-label",label); return el;
}
function createRow(item) {
  const row=document.createElement("article");
  row.className="pf-mini-cart-item"; row.dataset.cartProduct=item.productId;
  row.dataset.cartVariant=item.variant; row.dataset.itemKey=item.key;
  const image=document.createElement("img"); image.className="pf-mini-cart-image";
  image.src=item.image; image.alt=""; image.loading="lazy";
  image.addEventListener("error",()=>{image.hidden=true;});
  const details=document.createElement("div"); details.className="pf-mini-cart-details";
  const name=document.createElement("strong"); name.className="pf-mini-cart-name"; name.textContent=item.productName;
  const variant=document.createElement("span"); variant.className="pf-mini-cart-variant"; variant.textContent=item.variant||"Standard option";
  const price=document.createElement("span"); price.className="pf-mini-cart-unit-price"; price.textContent=formatCartPrice(item.unitPrice)+" each";
  const controls=document.createElement("div"); controls.className="pf-mini-cart-quantity";
  const minus=button("−","decrease",item.key,"pf-mini-cart-quantity-button");
  minus.disabled=item.quantity<=1; minus.setAttribute("aria-label","Decrease "+item.productName+" quantity");
  const qty=document.createElement("span"); qty.className="pf-mini-cart-quantity-value"; qty.textContent=String(item.quantity);
  const plus=button("+","increase",item.key,"pf-mini-cart-quantity-button");
  plus.disabled=item.quantity>=item.availableStock; plus.setAttribute("aria-label","Increase "+item.productName+" quantity");
  const remove=button("Remove","remove",item.key,"pf-mini-cart-remove");
  controls.append(minus,qty,plus,remove); details.append(name,variant,price,controls);
  const line=document.createElement("strong"); line.className="pf-mini-cart-line-total";
  line.textContent=formatCartPrice(item.unitPrice*item.quantity);
  row.append(image,details,line); return row;
}
function render() {
  if(!header||!header.isConnected) header=document.querySelector("pf-site-header");
  if(!header) return;
  panel=header.querySelector("[data-mini-cart]"); toggle=header.querySelector("[data-cart-toggle]");
  const count=header.querySelector("[data-cart-count]");
  const headerTotal=header.querySelector("[data-cart-header-subtotal]");
  const panelCount=header.querySelector("[data-mini-cart-count]");
  const subtotal=header.querySelector("[data-mini-cart-subtotal]");
  const list=header.querySelector("[data-mini-cart-items]");
  const empty=header.querySelector("[data-mini-cart-empty]");
  const clear=header.querySelector("[data-cart-clear]");
  if(!panel||!count||!headerTotal||!panelCount||!subtotal||!list||!empty||!clear) return;
  const cart=getCart(), totals=getCartSummary();
  count.textContent=String(totals.itemCount);
  count.setAttribute("aria-label",totals.itemCount+" items in cart");
  headerTotal.textContent=formatCartPrice(totals.subtotal);
  panelCount.textContent=totals.itemCount+(totals.itemCount===1?" item":" items");
  subtotal.textContent=formatCartPrice(totals.subtotal);
  list.replaceChildren(...cart.map(createRow));
  empty.hidden=cart.length>0; list.hidden=cart.length===0; clear.disabled=cart.length===0;
}
function toast(title,message,type="info") {
  window.dispatchEvent(new CustomEvent("pf:toast",{detail:{title,message,type}}));
}
function openPanel(open) {
  if(!panel||!toggle) return;
  panel.hidden=!open; toggle.setAttribute("aria-expanded",String(open));
  if(open) { render(); panel.querySelector("[data-cart-close]")?.focus(); }
}
function initialize() {
  header=document.querySelector("pf-site-header");
  if(!header) { document.addEventListener("DOMContentLoaded",initialize,{once:true}); return; }
  panel=header.querySelector("[data-mini-cart]"); toggle=header.querySelector("[data-cart-toggle]");
  if(!panel||!toggle) return;
  render();

  header.addEventListener("click",event=>{
    const action=event.target.closest("[data-cart-action]");
    if(action) {
      const key=action.dataset.itemKey; let result;
      if(action.dataset.cartAction==="increase") {
        const item=getCart().find(entry=>entry.key===key);
        result=item?updateCartItem(key,item.quantity+1):{ok:false};
      } else if(action.dataset.cartAction==="decrease") {
        const item=getCart().find(entry=>entry.key===key);
        result=item?updateCartItem(key,item.quantity-1):{ok:false};
      } else if(action.dataset.cartAction==="remove") result=removeCartItem(key);
      if(result&&!result.ok&&result.message) toast("Cart update",result.message,"error");
      render(); return;
    }
    if(event.target.closest("[data-cart-toggle]")) { openPanel(panel.hidden); return; }
    if(event.target.closest("[data-cart-close]")) { openPanel(false); toggle.focus(); return; }
    if(event.target.closest("[data-cart-clear]")) {
      clearCart(); render(); toast("Cart cleared","All items have been removed from your cart.","success");
    }
  });

  document.addEventListener("click",event=>{
    if(panel&&!panel.hidden&&!event.composedPath().includes(header)) openPanel(false);
  });
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&panel&&!panel.hidden) { openPanel(false); toggle.focus(); }
  });
  window.addEventListener("pf:add-to-cart",event=>{
    const result=addCartItem(event.detail); render();
    if(!result.ok) toast("Could not add item",result.message);
    else if(!result.persistent) toast("Cart updated for this session","Browser storage is unavailable, so the cart may not survive a refresh.","warning");
  });
  window.addEventListener("pf:cart-updated",render);
  window.addEventListener("storage",event=>{if(event.key===CART_STORAGE_KEY) syncCartFromStorage();});
}
initialize();
