  /* ==[ÖZELLİK: söz (güfte) düzenleyici · otomatik hece · Claude]== */
  /* Sözler notaların .w (hece) ve .wh (hece devam ediyor, “-”) alanlarında durur. Bu bölüm: Türkçe hece ayırma,
     imleçten başlayarak dağıtma ve her notanın altındaki heceyi kutuyla düzeltme / sözü kaydırma. */
  var LYR_V="aeıioöuüâîûAEIİOÖUÜÂÎÛ";
  function lyrAutoOn(){var c=document.getElementById("lyrAuto");return !c||c.checked;}
  function lyrFromIdx(){var s=document.getElementById("lyrFrom");if(!s||s.value!=="1")return 0;return (insAt<0||insAt>=notes.length)?0:insAt;}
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
  function lyrV(){var s=document.getElementById("lyrVs");return s?(+s.value||1):1;}
  function lyW(o,v){return v===1?o.w:o["w"+v];}
  function lyH(o,v){return v===1?o.wh:o["wh"+v];}
  function lyDel(o,v){if(v===1){delete o.w;delete o.wh;}else{delete o["w"+v];delete o["wh"+v];}}
  function lySet(o,v,w,h){lyDel(o,v);if(!w)return;if(v===1){o.w=w;if(h)o.wh=1;}else{o["w"+v]=w;if(h)o["wh"+v]=1;}}
  function lyCopy(a,b,v){lyDel(a,v);if(lyW(b,v))lySet(a,v,lyW(b,v),lyH(b,v));}
  function lyMaxV(){var m=1,i,o;for(i=0;i<notes.length;i++){o=notes[i];if(o.w3){return 3;}if(o.w2)m=2;}return m;}
  function lyrText(o){var v=lyrV(),w=lyW(o,v);return w?w+(lyH(o,v)?"-":""):"";}
  function lyrRefresh(){var b=document.getElementById("lyrBox");if(b&&b.open)lyrRender();}
  var lyrBusy=false;
  function lyrRender(){
    var box=document.getElementById("lyrChips"),tg=lyrTargets(),h,i,old;
    if(!box||lyrBusy)return;
    if(box.contains(document.activeElement)&&document.activeElement.tagName==="INPUT")return;
    box.innerHTML="";
    if(!tg.length){box.textContent="Henüz nota yok.";return;}
    tg.forEach(function(ix,q){
      var o=notes[ix],d=document.createElement("div"),inp=document.createElement("input"),l=document.createElement("button"),r=document.createElement("button"),nm=document.createElement("span");
      d.className="lchip"+(lyW(o,lyrV())?"":" empty")+(insAt===ix?" cur":"");
      nm.className="lcn";nm.textContent=(q+1)+" · "+NM[((o.n%7)+7)%7];
      inp.type="text";inp.value=lyrText(o);inp.maxLength=26;inp.setAttribute("aria-label",(q+1)+". nota sözü");inp.autocomplete="off";
      inp.addEventListener("focus",function(){
        insAt=ix;
        try{draw();if(LAY&&LAY.pos[ix])plFollow(LAY.pos[ix]);}catch(e){}
      });
      inp.addEventListener("change",function(){
        var t=inp.value.trim(),wh=/-$/.test(t);t=t.replace(/-+$/,"").slice(0,24);
        pushHist();
        lySet(notes[ix],lyrV(),t,wh);
        lyrBusy=true;commit();lyrBusy=false;lyrRender();
      });
      l.type="button";l.className="lsh";l.textContent="◀";l.title="Bu notadan itibaren sözü bir nota sola kaydır (bu notanın hecesi silinir)";l.setAttribute("aria-label","Sözü sola kaydır");
      r.type="button";r.className="lsh";r.textContent="▶";r.title="Bu notadan itibaren sözü bir nota sağa kaydır (bu nota sözsüz kalır)";r.setAttribute("aria-label","Sözü sağa kaydır");
      l.addEventListener("click",function(){lyrShift(q,-1);});
      r.addEventListener("click",function(){lyrShift(q,1);});
      d.appendChild(nm);d.appendChild(inp);
      var bb=document.createElement("div");bb.className="lbb";bb.appendChild(l);bb.appendChild(r);d.appendChild(bb);
      box.appendChild(d);
    });
  }
  function lyrShift(q,dir){
    var tg=lyrTargets(),i,v=lyrV(),lost=false,M=document.getElementById("lyrM");
    pushHist();
    if(dir>0){
      if(lyW(notes[tg[tg.length-1]],v))lost=true;
      for(i=tg.length-1;i>q;i--)lyCopy(notes[tg[i]],notes[tg[i-1]],v);
      lyDel(notes[tg[q]],v);
    }else{
      for(i=q;i<tg.length-1;i++)lyCopy(notes[tg[i]],notes[tg[i+1]],v);
      lyDel(notes[tg[tg.length-1]],v);
    }
    commit();lyrRender();
    if(M)M.textContent=dir>0?("Söz "+(q+1)+". notadan itibaren sağa kaydı."+(lost?" Son hece notalara sığmadığı için silindi (Geri al ile döner).":"")):("Söz "+(q+1)+". notadan itibaren sola kaydı; "+(q+1)+". notanın hecesi silindi (Geri al ile döner).");
  }
  (function(){var s=document.getElementById("lyrVs");if(s)s.addEventListener("change",function(){var T=document.getElementById("lyrT");lyrRender();var g=document.getElementById("lyrGet");if(g)g.click();});})();
  (function(){var b=document.getElementById("lyrBox");if(b)b.addEventListener("toggle",function(){if(b.open)lyrRender();});})();
  /* ==[ÖZELLİK: söz cetveli · doğrudan portede hece yazma · Claude]== */
  var lyOn=false,lyAt=-1,lyVv=1;
  function lyLines(){return lyOn?Math.min(3,Math.max(lyMaxV(),lyVv,2)):lyMaxV();}
  function lyGeom(i,v){
    var tg=lyrTargets(),q=tg.indexOf(i),pc=LAY.pos[i],dmin=60;
    [tg[q-1],tg[q+1]].forEach(function(nj){if(nj===undefined)return;var nb=LAY.pos[nj];if(nb.r===pc.r)dmin=Math.min(dmin,Math.abs(nb.x-pc.x));});
    var w=Math.max(18,Math.min(46,dmin-3));
    return {x:pc.x-w/2,y:Y0+pc.r*ROW+46+(v-1)*16-12,w:w};
  }
  function lyPlace(){
    var tg=lyrTargets(),g,fo,inp,o,t0;
    if(!tg.length)return;
    if(tg.indexOf(lyAt)<0)lyAt=tg[0];
    if(!LAY.pos[lyAt])return;
    g=lyGeom(lyAt,lyVv);o=notes[lyAt];
    fo=document.createElementNS("http://www.w3.org/2000/svg","foreignObject");
    fo.setAttribute("x",g.x);fo.setAttribute("y",g.y);fo.setAttribute("width",Math.max(g.w,34));fo.setAttribute("height",16);
    inp=document.createElement("input");inp.type="text";inp.id="lyIn";inp.maxLength=26;inp.autocomplete="off";
    inp.setAttribute("aria-label",lyVv+". kıta sözü");
    inp.setAttribute("style","width:100%;height:16px;box-sizing:border-box;padding:0 1px;margin:0;border:0;outline:0;background:rgba(255,248,210,.95);color:#111;text-align:center;font:14px system-ui,sans-serif");
    inp.value=lyrTextV(o,lyVv);
    ["pointerdown","mousedown","touchstart","click","dblclick"].forEach(function(n){inp.addEventListener(n,function(e){e.stopPropagation();});});
    inp.addEventListener("keydown",lyKey);
    inp.addEventListener("blur",function(){setTimeout(function(){if(lyOn&&document.activeElement!==inp&&!document.getElementById("lyIn"))return;},0);});
    fo.appendChild(inp);ed.appendChild(fo);
    try{inp.focus();inp.select();}catch(e){}
    setTimeout(function(){inf.textContent="Söz cetveli ("+lyVv+". kıta): Tab / Enter sonraki · Shift+Tab önceki · ←→ nota · ↑↓ kıta · sonuna “-” hece devamı · Esc çık";},0);
  }
  function lyrTextV(o,v){var w=lyW(o,v);return w?w+(lyH(o,v)?"-":""):"";}
  function lyGo(di,dv,keep){
    var inp=document.getElementById("lyIn"),i=lyAt,v=lyVv,tg=lyrTargets(),q=tg.indexOf(i),t,wh,cur,changed=false;
    if(inp){
      t=inp.value.trim();wh=/-$/.test(t);t=t.replace(/-+$/,"").slice(0,24);if(t==="_")t="";
      cur=lyW(notes[i],v)||"";
      changed=(t!==cur)||(!!t&&wh!==!!lyH(notes[i],v));
    }
    if(dv){lyVv=Math.max(1,Math.min(3,v+dv));}
    if(di){q=Math.max(0,Math.min(tg.length-1,q+di));lyAt=tg[q];}
    if(changed){pushHist();lySet(notes[i],v,t,wh);commit();}else draw();
  }
  function lyKey(e){
    var inp=e.target,k=e.key,a=inp.selectionStart,b=inp.selectionEnd,len=inp.value.length,all=(a===0&&b===len&&len>0);
    if(k==="Tab"){e.preventDefault();lyGo(e.shiftKey?-1:1,0);return;}
    if(k==="Enter"){e.preventDefault();lyGo(1,0);return;}
    if(k==="ArrowUp"){e.preventDefault();lyGo(0,-1);return;}
    if(k==="ArrowDown"){e.preventDefault();lyGo(0,1);return;}
    if(k==="ArrowRight"&&(all||(a===len&&b===len))){e.preventDefault();lyGo(1,0);return;}
    if(k==="ArrowLeft"&&(all||(a===0&&b===0))){e.preventDefault();lyGo(-1,0);return;}
    if(k===" "){e.preventDefault();lyGo(1,0);return;}
    if(k==="-"&&inp.value&&!/-$/.test(inp.value)&&a===len){e.preventDefault();inp.value+="-";lyGo(1,0);return;}
    if(k==="Backspace"&&!inp.value){e.preventDefault();lyGo(-1,0);return;}
    if(k==="Escape"){e.preventDefault();lyGo(0,0);lySet2(false);return;}
  }
  function lySet2(on){
    var b=document.getElementById("chLy");
    lyOn=on;if(b)b.setAttribute("aria-pressed",on?"true":"false");
    if(on){var tg=lyrTargets();lyAt=(insAt>=0&&tg.indexOf(insAt)>=0)?insAt:(tg[0]===undefined?-1:tg[0]);lyVv=1;}
    draw();
  }
  (function(){
    var b=document.getElementById("chLy");if(b)b.addEventListener("click",function(){lySet2(!lyOn);});
    ed.addEventListener("click",function(e){
      if(!lyOn)return;
      e.stopPropagation();
      if(e.target.closest&&e.target.closest("foreignObject"))return;
      var r=ed.getBoundingClientRect(),vy=(e.clientY-r.top)*(ed.viewBox.baseVal.height/r.height),vx=(e.clientX-r.left)*(720/r.width),
          row=Math.min(Math.floor(vy/ROW),LAY.rows-1),ly=vy-row*ROW,v,bi=-1,bd=1e9,vv=0;
      for(v=1;v<=lyLines();v++){var y0=Y0+46+(v-1)*16-12;if(ly>=y0-2&&ly<=y0+18){vv=v;break;}}
      if(!vv)return;
      lyrTargets().forEach(function(i){var p=LAY.pos[i];if(p.r!==row)return;var d=Math.abs(vx-p.x);if(d<bd&&d<=26){bd=d;bi=i;}});
      if(bi<0)return;
      var inp=document.getElementById("lyIn"),pi=lyAt,pv=lyVv;
      lyAt=bi;lyVv=vv;
      if(inp&&(pi!==bi||pv!==vv)){
        var t=inp.value.trim(),wh=/-$/.test(t);t=t.replace(/-+$/,"").slice(0,24);if(t==="_")t="";
        if(t!==(lyW(notes[pi],pv)||"")||(!!t&&wh!==!!lyH(notes[pi],pv))){pushHist();lySet(notes[pi],pv,t,wh);commit();return;}
      }
      draw();
    },true);
  })();
  /* ==[/ÖZELLİK: söz cetveli]== */
  /* ==[/ÖZELLİK: söz düzenleyici]== */
