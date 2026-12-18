"""Render the share image from the actual local SVG and typography."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME", "/usr/bin/chromium"),args=["--no-sandbox"])
    page = browser.new_page(viewport={"width":1200,"height":630}, reduced_motion="reduce")
    page.goto(os.getenv("SITE","http://127.0.0.1:3000/"))
    page.wait_for_selector(".hero")
    page.evaluate("""() => {
      const hero=document.querySelector('.hero');
      const logo=document.querySelector('.logo');
      document.body.replaceChildren(hero);
      document.querySelector('.pill').replaceWith(logo);
      document.querySelector('.ctas').remove();
      document.querySelector('.copy p').textContent='Explore Knowledge, Unlock Your Potential.';
    }""")
    page.add_style_tag(content=".hero-content{min-height:630px}.copy h1{margin-block:38px}.copy p{font-size:23px}.scene .saga{width:87%}.logo{font-size:36px}")
    page.evaluate("document.fonts.ready")
    page.screenshot(path="assets/social.jpg", quality=92)
