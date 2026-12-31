/* ==[ÖZELLİK: usulsüz (serbest) eser · seçili işareti sil · ⋯ menüsü sadeleşmesi]== */
(function(){
  var $=function(i){return document.getElementById(i);};
  /* Usul = Serbest: eser baştan sona ölçüsüz yazılır, başlıkta usul görünmez */
  usl.addEventListener("change",function(){
    if(usl.value==="Serbest"){
      if(notes.length){pushHist();notes[0].bm="s";commit();}
      else{pendBm="s";if(typeof updRem==="function")updRem();}
      inf.textContent="Serbest (usulsüz) eser: ölçü çizgisi koymadan yazabilirsiniz. İstediğiniz yerde ölçü çizgisi için “Ölçüyü bitir” kullanın.";
    }else if(notes.length&&notes[0].bm==="s"){pushHist();delete notes[0].bm;commit();}
    else if(pendBm==="s"){pendBm="";if(typeof updRem==="function")updRem();}
  });
  var b=$("mkDel");if(b)b.addEventListener("click",function(){mkDelete();});
})();
/* ⋯ menüsü: yalnız işe yarayanları göster */
function menuUi(){
  var s=document.getElementById("syr"),f=document.getElementById("fixov");
  if(s)s.hidden=!notes.some(function(o){return o.s;});
  if(f)f.hidden=!(LAY&&LAY.over);
}
/* ==[/ÖZELLİK]== */
