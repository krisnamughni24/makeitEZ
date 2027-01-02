"""Browser check for the two rooms: the study (non-fiction) and the music room (fiction).

Fails if the page throws, a book is missing, a spine is clipped, two shelf labels overlap, the room, the overview
or the workbench does not fit one screen, a page of the open book overflows, the first visit
downloads too much, or one of the main paths stops working.
"""
import asyncio, base64, functools, http.server, os, re, threading
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOM = """()=>{
  const clipped=[...document.querySelectorAll('.sp')].filter(a=>[...a.querySelectorAll('*')]
    .some(x=>x.scrollWidth>x.clientWidth+2&&getComputedStyle(x).overflow!=='visible')).map(a=>a.dataset.b);
  const labels=[...document.querySelectorAll('[data-kat]')].map(e=>[e.textContent,e.getBoundingClientRect()]),overlap=[];
  labels.forEach(([a,r],i)=>labels.slice(i+1).forEach(([b,s])=>{
    if(r.left<s.right&&s.left<r.right&&r.top<s.bottom&&s.top<r.bottom)overlap.push(a+' / '+b)}));
  return {clipped,overlap,books:document.querySelectorAll('.sp').length,wide:document.documentElement.scrollWidth}}"""
SCREEN = """()=>{const e=document.documentElement,o=document.querySelector('.ov'),r=o&&o.querySelector('.rinci').getBoundingClientRect(),
  s=document.querySelector('#skala').getBoundingClientRect(),v=document.body.dataset.v;
  return e.scrollHeight<=innerHeight&&(!r||(r.top>=66&&r.bottom<=innerHeight))&&(v!=='rak'||(Math.abs(s.bottom-innerHeight)<2&&Math.abs(s.width-innerWidth)<2))}"""
PAGES = """()=>[...document.querySelectorAll('#kitab>.hal .isi')].filter(b=>b.scrollHeight>b.clientHeight+1).length"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


async def main(url):
    errors = []

    def expect(ok, message):
        if not ok:
            errors.append(message)

    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for width, height in ((800, 900), (1024, 768), (1180, 820), (1366, 641), (1440, 900), (1920, 600), (1920, 1080)):
            page = await browser.new_page(viewport={"width": width, "height": height})
            page.on("pageerror", lambda e: errors.append(str(e)))
            await page.goto(url)
            await page.wait_for_timeout(1500)
            for language in ("en",):
                for name, books in (("fiksi", 226), ("non", 192)):
                    await page.keyboard.press("ArrowRight" if name == "fiksi" else "ArrowLeft")
                    await page.wait_for_timeout(300)
                    await page.wait_for_function("!document.querySelector('.lama')")
                    await page.wait_for_timeout(300)
                    room = await page.evaluate(ROOM)
                    where = f"{width} {language} {name}"
                    expect(room["books"] == books, f"{where}: {room['books']} books on the shelves")
                    expect(not room["clipped"], f"{where}: clipped {room['clipped']}")
                    expect(not room["overlap"], f"{where}: labels overlap {room['overlap']}")
                    expect(room["wide"] <= width, f"{where}: page is {room['wide']}px wide")
                    expect(await page.evaluate(SCREEN), f"{where}: the room does not fit one screen")
                longest = await page.evaluate("[...document.querySelectorAll('.sp')].map(e=>[e.getAttribute('aria-label').length,e.dataset.b]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(e=>e[1])")
                for address in [*longest, longest[0] + "-1", "the-setting-sun", "the-setting-sun-5"]:
                    await page.evaluate("h=>{location.hash=h}", address)
                    await page.wait_for_timeout(700)
                    expect(await page.evaluate(SCREEN), f"{where}: #{address} does not fit one screen")
                await page.evaluate("()=>{location.hash=''}")
                await page.wait_for_timeout(900)
            await page.close()

        page = await browser.new_page(viewport={"width": 1440, "height": 900})
        page.on("pageerror", lambda e: errors.append(str(e)))
        address = lambda: page.evaluate("location.hash")
        await page.goto(url)
        await page.wait_for_timeout(1500)
        expect(await page.evaluate("document.documentElement.lang") == "en", "English is not the default")
        texts = await page.evaluate("performance.getEntriesByType('resource').filter(r=>r.name.includes('/data/')).map(r=>r.name)")
        expect(len(texts) <= 2, f"the first visit fetched {len(texts)} text files")
        await page.click("[data-saklar]")
        expect(await page.evaluate("document.documentElement.dataset.lampu") == "off", "the lamp does not switch off")
        await page.click("[data-saklar]")

        await page.click("#penuh")
        await page.wait_for_timeout(600)
        expect(await page.evaluate("!!document.fullscreenElement"), "full screen does not open")
        await page.click("#penuh")
        await page.wait_for_timeout(600)
        expect(not await page.evaluate("!!document.fullscreenElement"), "full screen does not close")

        async def swipe(start, end):
            await page.mouse.move(start, 500)
            await page.mouse.down()
            for step in range(1, 13):
                await page.mouse.move(start + (end - start) * step / 12, 500)
                await page.wait_for_timeout(40)
            await page.mouse.up()
            await page.wait_for_timeout(1000)
            return await page.get_attribute("#ruang", "data-ruang")

        expect(await swipe(900, 760) == "non", "a short pull should fall back to the same room")
        expect(await swipe(500, 1100) == "non", "there is no room to the left of non-fiction")
        expect(await swipe(1100, 500) == "fiksi", "a swipe to the left does not lead to the music room")
        expect(await address() == "", "a swipe that starts on a book opened the book")
        expect(await swipe(500, 1100) == "non", "a swipe to the right does not lead back to the study")
        await page.click("#papan")
        await page.wait_for_timeout(1200)
        expect(await page.get_attribute("#ruang", "data-ruang") == "fiksi", "the sign does not lead to the music room")
        expect(await page.inner_text("#papan") == "Fiction", "the sign does not name the music room")
        await page.click("#papan")
        await page.wait_for_timeout(1200)
        expect(await page.get_attribute("#ruang", "data-ruang") == "non", "the sign does not lead back to the study")
        await page.mouse.move(700, 500)
        await page.mouse.wheel(120, 0)
        await page.wait_for_timeout(1200)
        expect(await page.locator("#skala").count() == 1, "the old room is still there after the walk")
        await page.click('.sp[data-b="the-setting-sun"]')
        await page.wait_for_timeout(1800)
        expect(await page.locator(".ov .key").count() == 1, "clicking a spine did not open the overview")
        await page.click(".ov .key")
        await page.wait_for_timeout(1800)
        for _ in range(3):
            await page.click("#next")
            await page.wait_for_timeout(1000)
            expect(not await page.evaluate(PAGES), f"text overflows at {await address()}")
        expect(await address() == "#the-setting-sun-4", f"three pages on is {await address()}")
        # The phone: a summary where there is one, a plain line where there is none, and the same over a page turn
        expect("Kazuko" in await page.inner_text(".hpisi"), "the summary of The Setting Sun is missing")
        expect(await page.inner_text(".hpkaki") == "Main source: New Directions" and await page.get_attribute(".hpkaki a", "href") == "https://www.ndbooks.com/book/the-setting-sun/", "the summary does not name its source")
        await page.goto(url + "#arus-balik-2")
        await page.wait_for_selector(".hpkaki")
        expect((await page.inner_text(".hpkaki")).startswith("Background: Ensiklopedia Sastra Indonesia"), "a page about the author is not marked as background")
        await page.goto(url + "#dithyrambs-2")
        await page.wait_for_timeout(1500)
        expect(await page.inner_text(".hpkosong") == "Summary not available yet.", "a book without a summary does not say so")
        await page.goto(url + "#nudge-3")
        await page.wait_for_timeout(1500)
        expect("choice architect" in await page.inner_text(".hpisi"), "the summary of Nudge is missing")
        expect(await page.get_attribute(".hpkaki a", "href") == "https://www.f15library.com/books/nudge", "the summary links to the wrong page")
        expect(await page.evaluate("(()=>{const e=document.querySelector('.hpisi');e.scrollTop=1e4;const a=e.querySelector('a').getBoundingClientRect(),f=document.querySelector('.hptutup').getBoundingClientRect();return a.bottom<=f.top+4})()"), "the end of the summary stays under the fade")
        await page.goto(url + "#nudge")
        await page.wait_for_timeout(1200)
        expect(await page.inner_text(".ov .key") == "Start reading" and await page.get_attribute(".ov .key", "href") == "#nudge-1", "a book that was opened before does not start at the beginning")
        await page.goto(url + "#the-setting-sun-4")
        await page.wait_for_timeout(1500)
        await page.click("[data-asli]")
        await page.wait_for_timeout(900)
        expect(await page.locator('#kitab .ak[lang="ja"]').count() == 1, "the Japanese text did not open")
        await page.click("#catbtn")
        await page.fill("#notaisi", "A test note")
        await page.click("#notatutup")
        await page.click("#simpanbtn")
        await page.goto(url + "#tersimpan")
        await page.wait_for_timeout(1200)
        expect("A test note" in await page.inner_text("#isi"), "the note is missing from the Saved drawer")

        # Real covers: nothing is asked for before a book is picked up; a cover that fails leaves the drawn one
        asked = []
        dot = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAEYAAABjCAIAAACpLeFWAAAAcUlEQVR42u3PMQ0AMAgAMJgTbhyifip4SOugOV1xy4tzlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlJSUlFZ8AHgBjP/JpGcAAAAASUVORK5CYII=")

        async def cover(request):
            asked.append(request.request.url)
            if GAGAL in request.request.url:
                await request.abort()
            else:
                await request.fulfill(body=dot, content_type="image/png")
        known = re.findall(r"(?m)^([\w-]+) \| (\d+) \|", open(os.path.join(ROOT, "src/text/sampul.txt"), encoding="utf8").read())
        GAGAL = f"/{known[1][1]}-"
        drawn = next(b for b in await page.evaluate("[...document.querySelectorAll('.sp')].map(e=>e.dataset.b)") if b not in dict(known))
        await page.route("**://covers.openlibrary.org/**", cover)
        await page.goto(url)
        await page.wait_for_timeout(900)
        expect(not asked, "a cover was asked for before a book was picked up")
        for book, shown in ((known[0][0], 1), (known[1][0], 0), (drawn, 0)):
            await page.goto(url + f"#{book}")
            await page.wait_for_timeout(1500)
            expect(await page.locator("#tempat .smp.on").count() == shown, f"{book} {'does not show' if shown else 'shows'} a real cover")
            expect(await page.locator("#tempat .dp b").count() == 1, f"{book} has no drawn cover underneath")
        expect(all(known[k][1] in " ".join(asked) for k in (0, 1)) and len({u for u in asked}) == 2, f"covers asked for: {sorted(set(asked))}")

        # The key numbers stay readable in the longest book
        for idea in (1, 6, 36, 40):
            await page.goto(url + f"#amba-{idea}")
            await page.wait_for_timeout(1500)
            numbers = await page.evaluate("[...document.querySelectorAll('.led span')].map(e=>{const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect();return[+e.textContent,q.left,q.right]})")
            expect(len(numbers) > 6 and idea in [n[0] for n in numbers], f"idea {idea} of Amba shows {len(numbers)} key numbers")
            expect(all(a[2] + 2 < b[1] for a, b in zip(numbers, numbers[1:])), f"key numbers touch on idea {idea} of Amba")

        await page.goto(url + "#sumber")
        await page.wait_for_timeout(1200)
        references = await page.evaluate("[...document.querySelectorAll('.pustaka li')].map(e=>{const c=e.cloneNode(true);c.querySelectorAll('i,a').forEach(x=>x.remove());return c.textContent})")
        leftovers = [r for r in references if re.search(r"\b(terbit|[Dd]alam|hlm|Jil|Penerj|ditulis|[Dd]isusun|sampai|Naskah|Kepengarangan|oleh|dan)\b", r)]
        expect(references and not leftovers, f"Indonesian words in the English references: {leftovers[:3]}")

        await page.fill("#q", "pulang")
        await page.wait_for_timeout(1500)
        cards = await page.evaluate("[...document.querySelectorAll('.punggung a')].map(a => a.innerText)")
        expect([c.split("\n")[0] for c in cards[:2]] == ["Pulang", "Pulang"], "title matches do not come first")
        expect("Chudori" in cards[0] and "Tere Liye" in cards[1], "two books with one title do not name their authors")
        for words in ("Dazai", "斜陽", "Prince"):
            await page.fill("#q", words)
            await page.wait_for_timeout(1200)
            expect("Looking for" not in await page.inner_text("#isi"), f"the search for {words} never finished")
            expect(await page.locator("#isi a").count() > 1, f"nothing found for {words}")
        # A result opens its page; closing it leads back to the same place in the results
        await page.evaluate("document.querySelectorAll('.ide .dari a')[9].scrollIntoView({block:'center'})")
        place = await page.evaluate("[Math.round(scrollY), document.querySelectorAll('.ide .dari a')[9].hash]")
        for way in ("close", "escape", "browser"):
            await page.locator(".ide .dari a").nth(9).click()
            await page.wait_for_timeout(1300)
            expect(await address() == place[1], f"the tenth result opened {await address()}")
            if way == "close":
                await page.click(".tk2")
            elif way == "escape":
                await page.keyboard.press("Escape")
            else:
                await page.go_back()
            await page.wait_for_timeout(900)
            back = await page.evaluate("[document.querySelector('#q').value, Math.round(scrollY)]")
            expect(back == ["Prince", place[0]], f"{way}: back from a result at {back}, not at {place[0]}")
        await page.fill("#q", "")
        await page.goto(url + "#grit-1")
        await page.wait_for_timeout(1200)
        for _ in range(6):
            await page.keyboard.press("ArrowRight")
        await page.wait_for_timeout(1200)
        shown = await page.evaluate("[location.hash, document.querySelector('#kitab .hal.ki .kk span').textContent, document.querySelectorAll('.lipat').length]")
        expect(shown == ["#grit-7", "7", 0], f"six quick presses lead to {shown}")
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(900)
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(1500)
        expect(await page.evaluate("document.activeElement.dataset.b") == "grit", "the focus does not return to the book on the shelf")
        await page.goto(url + "#")
        await page.wait_for_timeout(900)
        await page.click("#oyenbtn")
        await page.wait_for_timeout(6500)
        expect(await page.locator(".ov").count() == 1, "Oyen did not bring a book")
        await page.goto(url + "#grit")
        await page.wait_for_timeout(900)
        expect(await page.get_attribute("#ruang", "data-ruang") == "non", "a non-fiction book opened in the music room")
        await browser.close()
    print("OK" if not errors else "\n".join(errors))
    return bool(errors)


handler = functools.partial(Quiet, directory=ROOT)
server = http.server.ThreadingHTTPServer(("localhost", 0), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
raise SystemExit(asyncio.run(main(f"http://localhost:{server.server_port}/index.html")))
