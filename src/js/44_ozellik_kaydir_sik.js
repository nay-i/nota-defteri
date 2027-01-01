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
