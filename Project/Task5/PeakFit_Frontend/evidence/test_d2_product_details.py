"""Chromium functional tests for the Section 6 D2 product details interactions."""
from __future__ import annotations
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt: str, *args) -> None:
        pass

PRODUCTS = {
    "dumbbells": ("Adjustable Dumbbells Set", 3),
    "bands": ("Resistance Bands Set", 4),
    "gloves": ("Training Gloves", 3),
    "football": ("Football Training Ball", 3),
    "cones": ("Agility Cones Set", 3),
    "bottle": ("Sports Water Bottle", 3),
    "bag": ("Training Duffle Bag", 3),
    "rope": ("Speed Jump Rope", 3),
}

def main() -> int:
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT)))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base = "http://127.0.0.1:" + str(server.server_address[1])
    errors = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page(viewport={"width": 1440, "height": 1000})
            page.on("pageerror", lambda error: errors.append(str(error)))

            # Every catalogue product must have a working, data-driven gallery and variants.
            for product_id, (expected_name, gallery_count) in PRODUCTS.items():
                response = page.goto(base + "/product-details.html?id=" + product_id, wait_until="networkidle")
                assert response is not None and response.status == 200
                page.wait_for_function(
                    "() => document.querySelector('[data-product-name]')?.textContent !== 'Product details unavailable'"
                )
                assert page.locator("[data-product-name]").inner_text() == expected_name
                assert page.locator("[data-gallery-index]").count() == gallery_count, product_id
                assert page.locator("#product-variant option").count() >= 1, product_id
                first_src = page.locator("[data-gallery-main]").get_attribute("src")
                second = page.locator('[data-gallery-index="1"]')
                second_src = second.locator("img").get_attribute("src")
                second.click()
                assert page.locator("[data-gallery-main]").get_attribute("src") == second_src
                assert first_src != second_src, product_id
                assert second.get_attribute("aria-pressed") == "true"
                assert page.locator("[data-gallery-caption]").inner_text() == "Image 2 of " + str(gallery_count)
                image_results = page.locator("[data-gallery-thumbs] img").evaluate_all(
                    "imgs => imgs.map(img => ({complete: img.complete, width: img.naturalWidth}))"
                )
                assert all(item["complete"] and item["width"] > 0 for item in image_results), (product_id, image_results)

            # Validate selection, quantity controls, stock limit and add-to-cart event payload.
            page.goto(base + "/product-details.html?id=bands", wait_until="networkidle")
            page.locator("#product-variant").select_option(label="Mixed resistance set")
            quantity = page.locator("#product-quantity")
            page.locator("[data-quantity-increase]").click()
            assert quantity.input_value() == "2"
            page.locator("[data-quantity-decrease]").click()
            assert quantity.input_value() == "1"
            quantity.fill("24")
            assert page.locator("[data-quantity-increase]").is_disabled()

            page.evaluate("() => { window.__cartEvents=[]; window.addEventListener('pf:add-to-cart', e => window.__cartEvents.push(e.detail)); }")
            quantity.fill("2")
            page.locator("[data-add-to-cart]").click()
            item = page.evaluate("() => window.__cartEvents[0]")
            assert item["productId"] == "bands" and item["quantity"] == 2
            assert item["variant"] == "Mixed resistance set" and item["unitPrice"] == 350
            assert "2 × Resistance Bands Set" in page.locator("[data-add-feedback]").inner_text()
            assert page.locator("pf-toast").evaluate("(el) => el.classList.contains('is-visible')")
            assert page.locator("pf-toast").get_attribute("data-type") == "success"
            page.locator("pf-toast [data-toast-dismiss]").click()
            assert not page.locator("pf-toast").evaluate("(el) => el.classList.contains('is-visible')")

            quantity.fill("25")
            page.locator("[data-add-to-cart]").click()
            assert "Only 24 units are available." in page.locator("[data-quantity-error]").inner_text()
            assert page.evaluate("() => window.__cartEvents.length") == 1
            quantity.fill("1.5")
            page.locator("[data-add-to-cart]").click()
            assert "whole-number" in page.locator("[data-quantity-error]").inner_text()
            assert page.evaluate("() => window.__cartEvents.length") == 1

            # Out-of-stock products must not be purchasable.
            page.goto(base + "/product-details.html?id=rope", wait_until="networkidle")
            page.wait_for_function("() => document.querySelector('[data-product-name]')?.textContent === 'Speed Jump Rope'")
            assert page.locator("[data-add-to-cart]").is_disabled()
            assert page.locator("#product-quantity").is_disabled()
            browser.close()

        if errors:
            raise AssertionError("Uncaught JavaScript errors: " + " | ".join(errors))
    finally:
        server.shutdown()
        server.server_close()

    print("PASS: all 8 products load 3–4 distinct gallery images")
    print("PASS: thumbnails update the main image and accessible selected state")
    print("PASS: variants are populated from product JSON")
    print("PASS: quantity stepper and stock boundaries")
    print("PASS: add-to-cart payload and success feedback")
    print("PASS: invalid and over-stock quantities are rejected")
    print("PASS: out-of-stock products cannot be added")
    print("PASS: gallery image assets load without errors")
    print("PASS: no uncaught JavaScript page errors")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
