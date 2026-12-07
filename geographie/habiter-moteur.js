/* Bloc regle-75 (copie de geographie/suisse-qcm-1.html) */
/* Règle des 75 % (Nicolas, 03.12.2026) : tant que Louis n'a pas 75 % de bonnes réponses,
   l'exercice revient. Ce bloc affiche le pourcentage à la fin, propose de recommencer
   (questions ratées d'abord) et garde la liste des essais dans le navigateur.
   Utilisation dans la page : R75.fin({cle, nom, bons, total, recommencer}). */
(function(){
  var SEUIL=75;
  var css=document.createElement("style");
  css.textContent=
  ".r75-fond{position:fixed;inset:0;background:rgba(20,30,50,.55);display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px;font-family:system-ui,-apple-system,'Segoe UI',sans-serif}"+
  ".r75-boite{background:#fff;color:#1d2433;border-radius:20px;max-width:440px;width:100%;padding:24px 22px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.3)}"+
  ".r75-nom{font-size:15px;color:#5b6475;margin:0 0 6px}"+
  ".r75-pct{font-size:56px;font-weight:800;line-height:1;margin:4px 0}"+
  ".r75-pct.ok{color:#1f9d55}.r75-pct.ko{color:#d9480f}"+
  ".r75-detail{font-size:15px;color:#5b6475;margin:0 0 14px}"+
  ".r75-barre{position:relative;height:16px;background:#eef1f6;border-radius:99px;margin:0 0 6px;overflow:visible}"+
  ".r75-rempli{height:100%;border-radius:99px;transition:width .8s}"+
  ".r75-ligne{position:absolute;left:75%;top:-6px;bottom:-6px;width:3px;background:#1d2433;border-radius:2px}"+
  ".r75-legende{font-size:12px;color:#5b6475;text-align:right;margin:0 0 14px;padding-right:calc(25% - 18px)}"+
  ".r75-msg{font-size:18px;font-weight:700;margin:0 0 8px}"+
  ".r75-essais{font-size:14px;color:#5b6475;margin:0 0 16px}"+
  ".r75-btn{display:block;width:100%;border:0;border-radius:14px;padding:14px;font-size:18px;font-weight:700;cursor:pointer;margin:8px 0 0;font-family:inherit}"+
  ".r75-btn.go{background:#2563eb;color:#fff}.r75-btn.go.ok{background:#1f9d55}"+
  ".r75-btn.pause{background:none;color:#5b6475;font-size:14px;font-weight:500;padding:8px}"+
  ".r75-badge{position:fixed;top:10px;right:10px;max-width:46vw;z-index:9998;border:0;border-radius:99px;padding:7px 12px;font:600 13px system-ui,-apple-system,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.15);cursor:pointer}"+
  ".r75-badge.ok{background:#d3f9d8;color:#1b6e3a}.r75-badge.ko{background:#ffe8cc;color:#9a3d06}"+
  "@media (prefers-color-scheme:dark){.r75-boite{background:#1f2533;color:#eef1f6}.r75-barre{background:#2d3547}.r75-ligne{background:#eef1f6}.r75-nom,.r75-detail,.r75-legende,.r75-essais,.r75-btn.pause{color:#aab3c5}}";
  document.head.appendChild(css);

  var page="r75:"+location.pathname.split("/").slice(-2).join("/");
  function lire(){try{return JSON.parse(localStorage.getItem(page))||{}}catch(e){return {}}}
  function ecrire(d){try{localStorage.setItem(page,JSON.stringify(d))}catch(e){}}
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}

  var badge=null;
  function majBadge(){
    var d=lire(),cles=Object.keys(d);
    if(!cles.length){if(badge)badge.remove();badge=null;return}
    var ok=cles.filter(function(c){return d[c].reussi}).length,ko=cles.length-ok;
    if(!badge){badge=el("button","r75-badge");badge.type="button";badge.onclick=details;document.body.appendChild(badge)}
    badge.className="r75-badge "+(ko?"ko":"ok");
    if(cles.length===1){var x=d[cles[0]];badge.textContent=x.reussi?"🎯 Réussi ✅ "+x.meilleur+" %":"🎯 À refaire 🔁 "+x.meilleur+" %"}
    else badge.textContent=ko?"🎯 "+ko+" à refaire 🔁 · "+ok+" ✅":"🎯 Tout réussi ✅";
    badge.title="Objectif 75 % : clique pour voir tes essais";
  }
  function details(){
    var d=lire(),f=el("div","r75-fond"),b=el("div","r75-boite");
    b.appendChild(el("p","r75-msg","🎯 Objectif : 75 % ou plus"));
    Object.keys(d).forEach(function(c){var x=d[c];
      b.appendChild(el("p","r75-essais",(x.reussi?"✅ ":"🔁 ")+(x.nom||c)+" : "+x.essais.map(function(e){return e.pct+" %"}).join(" → ")))});
    var bt=el("button","r75-btn go","OK");bt.type="button";bt.onclick=function(){f.remove()};b.appendChild(bt);
    f.appendChild(b);f.onclick=function(e){if(e.target===f)f.remove()};document.body.appendChild(f);bt.focus();
  }

  function fin(o){
    var aNb=o.total!=null&&o.bons!=null,total=Math.max(1,+o.total||0),bons=Math.max(0,Math.min(total,+o.bons||0));
    var pct=o.pct!=null?Math.round(+o.pct):Math.round(bons/total*100),reussi=pct>=SEUIL,cle=o.cle||"page";
    var d=lire(),x=d[cle]||{nom:o.nom||document.title,essais:[],meilleur:0,reussi:false};
    x.nom=o.nom||x.nom;x.essais.push({pct:pct,date:new Date().toISOString().slice(0,10)});
    if(x.essais.length>12)x.essais=x.essais.slice(-12);
    x.meilleur=Math.max(x.meilleur,pct);x.reussi=x.reussi||reussi;d[cle]=x;ecrire(d);majBadge();

    var f=el("div","r75-fond"),b=el("div","r75-boite");
    if(o.nom)b.appendChild(el("p","r75-nom",o.nom));
    b.appendChild(el("p","r75-pct "+(reussi?"ok":"ko"),pct+" %"));
    if(aNb)b.appendChild(el("p","r75-detail",bons+" bonne"+(bons>1?"s":"")+" réponse"+(bons>1?"s":"")+" sur "+total));
    else b.appendChild(el("p","r75-detail","de bonnes réponses"));
    var barre=el("div","r75-barre"),r=el("div","r75-rempli");
    r.style.width="0";r.style.background=reussi?"#1f9d55":"#f08c00";barre.appendChild(r);barre.appendChild(el("div","r75-ligne"));
    b.appendChild(barre);b.appendChild(el("p","r75-legende","objectif 75 %"));
    setTimeout(function(){r.style.width=pct+"%"},50);
    if(reussi){
      b.appendChild(el("p","r75-msg",pct===100?"🏆 Parfait ! Objectif réussi !":"✅ Bravo ! Objectif réussi !"));
      b.appendChild(el("p","r75-essais","Tu peux passer à la suite."));
    }else{
      var faut=Math.ceil(total*SEUIL/100),txt=aNb?"Il te faut "+faut+" bonnes réponses sur "+total+" (encore "+(faut-bons)+" de plus).":"Il te faut 75 % ou plus.";
      b.appendChild(el("p","r75-msg","Pas encore 75 % : on recommence !"));
      b.appendChild(el("p","r75-essais",txt+(o.rateesDabord?" Les questions ratées reviennent en premier.":" Tu vas y arriver !")));
    }
    if(x.essais.length>1)b.appendChild(el("p","r75-essais","Tes essais : "+x.essais.map(function(e){return e.pct+" %"}).join(" → ")));
    var go=el("button","r75-btn go"+(reussi?" ok":""),reussi?"Continuer ➜":"🔁 On recommence");go.type="button";
    go.onclick=function(){f.remove();if(reussi){if(o.apres)o.apres()}else if(o.recommencer)o.recommencer()};
    b.appendChild(go);
    if(!reussi){var p=el("button","r75-btn pause","Faire une pause (l'exercice reviendra)");p.type="button";
      p.onclick=function(){f.remove();if(o.apres)o.apres()};b.appendChild(p)}
    f.appendChild(b);document.body.appendChild(f);go.focus();
    return pct;
  }

  /* Met les questions ratées (indices) en premier dans le tableau, sans changer le reste. */
  function rateesDabord(tab,ratees){
    var vus={},av=[],ap=[];
    (ratees||[]).forEach(function(k){if(k>=0&&k<tab.length&&!vus[k]){vus[k]=1;av.push(tab[k])}});
    tab.forEach(function(q,k){if(!vus[k])ap.push(q)});
    var tout=av.concat(ap);for(var k=0;k<tout.length;k++)tab[k]=tout[k];
    return tab;
  }

  window.R75={fin:fin,rateesDabord:rateesDabord,seuil:SEUIL};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",majBadge);else majBadge();
})();

/* Moteur des révisions Habiter (Caroline, 07.12.2026) */
let i=0,bons=0,essai=1,res=[];
const card=document.getElementById("card");
const mix=a=>{a=[...a];for(let k=a.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a};
function bar(){document.getElementById("compte").textContent="Question "+Math.min(i+1,Q.length)+" / "+Q.length;
 document.getElementById("prog").style.width=(100*i/Q.length)+"%";document.getElementById("etoiles").textContent="⭐ "+bons}
function show(sc=true){bar();essai=1;const q=Q[i];
 card.innerHTML=(q.f?FIG[q.f]:"")+`<span class="num">Question ${i+1} sur ${Q.length}</span><p class="q">${q.p}</p><div class="opts">${mix(q.o.map((t,k)=>({t,k}))).map(o=>`<button class="opt" data-k="${o.k}">${o.t}</button>`).join("")}</div>`;
 card.querySelectorAll(".opt").forEach(b=>b.onclick=()=>rep(+b.dataset.k,b));
 if(sc)card.scrollIntoView({block:"start",behavior:"smooth"})}
function rep(k,btn){const q=Q[i];
 if(k===0){res[i]=essai===1;if(essai===1)bons++;btn.classList.add("ok");fin(essai===1?"⭐ Bravo !":"Juste au 2e essai !");return}
 btn.classList.add("bad");btn.disabled=true;
 if(essai===1&&q.h){essai=2;card.querySelector(".opts").insertAdjacentHTML("afterend",`<p class="hint">💡 Indice : ${q.h} Essaie encore !</p>`);return}
 res[i]=false;card.querySelector(`.opt[data-k="0"]`).classList.add("ok");fin("Pas tout à fait.")}
function fin(msg){const q=Q[i];card.querySelectorAll(".opt").forEach(b=>b.disabled=true);
 const h=card.querySelector(".hint");if(h)h.remove();
 card.insertAdjacentHTML("beforeend",`<p class="expl"><b>${msg}</b> ${q.e}</p><button class="go">${i<Q.length-1?"Question suivante ➜":"Voir mon score"}</button>`);
 bar();const g=card.querySelector(".go");g.focus({preventScroll:true});g.onclick=()=>{i++;i<Q.length?show():bilan()}}
function bilan(){i=Q.length;bar();card.scrollIntoView({block:"start"});
 const rates=Q.filter((q,k)=>res[k]===false);
 card.innerHTML=`<p class="q"><span class="star">⭐</span> ${bons} étoile${bons>1?"s":""} sur ${Q.length}</p>`+
  (rates.length?`<p>À revoir :</p><ol class="recap">${rates.map(q=>`<li>${q.p.replace(/<br>/g," ")}<br><b>→ ${q.o[0]}</b></li>`).join("")}</ol>`:`<p>Tout juste du premier coup, bravo !</p>`)+
  `<button class="go" id="encore">Recommencer</button>`;
 document.getElementById("encore").onclick=recommencer;
 R75.fin({cle:"revision",nom:document.title,bons:bons,total:Q.length,rateesDabord:true,recommencer:recommencer});}
function recommencer(){R75.rateesDabord(Q,res.map((v,k)=>v===false?k:-1));i=0;bons=0;res=[];show()}
show(false);
