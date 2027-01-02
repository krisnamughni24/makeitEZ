"""Book summaries for the phone: text/ringkas.txt, one line per book, as  id | source | summary.
" / " starts a new paragraph. The wording is written for this site; the source names the page that the facts were checked against.
A source is CODE:page, with the codes below. A page name without a code is a page on F15 Library.
A "~" in front of the code marks a page about the author or the period that says little about the book itself; the phone then says "Background"."""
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
    'AOZ': ('Aozora Bunko, the Japanese text', 'https://www.aozora.gr.jp/cards/'),
    'GUT': ('Project Gutenberg', 'https://www.gutenberg.org/ebooks/'),
    'ENC': ('Encyclopedia.com (Gale)', 'https://www.encyclopedia.com/'),
    'PUK': ('Penguin Books UK', 'https://www.penguin.co.uk/books/'),
    'WWN': ('W. W. Norton', 'https://wwnorton.com/books/'),
    'EUR': ('Europa Editions', 'https://www.europaeditions.com/book/'),
    'YEN': ('Yen Press', 'https://yenpress.com/'),
    'OPB': ('One Peace Books', 'https://www.onepeacebooks.com/'),
    'UMI': ('University of Michigan Press', 'https://press.umich.edu/'),
    'SCN': ('South China Morning Post', 'https://www.scmp.com/'),
    'SCY': ('South China Morning Post', 'https://yp.scmp.com/'),
    'SIX': ('Sixth Tone, Shanghai', 'https://www.sixthtone.com/'),
    'NOB': ('The Nobel Prize', 'https://www.nobelprize.org/'),
    'ELS': ('ScienceDirect, Elsevier', 'https://www.sciencedirect.com/'),
    'WLW': ('Wiley', 'https://www.wiley.com/'),
    'WOL': ('Wiley Online Library', 'https://onlinelibrary.wiley.com/doi/book/'),
    'PEA': ('Pearson', 'https://www.pearson.com/'),
    'PME': ('Pearson', 'https://middleeast.pearson.com/'),
    'RTL': ('Routledge', 'https://www.routledge.com/'),
    'KPG': ('Kogan Page', 'https://www.koganpage.com/'),
    'SAG': ('Sage', 'https://collegepublishing.sagepub.com/'),
    'MHE': ('McGraw Hill', 'https://www.mheducation.com/highered/'),
    'MHI': ('McGraw Hill India', 'https://www.mheducation.co.in/'),
    'MLN': ('Macmillan Learning', 'https://www.macmillanlearning.com/college/us/product/'),
    'HYP': ('Hypergraphic Press', 'https://www.hypergraphicpress.com/'),
    'OEC': ('OECD', 'https://www.oecd.org/'),
    'WBK': ('World Bank', 'https://openknowledge.worldbank.org/'),
    'ADK': ('Angela Duckworth’s website', 'https://angeladuckworth.com/'),
    'HSK': ('Jurnal Pembelajaran Sastra, HISKI Malang', 'https://journal.hiskimalang.com/index.php/hiskimalang/article/view/'),
    'YYG': ('Yinyang, a journal of gender studies', 'https://pdfs.semanticscholar.org/'),
    'BSB': ('Basabasi, a review in Indonesian', 'https://basabasi.co/'),
    'AKL': ('University of Auckland', 'https://profiles.auckland.ac.nz/'),
    'DOI': ('an open study of the book', 'https://doi.org/'),
    'GB': ('the publisher’s description at Google Books', 'https://books.google.com/books?id='),
    'CAR': ('Carcanet, home of Anvil Press Poetry', 'https://www.carcanet.co.uk/cgi-bin/indexer?product='),
    'DBN': ('Judit Gera’s study in Acta Neerlandica, in Dutch', 'https://www.dbnl.org/tekst/'),
    'AMR': ('Academy of Management Review', 'https://doi.org/'),
    'HCU': ('Huachiew Chalermprakiet University, a thesis on the novel', 'https://has.hcu.ac.th/jspui/handle/'),
}

def muat(ids):
    R = {}
    for n, l in enumerate(open(P + 'text/ringkas.txt', encoding='utf8'), 1):
        l = l.strip()
        if not l or l[0] == '#': continue
        i, s, t = [x.strip() for x in l.split(' | ')]
        assert i in ids and i not in R, (n, i)
        assert not re.search('[—–"\']', t) and t[-1] in '.?!', (n, i)
        assert 45 <= len(t.replace(' / ', ' ').split()) <= 165, (n, i, len(t.split()))
        if ':' in s:
            k, h = s.lstrip('~').split(':', 1); assert k in SUMBER and re.fullmatch(r'[\w./%+:,-]*', h), (n, s)
            R[i] = [t, SUMBER[k][1] + h + ('/' if k in ('PRH', 'SEP', 'ND', 'GA', 'UHP') else '.html' if k == 'AOZ' else ''), SUMBER[k][0]] + [1] * (s[0] == '~')
        else:
            assert re.fullmatch(r'[a-z0-9-]+', s), (n, s)
            R[i] = [t, 'https://www.f15library.com/books/' + s]
    return R
