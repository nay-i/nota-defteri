/* ==[ÖZELLİK: seçimi perde/oktav taşı (transpoz)]== */
(function(){
  function mv(d){
    if(selA<0)return;
    var i,o,mn=1e9,mx=-1e9;
    for(i=selA;i<=selB;i++){o=notes[i];if(o&&o.r!==1&&typeof o.n==="number"){mn=Math.min(mn,o.n);mx=Math.max(mx,o.n);}}
    if(mn>mx){inf.textContent="Seçimde taşınacak nota yok (yalnız sus var).";return;}
    if(mn+d<NMIN||mx+d>NMAX){inf.textContent="Porte sınırına sığmadığı için taşınamadı.";return;}
    var a=selA,b=selB,an=selAnc;
    pushHist();
    for(i=a;i<=b;i++){o=notes[i];if(o&&o.r!==1&&typeof o.n==="number")o.n+=d;}
    selKeep=true;commit();selA=a;selB=b;selAnc=an;draw();selUpd();
    var ev=Math.abs(d)===7?"oktav":"perde";
    inf.textContent=(b-a+1)+" öğe "+(Math.abs(d)===7?"1 oktav ":"1 perde ")+(d>0?"yukarı":"aşağı")+" taşındı. · "+inf.textContent;
  }
  [["scUp",1],["scDn",-1],["scOU",7],["scOD",-7]].forEach(function(x){
    var b=document.getElementById(x[0]);if(b)b.addEventListener("click",function(){mv(x[1]);});
  });
  document.addEventListener("keydown",function(e){
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    if(e.key!=="ArrowUp"&&e.key!=="ArrowDown")return;
    var t=e.target,tg=t&&t.tagName;if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT"||(t&&t.isContentEditable))return;
    var h=(location.hash||"").replace("#","");if(h&&h!=="yazim")return;
    if(typeof selMode==="undefined"||!selMode||selA<0)return;
    e.preventDefault();mv(e.key==="ArrowUp"?1:-1);
  });
})();
/* ==[/ÖZELLİK: seçimi perde/oktav taşı]== */
