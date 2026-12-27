  (function(){
    var T=document.getElementById("lyrT"),M=document.getElementById("lyrM");
    function targets(){var a=[],i;for(i=0;i<notes.length;i++)if(notes[i].r!==1&&!(i>0&&tied(i-1)))a.push(i);return a;}
    document.getElementById("lyrGo").addEventListener("click",function(){
      var toks=T.value.split(/\s+/).filter(Boolean),syl=[],tg=targets(),k=0,i,parts,j,extra,auto=lyrAutoOn(),from=lyrFromIdx();
      if(!notes.length){M.textContent="Önce nota yazın.";return;}
      toks.forEach(function(t){
        if(t==="_"){syl.push(null);return;}
        parts=(auto&&t.indexOf("-")<0)?lyrSyllabify(t):t.split("-").filter(function(x){return x!=="";});
        if(!parts.length)return;
        parts.forEach(function(x,ix){syl.push({w:x.slice(0,24),wh:(ix<parts.length-1||/-$/.test(t))?1:0});});
      });
      if(from>0)tg=tg.filter(function(q){return q>=from;});
      pushHist();
      var V=lyrV();
      notes.forEach(function(o,q){if(q>=from)lyDel(o,V);});
      for(i=0;i<syl.length&&k<tg.length;i++,k++){
        if(syl[i])lySet(notes[tg[k]],V,syl[i].w,syl[i].wh);
      }
      extra=Math.max(0,syl.length-tg.length);
      commit();lyrRender();
      M.textContent=(syl.length-extra)+" hece dağıtıldı."+(extra?" "+extra+" hece sığmadı, daha fazla nota yazın.":"")+(k<tg.length?" "+(tg.length-k)+" nota sözsüz kaldı.":"")+" Yanlış yere düşen heceyi aşağıdaki düzenleyiciden kaydırabilirsiniz.";
    });
    document.getElementById("lyrGet").addEventListener("click",function(){
      var out=[],tg=targets(),last=-1;
      var V=lyrV();
      tg.forEach(function(i,ix){var o=notes[i];if(lyW(o,V))last=ix;});
      tg.forEach(function(i,ix){var o=notes[i];if(ix>last)return;out.push(lyW(o,V)?lyW(o,V)+(lyH(o,V)?"-":""):"_");});
      T.value=out.join(" ").replace(/- /g,"-");
      M.textContent=last<0?"Notalarda söz yok.":"Sözler notalardan alındı.";
    });
    document.getElementById("lyrClr").addEventListener("click",function(){
      var V=lyrV();
      if(!notes.some(function(o){return lyW(o,V);})){M.textContent="Silinecek söz yok.";return;}
      pushHist();notes.forEach(function(o){lyDel(o,V);});commit();T.value="";lyrRender();M.textContent=V+". kıtanın sözleri silindi. Geri al ile geri getirebilirsiniz.";
    });
  })();
  var printSrc=null,printPages=[];
  function buildPrint(){
    var old=document.getElementById("printArea"),blk=document.getElementById("ttlBlk"),box=document.createElement("div"),src,rows,starts=[],r=0,first=true,n;
    if(old)old.remove();
    box.id="printArea";
    src=ed.cloneNode(true);printSrc=src;
    Array.prototype.slice.call(src.querySelectorAll("rect[fill-opacity],g[stroke='var(--accent)'],text.lbl")).forEach(function(x){x.remove();});
    rows=Math.max(1,Math.round(ed.viewBox.baseVal.height/ROW));
    (function(){
      var bands=[],q,mm=194*0.94/720,capMm=282,gap=1.5,i,cur,used,titleMm=0,hasT=!blk.hidden;
      for(q=0;q<rows;q++)bands.push({r:q,top:Y1-20,bot:Y0+24,ab:false});
      notes.forEach(function(o,i){
        var p=LAY.pos[i],b=bands[p.r];if(!b)return;
        if(o.r!==1){
          b.top=Math.min(b.top,yy(o.n,0)-10-(o.n<6?24:0));b.bot=Math.max(b.bot,yy(o.n,0)+10+(o.n>=6?24:0));
          if(o.fe)b.top=Math.min(b.top,Math.min(Y1-6,yy(o.n,0)-34)-18);
        }else if(o.fe)b.top=Math.min(b.top,Y1-24);
        if(o.w&&o.r!==1)b.bot=Math.max(b.bot,Y0+56);
      });
      LAY.meas.forEach(function(m){
        var b=bands[m.r],a,z;if(!b||!m.n)return;a=notes[m.i0];z=notes[m.i0+m.n-1];
        if(a.v||a.sg||z.se||z.fn||z.dc||z.ds)b.top=Math.min(b.top,Y1-36);
      });
      bands.forEach(function(b){b.top=Math.floor(b.top-1);b.bot=Math.ceil(b.bot+1);b.h=b.bot-b.top;});
      if(hasT){var tb=document.getElementById("ttlBlk"),ln=Math.max(1,tb.querySelectorAll(".trr > div").length);titleMm=1+(tb.querySelector(".tp")?3.7:0)+(tb.querySelector(".tt1")?7.8:0)+(tb.querySelector(".tt2")?5.4:0)+(ln*26+8)/5.905+(tb.querySelector(".ts")?4.7:0);}
      cur=[];used=hasT?titleMm:0;
      bands.forEach(function(b){
        var need=b.h*mm+gap;
        if(cur.length&&used+need>capMm){starts.push(cur);cur=[];used=0;}
        cur.push(b);used+=need;
      });
      if(cur.length)starts.push(cur);
    })();
    printPages=starts;
    starts.forEach(function(c,idx){
      var pg=document.createElement("div"),t,sv,f;pg.className="pp";
      if(idx===0&&!blk.hidden){t=blk.cloneNode(true);t.id="ttlBlkP";t.hidden=false;pg.appendChild(t);}
      c.forEach(function(bd){
        sv=src.cloneNode(true);sv.removeAttribute("id");sv.removeAttribute("class");sv.removeAttribute("style");sv.removeAttribute("role");sv.removeAttribute("aria-label");sv.setAttribute("aria-hidden","true");
        sv.setAttribute("viewBox","0 "+(bd.r*ROW+bd.top)+" 720 "+bd.h);sv.setAttribute("style","width:94%;margin:0 auto .8%");
        pg.appendChild(sv);
      });
      if(starts.length>1){f=document.createElement("div");f.className="pf";f.textContent="— "+(idx+1)+" —";pg.appendChild(f);}
      box.appendChild(pg);
    });
    document.body.appendChild(box);
  }
  window.addEventListener("beforeprint",function(){if(notes.length&&!document.getElementById("printArea"))buildPrint();});
  window.addEventListener("afterprint",function(){var x=document.getElementById("printArea");if(x&&!x.classList.contains("show"))x.remove();});
  function pngPages(cb,fmt){
    var area=document.getElementById("printArea"),pgs,blk=document.getElementById("ttlBlk"),out=[],n,W=1240,H=1754,M=47,iw=W-2*M,sc=iw/720;
    if(!area){buildPrint();area=document.getElementById("printArea");}
    pgs=Array.prototype.slice.call(area.querySelectorAll(".pp"));n=pgs.length;
    function esc(t){return String(t).replace(/[&<>]/g,function(c){return c==="&"?"&amp;":(c==="<"?"&lt;":"&gt;");});}
    function X(txt,x,y,sz,an,st){return '<text x="'+x+'" y="'+y+'" text-anchor="'+an+'" font-size="'+sz+'" font-family="Georgia,Times New Roman,serif" '+st+' fill="#000">'+esc(txt)+'</text>';}
    function next(k){
      if(k>=n){cb(out);return;}
      var pg=pgs[k],bands=printPages[k]||[],y=M,tx="",q,lines,tl,sv,xml,img,inner="";
      if(k===0&&!blk.hidden){
        q=blk.querySelector(".tp");if(q){tx+=X(q.textContent,W-M,y+13,16,"end",'font-style="italic" font-weight="700"');y+=22;}
        q=blk.querySelector(".tt1");if(q){tx+=X(q.textContent,W/2,y+32,36,"middle",'font-weight="700"');y+=46;}
        q=blk.querySelector(".tt2");if(q){tx+=X(q.textContent,W/2,y+20,22,"middle",'font-style="italic" font-weight="600"');y+=32;}
        lines=Array.prototype.slice.call(blk.querySelectorAll(".trr > div")).map(function(d){return d.textContent;});
        tl=blk.querySelector(".tl");
        if(tl)tx+=X(tl.textContent,M,y+20,19,"start",'font-style="italic" font-weight="700"');
        lines.forEach(function(t,ix){tx+=X(t,W-M,y+20+ix*26,18,"end",'font-style="italic"');});
        y+=Math.max(1,lines.length)*26+8;
        q=blk.querySelector(".ts");if(q){tx+=X(q.textContent,M,y+14,18,"start",'font-style="italic"');y+=28;}
      }
      bands.forEach(function(bd){
        sv=printSrc.cloneNode(true);
        sv.setAttribute("x",M+iw*0.03);sv.setAttribute("y",y);sv.setAttribute("width",iw*0.94);sv.setAttribute("height",bd.h*sc*0.94);
        sv.setAttribute("viewBox","0 "+(bd.r*ROW+bd.top)+" 720 "+bd.h);sv.setAttribute("style","color:#000");
        inner+=new XMLSerializer().serializeToString(sv);y+=bd.h*sc*0.94+iw*0.0077;
      });
      if(n>1)tx+=X("— "+(k+1)+" —",W/2,H-20,20,"middle",'font-style="italic" font-weight="700"');
      xml='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><rect width="'+W+'" height="'+H+'" fill="#fff"/>'+tx+inner+'</svg>';
      img=new Image();
      img.onload=function(){var c=document.createElement("canvas"),g;c.width=W;c.height=H;g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,W,H);g.drawImage(img,0,0);c.toBlob(function(bl){out.push(bl);next(k+1);},fmt==="jpg"?"image/jpeg":"image/png",fmt==="jpg"?0.93:undefined);};
      img.onerror=function(){cb(null);};
      img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(xml);
    }
    next(0);
  }
  /* ==[ÖZELLİK: PDF olarak kaydet · Claude]== */
  /* Sayfa yazdırma bu ortamda açılmadığından notalar sayfa resimlerinden PDF dosyası olarak hazırlanır ve indirme izniyle kaydedilir (A4, 150 dpi). */
  function pdfBuild(blobs,W,H){
    var enc=new TextEncoder(),parts=[],off=0,xr=[],n=blobs.length;
    function put(x){var u=typeof x==="string"?enc.encode(x):x;parts.push(u);off+=u.length;}
    function obj(id,x){xr[id]=off;put(id+" 0 obj\n");put(x);put("\nendobj\n");}
    var kids=[],i;for(i=0;i<n;i++)kids.push((3+i*3)+" 0 R");
    put("%PDF-1.4\n%\xFF\xFF\xFF\xFF\n");
    obj(1,"<< /Type /Catalog /Pages 2 0 R >>");
    obj(2,"<< /Type /Pages /Kids ["+kids.join(" ")+"] /Count "+n+" >>");
    return Promise.all(blobs.map(function(b){return b.arrayBuffer();})).then(function(bufs){
      bufs.forEach(function(ab,i){
        var pid=3+i*3,iid=pid+1,cid=pid+2,im=new Uint8Array(ab),ct="q 595.28 0 0 841.89 0 0 cm /Im0 Do Q";
        obj(pid,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 "+iid+" 0 R >> >> /Contents "+cid+" 0 R >>");
        xr[iid]=off;put(iid+" 0 obj\n<< /Type /XObject /Subtype /Image /Width "+W+" /Height "+H+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+im.length+" >>\nstream\n");put(im);put("\nendstream\nendobj\n");
        obj(cid,"<< /Length "+ct.length+" >>\nstream\n"+ct+"\nendstream");
      });
      var total=3+n*3,start=off,x="xref\n0 "+total+"\n0000000000 65535 f \n",k;
      for(k=1;k<total;k++)x+=("0000000000"+xr[k]).slice(-10)+" 00000 n \n";
      put(x+"trailer\n<< /Size "+total+" /Root 1 0 R >>\nstartxref\n"+start+"\n%%EOF\n");
      return new Blob(parts,{type:"application/pdf"});
    });
  }
  function aDl(name,blob){var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},8000);}
  function saveViaDl(name,blob,msg,done){
    /* Kendi sitenizde (Claude dışında) çalışırken doğrudan tarayıcı indirmesi kullanılır. */
    if(!(window.claude&&claude.use)){try{aDl(name,blob);msg.textContent=done;}catch(e){msg.textContent="Dosya kaydedilemedi.";}return Promise.resolve();}
    return claude.use("downloads").then(function(dl){
      if(!dl){try{aDl(name,blob);msg.textContent=done;}catch(e){msg.textContent="Dosya kaydedilemedi.";}return;}
      return dl.save({filename:name,data:blob}).then(function(){msg.textContent=done;});
    }).catch(function(e){msg.textContent=(e&&e.code==="declined")?"Kaydetme iptal edildi.":"Dosya kaydedilemedi"+(e&&e.message?" ("+e.message+")":"")+".";});
  }
  /* ==[/ÖZELLİK: PDF olarak kaydet]== */
  function pngName(){return (ttl.value.trim()||"Nota_Defteri").replace(/ı/g,"i").replace(/İ/g,"I").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Za-z0-9 ._-]/g,"").trim().replace(/\s+/g,"_")||"Nota_Defteri";}
  function openPreview(){
    var area,bar,msg,mk=function(t,fn){var b=document.createElement("button");b.type="button";b.className="btn";b.textContent=t;b.addEventListener("click",fn);bar.appendChild(b);return b;};
    buildPrint();area=document.getElementById("printArea");area.classList.add("show");
    bar=document.createElement("div");bar.className="pbar";
    mk("Kapat",function(){area.remove();});
    mk("Yazdır",function(){try{window.print();}catch(e){msg.textContent="Bu tarayıcı yazdırmayı açmadı. Tarayıcı menüsünden Yazdır veya Paylaş'ı deneyin ya da PNG kaydedin.";}});
    /* ==[ÖZELLİK: PDF olarak kaydet (düğme) · Claude]== */
    mk("PDF kaydet",function(){
      msg.textContent="PDF hazırlanıyor…";
      pngPages(function(bl){
        if(!bl){msg.textContent="PDF oluşturulamadı.";return;}
        pdfBuild(bl,1240,1754).then(function(pb){saveViaDl(pngName()+".pdf",pb,msg,"PDF kaydedildi ("+bl.length+" sayfa).");}).catch(function(){msg.textContent="PDF oluşturulamadı.";});
      },"jpg");
    });
    /* ==[/ÖZELLİK: PDF olarak kaydet (düğme)]== */
    mk("PNG kaydet",function(){
      msg.textContent="Resimler hazırlanıyor…";
      pngPages(function(bl){
        if(!bl){msg.textContent="Resim oluşturulamadı.";return;}
        var base=pngName();
        /* ==[ÖZELLİK: PDF olarak kaydet (PNG)]== */
        var seq=Promise.resolve();
        bl.forEach(function(b,i){seq=seq.then(function(){return saveViaDl(base+(bl.length>1?"_sayfa"+(i+1):"")+".png",b,msg,(i+1)+"/"+bl.length+". sayfa kaydedildi.");});});
      });
    });
    if(navigator.share&&typeof File==="function")mk("Paylaş",function(){
      msg.textContent="Hazırlanıyor…";
      pngPages(function(bl){
        if(!bl){msg.textContent="Resim oluşturulamadı.";return;}
        var base=pngName(),files=bl.map(function(b,i){return new File([b],base+(bl.length>1?"_sayfa"+(i+1):"")+".png",{type:"image/png"});});
        if(navigator.canShare&&!navigator.canShare({files:files})){msg.textContent="Bu tarayıcı dosya paylaşmayı desteklemiyor; PNG kaydet'i kullanın.";return;}
        navigator.share({files:files,title:ttl.value||"Nota Defteri"}).then(function(){msg.textContent="Paylaşıldı.";}).catch(function(){msg.textContent="Paylaşım iptal edildi.";});
      });
    });
    msg=document.createElement("div");msg.className="pbm";msg.textContent="Önizleme. Yazdır çalışmazsa PNG kaydedin ya da Paylaş ile bir yazdırma uygulamasına gönderin.";bar.appendChild(msg);
    area.insertBefore(bar,area.firstChild);
  }
  document.getElementById("prBtn").addEventListener("click",function(){
    var mo=document.getElementById("more");if(mo)mo.open=false;
    if(!notes.length){inf.textContent="Yazdırılacak nota yok.";return;}
    openPreview();
  });
  document.getElementById("tieB").addEventListener("click",function(){
    var a;
    if(selMode&&selA>=0)a=selA;
    else if(insAt>=0&&insAt<notes.length)a=insAt-1;
    else a=notes.length-2;
    if(a<0||a+1>=notes.length){inf.textContent="Bağ için art arda iki nota gerekir.";return;}
    var x=notes[a],y=notes[a+1];
    if(x.r===1||y.r===1||ak(x)!==ak(y)){inf.textContent="Bağ yalnızca aynı perdedeki art arda iki notayı bağlar (sus veya farklı perde olmaz).";return;}
    var had=x.t===1,keepSel=selMode;
    pushHist();if(had)delete x.t;else x.t=1;
    if(keepSel)selKeep=true;
    commit();
    inf.textContent=(had?"Bağ kaldırıldı":"Bağ eklendi")+": "+(a+1)+". ve "+(a+2)+". nota. · "+inf.textContent;
  });
  document.getElementById("curL").addEventListener("click",function(){insAt=Math.max(0,cpos()-1);draw();});
  document.getElementById("curR").addEventListener("click",function(){var c=cpos();insAt=(c+1>=notes.length)?-1:c+1;draw();});
  document.getElementById("curE").addEventListener("click",function(){insAt=-1;draw();});
  var delB=document.getElementById("del");
  function delSet(m){
    delMode=m>0;delSticky=m===2;
    delB.setAttribute("aria-pressed",delMode?"true":"false");
    delB.classList.toggle("once",m===1);delB.classList.toggle("sticky",m===2);
    delB.innerHTML=m===1?'Silgi <small>1×</small>':(m===2?'Silgi <small>∞</small>':'Silgi');
    ed.classList.toggle("del",delMode);
    if(m>0){if(selMode)selExit();if(curMode)curSet(false);}
    inf.textContent=m===1?"Silgi hazır: bir notaya dokunun, silince kapanır. Sürekli silmek için Silgi'ye uzun basın.":(m===2?"Silgi açık kalacak. Kapatmak için Silgi'ye basın.":"");
  }
  (function(){
    var tm=null,fired=false,down=false;
    function press(){if(delMode)delSet(0);else delSet(1);}
    function longp(){
      fired=true;
      if(delSticky)delSet(0);else delSet(2);
      try{if(navigator.vibrate)navigator.vibrate(25);}catch(e){}
    }
    delB.addEventListener("pointerdown",function(){down=true;fired=false;clearTimeout(tm);tm=setTimeout(longp,450);});
    delB.addEventListener("pointerup",function(){clearTimeout(tm);if(!down)return;down=false;if(!fired)press();});
    ["pointercancel","pointerleave"].forEach(function(t){delB.addEventListener(t,function(){clearTimeout(tm);down=false;});});
    delB.addEventListener("contextmenu",function(e){e.preventDefault();});
    delB.addEventListener("click",function(e){if(e.detail===0)press();});
  })();
  (function(){
    var b=document.getElementById("clr"),bar=null;
    function reset(){if(bar){bar.remove();bar=null;}}
    b.addEventListener("click",function(){
      var mo=document.getElementById("more");if(mo)mo.open=false;
      if(!notes.length){inf.textContent="Silinecek nota yok.";return;}
      reset();
      bar=document.createElement("div");bar.id="clrBar";bar.setAttribute("role","alertdialog");
      bar.style.cssText="margin:10px 0;padding:12px;border:2px solid #B00020;border-radius:10px;background:var(--surface)";
      var tx=document.createElement("p");tx.style.cssText="margin:0 0 10px;font-weight:600";
      tx.textContent="Tüm notalar ("+notes.length+" öğe) silinsin mi? Sildikten sonra Geri al ile geri getirebilirsiniz.";
      var y=el("button","btn","Evet, hepsini sil");y.type="button";y.id="clrYes";y.style.cssText="color:#fff;background:#B00020;border-color:#B00020";
      var n=el("button","btn","Vazgeç");n.type="button";n.id="clrNo";n.style.marginLeft="8px";
      bar.appendChild(tx);bar.appendChild(y);bar.appendChild(n);inf.parentNode.insertBefore(bar,inf.nextSibling);
      y.addEventListener("click",function(){reset();pushHist();notes=[];pu=0;commit();inf.textContent="Tüm notalar silindi. Geri al ile geri getirebilirsiniz.";});
      n.addEventListener("click",function(){reset();inf.textContent="Silme iptal edildi.";});
      try{bar.scrollIntoView({block:"nearest"});}catch(x){}
    });
  })();
  document.getElementById("tas").addEventListener("click",function(){
    var t=KAR[+kar.value][1],d=((t-md(kn)+3)%7+7)%7-3;
    if(d===0){inf.textContent="Karar perdesi zaten bu perde.";return;}
    var I=na(kn+d)-na(kn),warn=0,OK=[0,1,4,5,8,9];
    function mv(n,e){var n2=n+d,e2=e+I-(na(n2)-na(n));if(OK.indexOf(Math.abs(e2))<0)warn=1;return [n2,e2];}
    var nk=[0,0,0,0,0,0,0],j,q;
    for(j=0;j<7;j++){q=mv(j,key[j]);nk[md(q[0])]=q[1];}
    var nn=notes.map(function(o){if(o.r===1)return o;var p=mv(o.n,eff(o));var z={n:p[0],k:(p[1]===nk[md(p[0])]?0:(p[1]===0?"n":p[1])),d:o.d};if(o.p)z.p=o.p;if(o.tr)z.tr=1;if(o.s)z.s=1;if(o.t)z.t=1;if(o.rs)z.rs=1;if(o.re)z.re=1;if(o.v)z.v=o.v;if(o.w){z.w=o.w;if(o.wh)z.wh=1;}if(o.sg)z.sg=1;if(o.se)z.se=1;if(o.fn)z.fn=1;if(o.dc)z.dc=1;if(o.ds)z.ds=1;if(o.fe)z.fe=1;if(o.stc)z.stc=1;if(o.dy)z.dy=o.dy;if(o.nf)z.nf=1;if(o.sy)z.sy=o.sy;if(o.bl)z.bl=o.bl;if(o.bm)z.bm=o.bm;if(o.be)z.be=1;return z;});
    var ns=nn.filter(function(o){return o.r!==1});
    if(ns.length){
      var mn=Math.min.apply(null,ns.map(function(o){return o.n})),mx=Math.max.apply(null,ns.map(function(o){return o.n}));
      if(mn<NMIN&&mx+7<=NMAX)ns.forEach(function(o){o.n+=7});
      else if(mx>NMAX&&mn-7>=NMIN)ns.forEach(function(o){o.n-=7});
      else if(mn<NMIN||mx>NMAX)warn=2;
    }
    pushHist(true);notes=nn;key=nk;kn+=d;syncKar();commit();
    if(warn===1)inf.textContent+=" · Uyarı: bazı işaretler kullanılabilir koma değerlerinin (1, 4, 5, 8, 9) dışına çıktı.";
    if(warn===2)inf.textContent+=" · Uyarı: bazı notalar porte sınırının dışında kaldı.";
  });
