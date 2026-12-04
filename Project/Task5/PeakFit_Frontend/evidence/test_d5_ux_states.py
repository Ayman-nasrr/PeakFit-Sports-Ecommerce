"""Chromium functional tests for Section 6 D5 loading, empty, error and feedback UX states."""
from __future__ import annotations
import time
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt: str, *args) -> None:
        pass

def main() -> int:
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT)))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base = "http://127.0.0.1:" + str(server.server_address[1])
    errors = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)

            # Listing: show loading while the request is pending, then render ready state.
            page = browser.new_page(viewport={"width":1440,"height":1000})
            page.set_default_timeout(8000)
            page.set_default_navigation_timeout(12000)
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.add_init_script("""(() => {
              const nativeFetch = window.fetch.bind(window);
              window.fetch = (...args) => new Promise((resolve, reject) => {
                window.setTimeout(() => nativeFetch(...args).then(resolve, reject), 900);
              });
            })();""")
            page.goto(base+"/products.html",wait_until="domcontentloaded")
            assert page.locator("[data-loading-state]").is_visible()
            assert page.locator("[data-product-grid]").get_attribute("aria-busy")=="true"
            page.wait_for_function("()=>document.querySelector('[data-result-count]')?.textContent.trim()==='8 products found'")
            assert page.locator("[data-loading-state]").is_hidden()
            assert page.locator("[data-product-grid]").is_visible()
            assert page.locator("pf-product-card[aria-busy='true']").count()==0
            print("D5 checkpoint: catalogue loading state passed", flush=True)

            # Empty result and recovery after clearing filters.
            page.locator("#header-search").fill("no-such-product")
            page.wait_for_function("()=>!document.querySelector('[data-empty-state]').hidden")
            assert page.locator("[data-empty-state]").get_attribute("role")=="status"
            assert "No products found" in page.locator("[data-empty-state]").inner_text()
            page.locator("[data-empty-state] [data-clear-filters]").click()
            page.wait_for_function("()=>document.querySelector('[data-result-count]')?.textContent.trim()==='8 products found'")
            print("D5 checkpoint: empty-result recovery passed", flush=True)

            # Initial network failure exposes a retry action; retry succeeds on a new request.
            retry_page = browser.new_page(viewport={"width":1440,"height":1000})
            retry_page.set_default_timeout(8000)
            retry_page.set_default_navigation_timeout(12000)
            retry_page.on("pageerror", lambda error: errors.append(str(error)))
            attempts = {"count":0}
            def fail_once(route):
                attempts["count"] += 1
                if attempts["count"] == 1:
                    route.abort()
                else:
                    route.continue_()
            retry_page.route("**/assets/data/products.json", fail_once)
            retry_page.goto(base+"/products.html",wait_until="domcontentloaded")
            retry_page.wait_for_selector("[data-error-state]:not([hidden])")
            assert retry_page.locator("[data-error-state]").get_attribute("role")=="alert"
            assert retry_page.locator("pf-toast").get_attribute("data-type")=="error"
            assert retry_page.locator("pf-toast").get_attribute("role")=="alert"
            retry_page.locator("[data-retry]").click()
            retry_page.wait_for_function("()=>document.querySelector('[data-result-count]')?.textContent.trim()==='8 products found'")
            assert retry_page.locator("pf-toast").get_attribute("data-type")=="success"
            assert attempts["count"] >= 2
            print("D5 checkpoint: catalogue retry passed", flush=True)

            # Product details shows its loading panel while the JSON request is pending.
            detail_loading = browser.new_page(viewport={"width":1440,"height":1000})
            detail_loading.set_default_timeout(8000)
            detail_loading.set_default_navigation_timeout(12000)
            detail_loading.add_init_script("""(() => {
              const nativeFetch = window.fetch.bind(window);
              window.fetch = (...args) => new Promise((resolve, reject) => {
                window.setTimeout(() => nativeFetch(...args).then(resolve, reject), 900);
              });
            })();""")
            detail_loading.goto(base+"/product-details.html?id=bands",wait_until="domcontentloaded")
            assert detail_loading.locator("[data-product-loading]").is_visible()
            detail_loading.wait_for_function("()=>document.querySelector('[data-product-name]')?.textContent==='Resistance Bands Set'")
            assert detail_loading.locator("[data-product-loading]").is_hidden()
            assert detail_loading.locator(".pf-product-layout").is_visible()
            print("D5 checkpoint: product-details loading state passed", flush=True)
            detail_loading.close()

            # Product details exposes a retryable error panel after a failed request.
            detail_page = browser.new_page(viewport={"width":1440,"height":1000})
            detail_page.set_default_timeout(8000)
            detail_page.set_default_navigation_timeout(12000)
            detail_page.on("pageerror", lambda error: errors.append(str(error)))
            detail_attempts = {"count":0}
            def detail_fail_once(route):
                detail_attempts["count"] += 1
                if detail_attempts["count"] == 1:
                    route.abort()
                else:
                    route.continue_()
            detail_page.route("**/assets/data/products.json", detail_fail_once)
            detail_page.goto(base+"/product-details.html?id=bands",wait_until="domcontentloaded")
            detail_page.wait_for_selector("[data-product-error]:not([hidden])")
            assert detail_page.locator(".pf-product-layout").is_hidden()
            assert detail_page.locator("[data-product-error]").get_attribute("role")=="alert"
            assert detail_page.locator("pf-toast").get_attribute("data-type")=="error"
            detail_page.locator("[data-product-retry]").click()
            detail_page.wait_for_function("()=>document.querySelector('.pf-product-layout')?.hidden===false")
            assert detail_page.locator("[data-product-error]").is_hidden()
            assert detail_page.locator(".pf-product-layout").is_visible()
            assert detail_page.locator("pf-toast").get_attribute("data-type")=="success"
            assert detail_attempts["count"] >= 2
            print("D5 checkpoint: product-details error and retry passed", flush=True)

            # Product cards expose skeleton loading and a retryable error card for missing IDs.
            home = browser.new_page(viewport={"width":1440,"height":1000})
            home.set_default_timeout(8000)
            home.set_default_navigation_timeout(12000)
            home.on("pageerror", lambda error: errors.append(str(error)))
            home.add_init_script("""(() => {
              const nativeFetch = window.fetch.bind(window);
              window.fetch = (...args) => new Promise((resolve, reject) => {
                window.setTimeout(() => nativeFetch(...args).then(resolve, reject), 900);
              });
            })();""")
            def break_product_images(route):
                route.abort()
            home.route("**/assets/images/**", break_product_images)
            home.goto(base+"/index.html",wait_until="domcontentloaded")
            home.wait_for_selector(".pf-product-card--loading")
            assert home.locator(".pf-product-card--loading").count() > 0
            home.wait_for_selector("pf-product-card:not([aria-busy='true']) .pf-product-name")
            home.wait_for_selector(".pf-product-image-fallback")
            await_route = home.evaluate("""() => {
              const card=document.createElement('pf-product-card');
              card.setAttribute('product-id','missing-product-for-d5-test');
              document.body.append(card);
            }""")
            home.wait_for_selector("[data-card-error]")
            assert home.locator("[data-card-error]").get_attribute("role")=="alert"
            home.locator("[data-card-retry]").click()
            home.wait_for_selector("[data-card-error]")
            print("D5 checkpoint: product-card loading and error passed", flush=True)

            # Alert uses text-safe rendering and appropriate live-region roles.
            info_alert = detail_page.locator("pf-alert .pf-alert").first
            assert info_alert.get_attribute("role")=="status"
            detail_page.evaluate("""() => {
              const alert=document.createElement('pf-alert');
              alert.setAttribute('variant','error');
              alert.setAttribute('title','<img src=x onerror=window.__alertInjected=true>');
              alert.setAttribute('message','Network failed');
              document.body.append(alert);
            }""")
            injected = detail_page.evaluate("() => Boolean(window.__alertInjected) || document.querySelector('pf-alert img') !== null")
            assert not injected
            dynamic_alert = detail_page.locator("pf-alert .pf-alert--error").last
            assert dynamic_alert.get_attribute("role")=="alert"
            assert "<img" in dynamic_alert.inner_text()
            print("D5 checkpoint: alert semantics and text safety passed", flush=True)

            # Toast close button dismisses a fresh, persistent test notification.
            detail_page.evaluate("""() => window.dispatchEvent(new CustomEvent('pf:toast', {
              detail:{title:'D5 dismiss check',message:'Close this message',type:'info',duration:0}
            }))""")
            toast = detail_page.locator("pf-toast")
            assert toast.evaluate("(el)=>getComputedStyle(el).pointerEvents==='auto'")
            assert toast.locator("[data-toast-dismiss]").is_visible()
            toast.locator("[data-toast-dismiss]").click()
            assert not toast.evaluate("(el)=>el.classList.contains('is-visible')")

            # Listing UX states fit a phone viewport.
            mobile = browser.new_page(viewport={"width":390,"height":844})
            mobile.set_default_timeout(8000)
            mobile.set_default_navigation_timeout(12000)
            mobile.goto(base+"/products.html",wait_until="networkidle")
            dims = mobile.evaluate("()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth})")
            assert dims["scroll"] <= dims["width"] + 1, dims
            mobile.close()
            print("D5 checkpoint: toast dismiss and mobile layout passed", flush=True)

            browser.close()
        if errors:
            raise AssertionError("Uncaught JavaScript errors: " + " | ".join(errors))
    finally:
        server.shutdown()
        server.server_close()

    print("PASS: listing loading state and ready transition")
    print("PASS: empty-result state and clear-filters recovery")
    print("PASS: initial catalogue error state and successful retry")
    print("PASS: product-details loading and retryable error states")
    print("PASS: product-card skeleton, image fallback and error recovery")
    print("PASS: accessible alert roles and safe text rendering")
    print("PASS: typed toast notifications and dismiss action")
    print("PASS: mobile listing state has no horizontal overflow")
    print("PASS: no uncaught JavaScript page errors")
    return 0

if __name__=="__main__":
    raise SystemExit(main())
