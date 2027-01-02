"""Short overviews of the textbooks without a long summary: text/gambaran.txt, one line per book, as  id | source | overview.
A source is a Google Books volume or a web address. A "-" in front of a volume marks a record without a description.
muat() returns them per area, as {area: {id: [overview, address, what the address is]}}, so the page fetches only one area."""
import os, re
P = os.path.dirname(os.path.abspath(__file__)) + os.sep
LAIN = {'matrixeditions.com': 'the publisher’s page', 'dssresources.com': 'its table of contents at DSSResources'}

def muat(area):
    R = {}; ada = set()
    for n, l in enumerate(open(P + 'text/gambaran.txt', encoding='utf8'), 1):
        l = l.strip()
        if not l or l[0] == '#': continue
        i, s, t = l.split(' | ')
        assert i in area and i not in ada, (n, i); ada.add(i)
        assert not re.search('[—–"]', t) and t[-1] in '.?!' and 45 <= len(t.split()) <= 100, (n, i, len(t.split()))
        if s.startswith('http'): u, k = s, LAIN[s.split('/')[2]]
        else:
            assert re.fullmatch(r'-?[\w-]{12}', s) and len(s) in (12, 13), (n, s); k = 'its record' if len(s) == 13 else 'the publisher’s description'
            u, k = 'https://books.google.com/books?id=' + s[-12:], k + ' at Google Books'
        R.setdefault(area[i], {})[i] = [t.replace("'", '’'), u, k]
    return R, ada
