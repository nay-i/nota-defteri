/* ==[ÖZELLİK: basit / gelişmiş görünüm]==
   Basit: yeni başlayanlar için yalnız temel yazma/çalma araçları. Gelişmiş: her şey. Tercih bu cihazda hatırlanır.
   Hiç çalışması ve tercihi olmayan YENİ bir cihaz basit görünümle açılır. */
(function(){
  var K="nd-gorunum",$=function(i){return document.getElementById(i);};
  var ids=["curBtn","syr","fixov","txBtn","barTool","enterB","bmFree","bmBack","bmSel","bmEnd","plAcc","plLoop","plAhenk","plOctK","plOctS","chSrc","tpB"];
  var els=[];
  ids.forEach(function(i){var e=$(i);if(!e)return;e=(e.tagName==="INPUT"||e.tagName==="SELECT")&&e.closest("label")?e.closest("label"):e;els.push(e);});
  [].forEach.call(document.querySelectorAll("#more .mk"),function(e){els.push(e);});
  var kr3=$("kr3");if(kr3)els.push(kr3);
  els.forEach(function(e){e.classList.add("ndAdv");});
  function mode(){
    var v=null;try{v=localStorage.getItem(K);}catch(e){}
    if(v==="b"||v==="g")return v;
    var fresh=true;try{fresh=!localStorage.getItem("nd-state-v2");}catch(e){}
    return fresh?"b":"g";
  }
  function set(v,save){
    document.body.classList.toggle("nd-basit",v==="b");
    var b=$("gdBtn");if(b)b.textContent=v==="b"?"Görünüm: Basit · Gelişmiş yap":"Görünüm: Gelişmiş · Basit yap";
    var t=$("gdTop");if(t)t.textContent=v==="b"?"Basit":"Gelişmiş";
    if(save){try{localStorage.setItem(K,v);}catch(e){}}
  }
  set(mode(),false);
  var gt=$("gdTop");if(gt)gt.addEventListener("click",function(){$("gdBtn").click();});
  $("gdBtn").addEventListener("click",function(){
    var v=document.body.classList.contains("nd-basit")?"g":"b";set(v,true);
    var mo=$("more");if(mo)mo.open=false;
    inf.textContent=(v==="b"?"Basit görünüm: yalnız temel araçlar. Tüm araçlar için ⋯ menüsünden “Gelişmiş yap”.":"Gelişmiş görünüm: tüm araçlar açık.");
  });
})();
/* ==[/ÖZELLİK: basit / gelişmiş görünüm]== */
