"""Browser check for the shelf. Fails if the page throws, a spine is clipped, or a width scrolls sideways."""
import asyncio, functools, http.server, os, threading
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLIPPED = """()=>[...document.querySelectorAll('.sp')].filter(a=>{
  const b=a.querySelector('b'),s=a.querySelector('small'),flat=a.closest('.tumpuk');
  return b.scrollHeight>b.clientHeight+3||b.scrollWidth>b.clientWidth+3||(flat?b.offsetHeight>a.clientHeight+1:s.offsetTop+s.offsetHeight>a.clientHeight+1)
}).map(a=>a.dataset.b)"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


async def main(url):
    errors = []
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for width in (360, 390, 700, 820, 960, 1160, 1440, 1920):
            for scheme in ("light", "dark"):
                context = await browser.new_context(viewport={"width": width, "height": 820}, color_scheme=scheme)
                page = await context.new_page()
                page.on("pageerror", lambda e: errors.append(str(e)))
                await page.goto(url)
                await page.wait_for_timeout(500)
                clipped = await page.evaluate(CLIPPED)
                wide = await page.evaluate("document.documentElement.scrollWidth")
                if clipped:
                    errors.append(f"{width} {scheme}: clipped {clipped}")
                if wide > width:
                    errors.append(f"{width} {scheme}: page is {wide}px wide")
                await context.close()
        page = await browser.new_page(viewport={"width": 1280, "height": 860})
        page.on("pageerror", lambda e: errors.append(str(e)))
        await page.goto(url)
        total = await page.locator(".sp").count()
        for chip in await page.locator("#saring [data-l]").all():
            await chip.click()
            if not await page.locator(".sp").count():
                errors.append("a cabinet filter shows no books")
        await page.locator('#saring [data-l=""]').click()
        await page.locator(".tumpuk .sp").first.click()
        await page.wait_for_timeout(1500)
        if not await page.evaluate("location.hash"):
            errors.append("clicking a spine did not open the book")
        await browser.close()
    print(f"{total} books,", "OK" if not errors else "\n".join(errors))
    return bool(errors)


handler = functools.partial(Quiet, directory=ROOT)
server = http.server.ThreadingHTTPServer(("localhost", 0), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
raise SystemExit(asyncio.run(main(f"http://localhost:{server.server_port}/index.html")))
