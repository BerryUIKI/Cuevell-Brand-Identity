from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(channel="msedge")
    p = b.new_page(viewport={"width":1440,"height":1000},color_scheme="light")
    p.set_default_timeout(3000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(Path("index.html").resolve().as_uri())
    p.evaluate("document.fonts.ready")
    p.screenshot(path="light.png")
    p.click("#display .pic")
    assert p.is_visible("#display.single")
    p.click("#views button:last-child")
    assert p.is_visible("#cut")
    p.click("[data-c='batch:1']")
    p.click("[data-c=restore]")
    assert p.input_value("#seed")=="4826"
    assert not errors,errors
    original=p.input_value("#prompt")
    p.click("[data-c=models]")
    p.click("[data-c='select:2']")
    p.click("[data-c=close]")
    assert p.inner_text("#modelName")=="Studio XL"
    p.click("[data-c=expand]")
    p.fill("#draft","  test, prompt  ")
    p.click("[data-c=applyText]")
    assert p.input_value("#prompt")=="  test, prompt  "
    p.click("#modes button:last-child")
    p.click("[data-c='select:1']")
    p.click("[data-c=accept]")
    assert p.is_visible("#factor")
    p.click("[data-c=restore]")
    assert p.input_value("#prompt")==original
    assert not errors,errors
    b.close()
