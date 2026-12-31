# MakeItEZ

A personal reading archive, shown as a 3D bookshelf. Every idea appears twice on the same spread: an academic paraphrase with an APA citation on the left, and the same idea in everyday Indonesian on the right. The site is in Indonesian.

Right now it holds 195 books and 4,000 ideas, at least 20 per book, in four cabinets: people, work, philosophy and politics, and literature.

## Run it

It is a static site with no dependencies and no build step on the host. `index.html` loads `ideas.json` with `fetch`, so open it through a server:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000. Vercel, Netlify and GitHub Pages can serve the repository root as it is.

## Files

| Path | What it is |
|---|---|
| `index.html`, `ideas.json`, `en.json`, `asli-*.json` | The built site. Do not edit these by hand. |
| `src/page.py` | Builds all of those files from everything below. |
| `src/terjemah.py` | Loads the translations and reports books whose idea count does not match. |
| `src/text/en/*.txt` | English. `situations.txt` holds the situation line of every book; the other files hold ideas as `concept \| academic with @ \| headline \| plain`, in the same order as the Indonesian. |
| `src/text/asli/*.txt` | The academic side in the language each book was written in. `titles.txt` lists the original titles. |
| `src/shell.html`, `src/app.js` | Markup, styles and behaviour. |
| `src/tema.py` | Categories and cabinets. |
| `src/text/buku*.txt` | Books and their ideas, one idea per line. |
| `src/text/first51.js`, `src/text/batch*.txt`, `src/text/patch.txt`, `src/kalau.py` | The first 51 books, in an older format. |
| `tests/shelf.py` | Browser check: page errors, clipped spines, sideways scrolling, filters. |

## Add a book

Append it to a `src/text/buku*.txt` file:

```
=== book-id | theme | Title | Authors | In-text citation
ref APA reference, with <i>italics</i>
kalau The situation in which someone would pick this book
Topic | Academic paraphrase with one @ where the citation goes. | Headline | Plain version | Something small to try
Topic | Academic paraphrase @. | Headline | Plain version
```

Only the first idea has the fifth field. To add ideas to a book that already exists, start a block with `+++ book-id`.

Check the text, then build:

```bash
python3 src/buku.py
python3 src/page.py
```

`buku.py` prints a `BAD` line for each formatting mistake. `page.py` lists headlines that are used twice.

## How the shelf fills itself

`shelf()` in `src/app.js` measures every title, gives each book the thickness its title needs, and fills the case from left to right in category order. A category starts where the last one stopped, marked by a small label on the board. The packing is loosened slightly, with up to two extra objects, until the last row is full. Nothing has to be placed by hand when a book is added.

## Test

```bash
pip install playwright && playwright install chromium
python3 tests/shelf.py
```

## About the text

The academic versions are paraphrases, not quotations. They were written with AI help from articles, publisher pages, official documents and general knowledge of each book, and have not been checked against the books page by page. Check the original before citing.

## Languages

The whole interface switches between Indonesian and English. Book text is translated in stages. A book without an English version falls back to Indonesian and says so on its page.

A book first written in another language also gets a tab with the academic side in that language. That text is a paraphrase too, not a quotation from the original.
