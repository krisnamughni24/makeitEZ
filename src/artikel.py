# Long summaries for the Information Engineering room: text/artikel/<book id>.txt becomes data/baca-<book id>.json.
# Lines:  dek <text>        the sentence under the title
#         sumber <url> | <text>   where the text of the book can be read, shown at the end
#         ## <number> <title>     a part; the number is the chapter in the book and may be missing
#         :: <term> | <meaning>   a key term in the margin of this part
#         > <text>                an academic sentence with its citation, in the "For your paper" box
#         $$ <formula>            a formula on its own line
#         ! <svg file> | <caption>
#         ``` ... ```             code
#         - <text>                list
# Inline: **highlighter**, *italics*, `code`, $formula$. Formulas are turned into MathML once by rumus.mjs and kept in text/artikel/rumus.json.
import os,re,json,glob,subprocess,html
P=os.path.dirname(os.path.abspath(__file__))+os.sep; T=P+'text/artikel/'
def petik(s):
    s=re.sub(r"(^|[\s(\[“])'",r'\1‘',s).replace("'",'’'); s=re.sub(r'(^|[\s(\[])"',r'\1“',s).replace('"','”'); return s
class Rumus:
    def __init__(s): s.f=T+'rumus.json'; s.m=json.load(open(s.f,encoding='utf8')) if os.path.exists(s.f) else {}; s.kurang=[]; s.pakai=set()
    def __call__(s,t,blok=False):
        k=('D ' if blok else 'I ')+t.strip(); s.pakai.add(k)
        if k not in s.m: s.kurang.append(k); return ''
        return s.m[k]
def inline(s,R):
    simpan=[]
    def taruh(x): simpan.append(x); return f'\x00{len(simpan)-1}\x00'
    s=re.sub(r'`([^`]+)`',lambda m:taruh('<code>'+html.escape(m[1],quote=False)+'</code>'),s); s=re.sub(r'\$([^$]+)\$',lambda m:taruh(R(m[1])),s)
    s=petik(html.escape(s,quote=False)); s=re.sub(r'\*\*(.+?)\*\*',r'<mark>\1</mark>',s); s=re.sub(r'\*(.+?)\*',r'<i>\1</i>',s)
    return re.sub('\x00(\\d+)\x00',lambda m:simpan[int(m[1])],s)
def satu(f,R):
    S=[];A={};kode=None;kata=0;n=0
    for ln in open(f,encoding='utf8'):
        ln=ln.rstrip('\n'); n+=1
        if kode is not None:
            if ln.startswith('```'): S[-1]['h']+='<pre tabindex="0"><code>'+html.escape('\n'.join(kode),quote=False)+'</code></pre>'; kode=None
            else: kode.append(ln)
            continue
        if not ln.strip() or ln[0]=='#' and ln[1:2] in ' ': continue
        assert '—' not in ln and '–' not in ln,(f,n,'dash')
        if ln.startswith('```'): kode=[]; continue
        if not ln.startswith(('$$','!','sumber')): kata+=len(ln.split())
        if ln.startswith('dek '): A['d']=inline(ln[4:],R)
        elif ln.startswith('sumber '): u,t=[x.strip() for x in ln[7:].split(' | ')]; A['q']=f'{inline(t,R)} <a href="{u}" target="_blank" rel="noopener">{re.sub("^https?://(www.)?","",u).rstrip("/")}</a>'
        elif ln.startswith('## '): m=re.match(r'## (?:([\dIVX]+) )?(.+)',ln); S.append(dict(n=m[1] or '',j=inline(m[2],R),h=''))
        elif ln.startswith(':: '): a,b=ln[3:].split(' | '); S[-1].setdefault('m',[]).append([inline(a,R),inline(b,R)])
        elif ln.startswith('> '): S[-1]['h']+=f'<div class="cit"><b>For your paper</b><p>{inline(ln[2:],R)}</p><button class="t" type="button" data-salin="sit">Copy</button></div>'
        elif ln.startswith('$$ '): S[-1]['h']+='<div class="rm">'+R(ln[3:],True)+'</div>'
        elif ln.startswith('! '): g,c=ln[2:].split(' | ',1); S[-1]['h']+=f'<figure>{open(T+g,encoding="utf8").read().strip()}<figcaption>{inline(c,R).replace("mark>","b>")}</figcaption></figure>'
        elif ln.startswith('- '): h=S[-1]['h']; li='<li>'+inline(ln[2:],R)+'</li>'; S[-1]['h']=h[:-5]+li+'</ul>' if h.endswith('</ul>') else h+'<ul>'+li+'</ul>'
        else: S[-1]['h']+='<p>'+inline(ln,R)+'</p>'
    assert kode is None and A.get('d') and S,f
    return dict(d=A['d'],m=max(1,round(kata/210)),s=S,q=A.get('q','')),kata
def muat(buku,ref):
    R=Rumus(); F={os.path.basename(f)[:-4]:f for f in sorted(glob.glob(T+'*.txt'))}; assert set(F)<=set(buku),set(F)-set(buku)
    for f in F.values(): satu(f,R)
    if R.kurang:
        r=subprocess.run(['node',P+'rumus.mjs'],input=json.dumps(sorted(set(R.kurang))),capture_output=True,text=True); assert r.returncode==0,'formulas need node and katex (npm i katex): '+r.stderr[-400:]
        R.m.update(json.loads(r.stdout))
    R.m={k:R.m[k] for k in sorted(R.pakai)}; json.dump(R.m,open(R.f,'w',encoding='utf8'),ensure_ascii=False,indent=0)
    O={}
    for i,f in F.items():
        a,k=satu(f,R); a['r']=ref[i]; O[i]=a; print('article',i,k,'words',len(a['s']),'parts')
    return O
