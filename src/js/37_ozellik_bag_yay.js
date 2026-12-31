/* ==[ÖZELLİK: tek düğme — bağ / yay kuralı]==
   Aynı perdedeki iki nota → BAĞ (tek uzun ses). Başka her seçim → YAY (legato, notalar ayrı vurulur). Tekrar basınca kaldırır. */
(function(){
  document.getElementById("tieB").addEventListener("click",function(){
    var a,b,i,keep=selMode,n=notes.length,x,y;
    if(n<2){inf.textContent="Bağ/yay için en az iki nota gerekir.";return;}
    if(selMode&&selA>=0){a=Math.min(selA,selB>=0?selB:selA);b=Math.max(selA,selB>=0?selB:selA);if(a===b){if(b>=n-1){inf.textContent="Bağ/yay için bir sonraki nota gerekli; birden çok nota seçerseniz hepsi bağlanır.";return;}b=a+1;}}
    else{a=(insAt>=0&&insAt<n)?insAt-1:n-2;b=a+1;}
    if(a<0||b>n-1){inf.textContent="Bağ/yay için art arda iki nota gerekir.";return;}
    x=notes[a];y=notes[b];
    pushHist();
    if(b===a+1&&x.r!==1&&y.r!==1&&ak(x)===ak(y)){
      var had=x.t===1;if(had)delete x.t;else x.t=1;
      if(keep)selKeep=true;commit();
      inf.textContent=(had?"Bağ kaldırıldı":"Bağ eklendi (aynı perde)")+": "+(a+1)+". ve "+(b+1)+". nota. · "+inf.textContent;return;
    }
    var any=false;for(i=a;i<b;i++)if(!notes[i].sy){any=true;break;}
    for(i=a;i<b;i++){if(any)notes[i].sy=1;else delete notes[i].sy;}
    if(keep)selKeep=true;commit();
    inf.textContent="Yay "+(any?"eklendi":"kaldırıldı")+": "+(a+1)+"–"+(b+1)+". nota. · "+inf.textContent;
  });
  var sb=document.getElementById("scBY");if(sb)sb.addEventListener("click",function(){document.getElementById("tieB").click();});
})();
/* ==[/ÖZELLİK: tek düğme — bağ / yay]== */
