  /* ==[ÖZELLİK: uygulama olarak yükleme (PWA) · Claude]== */
  /* Kendi adresinde (https) çalışırken hizmet işçisini kaydeder: ana ekrana eklenebilir, ağ yokken son sürüm açılır.
     Claude/önizleme gibi başka ortamlarda sessizce atlanır. */
  (function(){
    try{
      if(!("serviceWorker" in navigator)||location.protocol!=="https:"||!/github\.io$|^nota/.test(location.hostname))return;
      window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){});});
    }catch(e){}
  })();
  /* ==[/ÖZELLİK: PWA]== */
