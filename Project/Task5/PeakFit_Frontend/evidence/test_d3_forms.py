"""Chromium functional tests for Section 6 D3 forms and client validation."""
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

def main() -> int:
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT)))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base = "http://127.0.0.1:" + str(server.server_address[1])
    errors = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)

            # Register: required fields, email, password policy, match, terms and success status.
            page = browser.new_page(viewport={"width": 1440, "height": 1000})
            page.on("pageerror", lambda error: errors.append(str(error)))
            response = page.goto(base + "/register.html", wait_until="networkidle")
            assert response is not None and response.status == 200
            page.locator("[data-register-form] button[type=submit]").click()
            assert not page.locator('[data-error-for="fullName"]').is_hidden()
            assert not page.locator('[data-error-for="email"]').is_hidden()
            assert not page.locator('[data-error-for="password"]').is_hidden()
            assert not page.locator('[data-error-for="confirmPassword"]').is_hidden()
            assert not page.locator('[data-error-for="terms"]').is_hidden()

            page.locator("#register-name").fill("Ayman Nasr")
            page.locator("#register-email").fill("ayman@example.com")
            password = page.locator("#register-password")
            password.fill("weak")
            assert page.locator("[data-password-strength]").inner_text() in ["Weak", "Very weak"]
            password.fill("PeakFit2026")
            assert page.locator("[data-password-strength]").inner_text() == "Strong"
            page.locator("#register-confirm-password").fill("PeakFit2025")
            page.locator("[data-register-form] button[type=submit]").click()
            assert "passwords do not match" in page.locator('[data-error-for="confirmPassword"]').inner_text()

            page.locator("#register-confirm-password").fill("PeakFit2026")
            page.locator("#register-terms").check()
            page.locator("#register-password").focus()
            page.keyboard.press("Tab")
            page.keyboard.press("Tab")
            page.locator("[data-register-form] button[type=submit]").focus()
            page.keyboard.press("Enter")
            assert "client-side validation" in page.locator("[data-form-status]").inner_text()
            assert not page.locator("[data-form-status]").is_hidden()
            assert page.locator("pf-toast").evaluate("(el) => el.classList.contains('is-visible')")

            # Show/hide password is an interactive control.
            page.locator('[data-toggle-password="register-password"]').click()
            assert page.locator("#register-password").get_attribute("type") == "text"
            page.locator('[data-toggle-password="register-password"]').click()
            assert page.locator("#register-password").get_attribute("type") == "password"

            # Login: invalid email and missing password should be shown beside each field.
            page.goto(base + "/login.html", wait_until="networkidle")
            page.locator("#login-email").fill("not-an-email")
            page.locator("#login-password").fill("")
            page.locator("[data-login-form] button[type=submit]").click()
            assert "email address used" in page.locator('[data-error-for="email"]').inner_text()
            assert "Enter your password" in page.locator('[data-error-for="password"]').inner_text()

            page.locator("#login-email").fill("ayman@example.com")
            page.locator("#login-password").fill("DemoPassword123")
            page.locator("[data-login-form] button[type=submit]").click()
            assert "Sign-in will be connected" in page.locator("[data-form-status]").inner_text()

            # Contact: required fields, email and minimum message length.
            page.goto(base + "/contact.html", wait_until="networkidle")
            page.locator("[data-contact-form] button[type=submit]").click()
            for field in ["name", "email", "topic", "message"]:
                assert not page.locator('[data-error-for="' + field + '"]').is_hidden(), field

            page.locator("#contact-name").fill("Ayman Nasr")
            page.locator("#contact-email").fill("ayman@example.com")
            page.locator("#contact-topic").select_option("product")
            page.locator("#contact-message").fill("Hi, I need help.")
            page.locator("[data-contact-form] button[type=submit]").click()
            assert "at least 20 characters" in page.locator('[data-error-for="message"]').inner_text()

            page.locator("#contact-message").fill("I need more information about the adjustable dumbbells set.")
            page.locator("[data-contact-form] button[type=submit]").click()
            assert "passed client-side validation" in page.locator("[data-form-status]").inner_text()

            # Responsive layouts for all D3 forms at mobile width.
            for path, selector in [
                ("/register.html", "[data-register-form]"),
                ("/login.html", "[data-login-form]"),
                ("/contact.html", "[data-contact-form]")
            ]:
                mobile = browser.new_page(viewport={"width": 390, "height": 844})
                mobile.goto(base + path, wait_until="networkidle")
                assert mobile.locator(selector).is_visible()
                widths = mobile.evaluate("() => ({viewport: document.documentElement.clientWidth, document: document.documentElement.scrollWidth})")
                assert widths["document"] <= widths["viewport"] + 1, (path, widths)
                mobile.close()

            browser.close()
        if errors:
            raise AssertionError("Uncaught JavaScript errors: " + " | ".join(errors))
    finally:
        server.shutdown()
        server.server_close()

    print("PASS: register required-field and email validation")
    print("PASS: password policy, strength indicator and confirmation match")
    print("PASS: terms acceptance and successful register validation")
    print("PASS: show/hide password control")
    print("PASS: login email/password validation and success feedback")
    print("PASS: contact required fields, email and message length validation")
    print("PASS: client-side confirmation without backend claims")
    print("PASS: all D3 forms fit mobile width without horizontal overflow")
    print("PASS: no uncaught JavaScript page errors")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
