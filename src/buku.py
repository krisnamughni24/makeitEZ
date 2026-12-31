# Parse buku*.txt: "=== id | theme | title | authors | cite", then ref, kalau, one idea per line. "+++ id" adds ideas to a book defined earlier.
import glob,os,re
T=os.path.join(os.path.dirname(os.path.abspath(__file__)),'text','')
def load():
    B={};order=[];bad=[]
    for f in sorted(glob.glob(T+'buku[0-9]*.txt'),key=lambda f:int(re.findall(r'(\d+)\.txt',f)[0])):
        cur=None
        for n,ln in enumerate(open(f,encoding='utf8'),1):
            ln=ln.strip(); w=f"{f.split('/')[-1]}:{n}"
            if not ln: continue
            if '—' in ln or '–' in ln: bad.append((w,'dash'))
            if ln[:3]=='===':
                p=[x.strip() for x in ln[3:].split('|')]; assert len(p)==5,(w,ln); cur=dict(id=p[0],t=p[1],b=p[2],a=p[3],cite=p[4],ide=[]); assert p[0] not in B,p[0]; B[p[0]]=cur; order.append(p[0]); continue
            if ln[:3]=='+++': cur=B[ln[3:].strip()]; continue
            if ln[:4]=='ref ': cur['ref']=ln[4:]; continue
            if ln[:6]=='kalau ': cur['s']=ln[6:]; continue
            p=[x.strip() for x in ln.split('|')]; lead=not cur['ide']
            if len(p)!=(5 if lead else 4): bad.append((w,'fields',len(p),ln[:60])); continue
            if p[1].count('@')!=1: bad.append((w,'cite',p[1][:60])); continue
            if not p[1].endswith(('.','?')): bad.append((w,'end',p[1][-30:]))
            cur['ide'].append(dict(k=p[0],ak=p[1].replace('@',f"({cur['cite']})"),h=p[2],ez=p[3],**({'c':p[4]} if lead else {})))
    for b in bad: print('BAD',b)
    return [B[i] for i in order]
if __name__=='__main__':
    L=load(); print({b['id']:len(b['ide']) for b in L}); print(len(L),'books',sum(len(b['ide']) for b in L),'ideas','min',min(len(b['ide']) for b in L))
