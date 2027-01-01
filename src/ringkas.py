"""Book summaries for the phone: text/ringkas.txt, one line per book, as  id | source | summary.
" / " starts a new paragraph. The wording is written for this site; the source names the page that the facts were checked against.
A source is CODE:page, with the codes below. A page name without a code is a page on F15 Library."""
import os, re
P = os.path.dirname(os.path.abspath(__file__)) + os.sep
SUMBER = {
    'BB': ('Ensiklopedia Sastra Indonesia, Badan Bahasa', 'https://ensiklopedia.kemendikdasmen.go.id/sastra/artikel/'),
    'PRH': ('Penguin Random House', 'https://www.penguinrandomhouse.com/books/'),
    'SEP': ('Stanford Encyclopedia of Philosophy', 'https://plato.stanford.edu/entries/'),
    'CK': ('ChinaKnowledge, Ulrich Theobald', 'http://www.chinaknowledge.de/Literature/'),
    'ND': ('New Directions', 'https://www.ndbooks.com/book/'),
    'GA': ('Grove Atlantic', 'https://groveatlantic.com/book/'),
    'MAC': ('Macmillan', 'https://us.macmillan.com/books/'),
    'MIA': ('Marxists Internet Archive', 'https://www.marxists.org/'),
    'PUP': ('Princeton University Press', 'https://press.princeton.edu/'),
    'UHP': ('University of Hawai‘i Press', 'https://uhpress.hawaii.edu/title/'),
    'CUP': ('Columbia University Press', 'https://cup.columbia.edu/book/'),
    'CAM': ('Cambridge University Press', 'https://www.cambridge.org/'),
    'OUP': ('Oxford University Press', 'https://academic.oup.com/'),
    'MIT': ('The MIT Press', 'https://mitpress.mit.edu/'),
    'UCP': ('University of Chicago Press', 'https://press.uchicago.edu/'),
    'SS': ('Simon &amp; Schuster', 'https://www.simonandschuster.com/'),
    'CEN': ('Cengage', 'https://www.cengage.com/c/'),
    'WIL': ('Wiley', 'https://www.wiley.com/en-us/'),
    'TUT': ('Tuttle Publishing', 'https://www.tuttlepublishing.com/books-by-country/'),
    'HBR': ('Harvard Business Review', 'https://store.hbr.org/product/'),
    'GRM': ('Gramedia', 'https://www.gramedia.com/'),
}

def muat(ids):
    R = {}
    for n, l in enumerate(open(P + 'text/ringkas.txt', encoding='utf8'), 1):
        l = l.strip()
        if not l or l[0] == '#': continue
        i, s, t = [x.strip() for x in l.split(' | ')]
        assert i in ids and i not in R, (n, i)
        assert not re.search('[—–"\']', t) and t[-1] in '.?!', (n, i)
        assert 45 <= len(t.replace(' / ', ' ').split()) <= 145, (n, i, len(t.split()))
        if ':' in s:
            k, h = s.split(':', 1); assert k in SUMBER and re.fullmatch(r'[\w./%+:,-]+', h), (n, s)
            R[i] = [t, SUMBER[k][1] + h + ('/' if k in ('PRH', 'SEP', 'ND', 'GA', 'UHP') else ''), SUMBER[k][0]]
        else:
            assert re.fullmatch(r'[a-z0-9-]+', s), (n, s)
            R[i] = [t, 'https://www.f15library.com/books/' + s]
    return R
