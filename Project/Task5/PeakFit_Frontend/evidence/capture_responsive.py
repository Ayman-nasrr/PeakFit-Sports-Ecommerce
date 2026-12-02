"""Capture responsive screenshots for PeakFit Section 5 D4.

Run after installing requirements-evidence.txt and Playwright Chromium.
The script starts a temporary local HTTP server, captures six pages at three viewports,
checks horizontal overflow / broken images / JavaScript errors, and builds a PDF.
"""
from __future__ import annotations

import json
import shutil
import threading
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from functools import partial

from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeoutError
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader

ROOT = Path(__file__).resolve().parents[1]
EVIDENCE = Path(__file__).resolve().parent
SCREENSHOTS = EVIDENCE / "screenshots"
PDF_PATH = EVIDENCE / "D4_Responsive_Design_Evidence.pdf"
JSON_PATH = EVIDENCE / "responsive-test-results.json"
REPORT_PATH = EVIDENCE / "D4_Responsive_Test_Report.md"

PAGES = [
    ("home", "/"),
    ("product-listing", "/products.html"),
    ("product-details", "/product-details.html?id=dumbbells"),
    ("about", "/about.html"),
    ("contact", "/contact.html"),
    ("faq", "/faq.html"),
]
VIEWPORTS = [
    ("desktop", 1440, 900),
    ("tablet", 768, 1024),
    ("mobile", 390, 844),
]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt: str, *args) -> None:
        pass


def start_server() -> tuple[ThreadingHTTPServer, str]:
    handler = partial(QuietHandler, directory=str(ROOT))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    host, port = server.server_address
    return server, f"http://{host}:{port}"


def inspect_page(page) -> dict:
    return page.evaluate(
        """() => {
          const doc = document.documentElement;
          const body = document.body;
          const images = [...document.images].map(img => ({
            src: img.getAttribute('src') || '',
            alt: img.getAttribute('alt') || '',
            complete: img.complete,
            naturalWidth: img.naturalWidth
          }));
          return {
            title: document.title,
            viewportWidth: doc.clientWidth,
            documentWidth: Math.max(doc.scrollWidth, body ? body.scrollWidth : 0),
            images,
            brokenImages: images.filter(i => !i.complete || i.naturalWidth === 0)
          };
        }"""
    )


def build_pdf(items: list[dict]) -> None:
    pdf = canvas.Canvas(str(PDF_PATH), pagesize=(720, 540), pageCompression=1)
    pdf.setTitle("PeakFit Sports - Section 5 D4 Responsive Design Evidence")
    pdf.setAuthor("PeakFit Sports Project Team")
    for index, item in enumerate(items, start=1):
        image = ImageReader(str(item["screenshot"]))
        image_w, image_h = image.getSize()
        display_w = 700 if item["viewport"] == "desktop" else 500
        display_h = display_w * image_h / image_w
        page_w, page_h = display_w + 40, display_h + 76
        pdf.setPageSize((page_w, page_h))
        heading = f"{index:02d}. {item['page_label']} | {item['viewport'].title()} ({item['width']} x {item['height']})"
        pdf.setFillColorRGB(20 / 255, 40 / 255, 61 / 255)
        pdf.setFont("Helvetica-Bold", 13)
        pdf.drawString(20, page_h - 23, heading)
        status = "PASS" if not item["horizontal_overflow"] and not item["broken_images"] and not item["page_errors"] else "REVIEW"
        pdf.setFont("Helvetica", 8)
        pdf.drawString(20, page_h - 39, f"HTTP {item['http_status']} | Layout check: {status}")
        pdf.drawImage(image, 20, 20, width=display_w, height=display_h, preserveAspectRatio=True, anchor="c")
        pdf.showPage()
    pdf.save()


def main() -> int:
    SCREENSHOTS.mkdir(parents=True, exist_ok=True)
    for old in SCREENSHOTS.glob("*.png"):
        old.unlink()

    server, base_url = start_server()
    results: list[dict] = []
    try:
        with sync_playwright() as playwright:
            system_chromium = shutil.which("chromium") or shutil.which("chromium-browser") or shutil.which("google-chrome") or shutil.which("msedge")
            launch_options = {"headless": True}
            if system_chromium:
                launch_options.update({"executable_path": system_chromium, "args": ["--no-sandbox", "--disable-dev-shm-usage"]})
            browser = playwright.chromium.launch(**launch_options)
            for page_name, path in PAGES:
                for viewport_name, width, height in VIEWPORTS:
                    page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
                    page_errors: list[str] = []
                    page.on("pageerror", lambda exc, bucket=page_errors: bucket.append(str(exc)))
                    response = page.goto(base_url + path, wait_until="networkidle", timeout=30000)
                    try:
                        page.locator("pf-site-header").wait_for(state="attached", timeout=5000)
                    except PlaywrightTimeoutError:
                        page_errors.append("Shared header component did not attach.")
                    page.wait_for_timeout(250)
                    metrics = inspect_page(page)
                    screenshot_path = SCREENSHOTS / f"{page_name}-{viewport_name}.png"
                    page.screenshot(path=str(screenshot_path), full_page=True, animations="disabled")
                    results.append({
                        "page": page_name,
                        "page_label": page_name.replace("-", " ").title(),
                        "path": path,
                        "viewport": viewport_name,
                        "width": width,
                        "height": height,
                        "http_status": response.status if response else None,
                        "horizontal_overflow": metrics["documentWidth"] > metrics["viewportWidth"] + 1,
                        "broken_images": metrics["brokenImages"],
                        "page_errors": page_errors,
                        "metrics": metrics,
                        "screenshot": str(screenshot_path),
                    })
                    page.close()
            browser.close()
    finally:
        server.shutdown()
        server.server_close()

    build_pdf(results)
    JSON_PATH.write_text(json.dumps({
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "screenshots": len(results),
        "results": results,
    }, indent=2), encoding="utf-8")

    overflow_count = sum(1 for item in results if item["horizontal_overflow"])
    broken_image_count = sum(len(item["broken_images"]) for item in results)
    page_error_count = sum(len(item["page_errors"]) for item in results)
    bad_http_count = sum(1 for item in results if item["http_status"] != 200)

    lines = [
        "# D4 — Responsive Design Evidence Report",
        "",
        f"Generated: {datetime.now().astimezone().isoformat(timespec='seconds')}",
        f"- Pages: {len(PAGES)}",
        f"- Viewports: {len(VIEWPORTS)}",
        f"- Screenshots: {len(results)}",
        f"- Horizontal overflow cases: {overflow_count}",
        f"- Broken image instances: {broken_image_count}",
        f"- JavaScript page errors: {page_error_count}",
        f"- Non-200 page responses: {bad_http_count}",
        "",
        "| Page | Viewport | HTTP | Overflow | Broken images | JS errors |",
        "|---|---|---:|---|---:|---:|",
    ]
    for item in results:
        lines.append(
            f"| {item['page_label']} | {item['viewport'].title()} ({item['width']}x{item['height']}) | "
            f"{item['http_status']} | {'YES' if item['horizontal_overflow'] else 'No'} | "
            f"{len(item['broken_images'])} | {len(item['page_errors'])} |"
        )
    lines += [
        "",
        "Review any overflow, broken image, page error or non-200 row before submission.",
        "This evidence covers the static Section 5 storefront only.",
    ]
    REPORT_PATH.write_text("\n".join(lines), encoding="utf-8")

    print(f"Captured {len(results)} screenshots.")
    print(f"PDF: {PDF_PATH}")
    print(f"Report: {REPORT_PATH}")
    print(f"Horizontal overflow: {overflow_count}; broken images: {broken_image_count}; page errors: {page_error_count}; non-200: {bad_http_count}")
    return 1 if (overflow_count or broken_image_count or page_error_count or bad_http_count) else 0


if __name__ == "__main__":
    raise SystemExit(main())
