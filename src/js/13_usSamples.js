  function usSamples(){
    var box=$u("usSmp"),ks=usInst==="Halile"?["düm","tek"]:(usInst==="Kudüm"?["düm","dü","tek","te","ke","ka","me","hek"]:["düm","tek","te","ke"]);
    box.innerHTML="";
    ks.forEach(function(k){
      var key=usInst+"|"+k,r=el("div","");
      r.style.cssText="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 0;border-top:1px solid var(--line)";
      r.appendChild(el("b","",k.charAt(0).toUpperCase()+k.slice(1)));
      var st=el("span","",usBuf[key]?(usDef[key]?"Hazır kayıt":"Kendi kaydınız"):(((k==="ke"||k==="te")&&usBuf[usInst+"|tek"])?"Tek kaydından türetilmiş":"Sentez ses"));st.style.cssText="color:var(--muted);font-size:13px";r.appendChild(st);
      var f=document.createElement("input");f.type="file";f.accept="audio/*";f.setAttribute("aria-label",k+" ses dosyası");
      f.addEventListener("change",function(){
        var fl=f.files&&f.files[0];if(!fl)return;
        if(fl.size>3*1024*1024){usSmpMsg("Dosya 3 MB’ı aşıyor.");return;}
        var rd=new FileReader();
        rd.onload=function(){var ab=rd.result;
          usDec(ab).then(function(b){usBuf[key]=b;delete usDef[key];delete usBuf[key+"#2"];usPut(key,ab);usSamples();usSmpMsg(usInst+" “"+k+"” kaydı yüklendi.");})
            .catch(function(){usSmpMsg("Ses dosyası çözülemedi. wav, mp3 veya m4a deneyin.");});};
        rd.readAsArrayBuffer(fl);
      });
      r.appendChild(f);
      var d=el("button","btn","Dene");d.type="button";d.addEventListener("click",function(){usVoice(usInst,k,usAx().currentTime+.02);});r.appendChild(d);
      if(usBuf[key]){var x=el("button","btn","Sil");x.type="button";x.addEventListener("click",function(){delete usBuf[key];usDel(key);usDefLoad(key);usDefLoad(key+"#2");usSamples();});r.appendChild(x);}
      box.appendChild(r);
    });
  }
