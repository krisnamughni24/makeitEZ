# Builds index.html (the room and a short record per book) and data/*.json (the ideas, one file per category and language, loaded when a book is opened).
# Sources: first 51 books (text/first51.js + kalau.py), later books (text/buku*.txt), extra ideas for the first 51 (text/batch*.txt)
import os,re,json,collections
P=os.path.dirname(os.path.abspath(__file__))+os.sep; OUT=os.path.dirname(P[:-1])+os.sep
from kalau import KALAU
from tema import TEMA,OLD,LEMARI,EN_TEMA,EN_LEMARI
from buku import load
J=lambda x:json.dumps(x,ensure_ascii=False)
old=open(P+'text/first51.js',encoding='utf8').read(); a=old.index('const DATA=['); b=old.index('\n];',a); data=old[a:b]
for k,v in KALAU.items():
    m=re.search(r'\{id:"'+re.escape(k)+r'",b:',data); assert m,k; data=data[:m.start()]+'{id:"'+k+'",s:"'+v+'",b:'+data[m.end():]
    i=data.index('{id:"'+k+'"'); m=re.compile(r',t:"(\w+)"').search(data,i); data=data[:m.start()]+f',t:"{OLD[k]}"'+data[m.end():]
data=data.rstrip().rstrip(',')
new=load(); rec=[]
for x in new:
    l=x['ide'][0]; assert x['t'] in TEMA,x['t']
    data+=',\n{id:'+J(x['id'])+',s:'+J(x['s'])+',b:'+J(x['b'])+',a:'+J(x['a'])+',t:'+J(x['t'])+',k:'+J(l['k'])+',\nak:'+J(l['ak'])+',\nref:'+J(x['ref'])+',\nh:'+J(l['h'])+',ez:'+J(l['ez'])+',c:'+J(l['c'])+'}'
    rec+=[dict(b=x['id'],k=i['k'],ak=i['ak'],h=i['h'],ez=i['ez']) for i in x['ide'][1:]]
data+='\n];'; ids=re.findall(r'\{id:"([^"]+)",s:',data); used=set(re.findall(r',t:"(\w+)"',data)); n=len(ids); assert n==len(set(ids))==51+len(new)
lem=[dict(id=i,nama=m,en=EN_LEMARI[i],t={t:TEMA[t] for t in ts.split() if t in used}) for i,m,ts in LEMARI]; lem=[l for l in lem if l['t']]; assert used==set(t for l in lem for t in l['t']),used
R=lambda f:open(P+f,encoding='utf8').read()
isi=', '.join(l['en'].lower() for l in lem)
js='{\n'+'\n'.join(R(f+'.js').strip() for f in 'core art musik room oyen bench app'.split())+'\n}'
s=R('shell.html').replace('ISIRAK',isi).replace('JUMLAH',str(n)).replace('CSSCODE',R('style.css').strip()).replace('JSCODE',js).replace('/*LEMARI*/',J(lem))
import build,terjemah
out=build.lama()+rec
lead=re.findall(r'\bh:"((?:[^"\\]|\\.)*)"',data); awal=dict(zip(ids,re.findall(r'\bak:"((?:[^"\\]|\\.)*)"',data))); ideas={i:[awal[i]] for i in ids}
for o in out: ideas[o['b']].append(o['ak'])
nama={i:re.search(r'\{id:"'+re.escape(i)+r'",.*?,a:"([^",]*)',data,re.S).group(1).split(' dkk')[0].split()[-1] for i in ids}
en,asli=terjemah.muat(ideas,nama); assert set(terjemah.SITUASI)==set(ids),set(ids)^set(terjemah.SITUASI)
buku=json.loads(re.sub(r'(?m)(^\{|",\n?)(id|s|b|a|t|k|ak|n|ref|h|ez|c):(?=")',r'\1"\2":',data[data.index('['):].rstrip().rstrip(';'))); assert [d['id'] for d in buku]==ids
lain=collections.defaultdict(list)
for o in out: lain[o['b']].append(o)
belum=[i for i in ids if i not in en]
DATA=[dict(id=d['id'],b=d['b'],a=d['a'],t=d['t'],s=d['s'],n=1+len(lain[d['id']])) for d in buku]
s=s.replace('/*DATA*/','const DATA=['+',\n'.join(J(d) for d in DATA)+'];').replace('/*BAHASA*/','const TEMA_EN='+J(EN_TEMA)+',SIT='+J(terjemah.SITUASI)+',NUSANTARA=new Set('+J([k for k in TEMA if k in 'sejarah iman karya pramoedya tohari hamka awal lubis mangun'.split()])+'),TERBIT='+J(terjemah.TERBIT)+',ASLI='+J(terjemah.JUDUL)+',ADA=new Set('+J(sorted(b for v in asli.values() for b in v))+'),BELUM=new Set('+J(belum)+');')
# One idea: [concept, academic, headline, plain, thing to try, own reference, caveat], without the empty tail
def baris(*v):
    v=[x or 0 for x in v]
    while v and not v[-1]: v.pop()
    return v
import glob
os.makedirs(OUT+'data',exist_ok=True)
for f in glob.glob(OUT+'data/*.json'): os.remove(f)
def tulis(f,o):
    if o: open(OUT+'data/'+f+'.json','w',encoding='utf8').write('{\n'+',\n'.join(J(k)+':{"r":'+J(v['r'])+',"g":[\n'+',\n'.join(J(x) for x in v['g'])+'\n]}' for k,v in o.items())+'\n}\n')
semua_asli={b:x for v in asli.values() for b,x in v.items()}
for t in TEMA:
    B=[d for d in buku if d['t']==t]; G={d['id']:[d]+lain[d['id']] for d in B}
    tulis('id-'+t,{d['id']:dict(r=d['ref'],g=[baris(o['k'],o['ak'],o['h'],o['ez'],o.get('c'),o.get('ref') if o is not d else 0,o.get('n')) for o in G[d['id']]]) for d in B})
    tulis('en-'+t,{d['id']:dict(r=d['ref'],g=[baris(*e[:4],e[4] if len(e)>4 else 0,o.get('ref') if o is not d else 0) for e,o in zip(en[d['id']],G[d['id']])]) for d in B if d['id'] in en})
    tulis('asli-'+t,{d['id']:dict(r=0,g=[baris(*e) for e in semua_asli[d['id']]]) for d in B if d['id'] in semua_asli})
open(OUT+'data/ref.json','w',encoding='utf8').write('{\n'+',\n'.join(J(d['id'])+':'+J(d['ref']) for d in buku)+'\n}\n')
s=re.sub(r'(\.\d)00(?![0-9])',r'\1',s)
assert '—' not in s and '–' not in s
open(OUT+'index.html','w',encoding='utf8').write(s)
H=collections.Counter([o['h'] for o in out]+lead)
print('dup headlines',[h for h,c in H.items() if c>1])
cnt=collections.Counter(o['b'] for o in out); print(len(s),'chars',n,'books',len(out)+n,'ideas; min per book',min(cnt[i] for i in ids)+1)

print('english',len(en),'books; original',{l:len(v) for l,v in asli.items()})
