/* Data, language and state. Everything in src/*.js is joined into one block by page.py, in this order: core, art, room, oyen, bench, app. */
// Fields: id, b book, a author, t theme, s "read this when", k academic concept, ak academic paraphrase, n caveat, ref APA, h plain headline, ez plain text, c small thing to try
const LEMARI=/*LEMARI*/,THEMES=Object.assign({},...LEMARI.map(l=>l.t));
/*DATA*/
/*BAHASA*/
const CONTOH=["influence-17","designing-organizations-15","driven-5","fearless-organization-13","surrounded-by-idiots-15","hrm-bratton-gold-3","competitive-advantage-3","give-and-take-15","leading-change-7","what-you-do-7"];
const CONTOH_EN=["war-and-peace-2","crime-punishment-2","the-plague-9","metamorphosis-20","notes-underground-4","brothers-karamazov-4","the-trial-6","no-exit-12","siddhartha-20","the-fall-10"];
const $=i=>document.getElementById(i),plain=s=>{const d=document.createElement("div");d.innerHTML=s;return d.textContent},num=n=>n.toLocaleString(st.lang==="en"?"en-GB":"id-ID"),esc=s=>s.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const store={get(k,d){try{return JSON.parse(localStorage.getItem("makeitez-"+k))??d}catch{return d}},set(k,v){try{localStorage.setItem("makeitez-"+k,JSON.stringify(v))}catch{}}};
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,shuffle=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
let saved=new Set(store.get("saved",[])),baca=store.get("baca",{}),catatan=store.get("catatan",{}),st={lang:store.get("lang","en"),asli:store.get("asli",false),mode:store.get("mode","dua"),theme:"",q:""},cap=60,ALL=[],BY={},here="",homeY=0,sibuk=false;
/* Language. L() picks the interface wording, EN holds translated ideas, TEKS the originals, one file per language, all fetched on demand. */
const L=(i,e)=>st.lang==="en"?e:i,tema=k=>L(THEMES[k],TEMA_EN[k]),kalau=d=>L(d.s,SIT[d.id]),EN={},TEKS={},minta={};
const BHS={ru:["Русский","Rusia","Russian"],ja:["日本語","Jepang","Japanese"],de:["Deutsch","Jerman","German"],fr:["Français","Prancis","French"],da:["Dansk","Denmark","Danish"],sv:["Svenska","Swedia","Swedish"],grc:["Ἑλληνική","Yunani Kuno","Ancient Greek"],la:["Latina","Latin","Latin"]};
const ambilBerkas=f=>minta[f]??=fetch(f).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{delete minta[f];toast(L("Terjemahan gagal dimuat. Coba lagi sebentar.","The translation didn't load. Try again in a moment."));return null});
const pustaka=r=>L(r,r.replace(/Karya asli terbit/g,"Original work published").replace(/Kumpulan pertama terbit/g,"First collected").replace(/Ditulis (\d+), terbit/g,"Written $1, published").replace(/Catatan (\d+) sampai (\d+), disusun dan diterbitkan orang lain sejak/g,"Notes from $1 to $2, compiled and published by others from").replace(/ sampai /g," to "));
/* What the left page shows: the original language when it is wanted and exists */
const isi=x=>{const [l]=ASLI[x.bk.id]||[],t=st.asli&&ADA.has(x.bk.id)&&TEKS[l]?.[x.bk.id]?.[x.i-1];return t?{k:t[0],ak:t[1],l}:{k:x.k,ak:x.ak,l:x.l}};
const siapkan=async d=>{const [l]=ASLI[d.id]||[];if(!st.asli||!ADA.has(d.id)||TEKS[l])return false;const m=await ambilBerkas(`asli-${l}.json`);if(!m)return false;TEKS[l]=m;if(l==="ja"&&!$("fj")){const e=document.createElement("link");e.id="fj";e.rel="stylesheet";e.href="https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@400;600&display=swap";document.head.append(e)}return true};
const tab=d=>ADA.has(d.id)?`<div class="tb" role="group" aria-label="${L("Bahasa halaman ini","Language of this page")}"><button type="button" data-asli="" aria-pressed="${!st.asli}">${BY[d.id][0].l==="en"?"English":"Indonesia"}</button><button type="button" data-asli="1" aria-pressed="${st.asli}" lang="${ASLI[d.id][0]}">${BHS[ASLI[d.id][0]][0]}</button></div>`:"";
const URUT=Object.keys(THEMES).flatMap(t=>DATA.filter(d=>d.t===t)),BUKU=Object.fromEntries(DATA.map(d=>[d.id,d]));
/* Two rooms side by side: the study holds non-fiction, the music room holds the literature cabinet */
const FIKSI=new Set(Object.keys(LEMARI.find(l=>l.id==="sastra").t)),fiksi=d=>FIKSI.has(d.t);let RUANG=store.get("ruang","non");const diRak=()=>URUT.filter(d=>fiksi(d)===(RUANG==="fiksi"));
const item=(d,x,i)=>{const e=st.lang==="en"&&EN[d.id]?.[i-1],y=e?{k:e[0],ak:e[1],h:e[2],ez:e[3],c:e[4],l:"en"}:{k:x.k,ak:x.ak,n:x.n,h:x.h,ez:x.ez,c:x.c,l:"id"};return{...y,id:i>1?d.id+"-"+i:d.id,i,bk:d,ref:x.ref||d.ref,hay:plain([d.b,d.a,...(i===1?[d.s,SIT[d.id]]:[]),ASLI[d.id]?.[1]||"",x.ref||"",y.k,y.ak,y.h,y.ez,y.c||"",tema(d.t)].join(" ")).toLowerCase()}};
let IDE=[];
function index(more){IDE=more;ALL=[];BY={};for(const d of DATA){BY[d.id]=[item(d,d,1),...more.filter(m=>m.b===d.id).map((m,i)=>item(d,m,i+2))];ALL.push(...BY[d.id])}}
const prog=id=>baca[id]||{i:0,s:[]};
const CEK='<svg viewBox="0 0 16 16" fill="none" stroke="#1b1c45" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8.500 3.300 3.300L13 4.500"/></svg>';

const surname=a=>/^Harvard/.test(a)?"HBR":a==="World Bank"?a:a.split(/,| dkk/)[0].replace(/ \(.*/,"").trim().split(" ").pop(),gaya=d=>[0,1,3,2,0,3,1][URUT.indexOf(d)%7];
const PENDEK={armstrong:"Handbook of HRM Practice",happiness:"Happiness","uses-history":"Uses and Disadvantages of History","david-strauss":"David Strauss",bentham:"Principles of Morals and Legislation","oecd-soe":"OECD Guidelines on SOE Governance"},pendek=d=>PENDEK[d.id]||(d.b.length>34?d.b.split(/:| \(/)[0]:d.b);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,p)=>a+(b-a)*p,halus=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,lepas=p=>1-Math.pow(1-p,3);
const kanvas=document.createElement("canvas").getContext("2d"),lebar=(s,f)=>{kanvas.font=f;return kanvas.measureText(s).width};
/* The lamp: on is the day view, off is the night view. Without a choice it follows the device. */
const akar=document.documentElement;let TT=false;
const lampuKe=(gelap,ingat)=>{TT=gelap;akar.dataset.lampu=gelap?"off":"on";if(ingat)store.set("lampu",akar.dataset.lampu)};
lampuKe((store.get("lampu",null)??(akar.dataset.theme?akar.dataset.theme==="dark"?"off":"on":matchMedia("(prefers-color-scheme:dark)").matches?"off":"on"))==="off");
/* The idea on the desk: where you stopped, or one of a few good openers */
const lanjutan=()=>Object.entries(baca).filter(([id,p])=>BUKU[id]&&p.i&&!p.done).filter(([id])=>fiksi(BUKU[id])===(RUANG==="fiksi")).sort((a,b)=>b[1].at-a[1].at)[0];
