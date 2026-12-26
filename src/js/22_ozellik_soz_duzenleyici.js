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
  /* ==[/ÖZELLİK: söz düzenleyici]== */
