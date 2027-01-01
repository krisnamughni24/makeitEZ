"""Book summaries for the phone: text/ringkas.txt, one line per book, as  id | F15 Library page | summary.
" / " starts a new paragraph. The wording is written for this site; the page name only makes the link."""
import os, re
P = os.path.dirname(os.path.abspath(__file__)) + os.sep

def muat(ids):
    R = {}
    for n, l in enumerate(open(P + 'text/ringkas.txt', encoding='utf8'), 1):
        l = l.strip()
        if not l or l[0] == '#': continue
        i, slug, t = [x.strip() for x in l.split(' | ')]
        assert i in ids and i not in R, (n, i)
        assert re.fullmatch(r'[a-z0-9-]+', slug), (n, slug)
        assert not re.search('[—–]', t) and t[-1] in '.?!', (n, i)
        assert 45 <= len(t.replace(' / ', ' ').split()) <= 95, (n, i, len(t.split()))
        R[i] = [t, slug]
    return R
