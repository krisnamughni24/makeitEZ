# Builds index.html and ideas.json: first 51 books (text/first51.js + kalau.py), later books (text/buku*.txt), extra ideas for the first 51 (text/batch*.txt)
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
s=R('shell.html').replace('ISIRAK',isi).replace('JUMLAH',str(n)).replace('CSSCODE',R('style.css').strip()).replace('JSCODE',js).replace('/*LEMARI*/',J(lem)).replace('/*DATA*/',data)
import build,terjemah
out=build.lama()+rec
lead=re.findall(r'\bh:"((?:[^"\\]|\\.)*)"',data); awal=dict(zip(ids,re.findall(r'\bak:"((?:[^"\\]|\\.)*)"',data))); ideas={i:[awal[i]] for i in ids}
for o in out: ideas[o['b']].append(o['ak'])
nama={i:re.search(r'\{id:"'+re.escape(i)+r'",.*?,a:"([^",]*)',data,re.S).group(1).split(' dkk')[0].split()[-1] for i in ids}
en,asli=terjemah.muat(ideas,nama); assert set(terjemah.SITUASI)==set(ids),set(ids)^set(terjemah.SITUASI)
s=s.replace('/*BAHASA*/','const TEMA_EN='+J(EN_TEMA)+',SIT='+J(terjemah.SITUASI)+',ASLI='+J(terjemah.JUDUL)+',ADA=new Set('+J(sorted(b for v in asli.values() for b in v))+');')
def tulis(f,o): open(OUT+f,'w',encoding='utf8').write(J(o).replace('], ','],\n')+'\n')
tulis('en.json',en)
for l,v in asli.items(): tulis(f'asli-{l}.json',v)
s=re.sub(r'(\.\d)00(?![0-9])',r'\1',s)
assert '—' not in s and '–' not in s
open(OUT+'index.html','w',encoding='utf8').write(s)
H=collections.Counter([o['h'] for o in out]+lead)
print('dup headlines',[h for h,c in H.items() if c>1])
open(OUT+'ideas.json','w',encoding='utf8').write('[\n'+',\n'.join(J(o) for o in out)+'\n]\n')
cnt=collections.Counter(o['b'] for o in out); print(len(s),'chars',n,'books',len(out)+n,'ideas; min per book',min(cnt[i] for i in ids)+1)

print('english',len(en),'books; original',{l:len(v) for l,v in asli.items()})
