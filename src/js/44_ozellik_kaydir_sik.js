/* ==[ÖZELLİK: alt menü kaydırma + sık kullanılan tuşlar · Claude]== */
(function(){
  var KEY="nd-kul",cnt={};
  try{cnt=JSON.parse(localStorage.getItem(KEY)||"{}")||{};}catch(e){cnt={};}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(cnt));}catch(e){}}
  function G(i){return document.getElementById(i);}
  /* 1) kenar solması + fare tekeri ile yana kaydırma */
  function fade(el){
    var l=el.scrollLeft>4,r=el.scrollLeft+el.clientWidth<el.scrollWidth-4;
    el.style.setProperty("--fl",l?"22px":"0px");el.style.setProperty("--fr",r?"22px":"0px");
  }
  ["kscr","keys"].concat([]).forEach(function(i){wire(G(i));});
  wire(document.querySelector("#kbd .durrow"));
  function wire(el){
    if(!el)return;
    el.addEventListener("scroll",function(){fade(el);},{passive:true});
    el.addEventListener("wheel",function(e){
      if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&el.scrollWidth>el.clientWidth){el.scrollLeft+=e.deltaY;e.preventDefault();}
    },{passive:false});
    setTimeout(function(){fade(el);},300);
  }
  window.addEventListener("resize",function(){["kscr","keys"].forEach(function(i){if(G(i))fade(G(i));});var d=document.querySelector("#kbd .durrow");if(d)fade(d);});
  /* 2) sık kullanılanlar: sabit düğmeler sırada, geri kalanlar kullanıma göre */
  var ROWS=[
    {host:function(){return G("kscr");},items:["selBtn","curBtn","kbLy"]},
    {host:function(){return document.querySelector("#kbd .durrow");},items:["dotB","tpB","tgNR","accB","tieB","kbTrB"]}
  ];
  var FAV={mNf:"Nefes",mSt:"Staccato",mFe:"Fermata",hpC:"Crescendo <",hpD:"Decrescendo >",txBtn:"Yazı notu",rpS:"Tekrar ‖:",rpE:"Tekrar :‖",vo1:"1. kapı",vo2:"2. kapı",barTool:"┃ Ölçü çizgisi",enterB:"↵ Yeni satır",mB1:"Çift çizgi",mB2:"Bitiş çizgisi",mDc:"D.C.",mSg:"Segno",mFn:"Fine"};
  function order(){
    ROWS.forEach(function(r){
      var h=r.host();if(!h)return;
      r.items.map(function(id,i){return {id:id,i:i,c:cnt[id]||0};})
        .sort(function(a,b){return (b.c>=3?b.c:0)-(a.c>=3?a.c:0)||a.i-b.i;})
        .forEach(function(o,k){var el=G(o.id);if(el)el.style.order=String(10+k);});
    });
  }
  function favs(){
    var h=G("kscr");if(!h)return;
    [].slice.call(h.querySelectorAll(".kfav")).forEach(function(b){b.remove();});
    var basit=document.body.classList.contains("nd-basit");
    Object.keys(FAV).filter(function(id){
      var o=G(id);return o&&(cnt[id]||0)>=2&&!(basit&&o.closest(".ndAdv"));
    }).sort(function(a,b){return cnt[b]-cnt[a];}).slice(0,3).forEach(function(id){
      var b=document.createElement("button");b.type="button";b.className="btn kfav";b.setAttribute("data-for",id);
      b.textContent=FAV[id];b.title="Sık kullandığınız: "+FAV[id];b.style.order="50";
      h.appendChild(b);
    });
    fade(h);
  }
  var kd=G("kbd");
  if(kd)kd.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("button");if(!b)return;
    var f=b.getAttribute("data-for");
    if(f){var o=G(f);if(o)o.click();return;}
    var id=b.id;if(!id)return;
    var known=FAV[id]||ROWS.some(function(r){return r.items.indexOf(id)>=0;});
    if(!known)return;
    cnt[id]=(cnt[id]||0)+1;save();
    if(FAV[id])favs();
  },true);
  order();favs();
  window.addEventListener("hashchange",function(){order();favs();});
})();
/* ==[/ÖZELLİK: alt menü kaydırma + sık kullanılan tuşlar]== */
/* ==[ÖZELLİK: işaret sürüklerken telefonda sayfa kaymasın · Claude]== */
(function(){
  var on=false,tm=null;
  ed.addEventListener("pointerdown",function(e){
    if(e.target.closest&&e.target.closest(".hpin,.txg,.syg,.tig,.syhit,.tihit,.mkg")){on=true;clearTimeout(tm);tm=setTimeout(function(){on=false;},15000);}
  },true);
  function off(){on=false;}
  ["pointerup","pointercancel"].forEach(function(t){window.addEventListener(t,off,true);});
  ed.addEventListener("touchmove",function(e){if(on&&e.cancelable)e.preventDefault();},{passive:false});
})();
/* ==[/ÖZELLİK]== */
/* ==[ÖZELLİK: dinamik harf, nefes, staccato, fermata: seç / iki yöne sürükle / sil · Claude]== */
(function(){
  var dg=null;
  function unit(){var sv=ed.querySelector("svg");var w=sv?sv.getBoundingClientRect().width:ed.getBoundingClientRect().width;var vb=sv&&sv.viewBox&&sv.viewBox.baseVal&&sv.viewBox.baseVal.width?sv.viewBox.baseVal.width:720;return w/vb||1;}
  function tr(g){var m=/translate\(([-\d.]+),([-\d.]+)\)/.exec(g.getAttribute("transform")||"");return m?[+m[1],+m[2]]:[0,0];}
  ed.addEventListener("pointerdown",function(e){
    var g=e.target.closest&&e.target.closest(".mkg");if(!g)return;e.preventDefault();e.stopPropagation();
    var b=tr(g);dg={g:g,k:g.getAttribute("data-k"),i:+g.getAttribute("data-i"),x:e.clientX,y:e.clientY,b:b,u:unit(),m:false};
    try{g.setPointerCapture(e.pointerId);}catch(x){}g.style.cursor="grabbing";
  },true);
  ed.addEventListener("pointermove",function(e){
    if(!dg)return;var dx=(e.clientX-dg.x)/dg.u,dy=(e.clientY-dg.y)/dg.u;if(Math.abs(dx)>2||Math.abs(dy)>2)dg.m=true;
    dg.g.setAttribute("transform","translate("+(dg.b[0]+Math.max(-300,Math.min(300,dx)))+","+(dg.b[1]+Math.max(-80,Math.min(80,dy)))+")");
  },true);
  function fin(e,ok){
    if(!dg)return;var q=dg,o=notes[q.i];dg=null;try{q.g.releasePointerCapture(e.pointerId);}catch(x){}q.g.style.cursor="grab";
    var dx=(e.clientX-q.x)/q.u,dy=(e.clientY-q.y)/q.u,f=MKF[q.k];
    q.g.setAttribute("transform","translate("+q.b[0]+","+q.b[1]+")");
    if(!ok||!o)return;
    if(!q.m){selMk={t:"m",k:q.k,i:q.i};mkSelUi();inf.textContent=MKM[q.k]+" seçildi: sürükleyin, ▲▼ ile taşıyın; 🗑 ya da Delete ile silin.";return;}
    pushHist();
    var vx=Math.round(Math.max(-300,Math.min(300,q.b[0]+dx))),vy=Math.round(Math.max(-80,Math.min(80,q.b[1]+dy)));
    if(Math.abs(vx)<2)delete o[f[0]];else o[f[0]]=vx;
    if(Math.abs(vy)<2)delete o[f[1]];else o[f[1]]=vy;
    commit();inf.textContent=MKM[q.k]+" taşındı. Çift tıklayınca ilk konumuna döner. · "+inf.textContent;
  }
  ed.addEventListener("pointerup",function(e){fin(e,true);},true);
  ed.addEventListener("pointercancel",function(e){fin(e,false);},true);
  ed.addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".mkg")){e.stopPropagation();e.preventDefault();}},true);
  ed.addEventListener("dblclick",function(e){
    var g=e.target.closest&&e.target.closest(".mkg");if(!g)return;var o=notes[+g.getAttribute("data-i")],f=MKF[g.getAttribute("data-k")];
    if(!o||!(o[f[0]]||o[f[1]]))return;pushHist();delete o[f[0]];delete o[f[1]];commit();
  },true);
})();
/* ==[/ÖZELLİK]== */
