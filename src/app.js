{
// Fields: id, b book, a author, t theme, s "read this when", k academic concept, ak academic paraphrase, n caveat, ref APA, h plain headline, ez plain text, c small thing to try
const LEMARI=/*LEMARI*/,THEMES=Object.assign({},...LEMARI.map(l=>l.t));
/*DATA*/
/*BAHASA*/
const CONTOH=["influence-17","designing-organizations-15","driven-5","fearless-organization-13","surrounded-by-idiots-15","hrm-bratton-gold-3","competitive-advantage-3","give-and-take-15","leading-change-7","what-you-do-7"];
const CONTOH_EN=["influence-17","crime-punishment-3","twilight-idols-9","the-plague-9","metamorphosis-20","beyond-good-evil-12","notes-underground-4","anna-karenina-19","no-exit-13","siddhartha-20"];
const $=i=>document.getElementById(i),plain=s=>{const d=document.createElement("div");d.innerHTML=s;return d.textContent},num=n=>n.toLocaleString(st.lang==="en"?"en-GB":"id-ID"),esc=s=>s.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const store={get(k,d){try{return JSON.parse(localStorage.getItem("makeitez-"+k))??d}catch{return d}},set(k,v){try{localStorage.setItem("makeitez-"+k,JSON.stringify(v))}catch{}}};
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,shuffle=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
let saved=new Set(store.get("saved",[])),baca=store.get("baca",{}),st={lang:store.get("lang","id"),asli:store.get("asli",false),mode:store.get("mode","dua"),lem:"",theme:"",q:""},cap=60,ALL=[],BY={},here="",homeY=0,sibuk=false;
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
const item=(d,x,i)=>{const e=st.lang==="en"&&EN[d.id]?.[i-1],y=e?{k:e[0],ak:e[1],h:e[2],ez:e[3],c:e[4],l:"en"}:{k:x.k,ak:x.ak,n:x.n,h:x.h,ez:x.ez,c:x.c,l:"id"};return{...y,id:i>1?d.id+"-"+i:d.id,i,bk:d,ref:x.ref||d.ref,hay:plain([d.b,d.a,ASLI[d.id]?.[1]||"",x.ref||"",y.k,y.ak,y.h,y.ez,y.c||"",tema(d.t)].join(" ")).toLowerCase()}};
let IDE=[];
function index(more){IDE=more;ALL=[];BY={};for(const d of DATA){BY[d.id]=[item(d,d,1),...more.filter(m=>m.b===d.id).map((m,i)=>item(d,m,i+2))];ALL.push(...BY[d.id])}}
const prog=id=>baca[id]||{i:0,s:[]};
const CEK='<svg viewBox="0 0 16 16" fill="none" stroke="#1b1c45" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8.500 3.300 3.300L13 4.500"/></svg>';

/* ---- Shelf ---- */
const surname=a=>/^Harvard/.test(a)?"HBR":a==="World Bank"?a:a.split(/,| dkk/)[0].replace(/ \(.*/,"").trim().split(" ").pop(),gaya=d=>[0,1,3,2,0,3,1][URUT.indexOf(d)%7];
const PENDEK={armstrong:"Handbook of HRM Practice",happiness:"Happiness","uses-history":"Uses and Disadvantages of History","david-strauss":"David Strauss",bentham:"Principles of Morals and Legislation","oecd-soe":"OECD Guidelines on SOE Governance"},pendek=d=>PENDEK[d.id]||(d.b.length>34?d.b.split(/:| \(/)[0]:d.b);
/* Titles are measured, so a book is only as thick as its title needs */
const kanvas=document.createElement("canvas").getContext("2d"),lebar=(s,f)=>{kanvas.font=f;return kanvas.measureText(s).width},nama=d=>lebar(surname(d.a),"500 10px Gabarito");
const baris2=(t,f,max)=>{const l=[""];for(const w of t.split(" ")){const c=l.at(-1),n=c?c+" "+w:w;if(lebar(n,f)<=max||!c)l[l.length-1]=n;else l.push(w)}return Math.max(...l.map(x=>lebar(x,f)))<=max?l.length:99};
const huruf=(d,s)=>[1,2].includes(gaya(d))?`700 ${s}px Gabarito`:`600 ${s}px "STIX Two Text"`;
const TINGGI=[156,140,150,130,146,136,152,126,144],PJG=168,SEKAT=13;let ingat={};
const simpan=(k,d,f)=>({...(ingat[k+d.id]??=f(d,URUT.indexOf(d),pendek(d))??{x:1})});
/* A standing book: height, thickness and type size */
const tegak=d=>simpan("t",d,(d,i,t)=>{const p=nama(d)+(gaya(d)===3?34:26),kata=Math.max(...t.split(" ").map(x=>lebar(x,huruf(d,12)))),h=Math.max(TINGGI[i*5%9],Math.min(160,Math.ceil(kata+p+3)));let m;
  for(const s of [18,16,15,14,13,12.5,12]){const n=baris2(t,huruf(d,s),h-p-2);if(n>4)continue;const w=Math.ceil(n*s*1.06+(n>1?6:9));if(!m||w<m.w-3)m={w,s};if(n===1)break}
  m??={w:60,s:12};return{d,h,s:m.s,w:Math.max(24,m.w+[0,2,1,3,0][i%5])}});
/* A book lying flat, or null when its title needs more than two lines */
const rebah=d=>{const u=simpan("r",d,(d,i,t)=>{const r=PJG*.9-nama(d)-(gaya(d)===3?32:27);for(const s of [15,14,13,12.5])if(baris2(t,huruf(d,s),r)===1)return{d,s,h:25+[0,3,1][i%3]};return baris2(t,huruf(d,12.5),r)<3?{d,s:12.5,h:35}:null});return u.x?null:u};
const label=(d,k="")=>`<span class="label${k}" aria-hidden="true">${tema(d.t)}</span>`;
const spine=(u,side,lab="")=>{const d=u.d,p=prog(d.id),ada=BY[d.id].some(x=>saved.has(x.id)),i=URUT.indexOf(d);
  return`<li class="buk" style="--h:${u.h}px;${u.w?`--w:${u.w.toFixed(1)}px;`:""}--f:${u.s}px;--z:${-[2,8,4,11,3,6,9][i%7]}px" data-t="${d.t}">${lab}<a class="sp s${gaya(d)} ${side}" href="#${d.id}" data-b="${d.id}" aria-label="${d.b}, ${plain(d.a)}. ${L("Tema","Theme:")} ${tema(d.t)}${p.done?L(". Sudah selesai",". Finished"):p.i?L(`. Sampai gagasan ${p.i}`,`. Read up to idea ${p.i}`):""}"><b>${pendek(d)}</b><small>${surname(d.a)}</small>${p.done?`<span class="ok">${CEK}</span>`:""}${ada||p.i&&!p.done?'<i class="pt"></i>':""}</a></li>`};
const BENDA={tanaman:'<svg viewBox="0 0 64 120" width="58" height="109" aria-hidden="true"><path d="M31 74C30 52 20 40 6 36c1 20 9 32 25 38Zm2-2c-2-26 3-44 18-56 6 24 0 44-18 56Zm0 2c4-14 13-21 27-22-3 15-12 22-27 22ZM30 70C24 48 21 30 26 8c12 16 13 40 4 62Z" fill="#2f9e5b"/><path d="M31 74C24 58 16 46 6 36m27 36c3-22 9-40 18-56m-18 58c8-10 16-17 27-22M30 70C31 48 30 28 26 8" stroke="#1d6b3c" stroke-width="1.600" fill="none"/><path d="M12 74h40l-5 44a2 2 0 0 1-2 2H19a2 2 0 0 1-2-2Z" fill="#fff"/><path d="M38 74h14l-5 44a2 2 0 0 1-2 2h-8Z" fill="#c9cdf3"/><path d="M10 70h44v9H10Z" fill="#eef0ff"/><path d="M40 70h14v9H40Z" fill="#b9bfee"/></svg>',
mug:'<svg viewBox="0 0 74 100" width="64" height="86"><g><path d="M17 50 9 9 18 7l9 43Z" fill="#a6f07c"/><path d="m9 9 2-7 5-1 2 6Z" fill="#1b1c45"/><path d="M30 50V4h9v46Z" fill="#ffb3d6"/><path d="M30 6V0l9 2v4Z" fill="#1b1c45"/><path d="m42 50 8-38 9 2-8 38Z" fill="#ffe84d"/><path d="m50 12 3-7 5 2 1 7Z" fill="#1b1c45"/></g><path d="M56 60h6a10 10 0 0 1 0 24h-8" fill="none" stroke="#dfe2ff" stroke-width="6"/><path d="M8 44h50v48a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8Z" fill="#fff"/><path d="M44 44h14v48a8 8 0 0 1-8 8h-6Z" fill="#c9cdf3"/><path d="M8 62h50v7H8Z" fill="#ff7fb2"/></svg>',
bola:'<svg viewBox="0 0 66 92" width="58" height="81"><path d="M20 86h26v6H20Zm10-12h6v14h-6Z" fill="#fff"/><path d="M52 12a33 33 0 0 1-26 58" fill="none" stroke="#dfe2ff" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="36" r="27" fill="#8ee8ee"/><path d="M14 16c8-4 15 0 13 7s-9 5-10 12-8 5-12 2c0-8 3-16 9-21Zm21 14c7-3 16 1 21 7-1 8-5 15-11 20-6-2-6-9-10-13s-5-11 0-14Z" fill="#2f9e5b"/><path d="M36 10a27 27 0 0 1-4 53c14-1 25-13 25-27S48 12 36 10Z" fill="#1b1c45" opacity=".16"/></svg>',
jam:'<svg viewBox="0 0 70 84" width="62" height="74"><path d="m14 76-6 8m48-8 6 8" stroke="#1b1c45" stroke-width="5" stroke-linecap="round"/><circle cx="35" cy="46" r="32" fill="#ffbe6b"/><path d="M35 14a32 32 0 0 1 0 64c14-8 20-20 20-32S49 22 35 14Z" fill="#d98f35"/><circle cx="35" cy="46" r="24" fill="#fff"/><path d="M35 30v16l11 7" stroke="#1b1c45" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M13 17a12 12 0 0 1 14-9M57 17A12 12 0 0 0 43 8" stroke="#1b1c45" stroke-width="7" stroke-linecap="round"/></svg>'};
const benda=k=>`<li class="benda" aria-hidden="true">${BENDA[k]}</li>`,lapang={tanaman:66,mug:72,jam:70,bola:66};
let tata="";
const lolos=(l,k)=>(!st.lem||st.lem===l.id)&&(!st.theme||st.theme===k);
/* Fill bay after bay in category order. A category starts wherever the last one stopped; now and then a bay ends with a flat pile or a household object. */
function isiRak(B,W,pakai,nb,lebih=0){const taruh={...(nb===1?{3:"mug",9:"tanaman",16:"jam"}:{2:"tanaman",7:"mug",13:"jam"}),...(lebih?{10:"bola"}:0),...(lebih>1?{18:"tanaman"}:0)},bay=[];let i=0,akhir=-2;
  while(i<B.length){const b=bay.length,ob=taruh[b],isi=[],pile=[];let sisa=pakai-(ob?lapang[ob]:0);
    const ambil=()=>{while(i<B.length){const u=tegak(B[i]);if(u.w>sisa)return;sisa-=u.w;isi.push(u);i++}};
    if(!ob&&b-akhir>=(nb===1?4:3)&&B.length-i>9){sisa-=PJG+4;ambil();let t=0;while(i<B.length){const u=rebah(B[i]);if(!u||t+u.h>146)break;t+=u.h;pile.push(u);i++}
      if(t<100){i-=pile.length;pile.length=0;sisa+=PJG+4;ambil()}else akhir=b}else ambil();
    bay.push({isi,pile,ob,sisa:sisa+W-pakai})}
  return bay}
function shelf(force){const el=$("pentas"),w=el.clientWidth-parseFloat(getComputedStyle(el).paddingLeft)*2,nb=innerWidth>=1100?3:innerWidth>=700?2:1,key=[nb,w,st.lem,st.theme,st.lang].join();if(!force&&key===tata)return;tata=key;
  const B=LEMARI.flatMap(l=>Object.keys(l.t).filter(k=>lolos(l,k)).flatMap(k=>DATA.filter(d=>d.t===k))),W=Math.floor((w-SEKAT*(nb+1))/nb);
  /* Try looser packings and up to two more objects, and keep the one whose last row ends fullest */
  let bay=isiRak(B,W,W,nb);const N=Math.ceil(bay.length/nb)*nb;
  let rugi=1e9;if(N>nb)for(let k=0;k<3;k++)for(let p=W;p>W*.8;p-=2){const c=isiRak(B,W,p,nb,k),r=c.at(-1).sisa+(W-p)*.5+k*12;if(c.length===N&&r<rugi){rugi=r;bay=c}}
  /* A short selection gets a narrower case instead of empty bays */
  const kol=Math.min(nb,bay.length),lw=SEKAT+kol*(W+SEKAT),ujung=bay.at(-1),rows=[];let lalu="";for(let n=0;n<bay.length;n+=kol)rows.push(bay.slice(n,n+kol));while(rows.at(-1).length<kol)rows.at(-1).push(null);
  $("rak").innerHTML=`<div class="almari"${kol<nb?` style="width:${lw}px"`:""}>${rows.map((r,n)=>`<div class="baris" style="--py:${Math.max(-95,102-100*n)}%;z-index:${60-n}"><i class="dinding"></i><i class="langit"></i><i class="lantai"></i><i class="sisi a"></i><i class="sisi b"></i><div class="tepi"></div><div class="isi">${r.map((q,k)=>{
    const mulai=SEKAT+k*(W+SEKAT),sekat=k<kol-1?`<i class="sekat ${mulai+W<lw/2?"ka":"ki"}"></i>`:"";if(!q)return`<ul style="width:${W}px"></ul>${sekat}`;
    const longgar=q===ujung&&q.sisa>90,tambah=q.isi.length&&!longgar?q.sisa/q.isi.length:0;let x=mulai,o="";
    for(const u of q.isi){u.w+=tambah;o+=spine(u,x+u.w/2<lw/2?"ka":"ki",u.d.t!==lalu?label(u.d,x-mulai+lebar(tema(u.d.t),"700 10.5px Gabarito")+14>W?" kn":""):"");lalu=u.d.t;x+=u.w}
    if(q.pile.length){const baru=q.pile.find(u=>u.d.t!==lalu);o+=`<li class="tumpuk"${baru?` data-t="${baru.d.t}"`:""}>${baru?label(baru.d," kn"):""}<ul>${[...q.pile].reverse().map(u=>spine(u,"")).join("")}</ul></li>`;lalu=q.pile.at(-1).d.t}
    return`<ul style="width:${W}px">${o}${q.ob?benda(q.ob):longgar?benda("tanaman"):""}</ul>${sekat}`}).join("")}</div><i class="tiang a"></i><i class="tiang b"></i></div>`).join("")}</div>`}
let undian=shuffle(DATA).slice(0,3);
function home(){
  const chip=(a,on,v)=>`<button type="button" ${a} aria-pressed="${on}"><span>${v}</span></button>`,l0=LEMARI.find(l=>l.id===st.lem);
  $("saring").innerHTML=`<div>${chip('data-l=""',!st.lem,L(`Semua ${DATA.length} buku`,`All ${DATA.length} books`))}${LEMARI.map(l=>chip(`data-l="${l.id}"`,st.lem===l.id,L(l.nama,l.en))).join("")}</div>`+(l0&&Object.keys(l0.t).length>1?`<div>${Object.keys(l0.t).map(k=>chip(`data-t="${k}"`,st.theme===k,tema(k))).join("")}</div>`:"");
  shelf(true);
  const l=Object.entries(baca).filter(([id,p])=>BUKU[id]&&p.i&&!p.done).sort((a,b)=>b[1].at-a[1].at)[0];
  $("slip").innerHTML=(l?`<a class="lj" href="#${l[0]}-${l[1].i}">${L("Lanjut dari gagasan","Pick up at idea")} ${l[1].i}<small>${BUKU[l[0]].b}</small></a>`:"")+undian.slice(0,l?2:3).map(d=>`<a href="#${d.id}" data-tarik="${d.id}" data-t="${d.t}">${kalau(d)}<small>${d.b}</small></a>`).join("");
  if(!$("soal").firstChild)$("soal").innerHTML=Object.keys(THEMES).map(k=>`<section data-t="${k}"><h3>${tema(k)}</h3><ul>${DATA.filter(d=>d.t===k).map(d=>`<li><a href="#${d.id}" data-tarik="${d.id}"><b>${kalau(d)}</b><small>${d.b}</small></a></li>`).join("")}</ul></section>`).join("");hitung()}
const hitung=()=>{$("simpanan").textContent=L("Tersimpan","Saved")+(saved.size?` (${saved.size})`:"")};

/* ---- Pieces ---- */
const own=x=>x.ref!==x.bk.ref,num20=d=>BY[d.id].length;
const box=d=>{const n=d.b.length,f=n<9?.21:n<14?.17:n<20?.142:n<34?.118:n<52?.098:.082,w=Math.max(...d.b.split(/[ -]/).map(s=>s.length));return`<div class="b3" data-t="${d.t}" style="--bf:${Math.min(f,1.32/w).toFixed(3)}"><div class="b3k s${gaya(d)}"><div class="bl"></div><div class="hr"></div><div class="ht"></div><div class="hb"></div><div class="pg"><span>${d.b}</span>${surname(d.a)}</div><div class="dp"><u>${d.b.replace(/^(The|What|HBR.s 10 Must Reads on|HBR Guide to) /,"")[0]}</u><b>${d.b}</b><small>${d.a}</small></div></div></div>`};
const back='<svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2.500" aria-hidden="true"><path d="M8 2 2 8l6 6"/></svg>';
const seg=()=>`<div class="seg" role="group" aria-label="${L("Versi yang tampil","Version shown")}">${[["dua",L("Dua versi","Both")],["ak",L("Akademis","Academic")],["ez","EZ"]].map(([k,v])=>`<button type="button" data-m="${k}" aria-pressed="${st.mode===k}">${v}</button>`).join("")}</div>`;
const bar=(to,name,label,right="",cls="")=>`<div class="bar ${cls}"><a class="t" href="#${to}" ${to?"":"data-rak"}>${back}${name}</a><span id="di">${label}</span>${right}</div>`;
const tetangga=d=>{const i=URUT.indexOf(d),p=URUT.at(i-1),n=URUT[(i+1)%URUT.length];return`<nav class="lanjut" aria-label="${L("Buku lain","Other books")}"><a href="#${p.id}" data-t="${p.t}"><span>${L("Di sebelah kiri","To the left")}</span><b>${p.b}</b></a><a href="#${n.id}" data-t="${n.t}"><span>${L("Di sebelah kanan","To the right")}</span><b>${n.b}</b></a></nav><div class="papan"></div>`};
const ref=x=>`<details><summary>${L("Daftar pustaka","Reference")}</summary><p>${pustaka(x.ref)}</p></details>`;

/* Book in hand */
function tangan(d){const p=prog(d.id),n=num20(d),mulai=p.done?L("Baca lagi dari awal","Read it again"):p.i?L(`Lanjut dari gagasan ${p.i}`,`Pick up at idea ${p.i}`):L("Mulai baca","Start reading"),[ol,ob]=ASLI[d.id]||[],on=ol&&L(BHS[ol][1],BHS[ol][2]);
  return bar("",L("Rak","Shelf"),d.b)+`<div class="meja masuk" data-t="${d.t}"><div class="tangan"><div class="tempat" id="tempat">${box(d)}</div><div class="rinci"><h2 tabindex="-1">${d.b}</h2><p class="oleh">${d.a}</p>${ol?`<p class="asl">${ob.toLowerCase()===d.b.toLowerCase()?L(`Ditulis dalam bahasa ${on}`,`Written in ${on}`):L(`Judul asli dalam bahasa ${on}: `,`Original title in ${on}: `)+`<span lang="${ol}">${ob}</span>`}</p>`:""}<p class="kl">${L("Cocok dibaca kalau","Read this when")}</p><strong>${kalau(d)}</strong>${st.lang==="en"&&BY[d.id][0].l!=="en"?`<p class="blm">This book isn’t in English yet. Its ideas are shown in Indonesian.</p>`:""}
  ${p.i?`<div class="maju" role="img" aria-label="${L(`${p.s.length} dari ${n} gagasan sudah dibaca`,`${p.s.length} of ${n} ideas read`)}"><i style="width:${p.s.length/n*100}%"></i></div><p>${p.done?L("Sudah selesai dibaca","Finished"):L(`${p.s.length} dari ${n} gagasan sudah dibaca`,`${p.s.length} of ${n} ideas read`)}</p>`:""}
  <div class="aksi"><a class="key g" href="#${d.id}-${p.done||!p.i?1:p.i}">${mulai}</a><a class="t" href="#${d.id}-semua">${L(`Lihat ${n} gagasan sekaligus`,`See all ${n} ideas at once`)}</a></div></div></div></div>
  <section class="lembar" data-t="${d.t}"><h3>${L("Isi bukunya","What’s inside")}</h3><ol>${BY[d.id].map(x=>`<li${p.s.includes(x.i)?' class="sd"':""}><a href="#${d.id}-${x.i}"><i>${x.i}</i><span lang="${x.l}">${x.h}</span></a></li>`).join("")}</ol><p class="ref">${pustaka(d.ref)}</p><button class="t" type="button" data-copy="ref">${L("Salin daftar pustaka","Copy the reference")}</button></section>`+tetangga(d)}

/* Open book, one idea per spread */
const kiri=x=>{const y=isi(x);return`<div class="kp"><span>${x.bk.b}</span></div>${tab(x.bk)}<h3 lang="${y.l}">${y.k}</h3><p lang="${y.l}">${y.ak}</p>${x.n?`<p class="cat"><b>${L("Perlu diingat.","Keep in mind.")}</b> ${x.n}</p>`:""}${own(x)?ref(x):""}<div class="bw"><b>${x.i}</b><button class="t" type="button" data-copy="ak">${L("Salin kutipan","Copy the citation")}</button></div>`};
const kanan=x=>`<button class="ptb" type="button" data-save aria-pressed="${saved.has(x.id)}" aria-label="${L("Simpan gagasan ini","Save this idea")}"><i></i><span>${saved.has(x.id)?L("Disimpan","Saved"):L("Simpan","Save")}</span></button><div class="kp"><span>${L("Versi EZ","EZ version")}</span></div><h3 lang="${x.l}"><span class="hl">${x.h}</span></h3><p lang="${x.l}">${x.ez}</p>${x.c?`<p class="coba" lang="${x.l}"><b>${L("Coba.","Try it.")}</b> ${x.c}</p>`:""}<div class="bw"><button class="t" type="button" data-copy="ez">${L("Salin versi EZ","Copy the EZ version")}</button><b></b></div>`;
function buka(d,i){const n=num20(d),x=BY[d.id][i-1];
  return bar(d.id,L("Tutup buku","Close the book"),d.b,`<a class="t" href="#${d.id}-semua">${L("Lihat semua","See all")}</a>`)+`<div class="meja" data-t="${d.t}"><div class="buka"><div class="kitab" id="kitab" style="--i:${i}"><div class="alas"></div><div class="tepian ki"></div><div class="tepian ka"></div><article class="hal ki" aria-live="polite">${kiri(x)}</article><article class="hal ka" aria-live="polite">${kanan(x)}</article></div>
  <div class="kendali"><button class="key w" type="button" id="prev" aria-label="${L("Sebelumnya","Back")}">${back}<span>${L("Sebelumnya","Back")}</span></button><label class="geser"><span id="ke"></span><input type="range" id="loncat" min="1" max="${n}" value="${i}" aria-label="${L("Loncat ke gagasan","Jump to idea")}"></label><button class="key g" type="button" id="next"></button></div></div></div>`}
function tepian(d,i){const n=num20(d),k=$("kitab");k.querySelector(".tepian.ki").style.setProperty("--a",3+i/n*13);k.querySelector(".tepian.ka").style.setProperty("--a",3+(n-i)/n*13);
  const ke=L(`Gagasan ${i} dari ${n}`,`Idea ${i} of ${n}`);$("ke").textContent=ke;$("loncat").value=i;$("loncat").setAttribute("aria-valuetext",ke);$("prev").disabled=i<2;$("next").textContent=i<n?L("Berikutnya","Next"):innerWidth<700?L("Uji ingatan","Test yourself"):L("Selesai, uji ingatan","Done, test yourself");
  const p=prog(d.id);if(!p.s.includes(i))p.s=[...p.s,i];p.i=i;p.at=Date.now();if(p.done&&i<n)p.done=false;baca[d.id]=p;store.set("baca",baca)}
/* Turn one leaf. Going forward the leaf carries the old right page and the new left page. */
function balik(d,to){const from=buka.i,n=num20(d);if(sibuk||to<1||to>n||to===from)return;const k=$("kitab"),L=k.querySelector(":scope>.hal.ki"),R=k.querySelector(":scope>.hal.ka"),x=BY[d.id][to-1],fwd=to>from,one=innerWidth<700;
  buka.i=to;here=d.id+"-"+to;try{history.replaceState(null,"","#"+here)}catch{}
  const beres=()=>{L.innerHTML=kiri(x);R.innerHTML=kanan(x);sibuk=false};tepian(d,to);if(calm){beres();if(one)scrollTo(0,$("isi").offsetTop);return}sibuk=true;if(one)scrollTo(0,$("isi").offsetTop);
  const leaf=document.createElement("div");leaf.className="lipat "+(fwd?"n":"p");leaf.setAttribute("aria-hidden","true");leaf.inert=true;const t={duration:one?420:620,easing:"cubic-bezier(.45,.05,.25,1)",fill:"forwards"};
  if(one){const h=k.offsetHeight;leaf.innerHTML=`<div class="hal" style="padding:0;display:grid;align-content:start"></div>`;const f=leaf.firstChild,old=[L.cloneNode(true),R.cloneNode(true)];
    if(fwd){f.append(...old);L.innerHTML=kiri(x);R.innerHTML=kanan(x);k.append(leaf)}else{const a=L.cloneNode(),b=R.cloneNode();a.innerHTML=kiri(x);b.innerHTML=kanan(x);f.append(a,b);k.append(leaf)}
    f.style.minHeight=h+"px";const q=[{transform:"rotateY(0deg)","--gelap":0},{transform:"rotateY(-92deg)","--gelap":.3}];leaf.animate(fwd?q:q.reverse(),t).finished.then(()=>{leaf.remove();beres()});return}
  leaf.innerHTML=fwd?`<div class="hal ka">${R.innerHTML}</div><div class="hal ki">${kiri(x)}</div>`:`<div class="hal ki">${L.innerHTML}</div><div class="hal ka">${kanan(x)}</div>`;
  k.append(leaf);(fwd?R:L).innerHTML=(fwd?kanan:kiri)(x);
  leaf.animate([{transform:"rotateY(0deg)","--gelap":0},{"--gelap":.22,offset:.5},{transform:`rotateY(${fwd?-180:180}deg)`,"--gelap":0}],t).finished.then(()=>{leaf.remove();beres()})}

/* Recall: five cards, answer in your head first */
let uji;
function ujian(d){const p=prog(d.id);p.done=true;p.i=num20(d);baca[d.id]=p;store.set("baca",baca);uji={d,q:shuffle(BY[d.id]).slice(0,5),n:0,ya:0,lupa:[]};return bar(d.id,L("Tutup buku","Close the book"),L("Uji ingatan","Test yourself"))+`<div class="meja" data-t="${d.t}"><div class="ujian" id="ujian"></div></div>`+tetangga(d)}
function kartu(){const {d,q,n}=uji,x=q[n],u=$("ujian");
  if(!x){const l=uji.lupa;u.innerHTML=`<div><h2 tabindex="-1">${l.length?L(`Ingat ${uji.ya} dari ${q.length}`,`You remembered ${uji.ya} of ${q.length}`):L("Semuanya masih nempel","All of it stuck")}</h2><p>${l.length?L("Yang belum nempel bisa dibuka lagi sekarang, selagi masih hangat.","Open the ones that slipped now, while they’re still warm."):L("Coba ulangi minggu depan. Kalau masih ingat, berarti sudah jadi milikmu.","Try again next week. If you still know them, they’re yours.")}</p>${l.length?`<ul class="ulang">${l.map(y=>`<li><a href="#${d.id}-${y.i}">${y.h}</a></li>`).join("")}</ul>`:""}<div class="aksi"><button class="key g" type="button" data-ulang>${L("Uji lagi","Test again")}</button><a class="t" href="#" data-rak>${L("Kembali ke rak","Back to the shelf")}</a></div></div><div class="tempat">${box(d)}</div>`;u.querySelector("h2").focus({preventScroll:true});return}
  u.innerHTML=`<div><h2 tabindex="-1">${n?L(`Kartu ${n+1} dari ${q.length}`,`Card ${n+1} of ${q.length}`):L("Bukunya ditutup dulu. Masih ingat?","Book closed. Still remember?")}</h2><p>${L("Lihat istilahnya, jawab dalam hati pakai bahasamu sendiri, baru balik kartunya.","Look at the term, answer in your head in your own words, then flip the card.")}</p><div class="aksi" id="nilai"><button class="key g" type="button" data-balik>${L("Balik kartunya","Flip the card")}</button><a class="t" href="#${d.id}">${L("Lewati","Skip")}</a></div></div><div class="kartu k${Math.min(2,q.length-1-n)}"><button class="kin" type="button" data-balik aria-label="${L(`Istilah: ${plain(x.k)}. Balik kartu`,`Term: ${plain(x.k)}. Flip the card`)}"><span><small>${d.b}</small><b>${x.k}</b><small>${L("Artinya apa, ya?","What does it mean?")}</small></span><span aria-hidden="true"><b><i class="hl">${x.h}</i></b><small>${x.ez}</small></span></button></div>`}
function jawab(ok){const {q,n}=uji;ok?uji.ya++:uji.lupa.push(q[n]);uji.n++;kartu()}

/* Everything at once, search results, saved ideas */
const idea=(x,src)=>{const on=saved.has(x.id),y=src?x:isi(x);return`<article class="ide" data-id="${x.id}" data-t="${x.bk.t}"><div class="no"><span>${x.i}</span><button class="pita" type="button" data-save aria-pressed="${on}" aria-label="${L("Simpan gagasan","Save idea")} ${x.i}: ${plain(x.h)}" title="${L("Simpan","Save")}"><svg viewBox="0 0 20 28" aria-hidden="true"><path d="M2 2h16v24l-8-6-8 6z"/></svg></button></div>
<div class="cetak">${src?`<p class="dari"><a href="#${x.bk.id}-${x.i}">${x.bk.b}</a>, ${x.bk.a}</p>`:""}<h3 lang="${y.l}">${y.k}</h3><p lang="${y.l}">${y.ak}</p>${x.n?`<p class="cat"><b>${L("Perlu diingat.","Keep in mind.")}</b> ${x.n}</p>`:""}${src||own(x)?ref(x):""}<button class="t" type="button" data-copy="ak">${L("Salin kutipan","Copy the citation")}</button></div>
<div class="obrol" lang="${x.l}"><h3><span class="hl">${x.h}</span></h3><p>${x.ez}</p>${x.c?`<p class="coba"><b>${L("Coba.","Try it.")}</b> ${x.c}</p>`:""}<button class="t" type="button" data-copy="ez">${L("Salin versi EZ","Copy the EZ version")}</button></div></article>`};
const semua=d=>bar(d.id,L("Kembali","Back"),d.b,seg(),"ls")+`<div class="hasil"><h2 tabindex="-1">${d.b}</h2><p>${d.a}</p>${tab(d)}</div>`+BY[d.id].map(x=>idea(x)).join("")+tetangga(d);
function list(title,note,r,books=[]){
  return bar("",L("Rak","Shelf"),title,seg(),"ls")+`<div class="hasil"><h2 tabindex="-1">${title}</h2>${note?`<p>${note}</p>`:""}${books.length?`<div class="punggung">${books.map(d=>`<a href="#${d.id}" data-t="${d.t}">${d.b}</a>`).join("")}</div>`:""}</div>`+r.slice(0,cap).map(x=>idea(x,true)).join("")+(r.length>cap?`<div class="lagi"><button class="key" type="button" data-more>${L(`Tampilkan ${num(Math.min(60,r.length-cap))} lagi`,`Show ${num(Math.min(60,r.length-cap))} more`)}</button></div>`:"")}
function hits(){const w=st.q.toLowerCase().split(/\s+/),r=ALL.filter(x=>w.every(y=>x.hay.includes(y))),b=DATA.filter(d=>w.every(y=>(d.b+" "+d.a+" "+(ASLI[d.id]?.[1]||"")).toLowerCase().includes(y)));
  return r.length?list(L(`${num(r.length)} gagasan soal “${esc(st.q)}”`,`${num(r.length)} ${r.length>1?"ideas":"idea"} about “${esc(st.q)}”`),"",r,b):list(L(`Belum ada soal “${esc(st.q)}”`,`Nothing about “${esc(st.q)}” yet`),L("Coba kata yang lebih umum, misalnya gaji, rapat, atau bos. Nama penulis juga bisa.","Try a broader word, such as salary, meeting or boss. Author names work too."),[])}

/* ---- Routing: "" shelf, id book in hand, id-7 open at idea 7, id-semua all, id-selesai recall, tersimpan ---- */
function baca_alamat(h){if(!h)return{v:"rak"};if(h==="tersimpan")return{v:"simpan"};if(BUKU[h])return{v:"tangan",d:BUKU[h]};const m=h.match(/^(.+)-(\d+|semua|selesai)$/),d=m&&BUKU[m[1]];if(!d)return{v:"rak"};
  return /\d/.test(m[2])?{v:"buka",d,i:Math.max(1,Math.min(num20(d),+m[2]))}:{v:m[2],d}}
let kini={v:"rak"};
function draw(){const r=st.q?{v:"cari"}:baca_alamat(here);kini=r;document.body.dataset.mode=st.mode;document.body.dataset.v=r.v;$("tip").hidden=true;$("terbang").innerHTML="";sibuk=false;
  let html="";if(r.v==="cari")html=hits();else if(r.v==="simpan"){const a=ALL.filter(x=>saved.has(x.id));html=list(a.length?L(`${num(a.length)} gagasan kamu simpan`,`${num(a.length)} ${a.length>1?"ideas":"idea"} you saved`):L("Belum ada yang disimpan","Nothing saved yet"),a.length?"":L("Buka satu buku, lalu tarik pita di pojok halaman. Yang disimpan muncul di sini, di peramban ini saja.","Open a book and pull the ribbon in the corner of the page. Saved ideas show up here, in this browser only."),a)}
  else if(r.v==="tangan")html=tangan(r.d);else if(r.v==="buka"){buka.i=r.i;html=buka(r.d,r.i)}else if(r.v==="semua")html=semua(r.d);else if(r.v==="selesai")html=ujian(r.d);
  const rak=r.v==="rak";$("isi").hidden=rak;$("depan").hidden=!rak;$("isi").innerHTML=html;hitung();if(rak)home();if(r.v==="buka")tepian(r.d,r.i);if(r.v==="selesai")kartu();if(r.v==="buka"||r.v==="semua")siapkan(r.d).then(y=>{if(y&&kini.d===r.d)segarkan()})}
/* Redraw the academic side in place, without turning a page or moving the scroll */
function segarkan(){const y=scrollY;if(kini.v==="buka"){const p=$("kitab").querySelector(":scope>.hal.ki");p.innerHTML=kiri(BY[kini.d.id][buka.i-1])}else if(kini.v==="semua"){$("isi").innerHTML=semua(kini.d);scrollTo(0,y)}}
const tengah=r=>[r.left+r.width/2,r.top+r.height/2];
/* The book travels between its slot on the shelf and your hand */
function terbang(d,slot,rest,pulang){const w=rest.width,h=rest.height,o=$("terbang");o.innerHTML=box(d);const b=o.firstChild,k=b.firstChild,[ax,ay]=tengah(slot),[bx,by]=tengah(rest),rebah=slot.width>slot.height,s=(rebah?slot.width:slot.height)/h,putar=rebah?" rotate(-90deg)":" rotate(0deg)";b.style.cssText+=`;--bw:${w}px;left:${rest.left}px;top:${rest.top}px`;
  const far={transform:`translate(${ax-bx}px,${ay-by}px) scale(${s})${putar}`},near={transform:"none"},mid={transform:`translate(${(ax-bx)*.32}px,${(ay-by)*.32-34}px) scale(${Math.max(1.06,s)}) rotate(0deg)`,offset:.55},pg={transform:"rotateX(0deg) rotateY(90deg)"},dp={transform:"rotateX(5deg) rotateY(27deg)"};
  const t={duration:pulang?560:860,easing:"cubic-bezier(.35,.02,.2,1)",fill:"both"},q=[far,mid,near];b.animate(pulang?[near,{...mid,offset:.45},far]:q,t);return k.animate(pulang?[dp,pg]:[pg,{...pg,offset:.18},dp],t).finished}
async function route(first){const to=decodeURIComponent(location.hash.slice(1)),was=here,lama=kini,next=baca_alamat(to);if(lama.v==="rak"&&!$("depan").hidden)homeY=scrollY;
  if($("laci").open)$("laci").close();$("q").value=st.q="";cap=60;
  const fokus=()=>{if(first)return;const e=$("isi").hidden?document.querySelector(`.sp[data-b="${was}"]`):$("isi").querySelector("h2,h3");if(e){if(!e.matches("a,button"))e.tabIndex=-1;e.style.outline="none";e.focus({preventScroll:true});if(e.matches("a"))e.style.outline=""}};
  const sp=next.v==="tangan"&&lama.v==="rak"&&!first?document.querySelector(`.sp[data-b="${next.d.id}"]`):null;
  if(sp&&!calm&&innerWidth>=700){sp.classList.add("tarik");await new Promise(r=>setTimeout(r,260));const slot=sp.getBoundingClientRect();here=to;draw();scrollTo(0,0);const b=document.querySelector("#tempat .b3"),rest=b.getBoundingClientRect();b.style.visibility="hidden";fokus();await terbang(next.d,slot,rest);b.style.visibility="";if(here===to)$("terbang").innerHTML="";return}
  const b0=lama.v==="tangan"&&next.v==="rak"&&!first&&!calm&&innerWidth>=700?document.querySelector("#tempat .b3"):null,rest=b0&&b0.getBoundingClientRect();
  here=to;draw();scrollTo(0,next.v==="rak"?(first?scrollY:homeY):next.v==="buka"||next.v==="tangan"||next.v==="selesai"?$("isi").offsetTop:0);fokus();
  if(next.v==="buka"&&!first&&!calm)$("kitab").animate([{transform:"scale(.9) rotateX(16deg)",opacity:.2},{transform:"none",opacity:1}],{duration:420,easing:"cubic-bezier(.2,.8,.3,1)"});
  if(rest&&rest.bottom>0){const s=document.querySelector(`.sp[data-b="${lama.d.id}"]`);if(s){const slot=s.getBoundingClientRect();if(slot.bottom>0&&slot.top<innerHeight){s.style.opacity=0;await terbang(lama.d,slot,rest,true);s.style.opacity="";$("terbang").innerHTML=""}}}}
const go=h=>{if(location.hash.slice(1)===h)route();else location.hash=h};
let tt;const toast=s=>{$("toast").textContent=s;$("toast").classList.add("on");clearTimeout(tt);tt=setTimeout(()=>$("toast").classList.remove("on"),1800)};
async function copy(s){try{await navigator.clipboard.writeText(s)}catch{const a=document.createElement("textarea");a.value=s;document.body.append(a);a.select();const ok=document.execCommand("copy");a.remove();if(!ok)return toast(L("Gagal menyalin. Pilih teksnya lalu salin manual.","Couldn’t copy. Select the text and copy it by hand."))}toast(L("Tersalin","Copied"))}

$("isi").addEventListener("click",e=>{const b=e.target.closest("button,a");if(!b||b.closest(".lipat"))return;const D=b.dataset;
  if(D.asli!==undefined){st.asli=!!D.asli;store.set("asli",st.asli);siapkan(kini.d).then(()=>{segarkan();$("isi").querySelector(`[data-asli="${D.asli}"]`)?.focus({preventScroll:true})});return}
  if(D.rak!==undefined){e.preventDefault();if(st.q&&!here){$("q").value=st.q="";draw();scrollTo(0,homeY)}else go("");return}
  if(D.m){const e0=[...$("isi").querySelectorAll(".ide")].find(a=>a.getBoundingClientRect().bottom>140),keep=e0&&e0.getBoundingClientRect().top<90;st.mode=D.m;store.set("mode",st.mode);document.body.dataset.mode=st.mode;for(const s of b.parentNode.children)s.setAttribute("aria-pressed",s===b);if(keep)e0.scrollIntoView();return}
  if(D.more!==undefined){cap+=60;const y=scrollY;draw();scrollTo(0,y);return}
  if(b.id==="next"){if(buka.i<num20(kini.d))balik(kini.d,buka.i+1);else go(kini.d.id+"-selesai");return}if(b.id==="prev")return balik(kini.d,buka.i-1);
  if(D.ulang!==undefined){uji={d:uji.d,q:shuffle(uji.q),n:0,ya:0,lupa:[]};return kartu()}
  if(D.balik!==undefined){const k=$("ujian").querySelector(".kin");if(k.classList.toggle("bk")&&!$("nilai").dataset.ok){$("nilai").dataset.ok=1;$("nilai").innerHTML=`<button class="key g" type="button" data-j="1">${L("Masih ingat","Got it")}</button><button class="key w" type="button" data-j="0">${L("Belum","Not yet")}</button>`;$("nilai").firstChild.focus({preventScroll:true});k.children[1].removeAttribute("aria-hidden")}return}
  if(D.j)return jawab(D.j==="1");
  if(D.copy==="ref")return copy(plain(pustaka(kini.d.ref)));if(b.tagName==="A")return;
  const x=kini.v==="buka"?BY[kini.d.id][buka.i-1]:ALL.find(a=>a.id===b.closest(".ide")?.dataset.id);if(!x)return;
  if(D.copy==="ak")copy(plain((kini.v==="buka"||kini.v==="semua"?isi(x):x).ak)+"\n\n"+plain(pustaka(x.ref)));
  else if(D.copy==="ez")copy(`${x.h}\n${plain(x.ez)}\n\n(${L("Disederhanakan dari","Simplified from")} ${x.bk.b}, ${x.bk.a})`);
  else if(D.save!==undefined){const on=!saved.has(x.id);on?saved.add(x.id):saved.delete(x.id);store.set("saved",[...saved]);b.setAttribute("aria-pressed",on);const s=b.querySelector("span");if(s)s.textContent=on?L("Disimpan","Saved"):L("Simpan","Save");hitung();toast(on?L("Disimpan","Saved"):L("Dihapus dari simpanan","Removed from saved"))}});
$("isi").addEventListener("change",e=>{if(e.target.id==="loncat")balik(kini.d,+e.target.value)});
$("isi").addEventListener("input",e=>{if(e.target.id==="loncat")$("ke").textContent=`${e.target.value}. ${plain(BY[kini.d.id][e.target.value-1].h)}`});
addEventListener("keydown",e=>{if(kini.v!=="buka"||e.target.matches("input,summary")||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==="ArrowRight")$("next").click();if(e.key==="ArrowLeft")balik(kini.d,buka.i-1)});
let sx=null,sy;$("isi").addEventListener("touchstart",e=>{const k=e.target.closest(".kitab");sx=k?e.touches[0].clientX:null;sy=e.touches[0].clientY},{passive:true});
$("isi").addEventListener("touchend",e=>{if(sx===null)return;const t=e.changedTouches[0],x=t.clientX-sx,y=t.clientY-sy;if(Math.abs(x)>56&&Math.abs(x)>Math.abs(y)*1.6)x<0?$("next").click():balik(kini.d,buka.i-1);sx=null});
$("rumah").addEventListener("click",e=>{e.preventDefault();st.q&&!here?(($("q").value=st.q=""),draw()):go("")});
$("simpanan").addEventListener("click",()=>go("tersimpan"));
/* Picking a situation first shows where the book stands, then takes it out */
const tarik=id=>{const s=document.querySelector(`.sp[data-b="${id}"]`);if(!s||calm)return go(id);const r=s.getBoundingClientRect(),dekat=r.top>60&&r.bottom<innerHeight;if(!dekat)s.scrollIntoView({behavior:"smooth",block:"center"});setTimeout(()=>{s.classList.add("tarik");setTimeout(()=>go(id),innerWidth<700?380:240)},dekat?0:520)};
const dariSoal=e=>{const a=e.target.closest("[data-tarik]");if(!a||e.metaKey||e.ctrlKey)return;e.preventDefault();if($("laci").open)$("laci").close();if(st.lem){st.lem=st.theme="";home()}tarik(a.dataset.tarik)};
$("slip").addEventListener("click",dariSoal);$("soal").addEventListener("click",dariSoal);
$("semuasoal").addEventListener("click",()=>$("laci").showModal());$("tutup").addEventListener("click",()=>$("laci").close());$("laci").addEventListener("click",e=>{if(e.target===$("laci"))$("laci").close()});
$("acak").addEventListener("click",()=>{const p=URUT.filter(d=>LEMARI.some(l=>l.t[d.t]&&lolos(l,d.t))),d=p[Math.floor(Math.random()*p.length)];kini.v==="rak"?tarik(d.id):go(d.id)});
$("saring").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const {l,t}=b.dataset,x=b.parentNode.scrollLeft;if(l!==undefined){st.lem=l;st.theme=""}else st.theme=st.theme===t?"":t;home();const f=$("saring").querySelector(l!==undefined?`[data-l="${l}"]`:`[data-t="${t}"]`);f.parentNode.scrollLeft=x;f.focus({preventScroll:true})});
$("q").addEventListener("input",e=>{if(kini.v==="rak")homeY=scrollY;st.q=e.target.value.trim();cap=60;draw();scrollTo(0,0)});
addEventListener("hashchange",()=>route());

/* Shelf: hover card and a slight lean toward the pointer */
let condong=0;const tip=$("tip"),show=e=>{const a=e.target.closest(".sp");if(!a||innerWidth<700||(e.type==="pointerover"&&e.pointerType==="touch"))return;const d=BUKU[a.dataset.b],r=a.closest("li").getBoundingClientRect();
  tip.dataset.t=d.t;tip.innerHTML=`<b>${d.b}</b><small>${d.a}</small><p>${kalau(d)}</p>`;tip.hidden=false;const h=tip.offsetHeight,up=r.top-h-18>0;
  tip.style.left=Math.max(12,Math.min(innerWidth-256,r.left+r.width/2-120))+scrollX+"px";tip.style.top=(up?r.top-h-18:r.bottom+22)+scrollY+"px"},hide=()=>{tip.hidden=true};
$("rak").addEventListener("pointerover",show);$("rak").addEventListener("focusin",e=>{if(e.target.matches(":focus-visible"))show(e)});$("rak").addEventListener("pointerleave",hide);$("rak").addEventListener("focusout",hide);
if(!calm&&matchMedia("(hover:hover)").matches){$("kamar").addEventListener("pointermove",e=>{if(kini.v!=="rak"||innerWidth<700)return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;cancelAnimationFrame(condong);condong=requestAnimationFrame(()=>{for(const b of document.querySelectorAll(".baris")){b.style.setProperty("--ox",(x*130).toFixed(0)+"px");b.style.setProperty("--oy",(y*45).toFixed(0)+"px")}})});
  $("isi").addEventListener("pointermove",e=>{const b=$("isi").querySelector(".tempat .b3k");if(!b)return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;b.style.setProperty("--ty",(27+x*34).toFixed(1)+"deg");b.style.setProperty("--tx",(5-y*12).toFixed(1)+"deg")})}
new ResizeObserver(()=>{if(kini.v==="rak")shelf()}).observe($("pentas"));
/* Titles were measured with fallback fonts until these arrive */
if(document.fonts?.load)Promise.all(['600 14px "STIX Two Text"',"700 14px Gabarito","500 10px Gabarito"].map(f=>document.fonts.load(f))).then(()=>{ingat={};if(kini.v==="rak")shelf(true)}).catch(()=>{});

/* The highlighter that translates: drag it, or let it sweep once */
const demo=$("demo"),geser=$("geser");let ke=0,jeda;
const sapu=v=>{demo.style.setProperty("--x",v+"%");geser.value=v;geser.setAttribute("aria-valuetext",v>50?$("d2").textContent:$("d1").textContent)};
geser.addEventListener("input",()=>{clearTimeout(jeda);demo.classList.remove("go");sapu(geser.value)});
const pas=()=>{const e=$("d2"),t=e.firstElementChild,w=e.clientWidth-parseFloat(getComputedStyle(e).paddingLeft)*2,h=Math.max($("d1").offsetHeight,parseFloat(getComputedStyle(demo).minHeight))-22;if(w<=0)return;
  for(let f=110;f>=24;f-=2){t.style.fontSize=f+"px";if(t.scrollWidth<=w&&t.offsetHeight<=h)break}};
new ResizeObserver(pas).observe(demo);document.fonts?.ready.then(pas);
const auto=ms=>{clearTimeout(jeda);jeda=setTimeout(()=>{demo.classList.add("go");sapu(100)},ms)};
$("lagi").addEventListener("click",()=>{const C=L(CONTOH,CONTOH_EN),id=C[++ke%C.length],x=ALL.find(a=>a.id===id);if(!x)return;demo.classList.remove("go");sapu(0);demo.dataset.t=x.bk.t;$("d1").textContent=plain(x.ak);$("d2").firstElementChild.textContent=plain(x.h);pas();void demo.offsetWidth;auto(1100)});

/* ID / EN */
const terap=()=>{document.documentElement.lang=st.lang;for(const e of document.querySelectorAll("[data-en]")){e.dataset.id??=e.innerHTML;e.innerHTML=st.lang==="en"?e.dataset.en:e.dataset.id}
  for(const [a,k] of [["placeholder","enPh"],["aria-label","enAria"]])for(const e of document.querySelectorAll(`[data-${k==="enPh"?"en-ph":"en-aria"}]`)){e.dataset[k+"0"]??=e.getAttribute(a);e.setAttribute(a,st.lang==="en"?e.dataset[k]:e.dataset[k+"0"])}
  for(const b of $("bhs").children)b.setAttribute("aria-pressed",b.dataset.lang===st.lang);$("soal").innerHTML="";ke=0;demo.dataset.t="pimpin";pas();hitung()};
const muatEn=async()=>{if(st.lang!=="en"||EN.siap)return;const m=await ambilBerkas("en.json");if(m){Object.assign(EN,m);Object.defineProperty(EN,"siap",{value:1})}};
$("bhs").addEventListener("click",async e=>{const b=e.target.closest("[data-lang]");if(!b||b.dataset.lang===st.lang)return;st.lang=b.dataset.lang;store.set("lang",st.lang);await muatEn();const y=scrollY;index(IDE);terap();draw();scrollTo(0,y)});
const start=async d=>{Object.assign(st,d||{});terap();index([]);const q=st.q;route(true);if(q){$("q").value=st.q=q;draw()}auto(1500);
  fetch("ideas.json").then(r=>r.ok?r.json():[]).catch(()=>[]).then(async m=>{if(!m.length)return;await muatEn();const s=st.q,y=scrollY;index(m);if(s)draw();else if(here||location.hash.length>1)route(true);else{home();scrollTo(0,y)}})};
window.claude?.hot?.snapshot?.(()=>({lang:st.lang,asli:st.asli,mode:st.mode,lem:st.lem,theme:st.theme,q:st.q}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start();
}
