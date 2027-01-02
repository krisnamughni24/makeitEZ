# Real covers. text/sampul.txt: book id | where the cover is | binding colour (three hex digits)
# Where: a bare number is an Open Library cover, g:<volume> is Google Books, m:<path> is Gramedia, k:<file> is the publisher Marjin Kiri.
import os,re
P=os.path.dirname(os.path.abspath(__file__))+os.sep
def terang(h):
    r=[int(h[i:i+2],16)/255 for i in (0,2,4)]; r=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in r]
    return .2126*r[0]+.7152*r[1]+.0722*r[2]
GELAP=terang('1b1c45')
def kontras(a,b): return (max(a,b)+.05)/(min(a,b)+.05)
# Lettering is white or navy, whichever reads better. A mid-tone that suits neither is pushed away until it reaches 4.9:1.
def tinta(h):
    putih=kontras(1,terang(h))>=kontras(GELAP,terang(h)); r=[int(h[i:i+2],16) for i in (0,2,4)]
    while kontras(1 if putih else GELAP,terang(h))<4.9:
        r=[max(0,round(x*.96-1)) if putih else min(255,round(x+(255-x)*.06+1)) for x in r]; h='%02x%02x%02x'%tuple(r)
    return h,int(putih)
def asal(c):
    assert re.fullmatch(r'\d+|g:[\w-]{12}|m:[\w./-]+|k:[\w.-]+',c),c; return int(c) if c.isdigit() else c
def muat(ids):
    o={}
    for b in open(P+'text/sampul.txt',encoding='utf8'):
        b=b.strip()
        if not b or b[0]=='#': continue
        i,c,w=[x.strip() for x in b.split('|')]; assert i in ids and i not in o,i; assert re.fullmatch('[0-9a-f]{3}',w),b
        h,t=tinta(''.join(2*x for x in w)); o[i]=[asal(c),h,t]
    return o
