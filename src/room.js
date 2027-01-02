/* The study: teak shelves in CSS 3D around an engineer's desk.
   The desk is drawn on a 1440 px wide board. The room always fits one screen: its height sets the scale, and the side shelves
   grow by GESER px each to reach the edges of the window. Narrow windows get more shelves, so the lettering can be larger. */
const BB=124,JARAK=142,FMAX=17;let RAKATAS=2,TURUN=0,SK=1,GESER=0,LEGA=0,tata="",kunciBuku="";
const HURUF='"Sofia Sans Extra Condensed","Arial Narrow",sans-serif',mm=(t,f,w)=>lebar(t,`${w} ${f}px ${HURUF}`);
/* Break a title into lines that fit the spine; the author shares the last line when there is room */
function potong(d,len,f){const fa=f*.9,a=mm(surname(d.a),fa,600),ws=pendek(d).split(" "),B=[];let s="";for(const w of ws){const n=s?s+" "+w:w;if(s&&mm(n,f,800)>len){B.push(s);s=w}else s=n}B.push(s);
  const satu=mm(B.at(-1),f,800)+f*.8+a<=len;
  if(!satu&&B.length===2){let best=null;for(let i=1;i<ws.length;i++){const p=ws.slice(0,i).join(" "),q=ws.slice(i).join(" "),m=Math.max(mm(p,f,800),mm(q,f,800));if(m<=len&&(!best||m<best.m))best={m,B:[p,q]}}if(best)B.splice(0,2,...best.B)}
  return{B,satu,panjang:B.some(t=>mm(t,f,800)>len),w:4+B.length*f*.98+(satu?0:fa*.98)}}
const tinggi=d=>BB-8-(d.b.length*11+d.id.length*5)%17;
/* Largest lettering at which every book still fits, in category order, shelf after shelf. On very long shelves the books get thicker too. */
function susun(rak,URUT=diRak(),FMAX=RUANG==="fiksi"?21:17){
  const isi=(f,tebal,paksa)=>{const r=[];let i=0;for(const w of rak){const b=[];let x=0;while(i<URUT.length){const d=URUT[i],u=potong(d,tinggi(d)-12-(gaya(d)===3?9:0),f);if(hurufSiap&&!paksa&&u.panjang)return null;if(x+u.w+tebal+1>w)break;x+=u.w+tebal+1;b.push([d,u]);i++}r.push([b,x])}
    if(i<URUT.length&&!paksa)return null;while(i<URUT.length)r.at(-1)[0].push([URUT[i],potong(URUT[i++],100,f)]);return r};
  const cari=(a,b,g)=>{if(g(b))return b;for(let i=0;i<8;i++){const m=(a+b)/2;g(m)?a=m:b=m}return a};
  const f=cari(8,FMAX,v=>isi(v,0)),tebal=cari(0,40,v=>isi(f,v)),hasil=isi(f,tebal)||isi(f,0,true);
  return{f,bay:hasil.map(([b,x],k)=>{const e=tebal+cl((rak[k]-x)/Math.max(1,b.length),0,9);return b.map(([d,u])=>({d,u,w:u.w+e,h:tinggi(d)}))})}}
const sebut=d=>`${d.b}, ${plain(oleh(d))}. ${d.kul?kalau(d):`${L("Tema","Theme:")} ${tema(d.t)}`}`;
/* The shelves are 3D boxes seen by one eye per bay. The projection is worked out here and drawn flat, so the whole room is a few layers
   for the browser and not a thousand. sudut() places the walls of a bay, muka() the sides and paper tops of its books. */
const JAUH=820,DLM=62,TEBAL=48,proy=(e,v,z)=>e+(v-e)*JAUH/(JAUH-z),px1=v=>v.toFixed(1);let RUAS=[],aktif="";
const sudut=(b,ex,ey)=>{b.el.style.cssText+=`;--x0:${px1(proy(ex,0,-DLM))}px;--x1:${px1(b.w-proy(ex,b.w,-DLM))}px;--y0:${px1(Math.max(0,proy(ey,0,-DLM)))}px;--y1:${px1(b.h-proy(ey,b.h,-DLM))}px`};
const segi=(...p)=>{let s="M";for(let i=0;i<p.length;i+=2)s+=(i?"L":"")+px1(p[i])+" "+px1(p[i+1]);return s+"Z"};
const muka=(b,ex,ey,P=dipajang())=>b.buku.filter(x=>!P.has(x.d.id)).map(({d,x,y,w,h,z})=>{const z1=z-TEBAL,l=proy(ex,x,z),r=proy(ex,x+w,z),t=proy(ey,y,z),a=proy(ey,y+h,z),l1=proy(ex,x,z1),r1=proy(ex,x+w,z1),t1=proy(ey,y,z1),a1=proy(ey,y+h,z1),e=2.5;
  return`<g data-t="${d.t}" class="s${gaya(d)}${d.id===aktif?" naik":""}${st.theme&&st.theme!==d.t?" redup":""}" style="${warna(d)}">${ex<x?`<path class="si" d="${segi(l,t,l1,t1,l1,a1,l,a)}"/>`:ex>x+w?`<path class="si" d="${segi(r,t,r1,t1,r1,a1,r,a)}"/>`:""}<path class="si" d="${segi(l,t+1,r,t+1,r1,t1,l1,t1)}"/><path class="at" d="${segi(l+e,t+1,r-e,t+1,r1-e,t1,l1+e,t1)}"/></g>`}).join("");
const pandang=(b,dx=0,dy=0)=>{const ex=b.ex+dx,ey=(b.ey+dy)*b.h/100;sudut(b,ex,ey);if(b.buku.length)b.el.querySelector(".gb").innerHTML=muka(b,ex,ey)};
const miring=(dx,dy)=>{for(const b of RUAS)pandang(b,dx,dy)};
/* The book under the pointer rises, and its paper top with it */
function angkat(a){const id=a?.dataset.b||"";if(id===aktif)return;const lama=aktif;aktif=id;if(id)setTimeout(()=>id===aktif&&ambilSampul(id),150);for(const b of RUAS)if(b.buku.some(x=>x.d.id===id||x.d.id===lama))pandang(b)}
const DALAM=[4,7,5,9,4,6,8];
/* Where every book goes. Fitting the lettering is the slow part, so the answer is kept, and the next room's is worked out while nothing else happens: a swipe then starts at once. */
const LETAK=new Map;
function letak(){const kunci=[RUANG,RAKATAS,GESER.toFixed(2),hurufSiap].join(),ada=LETAK.get(kunci);if(ada)return ada;const R=[];for(let i=0;i<RAKATAS;i++)for(const [x,w] of [[20-GESER,322+GESER],[362,716],[1098,322+GESER]])R.push([x,78+i*JARAK,w,-30-i*30]);for(let i=0;i<3;i++)for(const x of [20-GESER,1098])R.push([x,362+TURUN+i*JARAK,322+GESER,-115]);
  const hasil=susun(R.map(r=>r[2]-10));if(LETAK.size>7)LETAK.clear();const o={R,f:hasil.f,bay:hasil.bay};LETAK.set(kunci,o);return o}
let nanti;function letakSebelah(){const r=RUANG,i=KAMAR.indexOf(r);try{for(const k of [KAMAR[i+1],KAMAR[i-1]])if(k){RUANG=k;letak()}}finally{RUANG=r}}
function rakBuku(){const {R,f,bay}=letak(),H=732+TURUN,P=dipajang();
  RUAS=[];$("buku").innerHTML=R.map(([x,y,w,eye],k)=>{let p=5;const b={w,h:BB,ex:w/2+(720-x-w/2)*.42,ey:eye,buku:[]};RUAS.push(b);return`<div class="by" style="left:${x}px;top:${y}px;width:${w}px;height:${BB}px"><i class="dd"></i><i class="ln"></i><i class="sd a"></i><i class="sd b"></i><svg class="gb" width="${w}" height="${BB}" aria-hidden="true"></svg><div class="rk">${(bay[k]||[]).map(({d,u,w:bw,h})=>{const z=-DALAM[URUT.indexOf(d)%7],q={d,x:p,y:BB-h,w:bw,h,z},ey=eye*BB/100;b.buku.push(q);p+=bw+1;
      return`<a class="sp s${gaya(d)}${P.has(d.id)?" pajang":""}" href="#${d.id}" data-t="${d.t}" data-b="${d.id}" aria-label="${esc(sebut(d))}" style="${warna(d)}width:${bw.toFixed(2)}px;height:${h}px;font-size:${f.toFixed(2)}px;--g:translate(${(proy(b.ex,q.x,z)-q.x).toFixed(2)}px,${(proy(ey,q.y,z)-q.y).toFixed(2)}px) scale(${(JAUH/(JAUH-z)).toFixed(4)})">${u.B.map((t,j)=>`<b>${t}${u.satu&&j===u.B.length-1?`<small>${surname(d.a)}</small>`:""}</b>`).join("")}${u.satu?"":`<small class="s">${surname(d.a)}</small>`}</a>`}).join("")}</div></div><div class="papan p3" style="left:${x-2}px;width:${w+4}px;top:${y+BB}px"></div>`}).join("")
  +[-GESER,1420+GESER,342,1078].map(x=>`<div class="tg" style="left:${x}px;height:${H}px"></div>`).join("");
  $("buku").querySelectorAll(".by").forEach((e,i)=>{RUAS[i].el=e;pandang(RUAS[i])});
  labeli()}
/* Category labels hang under their own books, wherever the category has room for its name */
function labeli(){const o=$("dalam").getBoundingClientRect(),G={};for(const z of $("buku").querySelectorAll(".by"))for(const i of z.querySelectorAll(".sp")){const b=i.getBoundingClientRect(),g=G[i.dataset.t]??=[],l=g.at(-1),x0=(b.left-o.left)/SK,x1=(b.right-o.left)/SK;if(l&&l.z===z)l.r=x1;else g.push({z,l:x0,r:x1})}
  const per=new Map;for(const t in G){$("buku").insertAdjacentHTML("beforeend",`<button type="button" class="lb" data-t="${t}" data-kat="${t}"${RUANG==="ie"?"":` aria-pressed="${st.theme===t}"`} title="${RUANG==="ie"?L("Mata kuliah berikutnya di kategori ini","Next course in this category"):L("Sorot kategori ini","Highlight this category")}">${tema(t)}</button>`);const e=$("buku").lastElementChild,w=e.offsetWidth,g=G[t].find(x=>x.r-x.l>=w)||[...G[t]].sort((a,b)=>b.r-b.l-a.r+a.l)[0];e.style.top=g.z.offsetTop+BB+"px";per.has(g.z)?per.get(g.z).push({e,x:g.l,w}):per.set(g.z,[{e,x:g.l,w}])}
  for(const [z,a] of per){a.sort((p,q)=>p.x-q.x);a.forEach((p,i)=>{if(i)p.x=Math.max(p.x,a[i-1].x+a[i-1].w+4)});let m=z.offsetLeft+z.offsetWidth+4;for(let i=a.length-1;i>=0;i--){a[i].x=Math.min(a[i].x,m-a[i].w);m=a[i].x-4}a.forEach(p=>p.e.style.left=p.x+"px")}
  sorotKategori()}
function sorotKategori(){for(const b of $("buku").querySelectorAll(".sp"))b.classList.toggle("redup",!!st.theme&&b.dataset.t!==st.theme);miring(0,0);for(const b of $("buku").querySelectorAll(".lb"))b.setAttribute("aria-pressed",b.dataset.t===st.theme)}

/* The open book on the stand shows one of a few good openers */
function bukuMeja(){const C=RUANG==="fiksi"?CONTOH_EN:CONTOH,[d,i]=pecah(contohMeja??=C[Math.floor(Math.random()*C.length)]),x=BY[d.id]?.[i-1];
  if(!x)bacaTema(d.f).then(ok=>{if(ok&&!$("depan").hidden)meja()});return x||{bk:d,i,h:"",ak:"",l:st.lang,kosong:true}}
let contohMeja;
const barisKata=(t,f,max)=>{const B=[""];for(const w of t.split(" ")){const n=(B.at(-1)+" "+w).trim();if(B.at(-1)&&lebar(n,`900 ${f}px Gabarito`)>max)B.push(w);else B[B.length-1]=n}return B};
function terbuka(x){const h=plain(x.h),a=plain(x.ak);let f=17,B;do{f-=.5;B=barisKata(h,f,112)}while(f>9&&(B.length*f*1.18>112||B.some(t=>lebar(t,`900 ${f}px Gabarito`)>114)));
  return`<a class="terbuka" id="bmeja" href="#${x.bk.id}-${x.i}" data-t="${x.bk.t}" aria-label="${esc(L("Baca ","Read ")+x.bk.b)}" title="${esc(x.bk.b)}"><i class="kv"></i><i class="tep" style="left:-3px;top:0;bottom:8px;width:6px"></i><i class="tep" style="right:-5px;top:0;bottom:8px;width:9px"></i><span class="lk">${!x.kosong?`<span class="ka1" lang="${x.l}">${a.length>172?a.slice(0,a.lastIndexOf(" ",168)).replace(/[,.;(]*$/,"")+"…":a}</span><span class="ka2" lang="${x.l}" style="font-size:${f}px">${sorotan(B)}</span>`:'<span class="ka1"></span><span class="ka2"></span>'}</span><i class="dudukan"></i></a>`}
/* Everything in the niche. Redrawn when the lamp, the language or the Saved drawer changes. */
function meja(){if(RUANG==="fiksi")return mejaMusik();if(RUANG==="ie")return mejaKuliah();const x=bukuMeja(),simpan=nSimpan();
  $("niche").style.top=TURUN+"px";$("niche").innerHTML=`<div class="nis"></div>
<svg class="obj" style="left:360px;top:364px" width="720" height="421" viewBox="0 0 720 421"><defs><radialGradient id="kb"><stop stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><linearGradient id="dk" x2="0" y2="1"><stop stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient><linearGradient id="dl"><stop stop-color="var(--j3)"/><stop offset="1" stop-color="var(--j2)"/></linearGradient><linearGradient id="dr"><stop stop-color="var(--j2)"/><stop offset="1" stop-color="var(--j3)"/></linearGradient></defs>
<path d="M2-4H718L706 10H14Z" fill="var(--j4)"/><path d="M2-4 14 10V268L2 296Z" fill="url(#dl)"/><path d="M718-4 706 10V268L718 296Z" fill="url(#dr)"/><path d="M14 10V268L20 262V14Z" fill="#000" opacity=".25"/><path d="M14 10H706V34H14Z" fill="url(#dk)"/>
<path d="M80 2H640L632 12H88Z" fill="${Kn}"/><rect x="92" y="12" width="536" height="5" rx="2" fill="${TT?"#59636b":"#fffef4"}"/>
<path d="M14 268H706L734 297H-14Z" fill="var(--kayu3)"/><path d="M14 268H706L734 297H-14Z" fill="url(#dk)" opacity=".8"/><path d="M52 274H668L684 292H36Z" fill="var(--esd)"/><path d="M52 274H668L669 275.5H51Z" fill="#fff" opacity=".3"/>
<path d="M34 148v16l12-16M260 148v16l-12-16" fill="#59636b"/><path d="M22 138H274L286 146H14Z" fill="var(--kayu3)"/><rect x="14" y="146" width="272" height="8" rx="1" fill="var(--kayu)"/><path d="M22 138H274L278 141H18Z" fill="#000" opacity=".25"/><path d="M14 154H286V164H14Z" fill="url(#dk)" opacity=".7"/>
${bayang(70,143,54,5)}${bayang(158,143,36,4)}${bayang(240,143,44,4)}${printer(20,33,.95)}${borduduk(126,32,.96)}${catu(200,86,.86)}
${kalender(304,24)}${alat(500,36)}${kabel(598,40,70)}${papanpcb(646,102,.72)}${garis("M676 170Q716 206 706 282",3,"#3f7fb0")}
${bayang(100,291,92,7)}${bayang(224,290,42,6)}${bayang(396,293,150,8)}${bayang(582,290,44,7)}${bayang(664,290,46,6)}
${osilo(14,182,.95)}${garis("M34 283q24 24 60 6",3,"#e4482f")}${mug(189,241,1.05)}<g transform="translate(618 226) scale(.9)">${solder(0,0)}</g>
<rect x="-14" y="297" width="748" height="18" rx="2" fill="var(--kayu)"/><rect x="-14" y="297" width="748" height="3" fill="#fff" opacity=".35"/><rect x="-6" y="315" width="732" height="9" fill="#59636b"/><path d="M2 324H16V421H2ZM704 324H718V421H704Z" fill="#59636b"/><path d="M16 324H22V421H16ZM698 324H704V421H698Z" fill="#3b444b"/>
<rect x="22" y="324" width="676" height="97" fill="#000" opacity=".34"/><path d="M22 324H698V350H22Z" fill="url(#dk)"/>${bayang(130,420,120,8,.5)}${laciM(32,328,192,[L("Tersimpan","Saved")+(simpan?` (${simpan})`:""),L("Sumber","Sources")],45)}<path d="M224 330 236 336V416L224 421Z" fill="#6d1610"/>
<g><rect x="528" y="338" width="160" height="22" rx="5" fill="#e9ecee"/><rect x="528" y="355" width="160" height="5" rx="2" fill="#0003"/>${[0,1,2,3].map(i=>`<circle cx="${548+i*30}" cy="348" r="7.5" fill="#c5ccd1"/><path d="M${545+i*30} 348h1M${551+i*30} 348h1" stroke="#1c2730" stroke-width="3" stroke-linecap="round"/>`).join("")}<circle cx="674" cy="348" r="5" fill="#ff5a3c"/>${garis("M548 349q-6 50 40 62t108 8",5,"#1c2730")}${garis("M578 349q4 36 50 42t68-8",5,"#3f7fb0")}</g>
${TT?'<defs><linearGradient id="sr" x1="1" x2="0" y1="0" y2=".5"><stop stop-color="#fff3c4" stop-opacity=".75"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient></defs><path d="M560 118 262 158V290H520Z" fill="url(#sr)"/>':""}</svg>
${terbuka(x)}
${TT?`<svg class="obj gelap" style="left:0;top:0" width="1440" height="920"><defs><filter id="bl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="26"/></filter><mask id="mk"><rect width="1440" height="920" fill="#fff"/><g filter="url(#bl)"><ellipse cx="756" cy="596" rx="190" ry="100" fill="#000"/><rect x="380" y="556" width="118" height="88" fill="#000"/><rect x="1016" y="390" width="36" height="48" fill="#000"/></g></mask></defs><path d="M362 360H1078V798H362Z" fill="#081016" opacity=".52" mask="url(#mk)"/><path d="M${-GESER} 798H${1440+GESER}V${920+LEGA}H${-GESER}Z" fill="#081016" opacity=".5"/></svg>`:""}
<svg class="obj" style="left:360px;top:364px;z-index:6;filter:drop-shadow(0 7px 5px #0006)" width="720" height="421" viewBox="0 0 720 421">${lengan(582,290,[640,170],[574,112],[566,146],[525,229],.86)}<g transform="translate(566 116) rotate(24)"><rect x="-13" y="-9" width="20" height="18" rx="4" fill="#1c2730"/><path d="M-13-9v18l-7 3V-12Z" fill="${TT?"#fff6cf":"#c5ccd1"}"/></g></svg>
<div class="byg" style="left:640px;top:868px;width:210px;height:30px"></div>${intip(716,654,kursi(176,"left:652px;top:670px"))}
<button class="tkn" type="button" data-saklar style="left:1010px;top:386px;width:48px;height:58px" aria-label="${L("Lampu","Lamp")}" aria-pressed="${!TT}" title="${TT?L("Nyalakan lampu","Turn the lamp on"):L("Matikan lampu","Turn the lamp off")}"><svg width="36" height="50" style="position:absolute;left:6px;top:4px">${lampu(0,0)}</svg></button>
<a class="tkn" href="#tersimpan" style="left:393px;top:694px;width:190px;height:44px" aria-label="${L("Tersimpan: gagasan dan catatan","Saved ideas and notes")}"></a><a class="tkn" href="#sumber" style="left:393px;top:740px;width:190px;height:44px" aria-label="${L("Sumber","Sources")}"></a>`}
/* The music desk: same places as the engineer's desk, other instruments */
function mejaMusik(){const x=bukuMeja(),simpan=nSimpan();
  $("niche").style.top=TURUN+"px";$("niche").innerHTML=`<div class="nis"></div>
<svg class="obj" style="left:360px;top:364px" width="720" height="421" viewBox="0 0 720 421"><defs><radialGradient id="kb"><stop stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><linearGradient id="dk" x2="0" y2="1"><stop stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient><linearGradient id="dl"><stop stop-color="var(--j3)"/><stop offset="1" stop-color="var(--j2)"/></linearGradient><linearGradient id="dr"><stop stop-color="var(--j2)"/><stop offset="1" stop-color="var(--j3)"/></linearGradient></defs>
<path d="M2-4H718L706 10H14Z" fill="var(--j4)"/><path d="M2-4 14 10V268L2 296Z" fill="url(#dl)"/><path d="M718-4 706 10V268L718 296Z" fill="url(#dr)"/><path d="M14 10V268L20 262V14Z" fill="#000" opacity=".25"/><path d="M14 10H706V34H14Z" fill="url(#dk)"/>
<path d="M80 2H640L632 12H88Z" fill="${Kn}"/><rect x="92" y="12" width="536" height="5" rx="2" fill="${TT?"#59636b":"#fffef4"}"/>
<path d="M14 268H706L734 297H-14Z" fill="var(--kayu3)"/><path d="M14 268H706L734 297H-14Z" fill="url(#dk)" opacity=".8"/>
<path d="M34 148v16l12-16M260 148v16l-12-16M604 148v16l12-16M694 148v16l-12-16" fill="#59636b"/><path d="M22 138H274L286 146H14Z" fill="var(--kayu3)"/><rect x="14" y="146" width="272" height="8" rx="1" fill="var(--kayu)"/><path d="M14 154H286V164H14Z" fill="url(#dk)" opacity=".7"/><path d="M596 138H700L706 146H588Z" fill="var(--kayu3)"/><rect x="588" y="146" width="118" height="8" rx="1" fill="var(--kayu)"/><path d="M588 154H706V164H588Z" fill="url(#dk)" opacity=".7"/>
${bayang(48,142,34,4)}${bayang(146,142,68,4)}${bayang(246,142,42,4)}${bayang(616,142,26,4)}${bayang(674,142,34,4)}
${monitorS(20,58)}${gramofon(88,140)}${penerima(212,94)}${kalender(304,24)}${lampuSorot(524,18)}${metronom(616,142,.74)}${monitorS(644,58)}${kuping(678,164,.8)}
${bayang(100,291,92,7)}${bayang(224,290,42,6)}${bayang(396,293,150,8)}${bayang(587,291,42,6)}${bayang(670,292,44,5)}
${laptop(12,183,.94)}${mug(189,241,1.05)}${antarmuka(636,256)}
<rect x="-14" y="297" width="748" height="18" rx="2" fill="var(--kayu)"/><rect x="-14" y="297" width="748" height="3" fill="#fff" opacity=".35"/><rect x="-6" y="315" width="732" height="9" fill="#59636b"/><path d="M2 324H16V421H2ZM704 324H718V421H704Z" fill="#59636b"/><path d="M16 324H22V421H16ZM698 324H704V421H698Z" fill="#3b444b"/>
<rect x="22" y="324" width="676" height="97" fill="#000" opacity=".34"/><path d="M22 324H698V350H22Z" fill="url(#dk)"/>${bayang(130,420,120,8,.5)}${kotakJalan(32,328,192,[L("Tersimpan","Saved")+(simpan?` (${simpan})`:""),L("Sumber","Sources")],45)}<path d="M224 330 236 336V416L224 421Z" fill="#59636b"/>
${bayang(604,420,90,7,.5)}${pedal(530,374)}${tuts(258,318,250)}
${TT?'<defs><linearGradient id="sr" x1=".7" x2=".2" y1="0" y2="1"><stop stop-color="#fff3c4" stop-opacity=".8"/><stop offset="1" stop-color="#fff3c4" stop-opacity=".05"/></linearGradient></defs><filter id="lb"><feGaussianBlur stdDeviation="3.5"/></filter><path d="M506 50 268 156V288H528L526 62Z" fill="url(#sr)" filter="url(#lb)"/>':""}</svg>
${terbuka(x)}
${TT?`<svg class="obj gelap" style="left:0;top:0" width="1440" height="920"><defs><filter id="bl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="26"/></filter><mask id="mk"><rect width="1440" height="920" fill="#fff"/><g filter="url(#bl)"><ellipse cx="756" cy="596" rx="190" ry="100" fill="#000"/><rect x="384" y="552" width="150" height="82" fill="#000"/><rect x="956" y="390" width="36" height="48" fill="#000"/><rect x="860" y="384" width="50" height="60" fill="#000"/></g></mask></defs><path d="M362 360H1078V798H362Z" fill="#081016" opacity=".52" mask="url(#mk)"/><path d="M${-GESER} 798H${1440+GESER}V${920+LEGA}H${-GESER}Z" fill="#081016" opacity=".5"/></svg>`:""}
<svg class="obj" style="left:360px;top:364px;z-index:6;filter:drop-shadow(0 7px 5px #0006)" width="720" height="421" viewBox="0 0 720 421">${mikrofon()}</svg>
<div class="byg" style="left:640px;top:866px;width:210px;height:30px"></div>${bangkuPiano(200,"left:645px;top:748px")}${tidurK(744,760,.92)}
<button class="tkn" type="button" data-saklar style="left:950px;top:386px;width:48px;height:58px" aria-label="${L("Lampu","Lamp")}" aria-pressed="${!TT}" title="${TT?L("Nyalakan lampu","Turn the lamp on"):L("Matikan lampu","Turn the lamp off")}"><svg width="36" height="50" style="position:absolute;left:6px;top:4px">${lampu(0,0)}</svg></button>
<a class="tkn" href="#tersimpan" style="left:393px;top:694px;width:190px;height:44px" aria-label="${L("Tersimpan: gagasan dan catatan","Saved ideas and notes")}"></a><a class="tkn" href="#sumber" style="left:393px;top:740px;width:190px;height:44px" aria-label="${L("Sumber","Sources")}"></a>`}
/* Two shelves above the desk by default, one on a very wide and low window, more on a narrow one until the lettering is readable */
function ukur(){const w=akar.clientWidth,h=innerHeight-66,coba=r=>{const H=854+(r-2)*JARAK,sk=Math.min(w/1440,h/H),g=(w/sk-1440)/2,P=r*706+(r+3)*2*(312+g);return{r,sk,g,P,lega:h/sk-H,huruf:sk*Math.min(FMAX,P*.0024)}};
  let c=coba(2);if(c.P>9500)c=coba(1);else for(let r=3;r<6&&c.huruf<10;r++){const n=coba(r);if(n.huruf>c.huruf)c=n}
  RAKATAS=c.r;TURUN=(c.r-2)*JARAK;SK=c.sk;GESER=Math.max(0,c.g);LEGA=Math.max(0,c.lega)}
/* paksa: "buku" when the language changed, "" when only the window did */
function ruangan(paksa){ukur();const W=1440+2*GESER,H=854+TURUN+LEGA,k=[RAKATAS,GESER.toFixed(1),LEGA.toFixed(),RUANG,st.lang,hurufSiap].join();$("skala").style.cssText=`width:${W*SK}px;height:${H*SK}px`;$("ruang").style.cssText=`width:${W}px;height:${H}px;transform:scale(${SK});--g:${GESER}px;--l:${LEGA}px`;$("lantai").style.top=796+TURUN+"px";$("plint").style.top=786+TURUN+"px";
  $("ruang").dataset.ruang=RUANG;papan();if(paksa||k!==kunciBuku){kunciBuku=k;$("buku").setAttribute("aria-label",RUANG==="ie"?L("Rak Information Engineering. Geser ke kanan atau tekan panah kiri untuk ke fiksi","Information Engineering shelf. Swipe right or press the left arrow for fiction"):RUANG==="fiksi"?L("Rak fiksi. Panah kiri untuk ke nonfiksi, panah kanan untuk ke Information Engineering","Fiction shelf. Press the left arrow for non-fiction, the right arrow for Information Engineering"):L("Rak nonfiksi. Geser ke kiri atau tekan panah kanan untuk ke fiksi","Non-fiction shelf. Swipe left or press the right arrow for fiction"));rakBuku();meja();oyenDiam();clearTimeout(nanti);nanti=setTimeout(()=>(window.requestIdleCallback||setTimeout)(letakSebelah),400)}}
/* The sign on the top beam, in the middle of the room: a screwed metal plate in the study, lit letter tiles in the music room. Pressing it walks next door.
   During a swipe it names whichever room fills more of the window. */
/* What the sign of the classroom says: the course and the two universities */
const TANDA="Information Eng. [UGMxKeio]";
const namaRuang=k=>k==="ie"?"Information Engineering":k==="fiksi"?L("Fiksi","Fiction"):L("Nonfiksi","Non-fiction");
function papan(k=RUANG){const e=$("papan"),f=k==="fiksi",n=namaRuang(k),t=k==="ie"?TANDA:n,lalu=namaRuang(KAMAR[(KAMAR.indexOf(k)+1)%3]);e.disabled=kini.v!=="rak";if(e.dataset.k===k&&e.textContent===t)return;e.dataset.k=k;e.innerHTML=f?[...t].map(c=>`<i>${c}</i>`).join(""):t.replace(/\[.*\]/,"<b>$&</b>");
  e.title=L(`Ke ruang ${lalu}`,`Go to the ${lalu} room`);e.setAttribute("aria-label",L(`Ruang ${n}. Tekan untuk ke ruang ${lalu}`,`${n} room. Press to go to ${lalu}`))}
let hurufSiap=0;
