/* ==[ÖZELLİK: Enter ile yeni porte satırı / boş porte · istenen yere ölçü çizgisi · yay ve bağı sürükle]== */
/* boş porte: görünmez, tek ölçülük özel sus ({bs:1}); ekranda silme düğmesi çizilir */
function bsDraw(){
  var h="",i,o,p,oy;
  for(i=0;i<notes.length;i++){o=notes[i];if(!o.bs||!LAY.pos[i])continue;
    p=LAY.pos[i];oy=p.r*ROW;
    h+='<g class="bsx" data-i="'+i+'" style="cursor:pointer"><rect x="270" y="'+(Y1+oy+14)+'" width="170" height="30" rx="6" fill="rgba(176,0,32,.08)" stroke="#B00020" stroke-width="1" stroke-dasharray="4 3"/><text x="355" y="'+(Y1+oy+34)+'" text-anchor="middle" font-size="13" fill="#B00020" stroke="none">🗑 Boş porteyi sil</text></g>';
  }
  return h;
}
(function(){
  var $=function(i){return document.getElementById(i);};
  /* --- boş porteyi sil --- */
  ed.addEventListener("click",function(e){var g=e.target.closest&&e.target.closest(".bsx");if(!g)return;e.stopPropagation();e.preventDefault();
    var i=+g.getAttribute("data-i");if(!notes[i]||!notes[i].bs)return;pushHist();notes.splice(i,1);commit();inf.textContent="Boş porte silindi. · "+inf.textContent;},true);

  /* --- Enter: yeni porte satırı; ikinci Enter: boş porte --- */
  function enterKey(){
    var ci=cpos(),p=LAY.pos[ci];if(!p)return;
    if(p.st>0.001&&p.M!==Infinity){inf.textContent="Satır başı için önce ölçüyü tamamlayın (ya da serbest bölümde “Ölçüyü bitir”).";return;}
    if(ci<notes.length){
      var t=notes[ci];
      if(!t.lb){pushHist();t.lb=1;commit();inf.textContent="Satır başı konuldu: bu ölçü yeni satırdan başlar. Boş porte için bir kez daha Enter.";}
      else{pushHist();notes.splice(ci,0,{r:1,d:1,bs:1,be:1,lb:1});commit();inf.textContent="Boş porte eklendi. Silmek için üzerindeki kırmızı düğmeye dokunun.";}
    }else{
      if(!pendLb){pendLb=1;if(typeof updRem==="function")updRem();inf.textContent="Yeni satır hazır: sonraki nota yeni porte satırına yazılır. Boş porte için bir kez daha Enter.";}
      else{if(notes.length+1>NOTE_MAX)return;pushHist();notes.push({r:1,d:1,bs:1,be:1,lb:1});commit();inf.textContent="Boş porte eklendi. Sonraki nota altındaki satıra yazılır.";}
    }
  }
  document.addEventListener("keydown",function(e){
    if(e.key!=="Enter"||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    var t=e.target,tg=t&&t.tagName;if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT"||tg==="BUTTON"||tg==="A"||tg==="SUMMARY"||(t&&t.isContentEditable))return;
    var h=(location.hash||"").replace("#","");if(h&&h!=="yazim")return;
    if(typeof lyOn!=="undefined"&&lyOn)return;
    if(typeof selMode!=="undefined"&&selMode)return;
    var pa=$("printArea");if(pa&&pa.classList.contains("show"))return;
    var dl=document.querySelectorAll("[role=dialog]:not([hidden])"),q;for(q=0;q<dl.length;q++)if(dl[q].getClientRects().length)return;
    e.preventDefault();enterKey();
  });
  var eb=$("enterB");if(eb)eb.addEventListener("click",function(){var mo=$("more");if(mo)mo.open=false;enterKey();});

  /* --- porteye istenen yere ölçü çizgisi koy / kaldır --- */
  var barOn=false,gh=null;
  function barSet(on){
    barOn=on;var b=$("barTool");if(b){b.setAttribute("aria-pressed",on?"true":"false");b.classList.toggle("on",on);}
    if(!on&&gh){gh.remove();gh=null;}
    ed.style.cursor=on?"crosshair":"";
    if(on)inf.textContent="Ölçü çizgisi aracı: porteye gelin, çizginin gireceği yeri seçin ve dokunun. Var olan elle konmuş çizgiye dokunursanız kalkar. Bitirince aynı düğmeye ya da Esc'ye basın.";
  }
  var bt=$("barTool");if(bt)bt.addEventListener("click",function(){var mo=$("more");if(mo)mo.open=false;barSet(!barOn);});
  document.addEventListener("keydown",function(e){if(barOn&&e.key==="Escape")barSet(false);});
  function toSvg(e){var sv=ed.querySelector("svg")||ed,r=sv.getBoundingClientRect(),vb=sv.viewBox&&sv.viewBox.baseVal&&sv.viewBox.baseVal.width?sv.viewBox.baseVal:{width:720,height:r.height};
    var k=r.width/vb.width;return {x:(e.clientX-r.left)/k,y:(e.clientY-r.top)/k};}
  function nearest(e){
    var q=toSvg(e),row=Math.floor((q.y-0)/ROW),best=null,i,a,b,mx,d;
    for(i=0;i<notes.length;i++){
      if(notes[i].bs)continue;a=LAY.pos[i];if(a.r!==row)continue;
      var nb=LAY.pos[i+1];mx=(nb&&nb.r===a.r&&i+1<notes.length)?(a.x+nb.x)/2:a.x+16;
      d=Math.abs(q.x-mx);if(!best||d<best.d)best={i:i,x:mx,d:d,r:a.r};
    }
    return best&&best.d<40?best:null;
  }
  ed.addEventListener("pointermove",function(e){
    if(!barOn)return;var n=nearest(e),sv=ed.querySelector("svg")||ed;
    if(!n){if(gh){gh.remove();gh=null;}return;}
    if(!gh){gh=document.createElementNS("http://www.w3.org/2000/svg","line");gh.setAttribute("id","barGhost");gh.setAttribute("stroke","#2f6fed");gh.setAttribute("stroke-width","2");gh.setAttribute("stroke-dasharray","5 4");gh.style.pointerEvents="none";sv.appendChild(gh);}
    var oy=n.r*ROW;gh.setAttribute("x1",n.x);gh.setAttribute("x2",n.x);gh.setAttribute("y1",Y1+oy-4);gh.setAttribute("y2",Y0+oy+4);
    gh.setAttribute("data-i",n.i);
  },true);
  ed.addEventListener("click",function(e){
    if(!barOn)return;e.stopPropagation();e.preventDefault();
    var n=nearest(e);if(!n)return;
    pushHist();
    if(notes[n.i].be&&LAY.pos[n.i]&&true){delete notes[n.i].be;commit();inf.textContent="Ölçü çizgisi kaldırıldı. · "+inf.textContent;}
    else{notes[n.i].be=1;commit();inf.textContent="Ölçü çizgisi konuldu. · "+inf.textContent;}
    barSet(true);
  },true);

  /* --- yay ve bağı seç / sürükle (çatal ve yazı notuyla aynı mantık) --- */
  var dg=null;
  function unit(){var sv=ed.querySelector("svg");var w=sv?sv.getBoundingClientRect().width:ed.getBoundingClientRect().width;var vb=sv&&sv.viewBox&&sv.viewBox.baseVal&&sv.viewBox.baseVal.width?sv.viewBox.baseVal.width:720;return w/vb||1;}
  var KEY={s:"sdy",t:"tyo"};
  ed.addEventListener("pointerdown",function(e){if(barOn)return;var g=e.target.closest&&e.target.closest(".syg,.tig");if(!g)return;e.preventDefault();e.stopPropagation();
    dg={g:g,t:g.classList.contains("syg")?"s":"t",y:e.clientY,i:+g.getAttribute("data-i"),u:unit(),m:false};try{g.setPointerCapture(e.pointerId);}catch(x){}g.style.cursor="grabbing";},true);
  ed.addEventListener("pointermove",function(e){if(!dg)return;var d=(e.clientY-dg.y)/dg.u;if(Math.abs(d)>2)dg.m=true;dg.g.setAttribute("transform","translate(0,"+Math.max(-80,Math.min(80,d))+")");},true);
  function fin(e,ok){if(!dg)return;var q=dg,o=notes[q.i];dg=null;try{q.g.releasePointerCapture(e.pointerId);}catch(x){}
    var d=(e.clientY-q.y)/q.u;q.g.removeAttribute("transform");q.g.style.cursor="grab";
    if(!ok||!o)return;
    if(!q.m){selMk={t:q.t,i:q.i};mkSelUi();inf.textContent=(q.t==="s"?"Yay":"Bağ")+" seçildi: ▲▼ ya da sürükleyerek taşıyın; 🗑 ya da Delete ile silin.";return;}
    pushHist();var k=KEY[q.t],v=Math.round(Math.max(-80,Math.min(80,(o[k]||0)+d)));if(Math.abs(v)<2)delete o[k];else o[k]=v;commit();
    inf.textContent=(q.t==="s"?"Yay":"Bağ")+" taşındı. Çift tıklayınca ilk konumuna döner. · "+inf.textContent;}
  ed.addEventListener("pointerup",function(e){fin(e,true);},true);
  ed.addEventListener("pointercancel",function(e){fin(e,false);},true);
  ed.addEventListener("click",function(e){if(barOn)return;if(e.target.closest&&e.target.closest(".syg,.tig")){e.stopPropagation();e.preventDefault();}},true);
  ed.addEventListener("dblclick",function(e){var g=e.target.closest&&e.target.closest(".syg,.tig");if(!g)return;var k=g.classList.contains("syg")?"sdy":"tyo",o=notes[+g.getAttribute("data-i")];if(!o||!o[k])return;pushHist();delete o[k];commit();},true);
})();
/* ==[/ÖZELLİK]== */
