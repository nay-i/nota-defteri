  var tpShow;
  function snap(){return JSON.stringify({notes:notes,mk:mkm.value,us:usl.value,key:key,kn:kn,tp:tmp.value,ti:ttl.value,by:curBy,fm:curForm,sb:curSub,gt:curGt,sc:curSec,pb:curPub,ua:curUa,na:curNa,up:usPre?1:0,tg:tpShow?1:0,pu:pu,mp:mpl,zm:zm,zl:zml});}
  function apply(s){
    try{var o=JSON.parse(s);if(!valid(o.notes))return false;
      notes=o.notes;if(MK[+o.mk])mkm.value=o.mk;if(US[o.us])usl.value=o.us;
      if(Array.isArray(o.key)&&o.key.length===7)key=o.key;
      if(Number.isInteger(o.kn))kn=o.kn;if(o.tp)tmp.value=o.tp;if(typeof o.ti==="string")ttl.value=o.ti;if(typeof o.by==="string")curBy=o.by;curUa=typeof o.ua==="string"?o.ua:"";curNa=typeof o.na==="string"?o.na:"";if(typeof o.fm==="string")curForm=o.fm;if(typeof o.sb==="string")curSub=o.sb;if(typeof o.gt==="string")curGt=o.gt;if(typeof o.sc==="string")curSec=o.sc;if(typeof o.pb==="string")curPub=o.pb;usPre=o.up===1;tpShow=o.tg===1;lastMk=mkm.value;pu=+o.pu>0?+o.pu:0;if(Number.isInteger(o.mp)&&o.mp>=0&&o.mp<=8)mpl=o.mp;if(Number.isInteger(o.zm)&&o.zm>=0&&o.zm<=300)zm=o.zm;if(Number.isInteger(o.zl)&&o.zl>=0&&o.zl<=300)zml=o.zl;var se=document.getElementById("mpl");if(se)se.value=String(mpl);applyZoom();return true;
    }catch(e){return false;}
  }
  function save(){
    var s=snap(),t=Date.now();
    try{localStorage.setItem(SK,JSON.stringify({s:s,t:t}));}catch(e){}
    if(cloud){clearTimeout(saveT);saveT=setTimeout(function(){try{cloud.set({s:s,t:t}).catch(function(){});}catch(e){}},1500);}
  }
  function cpos(){return (insAt<0||insAt>notes.length)?notes.length:insAt;}
  function commit(){if(plRun)plStop();if(insAt>notes.length)insAt=-1;if(!selKeep){selA=selB=selAnc=-1;}selKeep=false;draw();save();}
/* ==[ÖZELLİK: ölçü çizgisini sürükle (satır sonu) · Claude]== */
  (function(){var dg=null;
    function ms0(i){return i}
    function unit(){var sv=ed.querySelector("svg");var w=sv?sv.getBoundingClientRect().width:ed.getBoundingClientRect().width;var vb=sv&&sv.viewBox&&sv.viewBox.baseVal&&sv.viewBox.baseVal.width?sv.viewBox.baseVal.width:720;return w/vb||1;}
    ed.addEventListener("pointerdown",function(e){var g=e.target.closest&&e.target.closest(".bdr,.bdn");if(!g)return;e.preventDefault();e.stopPropagation();
      dg={g:g,x:e.clientX,nt:g.classList.contains("bdn"),e:+g.getAttribute("data-e"),s0:+g.getAttribute("data-s"),a:+g.getAttribute("data-a"),b:+g.getAttribute("data-b"),k:+g.getAttribute("data-k"),u:unit()};try{g.setPointerCapture(e.pointerId);}catch(x){}
      var gr=g.querySelector(".bdg");if(gr)gr.setAttribute("opacity",".35");},true);
    ed.addEventListener("pointermove",function(e){if(!dg)return;var d=(e.clientX-dg.x)/dg.u;dg.g.setAttribute("transform","translate("+Math.max(-120,Math.min(120,d))+",0)");},true);
    function fin(e,ok){if(!dg)return;var d=(e.clientX-dg.x)/dg.u,q=dg;dg=null;try{q.g.releasePointerCapture(e.pointerId);}catch(x){}
      q.g.removeAttribute("transform");if(!ok)return;
      if(q.nt){var ei=q.e,nn=notes[ei];if(!nn)return;
        /* ==[ÖZELLİK: ölçü genişliği · Claude]== */
        var P=LAY.pos[ei],mi=P?P.m:-1,ML=LAY.meas[mi],MR=LAY.meas[mi+1];
        if(Math.abs(d)<8)return;
        if(!ML||!MR||ML.r!==MR.r||ML.segs.length>1||MR.segs.length>1){inf.textContent="Bu çizgi satır sonunda; ölçü genişliği ayarı için iki ölçünün aynı satırda olması gerekir.";return;}
        var iL=ML.i0,iR=MR.i0,wL=ML.w,wR=MR.w,tot=wL+wR,mn=0.3*tot/2.2;
        var nL=Math.max(Math.min(wL+d,tot-mn),mn),fL=(notes[iL].wf||1)*nL/wL,fR=(notes[iR].wf||1)*(tot-nL)/wR;
        pushHist();
        [[iL,fL],[iR,fR]].forEach(function(z){var v=Math.round(Math.max(0.35,Math.min(2.5,z[1]))*100)/100;if(Math.abs(v-1)<0.03)delete notes[z[0]].wf;else notes[z[0]].wf=v;});
        commit();inf.textContent="Ölçü genişlikleri ayarlandı (notalar yerinde kaldı). · "+inf.textContent;
        /* ==[/ÖZELLİK: ölçü genişliği]== */
        return;}
      if(d<-28){if(q.k<2){inf.textContent="Bu satırda tek ölçü var; daha fazla sola alınamaz.";return;}
        pushHist();notes[q.a].lb=1;delete notes[q.a].lj;commit();inf.textContent="Son ölçü alt satıra alındı. · "+inf.textContent;}
      else if(d>28){if(q.b<0)return;pushHist();notes[q.b].lj=1;delete notes[q.b].lb;commit();inf.textContent="Alt satırdaki ilk ölçü bu satıra çekildi. · "+inf.textContent;}}
    ed.addEventListener("pointerup",function(e){fin(e,true);},true);
    ed.addEventListener("pointercancel",function(e){fin(e,false);},true);
    ed.addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".bdr,.bdn")){e.stopPropagation();e.preventDefault();}},true);
    var rs=document.getElementById("lbReset");if(rs)rs.addEventListener("click",function(){var n=0;pushHist();notes.forEach(function(o){if(o.lb||o.lj||o.nb||o.wf){delete o.lb;delete o.lj;delete o.nb;delete o.wf;n++;}});commit();inf.textContent=n?"Satır düzeni sıfırlandı.":"Elle ayarlanmış satır sonu yok.";});
  })();
  /* ==[/ÖZELLİK: ölçü çizgisini sürükle]== */
  ed.addEventListener("click",function(e){
    if(Date.now()<pinchT)return;
    var r=ed.getBoundingClientRect(),vy=(e.clientY-r.top)*(ed.viewBox.baseVal.height/r.height),vx=(e.clientX-r.left)*(720/r.width);
    var row=Math.min(Math.floor(vy/ROW),LAY.rows-1),ly=vy-row*ROW;
    if(delMode){
      var bi=-1,bd=1e9;
      notes.forEach(function(o,i){
        var p=LAY.pos[i];if(p.r!==row)return;
        var cy=o.r===1?Y1+28:yy(o.n,0),dx=Math.abs(vx-p.x),dy=Math.abs(ly-cy);
        if(dx<=20&&dy<=20){var q=dx*dx+dy*dy;if(q<bd){bd=q;bi=i;}}
      });
      if(bi<0){inf.textContent="Silmek için bir notanın veya susun üzerine dokunun.";return;}
      pushHist();notes.splice(bi,1);commit();if(!delSticky)delSet(0);return;
    }
    if(selMode){selTap(vx,row,ly);return;}
    if(curMode){
      var ci2=notes.length,bd2=60;
      notes.forEach(function(o,i){var p=LAY.pos[i];if(p.r!==row)return;var dx=Math.abs(vx-p.x);if(dx<bd2){bd2=dx;ci2=vx<p.x?i:i+1;}});
      insAt=ci2>=notes.length?-1:ci2;draw();return;
    }
    var n=Math.max(NMIN,Math.min(NMAX,2+Math.round((Y0-ly)/7)));
    /* ==[ÖZELLİK: dokunduğun yere ekle · Claude]== */
    var wasIns=insAt,tapIns=-1;
    if(notes.length&&insAt<0){
      var ri=-1,fi=-1;
      notes.forEach(function(o,i){var p=LAY.pos[i];if(p.r===row){ri=i;if(fi<0&&p.x>vx+4)fi=i;}});
      if(fi>=0)tapIns=fi;
      else if(ri>=0&&row<LAY.rows-1)tapIns=ri+1;
    }
    if(tapIns>=0&&tapIns<notes.length)insAt=tapIns;
    /* ==[/ÖZELLİK: dokunduğun yere ekle]== */
    var no0=addAt(n,false);
    if(tapIns>=0&&!curMode&&wasIns<0)insAt=-1;
    if(no0&&!no0.r&&document.getElementById("kbSndC").checked){try{var c0=usAx();plNote(plFreq(no0),c0.currentTime,.32);}catch(e){}}
  });
  var pendBm="",pendLb=0;
  function addAt(n,forceRest){
    if(notes.length>=NOTE_MAX)return null;
    var kv=document.getElementById("acc").value,d=+document.getElementById("dur").value,isR=forceRest||document.getElementById("typ").value==="1";
    var ci=cpos(),hadCs=insAt>=0;pushHist();
    var no=isR?{r:1,d:d}:{n:n,k:kv==="n"?"n":+kv,d:d};
    /* ==[ÖZELLİK: çift nokta ve üçleme · Claude]== */
    var dv=document.getElementById("dot").value;if(dv==="1")no.p=1;else if(dv==="2")no.p=2;
    var tup=document.getElementById("tup");if(tup&&tup.value==="1")no.tr=1;
    /* ==[/ÖZELLİK: çift nokta ve üçleme]== */
    var Mu=US[usl.value]||[4,4],Mm=LAY.pos[ci].M,rem=Mm-LAY.pos[ci].st,fx=null,was="";
    var pbm=(pendBm&&LAY.pos[ci].st===0)?pendBm:"";if(pbm==="s"){Mm=Infinity;rem=Infinity;}
    var pieces=[no],tiedSplit=false;
    if(!no.tr&&dur(no)>rem+0.001){
      if(no.r!==1){
        var left0=dur(no)-0,room=rem,pc=[],g0=0,ft;
        while(left0>0.24&&g0++<12){
          ft=fitVal(Math.min(left0,room>0.24?room:Mm));
          if(ft[0]>Math.min(left0,room>0.24?room:Mm)+0.001)break;
          var q0={n:no.n,k:no.k,d:ft[1]};if(ft[2])q0.p=1;pc.push(q0);
          left0-=ft[0];room-=ft[0];if(room<=0.001)room=Mm;
        }
        if(pc.length>1&&left0<=0.24&&notes.length+pc.length<=NOTE_MAX){
          pc.forEach(function(x,ix){if(ix<pc.length-1)x.t=1;});
          pieces=pc;tiedSplit=true;no=pc[0];
        }
      }
      if(!tiedSplit){fx=fitVal(rem);was=vname(dur(no));no.d=fx[1];if(fx[2])no.p=1;else delete no.p;}
      else was=vname(pieces.reduce(function(a,x){return a+dur(x);},0));
    }
    if(pbm){pieces[0].bm=pbm;pendBm="";}
    if(pendLb&&LAY.pos[ci].st===0&&pieces.length){pieces[0].lb=1;pendLb=0;}
    Array.prototype.splice.apply(notes,[ci,0].concat(pieces));if(hadCs)insAt=ci+pieces.length;
    if(no.r!==1&&kv!=="0"&&accSel)accSel("0");
    commit();
    if(tiedSplit){
      inf.textContent="Ölçüde yalnızca "+vname(rem)+" yer vardı; "+was+" ölçü çizgisini aşacağı için "+pieces.length+" notaya bölünüp bağ ile bağlandı. · "+inf.textContent;
    }else if(fx){
      var left=rem-fx[0];
      inf.textContent="Ölçüde yalnızca "+vname(rem)+" yer vardı; "+was+" sığmadığı için "+(no.r===1?"sus":"nota")+" "+fx[3]+" olarak eklendi."+(left>0.001?" Ölçüde "+vname(left)+" boş kaldı; tamamlamak için bir nota veya sus ekleyin.":" Ölçü bu notayla tamamlandı.")+" · "+inf.textContent;
    }
    scrollCur();
    return no;
  }
  function scrollCur(){
    try{
      var p=LAY.pos[cpos()],r=ed.getBoundingClientRect(),k=r.height/ed.viewBox.baseVal.height,
          y=r.top+(p.r*ROW+Y0)*k,top=Math.max(tbar?tbar.getBoundingClientRect().bottom:60,(function(){var sp=document.getElementById('srcPane');return sp&&!sp.hidden?sp.getBoundingClientRect().bottom:0;})())+12,
          bot=window.innerHeight-(kbdEl.offsetHeight||0)-12,dy=0,wrap=ed.parentNode,cx=(p.x)*(r.width/720);
      if(y>bot)dy=y-bot+ROW*k*0.2;else if(y-60*k<top)dy=y-60*k-top;
      if(dy)window.scrollBy({top:dy,behavior:"smooth"});
      if(wrap&&wrap.scrollWidth>wrap.clientWidth){
        if(cx>wrap.scrollLeft+wrap.clientWidth-40)wrap.scrollLeft=cx-wrap.clientWidth+80;
        else if(cx<wrap.scrollLeft+40)wrap.scrollLeft=Math.max(0,cx-80);
      }
    }catch(e){}
  }
  var chOpen=null,chAuto=false;
  function chipOpen(w,a){
    chOpen=w;chAuto=!!a&&!!w;
    var box=document.getElementById("setBox");
    box.hidden=!w;
    document.getElementById("secE").hidden=(w!=="e");
    document.getElementById("secV").hidden=(w!=="v");
    document.getElementById("secT").hidden=(w!=="t");
    document.getElementById("chTt").setAttribute("aria-expanded",w==="t"?"true":"false");
    ["chMk","chUs","chKr","chTp"].forEach(function(id){document.getElementById(id).setAttribute("aria-expanded",w==="e"?"true":"false");});
    document.getElementById("chVw").setAttribute("aria-expanded",w==="v"?"true":"false");
    if(w){try{window.scrollTo({top:0,behavior:"smooth"});}catch(e){}}
  }
  function placeChips(){
    var c=document.getElementById("chips"),top=document.querySelector(".topbar"),sb=document.getElementById("setBox");
    if(!c||!top||!sb)return;
    var panel=sb.parentNode;
    if(isLand()){if(c.parentNode!==top){top.insertBefore(c,top.querySelector(".tbr"));}}
    else if(c.parentNode!==panel){panel.insertBefore(c,panel.firstChild);}
  }
  function updTtl(){
    var blk=document.getElementById("ttlBlk"),g=function(id){return document.getElementById(id);},t=ttl.value.trim(),sub=(curSub||"").trim(),by=(curBy||"").trim(),gt=(curGt||"").trim(),sec=(curSec||"").trim(),pb=(curPub||"").trim(),ua=(curUa||"").trim(),na=(curNa||"").trim(),e,row,l,r,nf=document.getElementById("nfoot");
    if(!blk)return;
    [["yTtl",ttl.value],["ySub",curSub],["yFm",curForm],["yBy",curBy],["yGt",curGt],["ySec",curSec],["yPub",curPub],["yUa",curUa],["yNa",curNa]].forEach(function(x){if(document.activeElement!==g(x[0]))g(x[0]).value=x[1]||"";});
    g("yUp").checked=!!usPre;g("yTp").checked=!!tpShow;
    if(nf){nf.textContent="";if(na){var ni=document.createElement("span");ni.className="nfi";ni.textContent="\u270D\uFE0E";nf.appendChild(ni);nf.appendChild(document.createTextNode(" "+na));nf.hidden=false;}else nf.hidden=true;}
    if(!t&&!sub&&!by&&!gt&&!sec&&!pb&&!ua&&notes.length===0){blk.hidden=true;blk.textContent="";return;}
    blk.textContent="";
    function P(c,txt){var q=document.createElement("p");q.className=c;q.textContent=txt;blk.appendChild(q);return q;}
    if(pb)P("tp",pb);
    if(t)P("tt1",t);
    if(sub)P("tt2",sub);
    row=document.createElement("div");row.className="tr";
    l=document.createElement("div");l.className="tl";l.textContent=ua?((usPre?"Usûl: ":"")+ua):(usl.value==="Serbest"?"":((usPre?"Usûl: ":"")+usl.value));
    if(tpShow){var tq=document.createElement("div");tq.className="tl2";tq.textContent="♩ = "+(+tmp.value||80);l.appendChild(tq);}
    r=document.createElement("div");r.className="trr";
    if(by&&gt&&by===gt){e=document.createElement("div");e.textContent="Beste ve Güfte";r.appendChild(e);e=document.createElement("b");e.textContent=by;r.appendChild(e);}
    else{
      if(by){e=document.createElement("div");e.appendChild(document.createTextNode("Beste: "));var bb=document.createElement("b");bb.textContent=by;e.appendChild(bb);r.appendChild(e);}
      if(gt){e=document.createElement("div");e.appendChild(document.createTextNode("Güfte: "));var gb=document.createElement("b");gb.textContent=gt;e.appendChild(gb);r.appendChild(e);}
    }
    row.appendChild(l);row.appendChild(r);blk.appendChild(row);
    if(sec)P("ts",sec);
    blk.hidden=false;
  }
  function updChips(){
    var m=MK[+mkm.value]||MK[0],kt=kname().replace(/^.*\((.*)\)$/,"$1"),g=function(id){return document.getElementById(id);};
    if(!g("chMk"))return;
    g("chMk").textContent=m.name+" ▾";g("chUs").textContent=((curUa||"").trim()||(usl.value==="Serbest"?"Serbest":usl.value))+" ▾";g("chKr").textContent="Karar: "+kt;g("chTp").textContent="♩ = "+tmp.value;
    if(chAuto&&notes.length>0)chipOpen(null,false);
  }
  (function(){
    ["chMk","chUs","chKr","chTp"].forEach(function(id){document.getElementById(id).addEventListener("click",function(){chipOpen(chOpen==="e"?null:"e",false);});});
    document.getElementById("chVw").addEventListener("click",function(){chipOpen(chOpen==="v"?null:"v",false);});
    document.getElementById("chTt").addEventListener("click",function(){chipOpen(chOpen==="t"?null:"t",false);});
    var yT=document.getElementById("yTtl"),yB=document.getElementById("yBy"),yF=document.getElementById("yFm"),
        yS=document.getElementById("ySub"),yG=document.getElementById("yGt"),yC=document.getElementById("ySec"),yP=document.getElementById("yPub"),yU=document.getElementById("yUp"),yUa=document.getElementById("yUa"),yNa=document.getElementById("yNa");
    yT.addEventListener("input",function(){ttl.value=yT.value;updTtl();save();});
    yB.addEventListener("input",function(){curBy=yB.value;updTtl();save();});
    yS.addEventListener("input",function(){curSub=yS.value;updTtl();save();});
    yG.addEventListener("input",function(){curGt=yG.value;updTtl();save();});
    yC.addEventListener("input",function(){curSec=yC.value;updTtl();save();});
    yP.addEventListener("input",function(){curPub=yP.value;updTtl();save();});
    yUa.addEventListener("input",function(){curUa=yUa.value;updTtl();updChips();save();});
    yNa.addEventListener("input",function(){curNa=yNa.value;updTtl();save();});
    yU.addEventListener("change",function(){usPre=yU.checked;updTtl();save();});
    document.getElementById("yTp").addEventListener("change",function(){tpShow=this.checked;updTtl();save();});
    tmp.addEventListener("input",function(){if(tpShow)updTtl();});
    document.getElementById("yAuto").addEventListener("click",function(){
      var m=(MK[+mkm.value]||MK[0]).name,f=(curForm||"").trim();
      if(!f){inf.textContent="Önce Form alanını doldurun (ör. Saz Semâisi).";return;}
      ttl.value=(m==="Donanımsız"?"":m+" ")+f;updTtl();save();inf.textContent="Eser adı oluşturuldu: "+ttl.value;
    });
    yF.addEventListener("input",function(){curForm=yF.value;updTtl();save();});
    tmp.addEventListener("input",updChips);
  })();
  function cl(o){return JSON.parse(JSON.stringify(o));}
  function selUpd(){
    var has=selA>=0,pb=document.getElementById("scPaste");
    ["scCopy","scCut","scDel","scEx","scOU","scOD"].forEach(function(id){document.getElementById(id).disabled=!has;});
    pb.disabled=!clip.length;pb.innerHTML=ico("paste")+(clip.length?'<span class="ibt">'+clip.length+"</span>":"");pb.title="Yapıştır"+(clip.length?" ("+clip.length+" öğe)":"");
    plLabel();updRem();
  }
  function selEnter(){
    selMode=true;if(curMode)curSet(false);
    if(delMode)delSet(0);
    document.getElementById("kbd").classList.add("sel");document.getElementById("selBtn").setAttribute("aria-pressed","true");
    selA=selB=selAnc=-1;draw();plLabel();selUpd();if(typeof setKb==="function")setKb();
    inf.textContent="Seç kipi: nota ya da ölçüye dokunun; iki nota arası aralık seçer.";
  }
  function selExit(){
    selMode=false;document.getElementById("kbd").classList.remove("sel");document.getElementById("selBtn").setAttribute("aria-pressed","false");
    selA=selB=selAnc=-1;draw();plLabel();if(typeof setKb==="function")setKb();
  }
  var selMR=false;
  function selTap(vx,row,ly){
    var bi=-1,bd=1e9,i,p,o,cy,dx,dy,q,m=null;
    for(i=0;i<notes.length;i++){
      p=LAY.pos[i];if(p.r!==row)continue;o=notes[i];
      cy=o.r===1?Y1+28:yy(o.n,0);dx=Math.abs(vx-p.x);dy=Math.abs(ly-cy);
      if(dx<=18&&dy<=26){q=dx*dx+dy*dy;if(q<bd){bd=q;bi=i;}}
    }
    if(bi>=0){
      if(selA<0||selA!==selB){selAnc=bi;selA=selB=bi;}
      else{selA=Math.min(selAnc,bi);selB=Math.max(selAnc,bi);}
    }else{
      LAY.meas.forEach(function(x){(x.segs||[x]).forEach(function(sg){if(sg.r===row&&x.n>0&&vx>=sg.x0&&vx<=sg.x0+sg.w)m=x;});});
      if(m){
        /* ==[ÖZELLİK: ardışık ölçü seçimi · Claude]== */
        var one=false;LAY.meas.forEach(function(x){if(x.n>0&&x.i0===selA&&x.i0+x.n-1===selB&&!selMR)one=true;});
        if(one&&m.i0!==selA){var e2=m.i0+m.n-1;selA=Math.min(selA,m.i0);selB=Math.max(selB,e2);selMR=true;}
        else{selA=m.i0;selB=m.i0+m.n-1;selAnc=selA;selMR=false;}
        /* ==[/ÖZELLİK: ardışık ölçü seçimi]== */
      }else{selA=selB=selAnc=-1;selMR=false;}
    }
    draw();selUpd();
  }
  function selDelete(){
    var n=selB-selA+1;pushHist();notes.splice(selA,n);commit();
    inf.textContent=n+" öğe silindi. · "+inf.textContent;
  }
  (function(){
    var g=function(id){return document.getElementById(id);};
    try{var c0=JSON.parse(localStorage.getItem("nd-clip"));if(Array.isArray(c0)&&valid(c0))clip=c0;}catch(e){}
    g("selBtn").addEventListener("click",function(){if(selMode)selExit();else selEnter();});
    g("scDone").addEventListener("click",selExit);
    g("scCopy").addEventListener("click",function(){
      if(selA<0)return;clip=notes.slice(selA,selB+1).map(cl);
      try{localStorage.setItem("nd-clip",JSON.stringify(clip));}catch(e){}
      inf.textContent=clip.length+" öğe kopyalandı. Yapıştır, seçili aralığın sonrasına ekler.";selUpd();
    });
    g("scCut").addEventListener("click",function(){
      if(selA<0)return;clip=notes.slice(selA,selB+1).map(cl);
      try{localStorage.setItem("nd-clip",JSON.stringify(clip));}catch(e){}
      var n=clip.length;pushHist();notes.splice(selA,n);commit();inf.textContent=n+" öğe kesildi. · "+inf.textContent;selUpd();
    });
    g("scDel").addEventListener("click",function(){if(selA<0)return;selDelete();selUpd();});
    g("scPaste").addEventListener("click",function(){
      if(!clip.length)return;
      if(notes.length+clip.length>NOTE_MAX){inf.textContent="Nota sınırı ("+NOTE_MAX+") aşılıyor.";return;}
      var at=selB>=0?selB+1:notes.length,add=clip.map(cl);
      pushHist();notes.splice.apply(notes,[at,0].concat(add));
      selA=at;selB=at+add.length-1;selAnc=selA;selKeep=true;commit();
      inf.textContent=add.length+" öğe yapıştırıldı."+(LAY.over?" Ölçü çizgileri kaydıysa “Taşan ölçüleri düzelt”e bakın.":"")+" · "+inf.textContent;selUpd();
    });
    g("scEx").addEventListener("click",function(){
      if(selA<0)return;
      var Mu=US[usl.value]||[4,4],Mm=LAY.pos[selA].M,st=LAY.pos[selA].st,sel2=notes.slice(selA,selB+1).map(cl),
          it={id:"e"+Date.now(),title:"Kalıp "+(ex.length+1),mk:MK[+mkm.value].name,us:usl.value,tp:String(+tmp.value||80),key:key.slice(),kn:kn,
              pu:(st>0.001&&Mm!==Infinity)?Math.round((Mm-st)*100)/100:0,rep:1,notes:sel2};
      ex.push(it);saveEx();renderEx();
      inf.textContent=sel2.length+" öğe egzersize eklendi (“"+it.title+"”). Egzersiz sekmesinde adını ve tekrarını ayarlayabilirsiniz.";
    });
  })();
