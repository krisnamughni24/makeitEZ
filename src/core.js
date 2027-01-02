/* Data, language and state. Everything in src/*.js is joined into one block by page.py, in the order given there. */
// A book: id, b title, a author, t theme, s "read this when" in Indonesian (SIT has the English), n number of ideas. The ideas themselves are in data/*.json.
const LEMARI=/*LEMARI*/,THEMES=Object.assign({},...LEMARI.map(l=>l.t));
/*DATA*/
/*KULIAH*/
/*BAHASA*/
const CONTOH=["influence-17","designing-organizations-15","driven-5","fearless-organization-13","surrounded-by-idiots-15","hrm-bratton-gold-3","competitive-advantage-3","give-and-take-15","leading-change-7","what-you-do-7"];
const CONTOH_EN=["war-and-peace-2","crime-punishment-2","the-plague-9","metamorphosis-20","notes-underground-4","brothers-karamazov-4","the-trial-6","no-exit-12","siddhartha-20","the-fall-10"];
const $=i=>document.getElementById(i),plain=s=>{const d=document.createElement("div");d.innerHTML=s;return d.textContent},num=n=>n.toLocaleString(st.lang==="en"?"en-GB":"id-ID"),esc=s=>s.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const store={get(k,d){try{return JSON.parse(localStorage.getItem("makeitez-"+k))??d}catch{return d}},set(k,v){try{localStorage.setItem("makeitez-"+k,JSON.stringify(v))}catch{}}};
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,shuffle=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
let saved=new Set(store.get("saved",[])),catatan=store.get("catatan",{}),st={lang:"en",asli:store.get("asli",false),theme:"",q:""},cap=60,here="",homeY=0,sibuk=false;
/* Left over from earlier versions: which ideas were opened, and the music player */
for(const k of ["baca","lagu","putaran"])try{localStorage.removeItem("makeitez-"+k)}catch{}
/* Language. L() picks the interface wording, TEKS holds originals. */
const L=(i,e)=>st.lang==="en"?e:i,tema=k=>L(THEMES[k],TEMA_EN[k]),kalau=d=>d.kul?d.m.map(c=>MK[c].n).join(", "):L(d.s,SIT[d.id]),TEKS={},minta={};
const BHS={id:["Bahasa Indonesia","Indonesia","Indonesian"],ru:["Русский","Rusia","Russian"],ja:["日本語","Jepang","Japanese"],zh:["中文","Mandarin","Chinese"],de:["Deutsch","Jerman","German"],fr:["Français","Prancis","French"],da:["Dansk","Denmark","Danish"],sv:["Svenska","Swedia","Swedish"],grc:["Ἑλληνική","Yunani Kuno","Ancient Greek"],la:["Latina","Latin","Latin"]};
const ambilBerkas=f=>minta[f]??=fetch(f).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{delete minta[f];toast(L("Teksnya gagal dimuat. Cek koneksimu, lalu coba lagi.","The text didn’t load. Check your connection, then try again."));return null});
const CATATAN=[[/Karya asli terbit sebagai cerita bersambung/g,"Original work serialized"],[/Karya asli terbit bersambung/g,"Originally serialized"],[/Karya asli terbit lengkap/g,"Original work published in full"],[/Karya asli terbit/g,"Original work published"],[/; kepengarangannya tidak pasti/g,"; authorship uncertain"],[/Karya asli disampaikan sebagai makalah/g,"Original paper presented"],[/Kumpulan pertama terbit/g,"First collected"],[/Ditulis (\d+), terbit/g,"Written $1, published"],[/Catatan (\d+) sampai (\d+), disusun dan diterbitkan orang lain sejak/g,"Notes from $1 to $2, compiled and published by others from"],[/Kepengarangan (\S+) diperdebatkan/g,"$1’s authorship is disputed"],[/Dinisbahkan kepada Confucius dan muridnya Zengzi; penulisnya tidak pasti/g,"Attributed to Confucius and his pupil Zengzi; authorship uncertain"],[/Secara tradisi dinisbahkan kepada cucunya, Zisi/g,"Traditionally attributed to his grandson Zisi"],[/Disusun oleh para murid setelah ia wafat/g,"Compiled by his pupils after his death"],[/Sebagian bab ditulis oleh (?:murid-muridnya|pengikutnya)/g,"Some chapters are by his followers"],[/Bunga rampai dari beberapa penyair; sebagian bukan karya Qu Yuan/g,"An anthology of several poets; part of it is not by Qu Yuan"],[/Nyanyian ritual dari selatan; jumlahnya sebelas/g,"Ritual songs from the south; there are eleven of them"],[/Naskah asli selesai/g,"Original manuscript finished"],[/([.?!] )Dalam /g,"$1In "],[/\bhlm\. /g,"pp. "],[/\bJil\. /g,"Vol. "],[/\bPenerj\./g,"Trans."],[/ sampai /g," to "]];
const pustaka=r=>L(r,CATATAN.reduce((t,[a,b])=>t.replace(a,b),r));
/* The language a book was written in, if its text in that language is here. Indonesian originals are the id- files. */
const asliBuku=d=>ADA.has(d.id)?ASLI[d.id][0]:st.lang==="en"&&NUSANTARA.has(d.f)?"id":"";
/* What the left page shows: the original language when it is wanted and exists */
const isi=x=>{const l=asliBuku(x.bk),t=st.asli&&TEKS[x.bk.id]?.[x.i-1];return t?{k:t[0],ak:t[1],l}:{k:x.k,ak:x.ak,l:x.l}};
const siapkan=async d=>{const l=asliBuku(d);if(!st.asli||!l||TEKS[d.id])return false;const m=await ambilBerkas(`data/${l==="id"?"id":"asli"}-${d.f}.json`);if(!m)return false;for(const b in m)TEKS[b]=m[b].g;const hf={ja:"JP",zh:"SC"}[l];if(hf&&!$("f"+l)){const e=document.createElement("link");e.id="f"+l;e.rel="stylesheet";e.href=`https://fonts.googleapis.com/css2?family=Noto+Serif+${hf}:wght@400;600&display=swap`;document.head.append(e)}return true};
const tab=d=>asliBuku(d)?`<div class="tb" role="group" aria-label="${L("Bahasa halaman ini","Language of this page")}"><button type="button" data-asli="" aria-pressed="${!st.asli}">${BY[d.id][0].l==="en"?"English":"Indonesia"}</button><button type="button" data-asli="1" aria-pressed="${st.asli}" lang="${asliBuku(d)}">${BHS[asliBuku(d)][0]}</button></div>`:"";
const URUT=GRUP.flatMap(f=>DATA.filter(d=>d.f===f)),BUKU=Object.fromEntries(DATA.map(d=>[d.id,d]));
/* The textbooks of the Information Engineering room. AREA groups the courses (MK); a book may serve several courses but is one record, so it stands on the shelf once.
   m: its courses, y year, e edition, p publisher, art: a long summary exists. */
const AREA=KULIAH.area.map(([n,,c],i)=>({n,i,k:"k"+i,mk:[]})),MK=KULIAH.area.flatMap(([,,c],i)=>c.map(([n,h,f,g,b])=>({n,h,f,g,b,a:AREA[i]})));MK.forEach((c,i)=>{c.i=i;c.a.mk.push(c)});
const KUL=KULIAH.buku.map(([id,b,a,y,e,p,s],i)=>{const m=MK.filter(c=>c.b.includes(i)).map(c=>c.i);return{id,b,a,y,e,p,sp:s||"",t:MK[m[0]].a.k,m,n:0,kul:true,art:ARTIKEL.includes(id)}});
for(const a of AREA)THEMES[a.k]=TEMA_EN[a.k]=a.n;for(const d of KUL){BUKU[d.id]=d;URUT.push(d)}
/* Three rooms in a row: the study holds non-fiction, the music room the literature cabinet, the classroom the textbooks */
const KAMAR=["non","fiksi","ie"];
const FIKSI=new Set(Object.keys(LEMARI.find(l=>l.id==="sastra").t)),fiksi=d=>FIKSI.has(d.t);let RUANG=store.get("ruang","non");const ruangBuku=d=>d.kul?"ie":fiksi(d)?"fiksi":"non",diRak=()=>URUT.filter(d=>ruangBuku(d)===RUANG);if(!KAMAR.includes(RUANG))RUANG="non";
/* Ideas are fetched one category at a time, in the language you read, the first time one of its books is needed.
   A book without English falls back to Indonesian. BY[book id] is there once its category has arrived. */
const RINGKAS={},RAK={en:{},id:{}},TIBA={en:new Set,id:new Set};let BY=RAK[st.lang];
async function bacaTema(t){const b=st.lang;if(TIBA[b].has(t))return true;const en=b==="en"&&DATA.some(d=>d.f===t&&!BELUM.has(d.id)),id=b==="id"||DATA.some(d=>d.f===t&&BELUM.has(d.id));
  const [m,f]=await Promise.all([en?ambilBerkas(`data/en-${t}.json`):{},id?ambilBerkas(`data/id-${t}.json`):{}]);if(!m||!f)return false;
  for(const d of DATA)if(d.f===t){const s=b==="en"&&m[d.id]||f[d.id];if(s.s)RINGKAS[d.id]=s.s;const l=b==="en"&&m[d.id]?"en":"id";RAK[b][d.id]=s.g.map(([k,ak,h,ez,c,r,n],i)=>({k,ak,h,ez,c,n,l,i:i+1,id:i?d.id+"-"+(i+1):d.id,bk:d,ref:r||s.r,own:!!r}))}
  TIBA[b].add(t);return true}
/* An idea's id is its book's id, plus its number from the second one on */
const pecah=id=>{if(BUKU[id])return BUKU[id].kul?null:[BUKU[id],1];const m=id.match(/^(.+)-(\d+)$/),d=m&&BUKU[m[1]];return d&&!d.kul&&+m[2]<=d.n?[d,+m[2]]:null},ide=id=>{const p=pecah(id);return p&&BY[p[0].id]?.[p[1]-1]};
const milikku=()=>[...new Set([...saved,...Object.keys(catatan)])].filter(pecah);
/* Textbooks: a saved summary is kept under the book's id, a note on one of its parts under "id/part" */
const milikKul=()=>KUL.filter(d=>saved.has(d.id)||Object.keys(catatan).some(k=>k.startsWith(d.id+"/")));
const cariDi=x=>x.hay??=[x.bk.b,x.bk.a,x.i===1?x.bk.s+" "+SIT[x.bk.id]:"",ASLI[x.bk.id]?.[1]||TERBIT[x.bk.id]||"",x.own?x.ref:"",x.k,x.ak,x.h,x.ez,x.c||"",tema(x.bk.t)].join(" ").replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").toLowerCase();

const oleh=d=>L(d.a,d.a.replace(" dkk."," et al.").replace("tokoh:","speaker:").replace("terjemahan ","translated by ").replace("Komisi Komite Sentral PKUS(B)","Commission of the Central Committee of the CPSU(B)"));
/* Chinese names put the family name first, so a spine shows the whole name */
const utuh=new Set(DATA.filter(d=>ASLI[d.id]?.[0]==="zh").map(d=>d.a)),surname=a=>/^Harvard/.test(a)?"HBR":/^Ziggy /.test(a)?"Ziggy":a==="World Bank"||a==="Tere Liye"||utuh.has(a)?a:a.startsWith("DAMA")?"DAMA":a.split(/,| dkk| et al/)[0].replace(/ \(.*| Jr\./,"").trim().split(" ").pop(),gaya=d=>SAMPUL[d.id]?9:[0,1,3,2,0,3,1][URUT.indexOf(d)%7];
/* Real covers: [where the cover is, colour of the cover's binding edge, lettering colour].
   A bare number is an Open Library cover; g: is a Google Books volume, m: a picture at Gramedia, k: a picture at Marjin Kiri.
   The picture itself is fetched from there when a book is picked up and is never kept here. The spine wears the cover's colour.
   Without a picture (no cover known, offline, or a host that blocks outside images) the drawn cover shows. */
const SAMPUL=/*SAMPUL*/,KENA=new Set,LUPUT=new Set,warna=d=>{const s=SAMPUL[d.id];return s?`--w:#${s[1]};--ti:${s[2]?"#fff":"#1b1c45"};`:""};
const alamatSampul=(id,u="L")=>{const s=String(SAMPUL[id][0]),x=s.slice(2),besar=u==="L";return s[1]!==":"?`https://covers.openlibrary.org/b/id/${s}-${u}.jpg?default=false`:s[0]==="g"?`https://books.google.com/books/publisher/content/images/frontcover/${x}?fife=${besar?"w400-h600":"w200-h300"}`:s[0]==="m"?`https://image.gramedia.net/rs:fit:${besar?400:200}:0/f:webp/plain/https://cdn.gramedia.com/uploads/${x}`:`https://marjinkiri.id/api/media/file/${x}`};
const asalSampul=(d,cari)=>{const s=String(SAMPUL[d.id][0]),q=encodeURIComponent(d.b.split(/:| \(/)[0]+" "+cari),[n,u]=s[1]!==":"?["Open Library","https://openlibrary.org/search?q="+q]:s[0]==="g"?["Google Books","https://books.google.com/books?id="+s.slice(2)]:s[0]==="m"?["Gramedia","https://www.gramedia.com/search?q="+q]:["Marjin Kiri","https://marjinkiri.id/"];return `<p class="asalsampul" id="asalsampul" style="visibility:hidden">${L("Gambar sampul dari","Cover image from")} <a href="${u}" target="_blank" rel="noopener">${n}</a></p>`};
const bolehSampul=id=>SAMPUL[id]&&!LUPUT.has(id)&&(KENA.size||LUPUT.size<3);
const sampulAsli=d=>bolehSampul(d.id)?`<img class="smp" data-smp="${d.id}" src="${alamatSampul(d.id)}" alt="" draggable="false" referrerpolicy="no-referrer"><i class="kilap"></i>`:"";
const ambilSampul=id=>{if(bolehSampul(id)&&!KENA.has(id)){const i=new Image;i.referrerPolicy="no-referrer";i.onload=()=>KENA.add(id);i.onerror=()=>LUPUT.add(id);i.src=alamatSampul(id)}};
document.addEventListener("load",e=>{const i=e.target;if(!i.dataset?.smp)return;const r=i.naturalWidth/i.naturalHeight;if(i.naturalWidth<60){LUPUT.add(i.dataset.smp);return i.remove()}KENA.add(i.dataset.smp);i.classList.toggle("utuh",r<.58||r>.8);i.classList.add("on");if($("asalsampul"))$("asalsampul").style.visibility=""},true);
document.addEventListener("error",e=>{const i=e.target;if(i?.dataset?.smp){LUPUT.add(i.dataset.smp);i.remove()}},true);
const PENDEK={"ksatria-puteri":"Ksatria, Puteri, dan Bintang Jatuh",armstrong:"Handbook of HRM Practice",happiness:"Happiness","uses-history":"Uses and Disadvantages of History","david-strauss":"David Strauss",bentham:"Principles of Morals and Legislation","oecd-soe":"OECD Guidelines on SOE Governance"},pendek=d=>d.sp||PENDEK[d.id]||(d.b.length>34?d.b.split(/:| \(/)[0]:d.b);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,p)=>a+(b-a)*p,halus=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,lepas=p=>1-Math.pow(1-p,3);
const kanvas=document.createElement("canvas").getContext("2d"),lebar=(s,f)=>{kanvas.font=f;return kanvas.measureText(s).width};
/* The lamp: on is the day view, off is the night view. Without a choice it follows the device. */
const akar=document.documentElement;let TT=false;
const lampuKe=(gelap,ingat)=>{TT=gelap;akar.dataset.lampu=gelap?"off":"on";if(ingat)store.set("lampu",akar.dataset.lampu)};
lampuKe((store.get("lampu",null)??(akar.dataset.theme?akar.dataset.theme==="dark"?"off":"on":matchMedia("(prefers-color-scheme:dark)").matches?"off":"on"))==="off");
