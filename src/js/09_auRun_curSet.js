  function auRun(file){
    var m=document.getElementById("auMsg"),L=document.getElementById("auList"),go=document.getElementById("auGo"),rd=new FileReader();
    L.innerHTML="";go.hidden=true;auNotes=[];
    if(file.size>8*1024*1024){m.textContent="Dosya 8 MB’ı aşıyor.";return;}
    m.textContent="Okunuyor…";
    rd.onload=function(){
      usDec(rd.result).then(function(buf){
        var x0=buf.getChannelData(0),sr0=buf.sampleRate,dd=Math.max(1,Math.round(sr0/22050)),sr=sr0/dd,
            len=Math.min(Math.floor(x0.length/dd),Math.floor(sr*60)),x=new Float32Array(len),i,j,s,mx=0;
        for(i=0;i<len;i++){s=0;for(j=0;j<dd;j++)s+=x0[i*dd+j];x[i]=s/dd;if(Math.abs(x[i])>mx)mx=Math.abs(x[i]);}
        if(mx<0.002){m.textContent="Kayıt neredeyse sessiz.";return;}
        for(i=0;i<len;i++)x[i]*=0.6/mx;
        var W=2048,H=Math.floor(sr*0.04),fr=[],pos=0,frame=new Float32Array(W);
        (function step(){
          var k=0,f;
          while(pos+W<=len&&k<12){frame.set(x.subarray(pos,pos+W));f=micDetect(frame,sr);fr.push({t:pos/sr,kf:f>0?40+53*Math.log(f/440)/Math.LN2:null});pos+=H;k++;}
          if(pos+W<=len){m.textContent="Analiz ediliyor… %"+Math.round(100*pos/len);setTimeout(step,0);}
          else auDone(fr,H/sr);
        })();
      }).catch(function(){m.textContent="Ses dosyası çözülemedi. wav, mp3 veya m4a deneyin.";});
    };
    rd.readAsArrayBuffer(file);
  }
  function auDone(fr,hop){
    var m=document.getElementById("auMsg"),L=document.getElementById("auList"),q=60/Math.max(30,+tmp.value||80),R=auBuild(fr,hop,q),i,fl=0;
    if(!R){m.textContent="Perde bulunamadı. Sessiz ortamda, tek ses ve biraz daha yüksek sesle kaydedin.";return;}
    auNotes=R.notes;
    R.segs.forEach(function(s,i){
      var c=R.picks[i],n=c.n+R.shift,p=el("div","");
      p.style.cssText="padding:3px 0;border-top:1px solid var(--line);font-size:14px";
      p.textContent=(i+1)+". "+NM[md(n)]+(Math.floor(n/7)+4)+(c.e?(c.e>0?" +":" −")+Math.abs(c.e)+" k":"")+" · "+(s.t1-s.t0).toFixed(2).replace(".",",")+" sn · "+s.t0.toFixed(1).replace(".",",")+". sn";
      if(i<40)L.appendChild(p);
    });
    auNotes.forEach(function(o){if(o.s)fl++;});
    m.textContent=R.count+" nota bulundu (tempo "+(+tmp.value||80)+" dörtlük/dk, Yazım’daki ayar)"+(fl?"; "+fl+" tanesi belirsiz, sarı işaretlenecek":"")+(R.shift?"; notalar porteye oktav kaydırılarak yazıldı":"")+".";
    document.getElementById("auGo").hidden=false;
  }
  document.getElementById("auGo").addEventListener("click",function(){
    if(!auNotes.length)return;
    pushHist(true);notes=auNotes.map(function(o){return JSON.parse(JSON.stringify(o));});pu=0;curSrc="Kayıttan analiz (taslak)";setPdf(null);commit();location.hash="yazim";
  });
  Array.prototype.forEach.call([document.getElementById("auFile"),document.getElementById("auRec")],function(inp){
    inp.addEventListener("change",function(){var f=inp.files&&inp.files[0];if(f)auRun(f);inp.value="";});
  });
  function noteSvg(d){
    var c='<svg viewBox="0 0 32 48" aria-hidden="true" fill="currentColor" stroke="currentColor">';
    if(d===1)c+='<ellipse cx="16" cy="26" rx="9.5" ry="6.2" fill="none" stroke-width="2.4"/><ellipse cx="16" cy="26" rx="3" ry="5.4" fill="none" stroke-width="2" transform="rotate(30 16 26)"/>';
    else{
      c+='<ellipse cx="12" cy="36" rx="7.5" ry="5.2" transform="rotate(-20 12 36)" '+(d===2?'fill="none" stroke-width="2.2"':'stroke="none"')+'/>';
      c+='<line x1="19" y1="34" x2="19" y2="7" stroke-width="2.2" stroke-linecap="round"/>';
      if(d>=8)c+='<path d="M19 7C19 14 27 15 25 24" fill="none" stroke-width="2.6" stroke-linecap="round"/>';
      if(d>=16)c+='<path d="M19 15C19 22 27 23 25 32" fill="none" stroke-width="2.6" stroke-linecap="round"/>';
      if(d===32)c+='<path d="M19 23C19 30 27 31 25 40" fill="none" stroke-width="2.6" stroke-linecap="round"/>';
    }
    return c+'</svg>';
  }
  function restSvg(d){
    var m=Y1+28,g='<svg viewBox="0 '+(m-26)+' 32 62" aria-hidden="true">';
    if(d===1)g+='<line x1="4" y1="'+(m-14)+'" x2="28" y2="'+(m-14)+'" stroke="currentColor" stroke-width="1.4" opacity=".6"/>';
    if(d===2)g+='<line x1="4" y1="'+m+'" x2="28" y2="'+m+'" stroke="currentColor" stroke-width="1.4" opacity=".6"/>';
    return g+rest({d:d},16,0)+'</svg>';
  }
  (function(){
    var A=document.getElementById("acc"),rA=document.getElementById("palA"),rS=document.getElementById("palS"),rF=document.getElementById("palF"),
        box=document.getElementById("accBox"),aB=document.getElementById("accB"),bs=[],
        KN={1:"koma",4:"bakiye",5:"küçük mücenneb"};
    function showBox(on){box.hidden=!on;aB.setAttribute("aria-pressed",on?"true":"false");if(typeof setKb==="function")setKb();}
    function sel(v){
      A.value=v;bs.forEach(function(x){x[0].setAttribute("aria-pressed",x[1]===v?"true":"false");});
      aB.innerHTML=v==="0"?"♯♭":(v==="n"?accSvg("n"):accSvg(+v));
    }
    function mk(par,v,html,label){
      var b=el("button");b.type="button";b.innerHTML=html;b.setAttribute("aria-label",label);b.title=label;
      if(v==="0")b.className="wide";
      b.addEventListener("click",function(){sel(v);showBox(false);
        if(typeof accSelApply==="function"&&typeof selMode!=="undefined"&&selMode&&selA>=0)accSelApply(v);
      });bs.push([b,v]);par.appendChild(b);
    }
    mk(rA,"0",'<span class="sm">Donanım</span>',"İşaretsiz (donanıma uyar)");
    mk(rA,"n",accSvg("n"),"Doğal");
    [1,4,5].forEach(function(k){mk(rS,String(k),accSvg(k)+'<span class="nm">'+k+'</span>',"Diyez "+k+" koma ("+KN[k]+")");});
    [1,4,5].forEach(function(k){mk(rF,String(-k),accSvg(-k)+'<span class="nm">'+k+'</span>',"Bemol "+k+" koma ("+KN[k]+")");});
    aB.addEventListener("click",function(){showBox(box.hidden);});
    accSel=sel;sel("0");
  })();
  (function(){
    var pn=document.getElementById("palN"),pr=document.getElementById("palR"),tg=document.getElementById("tgNR"),dB=document.getElementById("dotB"),
        dur=document.getElementById("dur"),dot=document.getElementById("dot"),typ=document.getElementById("typ"),
        NM={1:"Bütün",2:"İkilik",4:"Dörtlük",8:"Sekizlik",16:"Onaltılık",32:"Otuzikilik"},cur={r:0,d:4},dOn=0,tOn=0,bs=[];
    tg.innerHTML=restSvg(4);
    function sync(){
      bs.forEach(function(x){x[0].setAttribute("aria-pressed",(x[1]===cur.r&&x[2]===cur.d)?"true":"false");});
      pn.hidden=!!cur.r;pr.hidden=!cur.r;
      tg.setAttribute("aria-pressed",cur.r?"true":"false");
      dB.setAttribute("aria-pressed",dOn?"true":"false");dB.textContent=dOn===2?"••":"•";
      var tB=document.getElementById("tpB"),tu=document.getElementById("tup");if(tB){tB.setAttribute("aria-pressed",tOn?"true":"false");tu.value=tOn?"1":"0";}
      typ.value=cur.r?"1":"0";dur.value=String(cur.d);dot.value=String(dOn);
    }
    function mkb(par,r,d){
      var b=el("button");b.type="button";b.innerHTML=r?restSvg(d):noteSvg(d);
      b.setAttribute("aria-label",NM[d]+(r?" sus":" nota"));
      b.addEventListener("click",function(){cur={r:r,d:d};sync();});
      bs.push([b,r,d]);par.appendChild(b);
    }
    [1,2,4,8,16,32].forEach(function(d){mkb(pn,0,d);});
    [1,2,4,8,16,32].forEach(function(d){mkb(pr,1,d);});
    tg.addEventListener("click",function(){cur={r:cur.r?0:1,d:cur.d};sync();});
    dB.addEventListener("click",function(){dOn=(dOn+1)%3;sync();});
    var tB0=document.getElementById("tpB");if(tB0)tB0.addEventListener("click",function(){tOn=tOn?0:1;sync();});
    sync();
  })();
  document.getElementById("fixov").addEventListener("click",function(){
    var Mu=US[usl.value]||[4,4],M=Mu[0]*16/Mu[1],acc=(pu>0&&pu<M-0.001)?M-pu:0,mn=1,nn=JSON.parse(JSON.stringify(notes)),fx=[],i,o,rem,f;
    for(i=0;i<nn.length;i++){
      o=nn[i];/* ==[ÖZELLİK: ölçü değişimi / serbest ölçü · Claude]== */ if(acc===0&&o.bm)M=bmv(o.bm); if(M===Infinity){if(o.be){acc=0;mn++;}continue;} /* ==[/ÖZELLİK: ölçü değişimi]== */rem=M-acc;
      if(dur(o)>rem+0.001){f=fitVal(rem);fx.push(mn);o.d=f[1];delete o.tr;if(f[2])o.p=1;else delete o.p;}
      acc+=dur(o);
      if(acc>=M-0.001){acc=0;mn++;}
    }
    if(!fx.length){inf.textContent="Taşan ölçü yok.";return;}
    pushHist();notes=nn;commit();
    inf.textContent=fx.length+" notanın süresi ölçüye sığacak şekilde kısaltıldı ("+fx.join(", ")+". ölçü). Ölçülerde boş kalan yerleri kontrol edin. · "+inf.textContent;
  });
  var pinchT=0;
  function isLand(){try{return window.matchMedia("(orientation:landscape) and (max-height:520px)").matches;}catch(e){return false;}}
  function landW(){
    var tb=(typeof tbar!=="undefined"&&tbar)?tbar.offsetHeight:38,kb=(typeof kbdEl!=="undefined"&&kbdEl)?kbdEl.offsetHeight:90,
        avail=window.innerHeight-tb-kb-14;
    var w=Math.round(720*Math.max(90,avail)/ROW),cw=ed.parentNode&&ed.parentNode.clientWidth;
    return Math.max(320,cw>0?Math.min(w,cw):w);
  }
  function zget(){var z=isLand()?zml:zm;return z>0?z:Math.round(ed.getBoundingClientRect().width/720*100);}
  function applyZoom(){
    var zv=document.getElementById("zmv");
    if(isLand()){
      if(zml>0){ed.style.width=Math.round(720*zml/100)+"px";zv.textContent="%"+zml;}
      else{ed.style.width=landW()+"px";zv.textContent="yatayda otomatik";}
    }else if(zm>0){ed.style.width=Math.round(720*zm/100)+"px";zv.textContent="%"+zm;}
    else{ed.style.width="100%";zv.textContent="ekrana sığ";}
    ed.style.maxWidth="none";
  }
  function zoomHud(t){
    var h=document.getElementById("zhud");if(!h)return;
    h.textContent=t;h.hidden=false;clearTimeout(zoomHud.t);zoomHud.t=setTimeout(function(){h.hidden=true;},900);
  }
  function zoomAt(nz,cx,cy,fx,fy){
    nz=Math.max(40,Math.min(250,nz));
    if(isLand()){if(nz!==zml){zml=nz;applyZoom();}}else if(nz!==zm){zm=nz;applyZoom();}
    var wrap=ed.parentNode,r2=ed.getBoundingClientRect();
    wrap.scrollLeft+=(r2.left+fx*r2.width)-cx;
    window.scrollBy(0,(r2.top+fy*r2.height)-cy);
    zoomHud("%"+(isLand()?zml:zm));
  }
  (function(){
/* ==[ÖZELLİK: nota şekli seçimi · Claude]== */
    (function(){var g=document.getElementById("nstyG");if(!g)return;
      function build(){var h='<details class="nstd"><summary><span class="nstp">'+nstPrev(NHS)+'</span><b>'+NS[NHS].n+'</b></summary><div class="nstl" role="radiogroup" aria-label="Nota stili">',k;
        for(k=0;k<NS.length;k++)h+='<button type="button" class="nstr'+(k===NHS?' on':'')+'" role="radio" aria-checked="'+(k===NHS)+'" data-k="'+k+'"><span class="nstp">'+nstPrev(k)+'</span><b>'+NS[k].n+'</b></button>';
        g.innerHTML=h+'</div></details>';}
      build();
      g.addEventListener("click",function(e){var b=e.target.closest("button[data-k]");if(!b)return;NHS=+b.getAttribute("data-k");
        try{localStorage.setItem("nd-nsty-v1",String(NHS));}catch(e2){}
        nstApply();build();draw();});})();
    /* ==[/ÖZELLİK: nota şekli seçimi]== */
    var sel=document.getElementById("mpl"),wrap=ed.parentNode,st=null;
    sel.value=String(mpl);applyZoom();
    sel.addEventListener("change",function(){mpl=+sel.value;commit();});
    document.getElementById("zfit").addEventListener("click",function(){if(isLand())zml=0;else zm=0;applyZoom();save();zoomHud(isLand()?"otomatik sığdırıldı":"ekrana sığdırıldı");});
    function dist(t){var dx=t[0].clientX-t[1].clientX,dy=t[0].clientY-t[1].clientY;return Math.sqrt(dx*dx+dy*dy);}
    function mid(t){return {x:(t[0].clientX+t[1].clientX)/2,y:(t[0].clientY+t[1].clientY)/2};}
    wrap.addEventListener("touchstart",function(e){
      if(e.touches.length===2){
        var r=ed.getBoundingClientRect(),m=mid(e.touches);
        st={d:dist(e.touches)||1,z:zget(),fx:(m.x-r.left)/r.width,fy:(m.y-r.top)/r.height};
        pinchT=Date.now()+600;
      }
    },{passive:true});
    wrap.addEventListener("touchmove",function(e){
      if(!st||e.touches.length!==2)return;
      e.preventDefault();pinchT=Date.now()+600;
      var m=mid(e.touches);
      zoomAt(Math.round(st.z*dist(e.touches)/st.d/5)*5,m.x,m.y,st.fx,st.fy);
    },{passive:false});
    function end(e){if(e.touches.length<2&&st){st=null;pinchT=Date.now()+350;save();}}
    wrap.addEventListener("touchend",end);wrap.addEventListener("touchcancel",end);
    wrap.addEventListener("wheel",function(e){
      if(!e.ctrlKey)return;
      e.preventDefault();
      var r=ed.getBoundingClientRect(),z0=zget();
      zoomAt(Math.round(z0*(e.deltaY<0?1.08:0.93)),e.clientX,e.clientY,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
      clearTimeout(zoomAt.t);zoomAt.t=setTimeout(save,400);
    },{passive:false});
  })();
  (function(){
    var f=function(){placeChips();applyZoom();if(typeof setKb==="function")setKb();};
    try{var mq=window.matchMedia("(orientation:landscape) and (max-height:520px)");if(mq.addEventListener)mq.addEventListener("change",f);else if(mq.addListener)mq.addListener(f);}catch(e){}
    window.addEventListener("resize",f);
  })();
  function curUpd(){var e=document.getElementById("curTxt");if(e)e.textContent=(insAt>=0&&insAt<notes.length)?"Ekleme: "+(insAt+1)+". notadan önce":"Ekleme: sonda";}
  function curSet(on){
    curMode=on;document.getElementById("curBtn").setAttribute("aria-pressed",on?"true":"false");document.getElementById("kbd").classList.toggle("cur",on);
    if(on){if(selMode)selExit();if(delMode)delSet(0);
      inf.textContent="İmleç açık: notaların arasına dokunarak ekleme noktasını seçin. Eklenen nota imlecin yerine girer.";}
    draw();
  }
  document.getElementById("curBtn").addEventListener("click",function(){curSet(!curMode);});
  (function(){
    function tgt(){
      var ti;
      if(!notes.length){inf.textContent="Önce nota yazın; işaret ölçünün notasına bağlanır.";return null;}
      if(selMode&&selA>=0)ti=selA;
      else if(insAt>=0&&insAt<notes.length)ti=Math.max(0,insAt-1);
      else ti=notes.length-1;
      return LAY.meas[LAY.pos[ti].m]||null;
    }
    function act(id,fn,msgOn,msgOff){
      document.getElementById(id).addEventListener("click",function(){
        var m=tgt();if(!m)return;
        var mo=document.getElementById("more");if(mo)mo.open=false;
        if(!m.n){inf.textContent="Bu ölçüde henüz nota yok.";return;}
        var keepSel=selMode,on;pushHist();on=fn(m);if(keepSel)selKeep=true;commit();
        var mn=LAY.pos[m.i0].m+1;
        inf.textContent=(on?msgOn:msgOff)+": "+mn+". ölçü. · "+inf.textContent;
      });
    }
    act("rpS",function(m){var o=notes[m.i0];if(o.rs){delete o.rs;return false;}o.rs=1;return true;},"Tekrar başı eklendi","Tekrar başı kaldırıldı");
    act("rpE",function(m){var o=notes[m.i0+m.n-1];if(o.re){delete o.re;return false;}o.re=1;return true;},"Tekrar sonu eklendi","Tekrar sonu kaldırıldı");
    act("mSg",function(m){var o=notes[m.i0];if(o.sg){delete o.sg;return false;}o.sg=1;return true;},"Segno eklendi","Segno kaldırıldı");
    act("mSe",function(m){var o=notes[m.i0+m.n-1];if(o.se){delete o.se;return false;}o.se=1;return true;},"Segno (ölçü sonu) eklendi","Segno (ölçü sonu) kaldırıldı");
    act("mFn",function(m){var o=notes[m.i0+m.n-1];if(o.fn){delete o.fn;return false;}o.fn=1;return true;},"Fine eklendi","Fine kaldırıldı");
    act("mDc",function(m){var o=notes[m.i0+m.n-1];if(o.dc){delete o.dc;return false;}o.dc=1;delete o.ds;return true;},"D.C. eklendi","D.C. kaldırıldı");
    act("mDs",function(m){var o=notes[m.i0+m.n-1];if(o.ds){delete o.ds;return false;}o.ds=1;delete o.dc;if(!notes.some(function(x){return x.sg;}))inf.textContent="Segno yok: D.S. şimdilik başa döner. Önce bir ölçüye Segno ekleyin.";return true;},"D.S. eklendi","D.S. kaldırıldı");
/* ==[ÖZELLİK: ölçü değişimi / serbest ölçü · Claude]== */
    (function(){var sl=document.getElementById("bmSel");sl.addEventListener("change",function(){
      var v=sl.value;sl.value="";if(!v)return;var m=tgt();if(!m)return;var mo=document.getElementById("more");if(mo)mo.open=false;
      if(!m.n){inf.textContent="Bu ölçüde henüz nota yok.";return;}
      pushHist();var o=notes[m.i0];if(v==="x"){delete o.bm;}else o.bm=v;commit();
      inf.textContent=(v==="x"?"Ölçü değişimi kaldırıldı":"Bu ölçüden itibaren: "+(v==="s"?"serbest":v))+" · "+inf.textContent;});
    document.getElementById("bmEnd").addEventListener("click",function(){
      var ti;if(!notes.length)return;
      if(selMode&&selA>=0)ti=selB>=0?selB:selA;else if(insAt>0&&insAt<=notes.length)ti=insAt-1;else ti=notes.length-1;
      var mo=document.getElementById("more");if(mo)mo.open=false;
      pushHist();if(notes[ti].be)delete notes[ti].be;else notes[ti].be=1;commit();
      inf.textContent="Serbest ölçü sonu "+(notes[ti]&&notes[ti].be?"eklendi":"kaldırıldı")+" ("+(ti+1)+". nota). Yalnızca serbest ölçüde işe yarar. · "+inf.textContent;});})();
    /* ==[/ÖZELLİK: ölçü değişimi]== */
    act("mB1",function(m){var o=notes[m.i0+m.n-1];if(o.bl===1){delete o.bl;return false;}o.bl=1;return true;},"Çift çizgi eklendi","Çift çizgi kaldırıldı");
    act("mB2",function(m){var o=notes[m.i0+m.n-1];if(o.bl===2){delete o.bl;return false;}o.bl=2;return true;},"Bitiş çizgisi eklendi","Bitiş çizgisi kaldırıldı");
    document.getElementById("mFe").addEventListener("click",function(){
      var ti,mo=document.getElementById("more");if(mo)mo.open=false;
      if(!notes.length){inf.textContent="Önce nota yazın.";return;}
      if(selMode&&selA>=0)ti=selA;else if(insAt>=0&&insAt<notes.length)ti=Math.max(0,insAt-1);else ti=notes.length-1;
      var keepSel=selMode,o=notes[ti],on=!o.fe;pushHist();if(on)o.fe=1;else delete o.fe;if(keepSel)selKeep=true;commit();
      inf.textContent=(on?"Fermata eklendi":"Fermata kaldırıldı")+": "+(ti+1)+". nota. · "+inf.textContent;
    });
    /* ==[ÖZELLİK: staccato, nefes, yay (düğmeler) · Claude]== */
    (function(){
      function rng(){var a,b,mo=document.getElementById("more");if(mo)mo.open=false;
        if(!notes.length){inf.textContent="Önce nota yazın.";return null;}
        if(selMode&&selA>=0){a=selA;b=selB>=0?Math.max(selA,selB):selA;if(selB>=0)a=Math.min(selA,selB);}
        else if(insAt>=0&&insAt<notes.length){a=b=Math.max(0,insAt-1);}else a=b=notes.length-1;
        return [a,b];}
      function tog(fld,txt){var r=rng();if(!r)return;var any=false,i;for(i=r[0];i<=r[1];i++)if(notes[i].r!==1||fld==="nf")if(!notes[i][fld]){any=true;break;}
        var keepSel=selMode;pushHist();for(i=r[0];i<=r[1];i++){if(notes[i].r===1&&fld!=="nf")continue;if(any)notes[i][fld]=1;else delete notes[i][fld];}if(keepSel)selKeep=true;commit();
        inf.textContent=txt+(any?" eklendi":" kaldırıldı")+": "+(r[0]+1)+(r[1]>r[0]?"–"+(r[1]+1):"")+". nota. · "+inf.textContent;}
      document.getElementById("mSt").addEventListener("click",function(){tog("stc","Staccato");});
      document.getElementById("mNf").addEventListener("click",function(){tog("nf","Nefes işareti");});
      document.getElementById("mSy").addEventListener("click",function(){
        var r=rng();if(!r)return;var i,a=r[0],b=r[1];
        if(a===b){if(b>=notes.length-1){inf.textContent="Yay için bir sonraki nota gerekli; birden çok nota seçerseniz yay hepsini kapsar. · "+inf.textContent;return;}b=a+1;}
        var any=false;for(i=a;i<b;i++)if(!notes[i].sy){any=true;break;}
        var keepSel=selMode;pushHist();for(i=a;i<b;i++){if(any)notes[i].sy=1;else delete notes[i].sy;}if(keepSel)selKeep=true;commit();
        inf.textContent="Yay "+(any?"eklendi":"kaldırıldı")+": "+(a+1)+"–"+(b+1)+". nota. · "+inf.textContent;});
      document.getElementById("dySel").addEventListener("change",function(){
        var sl=this,v=sl.value;sl.value="";if(!v)return;var r=rng();if(!r)return;var i,keepSel=selMode;
        pushHist();for(i=r[0];i<=r[0];i++){if(v==="x")delete notes[i].dy;else notes[i].dy=v;}if(keepSel)selKeep=true;commit();
        inf.textContent=(v==="x"?"Dinamik kaldırıldı":"Dinamik: "+v)+" ("+(r[0]+1)+". nota) · "+inf.textContent;});
      document.getElementById("mSd").addEventListener("click",function(){
        var r=rng();if(!r)return;var i,a=r[0],b=r[1],f=-1;
        if(a===b){b=Math.min(a+1,notes.length-1);while(a>0&&notes[a-1].sy&&!notes[a].sy)a--;}
        for(i=a;i<=b;i++)if(notes[i].sy){f=i;break;}
        if(f<0){inf.textContent="Seçili notalarda yay yok. Önce “Yay (legato)” ekleyin. · "+inf.textContent;return;}
        var nv=notes[f].sy===1?2:(notes[f].sy===2?3:1),j;
        /* aynı yayın bütün notaları */
        var s0=f,e0=f;while(s0>0&&notes[s0-1].sy)s0--;while(e0<notes.length-1&&notes[e0].sy)e0++;
        var keepSel=selMode;pushHist();for(j=s0;j<e0;j++)if(notes[j].sy)notes[j].sy=nv;if(keepSel)selKeep=true;commit();
        inf.textContent="Yay yönü: "+(nv===1?"otomatik":nv===2?"üstte":"altta")+" · "+inf.textContent;});
    })();
    /* ==[/ÖZELLİK: staccato, nefes, yay (düğmeler)]== */
    [1,2].forEach(function(n){act("vo"+n,function(m){var o=notes[m.i0];if(o.v===n){delete o.v;return false;}o.v=n;return true;},n+". kapı eklendi",n+". kapı kaldırıldı");});
  })();
