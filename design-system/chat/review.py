from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    page = browser.new_page(viewport={"width":1440,"height":1000},color_scheme="light")
    page.set_default_timeout(3000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(Path("index.html").resolve().as_uri())
    page.evaluate("document.fonts.ready")
    page.screenshot(path="light.png")
    page.click(".top [data-a=right]")
    assert not page.is_visible("#results")
    page.click(".top [data-a=right]")
    page.click("#history [data-a='chat:1']")
    assert page.locator(".batch button").count()==1
    assert not errors, errors
    browser.close()
