/* ==[ÖZELLİK: sağ tık menüsü · fare ile sürükleyerek seçim · Ctrl kısayolları]== */
  (function(){
    var menu=null,dn=null,dragged=false,supp=0,lpT=0,lp=false,lpS=null,lpE=null;
    function geo(e){var r=ed.getBoundingClientRect(),vy=(e.clientY-r.top)*(ed.viewBox.baseVal.height/r.height),vx=(e.clientX-r.left)*(720/r.width),
      row=Math.min(Math.max(0,Math.floor(vy/ROW)),LAY.rows-1);return {vx:vx,row:row,ly:vy-row*ROW};}
    function hitNote(g){var bi=-1,bd=1e9,i,p,o,cy,dx,dy,q;
      for(i=0;i<notes.length;i++){p=LAY.pos[i];if(p.r!==g.row)continue;o=notes[i];cy=o.r===1?Y1+28:yy(o.n,0);dx=Math.abs(g.vx-p.x);dy=Math.abs(g.ly-cy);
        if(dx<=18&&dy<=26){q=dx*dx+dy*dy;if(q<bd){bd=q;bi=i;}}}
      return bi;}
    function nearX(g){var bi=-1,bd=1e9,i,dx;
      for(i=0;i<notes.length;i++){if(LAY.pos[i].r!==g.row)continue;dx=Math.abs(g.vx-LAY.pos[i].x);if(dx<bd){bd=dx;bi=i;}}
      return bi;}
    function measAt(g){var m=null;LAY.meas.forEach(function(x){(x.segs||[x]).forEach(function(sg){if(sg.r===g.row&&x.n>0&&g.vx>=sg.x0&&g.vx<=sg.x0+sg.w)m=x;});});return m;}
    function B(id){return document.getElementById(id);}
    function selSnap(){var o=JSON.parse(snap());o.notes=notes.slice(selA,selB+1).map(cl);o.pu=0;return JSON.stringify(o);}
    function close(){if(menu){menu.remove();menu=null;}}
    function selAll(){if(!notes.length)return;if(!selMode)selEnter();selA=0;selB=notes.length-1;selAnc=0;draw();selUpd();}
    function odevVer(tur){
      if(!window.__ndOdevVer){inf.textContent="Ödev vermek için giriş yapılmış yayın sürümü gerekir.";return;}
      if(!notes.length){inf.textContent="Önce nota yazın.";return;}
      var has=selA>=0,s=has?selSnap():snap(),t=(ttl.value||"Ödev")+(has?" (seçim)":"");
      window.__ndOdevVer(s,t,tur);}
    function mkMenu(e){
      close();var has=selA>=0,m=el("div","ctxm",""),n=has?selB-selA+1:0;m.setAttribute("role","menu");
      function it(t,fn,off,k){var b=el("button","ctxi"+(off?" off":""),"");b.type="button";b.setAttribute("role","menuitem");b.appendChild(el("span","",t));if(k)b.appendChild(el("kbd","",k));
        if(off)b.disabled=true;else b.addEventListener("click",function(){close();fn();});m.appendChild(b);}
      function sp(){m.appendChild(el("div","ctxs",""));}
      if(has)m.appendChild(el("div","ctxh",n+" öğe seçili"));
      it("Kopyala",function(){B("scCopy").click();},!has,"Ctrl+C");
      it("Kes",function(){B("scCut").click();},!has,"Ctrl+X");
      it("Yapıştır"+(clip.length?" ("+clip.length+")":""),function(){B("scPaste").click();},!clip.length,"Ctrl+V");
      it("Sil",function(){B("scDel").click();},!has,"Del");
      sp();
      it(has?"Seçimi çal":"Baştan çal",function(){B("plBtn").click();},!notes.length);
      it("Egzersizime ekle",function(){B("scEx").click();},!has);
      if(window.__ndOdevVer){
        sp();
        it(has?"Seçimi ödev olarak ver…":"Çalışmayı ödev olarak ver…",function(){odevVer("eser");},!notes.length);
        it(has?"Seçimi egzersiz ödevi ver…":"Egzersiz ödevi ver…",function(){odevVer("egzersiz");},!notes.length);
      }
      sp();
      it("Tümünü seç",selAll,!notes.length,"Ctrl+A");
      it("Seçimi kaldır",function(){if(selMode)selExit();else{selA=selB=selAnc=-1;draw();}},!has);
      document.body.appendChild(m);
      var w=m.offsetWidth,h=m.offsetHeight,x=Math.min(e.clientX,innerWidth-w-6),y=Math.min(e.clientY,innerHeight-h-6);
      m.style.left=Math.max(4,x)+"px";m.style.top=Math.max(4,y)+"px";menu=m;
      var f=m.querySelector("button:not(.off)");if(f)f.focus();
    }
    ed.addEventListener("contextmenu",function(e){
      if(e.target.closest&&e.target.closest(".bdr,.bdn"))return;
      e.preventDefault();if(lp||Date.now()<supp)return;if(!notes.length&&!clip.length)return;
      if(notes.length){var g=geo(e),bi=hitNote(g);
        if(bi>=0){if(!(selA>=0&&bi>=selA&&bi<=selB)){if(!selMode)selEnter();selA=selB=selAnc=bi;draw();selUpd();}}
        else{var m=measAt(g);if(m&&!(selA>=0&&m.i0>=selA&&m.i0<=selB)){if(!selMode)selEnter();selA=m.i0;selB=m.i0+m.n-1;selAnc=selA;draw();selUpd();}}}
      mkMenu(e);
    });
    document.addEventListener("pointerdown",function(e){if(menu&&!menu.contains(e.target))close();},true);
    window.addEventListener("blur",close);window.addEventListener("resize",close);window.addEventListener("scroll",close,true);
    /* fareyle sürükleyerek aralık seçimi */
    ed.addEventListener("pointerdown",function(e){
      dn=null;dragged=false;
      if(e.pointerType==="touch"){lpOff();
        if(!notes.length||delMode||(e.target.closest&&e.target.closest(".bdr,.bdn")))return;
        lpS={x:e.clientX,y:e.clientY};lpE=lpS;
        lpT=setTimeout(function(){lpT=0;var g=geo({clientX:lpS.x,clientY:lpS.y}),a=hitNote(g);if(a<0)a=nearX(g);if(a<0)return;
          var had=selMode&&selA>=0;if(!selMode)selEnter();
          if(had&&(a<selA||a>selB)){selA=Math.min(selAnc,a);selB=Math.max(selAnc,a);}else{selA=selB=selAnc=a;}
          lp=true;draw();selUpd();try{navigator.vibrate&&navigator.vibrate(20);}catch(x){}},380);
        return;}
      if(e.pointerType!=="mouse"||e.button!==0||!notes.length||delMode)return;
      if(e.target.closest&&e.target.closest(".bdr,.bdn"))return;
      var g=geo(e),a=hitNote(g);if(a<0)a=nearX(g);if(a<0)return;
      dn={x:e.clientX,y:e.clientY,a:a};
    });
    function lpOff(){if(lpT){clearTimeout(lpT);lpT=0;}}
    ed.addEventListener("pointermove",function(e){
      if(e.pointerType==="touch"){lpE={x:e.clientX,y:e.clientY};
        if(!lp){if(lpT&&lpS&&Math.abs(e.clientX-lpS.x)+Math.abs(e.clientY-lpS.y)>10)lpOff();return;}
        var ti=nearX(geo(e));if(ti>=0){selA=Math.min(selAnc,ti);selB=Math.max(selAnc,ti);draw();selUpd();}return;}
      if(!dn||!(e.buttons&1))return;
      if(!dragged){if(Math.abs(e.clientX-dn.x)+Math.abs(e.clientY-dn.y)<10)return;dragged=true;if(!selMode)selEnter();}
      var i=nearX(geo(e));if(i<0)return;
      selAnc=dn.a;selA=Math.min(dn.a,i);selB=Math.max(dn.a,i);draw();selUpd();
    });
    function up(e){lpOff();
      if(lp){lp=false;supp=Date.now()+500;
        if(e&&e.type==="pointerup"&&lpE)setTimeout(function(){mkMenu({clientX:Math.min(lpE.x,innerWidth-250),clientY:Math.max(10,lpE.y-200)});},60);
        dn=null;dragged=false;return;}
      if(dragged)supp=Date.now()+80;dn=null;dragged=false;}
    ed.addEventListener("pointerup",up);ed.addEventListener("pointercancel",up);
    ed.addEventListener("touchmove",function(e){if(lp&&e.cancelable)e.preventDefault();},{passive:false});
    ed.addEventListener("click",function(e){if(Date.now()<supp){e.stopImmediatePropagation();e.preventDefault();}},true);
    /* Ctrl kısayolları (yalnızca Yazım sekmesinde, yazı alanı dışındayken) */
    document.addEventListener("keydown",function(e){
      if(e.key==="Escape"){close();return;}
      var t=e.target,tg=t&&t.tagName;if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT"||(t&&t.isContentEditable))return;
      var h=(location.hash||"").replace("#","");if(h&&h!=="yazim")return;
      if(menu&&(e.key==="ArrowDown"||e.key==="ArrowUp")){var bs=[].slice.call(menu.querySelectorAll("button:not(.off)")),i=bs.indexOf(document.activeElement);
        i=(i+(e.key==="ArrowDown"?1:-1)+bs.length)%bs.length;if(bs[i])bs[i].focus();e.preventDefault();return;}
      var c=e.ctrlKey||e.metaKey,k=(e.key||"").toLowerCase();
      if(c&&k==="z"&&!e.shiftKey){e.preventDefault();B("undo").click();return;}
      if(c&&(k==="y"||(k==="z"&&e.shiftKey))){e.preventDefault();B("redo").click();return;}
      if(c&&k==="c"&&selA>=0){e.preventDefault();B("scCopy").click();}
      else if(c&&k==="x"&&selA>=0){e.preventDefault();B("scCut").click();}
      else if(c&&k==="v"&&clip.length){e.preventDefault();B("scPaste").click();}
      else if(c&&k==="a"&&notes.length){e.preventDefault();selAll();}
      else if(e.key==="Delete"&&selA>=0){e.preventDefault();B("scDel").click();}
    });
  })();
/* ==[/ÖZELLİK: sağ tık menüsü]== */

/* ==[ÖZELLİK: "⋯" menüsü ekran dışına taşmasın]== */
(function(){
  var d=document.getElementById("more");if(!d)return;
  var p=d.querySelector(".morep"),s=d.querySelector("summary");if(!p||!s)return;
  function yerles(){
    var vw=window.innerWidth,vh=window.innerHeight,r=s.getBoundingClientRect(),m=10,w,l,up;
    p.style.position="fixed";p.style.right="auto";p.style.top="auto";p.style.bottom="auto";
    p.style.maxWidth=(vw-2*m)+"px";p.style.maxHeight=Math.max(160,vh-2*m)+"px";p.style.overflowY="auto";
    w=p.offsetWidth;l=Math.max(m,Math.min(r.left,vw-w-m));p.style.left=l+"px";
    up=r.top>vh/2;
    if(up){p.style.bottom=(vh-r.top+6)+"px";p.style.maxHeight=Math.max(120,r.top-6-m)+"px";}
    else{p.style.top=(r.bottom+6)+"px";p.style.maxHeight=Math.max(120,vh-r.bottom-6-m)+"px";}
  }
  d.addEventListener("toggle",function(){if(d.open)yerles();});
  window.addEventListener("resize",function(){if(d.open)yerles();});
})();
