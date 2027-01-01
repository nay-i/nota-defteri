  /* ==[ÖZELLİK: söz (güfte) düzenleyici · otomatik hece · Claude]== */
  /* Sözler notaların .w (hece) ve .wh (hece devam ediyor, “-”) alanlarında durur. Bu bölüm: Türkçe hece ayırma,
     imleçten başlayarak dağıtma ve her notanın altındaki heceyi kutuyla düzeltme / sözü kaydırma. */
  var LYR_V="aeıioöuüâîûAEIİOÖUÜÂÎÛ";
  function lyrSyllabify(w){
    /* Türkçe: ünlü sayısı kadar hece; ünlüler arasında 1 ünsüz → ünsüz sonraki heceye; 2 ünsüz → biri öncekine; 3 → ikisi öncekine */
    var out=[],i,v=[],c,a,b,cut,start=0,m;
    w=w.replace(/[-_]/g,"");
    if(!w)return out;
    for(i=0;i<w.length;i++)if(LYR_V.indexOf(w[i])>=0)v.push(i);
    if(v.length<2)return [w];
    for(m=0;m<v.length-1;m++){
      a=v[m];b=v[m+1];c=b-a-1;
      cut=c===0?a+1:(c===1?a+1:(c===2?a+2:a+3));
      out.push(w.slice(start,cut));start=cut;
    }
    out.push(w.slice(start));
    return out;
  }
  function lyrTargets(){var a=[],i;for(i=0;i<notes.length;i++)if(notes[i].r!==1&&!(i>0&&tied(i-1)))a.push(i);return a;}
  /* Kıtalar: 1. kıta o.w/o.wh, 2. kıta o.w2/o.wh2, 3. kıta o.w3/o.wh3 */
  function lyW(o,v){return v===1?o.w:o["w"+v];}
  function lyH(o,v){return v===1?o.wh:o["wh"+v];}
  function lyDel(o,v){if(v===1){delete o.w;delete o.wh;}else{delete o["w"+v];delete o["wh"+v];}}
  function lySet(o,v,w,h){lyDel(o,v);if(!w)return;if(v===1){o.w=w;if(h)o.wh=1;}else{o["w"+v]=w;if(h)o["wh"+v]=1;}}
  function lyCopy(a,b,v){lyDel(a,v);if(lyW(b,v))lySet(a,v,lyW(b,v),lyH(b,v));}
  function lyMaxV(){var m=1,i,o,v;for(i=0;i<notes.length;i++){o=notes[i];for(v=5;v>m;v--)if(o["w"+v]){m=v;break;}}return m;}
  /* ==[ÖZELLİK: söz cetveli · doğrudan portede hece yazma, yapıştırma, kaydırma · Claude]== */
  var lyOn=false,lyAt=-1,lyVv=1,LYN=5,lyWant=false;
  function lySync(){["chLy","kbLy"].forEach(function(i){var b=document.getElementById(i);if(b)b.setAttribute("aria-pressed",lyOn?"true":"false");});}
  function lyLines(){return lyOn?Math.min(LYN,Math.max(lyMaxV(),lyVv,2)):lyMaxV();}
  function lyrTextV(o,v){var w=lyW(o,v);return w?w+(lyH(o,v)?"-":""):"";}
  function lyGeom(i,v){
    var tg=lyrTargets(),q=tg.indexOf(i),pc=LAY.pos[i],dmin=60;
    [tg[q-1],tg[q+1]].forEach(function(nj){if(nj===undefined)return;var nb=LAY.pos[nj];if(nb.r===pc.r)dmin=Math.min(dmin,Math.abs(nb.x-pc.x));});
    var w=Math.max(18,Math.min(46,dmin-3));
    return {x:pc.x-w/2,y:Y0+pc.r*ROW+lyB(pc.r)+(v-1)*16-12,w:w};
  }
  function lyPlace(){
    var tg=lyrTargets(),g,fo,inp,o;
    lyBarUi();
    if(!tg.length)return;
    if(tg.indexOf(lyAt)<0)lyAt=tg[0];
    if(!LAY.pos[lyAt])return;
    g=lyGeom(lyAt,lyVv);o=notes[lyAt];
    fo=document.createElementNS("http://www.w3.org/2000/svg","foreignObject");
    fo.setAttribute("x",g.x);fo.setAttribute("y",g.y);fo.setAttribute("width",Math.max(g.w,34));fo.setAttribute("height",16);
    inp=document.createElement("input");inp.type="text";inp.id="lyIn";inp.maxLength=26;inp.autocomplete="off";
    inp.setAttribute("aria-label",lyVv+". kıta sözü");
    inp.name="soz-hece-"+lyAt+"-"+lyVv;inp.setAttribute("autocomplete","off");inp.setAttribute("autocorrect","off");inp.setAttribute("autocapitalize","off");inp.spellcheck=false;
    inp.setAttribute("enterkeyhint","next");inp.setAttribute("inputmode","text");
    ["data-lpignore","data-1p-ignore","data-bwignore","data-form-type"].forEach(function(n){inp.setAttribute(n,n==="data-form-type"?"other":"true");});
    inp.setAttribute("style","width:100%;height:16px;box-sizing:border-box;padding:0 1px;margin:0;border:0;outline:0;background:rgba(255,248,210,.95);color:#111;text-align:center;font:14px system-ui,sans-serif");
    inp.value=lyrTextV(o,lyVv);
    ["pointerdown","mousedown","touchstart","click","dblclick"].forEach(function(n){inp.addEventListener(n,function(e){e.stopPropagation();});});
    inp.addEventListener("keydown",lyKey);
    fo.appendChild(inp);ed.appendChild(fo);
    if(lyWant){try{inp.focus();inp.select();}catch(e){}}
    setTimeout(function(){if(lyOn)inf.textContent="Söz cetveli ("+lyVv+". kıta): Tab/Enter sonraki · Shift+Tab önceki · ←→ nota · ↑↓ kıta · Alt+←→ sözü kaydır · sonuna “-” hece devamı · sağ tık/uzun basma: yapıştır · Esc çık";},0);
  }
  /* kutudaki yazıyı nota verisine işler (çizmeden); değiştiyse true */
  function lyFlush(){
    var inp=document.getElementById("lyIn"),i=lyAt,v=lyVv,t,wh;
    if(!inp||i<0||!notes[i])return false;
    t=inp.value.trim();wh=/-$/.test(t);t=t.replace(/-+$/,"").slice(0,24);if(t==="_")t="";
    if(t===(lyW(notes[i],v)||"")&&(!t||wh===!!lyH(notes[i],v)))return false;
    pushHist();lySet(notes[i],v,t,wh);return true;
  }
  function lyGo(di,dv){
    lyWant=true;
    var tg=lyrTargets(),q=tg.indexOf(lyAt),ch=lyFlush();
    if(dv)lyVv=Math.max(1,Math.min(LYN,lyVv+dv));
    if(di){q=Math.max(0,Math.min(tg.length-1,q+di));lyAt=tg[q];}
    if(ch)commit();else draw();
  }
  /* bu notadan itibaren sözü bir nota sağa (+1) / sola (-1) kaydır (seçili kıtada) */
  function lyShift(dir){
    var tg=lyrTargets(),q,i,v=lyVv,lost=false,ch=lyFlush();
    if(!tg.length)return;
    q=tg.indexOf(lyAt);if(q<0)return;
    if(!ch)pushHist();
    if(dir>0){
      if(lyW(notes[tg[tg.length-1]],v))lost=true;
      for(i=tg.length-1;i>q;i--)lyCopy(notes[tg[i]],notes[tg[i-1]],v);
      lyDel(notes[tg[q]],v);
    }else{
      for(i=q;i<tg.length-1;i++)lyCopy(notes[tg[i]],notes[tg[i+1]],v);
      lyDel(notes[tg[tg.length-1]],v);
    }
    commit();
    setTimeout(function(){inf.textContent=dir>0?("Söz bu notadan itibaren sağa kaydı."+(lost?" Son hece sığmadığı için silindi (Geri al ile döner).":"")):"Söz bu notadan itibaren sola kaydı; bu notanın hecesi silindi (Geri al ile döner).";},30);
  }
  function lyClearLine(){
    var v=lyVv;lyFlush();pushHist();notes.forEach(function(o){lyDel(o,v);});commit();
    setTimeout(function(){inf.textContent=v+". kıtanın sözleri silindi (Geri al ile döner).";},30);
  }
  /* yapıştırılan metni hecelere bölüp seçili kareden başlayarak yerleştir */
  function lyPasteTo(text,auto){
    var toks=String(text).split(/\s+/).filter(Boolean),syl=[],tg=lyrTargets(),q=tg.indexOf(lyAt),k,n=0,parts,v=lyVv;
    if(q<0)q=0;
    toks.forEach(function(t){
      if(t==="_"){syl.push(null);return;}
      parts=(auto&&t.indexOf("-")<0)?lyrSyllabify(t):t.split("-").filter(function(x){return x!=="";});
      parts.forEach(function(x,ix){syl.push({w:x.slice(0,24),wh:(ix<parts.length-1||/-$/.test(t))?1:0});});
    });
    if(!syl.length)return 0;
    lyFlush();pushHist();
    for(k=0;k<syl.length&&q+k<tg.length;k++){
      if(syl[k]){lySet(notes[tg[q+k]],v,syl[k].w,syl[k].wh);n++;}else lyDel(notes[tg[q+k]],v);
    }
    commit();
    var extra=syl.length-k;
    setTimeout(function(){inf.textContent=n+" hece yerleşti."+(extra>0?" "+extra+" hece sığmadı, daha fazla nota yazın.":"")+" Yanlış karede kaydırma düğmeleriyle düzeltin.";},30);
    return n;
  }
  function lyKey(e){
    var inp=e.target,k=e.key,a=inp.selectionStart,b=inp.selectionEnd,len=inp.value.length,all=(a===0&&b===len&&len>0);
    if(e.altKey&&(k==="ArrowRight"||k==="ArrowLeft")){e.preventDefault();lyShift(k==="ArrowRight"?1:-1);return;}
    if(k==="Tab"){e.preventDefault();lyGo(e.shiftKey?-1:1,0);return;}
    if(k==="Enter"){e.preventDefault();lyGo(1,0);return;}
    if(k==="ArrowUp"){e.preventDefault();lyGo(0,-1);return;}
    if(k==="ArrowDown"){e.preventDefault();lyGo(0,1);return;}
    if(k==="ArrowRight"&&(all||(a===len&&b===len))){e.preventDefault();lyGo(1,0);return;}
    if(k==="ArrowLeft"&&(all||(a===0&&b===0))){e.preventDefault();lyGo(-1,0);return;}
    if(k===" "){e.preventDefault();lyGo(1,0);return;}
    if(k==="-"&&inp.value&&!/-$/.test(inp.value)&&a===len){e.preventDefault();inp.value+="-";lyGo(1,0);return;}
    if(k==="Backspace"&&!inp.value){e.preventDefault();lyGo(-1,0);return;}
    if(k==="Escape"){e.preventDefault();lyOff();return;}
  }
  function lyOff(){var ch=lyFlush();lyOn=false;lySync();lyMenuHide();lyBarUi();if(ch)commit();else draw();}
  function lyOnSet(){
    var tg=lyrTargets(),b=document.getElementById("chLy");
    lyOn=true;lyWant=true;lySync();
    lyAt=(insAt>=0&&tg.indexOf(insAt)>=0)?insAt:(tg[0]===undefined?-1:tg[0]);lyVv=1;draw();
  }
  /* ---- alt şerit (telefon için: Tab/ok tuşu yok) ---- */
  var lyBar=null,lyMenu=null,lyPd=null;
  function mkBtn(par,txt,tip,fn,cls){
    var b=document.createElement("button");b.type="button";b.className="btn lyb"+(cls?" "+cls:"");b.textContent=txt;b.title=tip;b.setAttribute("aria-label",tip);
    b.addEventListener("mousedown",function(e){e.preventDefault();});
    b.addEventListener("click",function(e){e.preventDefault();fn();});
    par.appendChild(b);return b;
  }
  function lyBarUi(){
    var wrap=ed.parentNode,kl;
    if(!lyBar){
      lyBar=document.createElement("div");lyBar.id="lyBar";lyBar.className="lybar";
      kl=document.createElement("span");kl.id="lyKl";kl.className="lykl";lyBar.appendChild(kl);
      mkBtn(lyBar,"◀","Önceki kare",function(){lyGo(-1,0);});
      mkBtn(lyBar,"▶","Sonraki kare",function(){lyGo(1,0);});
      mkBtn(lyBar,"▲","Önceki kıta satırı",function(){lyGo(0,-1);});
      mkBtn(lyBar,"▼","Sonraki kıta satırı",function(){lyGo(0,1);});
      mkBtn(lyBar,"⇠ Sözü sola","Bu notadan itibaren sözü bir nota sola kaydır (Alt+←)",function(){lyShift(-1);});
      mkBtn(lyBar,"Sözü sağa ⇢","Bu notadan itibaren sözü bir nota sağa kaydır (Alt+→)",function(){lyShift(1);});
      mkBtn(lyBar,"Yapıştır","Güfteyi bu kareden başlayarak yerleştir",function(){lyPasteOpen();});
      mkBtn(lyBar,"Satırı sil","Seçili kıta satırının tüm sözlerini sil",function(){lyClearLine();});
      mkBtn(lyBar,"Bitti","Söz yazmayı kapat (Esc)",function(){lyOff();},"primary");
      wrap.parentNode.insertBefore(lyBar,wrap.nextSibling);
    }
    lyBar.hidden=!lyOn;
    kl=document.getElementById("lyKl");if(kl)kl.textContent=lyVv+". kıta";
  }
  /* ---- sağ tık / uzun basma menüsü ve yapıştırma kutusu ---- */
  function lyMenuHide(){if(lyMenu)lyMenu.hidden=true;if(lyPd)lyPd.hidden=true;}
  function lyMenuShow(cx,cy){
    if(!lyMenu){
      lyMenu=document.createElement("div");lyMenu.className="lymenu";lyMenu.hidden=true;
      var it=[["Yapıştır…",lyPasteOpen],["Buradan sağa it",function(){lyShift(1);}],["Buradan sola çek",function(){lyShift(-1);}],["Bu satırı temizle",lyClearLine]];
      it.forEach(function(x){var b=document.createElement("button");b.type="button";b.textContent=x[0];b.addEventListener("click",function(){lyMenu.hidden=true;x[1]();});lyMenu.appendChild(b);});
      document.body.appendChild(lyMenu);
      document.addEventListener("pointerdown",function(e){if(lyMenu&&!lyMenu.hidden&&!lyMenu.contains(e.target))lyMenu.hidden=true;},true);
    }
    lyMenu.hidden=false;
    lyMenu.style.left=Math.max(6,Math.min(window.innerWidth-190,cx))+"px";
    lyMenu.style.top=Math.max(6,Math.min(window.innerHeight-190,cy))+"px";
  }
  function lyPasteOpen(){
    var ta;
    if(!lyPd){
      lyPd=document.createElement("div");lyPd.className="lypd";lyPd.hidden=true;
      lyPd.innerHTML='<div class="lypc"><b>Güfteyi yapıştır</b><p class="zhint">Metni buraya yapıştırın. Seçili kareden başlayarak heceleri notaların altına yerleştirilir. Tire koyduğunuz sözcükler (i-lim) olduğu gibi, diğerleri Türkçe hece kurallarıyla bölünür. Bir notayı atlamak için _ yazın.</p><textarea id="lyPt" name="soz-yapistir" autocomplete="off" autocorrect="off" data-lpignore="true" data-1p-ignore="true" rows="5" spellcheck="false" placeholder="İlim ilim bilmektir…"></textarea><label class="chk"><input type="checkbox" id="lyPa" checked> Heceleri otomatik ayır</label><div class="actions"><button class="btn primary" type="button" id="lyPo">Yerleştir</button><button class="btn" type="button" id="lyPc">Vazgeç</button></div></div>';
      document.body.appendChild(lyPd);
      lyPd.querySelector("#lyPc").addEventListener("click",function(){lyPd.hidden=true;try{var x=document.getElementById("lyIn");if(x)x.focus();}catch(e){}});
      lyPd.querySelector("#lyPo").addEventListener("click",function(){var t=lyPd.querySelector("#lyPt").value;lyPd.hidden=true;lyPasteTo(t,lyPd.querySelector("#lyPa").checked);});
    }
    ta=lyPd.querySelector("#lyPt");ta.value="";lyPd.hidden=false;lyMenu&&(lyMenu.hidden=true);
    try{if(navigator.clipboard&&navigator.clipboard.readText)navigator.clipboard.readText().then(function(t){if(t&&!ta.value)ta.value=t;}).catch(function(){});}catch(e){}
    setTimeout(function(){try{ta.focus();}catch(e){}},30);
  }
  function lyHit(e){
    var r=ed.getBoundingClientRect(),vy=(e.clientY-r.top)*(ed.viewBox.baseVal.height/r.height),vx=(e.clientX-r.left)*(720/r.width),
        row=Math.min(Math.floor(vy/ROW),LAY.rows-1),ly=vy-row*ROW,v,bi=-1,bd=1e9,vv=0;
    for(v=1;v<=lyLines();v++){var y0=Y0+lyB(row)+(v-1)*16-12;if(ly>=y0-2&&ly<=y0+18){vv=v;break;}}
    if(!vv)return null;
    lyrTargets().forEach(function(i){var p=LAY.pos[i];if(p.r!==row)return;var d=Math.abs(vx-p.x);if(d<bd&&d<=26){bd=d;bi=i;}});
    return bi<0?null:{i:bi,v:vv};
  }
  function lySelect(h){
    lyWant=true;
    var ch=lyFlush();lyAt=h.i;lyVv=h.v;
    if(ch)commit();else draw();
  }
  (function(){
    var b=document.getElementById("chLy"),b2=document.getElementById("kbLy"),kb=document.getElementById("kbd"),lt=null,lx=0,ly0=0;
    if(b)b.addEventListener("click",function(){if(lyOn)lyOff();else lyOnSet();});
    if(b2)b2.addEventListener("click",function(){if(lyOn)lyOff();else lyOnSet();});
    /* nota klavyesine basılınca söz kutusu odağı bırakılsın (telefon klavyesi açılmasın) */
    if(kb)kb.addEventListener("pointerdown",function(e){if(e.target.closest&&e.target.closest("#kbLy"))return;lyWant=false;var x=document.getElementById("lyIn");if(x&&document.activeElement===x)x.blur();},true);
    ed.addEventListener("click",function(e){
      if(!lyOn)return;
      e.stopPropagation();
      if(e.target.closest&&e.target.closest("foreignObject"))return;
      var h=lyHit(e);if(h)lySelect(h);
    },true);
    ed.addEventListener("contextmenu",function(e){
      if(!lyOn)return;
      var h=lyHit(e);
      e.preventDefault();e.stopPropagation();
      if(h&&(h.i!==lyAt||h.v!==lyVv)){lySelect(h);}
      lyMenuShow(e.clientX,e.clientY);
    },true);
    ed.addEventListener("touchstart",function(e){
      if(!lyOn||e.touches.length!==1)return;
      var t=e.touches[0];lx=t.clientX;ly0=t.clientY;
      clearTimeout(lt);
      lt=setTimeout(function(){
        var h=lyHit({clientX:lx,clientY:ly0});
        if(h){if(h.i!==lyAt||h.v!==lyVv)lySelect(h);lyMenuShow(lx,ly0);}
      },550);
    },{passive:true,capture:true});
    ["touchend","touchcancel"].forEach(function(n){ed.addEventListener(n,function(){clearTimeout(lt);},{passive:true,capture:true});});
    ed.addEventListener("touchmove",function(e){var t=e.touches[0];if(Math.abs(t.clientX-lx)+Math.abs(t.clientY-ly0)>10)clearTimeout(lt);},{passive:true,capture:true});
  })();
  /* ==[/ÖZELLİK: söz cetveli]== */
