/* The phone on the reading desk: one playlist of piano pieces, one of lofi, both played live by the browser.
   musik/lagu.json holds the notes (made by src/lagu.py) and musik/piano the samples of one grand piano. Both load the
   first time you press play. Every other sound is made here. */
const PUTARAN=/*PUTARAN*/,DAFTARNYA=[["klasik",L("Klasik","Classical")],["lofi","Lofi"]],WARNAHP=["#ffa394","#8ee8ee","#d3c1ff","#ffe84d","#a6f07c","#ffb3d6","#ffbe6b","#86eec0","#a9ccff","#d3c1ff"];
const hp={tab:store.get("putaran","klasik"),id:store.get("lagu",PUTARAN[0].id),jalan:false,muat:false,main:null,ctx:null};
const laguIni=()=>PUTARAN.find(l=>l.id===hp.id)||PUTARAN[0],menit=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;

/* ---- Sounds. Each one is a buffer; a note is that buffer played at another speed. */
const HZ=32000,HIDUPAN={};let NADAPIANO=null,NOTASI=null;
const nadaHz=n=>440*2**((n-69)/12);
function kaset(c,detik,f,kanal=1){const b=c.createBuffer(kanal,Math.round(detik*HZ),HZ);for(let k=0;k<kanal;k++){const d=b.getChannelData(k);f(d,k)}return b}
/* A loop of noise whose end runs into its beginning */
const ulangan=(c,detik,f)=>kaset(c,detik,(d,k)=>{const n=d.length,x=HZ/2,p=f(n+x,k);for(let i=0;i<n;i++)d[i]=i<x?p[i]*Math.sqrt(i/x)+p[n+i]*Math.sqrt(1-i/x):p[i]},2);
const BUNYI={
  1:(c,n)=>{const w=2*Math.PI*nadaHz(n)/HZ,g=Math.min(14,HZ*.42/nadaHz(n)|0);return kaset(c,3,d=>{for(let i=0;i<d.length;i++){const t=i/HZ;d[i]=Math.min(1,t/.004)*Math.exp(-t*1.5)*(Math.sin(w*i+(1.15*Math.exp(-t*3.4)+.22)*Math.sin(w*i))+.1*Math.exp(-t*16)*Math.sin(w*g*i))*Math.min(1,(3-t)/.3)}})},
  2:(c,n)=>{const w=2*Math.PI*nadaHz(n)/HZ;return kaset(c,2.4,d=>{for(let i=0;i<d.length;i++){const t=i/HZ;d[i]=Math.min(1,t/.008)*Math.exp(-t*.9)*Math.tanh(1.3*(Math.sin(w*i)+.34*Math.exp(-t*3)*Math.sin(2*w*i)+.1*Math.exp(-t*6)*Math.sin(3*w*i)))*Math.min(1,(2.4-t)/.2)}})},
  3:c=>kaset(c,.42,d=>{let s=0;for(let i=0;i<d.length;i++){const t=i/HZ;s+=2*Math.PI*(47+78*Math.exp(-t*34))/HZ;d[i]=Math.tanh(1.5*Math.sin(s))*Math.exp(-t*10)*Math.min(1,(.42-t)/.06)+(t<.004?(1-t/.004)*.22:0)}}),
  4:c=>kaset(c,.3,d=>{let a=0,b=0;for(let i=0;i<d.length;i++){const t=i/HZ,r=Math.random()*2-1;a+=.42*(r-a);b+=.06*(a-b);d[i]=(a-b)*1.5*Math.exp(-t*19)+.5*Math.sin(2*Math.PI*(178+40*Math.exp(-t*60))*t)*Math.exp(-t*26)}}),
  5:c=>kaset(c,.12,d=>{let a=0,b=0;for(let i=0;i<d.length;i++){const r=Math.random()*2-1,x=r-a;a=r;const y=x-b;b=x;d[i]=y*.3*Math.exp(-i/HZ*52)}}),
  7:(c,n)=>{const w=2*Math.PI*nadaHz(n)/HZ;return kaset(c,3.4,d=>{for(let i=0;i<d.length;i++){const t=i/HZ;d[i]=Math.min(1,t/.002)*Math.exp(-t*1.25)*(1-.16*(1-Math.cos(2*Math.PI*4.6*t)))*(Math.sin(w*i)+(4*nadaHz(n)<HZ*.45?.24*Math.exp(-t*6)*Math.sin(4*w*i):0))*Math.min(1,(3.4-t)/.4)}})},
  piringan:c=>ulangan(c,9,(n,k)=>{const d=new Float32Array(n);let a=0;for(let i=0;i<n;i++){const r=Math.random()*2-1;a+=.18*(r-a);d[i]=a*.05}for(let j=0;j<n/HZ*9;j++){const p=Math.random()*(n-90)|0,v=.06+.5*Math.random()**5,l=8+Math.random()*26;for(let i=0;i<80;i++)d[p+i]+=v*Math.exp(-i/l*3)*Math.sin(i*(.5+.5*Math.random()))*(k===j%2?1:.35)}return d}),
  hujan:c=>ulangan(c,11,(n,k)=>{const d=new Float32Array(n);let a=0,b=0;for(let i=0;i<n;i++){const r=Math.random()*2-1;a+=.3*(r-a);b+=.02*(a-b);d[i]=(a-b)*.2}for(let j=0;j<n/HZ*46;j++){const p=Math.random()*(n-500)|0,v=.02+.16*Math.random()**4,w=2*Math.PI*(900+2600*Math.random())/HZ;if(j%2===k||v>.1)for(let i=0;i<400;i++)d[p+i]+=v*Math.exp(-i/70)*Math.sin(w*i*(1+i/2600))}return d})};
/* Nearest buffer for a note: [buffer, speed, where the sound starts] */
function sumberBunyi(c,ins,n){if(ins===0){const m=Math.min(96,Math.max(24,Math.round(n/3)*3)),s=NADAPIANO[m];return[s.b,2**((n-m)/12),s.o]}
  const m=ins>2&&ins<7?0:Math.round(n/3)*3;return[HIDUPAN[ins+"/"+m]??=BUNYI[ins](c,m),m?2**((n-m)/12):1,0]}
const KERASNYA={0:1.5,1:.34,2:.27,3:.56,4:.36,5:.32,7:.24};

/* ---- The room the music sounds in */
function gema(c,detik,redup){const b=c.createBuffer(2,detik*c.sampleRate|0,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let a=0;for(let i=0;i<d.length;i++){const t=i/c.sampleRate;a+=(redup+(1-redup)*.2*Math.exp(-t*3))*(Math.random()*2-1-a);d[i]=t<.012?0:a*Math.exp(-t*6.2/detik)}}const v=c.createConvolver();v.buffer=b;return v}
/* Returns something that can schedule the song up to a moment, and stop it */
function mainkanLagu(c,lagu,mulai,dari=0){const lofi=lagu.k==="lofi",E=lagu.e,N=[],akhir=c.createGain(),K=(t,o={})=>Object.assign(c["create"+t](),o),saring=(type,f,q=.5,g=0)=>{const x=K("BiquadFilter");x.type=type;x.frequency.value=f;x.Q.value=q;x.gain.value=g;return x},keras=(x,v)=>{x.gain.value=v;return x};
  const tekan=K("DynamicsCompressor");tekan.threshold.value=-16;tekan.ratio.value=lofi?3:2;tekan.attack.value=.012;tekan.release.value=.25;tekan.knee.value=14;tekan.connect(akhir);akhir.connect(c.destination);akhir.gain.value=(lofi?.8:1)*(lagu.g||1);
  const jalurnya={},goyang=[];
  if(lofi){const musik=keras(K("Gain"),1),piano=keras(K("Gain"),1.45),pita=c.createDelay(.05),redam=saring("lowpass",3100,.4),tunduk=keras(K("Gain"),1),bas=saring("lowpass",700),pukul=saring("lowpass",6200,.4),basah=keras(K("Gain"),.16),g=gema(c,1.6,.22);pita.delayTime.value=.012;
    for(const [f,a] of [[.47,.0011],[5.7,.00006]]){const o=K("Oscillator"),q=keras(K("Gain"),a);o.frequency.value=f;o.connect(q);q.connect(pita.delayTime);o.start();goyang.push(o)}
    piano.connect(musik);musik.connect(redam);redam.connect(pita);pita.connect(tunduk);tunduk.connect(tekan);tunduk.connect(g);g.connect(basah);basah.connect(tekan);bas.connect(tekan);pukul.connect(tekan);
    const latar=K("BufferSource"),n=lagu.id==="rain"?"hujan":"piringan";latar.buffer=HIDUPAN[n]??=BUNYI[n](c);latar.loop=true;const lg=keras(K("Gain"),0);latar.connect(lg);lg.connect(tekan);lg.gain.setValueAtTime(0,Math.max(0,mulai+dari));lg.gain.linearRampToValueAtTime(n==="hujan"?.34:.2,mulai+dari+2);latar.start(Math.max(0,mulai+dari));goyang.push(latar);
    Object.assign(jalurnya,{0:piano,1:musik,7:musik,2:bas,3:pukul,4:pukul,5:pukul,tunduk})}
  else{const musik=keras(K("Gain"),1),teduh=saring("highshelf",5200,.5,-1.5),basah=keras(K("Gain"),.3),g=gema(c,2.8,.3);musik.connect(teduh);teduh.connect(tekan);teduh.connect(g);g.connect(basah);basah.connect(tekan);jalurnya[0]=musik}
  let i=0,jam=0;const senar={};
  /* Skip what came before the starting point, but keep the clock right */
  const lompat=()=>{while(i<E.length&&(jam+E[i])/1000<dari-.001){jam+=E[i];i+=4}};if(dari>0)lompat();
  return{mulai,akhir,
    sampai(T){while(i<E.length&&mulai+(jam+E[i])/1000<T){jam+=E[i];const t=Math.max(mulai+dari,mulai+jam/1000),ins=E[i+1]>>7,n=E[i+1]&127,d=E[i+2]/1000,v=E[i+3]/100;i+=4;
      const [b,laju,o]=sumberBunyi(c,ins,n),s=K("BufferSource"),g=K("Gain"),A=KERASNYA[ins]*v**1.5;s.buffer=b;s.playbackRate.value=laju;g.gain.setValueAtTime(A,t);
      const lepas=ins===0?(n>88?.5:.16):ins===7?.35:.09;if(ins<3||ins===7){g.gain.setTargetAtTime(0,t+d,lepas)}
      if(ins===0){const f=saring("lowpass",Math.min(HZ*.45,1300+nadaHz(n)*2.6+v*v*8000),.3);s.connect(f);f.connect(g);senar[n]?.gain.setTargetAtTime(0,t,.03);senar[n]=g}else s.connect(g);
      if(ins===3){const u=jalurnya.tunduk.gain;u.setTargetAtTime(1-.3*v,t,.008);u.setTargetAtTime(1,t+.08,.12)}
      g.connect(jalurnya[ins]);s.start(t,o);if(ins<3||ins===7)s.stop(t+d+lepas*7)}return i<E.length},
    henti(){const t=c.currentTime;akhir.gain.cancelScheduledValues(t);akhir.gain.setTargetAtTime(0,t,.04);setTimeout(()=>{akhir.disconnect();for(const x of goyang)try{x.stop()}catch{}},400)}}}

/* ---- The player */
async function siapBunyi(){if(!NOTASI){const r=await fetch("musik/lagu.json");if(!r.ok)throw 0;NOTASI=Object.fromEntries((await r.json()).map(l=>[l.id,l]))}
  if(!NADAPIANO){let c;try{c=new OfflineAudioContext(2,1,HZ)}catch{c=hp.ctx}const M=Array.from({length:25},(_,i)=>24+i*3),P={};
    await Promise.all(M.map(async m=>{const r=await fetch(`musik/piano/${m}.mp3`);if(!r.ok)throw 0;const b=await c.decodeAudioData(await r.arrayBuffer()),d=b.getChannelData(0);let k=0,i=0;for(const x of d.subarray(0,b.sampleRate/2))k=Math.max(k,Math.abs(x));while(i<d.length&&Math.abs(d[i])<k*.02)i++;P[m]={b,o:Math.max(0,i/b.sampleRate-.002)}}));NADAPIANO=P}}
let detakHp=0,giliran=0;
const waktuHp=()=>hp.main?cl(hp.ctx.currentTime-hp.main.mulai,0,laguIni().d):hp.dari||0;
function detikHp(){if(!hp.jalan||!hp.main)return;hp.main.sampai(hp.ctx.currentTime+2.5);if(hp.ctx.currentTime-hp.main.mulai>=laguIni().d)return lompatLagu(1);jamHp()}
async function putarLagu(id,dari=0){const g=++giliran,A=window.AudioContext||window.webkitAudioContext;if(!A)return toast(L("Peramban ini tidak bisa memutar musik.","This browser can’t play music."));
  /* The sound has to be unlocked inside the click itself */
  hp.ctx??=new A({latencyHint:"playback"});hp.ctx.resume();hp.main?.henti();hp.main=null;hp.id=id;hp.dari=dari;hp.tab=laguIni().k;hp.jalan=true;hp.muat=!NADAPIANO||!NOTASI;store.set("lagu",id);store.set("putaran",hp.tab);layarHp();
  try{await siapBunyi()}catch{if(g===giliran){hp.jalan=hp.muat=false;layarHp();toast(L("Lagunya gagal dimuat. Cek koneksimu, lalu coba lagi.","The song didn’t load. Check your connection, then try again."))}return}
  if(g!==giliran)return;hp.muat=false;hp.main=mainkanLagu(hp.ctx,NOTASI[id],hp.ctx.currentTime+.12-dari,dari);if(!hp.jalan)hp.ctx.suspend();clearInterval(detakHp);detakHp=setInterval(detikHp,400);detikHp();layarHp()}
function jedaLagu(){if(!hp.main&&!hp.muat)return putarLagu(hp.id,hp.dari||0);hp.jalan=!hp.jalan;if(hp.jalan)hp.ctx.resume();else if(!hp.muat)hp.ctx.suspend();layarHp()}
function lompatLagu(k){const d=PUTARAN.filter(l=>l.k===laguIni().k),i=d.findIndex(l=>l.id===hp.id);putarLagu(d[(i+k+d.length)%d.length].id)}

/* ---- What you see */
const IKONHP={main:'<path d="M5 2.500v15l12-7.500Z"/>',jeda:'<path d="M4 2.500h4.500v15H4ZM11.500 2.500H16v15h-4.500Z"/>',mundur:'<path d="M17 3v14L7 10ZM3.500 3H6v14H3.500Z"/>',maju:'<path d="M3 3v14l10-7ZM14 3h2.500v14H14Z"/>'},ikonHp=(k,w)=>`<svg width="${w}" height="${w}" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">${IKONHP[k]}</svg>`;
const sampulHp=l=>`<i class="smp" style="--w:${WARNAHP[PUTARAN.indexOf(l)]}"><u></u><u></u><u></u></i>`;
const handphone=()=>`<div class="hp" id="hp" role="group" aria-label="${L("Pemutar musik","Music player")}"></div>`;
const pukulHp=()=>{const n=new Date();return`${n.getHours()}:${String(n.getMinutes()).padStart(2,"0")}`};setInterval(()=>{const e=$("hppukul");if(e)e.textContent=pukulHp()},15000);
function isiHp(){const l=laguIni();return`<p class="hpatas"><span id="hppukul">${pukulHp()}</span><b></b></p>
<div class="hptab" role="group" aria-label="${L("Daftar putar","Playlist")}">${DAFTARNYA.map(([k,t])=>`<button type="button" data-hp="tab" data-k="${k}" aria-pressed="${hp.tab===k}">${t}</button>`).join("")}</div>
<ul class="hplis">${PUTARAN.filter(x=>x.k===hp.tab).map(x=>`<li><button type="button" data-hp="lagu" data-k="${x.id}"${x.id===hp.id?' aria-current="true"':""}>${sampulHp(x)}<span><b>${x.b}</b>${x.a}</span></button></li>`).join("")}</ul>
<div class="hpkini"><p><b>${l.b}</b></p><input type="range" id="hpgeser" min="0" max="${l.d}" step="1" value="0" aria-label="${L("Posisi lagu","Position in the song")}"><p class="hpwkt"><span id="hpwkt">0:00</span><span>${menit(l.d)}</span></p>
<div class="hpk"><button type="button" data-hp="mundur" aria-label="${L("Lagu sebelumnya","Previous song")}">${ikonHp("mundur",19)}</button><button type="button" class="hpm" data-hp="main" aria-label="${hp.jalan?L("Jeda","Pause"):L("Putar","Play")}">${ikonHp(hp.jalan?"jeda":"main",21)}</button><button type="button" data-hp="maju" aria-label="${L("Lagu berikutnya","Next song")}">${ikonHp("maju",19)}</button></div></div>`}
/* Redraw the phone and the small button in the header, and give the focus back */
function layarHp(){const e=$("hp"),m=$("musikbtn"),l=laguIni();if(e){const a=document.activeElement,f=e.contains(a)?a.id?"#"+a.id:`[data-hp="${a.dataset.hp}"]${a.dataset.k?`[data-k="${a.dataset.k}"]`:""}`:"",y=e.querySelector(".hplis")?.scrollTop||0,t=e.dataset.tab;
    e.innerHTML=isiHp();e.classList.toggle("bunyi",hp.jalan&&!hp.muat);e.classList.toggle("muat",hp.muat);e.dataset.tab=hp.tab;const s=e.querySelector(".hplis"),c=s.querySelector("[aria-current]");s.scrollTop=t===hp.tab?y:0;if(c&&(c.offsetTop<s.scrollTop||c.offsetTop+c.offsetHeight>s.scrollTop+s.clientHeight))s.scrollTop=c.offsetTop-s.clientHeight/2+c.offsetHeight/2;if(f)e.querySelector(f)?.focus({preventScroll:true})}
  const on=!!hp.main||hp.muat;document.body.classList.toggle("bermusik",on);m.hidden=!on;m.classList.toggle("bunyi",hp.jalan);m.innerHTML=hp.jalan?"<u></u><u></u><u></u>":ikonHp("main",20);m.title=(hp.jalan?L("Jeda","Pause"):L("Putar","Play"))+" "+l.b;m.setAttribute("aria-label",m.title);jamHp()}
function jamHp(){const g=$("hpgeser");if(!g)return;const t=waktuHp();if(!g.dataset.seret){g.value=t;g.style.setProperty("--p",(t/g.max*100).toFixed(1)+"%");g.setAttribute("aria-valuetext",menit(t))}$("hpwkt").textContent=menit(g.dataset.seret?+g.value:t)}
function tekanHp(b){const k=b.dataset.k;switch(b.dataset.hp){case"tab":hp.tab=k;store.set("putaran",k);return layarHp();case"lagu":return k===hp.id&&(hp.main||hp.muat)?jedaLagu():putarLagu(k);case"main":return jedaLagu();case"mundur":return waktuHp()>4?putarLagu(hp.id):lompatLagu(-1);case"maju":return lompatLagu(1)}}
$("isi").addEventListener("input",e=>{const g=e.target;if(g.id!=="hpgeser")return;g.dataset.seret=1;g.style.setProperty("--p",(g.value/g.max*100).toFixed(1)+"%");jamHp()});
$("isi").addEventListener("change",e=>{const g=e.target;if(g.id!=="hpgeser")return;delete g.dataset.seret;const t=Math.min(+g.value,g.max-3);if(hp.main&&hp.jalan)return putarLagu(hp.id,t);hp.main?.henti();hp.main=null;hp.dari=t;jamHp()});
$("musikbtn").addEventListener("click",jedaLagu);
