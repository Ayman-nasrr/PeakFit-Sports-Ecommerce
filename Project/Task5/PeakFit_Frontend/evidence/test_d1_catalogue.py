"""Browser tests for the Section 6 D1 catalogue interactions."""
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


def assert_text(locator, expected: str, label: str) -> None:
    actual = locator.inner_text().strip()
    if actual != expected:
        raise AssertionError(f"{label}: expected {expected!r}, got {actual!r}")


def main() -> int:
    handler = partial(QuietHandler, directory=str(ROOT))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base_url = "http://127.0.0.1:" + str(server.server_address[1])
    errors: list[str] = []

    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True)
            page = browser.new_page(viewport={"width": 1440, "height": 1000})
            page.on("pageerror", lambda error: errors.append(str(error)))

            response = page.goto(base_url + "/products.html", wait_until="networkidle")
            if response is None or response.status != 200:
                raise AssertionError("Product Listing did not return HTTP 200.")

            page.wait_for_function(
                "() => document.querySelector('[data-result-count]')?.textContent.includes('8 products found')"
            )
            initial_url = page.url
            assert page.locator("pf-product-card").count() == 6, "Page 1 should display six products."

            # Search by product name must update results without navigating/reloading.
            search = page.locator("#header-search")
            search.fill("bands")
            page.wait_for_function(
                "() => document.querySelector('[data-result-count]')?.textContent.trim() === '1 product found'"
            )
            assert page.url == initial_url, "Search caused a full navigation."
            assert "Resistance Bands Set" in page.locator(".pf-product-name").first.inner_text()

            # Reset search and apply combined category + price + rating filters.
            search.fill("")
            page.wait_for_function(
                "() => document.querySelector('[data-result-count]')?.textContent.includes('8 products found')"
            )
            page.locator('[data-filter-category][value="Gym & Strength"]').check()
            page.locator("#min-price").fill("300")
            page.locator("#max-price").fill("1900")
            page.locator("#min-rating").select_option("4.5")
            page.wait_for_function(
                "() => document.querySelector('[data-result-count]')?.textContent.trim() === '2 products found'"
            )
            names = page.locator(".pf-product-name").all_inner_texts()
            assert set(names) == {"Adjustable Dumbbells Set", "Resistance Bands Set"}, names

            # Price sorting acts on the filtered set.
            page.locator("#sort-products").select_option("price-low")
            assert page.locator(".pf-product-name").first.inner_text() == "Resistance Bands Set"
            page.locator("#sort-products").select_option("price-high")
            assert page.locator(".pf-product-name").first.inner_text() == "Adjustable Dumbbells Set"

            # Clear all filters and verify newest-first sorting.
            page.locator("[data-clear-filters]").first.click()
            page.wait_for_function(
                "() => document.querySelector('[data-result-count]')?.textContent.trim() === '8 products found'"
            )
            page.locator("#sort-products").select_option("newest")
            assert page.locator(".pf-product-name").first.inner_text() == "Training Duffle Bag"

            # Pagination must update visible results without changing the URL.
            page.locator("[data-page-next]").click()
            assert page.locator("[data-page-info]").inner_text() == "Page 2 of 2"
            assert page.locator("pf-product-card").count() == 2
            assert page.url == initial_url, "Pagination caused a full navigation."

            # An unmatched name must display an empty-result state.
            search.fill("no-such-product")
            page.wait_for_function("() => !document.querySelector('[data-empty-state]').hidden")
            assert "No products found" in page.locator("[data-empty-state]").inner_text()

            page.locator("[data-clear-filters]").first.click()
            page.wait_for_function(
                "() => document.querySelector('[data-result-count]')?.textContent.trim() === '8 products found'"
            )

            browser.close()

        if errors:
            raise AssertionError("Browser JavaScript errors: " + " | ".join(errors))

    finally:
        server.shutdown()
        server.server_close()

    print("PASS: search by name and no-navigation update")
    print("PASS: combinable category, price and rating filters")
    print("PASS: price ascending and descending sorting")
    print("PASS: newest-first sorting")
    print("PASS: pagination without page reload")
    print("PASS: empty-result state and clear filters")
    print("PASS: no uncaught page errors")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
