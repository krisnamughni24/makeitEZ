# The Information Engineering room: text/kuliah.txt holds the areas, the courses and their books.
# muat() returns the data for the page, the cover records and an APA reference per book.
import os,re
P=os.path.dirname(os.path.abspath(__file__))+os.sep
def nama(a):
    """One author, family name first with initials."""
    a=a.strip()
    if a in ('UNESCO','DAMA International') or ' ' not in a: return a
    suf=''
    for s in (' Jr.',' II'):
        if a.endswith(s): a=a[:-len(s)]; suf=','+s
    k=a.replace('JJ ','J. J. ').split(); n=2 if k[-2] in ('van','Van','von','Scott','Nguyen') else 1  # two-part family names
    dpn=' '.join('-'.join(x[0]+'.' for x in re.split('-',w) if x) if not re.fullmatch(r'(?:[A-Z]\.)+',w) else w for w in k[:-n])
    return ' '.join(k[-n:])+', '+dpn+suf
def penulis(a):
    lain=' et al.' in a or bool(re.search(r'\(Editor\)',a)); ed='(Editor)' in a; a=a.replace(' et al.','').replace(' (Editor)','')
    N=[nama(x) for x in a.split(', ')]
    if ed: return N[0]+' (Ed.)'
    return ', '.join(N)+', et al.' if lain else N[0] if len(N)==1 else ', '.join(N[:-1])+', & '+N[-1]
def urutan(e): return e+('th' if 10<=int(e)%100<=20 else {1:'st',2:'nd',3:'rd'}.get(int(e)%10,'th'))
def edisi(e): return '' if not e or e=='J' else f'{urutan(e)} ed.' if e.isdigit() else f'{e} ed.'
def apa(b,a,y,e,p):
    o=penulis(a); o+='' if o.endswith('.') else '.'
    if e=='J': return f'{o} ({y}). {b}. <i>{p.split(", ")[0]}</i>, {", ".join(p.split(", ")[1:])}.'
    x=edisi(e); j=re.sub(r': (\w)',lambda m:': '+m[1],b)
    return f'{o} ({y}). <i>{j}</i>{" ("+x+")" if x else ""}. {p}.'.replace('..','.')
def muat(terpakai):
    import sampul
    AR=[];BK=[];NO={};SP={};REF={}
    for ln in open(P+'text/kuliah.txt',encoding='utf8'):
        ln=ln.rstrip('\n')
        if not ln.strip() or ln[0]=='#': continue
        assert '—' not in ln and '–' not in ln and "'" not in ln,ln
        v=[x.strip() for x in re.split(r' \|(?: |$)',ln[2:] if ln[:2] in ('@ ','= ','+ ') else ln)]
        if ln[0]=='@': AR.append([v[0],v[1],[]])
        elif ln[0]=='=': h,f,g=v[1:]; AR[-1][2].append([v[0],h.split('/'),f.replace('¦','|'),g,[]])
        elif ln[0]=='+': assert v[0] in NO,v; AR[-1][2][-1][4].append(NO[v[0]])
        else:
            v+=['']*(9-len(v)); i,b,a,y,e,p,c,w,s=v; assert i not in NO and i not in terpakai,i; assert re.fullmatch('[a-z0-9-]+',i) and not re.search(r'-\d+$',i),i
            NO[i]=len(BK); AR[-1][2][-1][4].append(NO[i]); BK.append([i,b,a,y,edisi(e),p,s or 0]); REF[i]=apa(b,a,y,e,p)
            if c: h,t=sampul.tinta(''.join(2*x for x in w)); SP[i]=[sampul.asal(c),h,t]
    J={(b[1].lower(),b[2]) for b in BK}; assert len(J)==len(BK),'a book appears twice'
    for a in AR:
        for c in a[2]: assert len(c[4])==len(set(c[4])) and c[4],c[0]
    return AR,BK,SP,REF
if __name__=='__main__':
    A,B,S,R=muat(set()); print(len(A),'areas',sum(len(a[2]) for a in A),'courses',len(B),'books',len(S),'covers')
    for r in R.values(): print(r)
