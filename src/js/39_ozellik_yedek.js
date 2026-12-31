/* ==[ÖZELLİK: yedek ve geri yükleme]==
   • Bu cihazda otomatik anlık yedekler (en fazla 6; çalışma değiştikçe ≥10 dk arayla)
   • Dosya yedeği: tüm çalışma/ayarlar tek .json dosyası (indir / dosyadan geri yükle)
   • Dosya yedeği 7 günü aşmışsa nazik hatırlatma */
(function(){
  var AK="nd-yedek-oto",SONK="nd-yedek-son",HATK="nd-yedek-hat",MAXS=6,GAP=10*60*1000,$=function(i){return document.getElementById(i);};
  function keys(){var a=[],i,k;try{for(i=0;i<localStorage.length;i++){k=localStorage.key(i);if(k&&(k==="theme"||k.indexOf("nd-")===0)&&k.indexOf("nd-yedek")!==0)a.push(k);}}catch(e){}return a.sort();}
  function snapData(){var o={};keys().forEach(function(k){try{o[k]=localStorage.getItem(k);}catch(e){}});return o;}
  function sig(o){var s="",k,h=5381,i;for(k in o)s+=k+"="+o[k]+";";for(i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return s.length+":"+h;}
  function nNotes(o){try{var a=JSON.parse(JSON.parse(o["nd-state-v2"]).s);return (a.notes||a).length||0;}catch(e){return 0;}}
  function hasWork(o){return nNotes(o||snapData())>0;}
  function loadList(){try{var a=JSON.parse(localStorage.getItem(AK)||"[]");return Array.isArray(a)?a:[];}catch(e){return [];}}
  function saveList(a){
    for(;;){try{localStorage.setItem(AK,JSON.stringify(a));return true;}catch(e){if(a.length<=1)return false;a.shift();}}
  }
  var lastSig="";
  function snap(force){
    var d=snapData(),sg=sig(d),a=loadList(),last=a[a.length-1];
    if(!hasWork(d))return;
    if(last&&last.g===sg)return;
    if(!force&&last&&Date.now()-last.t<GAP)return;
    a.push({t:Date.now(),g:sg,n:nNotes(d),v:d});while(a.length>MAXS)a.shift();saveList(a);lastSig=sg;
  }
  setInterval(function(){snap(false);},60000);
  document.addEventListener("visibilitychange",function(){if(document.hidden)snap(false);});
  setTimeout(function(){snap(false);},20000);

  function fmt(t){try{return new Date(t).toLocaleString("tr-TR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});}catch(e){return String(t);}}
  function download(){
    var d=snapData(),o={format:"nota-defteri-yedek",v:1,tarih:new Date().toISOString(),surum:(document.querySelector('meta[name="nd-surum"]')||{}).content||"",veri:d};
    var blob=new Blob([JSON.stringify(o)],{type:"application/json"}),u=URL.createObjectURL(blob),a=document.createElement("a"),n=new Date(),
        ad="nota-defteri-yedek-"+n.getFullYear()+"-"+("0"+(n.getMonth()+1)).slice(-2)+"-"+("0"+n.getDate()).slice(-2)+".json";
    a.href=u;a.download=ad;document.body.appendChild(a);a.click();
    setTimeout(function(){document.body.removeChild(a);URL.revokeObjectURL(u);},1500);
    try{localStorage.setItem(SONK,String(Date.now()));}catch(e){}
    return ad;
  }
  function applyData(veri){
    snap(true);
    keys().forEach(function(k){try{localStorage.removeItem(k);}catch(e){}});
    Object.keys(veri).forEach(function(k){
      if(!(k==="theme"||k.indexOf("nd-")===0)||k.indexOf("nd-yedek")===0||typeof veri[k]!=="string")return;
      try{localStorage.setItem(k,veri[k]);}catch(e){}
    });
    location.reload();
  }
  function days(){var s=+localStorage.getItem(SONK)||0;return s?Math.floor((Date.now()-s)/864e5):-1;}

  function open(){
    var mo=$("more");if(mo)mo.open=false;
    var d=document.createElement("div");d.className="txd";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Yedek ve geri yükleme");
    var dd=days();
    d.innerHTML='<div class="box"><h2>Yedek ve geri yükleme</h2>'
      +'<p class="okmsg" id="ydSon">'+(dd<0?"Henüz dosya yedeği almadınız.":(dd===0?"Son dosya yedeği: bugün.":"Son dosya yedeği: "+dd+" gün önce."))+'</p>'
      +'<div class="acts"><button type="button" class="btn primary" id="ydIn">Yedeği dosya olarak indir</button>'
      +'<label class="btn" style="cursor:pointer">Yedek dosyasından geri yükle<input type="file" id="ydFile" accept=".json,application/json" hidden></label></div>'
      +'<p class="okmsg" style="opacity:.8">Dosyayı Drive, e-posta ya da telefonunuzda güvenli bir yerde saklayın. Tarayıcı verisi silinirse ya da cihaz değişirse bu dosyayla her şey geri gelir.</p>'
      +'<h3>Bu cihazdaki otomatik yedekler</h3><div class="ydl" id="ydL"></div>'
      +'<p class="okmsg" id="ydMsg" aria-live="polite"></p>'
      +'<div class="acts"><button type="button" class="btn" id="ydNo">Kapat</button></div></div>';
    document.body.appendChild(d);
    function bye(){if(d.parentNode)d.parentNode.removeChild(d);document.removeEventListener("keydown",kd,true);}
    function kd(e){if(e.key==="Escape"){e.stopPropagation();bye();}}
    document.addEventListener("keydown",kd,true);
    function msg(t){d.querySelector("#ydMsg").textContent=t;}
    function list(){
      var L=d.querySelector("#ydL"),a=loadList().slice().reverse();L.innerHTML="";
      if(!a.length){L.innerHTML='<small>Henüz otomatik yedek yok. Nota yazdıkça kendiliğinden oluşur.</small>';return;}
      a.forEach(function(x){
        var r=document.createElement("div");r.className="row";r.innerHTML='<span>'+fmt(x.t)+' <small>· '+x.n+' nota</small></span><button type="button" class="btn">Geri yükle</button>';
        var b=r.querySelector("button"),ask=false;
        b.addEventListener("click",function(){if(!ask){ask=true;b.textContent="Emin misiniz? Tekrar basın";return;}applyData(x.v);});
        L.appendChild(r);
      });
    }
    list();
    d.addEventListener("click",function(e){if(e.target===d)bye();});
    d.querySelector("#ydNo").addEventListener("click",bye);
    d.querySelector("#ydIn").addEventListener("click",function(){var n=download();d.querySelector("#ydSon").textContent="Son dosya yedeği: bugün.";msg("“"+n+"” indirildi. İndirilenler klasörünüze bakın.");});
    d.querySelector("#ydFile").addEventListener("change",function(){
      var f=this.files&&this.files[0];if(!f)return;
      var r=new FileReader();r.onload=function(){
        try{
          var o=JSON.parse(r.result);
          if(!o||o.format!=="nota-defteri-yedek"||!o.veri||typeof o.veri!=="object")throw new Error("biçim");
          var nn=nNotes(o.veri);
          msg("“"+f.name+"” okundu ("+nn+" nota). Bu cihazdaki mevcut çalışmanın yerine geçecek; önce otomatik yedeği alınır.");
          var b=d.querySelector("#ydFile").parentNode;b.firstChild.textContent="Onaylamak için tekrar basın";
          var go=document.createElement("button");go.type="button";go.className="btn primary";go.textContent="Evet, geri yükle";
          go.addEventListener("click",function(){applyData(o.veri);});
          d.querySelector(".acts").appendChild(go);
        }catch(e){msg("Bu dosya bir Nota Defteri yedeği gibi görünmüyor.");}
      };r.readAsText(f);
    });
  }
  $("ydBtn").addEventListener("click",open);

  /* hatırlatma: dosya yedeği 7 günü aştıysa, günde en fazla bir kez, 3 günde bir */
  setTimeout(function(){
    try{
      if(!hasWork())return;
      var dd=days(),hat=+localStorage.getItem(HATK)||0;
      if(dd>=0&&dd<7)return;
      if(Date.now()-hat<3*864e5)return;
      localStorage.setItem(HATK,String(Date.now()));
      var b=document.createElement("div");b.setAttribute("role","status");
      b.style.cssText="position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 190px);transform:translateX(-50%);z-index:85;max-width:94vw;background:#2b2b2b;color:#fff;padding:9px 12px;border-radius:12px;font:600 14px/1.35 system-ui,sans-serif;display:flex;gap:10px;align-items:center;box-shadow:0 3px 14px rgba(0,0,0,.35)";
      b.innerHTML='<span>'+(dd<0?"Çalışmanızın dosya yedeği henüz yok.":"Dosya yedeği "+dd+" gündür alınmadı.")+'</span><button type="button" style="min-height:34px;padding:0 12px;border:0;border-radius:8px;background:#fff;color:#222;font:700 14px system-ui,sans-serif">Yedek al</button><button type="button" aria-label="Kapat" style="min-height:34px;min-width:30px;border:0;background:transparent;color:#fff;font-size:18px">×</button>';
      var bs=b.querySelectorAll("button");
      bs[0].addEventListener("click",function(){download();b.parentNode&&b.parentNode.removeChild(b);});
      bs[1].addEventListener("click",function(){b.parentNode&&b.parentNode.removeChild(b);});
      document.body.appendChild(b);
      setTimeout(function(){if(b.parentNode)b.parentNode.removeChild(b);},20000);
    }catch(e){}
  },25000);
})();
/* ==[/ÖZELLİK: yedek ve geri yükleme]== */
