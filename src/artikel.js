/* A textbook opens as one long page instead of a spread per idea: chapters on the left, the text in the middle, key terms in the margin,
   and a ruler under the header that fills with highlighter as you read. The texts are in src/text/artikel/, one file per book. */
const BACA={},ambilBaca=async d=>{if(!d.art||BACA[d.id])return true;const m=await ambilBerkas(`data/baca-${d.id}.json`);if(m)BACA[d.id]=m;return!!m};
const kartuKul=d=>`<li><a href="#${d.id}">${sampulKecil(d)}<b>${d.b}</b><small>${d.a.split(", ").length>2?surname(d.a)+" et al.":d.a}</small></a></li>`;
const catatBab=(d,n)=>{const c=catatan[d.id+"/"+n];return`${c?`<p class="nt"><b>${L("Catatanmu","Your note")}</b>${esc(c.t)}</p>`:""}<button class="t" type="button" data-catat="${n}">${c?L("Ubah catatan","Edit the note"):L("Tulis catatan","Write a note")}</button>`};
function artikel(d){const A=BACA[d.id],c=MK[d.m[0]],lain=d.m.flatMap(m=>MK[m].b.map(i=>KUL[i])).filter((x,i,a)=>x!==d&&a.indexOf(x)===i).slice(0,6),on=saved.has(d.id);
  return`<div class="rul" id="rul" aria-hidden="true"><i></i></div><article class="art" data-t="${d.t}"><header class="kep"><a class="sam" href="#${d.id}" aria-label="${esc(d.b)}">${sampulKecil(d,"L")}</a><div><h2 tabindex="-1">${d.b}</h2><p class="ol">${oleh(d)}<br>${[d.e.replace("ed.","edition"),d.y,d.p].filter(Boolean).join(", ")}</p>${A?`<p class="dek">${A.d}</p>`:`<p class="dek">${L("Ringkasan belum tersedia.","Summary not available yet.")}</p>`}<div class="ak">${A?`<span>${A.m} min read</span><button class="t" type="button" data-simpan aria-pressed="${on}">${on?L("Tersimpan","Saved"):L("Simpan","Save")}</button>`:""}<button class="t" type="button" data-salin="ref">${L("Salin daftar pustaka","Copy the reference")}</button><a class="t" href="#" data-rak>${L("Kembali ke rak","Back to the shelf")}</a></div></div></header>
${A?`<nav class="isi2" aria-label="${L("Isi rangkuman","In this summary")}"><h3>${L("Isi rangkuman","In this summary")}</h3><ul>${A.s.map((s,i)=>`<li><a href="#${d.id}-${i+1}" data-bab="${i+1}"><em>${s.n||""}</em><span>${s.j}</span></a></li>`).join("")}</ul></nav>
<div class="bd">${A.s.map((s,i)=>`<section id="bab${i+1}"><h3 tabindex="-1">${s.n?`<i>${s.n}</i>`:""}<span>${s.j}</span></h3><div class="bdi">${s.m?`<aside class="sm">${s.m.map(([t,a])=>`<b>${t}</b><p>${a}</p>`).join("")}</aside>`:""}${s.h}</div><div class="cb">${catatBab(d,i+1)}</div></section>`).join("")}</div>`:""}
<footer class="kel"><h3>${L("Lainnya untuk","More")} ${c.n}</h3><ul>${lain.map(kartuKul).join("")}</ul><p class="sb">${A?.r||""}${A?.q?`<br>${A.q}`:""}</p></footer></article>`}
/* Ruler, chapter list and position */
let BAB=[];
function ukurBab(){if(kini.v!=="artikel"||!BACA[kini.d.id])return;const H=Math.max(1,akar.scrollHeight-innerHeight),s=BACA[kini.d.id].s;BAB=s.map((_,i)=>$("bab"+(i+1)).getBoundingClientRect().top+scrollY-118);
  const r=$("rul");for(const e of r.querySelectorAll("span"))e.remove();let p=-9;s.forEach((b,i)=>{const x=100*Math.min(1,BAB[i]/H);if(i&&x<99&&x-p>1.6){p=x;r.insertAdjacentHTML("beforeend",`<span style="left:${x}%">${b.n||""}</span>`)}});ikutBaca()}
function ikutBaca(){if(kini.v!=="artikel"||!$("rul"))return;const H=Math.max(1,akar.scrollHeight-innerHeight);$("rul").firstChild.style.width=Math.min(100,100*scrollY/H)+"%";let k=0;BAB.forEach((y,i)=>{if(scrollY>=y-40)k=i});if(scrollY>=H-4)k=BAB.length-1;
  for(const a of $("isi").querySelectorAll(".isi2 a"))a.classList.toggle("on",+a.dataset.bab===k+1)}
function keBab(n,diam){const e=$("bab"+n);if(!e)return;scrollTo({top:n>1?e.getBoundingClientRect().top+scrollY-118:0,behavior:diam||calm?"auto":"smooth"});if(!diam){history.replaceState(history.state,"","#"+kini.d.id+"-"+n);here=kini.d.id+"-"+n;e.querySelector("h3").focus({preventScroll:true})}}
addEventListener("scroll",()=>{if(kini.v==="artikel")requestAnimationFrame(ikutBaca)},{passive:true});
/* Clicks on the long page. Returns true when it was one of its own. */
function klikArtikel(b,e){const d=kini.d,D=b.dataset;if(D.bab){e.preventDefault();keBab(+D.bab);return true}
  if(D.simpan!==undefined){const on=!saved.has(d.id);on?saved.add(d.id):saved.delete(d.id);store.set("saved",[...saved]);basi=true;b.setAttribute("aria-pressed",on);b.textContent=on?L("Tersimpan","Saved"):L("Simpan","Save");toast(on?L("Disimpan di laci","Saved in the drawer"):L("Dihapus dari simpanan","Removed from saved"));return true}
  if(D.salin==="ref"){ambilBerkas("data/ref.json").then(m=>m&&copy(plain(m[d.id])));return true}
  if(D.salin==="sit"){copy(plain(b.closest(".cit").querySelector("p").innerHTML)+"\n\n"+plain(BACA[d.id].r));return true}
  if(D.catat){const n=+D.catat,s=BACA[d.id].s[n-1];nota({id:d.id+"/"+n,h:s.j});return true}return false}
const segarCatat=()=>{if(kini.v==="artikel"&&BACA[kini.d.id])BACA[kini.d.id].s.forEach((_,i)=>{const e=$("bab"+(i+1))?.querySelector(".cb");if(e)e.innerHTML=catatBab(kini.d,i+1)})};
/* Saved summaries and notes on textbooks, for the Saved drawer */
const catatanKul=()=>KUL.flatMap(d=>Object.keys(catatan).filter(k=>k.startsWith(d.id+"/")).sort((a,b)=>a.split("/")[1]-b.split("/")[1]).map(k=>{const n=+k.split("/")[1];return`<article class="ckul" data-t="${d.t}"><p><a href="#${d.id}-${n}">${d.b}</a>${BACA[d.id]?.s[n-1]?`, ${BACA[d.id].s[n-1].j}`:""}</p><p class="nt">${esc(catatan[k].t)}</p></article>`})).join("");
