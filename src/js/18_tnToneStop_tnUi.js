  function tnToneStop(){if(tnOsc){try{tnOsc.g.gain.cancelScheduledValues(0);tnOsc.g.gain.setTargetAtTime(0,tnOsc.c.currentTime,.05);tnOsc.o.stop(tnOsc.c.currentTime+.3);}catch(e){}tnOsc=null;}$u("tnTone").textContent="Hedef sesi çal";}
  function tnTonePlay(){
    if(tnOsc){tnToneStop();return;}
    var c=usAx(),o=c.createOscillator(),g=c.createGain(),f=(tnS.mode==="serbest")?tnRefHz():tnKr();
    if(c.resume)c.resume();
    o.type="sine";o.frequency.value=f;g.gain.value=0;g.gain.setTargetAtTime(.25,c.currentTime,.05);
    o.connect(g);g.connect(c.destination);o.start();tnOsc={o:o,g:g,c:c};
    $u("tnTone").textContent="Sesi durdur";
    o.onended=function(){if(tnOsc&&tnOsc.o===o){tnOsc=null;$u("tnTone").textContent="Hedef sesi çal";}};
    setTimeout(function(){if(tnOsc&&tnOsc.o===o)tnToneStop();},8000);
  }
  function tnFileRun(file){
    var m=$u("tnMsg"),R=$u("tnRes"),rd=new FileReader();R.innerHTML="";
    if(!file)return;
    if(file.size>12*1024*1024){m.textContent="Dosya 12 MB'ı aşıyor.";return;}
    m.textContent="Kayıt çözülüyor…";
    rd.onload=function(){
      usDec(rd.result).then(function(buf){
        var x0=buf.getChannelData(0),sr=buf.sampleRate,len=Math.min(x0.length,Math.floor(sr*30)),W=3584,H=Math.floor(sr*0.04),fr=[],pos=0,t,d;
        (function step(){
          var k=0;
          while(pos+W<=len&&k<10){d=tnDetect(x0.subarray(pos,pos+W),sr);fr.push({t:pos/sr,f:(d&&d.c>=0.8)?d.f:0});pos+=H;k++;}
          if(pos+W<=len){m.textContent="Ölçülüyor… %"+Math.round(100*pos/len);setTimeout(step,0);}
          else tnFileDone(fr,H/sr);
        })();
      }).catch(function(){m.textContent="Ses dosyası çözülemedi. wav, mp3 veya m4a deneyin.";});
    };
    rd.readAsArrayBuffer(file);
  }
  function tnFileDone(fr,hop){
    var m=$u("tnMsg"),R=$u("tnRes"),segs=[],cur=null,i,p,med,ctm,gap=0;
    function med_(a){var s=a.slice().sort(function(x,y){return x-y;});return s[s.length>>1];}
    function close(){if(cur&&cur.fs.length>=6)segs.push(cur);cur=null;}
    for(i=0;i<fr.length;i++){
      p=fr[i];
      if(!p.f){gap++;if(gap>=3)close();continue;}
      gap=0;
      if(cur&&Math.abs(1200*Math.log(p.f/med_(cur.fs))/Math.LN2)<30){cur.fs.push(p.f);cur.t1=p.t+hop;}
      else{close();cur={t0:p.t,t1:p.t+hop,fs:[p.f]};}
    }
    close();
    if(!segs.length){m.textContent="Kayıtta sabit bir ses bulunamadı. Daha yakından, sabit bir nota ile tekrar deneyin.";return;}
    m.textContent=segs.length+" sabit ses bulundu.";
    segs.forEach(function(sg,k){
      var f=med_(sg.fs),r=tnAnalyse(f),sd=0,mean=0,j,c;
      for(j=0;j<sg.fs.length;j++)mean+=1200*Math.log(sg.fs[j]/f)/Math.LN2;mean/=sg.fs.length;
      for(j=0;j<sg.fs.length;j++){c=1200*Math.log(sg.fs[j]/f)/Math.LN2-mean;sd+=c*c;}
      sd=Math.sqrt(sd/sg.fs.length);
      var row=document.createElement("button");row.type="button";row.className="btn";row.style.cssText="display:block;width:100%;text-align:left;margin-bottom:6px";
      row.textContent=tnFmt(sg.t0,1)+"–"+tnFmt(sg.t1,1)+" sn · "+r.name+" · "+tnFmt(f,1)+" Hz · "+(r.c>=0?"+":"−")+tnFmt(Math.abs(r.c),1)+" sent · oynama ±"+tnFmt(sd,1)+" sent";
      row.addEventListener("click",function(){tnHold=false;tnShow(f);});
      R.appendChild(row);
      if(k===0)tnShow(f);
    });
  }
  function tnUi(){
    var a=TN_AH[tnS.ah];
    $u("tnAh").value=String(tnS.ah);$u("tnMode").value=tnS.mode;$u("tnRef").value=String(tnS.ref);$u("tnIn").value=String(tnS.ince);$u("tnTol").value=String(tnS.tol);
    $u("tnInV").textContent=(tnS.ince>0?"+":(tnS.ince<0?"−":""))+tnFmt(Math.abs(tnS.ince),1)+" sent";
    $u("tnAhInfo").textContent=a[1]+" neyin karar sesi: "+a[2]+" · "+tnFmt(tnKr(),2)+" Hz (boy "+a[3]+")";
    $u("tnTone").textContent=tnOsc?"Sesi durdur":(tnS.mode==="serbest"?"La sesini çal":"Karar sesini çal");
    tnZone();
    if(tnOsc)tnToneStop();
    if(!(tnMs&&tnShown>0))tnShow(-1);else if(tnHold)tnShow(tnShown);
  }
  (function(){
    var sel=$u("tnAh");TN_AH.forEach(function(a,i){var o=document.createElement("option");o.value=String(i);o.textContent=a[1]+" ("+a[2]+")";sel.appendChild(o);});
    tnLoad();tnBuildG();tnUi();
    function chg(){tnSave();tnUi();}
    sel.addEventListener("change",function(){tnS.ah=+sel.value;chg();});
    $u("tnMode").addEventListener("change",function(){tnS.mode=$u("tnMode").value;chg();});
    $u("tnRef").addEventListener("change",function(){var v=parseFloat(String($u("tnRef").value).replace(",","."));if(v>=400&&v<=480)tnS.ref=Math.round(v*2)/2;chg();});
    $u("tnRm").addEventListener("click",function(){tnS.ref=Math.max(400,tnS.ref-0.5);chg();});
    $u("tnRp").addEventListener("click",function(){tnS.ref=Math.min(480,tnS.ref+0.5);chg();});
    Array.prototype.forEach.call(document.querySelectorAll("#v-akort [data-ref]"),function(b){b.addEventListener("click",function(){tnS.ref=+b.getAttribute("data-ref");chg();});});
    $u("tnIn").addEventListener("input",function(){tnS.ince=+$u("tnIn").value;chg();});
    $u("tnIm").addEventListener("click",function(){tnS.ince=Math.max(-50,tnS.ince-0.5);chg();});
    $u("tnIp").addEventListener("click",function(){tnS.ince=Math.min(50,tnS.ince+0.5);chg();});
    $u("tnIr").addEventListener("click",function(){tnS.ince=0;chg();});
    $u("tnTol").addEventListener("change",function(){tnS.tol=+$u("tnTol").value;chg();});
    $u("tnMic").addEventListener("click",function(){if(tnMs)tnStopMic();else tnStartMic();});
    $u("tnHold").addEventListener("click",function(){tnHold=!tnHold;$u("tnHold").textContent=tnHold?"Devam":"Dondur";$u("tnHold").setAttribute("aria-pressed",tnHold?"true":"false");});
    $u("tnTone").addEventListener("click",tnTonePlay);
    $u("tnRec").addEventListener("click",function(){$u("tnFileRec").value="";$u("tnFileRec").click();});
    $u("tnPick").addEventListener("click",function(){$u("tnFilePick").value="";$u("tnFilePick").click();});
    $u("tnFileRec").addEventListener("change",function(){tnFileRun(this.files&&this.files[0]);});
    $u("tnFilePick").addEventListener("change",function(){tnFileRun(this.files&&this.files[0]);});
    window.addEventListener("hashchange",function(){if(location.hash!=="#akort"){if(tnMs)tnStopMic();tnToneStop();}});
    window.__tnTest={detect:tnDetect,analyse:tnAnalyse,state:tnS,kr:tnKr};
  })();
  /* ==[/ÖZELLİK: akort (ney)]== */
  usNote();usRender();
