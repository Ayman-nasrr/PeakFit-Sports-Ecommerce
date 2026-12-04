"""Chromium functional tests for Section 6 D4 mini-cart and localStorage."""
from __future__ import annotations
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
STORAGE_KEY = "peakfit-mini-cart-v1"

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt: str, *args) -> None:
        pass

def wait_count(page, expected: str) -> None:
    page.wait_for_function("(value) => document.querySelector('[data-cart-count]')?.textContent === value", arg=expected)

def main() -> int:
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT)))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base = "http://127.0.0.1:" + str(server.server_address[1])
    errors = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            context = browser.new_context(viewport={"width":1440,"height":1000})
            page = context.new_page()
            page.on("pageerror",lambda error:errors.append(str(error)))
            page.goto(base+"/product-details.html?id=bands",wait_until="networkidle")
            page.evaluate("(key)=>localStorage.removeItem(key)",STORAGE_KEY)
            page.reload(wait_until="networkidle")
            wait_count(page,"0")
            assert page.locator("[data-cart-header-subtotal]").inner_text()=="EGP 0"

            page.locator("#product-quantity").fill("2")
            page.locator("[data-add-to-cart]").click()
            wait_count(page,"2")
            assert page.locator("[data-cart-header-subtotal]").inner_text()=="EGP 700"
            assert page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).length",STORAGE_KEY)==1

            page.locator("[data-cart-toggle]").click()
            assert page.locator("[data-mini-cart]").is_visible()
            assert page.locator("[data-mini-cart-count]").inner_text()=="2 items"
            assert page.locator("[data-cart-product='bands']").count()==1
            assert page.locator(".pf-mini-cart-name").first.inner_text()=="Resistance Bands Set"
            assert page.locator(".pf-mini-cart-line-total").first.inner_text()=="EGP 700"
            assert page.locator("[data-mini-cart-subtotal]").inner_text()=="EGP 700"

            page.locator("[data-cart-product='bands'] [data-cart-action='increase']").click()
            wait_count(page,"3")
            assert page.locator("[data-mini-cart-subtotal]").inner_text()=="EGP 1,050"
            page.locator("[data-cart-product='bands'] [data-cart-action='decrease']").click()
            wait_count(page,"2")
            assert page.locator("[data-mini-cart-subtotal]").inner_text()=="EGP 700"

            page.locator("[data-cart-close]").click()
            page.locator("#product-quantity").fill("1")
            page.locator("[data-add-to-cart]").click()
            wait_count(page,"3")
            page.locator("[data-cart-toggle]").click()
            assert page.locator("[data-cart-product='bands']").count()==1
            assert page.locator(".pf-mini-cart-line-total").first.inner_text()=="EGP 1,050"

            page.locator("[data-cart-close]").click()
            page.locator("#product-variant").select_option(label="Mixed resistance set")
            page.locator("#product-quantity").fill("1")
            page.locator("[data-add-to-cart]").click()
            wait_count(page,"4")
            page.locator("[data-cart-toggle]").click()
            assert page.locator("[data-cart-product='bands']").count()==2
            assert page.locator("[data-mini-cart-subtotal]").inner_text()=="EGP 1,400"

            page.locator("[data-cart-product='bands'][data-cart-variant='Light set'] [data-cart-action='remove']").click()
            wait_count(page,"1")
            assert page.locator("[data-mini-cart-subtotal]").inner_text()=="EGP 350"
            assert page.locator("[data-cart-product='bands']").count()==1

            page.reload(wait_until="networkidle")
            wait_count(page,"1")
            assert page.locator("[data-cart-header-subtotal]").inner_text()=="EGP 350"
            page.goto(base+"/index.html",wait_until="networkidle")
            wait_count(page,"1")
            assert page.locator("[data-cart-header-subtotal]").inner_text()=="EGP 350"

            page.locator("[data-cart-toggle]").click()
            page.locator("[data-cart-clear]").click()
            assert page.locator("pf-toast").get_attribute("data-type") == "success"
            wait_count(page,"0")
            assert page.locator("[data-cart-header-subtotal]").inner_text()=="EGP 0"
            assert page.locator("[data-mini-cart-empty]").is_visible()
            assert page.evaluate("(key)=>localStorage.getItem(key)",STORAGE_KEY)=="[]"

            page2=context.new_page()
            page2.goto(base+"/index.html",wait_until="networkidle")
            page.goto(base+"/product-details.html?id=bands",wait_until="networkidle")
            page.locator("#product-quantity").fill("2")
            page.locator("[data-add-to-cart]").click()
            wait_count(page,"2")
            page2.wait_for_function("()=>document.querySelector('[data-cart-count]')?.textContent==='2'")
            assert page2.locator("[data-cart-header-subtotal]").inner_text()=="EGP 700"

            # Header count and subtotal remain visible on mobile without horizontal overflow.
            mobile = context.new_page()
            mobile.set_viewport_size({"width":390,"height":844})
            mobile.goto(base+"/index.html",wait_until="networkidle")
            assert mobile.locator("[data-cart-count]").is_visible()
            assert mobile.locator("[data-cart-header-subtotal]").is_visible()
            dimensions = mobile.evaluate("() => ({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth})")
            assert dimensions["scroll"] <= dimensions["width"] + 1, dimensions
            mobile.close()
            browser.close()
        if errors: raise AssertionError("Uncaught JavaScript errors: "+" | ".join(errors))
    finally:
        server.shutdown(); server.server_close()

    print("PASS: D2 Add to Cart event updates header count and subtotal")
    print("PASS: mini-cart panel displays products, variants and line totals")
    print("PASS: increase/decrease updates totals")
    print("PASS: same product and variant merge; different variants remain separate")
    print("PASS: remove item recalculates the summary")
    print("PASS: localStorage survives refresh and page navigation")
    print("PASS: clear cart resets the state and empty-cart view")
    print("PASS: storage event synchronizes other tabs")
    print("PASS: no uncaught JavaScript page errors")
    return 0

if __name__=="__main__":
    raise SystemExit(main())
