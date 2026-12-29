  /* ==[ÖZELLİK: kaynak şeridi (PDF/fotoğraf yan yana) + kontrol atlama · Claude]==
     Yazım ekranında, porteyle aynı ekranda kaynak PDF/resmi gösterir. Dosya tarayıcıda (IndexedDB) saklanır. */
  (function(){
    var PDFJS="https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js",PDFW="https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
    var pane=null,vp=null,inner=null,cv=null,img=null,doc=null,imgUrl=null,page=1,pages=1,zoom=1,rot=0,bri=100,con=100,hgt=0,st=null,rtimer=0,SK="nd-src-ui";
    function $s(i){return document.getElementById(i);}
    function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
    function loadScript(src){return new Promise(function(ok,no){var s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=function(){no(new Error("Kütüphane yüklenemedi"));};document.head.appendChild(s);});}
    function pdfLib(){if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);return loadScript(PDFJS).then(function(){window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDFW;return window.pdfjsLib;});}
    /* ---- IndexedDB: son kaynak dosyası ---- */
    function idb(fn){
      try{var q=indexedDB.open("nd-src",1);q.onupgradeneeded=function(){q.result.createObjectStore("f");};q.onsuccess=function(){try{fn(q.result);}catch(e){}};q.onerror=function(){};}catch(e){}
    }
    function idbPut(blob,name){idb(function(d){var t=d.transaction("f","readwrite");t.objectStore("f").put({b:blob,n:name},"son");});}
    function idbGet(cb){idb(function(d){var r=d.transaction("f").objectStore("f").get("son");r.onsuccess=function(){cb(r.result||null);};r.onerror=function(){cb(null);};});}
    function msg(t){var m=$s("srcMsg");if(m)m.textContent=t||"";}
    function build(){
      if(pane)return;
      pane=document.createElement("div");pane.id="srcPane";pane.className="srcpane";pane.hidden=true;
      pane.innerHTML='<div class="srctb">'+
        '<label class="btn srcb" title="PDF veya fotoğraf seç">Dosya<input type="file" id="srcFile" accept="application/pdf,image/*" hidden></label>'+
        '<button type="button" class="btn srcb" id="srcPv" aria-label="Önceki sayfa">◀</button><span id="srcPg" class="srcpg">–</span><button type="button" class="btn srcb" id="srcNx" aria-label="Sonraki sayfa">▶</button>'+
        '<button type="button" class="btn srcb" id="srcZm" aria-label="Uzaklaştır">−</button><button type="button" class="btn srcb" id="srcZp" aria-label="Yakınlaştır">+</button>'+
        '<button type="button" class="btn srcb" id="srcAd" aria-expanded="false">Ayar ▾</button>'+
        '<button type="button" class="btn srcb srcw" id="srcNext" title="Yapay zekâ okumasında şüpheli işaretlenen sonraki notaya git">⚠ Kontrol</button>'+
        '<button type="button" class="btn srcb" id="srcOk" title="İmleçteki sarı alanı onayla">✓ Tamam</button>'+
        '<button type="button" class="btn srcb" id="srcX" aria-label="Kaynağı kapat">✕</button></div>'+
        '<div class="srcadv" id="srcAdv" hidden><label>Eğrilik <input type="range" id="srcRot" min="-15" max="15" step="0.1" value="0"><b id="srcRotV">0°</b></label>'+
        '<label>Parlaklık <input type="range" id="srcBri" min="60" max="160" step="2" value="100"></label>'+
        '<label>Karşıtlık <input type="range" id="srcCon" min="60" max="220" step="4" value="100"></label><button type="button" class="btn srcb" id="srcRst">Sıfırla</button></div>'+
        '<div class="srcvp" id="srcVp" tabindex="0"><div class="srcin" id="srcIn"><canvas id="srcCv"></canvas><img id="srcIm" alt="Kaynak" hidden></div><div class="srcempty" id="srcEmpty">Kaynak PDF veya fotoğrafı seçmek için “Dosya” düğmesine basın.</div></div>'+
        '<div class="srcgrip" id="srcGrip" role="separator" aria-label="Şerit yüksekliği" title="Yüksekliği sürükleyerek değiştirin"><i></i></div><p class="srcmsg" id="srcMsg" aria-live="polite"></p>';
      var wrap=ed.parentNode;wrap.parentNode.insertBefore(pane,wrap);
      vp=$s("srcVp");inner=$s("srcIn");cv=$s("srcCv");img=$s("srcIm");
      hgt=+ls(SK+"-h")||0;applyH();
      $s("srcFile").addEventListener("change",function(){var f=this.files&&this.files[0];if(f){idbPut(f,f.name);openFile(f);}this.value="";});
      $s("srcPv").addEventListener("click",function(){go(page-1);});
      $s("srcNx").addEventListener("click",function(){go(page+1);});
      $s("srcZm").addEventListener("click",function(){setZoom(zoom/1.25);});
      $s("srcZp").addEventListener("click",function(){setZoom(zoom*1.25);});
      $s("srcAd").addEventListener("click",function(){var a=$s("srcAdv");a.hidden=!a.hidden;this.setAttribute("aria-expanded",a.hidden?"false":"true");});
      $s("srcRot").addEventListener("input",function(){rot=+this.value;fx();});
      $s("srcBri").addEventListener("input",function(){bri=+this.value;fx();});
      $s("srcCon").addEventListener("input",function(){con=+this.value;fx();});
      $s("srcRst").addEventListener("click",function(){rot=0;bri=100;con=100;$s("srcRot").value=0;$s("srcBri").value=100;$s("srcCon").value=100;fx();});
      $s("srcX").addEventListener("click",function(){show(false);});
      $s("srcNext").addEventListener("click",nextFlag);
      $s("srcOk").addEventListener("click",okFlag);
      /* sürükleyerek kaydır (fare) + iki parmakla yakınlaştır */
      var drag=null,pt={},pd0=0,pz0=1;
      vp.addEventListener("pointerdown",function(e){
        pt[e.pointerId]=[e.clientX,e.clientY];
        var ks=Object.keys(pt);
        if(ks.length===2){var a=pt[ks[0]],b=pt[ks[1]];pd0=Math.hypot(a[0]-b[0],a[1]-b[1]);pz0=zoom;drag=null;}
        else if(e.pointerType==="mouse"){drag={x:e.clientX,y:e.clientY,l:vp.scrollLeft,t:vp.scrollTop};vp.setPointerCapture(e.pointerId);}
      });
      vp.addEventListener("pointermove",function(e){
        if(pt[e.pointerId])pt[e.pointerId]=[e.clientX,e.clientY];
        var ks=Object.keys(pt);
        if(ks.length===2&&pd0>0){var a=pt[ks[0]],b=pt[ks[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);zoomPrev(pz0*d/pd0);return;}
        if(drag){vp.scrollLeft=drag.l-(e.clientX-drag.x);vp.scrollTop=drag.t-(e.clientY-drag.y);}
      });
      function up(e){var had=Object.keys(pt).length===2;delete pt[e.pointerId];drag=null;if(had&&pd0>0){pd0=0;setZoom(zoomP);}}
      vp.addEventListener("pointerup",up);vp.addEventListener("pointercancel",up);
      vp.addEventListener("wheel",function(e){if(e.ctrlKey){e.preventDefault();setZoom(zoom*(e.deltaY<0?1.1:1/1.1));}},{passive:false});
      vp.style.touchAction="pan-x pan-y";
      /* yükseklik tutamağı */
      var g=$s("srcGrip"),gy=0,gh=0;
      g.addEventListener("pointerdown",function(e){gy=e.clientY;gh=vp.getBoundingClientRect().height;g.setPointerCapture(e.pointerId);e.preventDefault();});
      g.addEventListener("pointermove",function(e){if(!g.hasPointerCapture(e.pointerId))return;hgt=Math.max(90,Math.min(window.innerHeight*0.7,gh+e.clientY-gy));applyH();});
      g.addEventListener("pointerup",function(e){try{g.releasePointerCapture(e.pointerId);}catch(x){}ls(SK+"-h",String(Math.round(hgt)));});
      g.style.touchAction="none";
      var rs;window.addEventListener("resize",function(){clearTimeout(rs);rs=setTimeout(function(){if(pane&&!pane.hidden)render();},250);});
    }
    var zoomP=1;
    function zoomPrev(z){zoomP=Math.max(.4,Math.min(5,z));inner.style.width=(zoomP*100)+"%";if(img&&!img.hidden)img.style.width="100%";}
    function applyH(){if(vp)vp.style.height=(hgt||Math.round(Math.max(120,window.innerHeight*0.28)))+"px";}
    function fx(){
      if(!inner)return;
      inner.style.transform="rotate("+rot+"deg)";
      inner.style.filter="brightness("+bri+"%) contrast("+con+"%)";
      var v=$s("srcRotV");if(v)v.textContent=rot.toFixed(1)+"°";
    }
    function setZoom(z){zoom=zoomP=Math.max(.4,Math.min(5,z));inner.style.width=(zoom*100)+"%";clearTimeout(rtimer);rtimer=setTimeout(render,120);}
    function go(n){if(n<1||n>pages)return;page=n;vp.scrollTop=0;render();}
    function pgTxt(){var e=$s("srcPg");if(e)e.textContent=doc||imgUrl?(page+"/"+pages):"–";}
    function render(){
      if(!pane)return;pgTxt();
      var has=!!(doc||imgUrl);$s("srcEmpty").hidden=has;inner.style.display=has?"":"none";
      if(!has)return;
      if(imgUrl){cv.hidden=true;img.hidden=false;img.style.width="100%";fx();return;}
      img.hidden=true;cv.hidden=false;
      var w=Math.max(200,vp.clientWidth)*zoom,dpr=Math.min(2,window.devicePixelRatio||1);
      doc.getPage(page).then(function(pg){
        var v0=pg.getViewport({scale:1}),sc=Math.min(4,(w*dpr)/v0.width),v=pg.getViewport({scale:sc});
        var c=document.createElement("canvas");c.width=Math.round(v.width);c.height=Math.round(v.height);
        var cx=c.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,c.width,c.height);
        return pg.render({canvasContext:cx,viewport:v}).promise.then(function(){cv.width=c.width;cv.height=c.height;cv.getContext("2d").drawImage(c,0,0);cv.style.width="100%";cv.style.height="auto";fx();});
      }).catch(function(e){msg("Sayfa çizilemedi: "+(e&&e.message||e));});
    }
    function openFile(f){
      build();msg("Kaynak açılıyor…");
      if(imgUrl){URL.revokeObjectURL(imgUrl);imgUrl=null;}doc=null;page=1;pages=1;
      if(/\.pdf$/i.test(f.name||"")||f.type==="application/pdf"){
        pdfLib().then(function(L){return f.arrayBuffer().then(function(b){return L.getDocument({data:b}).promise;});}).then(function(d){
          doc=d;pages=d.numPages;msg(f.name+" · "+pages+" sayfa");render();
        }).catch(function(e){msg("PDF açılamadı: "+(e&&e.message||e));});
      }else if(/^image\//.test(f.type)){
        imgUrl=URL.createObjectURL(f);img.onload=function(){render();};img.src=imgUrl;pages=1;msg(f.name);render();
      }else msg("PDF veya resim seçin.");
    }
    function show(on){
      build();pane.hidden=!on;
      var b=$s("chSrc");if(b)b.setAttribute("aria-pressed",on?"true":"false");
      if(on){applyH();render();if(!doc&&!imgUrl)idbGet(function(r){if(r&&r.b){var f=r.b;try{f=new File([r.b],r.n||"kaynak",{type:r.b.type});}catch(e){}openFile(f);}});}
    }
    /* ---- şüpheli (sarı) notalar ---- */
    function flags(){var a=[],i;for(i=0;i<notes.length;i++)if(notes[i].s)a.push(i);return a;}
    function nextFlag(){
      var f=flags(),c,i,k=-1;
      if(!f.length){msg("İşaretli (sarı) şüpheli nota yok.");return;}
      c=(selA>=0?selA:(insAt>=0?insAt:-1));
      for(i=0;i<f.length;i++)if(f[i]>c&&!(f[i]-1===c)){k=f[i];break;}
      if(k<0)k=f[0];
      /* aynı sarı grubun başına git */
      while(k>0&&notes[k-1].s)k--;
      insAt=k;selA=selB=selAnc=-1;draw();
      var n=f.length;msg("⚠ "+n+" nota kontrol bekliyor. Yazdığınızla kaynağı karşılaştırın; doğruysa ✓ Tamam.");
      try{scrollCur();}catch(e){}
    }
    function okFlag(){
      var i=insAt>=0&&insAt<notes.length?insAt:-1;
      if(i<0||!notes[i].s){var f=flags();if(!f.length){msg("İşaretli nota yok.");return;}i=f[0];}
      var a=i,b=i;while(a>0&&notes[a-1].s)a--;while(b<notes.length-1&&notes[b+1].s)b++;
      pushHist();for(i=a;i<=b;i++)delete notes[i].s;
      insAt=b+1<notes.length?b+1:-1;commit();
      var left=flags().length;msg(left?("Onaylandı. Kalan: "+left+" nota."):"Tüm işaretler onaylandı.");
      if(left)nextFlag();
    }
    var chk=function(){var b=$s("srcNext");if(b)b.hidden=!flags().length&&!(pane&&!pane.hidden&&0);};
    /* sohbet çubuğuna düğme */
    (function(){
      var b=document.getElementById("chSrc"),b2=document.getElementById("kbSrc");
      if(b)b.addEventListener("click",function(){build();show(pane.hidden);});
      if(b2)b2.addEventListener("click",function(){build();show(pane.hidden);var m=document.getElementById("more");if(m)m.open=false;});
    })();
  })();
  /* ==[/ÖZELLİK: kaynak şeridi]== */
