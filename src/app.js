{
// Fields: id, b book, a author, t theme, s "read this when", k academic concept, ak academic paraphrase, n caveat, ref APA, h plain headline, ez plain text, c small thing to try
const LEMARI=/*LEMARI*/,THEMES=Object.assign({},...LEMARI.map(l=>l.t));
/*DATA*/
const CONTOH=["influence-17","designing-organizations-15","driven-5","fearless-organization-13","surrounded-by-idiots-15","hrm-bratton-gold-3","competitive-advantage-3","give-and-take-15","leading-change-7","what-you-do-7"];
const $=i=>document.getElementById(i),plain=s=>{const d=document.createElement("div");d.innerHTML=s;return d.textContent},num=n=>n.toLocaleString("id-ID"),esc=s=>s.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const store={get(k,d){try{return JSON.parse(localStorage.getItem("makeitez-"+k))??d}catch{return d}},set(k,v){try{localStorage.setItem("makeitez-"+k,JSON.stringify(v))}catch{}}};
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,shuffle=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
let saved=new Set(store.get("saved",[])),baca=store.get("baca",{}),st={mode:store.get("mode","dua"),lem:"",theme:"",q:""},cap=60,ALL=[],BY={},here="",homeY=0,sibuk=false;
const URUT=Object.keys(THEMES).flatMap(t=>DATA.filter(d=>d.t===t)),BUKU=Object.fromEntries(DATA.map(d=>[d.id,d]));
const item=(d,x,i)=>({id:i>1?d.id+"-"+i:d.id,i,bk:d,k:x.k,ak:x.ak,n:x.n,h:x.h,ez:x.ez,c:x.c,ref:x.ref||d.ref,hay:plain([d.b,d.a,x.ref||"",x.k,x.ak,x.h,x.ez,x.c||"",THEMES[d.t]].join(" ")).toLowerCase()});
function index(more){ALL=[];BY={};for(const d of DATA){BY[d.id]=[item(d,d,1),...more.filter(m=>m.b===d.id).map((m,i)=>item(d,m,i+2))];ALL.push(...BY[d.id])}}
const prog=id=>baca[id]||{i:0,s:[]};
const CEK='<svg viewBox="0 0 16 16" fill="none" stroke="#1b1c45" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8.500 3.300 3.300L13 4.500"/></svg>';

/* ---- Shelf ---- */
const surname=a=>/^Harvard/.test(a)?"HBR":a==="World Bank"?a:a.split(/,| dkk/)[0].replace(/ \(.*/,"").trim().split(" ").pop(),gaya=d=>[0,1,3,2,0,3,1][URUT.indexOf(d)%7];
const LEBAR=104,pendek=d=>d.id==="armstrong"?"Handbook of HRM Practice":d.b.length>48?d.b.split(":")[0]:d.b;
function spine(d,side,label,kn){const i=URUT.indexOf(d),n=pendek(d).length,w=Math.max(...pendek(d).split(" ").map(x=>x.length)),f=Math.min(w>11?23:w>8?27:34,n<10?34:n<13?28:n<19?27:n<27?22:n<36?19:n<45?17:16),h=314-[0,26,10,44,18,34][i%6],p=prog(d.id),ada=BY[d.id].some(x=>saved.has(x.id));
  return`<li style="--h:${h}px;--f:${f}px;--z:${-[4,16,9,22,6,13,18][i%7]}px" data-t="${d.t}">${label?`<span class="label${kn?" kn":""}" aria-hidden="true">${THEMES[d.t]}</span>`:""}<a class="sp s${gaya(d)} ${side}${ada?" ada":""}" style="--pw:${[96,90,100,93,87][i%5]}%;--pm:${[0,5,0,2,8][i%5]}%" href="#${d.id}" data-b="${d.id}" aria-label="${d.b}, ${plain(d.a)}. Tema ${THEMES[d.t]}${p.done?". Sudah selesai":p.i?`. Sampai gagasan ${p.i}`:""}"><b>${pendek(d)}</b><small>${surname(d.a)}</small>${p.done?`<span class="ok">${CEK}</span>`:""}${ada||p.i&&!p.done?'<i class="pt"></i>':""}</a></li>`}
let tata="";
const lolos=(l,k)=>(!st.lem||st.lem===l.id)&&(!st.theme||st.theme===k);
/* Fill rows with whole categories where they fit; a category longer than a row is split evenly */
function susun(groups,cap){const g=groups.flatMap(b=>{const n=Math.ceil(b.length/cap),o=[];for(let i=0;i<n;i++)o.push(b.slice(Math.round(i*b.length/n),Math.round((i+1)*b.length/n)));return o}),N=g.length,best=Array(N+1).fill(null);best[N]={c:0};
  for(let i=N-1;i>=0;i--)for(let j=i,n=0;j<N&&(n+=g[j].length)<=cap;j++){const c=(cap-n)**2+best[j+1].c;if(!best[i]||c<best[i].c)best[i]={c,j:j+1}}
  const rows=[];for(let i=0;i<N;i=best[i].j)rows.push(g.slice(i,best[i].j).flat());return rows}
function shelf(force){const w=$("pentas").clientWidth-parseFloat(getComputedStyle($("pentas")).paddingLeft)*2,phone=innerWidth<700,
  L=LEMARI.map(l=>({l,g:Object.keys(l.t).filter(k=>lolos(l,k)).map(k=>DATA.filter(d=>d.t===k)).filter(b=>b.length)})).filter(x=>x.g.length),cap=phone?0:Math.max(8,Math.min(18,Math.floor((w-44)/56)));
  const key=[phone,cap,st.lem,st.theme].join();if(!force&&key===tata)return;tata=key;
  const kepala=x=>L.length>1||st.lem?`<h2>${x.l.nama} <small>${x.g.flat().length} buku</small></h2>`:"<h2 hidden></h2>";
  const baris=(r,n)=>{const bw=Math.min(LEBAR,(w-44)/r.length);return`<div class="baris" style="--py:${Math.max(-92,108-100*n)}%;z-index:${40-n}"><i class="dinding"></i><i class="langit"></i><i class="lantai"></i><i class="sisi a"></i><i class="sisi b"></i><div class="tepi"></div><ul${bw>84?' style="--zf:1.08"':""}>${r.map((d,i)=>spine(d,(i+.5)*bw+22<w/2?"ka":"ki",!i||r[i-1].t!==d.t,(r.length-i)*bw<230)).join("")}</ul><i class="tiang a"></i><i class="tiang b"></i></div>`};
  $("rak").innerHTML=L.map(x=>`<section class="lemari">${kepala(x)}${phone?x.g.map(r=>`<div class="tema" data-t="${r[0].t}"><h3>${THEMES[r[0].t]}</h3><ul>${r.map(d=>spine(d,"")).join("")}</ul></div>`).join(""):susun(x.g,cap).map(baris).join("")}</section>`).join("")}
let undian=shuffle(DATA).slice(0,3);
function home(){
  const chip=(a,on,v)=>`<button type="button" ${a} aria-pressed="${on}"><span>${v}</span></button>`,l0=LEMARI.find(l=>l.id===st.lem);
  $("saring").innerHTML=`<div>${chip('data-l=""',!st.lem,"Semua rak")}${LEMARI.map(l=>chip(`data-l="${l.id}"`,st.lem===l.id,l.nama)).join("")}</div>`+(l0&&Object.keys(l0.t).length>1?`<div>${Object.entries(l0.t).map(([k,v])=>chip(`data-t="${k}"`,st.theme===k,v)).join("")}</div>`:"");
  shelf(true);
  const l=Object.entries(baca).filter(([id,p])=>BUKU[id]&&p.i&&!p.done).sort((a,b)=>b[1].at-a[1].at)[0];
  $("slip").innerHTML=(l?`<a class="lj" href="#${l[0]}-${l[1].i}">Lanjut dari gagasan ${l[1].i}<small>${BUKU[l[0]].b}</small></a>`:"")+undian.slice(0,l?2:3).map(d=>`<a href="#${d.id}" data-tarik="${d.id}" data-t="${d.t}">${d.s}<small>${d.b}</small></a>`).join("");
  if(!$("soal").firstChild)$("soal").innerHTML=Object.entries(THEMES).map(([k,v])=>`<section data-t="${k}"><h3>${v}</h3><ul>${DATA.filter(d=>d.t===k).map(d=>`<li><a href="#${d.id}" data-tarik="${d.id}"><b>${d.s}</b><small>${d.b}</small></a></li>`).join("")}</ul></section>`).join("");hitung()}
const hitung=()=>{$("simpanan").textContent=saved.size?`Tersimpan (${saved.size})`:"Tersimpan"};

/* ---- Pieces ---- */
const own=x=>x.ref!==x.bk.ref,num20=d=>BY[d.id].length;
const box=d=>{const n=d.b.length,f=n<9?.21:n<14?.17:n<20?.142:n<34?.118:n<52?.098:.082,w=Math.max(...d.b.split(/[ -]/).map(s=>s.length));return`<div class="b3" data-t="${d.t}" style="--bf:${Math.min(f,1.32/w).toFixed(3)}"><div class="b3k s${gaya(d)}"><div class="bl"></div><div class="hr"></div><div class="ht"></div><div class="hb"></div><div class="pg"><span>${d.b}</span>${surname(d.a)}</div><div class="dp"><u>${d.b.replace(/^(The|What|HBR.s 10 Must Reads on|HBR Guide to) /,"")[0]}</u><b>${d.b}</b><small>${d.a}</small></div></div></div>`};
const back='<svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2.500" aria-hidden="true"><path d="M8 2 2 8l6 6"/></svg>';
const seg=()=>`<div class="seg" role="group" aria-label="Versi yang tampil">${[["dua","Dua versi"],["ak","Akademis"],["ez","EZ"]].map(([k,v])=>`<button type="button" data-m="${k}" aria-pressed="${st.mode===k}">${v}</button>`).join("")}</div>`;
const bar=(to,name,label,right="",cls="")=>`<div class="bar ${cls}"><a class="t" href="#${to}" ${to?"":"data-rak"}>${back}${name}</a><span id="di">${label}</span>${right}</div>`;
const tetangga=d=>{const i=URUT.indexOf(d),p=URUT.at(i-1),n=URUT[(i+1)%URUT.length];return`<nav class="lanjut" aria-label="Buku lain"><a href="#${p.id}" data-t="${p.t}"><span>Di sebelah kiri</span><b>${p.b}</b></a><a href="#${n.id}" data-t="${n.t}"><span>Di sebelah kanan</span><b>${n.b}</b></a></nav><div class="papan"></div>`};
const ref=x=>`<details><summary>Daftar pustaka</summary><p>${x.ref}</p></details>`;

/* Book in hand */
function tangan(d){const p=prog(d.id),n=num20(d),mulai=p.done?"Baca lagi dari awal":p.i?`Lanjut dari gagasan ${p.i}`:"Mulai baca";
  return bar("","Rak",d.b)+`<div class="meja masuk" data-t="${d.t}"><div class="tangan"><div class="tempat" id="tempat">${box(d)}</div><div class="rinci"><h2 tabindex="-1">${d.b}</h2><p class="oleh">${d.a}</p><p class="kl">Cocok dibaca kalau</p><strong>${d.s}</strong>
  ${p.i?`<div class="maju" role="img" aria-label="${p.s.length} dari ${n} gagasan sudah dibaca"><i style="width:${p.s.length/n*100}%"></i></div><p>${p.done?"Sudah selesai dibaca":`${p.s.length} dari ${n} gagasan sudah dibaca`}</p>`:""}
  <div class="aksi"><a class="key g" href="#${d.id}-${p.done||!p.i?1:p.i}">${mulai}</a><a class="t" href="#${d.id}-semua">Lihat ${n} gagasan sekaligus</a></div></div></div></div>
  <section class="lembar" data-t="${d.t}"><h3>Isi bukunya</h3><ol>${BY[d.id].map(x=>`<li${p.s.includes(x.i)?' class="sd"':""}><a href="#${d.id}-${x.i}"><i>${x.i}</i><span>${x.h}</span></a></li>`).join("")}</ol><p class="ref">${d.ref}</p><button class="t" type="button" data-copy="ref">Salin daftar pustaka</button></section>`+tetangga(d)}

/* Open book, one idea per spread */
const kiri=x=>`<div class="kp"><span>${x.bk.b}</span></div><h3>${x.k}</h3><p>${x.ak}</p>${x.n?`<p class="cat"><b>Perlu diingat.</b> ${x.n}</p>`:""}${own(x)?ref(x):""}<div class="bw"><b>${x.i}</b><button class="t" type="button" data-copy="ak">Salin kutipan</button></div>`;
const kanan=x=>`<button class="ptb" type="button" data-save aria-pressed="${saved.has(x.id)}" aria-label="Simpan gagasan ini"><i></i><span>${saved.has(x.id)?"Disimpan":"Simpan"}</span></button><div class="kp"><span>Versi EZ</span></div><h3><span class="hl">${x.h}</span></h3><p>${x.ez}</p>${x.c?`<p class="coba"><b>Coba.</b> ${x.c}</p>`:""}<div class="bw"><button class="t" type="button" data-copy="ez">Salin versi EZ</button><b></b></div>`;
function buka(d,i){const n=num20(d),x=BY[d.id][i-1];
  return bar(d.id,"Tutup buku",d.b,`<a class="t" href="#${d.id}-semua">Lihat semua</a>`)+`<div class="meja" data-t="${d.t}"><div class="buka"><div class="kitab" id="kitab" style="--i:${i}"><div class="alas"></div><div class="tepian ki"></div><div class="tepian ka"></div><article class="hal ki" aria-live="polite">${kiri(x)}</article><article class="hal ka" aria-live="polite">${kanan(x)}</article></div>
  <div class="kendali"><button class="key w" type="button" id="prev" aria-label="Sebelumnya">${back}<span>Sebelumnya</span></button><label class="geser"><span id="ke"></span><input type="range" id="loncat" min="1" max="${n}" value="${i}" aria-label="Loncat ke gagasan"></label><button class="key g" type="button" id="next"></button></div></div></div>`}
function tepian(d,i){const n=num20(d),k=$("kitab");k.querySelector(".tepian.ki").style.setProperty("--a",3+i/n*13);k.querySelector(".tepian.ka").style.setProperty("--a",3+(n-i)/n*13);
  $("ke").textContent=`Gagasan ${i} dari ${n}`;$("loncat").value=i;$("loncat").setAttribute("aria-valuetext",`Gagasan ${i} dari ${n}`);$("prev").disabled=i<2;$("next").textContent=i<n?"Berikutnya":innerWidth<700?"Uji ingatan":"Selesai, uji ingatan";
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
function ujian(d){const p=prog(d.id);p.done=true;p.i=num20(d);baca[d.id]=p;store.set("baca",baca);uji={d,q:shuffle(BY[d.id]).slice(0,5),n:0,ya:0,lupa:[]};return bar(d.id,"Tutup buku","Uji ingatan")+`<div class="meja" data-t="${d.t}"><div class="ujian" id="ujian"></div></div>`+tetangga(d)}
function kartu(){const {d,q,n}=uji,x=q[n],u=$("ujian");
  if(!x){const l=uji.lupa;u.innerHTML=`<div><h2 tabindex="-1">${l.length?`Ingat ${uji.ya} dari ${q.length}`:"Semuanya masih nempel"}</h2><p>${l.length?"Yang belum nempel bisa dibuka lagi sekarang, selagi masih hangat.":"Coba ulangi minggu depan. Kalau masih ingat, berarti sudah jadi milikmu."}</p>${l.length?`<ul class="ulang">${l.map(y=>`<li><a href="#${d.id}-${y.i}">${y.h}</a></li>`).join("")}</ul>`:""}<div class="aksi"><button class="key g" type="button" data-ulang>Uji lagi</button><a class="t" href="#" data-rak>Kembali ke rak</a></div></div><div class="tempat">${box(d)}</div>`;u.querySelector("h2").focus({preventScroll:true});return}
  u.innerHTML=`<div><h2 tabindex="-1">${n?`Kartu ${n+1} dari ${q.length}`:"Bukunya ditutup dulu. Masih ingat?"}</h2><p>Lihat istilahnya, jawab dalam hati pakai bahasamu sendiri, baru balik kartunya.</p><div class="aksi" id="nilai"><button class="key g" type="button" data-balik>Balik kartunya</button><a class="t" href="#${d.id}">Lewati</a></div></div><div class="kartu k${Math.min(2,q.length-1-n)}"><button class="kin" type="button" data-balik aria-label="Istilah: ${plain(x.k)}. Balik kartu"><span><small>${d.b}</small><b>${x.k}</b><small>Artinya apa, ya?</small></span><span aria-hidden="true"><b><i class="hl">${x.h}</i></b><small>${x.ez}</small></span></button></div>`}
function jawab(ok){const {q,n}=uji;ok?uji.ya++:uji.lupa.push(q[n]);uji.n++;kartu()}

/* Everything at once, search results, saved ideas */
const idea=(x,src)=>{const on=saved.has(x.id);return`<article class="ide" data-id="${x.id}" data-t="${x.bk.t}"><div class="no"><span>${x.i}</span><button class="pita" type="button" data-save aria-pressed="${on}" aria-label="Simpan gagasan ${x.i}: ${plain(x.h)}" title="Simpan"><svg viewBox="0 0 20 28" aria-hidden="true"><path d="M2 2h16v24l-8-6-8 6z"/></svg></button></div>
<div class="cetak">${src?`<p class="dari"><a href="#${x.bk.id}-${x.i}">${x.bk.b}</a>, ${x.bk.a}</p>`:""}<h3>${x.k}</h3><p>${x.ak}</p>${x.n?`<p class="cat"><b>Perlu diingat.</b> ${x.n}</p>`:""}${src||own(x)?ref(x):""}<button class="t" type="button" data-copy="ak">Salin kutipan</button></div>
<div class="obrol"><h3><span class="hl">${x.h}</span></h3><p>${x.ez}</p>${x.c?`<p class="coba"><b>Coba.</b> ${x.c}</p>`:""}<button class="t" type="button" data-copy="ez">Salin versi EZ</button></div></article>`};
const semua=d=>bar(d.id,"Kembali",d.b,seg(),"ls")+`<div class="hasil"><h2 tabindex="-1">${d.b}</h2><p>${d.a}</p></div>`+BY[d.id].map(x=>idea(x)).join("")+tetangga(d);
function list(title,note,r,books=[]){
  return bar("","Rak",title,seg(),"ls")+`<div class="hasil"><h2 tabindex="-1">${title}</h2>${note?`<p>${note}</p>`:""}${books.length?`<div class="punggung">${books.map(d=>`<a href="#${d.id}" data-t="${d.t}">${d.b}</a>`).join("")}</div>`:""}</div>`+r.slice(0,cap).map(x=>idea(x,true)).join("")+(r.length>cap?`<div class="lagi"><button class="key" type="button" data-more>Tampilkan ${num(Math.min(60,r.length-cap))} lagi</button></div>`:"")}
function hits(){const w=st.q.toLowerCase().split(/\s+/),r=ALL.filter(x=>w.every(y=>x.hay.includes(y))),b=DATA.filter(d=>w.every(y=>(d.b+" "+d.a).toLowerCase().includes(y)));
  return r.length?list(`${num(r.length)} gagasan soal “${esc(st.q)}”`,"",r,b):list(`Belum ada soal “${esc(st.q)}”`,"Coba kata yang lebih umum, misalnya gaji, rapat, atau bos. Nama penulis juga bisa.",[])}

/* ---- Routing: "" shelf, id book in hand, id-7 open at idea 7, id-semua all, id-selesai recall, tersimpan ---- */
function baca_alamat(h){if(!h)return{v:"rak"};if(h==="tersimpan")return{v:"simpan"};if(BUKU[h])return{v:"tangan",d:BUKU[h]};const m=h.match(/^(.+)-(\d+|semua|selesai)$/),d=m&&BUKU[m[1]];if(!d)return{v:"rak"};
  return /\d/.test(m[2])?{v:"buka",d,i:Math.max(1,Math.min(num20(d),+m[2]))}:{v:m[2],d}}
let kini={v:"rak"};
function draw(){const r=st.q?{v:"cari"}:baca_alamat(here);kini=r;document.body.dataset.mode=st.mode;document.body.dataset.v=r.v;$("tip").hidden=true;$("terbang").innerHTML="";sibuk=false;
  let html="";if(r.v==="cari")html=hits();else if(r.v==="simpan"){const a=ALL.filter(x=>saved.has(x.id));html=list(a.length?`${num(a.length)} gagasan kamu simpan`:"Belum ada yang disimpan",a.length?"":"Buka satu buku, lalu tarik pita di pojok halaman. Yang disimpan muncul di sini, di peramban ini saja.",a)}
  else if(r.v==="tangan")html=tangan(r.d);else if(r.v==="buka"){buka.i=r.i;html=buka(r.d,r.i)}else if(r.v==="semua")html=semua(r.d);else if(r.v==="selesai")html=ujian(r.d);
  const rak=r.v==="rak";$("isi").hidden=rak;$("depan").hidden=!rak;$("isi").innerHTML=html;hitung();if(rak)home();if(r.v==="buka")tepian(r.d,r.i);if(r.v==="selesai")kartu()}
const tengah=r=>[r.left+r.width/2,r.top+r.height/2];
/* The book travels between its slot on the shelf and your hand */
function terbang(d,slot,rest,pulang){const w=rest.width,h=rest.height,o=$("terbang");o.innerHTML=box(d);const b=o.firstChild,k=b.firstChild,[ax,ay]=tengah(slot),[bx,by]=tengah(rest),s=slot.height/h;b.style.cssText+=`;--bw:${w}px;left:${rest.left}px;top:${rest.top}px`;
  const far={transform:`translate(${ax-bx}px,${ay-by}px) scale(${s})`},near={transform:"none"},mid={transform:`translate(${(ax-bx)*.32}px,${(ay-by)*.32-34}px) scale(${Math.max(1.06,s)})`,offset:.55},pg={transform:"rotateX(0deg) rotateY(90deg)"},dp={transform:"rotateX(5deg) rotateY(27deg)"};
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
async function copy(s){try{await navigator.clipboard.writeText(s)}catch{const a=document.createElement("textarea");a.value=s;document.body.append(a);a.select();const ok=document.execCommand("copy");a.remove();if(!ok)return toast("Gagal menyalin. Pilih teksnya lalu salin manual.")}toast("Tersalin")}

$("isi").addEventListener("click",e=>{const b=e.target.closest("button,a");if(!b||b.closest(".lipat"))return;const D=b.dataset;
  if(D.rak!==undefined){e.preventDefault();if(st.q&&!here){$("q").value=st.q="";draw();scrollTo(0,homeY)}else go("");return}
  if(D.m){const e0=[...$("isi").querySelectorAll(".ide")].find(a=>a.getBoundingClientRect().bottom>140),keep=e0&&e0.getBoundingClientRect().top<90;st.mode=D.m;store.set("mode",st.mode);document.body.dataset.mode=st.mode;for(const s of b.parentNode.children)s.setAttribute("aria-pressed",s===b);if(keep)e0.scrollIntoView();return}
  if(D.more!==undefined){cap+=60;const y=scrollY;draw();scrollTo(0,y);return}
  if(b.id==="next"){if(buka.i<num20(kini.d))balik(kini.d,buka.i+1);else go(kini.d.id+"-selesai");return}if(b.id==="prev")return balik(kini.d,buka.i-1);
  if(D.ulang!==undefined){uji={d:uji.d,q:shuffle(uji.q),n:0,ya:0,lupa:[]};return kartu()}
  if(D.balik!==undefined){const k=$("ujian").querySelector(".kin");if(k.classList.toggle("bk")&&!$("nilai").dataset.ok){$("nilai").dataset.ok=1;$("nilai").innerHTML='<button class="key g" type="button" data-j="1">Masih ingat</button><button class="key w" type="button" data-j="0">Belum</button>';$("nilai").firstChild.focus({preventScroll:true});k.children[1].removeAttribute("aria-hidden")}return}
  if(D.j)return jawab(D.j==="1");
  if(D.copy==="ref")return copy(plain(kini.d.ref));if(b.tagName==="A")return;
  const x=kini.v==="buka"?BY[kini.d.id][buka.i-1]:ALL.find(a=>a.id===b.closest(".ide")?.dataset.id);if(!x)return;
  if(D.copy==="ak")copy(plain(x.ak)+"\n\n"+plain(x.ref));
  else if(D.copy==="ez")copy(`${x.h}\n${plain(x.ez)}\n\n(Disederhanakan dari ${x.bk.b}, ${x.bk.a})`);
  else if(D.save!==undefined){const on=!saved.has(x.id);on?saved.add(x.id):saved.delete(x.id);store.set("saved",[...saved]);b.setAttribute("aria-pressed",on);const s=b.querySelector("span");if(s)s.textContent=on?"Disimpan":"Simpan";hitung();toast(on?"Disimpan":"Dihapus dari simpanan")}});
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
const tip=$("tip"),show=e=>{const a=e.target.closest(".sp");if(!a||innerWidth<700||(e.type==="pointerover"&&e.pointerType==="touch"))return;const d=BUKU[a.dataset.b],r=a.closest("li").getBoundingClientRect();
  tip.innerHTML=`Buka kalau<b>${d.s}</b><i>${d.b}</i>${d.a}`;tip.hidden=false;const h=tip.offsetHeight,up=r.top-h-26>0;
  tip.style.left=Math.max(12,Math.min(innerWidth-288,r.left+r.width/2-136))+scrollX+"px";tip.style.top=(up?r.top-h-26:r.bottom+36)+scrollY+"px"},hide=()=>{tip.hidden=true};
$("rak").addEventListener("pointerover",show);$("rak").addEventListener("focusin",e=>{if(e.target.matches(":focus-visible"))show(e)});$("rak").addEventListener("pointerleave",hide);$("rak").addEventListener("focusout",hide);
if(!calm&&matchMedia("(hover:hover)").matches){$("kamar").addEventListener("pointermove",e=>{if(kini.v!=="rak"||innerWidth<700)return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;$("rak").style.setProperty("--ox",(x*190).toFixed(0)+"px");$("rak").style.setProperty("--oy",(y*70).toFixed(0)+"px")});
  $("isi").addEventListener("pointermove",e=>{const b=$("isi").querySelector(".tempat .b3k");if(!b)return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;b.style.setProperty("--ty",(27+x*34).toFixed(1)+"deg");b.style.setProperty("--tx",(5-y*12).toFixed(1)+"deg")})}
new ResizeObserver(()=>{if(kini.v==="rak")shelf()}).observe($("pentas"));

/* The highlighter that translates: drag it, or let it sweep once */
const demo=$("demo"),geser=$("geser");let ke=0,jeda;
const sapu=v=>{demo.style.setProperty("--x",v+"%");geser.value=v;geser.setAttribute("aria-valuetext",v>50?$("d2").textContent:$("d1").textContent)};
geser.addEventListener("input",()=>{clearTimeout(jeda);demo.classList.remove("go");sapu(geser.value)});
const pas=()=>{const e=$("d2"),t=e.firstElementChild,w=e.clientWidth-parseFloat(getComputedStyle(e).paddingLeft)*2,h=Math.max($("d1").offsetHeight,parseFloat(getComputedStyle(demo).minHeight))-22;if(w<=0)return;
  for(let f=110;f>=24;f-=2){t.style.fontSize=f+"px";if(t.scrollWidth<=w&&t.offsetHeight<=h)break}};
new ResizeObserver(pas).observe(demo);document.fonts?.ready.then(pas);
const auto=ms=>{clearTimeout(jeda);jeda=setTimeout(()=>{demo.classList.add("go");sapu(100)},ms)};
$("lagi").addEventListener("click",()=>{const id=CONTOH[++ke%CONTOH.length],x=ALL.find(a=>a.id===id);if(!x)return;demo.classList.remove("go");sapu(0);demo.dataset.t=x.bk.t;$("d1").textContent=plain(x.ak);$("d2").firstElementChild.textContent=plain(x.h);pas();void demo.offsetWidth;auto(1100)});

const start=d=>{Object.assign(st,d||{});index([]);const q=st.q;route(true);if(q){$("q").value=st.q=q;draw()}auto(1500);
  fetch("ideas.json").then(r=>r.ok?r.json():[]).catch(()=>[]).then(m=>{if(!m.length)return;const s=st.q,y=scrollY;index(m);if(s)draw();else if(here||location.hash.length>1)route(true);else{home();scrollTo(0,y)}})};
window.claude?.hot?.snapshot?.(()=>({mode:st.mode,lem:st.lem,theme:st.theme,q:st.q}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start();
}
