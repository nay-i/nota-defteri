  /* ==[ÖZELLİK: boyutlar ve yazı tipi (arayüz) · Claude]== */
  (function(){
    var $b=function(i){return document.getElementById(i);},fsel=$b("szF"),ids=[["szN","szNv","n"],["szS","szSv","s"],["szT","szTv","t"]];
    function save(){try{localStorage.setItem("nd-boy",JSON.stringify(SZ));}catch(e){}}
    function apply(){
      var r=document.documentElement;
      r.style.setProperty("--ttz",String(SZ.t/100));
      if(SZ.f)r.style.setProperty("--ttf",SFONTS[SZ.f][1]);else r.style.removeProperty("--ttf");
    }
    function sync(){
      ids.forEach(function(x){var i=$b(x[0]),v=$b(x[1]);if(i)i.value=SZ[x[2]];if(v)v.textContent="%"+SZ[x[2]];});
      if(fsel)fsel.value=String(SZ.f);
      if($b("szG"))$b("szG").value=String(SZ.g);if($b("szA"))$b("szA").value=String(SZ.a);
    }
    if(fsel){SFONTS.forEach(function(f,k){var o=document.createElement("option");o.value=k;o.textContent=f[0];fsel.appendChild(o);});
      fsel.addEventListener("change",function(){SZ.f=+fsel.value;save();apply();draw();});}
    [["szG","g"],["szA","a"]].forEach(function(x){var s=$b(x[0]);if(s)s.addEventListener("change",function(){SZ[x[1]]=+s.value;save();draw();});});
    ids.forEach(function(x){var i=$b(x[0]);if(!i)return;i.addEventListener("input",function(){SZ[x[2]]=+i.value;$b(x[1]).textContent="%"+SZ[x[2]];save();apply();draw();});});
    var rb=$b("szR");if(rb)rb.addEventListener("click",function(){SZ.n=SZ.s=SZ.t=100;SZ.f=0;SZ.g=0;SZ.a=0;save();sync();apply();draw();});
    sync();apply();
  })();
  /* ==[/ÖZELLİK: boyutlar ve yazı tipi (arayüz)]== */
