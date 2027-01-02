<img src="icon.svg" width="96" height="96" alt="">

# MakeItEZ

A personal reading archive, shown as three rooms with teak shelves: a study around the desk of a hardware, robotics and IoT engineer for non-fiction, a music room next door for fiction, and a classroom with textbooks on information engineering. In the first two rooms every idea appears twice on the same spread: an academic paraphrase with an APA citation on the left, and the same idea in plain words on the right. In the classroom a book opens as one long summary.

The study and the music room hold 461 books and 9,710 ideas, at least 20 per book. The classroom holds 290 textbooks for 58 courses. The site is in English. Books first written in another language, Indonesian included, can show that text too.

The room is made for computers and for tablets held sideways, and it always fits one screen without scrolling. Smaller windows get a short message instead.

## Around the rooms

- The three rooms lie side by side: non-fiction, fiction, Information Engineering. The sign on the top beam names the room you are in. Press it to walk to the next one, or swipe left and right. A finger, the mouse, two fingers on a trackpad and the left and right arrow keys all work, and a short pull falls back. A book always opens in the room it belongs to.
- Pick a book and it floats out for an overview in front of the blurred room. Start reading always opens the first idea: the site does not keep track of what you have opened.
- The open book lies on a workbench. The breadboard has one LED per idea, and in the music room it is a piano with one key per idea. The arrow keys turn the pages.
- The phone shows a short summary of the open book. Every one of the 461 books has one, each with a link to its main source.
- The espresso cup opens a note on the current idea. Notes and saved ideas are kept in the red Saved drawer, in the browser's own storage.
- The button at the right end of the top beam opens the room in full screen.
- The switch turns the lamp on for day and off for night.
- Press Oyen the cat and he fetches a random book. In the study he drives his rover to the shelf and rides the scissor lift up; in the music room he goes on a flying carpet, and in the classroom on a paper plane. Press again to skip the ride.
- In the non-fiction and fiction rooms a category label on the shelf highlights the books of that category.
- The magnifier on the top beam opens into a search box. It takes a title, an author, a situation or any words from an idea. Closing a book that was opened from the results, or from the Saved drawer, leads back to the same place in that list.

## The classroom

- The blackboard lists the courses of one area with a drawing of the key idea. Press a course and its books (at most five) come off the shelf onto the display under the board. Press a label on the shelf to see the courses of that area, and press it again for the next course.
- My display holds five books of your own choice. Put on display is in the overview of every textbook; with five on it already, you choose which one goes back.
- A book that several courses use stands on the shelf once, and a book on display has left its place, so nothing is there twice.
- Start reading opens a long summary: the chapters on the left, key terms in the margin, drawings and formulas in the text, and a ruler under the header that fills up as you read. Each chapter can have a note.
- A long summary is only written when the full text of the book is free to read, and it is checked against that text. The other 229 textbooks have a short overview, and the page says so. For some courses an open textbook that was not on the owner's list was added for this, as the last book of the course. Sixty-one are ready, so every course has at least one: *Linear Algebra Done Right*, *Calculus* (Strang), *Elementary Differential Equations*, *Discrete Mathematics: An Open Introduction*, *Scientific Computing*, *Introduction to Probability* (Grinstead and Snell), *Light and Matter*, *Guide to the Expression of Uncertainty in Measurement*, *Think DSP*, *OpenIntro Statistics*, *Modeling and Simulation in Python*, *Think Python*, *Blueprints*, *Algorithms*, *Operating Systems: Three Easy Pieces*, *Dive into Systems*, *Computer Networks: A Systems Approach*, *Distributed Systems: For Fun and Profit*, *The Datacenter as a Computer*, *Embedded System Design*, *Artificial Intelligence: Foundations of Computational Agents*, *Dive into Deep Learning*, *Natural Language Processing with Python*, *Software Engineering at Google*, *Test-Driven Development with Python*, *The Architecture of Open Source Applications*, *Site Reliability Engineering*, *NASA Systems Engineering Handbook*, *Shape Up*, *97 Things Every Programmer Should Know*, *Eloquent JavaScript*, *Fluttered*, *Game Programming Patterns*, *Security Engineering*, *Web Security Testing Guide*, *Guide to Integrating Forensic Techniques into Incident Response*, *Mastering Bitcoin*, *Data Mining and Machine Learning*, *Readings in Database Systems*, *Data Engineering for Data Science*, *Decision Support Systems*, *Enterprise Integration Patterns*, *Introduction to Human-Computer Interaction*, *Fundamentals of Data Visualization*, *Democratizing Innovation*, *Digital Transformation in Norwegian Enterprises*, *Information Systems*, *Computer Vision: Models, Learning, and Inference*, *Debates in the Digital Humanities*, *Sustainability: A Comprehensive Foundation*, *Humanitarian Engineering*, *Social Science Research*, *The Research Methods Knowledge Base*, *Code and Other Laws of Cyberspace*, *Deep Learning*, *Understanding Deep Learning*, *Speech and Language Processing* (the draft of the third edition), *Mastering Ethereum*, *How to Design Programs*, *The Wealth of Networks* and *Digital_Humanities*.

## Run it

It is a static site with no dependencies and no build step on the host. `index.html` loads the texts in `data/` with `fetch`, so open it through a server:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000. Vercel, Netlify and GitHub Pages can serve the repository root as it is. `.vercelignore` keeps the sources and tests out of the Vercel copy.

## Files

| Path | What it is |
|---|---|
| `index.html`, `data/*.json` | The built site. Do not edit these by hand. |
| `icon.svg`, `icon-32.png`, `icon-180.png` | The logo: EZ on a stroke of green highlighter. The SVG and the small PNG are for browser tabs, the 180 px one for a tablet home screen. |
| `src/page.py` | Builds `index.html` and `data/` from everything below. |
| `src/terjemah.py` | Loads the translations and reports books whose idea count does not match. |
| `src/text/en/*.txt` | English. `situations.txt` holds the situation line of every book; the other files hold ideas as `concept \| academic with @ \| headline \| plain`, in the same order as the Indonesian. |
| `src/text/asli/*.txt` | The academic side in the language each book was written in. `titles.txt` lists the original titles. |
| `src/shell.html`, `src/style.css` | Markup and styles. |
| `src/core.js` | Data, languages, saved state and small helpers. |
| `src/art.js` | Drawings: Oyen, the robot arm, the tools and the lamp. |
| `src/musik.js` | Drawings for the music room: everything on and around the music desk. |
| `src/room.js` | The rooms: how the books are placed, and the two desks. |
| `src/oyen.js` | Oyen's ride to a random book, by rover or by carpet. |
| `src/bench.js` | The open book, its controls and the notes. |
| `src/hp.js` | The phone with the book's summary. |
| `src/text/ringkas.txt`, `src/ringkas.py` | The summaries, one line per book as `id \| source \| summary`, and the script that checks them. |
| `src/ie.js`, `src/papan.js` | The classroom: blackboard, display and overview of a textbook, and the 58 chalk drawings. |
| `src/artikel.js`, `src/artikel.py`, `src/rumus.mjs` | The long summary page, the script that builds it from text, and the one that turns formulas into MathML. |
| `src/text/kuliah.txt`, `src/kuliah.py` | Areas, courses and textbooks, and the script that checks them. |
| `src/text/artikel/` | The long summaries and their drawings, one text file per book. |
| `src/text/gambaran.txt`, `src/gambaran.py` | The short overviews of the other textbooks, one line per book as `id \| source \| overview`, and the script that checks them. |
| `src/app.js` | Overview, lists, search, addresses and events. |
| `src/tema.py` | The 11 categories readers see, and the small groups behind them that name the data files. |
| `src/text/buku*.txt` | Books and their ideas, one idea per line. |
| `src/text/first51.js`, `src/text/batch*.txt`, `src/text/patch.txt`, `src/kalau.py` | The first 51 books, in an older format. |
| `tests/shelf.py` | Browser check: page errors, clipped spines, overlapping labels, views that do not fit one screen, text that overflows a page, and the main paths. |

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

## Add a textbook or a long summary

Textbooks are in `src/text/kuliah.txt`. Under an area (`@ name | colour`) comes a course (`= course | headline for the board | formula | drawing`), and under the course its books:

```
book-id | Title | Authors | year | edition | publisher | place of the cover | colour of the edge | short title for the spine
+ book-id
```

The second form is for a book that another course already lists. The build stops when a title with the same authors is listed twice.

A long summary is `src/text/artikel/<book-id>.txt`:

```
# A note for whoever edits this, not shown
dek One sentence under the title, with a **highlighted** part
sumber https://where-the-book-is-free | Sentence in front of the link:

## 1 Chapter title
:: Term | Its meaning, shown in the margin
A paragraph with $inline math$, `code` and **highlighter**.
> An academic sentence with a citation.
$$ a formula on its own line
! drawing.svg | **Figure 1.** Caption
```

Formulas need Node and KaTeX, but only when a new one appears: the results are kept in `rumus.json`. Point `KATEX` to a folder that has `node_modules/katex`.

## How the shelf fills itself

`susun()` in `src/room.js` measures every title, gives each book the thickness its title needs, and fills the bays in category order. A category starts where the last one stopped, marked by a small label on the board. Nothing has to be placed by hand when a book is added. Categories marked `sastra` in `src/tema.py` go to the music room, all others to the study. `ukur()` sets the scale from the height of the window and widens the side shelves until they reach its edges. Narrow windows get one or two extra rows, so the spines stay readable.

## How it stays light

- `index.html` holds the rooms and a short record per book. The ideas are in `data/`, one file per group (a subject or a few authors) and language (`en-`, `id-`, and `asli-` for the original language). A file is fetched the first time one of its books is opened, hovered or shown on the desk. The search box fetches the rest when you click into it.
- The shelves look 3D but are drawn flat. `room.js` works out the perspective of every bay and book and draws the sides and paper tops as plain shapes, so the browser handles about twenty layers. Real CSS 3D needed about a thousand.
- Only the floating book in the overview is real CSS 3D.

## Test

```bash
python3 tests/duplicates.py
python3 tests/citations.py
pip install playwright && playwright install chromium
python3 tests/shelf.py
```

The first two read the built data: no idea twice, and every citation the same in each language and in line with its reference. The last one opens the three rooms at seven screen sizes and walks through the main paths.

## About the text

Every idea should carry something the book itself says: a claim, a line of dialogue or a remark by the narrator. Plot summary does not belong here. For the 31 Meiji and Taishō works the lines were taken from the full text at Aozora Bunko, and the Japanese page shows the original sentence between 「 」 (*Before the Dawn* is paraphrased, since it is newer). The five Dostoevsky and four Tolstoy books were done the same way from the Russian texts at lib.ru, with the original between « ». The four Kafka novels and stories and three of the Hesse novels quote the German texts at Project Gutenberg and Projekt Gutenberg-DE between „ “. The seven Dazai books, three by Hayashi Fumiko, six by Tanizaki and Yoshikawa's *Musashi* follow the Aozora texts too, but are paraphrased because they are newer (*Naomi*, from 1925, quotes some sentences). Mishima, Camus, Sartre, Beauvoir, Rand and *The Glass Bead Game* are still in copyright: each idea paraphrases a known line, without the full text at hand, so check those before citing. The same goes for the 23 newer Japanese novels (Kawabata, Endō, Abe, Haruki Murakami, Yoshimoto, Ogawa, Murata, Kawakami Mieko, Higashino and Kawamura): their ideas paraphrase lines quoted in open-access studies and other widely known lines, and the Japanese page is a paraphrase as well.

The Chinese shelf starts with 34 older works, from the *Tao Te Ching* to Lu Xun. Each idea follows one passage, and the Chinese page quotes it between “ ” in simplified characters. The quotations were checked by a script against open text collections (NiuTrans/Classical-Modern and chinese-poetry for the classics and poems, plain-text editions of the Ming and Qing novels, and a public collection of Lu Xun, all on GitHub). Where editions differ the better-known reading is used. Single poems do not make a book of their own here: they sit in one volume per poet, so *Quiet Night Thought* is in *Selected Poems of Li Bai*. *The Way and Its Power* is Arthur Waley's translation of the *Tao Te Ching*, so both titles share one book.

Another 26 Chinese books run from Lao She to Liu Cixin and Jin Yong. *Rickshaw Boy*, *Teahouse*, *Cat Country* and *Miss Sophie's Diary* were checked against their texts. The other 22 are still in copyright (Ba Jin, Shen Congwen, Qian Zhongshu, Eileen Chang, Yu Hua, Liu Cixin, Han Shaogong, Chen Zhongshi, Jin Yong and Gu Long): each idea paraphrases a well-known line, without the full text at hand, and the Chinese page is a paraphrase as well. Check those before citing.

The Indonesian fiction was redone the same way. *Sitti Nurbaya* and *Salah Asuhan* follow the texts on archive.org (the second one is a scan, so a word may be misread), and *Judar Bersaudara* follows the Arabian Nights tale it retells, in Burton's translation. For the others no full text was at hand: each idea paraphrases a line of dialogue or narration that published open-access studies quote from the novel, plus some widely quoted lines. *Ikan-Ikan Hiu, Ido, Homa* and *La Hami* follow open-access studies that quote or report the novels line by line. *Cerita dari Jakarta* uses lines quoted in reviews, articles and search excerpts, except for its first and last entries, which are about the collection as a whole. Books for which no quoted lines could be found were left out.

The 71 contemporary Indonesian novels (Leila S. Chudori, Eka Kurniawan, Laksmi Pamuntjak, Okky Madasari, Ayu Utami, Dee Lestari, Andrea Hirata, Ahmad Fuadi, Ziggy Zezsyazeoviennazabrizkie, Tere Liye, Yusi Avianto Pareanom, Mahfud Ikhwan, Ratih Kumala, Intan Paramaditha, Dian Purnomo, Pidi Baiq, Seno Gumira Ajidarma and Ida Fitri) are in copyright, and no full text was at hand. Each idea paraphrases a line that readers have quoted from the novel on Goodreads, read there in the original wording. *Guru Aini*, *Maryam*, *Kambing dan Hujan*, *Namaku Alam*, *Bilangan Fu*, *Perempuan yang Menangis kepada Bulan Hitam*, *Kerumunan Terakhir*, *86*, *Kita Pergi Hari Ini*, *Rapijali*, *Malam Seribu Jahanam*, *Lelaki Harimau*, *Gadis Kretek*, *Nadira*, *Mata di Tanah Melus*, *Dawuk*, *Kronik Betawi*, *Tabula Rasa*, *Wesel Pos*, *Brianna dan Bottomwise*, *Ancika*, *Paya Nie*, *Matahari*, *Bintang*, *Komet* and *Supernova: Akar*, nearly all of *Entrok* and *Gentayangan* and part of *Sepotong Senja untuk Pacarku*, *Dilan 1990*, *Dilan 1991*, *Milea*, *Ranah 3 Warna*, *Manjali dan Cakrabirawa*, *O*, *Bumi*, *Aroma Karsa*, *Seperti Dendam, Rindu Harus Dibayar Tuntas*, *Supernova: Petir*, *Larung*, *Sebelas Patriot*, *Aruna dan Lidahnya*, *Raden Mandasia Si Pencuri Daging Sapi*, *Di Tanah Lada*, *Hujan*, *Sang Pemimpi*, *Edensor*, *Maryamah Karpov*, *Padang Bulan*, *Cinta di Dalam Gelas*, *Orang-Orang Biasa*, *Lalita* and *Maya* use lines quoted in open-access studies and reviews of those novels, most of them with page numbers (the studies were found through OpenAlex). Quotes picked by readers on Goodreads can contain small errors and carry no page numbers, so check the book before citing.

The non-fiction shelves got the same check: about 130 ideas that only reported an event or talked about the book were replaced by claims the books make, in every language they are shown in. Books that misled their readers (the Soviet textbooks above all) state their own claims on the academic side, and the plain side says what they left out. Biographies and memoirs still contain life events, since those are their subject.

No idea should appear twice. `python3 tests/duplicates.py` stops on a repeated book, reference, topic, headline or sentence in any language. It compares text, so two books that say the same thing in different words still need a reader: when that happens the idea stays with the book it is best known from, and the other book gets a different claim of its own.

The other academic versions are paraphrases, not quotations. They were written with AI help from articles, publisher pages, official documents and general knowledge of each book, and have not been checked against the books page by page. Check the original before citing.

The textbooks and courses come from the owner's own reading list. Years, editions and publishers come from Open Library and general knowledge and were not each checked against the book, so look at the title page before citing. Three pairs on the list turned out to be one book and share a place: *Distributed Systems: Principles and Paradigms* is an earlier edition of *Distributed Systems*, *Decision Support Systems and Intelligent Systems* of *Decision Support and Business Intelligence Systems*, and *Designing Science Research* is the article *Design Science in Information Systems Research*. The long summaries were written with AI help from the full texts.

## About the covers

Most real covers come from [Open Library](https://openlibrary.org). Where it had none, they come from Google Books, from the Indonesian bookshop Gramedia or from the publisher Marjin Kiri. They are loaded straight from there, one at a time when a book is picked up, and five at a time for the display in the classroom. No cover image is kept in this repository: `src/text/sampul.txt` and `src/text/kuliah.txt` hold only the place of the cover and the colour of the binding edge, which the spine on the shelf wears. The covers belong to their publishers and designers. The edition shown may differ from the one cited.

431 of the 461 books in the first two rooms and 279 of the 290 textbooks have one. A bare number in those lists is an Open Library cover, `g:` a Google Books volume, `m:` a picture at Gramedia and `k:` one at Marjin Kiri. A few show an older title or the English translation, such as *9 dari Nadira* for *Nadira* and *The Weaverbirds* for *Burung-Burung Manyar*. Each was looked at before it went on the list: title-page scans, blank cloth, study guides and covers of other books were left out. A book without one, a computer that is offline or a host that blocks outside images gets the cover drawn by the site.

## About the summaries

The summaries on the phone were written for this site, in English and with AI help. Each one names its main source and links to it:

- 378 name a publisher, a reference work, a study or the text itself: the Ensiklopedia Sastra Indonesia of Badan Bahasa, the Stanford Encyclopedia of Philosophy, Encyclopedia.com (Gale), ChinaKnowledge, the Marxists Internet Archive, Aozora Bunko, Project Gutenberg, and the pages of publishers such as Penguin Random House, New Directions, Macmillan, Princeton, Columbia, Routledge, Pearson and Gramedia. Details that the source page leaves out come from general knowledge of the book, so check those before citing.
- Some of these say "Background" and not "Main source". There no good page about the book itself was found, and the link leads to a page about the author. In `ringkas.txt` the source of these starts with `~`.
- 83 belong to books that [F15 Library](https://www.f15library.com) also covers, and link to its longer version in Indonesian. Nothing was copied or translated from that site: its terms ask not to republish its texts, so only the list of books it covers was used.

To add one, append a line to `src/text/ringkas.txt` (45 to 145 words) with a source code from `src/ringkas.py`, and build.

## Languages

The interface is in English. Every book also has Indonesian text in `data/id-*.json`, and the interface wording is kept in both languages in the source (`L(indonesian, english)`), but the site has no language switch. For the 138 books by Pramoedya, Ahmad Tohari, Hamka, Marah Rusli, Abdul Muis, Armijn Pane, Mochtar Lubis, Mangunwijaya, Leila S. Chudori, Eka Kurniawan, Laksmi Pamuntjak, Okky Madasari, Ayu Utami, Dee Lestari, Andrea Hirata, Ahmad Fuadi, Ziggy Zezsyazeoviennazabrizkie, Tere Liye, Yusi Avianto Pareanom, Mahfud Ikhwan, Ratih Kumala, Intan Paramaditha, Dian Purnomo, Pidi Baiq, Seno Gumira Ajidarma and Ida Fitri, Indonesian is the original language, and the button at the foot of the page shows it. Except for the three older books named above, they were written without the full text at hand, so check the book before quoting.

The 219 books first written in another language can also show the academic side in it: Japanese (74), Chinese (60), German (37), Russian (20), French (17), Ancient Greek (5), Danish (3), Latin (2) and Swedish (1). Apart from the Japanese, Chinese, Russian and German works mentioned above, those texts are paraphrases written with AI help too, not quotations from the original, and no native reader has checked them.
