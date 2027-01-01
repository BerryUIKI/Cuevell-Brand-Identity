from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome")
    page = browser.new_page()
    page.goto(Path("product.html").resolve().as_uri())
    page.emulate_media(media="print")
    page.evaluate("document.fonts.ready")
    assert page.locator("article").count() == 13
    assert page.evaluate("Array.from(document.images).every(img=>img.naturalWidth>0)")
    assert page.evaluate("Array.from(document.querySelectorAll('article')).every(a=>a.scrollHeight<=900)")
    page.pdf(path="Cuevell-Product-Design-System-1.0.pdf", prefer_css_page_size=True, print_background=True)
    browser.close()
