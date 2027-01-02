"""Browser check for the three rooms: the study (non-fiction), the music room (fiction) and the classroom (textbooks).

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


async def classroom(page, expect):
    """The board, the display and the long summaries. Starts and ends in the classroom."""
    display = lambda: page.evaluate("[...document.querySelectorAll('.muk')].map(e=>e.dataset.b)")
    gone = lambda: page.evaluate("[...document.querySelectorAll('.sp')].filter(e=>e.classList.contains('pajang')).map(e=>e.dataset.b).sort()")
    missing = await page.evaluate("[...document.querySelectorAll('.sp')].map(e=>e.dataset.b).filter((b,i,a)=>a.indexOf(b)!==i)")
    expect(not missing, f"twice on the shelf: {missing}")
    areas = await page.evaluate("[...document.querySelectorAll('[data-kat]')].map(e=>e.dataset.kat)")
    expect(len(areas) == 11, f"{len(areas)} areas in the classroom")
    courses, seen = 0, set()
    for area in areas:
        await page.click(f'[data-kat="{area}"]')
        await page.wait_for_timeout(120)
        for number in await page.evaluate("[...document.querySelectorAll('#tulisan [data-mk]')].map(e=>e.dataset.mk)"):
            await page.click(f'[data-mk="{number}"]')
            await page.wait_for_timeout(60)
            shown = await display()
            courses += 1
            seen |= set(shown)
            expect(1 <= len(shown) <= 6 and sorted(shown) == await gone(), f"course {number}: a book on display is still on the shelf")
            out = await page.evaluate("""(()=>{const t=document.querySelector('.tulis'),q=t.getBoundingClientRect();
              return [...t.querySelectorAll('li,h3,.kpr,.inti p')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>q.bottom+3||r.right>q.right+3||r.top<q.top-3}).map(e=>e.textContent.slice(0,40))})()""")
            expect(not out, f"course {number}: runs off the board: {out}")
    expect(courses == 58 and len(seen) == 290, f"{courses} courses show {len(seen)} books")
    # The same label again takes the next course, and no book on the shelf is dimmed
    for area in (areas[0], areas[3]):
        await page.click(f'[data-kat="{areas[1]}"]')
        names, count = [], None
        while count is None or len(names) <= count:
            await page.click(f'[data-kat="{area}"]')
            await page.wait_for_timeout(60)
            count = await page.locator("#tulisan [data-mk]").count()
            names.append(await page.evaluate("document.querySelector('#tabp button').textContent"))
            expect(await page.locator("#buku .redup").count() == 0, f"{area}: books are dimmed")
        expect(len(set(names[:-1])) == count and names[-1] == names[0], f"{area}: pressing the label again gives {names}")
    # My display: five of your own, and a sixth asks which one goes back
    mine = ["understanding-deep-learning", "game-programming-patterns", "linear-algebra-done-right", "code-complete", "sicp"]
    everything = await page.evaluate("[...document.querySelectorAll('.sp')].map(e=>e.dataset.b)")
    mine = [b for b in mine if b in everything]
    mine += [b for b in everything if b not in mine][: 6 - len(mine)]
    for place, book in enumerate(mine):
        await page.evaluate("h=>{location.hash=h}", book)
        await page.wait_for_timeout(700)
        await page.click("[data-pajang]")
        await page.wait_for_timeout(150)
        expect(await page.locator("#tukar button").count() == (5 if place == 5 else 0), f"book {place + 1}: the question which one goes back is wrong")
    await page.locator("#tukar button").first.click()
    await page.wait_for_timeout(200)
    await page.keyboard.press("Escape")
    await page.wait_for_timeout(1200)
    expect(sorted(await display()) == sorted(mine[1:]) == await gone(), f"my display holds {await display()}")
    await page.locator("[data-turun]").first.click()
    await page.wait_for_timeout(500)
    expect(len(await display()) == 4, "a book does not go back to the shelf")
    # The long summary: contents, ruler, a note, saving, and the way back
    await page.evaluate("()=>{location.hash='linear-algebra-done-right'}")
    await page.wait_for_timeout(900)
    await page.click(".ov .key")
    await page.wait_for_selector(".art .bd")
    await page.wait_for_timeout(500)
    expect(await page.evaluate("location.hash") == "#linear-algebra-done-right-1", "Start reading does not open the summary")
    for chapter in (6, 3):
        await page.click(f'.isi2 [data-bab="{chapter}"]')
        await page.wait_for_timeout(1300)
        top = await page.evaluate(f"document.querySelector('#bab{chapter}').getBoundingClientRect().top")
        expect(90 < top < 160, f"chapter {chapter} stands at {top:.0f}px")
        expect(await page.evaluate("document.querySelector('.isi2 a.on').dataset.bab") == str(chapter), f"chapter {chapter} is not marked in the contents")
    expect(await page.evaluate("parseFloat(document.querySelector('#rul i').style.width)") > 3, "the ruler does not fill")
    wide = await page.evaluate("[...document.querySelectorAll('.bdi .rm,.bdi figure,.bdi pre')].filter(e=>e.scrollWidth>e.clientWidth+1).length")
    expect(not wide, f"{wide} formulas or figures are wider than the column")
    await page.click('[data-catat="3"]')
    await page.fill("#notaisi", "A note on a chapter")
    await page.click("#notatutup")
    await page.click(".ak [data-simpan]")
    await page.goto(page.url.split("#")[0] + "#tersimpan")
    await page.wait_for_timeout(900)
    drawer = await page.inner_text("#isi")
    expect("A note on a chapter" in drawer and "Linear Algebra Done Right" in drawer, "the Saved drawer misses the textbook or its note")
    # A book whose text isn't free has a short overview, and both pages say what it is
    await page.evaluate("()=>{location.hash='calculus-stewart'}")
    await page.wait_for_timeout(900)
    expect("Short overview, not a full summary." in await page.inner_text(".rinci"), "the overview of a textbook passes for a summary")
    await page.click(".aksi a.key")
    await page.wait_for_timeout(900)
    text = await page.inner_text(".kep")
    expect("James Stewart" in text and "not a summary of the whole book" in text and "books.google.com" in await page.get_attribute(".dekn a", "href"), "a textbook misses its short overview or its source")
    await page.fill("#q", "algebra")
    await page.wait_for_timeout(1200)
    expect("Linear Algebra Done Right" in await page.inner_text("#isi"), "the search does not find textbooks")
    await page.fill("#q", "")
    await page.evaluate("()=>{location.hash=''}")
    await page.wait_for_timeout(1200)
    if await page.get_attribute("#ruang", "data-ruang") != "ie":
        expect(False, "closing the search left the classroom")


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
                for name, books in (("fiksi", 269), ("ie", 290), ("fiksi", 269), ("non", 192)):
                    before = await page.get_attribute("#ruang", "data-ruang")
                    await page.keyboard.press("ArrowRight" if before == "non" or name == "ie" else "ArrowLeft")
                    await page.wait_for_timeout(300)
                    await page.wait_for_function("!document.querySelector('.lama')")
                    await page.wait_for_timeout(300)
                    room = await page.evaluate(ROOM)
                    where = f"{width} {language} {name}"
                    expect(room["books"] == books, f"{where}: {room['books']} books on the shelves")
                    expect(not room["clipped"], f"{where}: clipped {room['clipped']}")
                    expect(not room["overlap"], f"{where}: labels overlap {room['overlap']}")
                    expect(room["wide"] <= width, f"{where}: page is {room['wide']}px wide")
                    gap = await page.evaluate("document.querySelector('#q').getBoundingClientRect().left-document.querySelector('#papan').getBoundingClientRect().right")
                    expect(gap > 20, f"{where}: the sign is {gap:.0f}px away from the search box")
                    await page.click("#q")
                    await page.wait_for_timeout(300)
                    wide, gap = await page.evaluate("(()=>{const q=document.querySelector('#q').getBoundingClientRect(),p=document.querySelector('#papan');return[q.width,getComputedStyle(p).visibility==='hidden'?99:q.left-p.getBoundingClientRect().right]})()")
                    expect(wide >= 300 and gap > 4, f"{where}: the open search is {wide:.0f}px wide, {gap:.0f}px from the sign")
                    await page.evaluate("document.activeElement.blur()")
                    await page.wait_for_timeout(300)
                    wide = await page.evaluate("document.querySelector('#q').getBoundingClientRect().width")
                    expect(wide < 45, f"{where}: the search does not fold up again")
                    expect(await page.evaluate(SCREEN), f"{where}: the room does not fit one screen")
                longest = await page.evaluate("[...document.querySelectorAll('.sp')].map(e=>[e.getAttribute('aria-label').length,e.dataset.b]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(e=>e[1])")
                for address in [*longest, longest[0] + "-1", "the-setting-sun", "the-setting-sun-5", "human-computer-interaction", "linear-algebra-done-right"]:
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
        expect(await page.get_attribute("#ruang", "data-ruang") == "ie", "the sign does not lead on to the classroom")
        expect(await page.inner_text("#papan") == "Information Eng.", "the sign does not name the classroom")
        expect(await swipe(1100, 500) == "ie", "there is no room to the right of the classroom")
        await classroom(page, expect)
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
        # Every book has a summary now, so take one away to see the plain line
        ids = await page.evaluate("[...document.querySelectorAll('.sp')].map(e=>e.dataset.b)")
        written = open(os.path.join(ROOT, "src/text/ringkas.txt"), encoding="utf8").read()
        expect(ids and all(f"\n{i} | " in written for i in ids), f"books without a summary: {[i for i in ids if f'{chr(10)}{i} | ' not in written]}")

        async def without(route):
            answer = await route.fetch()
            shelf = await answer.json()
            del shelf["dithyrambs"]["s"]
            await route.fulfill(response=answer, json=shelf)
        await page.route("**/data/en-nietzsche.json*", without)
        await page.goto(url + "#dithyrambs-2")
        await page.reload()
        await page.wait_for_timeout(1500)
        expect(await page.inner_text(".hpkosong") == "Summary not available yet.", "a book without a summary does not say so")
        await page.unroute("**/data/en-nietzsche.json*")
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
        covers = open(os.path.join(ROOT, "src/text/sampul.txt"), encoding="utf8").read()
        known = re.findall(r"(?m)^([\w-]+) \| (\d+) \|", covers)
        elsewhere = {k[0]: (b, k) for b, k in re.findall(r"(?m)^([\w-]+) \| ([gmk]:\S+) \|", covers)}
        GAGAL = f"/{known[1][1]}-"
        drawn = next(b for b in await page.evaluate("[...document.querySelectorAll('.sp')].map(e=>e.dataset.b)") if f"\n{b} |" not in covers)
        await page.route(re.compile(r"^https://(covers\.openlibrary\.org|books\.google\.com|image\.gramedia\.net|marjinkiri\.id)/"), cover)
        await page.goto(url)
        await page.wait_for_timeout(900)
        expect(not asked, "a cover was asked for before a book was picked up")
        for book, shown in ((known[0][0], 1), (known[1][0], 0), (drawn, 0)):
            await page.goto(url + f"#{book}")
            await page.wait_for_timeout(1500)
            expect(await page.locator("#tempat .smp.on").count() == shown, f"{book} {'does not show' if shown else 'shows'} a real cover")
            expect(await page.locator("#tempat .dp b").count() == 1, f"{book} has no drawn cover underneath")
        expect(all(known[k][1] in " ".join(asked) for k in (0, 1)) and len({u for u in asked}) == 2, f"covers asked for: {sorted(set(asked))}")
        # The other three places a cover can come from, each with its own credit
        for place, name in (("g", "Google Books"), ("m", "Gramedia"), ("k", "Marjin Kiri")):
            book, where = elsewhere[place]
            await page.goto(url + f"#{book}")
            await page.wait_for_timeout(1500)
            expect(await page.locator("#tempat .smp.on").count() == 1, f"{book} does not show its cover from {name}")
            expect(where[2:] in asked[-1] and name in await page.inner_text("#asalsampul"), f"{book} asked for {asked[-1]} or does not name {name}")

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
