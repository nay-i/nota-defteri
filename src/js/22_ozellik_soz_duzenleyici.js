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
  function lyrText(o){return o.w?o.w+(o.wh?"-":""):"";}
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
      d.className="lchip"+(o.w?"":" empty")+(insAt===ix?" cur":"");
      nm.className="lcn";nm.textContent=(q+1)+" · "+NM[((o.n%7)+7)%7];
      inp.type="text";inp.value=lyrText(o);inp.maxLength=26;inp.setAttribute("aria-label",(q+1)+". nota sözü");inp.autocomplete="off";
      inp.addEventListener("focus",function(){insAt=ix;});
      inp.addEventListener("change",function(){
        var t=inp.value.trim(),wh=/-$/.test(t);t=t.replace(/-+$/,"").slice(0,24);
        pushHist();
        if(t){notes[ix].w=t;if(wh)notes[ix].wh=1;else delete notes[ix].wh;}else{delete notes[ix].w;delete notes[ix].wh;}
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
    var tg=lyrTargets(),i,a,b,lost=false,M=document.getElementById("lyrM");
    pushHist();
    if(dir>0){
      if(notes[tg[tg.length-1]].w)lost=true;
      for(i=tg.length-1;i>q;i--){a=notes[tg[i]];b=notes[tg[i-1]];delete a.w;delete a.wh;if(b.w){a.w=b.w;if(b.wh)a.wh=1;}}
      delete notes[tg[q]].w;delete notes[tg[q]].wh;
    }else{
      for(i=q;i<tg.length-1;i++){a=notes[tg[i]];b=notes[tg[i+1]];delete a.w;delete a.wh;if(b.w){a.w=b.w;if(b.wh)a.wh=1;}}
      delete notes[tg[tg.length-1]].w;delete notes[tg[tg.length-1]].wh;
    }
    commit();lyrRender();
    if(M)M.textContent=dir>0?("Söz "+(q+1)+". notadan itibaren sağa kaydı."+(lost?" Son hece notalara sığmadığı için silindi (Geri al ile döner).":"")):("Söz "+(q+1)+". notadan itibaren sola kaydı; "+(q+1)+". notanın hecesi silindi (Geri al ile döner).");
  }
  (function(){var b=document.getElementById("lyrBox");if(b)b.addEventListener("toggle",function(){if(b.open)lyrRender();});})();
  /* ==[/ÖZELLİK: söz düzenleyici]== */
