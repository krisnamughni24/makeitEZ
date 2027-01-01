# Exact-duplicate check over the built data: books, references, topics, headlines and sentences, in every language.
import collections,glob,json,os,re,sys,unicodedata
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data','')
plain=lambda s:re.sub(r'[\W_]+',' ',unicodedata.normalize('NFKD',re.sub(r'<.*?>|\([^()]*\d{4}[^()]*\)','',s)).lower()).strip()
bad=[]
def repeated(label,pairs):
    seen=collections.defaultdict(list)
    for where,text in pairs:
        if plain(text): seen[plain(text)].append(where)
    bad.extend(f'{label}: {", ".join(w)}' for w in seen.values() if len(w)>1)
for lang in('en','id','asli'):
    books=[(k,v) for f in sorted(glob.glob(D+lang+'-*.json')) for k,v in json.load(open(f,encoding='utf8')).items()]
    repeated(lang+' book',[(k,k) for k,_ in books])
    for i,part in enumerate(('topic','academic','headline','plain','try')):
        repeated(f'{lang} {part}',[(f'{k} #{n}',x[i]) for k,v in books for n,x in enumerate(v['g'],1) if len(x)>i and x[i]])
repeated('reference',list(json.load(open(D+'ref.json',encoding='utf8')).items()))
print('\n'.join(bad) or 'no duplicates'); sys.exit(bool(bad))
