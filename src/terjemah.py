# Translations. text/en/*.txt: "=== id", then one line per idea in the same order as the Indonesian text: concept | academic with @ | headline | plain | (first idea only) thing to try.
# text/asli/*.txt: the academic side in the language the book was written in: concept | academic with @.
import glob,os,re
from buku import T
petik=lambda x:re.sub(r'(^|[\s(])"',r'\1“',x).replace('"','”').replace("'",'’')
def dua(f): return [[y.strip() for y in x.split('|')] for x in open(T+f,encoding='utf8') if x.strip()]
SITUASI={i:petik(s) for i,s in dua('en/situations.txt')}; JUDUL={i:[l,t] for i,l,t in dua('asli/titles.txt')}; TERBIT={i:petik(t) for i,t in dua('en/judul.txt')}  # English titles of Indonesian books
KOMISI='Komisi Komite Sentral PKUS(B)'
def cite(ak,nama):
    if KOMISI in ak: return 'Commission of the Central Committee of the CPSU(B), 1938/1939'
    m=re.findall(r'\(([^()]*\b(?:1[5-9]|20)\d\d[^()]*)\)',ak); c=m[-1] if m else ''
    if not re.search(r'[^\W\d_]',re.sub(r'hlm\.|ca\.|SM',' ',c)):  # "Dewar, Keller, dan Malhotra (2022) ..." names its authors before the bracket
        n=re.match(r"((?:[A-ZÀ-Ý][\w'’-]*(?:,? dan |, | )?)+(?:dkk\.)?) ?\("+re.escape(c)+r'\)',ak); a=re.split(r',? dan |, ',n[1].strip()) if n else [nama]
        c=f"{a[0]+' dkk.' if len(a)>2 else ' dan '.join(a)}, {c}"
    return re.sub(r'^dalam ','in ',c.replace('; dalam ','; in ').replace(', dalam ',', in ').replace(' dkk.',' et al.').replace('hlm. ','p. ').replace(' SM/',' BCE/')).replace(' dan ',' & ')
def blok(pola,lewat,isian):
    B={};bad=[]
    for f in sorted(glob.glob(T+pola)):
        if f.endswith(lewat): continue
        for n,ln in enumerate(open(f,encoding='utf8'),1):
            ln=ln.strip(); w=f"{os.path.basename(f)}:{n}"
            if not ln: continue
            if ln[:3]=='===': cur=B.setdefault(ln[3:].strip(),[]); continue
            p=[x.strip() for x in ln.split('|')]; want=isian+(1 if isian==4 and not cur else 0)
            if len(p)!=want: bad.append((w,'fields',len(p),ln[:60])); continue
            if p[1].count('@')!=1: bad.append((w,'cite',ln[:60])); continue
            if isian==4 and ('—' in ln or '–' in ln): bad.append((w,'dash'))
            cur.append([petik(x) for x in p] if isian==4 else p)
    return B,bad
def muat(ideas,nama):
    """ideas: id -> list of Indonesian academic texts, in order. Returns (english, {lang: originals})"""
    en,b1=blok('en/*.txt',('situations.txt','judul.txt'),4); asli,b2=blok('asli/*.txt','titles.txt',2); bad=b1+b2; per={}
    for kind,B in(('en',en),('asli',asli)):
        for i,v in list(B.items()):
            if i not in ideas: bad.append((i,'unknown book')); del B[i]; continue
            if len(v)!=len(ideas[i]): bad.append((i,kind,'has',len(v),'needs',len(ideas[i])))
            for p,ak in zip(v,ideas[i]): p[1]=p[1].replace('@',f'({cite(ak,nama[i])})')
            if kind=='asli': per.setdefault(JUDUL[i][0],{})[i]=v
    for x in bad: print('BAD',x)
    return en,per
