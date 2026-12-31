# Ideas 2 and up for the first 51 books. One record per line in batch*.txt; "@" becomes the in-text citation.
import glob,re,collections
from buku import T
def lama():
    out=[];cnt=collections.Counter()
    ids=set(re.findall(r'\{id:"([^"]+)"',open(T+'first51.js',encoding='utf8').read()))
    for f in sorted(glob.glob(T+'batch*.txt')):
        for ln in open(f,encoding='utf8'):
            ln=ln.strip()
            if not ln: continue
            if ln[:2]=='##': c,ref=[x.strip() for x in ln[2:].split('|')]; continue
            if ln[0]=='#': ref=None; b,c=[x.strip() for x in ln[1:].split('|')]; assert b in ids,b; continue
            p=[x.strip() for x in ln.split('|')]; assert len(p)==4,(b,ln[:80]); assert p[1].count('@')==1,(b,ln[:80]); assert '—' not in ln and '–' not in ln,ln[:80]
            cnt[b]+=1; o=dict(b=b,k=p[0],ak=p[1].replace('@',f'({c})'),h=p[2],ez=p[3]); o.update({'ref':ref} if ref else {}); out.append(o)
    # Edits from the writing audit: h = new headline, cut = drop the last sentence, last = replace it
    pos={};byid={}
    for o in out: pos[o['b']]=pos.get(o['b'],1)+1; byid[f"{o['b']}-{pos[o['b']]}"]=o
    for ln in open(T+'patch.txt',encoding='utf8'):
        ln=ln.strip()
        if not ln: continue
        op,i,*rest=ln.split(' ',2); o=byid[i]; t=rest[0] if rest else ''
        if op=='h': o['h']=t
        elif op=='ez': o['ez']=t
        else:
            parts=re.split(r'(?<=[.!?])\s+(?=[A-Z“])|(?<=[.!?]”)\s+(?=[A-Z“])',o['ez']); assert len(parts)>1,i
            o['ez']=' '.join(parts[:-1]+([t] if op=='last' else []))
    return out
