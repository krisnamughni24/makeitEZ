/* Lists, routing and events */
const num20=d=>d.n;
const box=d=>{const n=d.b.length,f=n<9?.21:n<14?.17:n<20?.142:n<34?.118:n<52?.098:.082,w=Math.max(...d.b.split(/[ -]/).map(s=>s.length));return`<div class="b3" data-t="${d.t}" style="${warna(d)}--bf:${Math.min(f,1.32/w).toFixed(3)}"><div class="b3k s${gaya(d)}"><div class="bl"></div><div class="hr"></div><div class="ht"></div><div class="hb"></div><div class="pg"><span>${d.b}</span>${surname(d.a)}</div><div class="dp"><u>${d.b.replace(/^(The|What|HBR.s 10 Must Reads on|HBR Guide to) /,"")[0]}</u><b>${d.b}</b><small>${oleh(d)}</small>${sampulAsli(d)}</div></div></div>`};
const back='<svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2.500" aria-hidden="true"><path d="M8 2 2 8l6 6"/></svg>';
const bar=(to,name,label,right="",cls="")=>`<div class="bar ${cls}"><a class="t" href="#${to}" ${to?"":"data-rak"}>${back}${name}</a><span id="di">${label}</span>${right}</div>`;
const ref=x=>`<details><summary>${L("Daftar pustaka","Reference")}</summary><p>${pustaka(x.ref)}</p></details>`;
const catatanku=x=>catatan[x.id]?`<p class="nt"><b>${L("Catatanmu","Your note")}</b>${esc(catatan[x.id].t)}</p>`:"";

/* Overview: the book floats in front of the room, on one screen */
function muat(){const o=$("isi").querySelector(".ov"),r=o?.querySelector(".rinci");if(!r)return;const g=getComputedStyle(o),H=o.clientHeight-parseFloat(g.paddingTop)-parseFloat(g.paddingBottom);r.style.zoom=1;for(let z=1;z>.45&&r.getBoundingClientRect().height>H;z-=.04)r.style.zoom=z}
function tangan(d){const p=prog(d.id),mulai=p.done?L("Baca lagi dari awal","Read it again"):p.i?L(`Lanjut dari gagasan ${p.i}`,`Pick up at idea ${p.i}`):L("Mulai baca","Start reading"),[ol,ob]=ASLI[d.id]||[],on=ol&&L(BHS[ol][1],BHS[ol][2]);
  return`<section class="ov masuk" data-t="${d.t}">${asal?`<a class="kembali" href="#${asal.di}" data-asal>${back}${asal.q?L("Hasil cari","Results"):L("Tersimpan","Saved")}</a>`:`<a class="kembali" href="#" data-rak>${back}${L("Rak","Shelf")}</a>`}<div class="tempat" id="tempat">${box(d)}</div><div class="rinci"><h2 tabindex="-1">${d.b}</h2><p class="oleh">${oleh(d)}</p>${ol?`<p class="asl">${ob.toLowerCase()===d.b.toLowerCase()?L(`Ditulis dalam bahasa ${on}`,`Written in ${on}`):L(`Judul asli dalam bahasa ${on}: `,`Original title in ${on}: `)+`<span lang="${ol}">${ob}</span>`}</p>`:st.lang==="en"&&NUSANTARA.has(d.f)?`<p class="asl">${TERBIT[d.id]?`Written in Indonesian. Published in English as ${TERBIT[d.id]}`:d.id==="cut-nyak-din"?"Written in Dutch, read here in the Indonesian translation":"Written in Indonesian"}</p>`:""}<p class="kl">${L("Cocok dibaca kalau","Read this when")}</p><strong>${kalau(d)}</strong>${st.lang==="en"&&BELUM.has(d.id)?`<p class="blm">This book isn’t in English yet. Its ideas are shown in Indonesian.</p>`:""}
  <div class="aksi"><a class="key" href="#${d.id}-${p.done||!p.i?1:p.i}">${mulai}</a></div>${SAMPUL[d.id]?`<p class="asalsampul" id="asalsampul" style="visibility:hidden">${L("Gambar sampul dari","Cover image from")} <a href="https://openlibrary.org/search?q=${encodeURIComponent(d.b.split(/:| \(/)[0]+" "+d.a.split(/,| dkk/)[0])}" target="_blank" rel="noopener">Open Library</a></p>`:""}</div></section>`}

/* Search results, saved ideas, sources */
const idea=x=>{const on=saved.has(x.id);return`<article class="ide" data-id="${x.id}" data-t="${x.bk.t}"><div class="no"><span>${x.i}</span><button class="pita" type="button" data-save aria-pressed="${on}" aria-label="${L("Simpan gagasan","Save idea")} ${x.i}: ${plain(x.h)}" title="${L("Simpan","Save")}"><svg viewBox="0 0 20 28" aria-hidden="true"><path d="M2 2h16v24l-8-6-8 6z"/></svg></button></div>
<div class="cetak"><p class="dari"><a href="#${x.bk.id}-${x.i}">${x.bk.b}</a>, ${oleh(x.bk)}</p><h3 lang="${x.l}">${x.k}</h3><p lang="${x.l}">${x.ak}</p>${x.n?`<p class="cat"><b>${L("Perlu diingat.","Keep in mind.")}</b> ${x.n}</p>`:""}${ref(x)}<button class="t" type="button" data-copy="ak">${L("Salin kutipan","Copy the citation")}</button></div>
<div class="obrol" lang="${x.l}"><h3><span class="hl">${x.h}</span></h3><p>${x.ez}</p>${x.c?`<p class="coba"><b>${L("Coba.","Try it.")}</b> ${x.c}</p>`:""}${catatanku(x)}<button class="t" type="button" data-copy="ez" style="margin-right:20px">${L("Salin versi EZ","Copy the EZ version")}</button><button class="t" type="button" data-nota>${catatan[x.id]?L("Ubah catatan","Edit the note"):L("Tulis catatan","Write a note")}</button></div></article>`};
function list(title,note,r,books=[]){
  return bar("",L("Rak","Shelf"),title,"","ls")+`<div class="hasil"><h2 tabindex="-1">${title}</h2>${note?`<p>${note}</p>`:""}${books.length?`<div class="punggung">${books.map(d=>`<a href="#${d.id}" data-t="${d.t}">${d.b}${books.some(e=>e!==d&&e.b===d.b)?`<i>${oleh(d)}</i>`:""}<small>${kalau(d)}</small></a>`).join("")}</div>`:""}</div>`+r.slice(0,cap).map(idea).join("")+(r.length>cap?`<div class="lagi"><button class="key" type="button" data-more>${L(`Tampilkan ${num(Math.min(60,r.length-cap))} lagi`,`Show ${num(Math.min(60,r.length-cap))} more`)}</button></div>`:"")}
let gagal=false;
/* How well a book answers the search: its exact title, its title, title and author, then anything else. Cards and ideas both follow this order. */
const judulnya=d=>[d.b,ASLI[d.id]?.[1],TERBIT[d.id]].filter(Boolean).map(s=>plain(s).toLowerCase()),
  penilai=w=>{const P=new Map,q=w.join(" ");return d=>{if(!P.has(d)){const J=judulnya(d),j=J.join(" "),s=j+" "+plain(d.a).toLowerCase();P.set(d,J.includes(q)?0:w.every(y=>j.includes(y))?1:w.every(y=>s.includes(y))?2:3)}return P.get(d)}};
function hits(){const w=st.q.toLowerCase().split(/\s+/),belum=GRUP.some(t=>!TIBA[st.lang].has(t)),n=penilai(w),r=DATA.flatMap(d=>BY[d.id]||[]).filter(x=>w.every(y=>cariDi(x).includes(y))).sort((x,y)=>n(x.bk)-n(y.bk)),b=DATA.filter(d=>w.every(y=>(judulnya(d).join(" ")+" "+d.a+" "+kalau(d)+" "+tema(d.t)).toLowerCase().includes(y))).sort((x,y)=>n(x)-n(y));
  if(belum&&gagal)return list(L("Sebagian gagasan gagal dimuat","Some ideas didn’t load"),L("Cek koneksimu, lalu coba lagi. Sampai saat itu, hasilnya belum lengkap.","Check your connection, then try again. Until then the results are incomplete.")+`</p><p><button class="key" type="button" data-ulang>${L("Coba lagi","Try again")}</button>`,r,b);
  if(belum){Promise.all(GRUP.map(bacaTema)).then(a=>{if(kini.v==="cari"){gagal=!a.every(Boolean);const y=scrollY;draw();scrollTo(0,y)}});return list(L(`Mencari “${esc(st.q)}”`,`Looking for “${esc(st.q)}”`),L("Semua gagasan sedang diambil.","Fetching every idea."),r,b)}
  return r.length?list(L(`${num(r.length)} gagasan soal “${esc(st.q)}”`,`${num(r.length)} ${r.length>1?"ideas":"idea"} about “${esc(st.q)}”`),"",r,b):list(L(`Belum ada soal “${esc(st.q)}”`,`Nothing about “${esc(st.q)}” yet`),L("Coba kata yang lebih umum, misalnya gaji, rapat, atau bos. Nama penulis juga bisa.","Try a broader word, such as salary, meeting or boss. Author names work too."),[],b)}
function simpanan(){const U=new Map(DATA.map((d,i)=>[d,i])),a=milikku().map(ide).filter(Boolean).sort((x,y)=>U.get(x.bk)-U.get(y.bk)||x.i-y.i),n=a.filter(x=>catatan[x.id]).length;
  return list(L("Tersimpan","Saved"),a.length?L(`${num(a.length)} gagasan, ${num(n)} dengan catatan. Semuanya tersimpan di peramban ini saja.`,`${num(a.length)} ${a.length>1?"ideas":"idea"}, ${num(n)} with a note. All of it is kept in this browser only.`):L("Laci ini masih kosong. Buka satu buku, lalu tekan tombol merah untuk menyimpan gagasan, atau tekan cangkir kopinya untuk menulis catatan.","This drawer is still empty. Open a book, press the red button to save an idea, or press the coffee cup to write a note."),a)}
let REF={};
function sumber(){return bar("",L("Rak","Shelf"),L("Sumber","Sources"))+`<div class="hasil"><h2 tabindex="-1">${L("Sumber","Sources")}</h2><div class="dua"><div><h3>${L("Tentang teksnya","About the text")}</h3><p>${L("Semua teks akademis di sini parafrase, jadi kalimatnya berbeda dari kalimat asli penulis. Rangkumannya disusun dengan bantuan AI dari artikel asli, keterangan penerbit, dokumen resmi, bahan bacaan pendukung, dan pengetahuan umum tentang tiap buku. Isinya belum dicocokkan halaman demi halaman. Pada teks bahasa asli, kalimat di dalam tanda kutip diambil dari bukunya, sisanya juga parafrase.","Every academic text here is a paraphrase, so the wording differs from the author’s. The summaries were written with AI help from articles, publisher pages, official documents, supporting reading and general knowledge of each book. They have not been checked page by page. On the original-language side, a sentence in quotation marks comes from the book itself, and the rest is paraphrased too.")}</p><p>${L("Bahan untuk tiga buku terbitan 2026 (<i>Situated</i>, <i>Superteams</i>, <i>What Do You Really Stand For?</i>) berasal dari wawancara penulis, artikelnya, dan ringkasan pihak ketiga. Pada buku kumpulan, sitasi merujuk ke artikel yang dibahas atau ke kumpulannya, yang ditandai dengan kata “dalam”.","The material for three books published in 2026 (<i>Situated</i>, <i>Superteams</i>, <i>What Do You Really Stand For?</i>) comes from author interviews, their articles and third-party summaries. In collected volumes the citation points to the article discussed or to the collection, marked with the word “in”.")}</p><p>${L("Gagasan dari novel Leila S. Chudori, Eka Kurniawan, Laksmi Pamuntjak, Okky Madasari, Ayu Utami, Dee Lestari, Andrea Hirata, Ahmad Fuadi, Ziggy Zezsyazeoviennazabrizkie, dan Tere Liye memparafrasekan kalimat yang dikutip pembaca di Goodreads. Sebagian gagasan Hujan, Padang Bulan, Cinta di Dalam Gelas, Orang-Orang Biasa, dan Maya memakai kalimat yang dikutip dalam kajian terbuka tentang novel-novel itu. Teks lengkap novelnya tidak ikut dibaca.","Ideas from the novels by Leila S. Chudori, Eka Kurniawan, Laksmi Pamuntjak, Okky Madasari, Ayu Utami, Dee Lestari, Andrea Hirata, Ahmad Fuadi, Ziggy Zezsyazeoviennazabrizkie and Tere Liye paraphrase lines that readers quoted on Goodreads. Some of the ideas from Hujan, Padang Bulan, Cinta di Dalam Gelas, Orang-Orang Biasa and Maya use lines quoted in open-access studies of those novels. The full novels were not read for this.")}</p></div><div><h3>${L("Mau mengutip dari sini?","Want to quote from here?")}</h3><p>${L("Boleh, asal buka bukunya dulu. Cari halaman yang cocok, cek apakah maksudnya memang begitu, lalu tambahkan nomor halamannya di sitasi.","Go ahead, but open the book first. Find the page, check that it really says so, then add the page number to the citation.")}</p><p>${L("Versi EZ sengaja dibuat pendek. Detailnya ada di buku aslinya.","The EZ versions are short on purpose. The detail is in the book itself.")}</p><h3>${L("Musik di handphone","Music on the phone")}</h3><p>${L("Keenam karya piano sudah bebas hak cipta. Notasinya dari Mutopia Project (CC0), bunyinya dari sampel Salamander Grand Piano karya Alexander Holm (CC BY 3.0). Empat lagu lofi ditulis khusus untuk situs ini.","The six piano pieces are out of copyright. Their notes come from the Mutopia Project (CC0) and their sound from Alexander Holm’s Salamander Grand Piano samples (CC BY 3.0, trimmed here). The four lofi tracks were written for this site.")}</p><h3>${L("Gambar sampul","Cover images")}</h3><p>${L("Sampul asli dimuat dari Open Library saat sebuah buku dibuka, dan hak ciptanya tetap pada penerbit dan perancangnya. Edisinya bisa berbeda dari edisi yang disitasi. Kalau sampulnya tidak ada atau tidak bisa dimuat, bukunya memakai sampul gambar situs ini.","Real covers load from Open Library when you open a book. They belong to their publishers and designers, and the edition shown may differ from the one cited. A book with no cover there, or one that can’t load, wears a cover drawn for this site.")} <a href="https://openlibrary.org" target="_blank" rel="noopener">openlibrary.org</a></p></div></div></div><div class="pustaka">${Object.keys(THEMES).map(k=>`<section data-t="${k}"><h3>${tema(k)}</h3><ul>${DATA.filter(d=>d.t===k).map(d=>`<li>${pustaka(REF[d.id]||"")} <a href="#${d.id}">${L("Buka","Open")}</a></li>`).join("")}</ul></section>`).join("")}</div>`}

/* ---- Routing: "" room, id overview, id-7 open at idea 7, tersimpan, sumber ---- */
function baca_alamat(h){if(!h)return{v:"rak"};if(h==="tersimpan")return{v:"simpan"};if(h==="sumber")return{v:"sumber"};if(BUKU[h])return{v:"tangan",d:BUKU[h]};const m=h.match(/^(.+)-(\d+|semua)$/),d=m&&BUKU[m[1]];if(!d)return{v:"rak"};
  return m[2]==="semua"?{v:"tangan",d}:{v:"buka",d,i:Math.max(1,Math.min(num20(d),+m[2]))}}
let kini={v:"rak"};
/* A book opened from the search results or the Saved drawer goes back there, to the same place in the list. langsung: it opened at an idea, without the overview. */
let asal=null,pulih=null;
const keAsal=()=>{pulih=asal;asal=null;go(pulih.di)};
/* Every book lives in one room, so opening it takes you there */
function masuk(k){if(k===RUANG)return;RUANG=k;store.set("ruang",k);contohMeja=undefined;st.theme=""}
/* The rooms lie wall to wall, non-fiction on the left and fiction on the right, and a swipe pulls them along.
   bukaSebelah puts a still copy of this room where it was and draws the next room beside it; letKamar moves both; lepasKamar glides to one of them. */
let seret=null,luncur=null,habisSeret=false;
const gerakan=()=>({arah:RUANG==="non"?1:-1,W:$("depan").clientWidth,x:0,jejak:[]});
function bukaSebelah(s){const o=$("skala").cloneNode(true);s.dulu=[RUANG,st.theme,contohMeja];masuk(s.arah>0?"fiksi":"non");draw();o.classList.add("lama");o.inert=true;o.setAttribute("aria-hidden","true");$("depan").append(o);s.lama=o}
function letKamar(s,dx){const maju=dx*s.arah<0;if(maju&&!s.lama)bukaSebelah(s);s.x=maju?cl(dx,-s.W,s.W):cl(dx*.18,-70,70);if(s.lama){s.lama.style.transform=`translateX(${s.x}px)`;papan(Math.abs(s.x)>s.W/2?RUANG:s.dulu[0])}$("skala").style.transform=`translateX(${s.x+(s.lama?s.arah*s.W:0)}px)`}
function lepasKamar(s,jadi,cara){papan(jadi||!s.lama?RUANG:s.dulu[0]);const baru=$("skala"),T=jadi?-s.arah*s.W:0,beda=s.lama?s.arah*s.W:0;cara=calm?{duration:0}:cara||{duration:200+420*Math.abs(T-s.x)/s.W,easing:"cubic-bezier(.2,.7,.2,1)"};
  const A=[[baru,beda],...(s.lama?[[s.lama,0]]:[])].map(([e,g])=>e.animate([{transform:`translateX(${s.x+g}px)`},{transform:`translateX(${T+g}px)`}],{...cara,fill:"forwards"}));
  const usai=luncur=()=>{if(luncur!==usai)return;luncur=null;for(const a of A)a.cancel();baru.style.transform="";s.lama?.remove();if(s.lama&&!jadi&&kini.v==="rak"){masuk(s.dulu[0]);[,st.theme,contohMeja]=s.dulu;draw()}};A[0].finished.then(usai,()=>{})}
/* Arrow keys and the trackpad walk all the way at once */
function pindah(k){if(k===RUANG||kini.v!=="rak"||jalan||seret?.gerak)return;luncur?.();if(k===RUANG)return;hide();const s=gerakan();bukaSebelah(s);lepasKamar(s,true,{duration:760,easing:"cubic-bezier(.6,.02,.2,1)"})}
/* Text a view needs before it can be drawn */
const butuh=r=>r.v==="buka"?[r.d.f]:r.v==="simpan"?[...new Set(milikku().map(i=>pecah(i)[0].f))]:[];
async function siapTeks(r){if(r.v==="sumber"&&!REF.insight){const m=await ambilBerkas("data/ref.json");if(m)REF=m}
  const t=butuh(r).filter(k=>!TIBA[st.lang].has(k));if(!t.length)return;const tunggu=setTimeout(()=>toast(L("Membuka bukunya","Opening the book")),400);await Promise.all(t.map(bacaTema));clearTimeout(tunggu)}
function draw(){let r=st.q?{v:"cari"}:baca_alamat(here);if(r.v==="buka"&&!BY[r.d.id])r={v:"tangan",d:r.d};kini=r;if(r.d)masuk(fiksi(r.d)?"fiksi":"non");for(const e of $("depan").querySelectorAll(":scope>.lama"))e.remove();document.body.dataset.v=r.v;$("tip").hidden=true;$("terbang").innerHTML="";sibuk=false;lenganA=[];
  $("isi").innerHTML=r.v==="cari"?hits():r.v==="simpan"?simpanan():r.v==="sumber"?sumber():r.v==="tangan"?tangan(r.d):r.v==="buka"?(buka.i=r.i,buka(r.d,r.i)):"";
  $("isi").hidden=r.v==="rak";$("depan").hidden=!["rak","tangan"].includes(r.v);$("depan").inert=r.v!=="rak";akar.style.setProperty("--gulir",homeY);
  if(!$("depan").hidden)ruangan();if(r.v==="tangan"){muat();bacaTema(r.d.f)}if(r.v==="rak"){for(const e of $("buku").querySelectorAll(".sp.tarik"))e.classList.remove("tarik");if(basi){basi=false;segarRak()}else if(RUTE)oyenDiam()}
  if(r.v==="buka"){mj();layarHp();tepian(r.d,r.i);pasDua();sorot(false);siapkan(r.d).then(y=>{if(y&&kini.d===r.d)segarkan()})}}
/* Reading progress, notes and saves change marks on the shelf; they are redrawn on the way back */
let basi=false;
function segarRak(){for(const e of $("buku").querySelectorAll(".sp")){const d=BUKU[e.dataset.b];e.querySelector(".ok")?.remove();e.insertAdjacentHTML("beforeend",tandai(d));e.setAttribute("aria-label",sebut(d))}meja();oyenDiam()}
/* Redraw the academic side in place, without turning a page */
function segarkan(){if(kini.v==="buka"){const p=$("kitab").querySelector(":scope>.hal.ki"),q=$("kitab").querySelector(":scope>.hal.ka"),x=BY[kini.d.id][buka.i-1];p.innerHTML=kiri(x);q.innerHTML=kanan(x);pasDua();sorot(false)}}
const tengah=r=>[r.left+r.width/2,r.top+r.height/2];
/* The book travels between its slot on the shelf and your hand */
function terbang(d,slot,rest,pulang){const w=rest.width,h=rest.height,o=$("terbang");o.innerHTML=box(d);const b=o.firstChild,k=b.firstChild,[ax,ay]=tengah(slot),[bx,by]=tengah(rest),rebah=slot.width>slot.height,s=(rebah?slot.width:slot.height)/h,putar=rebah?" rotate(-90deg)":" rotate(0deg)";b.style.cssText+=`;--bw:${w}px;left:${rest.left}px;top:${rest.top}px`;
  const far={transform:`translate(${ax-bx}px,${ay-by}px) scale(${s})${putar}`},near={transform:"none"},mid={transform:`translate(${(ax-bx)*.32}px,${(ay-by)*.32-34}px) scale(${Math.max(1.06,s)}) rotate(0deg)`,offset:.55},pg={transform:"rotateX(0deg) rotateY(90deg)"},dp={transform:"rotateX(5deg) rotateY(27deg)"};
  const t={duration:pulang?560:860,easing:"cubic-bezier(.35,.02,.2,1)",fill:"both"},q=[far,mid,near];b.animate(pulang?[near,{...mid,offset:.45},far]:q,t);return k.animate(pulang?[dp,pg]:[pg,{...pg,offset:.18},dp],t).finished}
async function route(first){const to=decodeURIComponent(location.hash.slice(1)),was=here,lama=kini,next=baca_alamat(to);await siapTeks(next);if(to!==decodeURIComponent(location.hash.slice(1)))return;if(lama.v==="rak"&&!$("depan").hidden)homeY=scrollY;
  if(!pulih&&asal&&to===asal.di)[pulih,asal]=[asal,null];const p=pulih;pulih=null;if(["rak","simpan","sumber"].includes(next.v))asal=null;
  $("q").value=st.q=p?.q||"";cap=p?.cap||60;if(lama.v==="buka")basi=true;if($("nota").open)$("nota").close();
  const fokus=()=>{if(first)return;const e=$("isi").hidden?document.querySelector(`.sp[data-b="${pecah(was)?.[0].id}"]`):p&&$("isi").querySelector(`:is(.dari,.punggung) a[href="#${was}"]`)||$("isi").querySelector("h2,h3");if(e){if(!e.matches("a,button"))e.tabIndex=-1;e.style.outline="none";e.focus({preventScroll:true});if(e.matches("a"))e.style.outline=""}};
  if(p){for(const e of $("buku").querySelectorAll(".pergi"))e.classList.remove("pergi");here=to;draw();scrollTo(0,p.y);return fokus()}
  const sp=next.v==="tangan"&&lama.v==="rak"&&!first?document.querySelector(`.sp[data-b="${next.d.id}"]`):null;
  for(const e of $("buku").querySelectorAll(".pergi"))if(next.v!=="rak"||lama.v!=="tangan")e.classList.remove("pergi");
  if(sp&&!calm){sp.classList.add("tarik");await new Promise(r=>setTimeout(r,RUTE?120:220));const slot=sp.getBoundingClientRect();document.body.dataset.masuk="";here=to;draw();scrollTo(0,0);sp.classList.remove("tarik");sp.classList.add("pergi");const b=document.querySelector("#tempat .b3"),rest=b.getBoundingClientRect();$("tempat").style.visibility="hidden";fokus();await terbang(next.d,slot,rest);if($("tempat"))$("tempat").style.visibility="";delete document.body.dataset.masuk;if(here===to)$("terbang").innerHTML="";return}
  const b0=lama.v==="tangan"&&next.v==="rak"&&!first&&!calm?document.querySelector("#tempat .b3"):null,rest=b0&&b0.getBoundingClientRect();
  here=to;draw();scrollTo(0,next.v==="rak"?(first?scrollY:homeY):0);fokus();
  if(kini.v==="buka"&&!first&&!calm){$("kitab").animate([{transform:"scale(.92) rotateX(14deg)",opacity:.2},{transform:"none",opacity:1}],{duration:380,easing:"cubic-bezier(.2,.8,.3,1)"}).finished.then(()=>{if(kini.v==="buka"&&!sibuk)sorot(true)})}
  if(rest&&rest.bottom>0){const s=document.querySelector(`.sp[data-b="${lama.d.id}"]`);if(s){const slot=s.getBoundingClientRect();if(slot.bottom>0&&slot.top<innerHeight){s.classList.add("pergi");await terbang(lama.d,slot,rest,true);s.classList.remove("pergi");$("terbang").innerHTML=""}else s.classList.remove("pergi")}}else for(const e of $("buku").querySelectorAll(".pergi"))e.classList.remove("pergi");
  if(kini.v==="rak"&&document.activeElement===document.body)fokus()}
const go=h=>{if(location.hash.slice(1)===h)route();else location.hash=h};
let tt;const toast=s=>{$("toast").textContent=s;$("toast").classList.add("on");clearTimeout(tt);tt=setTimeout(()=>$("toast").classList.remove("on"),1800)};
async function copy(s){try{await navigator.clipboard.writeText(s)}catch{const a=document.createElement("textarea");a.value=s;document.body.append(a);a.select();const ok=document.execCommand("copy");a.remove();if(!ok)return toast(L("Gagal menyalin. Pilih teksnya lalu salin manual.","Couldn’t copy. Select the text and copy it by hand."))}toast(L("Tersalin","Copied"))}
$("isi").addEventListener("click",e=>{const b=e.target.closest("button,a");if(!b||b.closest(".lipat"))return;const D=b.dataset;
  if(D.asal!==undefined&&asal){e.preventDefault();return keAsal()}
  if(b.tagName==="A"&&D.rak===undefined&&b.getAttribute("href")[0]==="#"&&!(e.ctrlKey||e.metaKey||e.shiftKey)){const h=b.hash.slice(1),sama=h===location.hash.slice(1);if(["cari","simpan"].includes(kini.v))asal=sama?null:{q:st.q,di:here,y:scrollY,cap,langsung:baca_alamat(h).v==="buka"};
    /* The address is already right, so no hashchange will come: a result that is the page you were on, or a text that failed to load */
    if(sama){e.preventDefault();return void route()}}
  if(D.asli!==undefined){st.asli=!!D.asli;store.set("asli",st.asli);siapkan(kini.d).then(()=>{segarkan();$("isi").querySelector("[data-asli]")?.focus({preventScroll:true})});return}
  if(D.rak!==undefined){e.preventDefault();if(st.q&&!here){$("q").value=st.q="";draw();scrollTo(0,homeY)}else go("");return}
  if(D.saklar!==undefined)return saklar();
  if(D.hp)return tekanHp(b);
  if(D.more!==undefined){const n=cap,y=scrollY;cap+=60;draw();scrollTo(0,y);$("isi").querySelectorAll(".ide")[n]?.querySelector(".dari a").focus({preventScroll:true});return}
  if(D.ulang!==undefined){gagal=false;draw();return}
  if(b.id==="next"){if(buka.i<num20(kini.d))balik(kini.d,buka.i+1);else{const p=prog(kini.d.id);p.done=true;baca[kini.d.id]=p;store.set("baca",baca);toast(L("Selesai. Bukunya kembali ke rak.","Finished. The book goes back on the shelf."));asal=null;go("")}return}
  if(b.id==="prev")return balik(kini.d,buka.i-1);if(D.ke)return balik(kini.d,+D.ke);
  if(D.copy==="ref")return copy(plain(pustaka(kini.d.ref)));if(b.tagName==="A")return;
  const x=kini.v==="buka"?BY[kini.d.id][buka.i-1]:ide(b.closest(".ide")?.dataset.id||"");if(!x)return;
  if(b.id==="catbtn"||D.nota!==undefined)return nota(x);
  if(D.copy==="ak")copy(plain((kini.v==="buka"?isi(x):x).ak)+"\n\n"+plain(pustaka(x.ref)));
  else if(D.copy==="ez")copy(`${plain(x.h)}\n${plain(x.ez)}\n\n(${L("Disederhanakan dari","Simplified from")} ${x.bk.b}, ${oleh(x.bk)})`);
  else if(D.save!==undefined){const on=!saved.has(x.id);on?saved.add(x.id):saved.delete(x.id);store.set("saved",[...saved]);basi=true;if(kini.v==="buka")simpanLampu(x);else b.setAttribute("aria-pressed",on);toast(on?L("Disimpan di laci","Saved in the drawer"):L("Dihapus dari simpanan","Removed from saved"))}});
/* Notes */
$("notaisi").addEventListener("input",tulisNota);$("notahapus").addEventListener("click",()=>{$("notaisi").value="";tulisNota();$("nota").close()});
$("nota").addEventListener("click",e=>{if(e.target===$("nota"))$("nota").close()});$("notatutup").addEventListener("click",()=>$("nota").close());
$("nota").addEventListener("close",()=>{basi=true;if(["simpan","cari"].includes(kini.v)){const y=scrollY;draw();scrollTo(0,y)}});
/* The lamp switch redraws only what has its own light */
function saklar(){lampuKe(!TT,true);if(kini.v==="buka"){$("saklar2").innerHTML=lampu(31,756,1.4);$("bangku").querySelector("[data-saklar]").setAttribute("aria-pressed",!TT)}meja();if(!RUTE)oyenDiam()}
$("depan").addEventListener("click",e=>{if(jalan){e.preventDefault();return oyenSelesai()}const b=e.target.closest("button");if(!b)return;if(b.dataset.saklar!==undefined){saklar();$("niche").querySelector("[data-saklar]").focus({preventScroll:true})}else if(b.dataset.kat){st.theme=st.theme===b.dataset.kat?"":b.dataset.kat;sorotKategori()}else if(b.id==="oyenbtn")oyenJalan();});
$("papan").addEventListener("click",()=>{if(jalan)return oyenSelesai();pindah(RUANG==="non"?"fiksi":"non")});
addEventListener("keydown",e=>{if(jalan&&["Escape","Enter"," "].includes(e.key)){e.preventDefault();return oyenSelesai()}if($("nota").open||e.target.matches("input,textarea,summary")||e.altKey||e.ctrlKey||e.metaKey)return;
  if(kini.v==="buka"){if(e.key==="ArrowRight"&&buka.i<num20(kini.d))balik(kini.d,buka.i+1);if(e.key==="ArrowLeft")balik(kini.d,buka.i-1);if(e.key==="Escape")asal?.langsung?keAsal():go(kini.d.id)}else if(kini.v==="rak"&&["ArrowLeft","ArrowRight"].includes(e.key))pindah(e.key==="ArrowRight"?"fiksi":"non");else if(e.key==="Escape"&&kini.v!=="rak")asal&&kini.v==="tangan"?keAsal():go("");else if(e.key==="Escape"&&st.theme){st.theme="";sorotKategori()}});
let sx=null,sy;$("isi").addEventListener("touchstart",e=>{const k=e.target.closest(".kitab");sx=k?e.touches[0].clientX:null;sy=e.touches[0].clientY},{passive:true});
$("isi").addEventListener("touchend",e=>{if(sx===null)return;const t=e.changedTouches[0],x=t.clientX-sx,y=t.clientY-sy;if(Math.abs(x)>56&&Math.abs(x)>Math.abs(y)*1.6)balik(kini.d,buka.i+(x<0?1:-1));sx=null});
$("rumah").addEventListener("click",e=>{e.preventDefault();asal=null;st.q&&!here?(($("q").value=st.q=""),draw()):go("")});
$("q").addEventListener("focus",()=>GRUP.forEach(bacaTema));
/* Enter puts the on-screen keyboard away and moves on to the results */
$("q").addEventListener("keydown",e=>{if(e.key==="Enter"&&kini.v==="cari")$("isi").querySelector("h2")?.focus({preventScroll:true})});
$("q").addEventListener("input",e=>{gagal=false;if(kini.v==="rak")homeY=scrollY;st.q=e.target.value.trim();cap=60;draw();scrollTo(0,0)});
addEventListener("hashchange",()=>route());

/* Swipe between the rooms with a finger, a pen or the mouse. A press that stays put is still a click on a book. */
$("depan").addEventListener("pointerdown",e=>{habisSeret=false;if(e.button||!e.isPrimary||kini.v!=="rak"||jalan)return;luncur?.();seret={...gerakan(),id:e.pointerId,x0:e.clientX,y0:e.clientY,mula:[e.clientX,e.timeStamp]}});
$("depan").addEventListener("pointermove",e=>{const s=seret;if(!s||e.pointerId!==s.id)return;if(!e.buttons&&!s.gerak)return void(seret=null);const dx=e.clientX-s.x0,dy=e.clientY-s.y0;
  if(!s.gerak){if(Math.hypot(dx,dy)<9)return;if(Math.abs(dy)>Math.abs(dx))return void(seret=null);s.gerak=true;s.x0=e.clientX;habisSeret=true;$("depan").setPointerCapture(s.id);$("depan").classList.add("diseret");hide();return}
  s.jejak=[...s.jejak.filter(j=>e.timeStamp-j[0]<90),[e.timeStamp,e.clientX]];letKamar(s,dx)});
for(const n of ["pointerup","pointercancel"])$("depan").addEventListener(n,e=>{const s=seret;if(!s||e.pointerId!==s.id)return;seret=null;if(!s.gerak)return;$("depan").classList.remove("diseret");setTimeout(()=>{habisSeret=false},60);
  const laju=(x,t)=>-s.arah*(e.clientX-x)/Math.max(1,e.timeStamp-t),[a]=s.jejak.filter(j=>e.timeStamp-j[0]<90),v=e.timeStamp-s.mula[1]<350?laju(...s.mula):a?laju(a[1],a[0]):0,maju=-s.arah*s.x/s.W;lepasKamar(s,n==="pointerup"&&!!s.lama&&maju>0&&(v>.3||maju>.22&&v>-.3))});
$("depan").addEventListener("click",e=>{if(habisSeret){habisSeret=false;e.preventDefault();e.stopPropagation()}},true);
$("depan").addEventListener("dragstart",e=>e.preventDefault());
/* Two fingers sideways on a trackpad, or Shift and the wheel: one walk per push, however long it coasts */
let gulung=0,sudah=false,jeda;$("depan").addEventListener("wheel",e=>{if(kini.v!=="rak"||e.ctrlKey)return;const d=(e.deltaX||(e.shiftKey?e.deltaY:0))*(e.deltaMode?16:1);if(!d||!e.shiftKey&&Math.abs(d)<=Math.abs(e.deltaY))return;e.preventDefault();clearTimeout(jeda);jeda=setTimeout(()=>{gulung=0;sudah=false},180);if(sudah)return;gulung+=d;if(Math.abs(gulung)>40){sudah=true;pindah(gulung>0?"fiksi":"non")}},{passive:false});

/* Shelf: hover card, and a slight lean toward the pointer */
let condong=0;const tip=$("tip"),hide=()=>{tip.hidden=true;angkat(null)},show=e=>{const a=e.target.closest(".sp");if(!a||jalan||seret?.gerak||kini.v!=="rak"||(e.type==="pointerover"&&e.pointerType==="touch"))return;const d=BUKU[a.dataset.b],r=a.getBoundingClientRect();bacaTema(d.f);angkat(a);
  tip.dataset.t=d.t;tip.innerHTML=`<b>${d.b}</b><small>${oleh(d)}</small><p>${kalau(d)}</p>`;tip.hidden=false;const h=tip.offsetHeight,up=r.top-h-80>0;
  tip.style.left=cl(r.left+r.width/2-120,12,innerWidth-256)+scrollX+"px";tip.style.top=(up?r.top-h-14:r.bottom+20)+scrollY+"px"};
$("buku").addEventListener("pointerover",show);$("buku").addEventListener("focusin",e=>{if(e.target.matches(":focus-visible"))show(e)});$("buku").addEventListener("pointerleave",hide);$("buku").addEventListener("pointerout",e=>{if(!e.relatedTarget?.closest?.(".sp"))hide()});$("buku").addEventListener("focusout",hide);
if(!calm&&matchMedia("(hover:hover)").matches){$("depan").addEventListener("pointermove",e=>{if(kini.v!=="rak"||jalan||seret?.gerak)return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;cancelAnimationFrame(condong);condong=requestAnimationFrame(()=>{miring(x*90,y*26)})});
  $("isi").addEventListener("pointermove",e=>{const b=$("isi").querySelector(".tempat .b3k");if(!b)return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;b.style.setProperty("--ty",(27+x*34).toFixed(1)+"deg");b.style.setProperty("--tx",(5-y*12).toFixed(1)+"deg")})}
let ubah=0;addEventListener("resize",()=>{cancelAnimationFrame(ubah);ubah=requestAnimationFrame(()=>{hide();if(!$("depan").hidden)ruangan();if(kini.v==="tangan")muat();if(kini.v==="buka"){mj();sorot(false)}})});
/* Titles were measured with fallback fonts until these arrive */
if(document.fonts?.load)Promise.all(['800 14px "Sofia Sans Extra Condensed"','600 14px "Sofia Sans Extra Condensed"','700 14px "Sofia Sans"','600 14px "STIX Two Text"',"900 14px Gabarito","700 14px Gabarito"].map(f=>document.fonts.load(f))).then(()=>{hurufSiap=1;if(!$("depan").hidden)ruangan();if(kini.v==="tangan")muat();if(kini.v==="buka"){pasDua();sorot(false)}}).catch(()=>{});

/* Full screen. Some frames refuse it, so a refusal points to the F11 key. */
const layar=()=>document.fullscreenElement||document.webkitFullscreenElement;
const labelPenuh=()=>{const on=!!layar(),t=on?L("Keluar dari layar penuh","Exit full screen"):L("Layar penuh","Full screen");$("penuh").classList.toggle("on",on);$("penuh").title=t;$("penuh").setAttribute("aria-label",t)};
$("penuh").addEventListener("click",async()=>{try{if(layar())await(document.exitFullscreen||document.webkitExitFullscreen).call(document);else await(akar.requestFullscreen||akar.webkitRequestFullscreen).call(akar)}catch{toast(L("Layar penuh ditolak di sini. Coba tekan F11.","Full screen is blocked here. Try pressing F11."))}});
for(const n of ["fullscreenchange","webkitfullscreenchange"])document.addEventListener(n,labelPenuh);

/* EN / ID */
const terap=()=>{akar.lang=st.lang;for(const e of document.querySelectorAll("[data-en]")){e.dataset.id??=e.innerHTML;e.innerHTML=st.lang==="en"?e.dataset.en:e.dataset.id}
  for(const [a,k] of [["placeholder","enPh"],["aria-label","enAria"]])for(const e of document.querySelectorAll(`[data-${k==="enPh"?"en-ph":"en-aria"}]`)){e.dataset[k+"0"]??=e.getAttribute(a);e.setAttribute(a,st.lang==="en"?e.dataset[k]:e.dataset[k+"0"])}
  labelPenuh()};
const start=d=>{Object.assign(st,d||{});BY=RAK[st.lang];terap();if(st.q){const q=st.q;route(true).then(()=>{$("q").value=st.q=q;draw()})}else route(true)};
window.claude?.hot?.snapshot?.(()=>({lang:st.lang,asli:st.asli,theme:st.theme,q:st.q}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start();
