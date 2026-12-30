/* ==[ÖZELLİK: serbest bölüm başlat / bitir]== */
(function(){
  var $=function(i){return document.getElementById(i);};
  function close(){var mo=$("more");if(mo)mo.open=false;}
  function say(t){inf.textContent=t;}
  function usulStr(){var t=US[usl.value]||[4,4];return t[0]+"/"+t[1];}
  /* imleç bir ölçü başındaysa o ölçünün ilk notasını, değilse imlecin bulunduğu ölçünün ilk notasını döndürür; yoksa -1 */
  function measStart(){
    var ci=cpos();
    if(ci<notes.length&&LAY.pos[ci].st===0)return ci;
    if(ci>=notes.length&&notes.length&&LAY.pos[ci].st===0)return -1;
    var ti=Math.min(Math.max(ci-1,0),notes.length-1);if(ti<0)return -1;
    var m=LAY.meas[LAY.pos[ti].m];return m&&m.n?m.i0:-1;
  }
  $("bmFree").addEventListener("click",function(){
    close();
    var ms=measStart();
    if(ms<0){pendBm="s";updRem();say("Serbest bölüm başlayacak: yazacağınız ilk nota serbest ölçünün başı olur.");return;}
    pushHist();
    if(notes[ms].bm==="s"){delete notes[ms].bm;commit();say("Bu ölçüdeki serbest başlangıç kaldırıldı.");return;}
    notes[ms].bm="s";commit();
    say("Bu ölçüden itibaren serbest. Bitirmek için serbest bölümün son notasına gelip “Serbest bölümü bitir, usule dön”e basın.");
  });
  $("bmBack").addEventListener("click",function(){
    close();
    if(!notes.length){say("Önce serbest bölümü yazın.");return;}
    var ci=cpos(),ti=ci>0?ci-1:0;
    if(selMode&&selA>=0)ti=selB>=0?selB:selA;
    if(LAY.pos[ti].M!==Infinity){say("İmleç serbest bir bölümde değil. Serbest bölümün son notasına gelin.");return;}
    pushHist();notes[ti].be=1;
    var us=usulStr();
    if(ti+1<notes.length){notes[ti+1].bm=us;commit();say("Serbest bölüm "+(ti+1)+". notada bitti; sonraki ölçüden itibaren usul ("+usl.value+") geri geldi.");}
    else{commit();pendBm=us;updRem();say("Serbest bölüm bitti. Sıradaki nota usulle (ölçülü) devam eder.");}
  });
  $("undo").addEventListener("click",function(){pendBm="";});
})();
/* ==[/ÖZELLİK: serbest bölüm başlat / bitir]== */
