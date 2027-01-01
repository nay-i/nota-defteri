/* ==[ÖZELLİK: yazı notu (taksim girer, sazlar uzatır…)]== */
function txEsc(s){return String(s).replace(/[&<>"]/g,"");}
function txDraw(){
  var h="",i,o,p,oy,y,x,w,yn,up,L=(typeof lyLines==="function")?lyLines():1;
  for(i=0;i<notes.length;i++){
    o=notes[i];if(!o.tx||!LAY.pos[i])continue;
    p=LAY.pos[i];oy=p.r*ROW;up=o.txp!=="d";
    if(up){y=Y1+oy-14;if(o.r!==1){yn=yy(o.n,oy);if(yn-14<y)y=yn-20;}y=Math.max(y,oy+12);}
    else{y=Y0+oy+lyB(p.r)+4+Math.max(1,L)*16;}
    w=String(o.tx).length*6.8;x=Math.max(8,Math.min(p.x-6,710-w));
    if(up&&((o.hp&&o.hq!=="d")||(o.dy&&o.dq!=="d")))y-=18;/* aynı notada çatal varsa yazı çatalın üstüne çıkar */
    x+=(o.tdx||0);y+=(o.tdy||0);
    h+='<g class="txg" data-i="'+i+'" style="cursor:grab;touch-action:none"><rect x="'+(x-3)+'" y="'+(y-15)+'" width="'+(w+6)+'" height="21" fill="transparent" stroke="none" pointer-events="all"/><text x="'+x+'" y="'+y+'" font-size="13.5" font-style="italic" font-weight="700" font-family="Georgia,\'Times New Roman\',serif" fill="currentColor" stroke="none" class="txnote">'+txEsc(o.tx)+'</text></g>';
  }
  return h;
}
/* yazı notunu sürükleyerek taşı (her yöne); çift tıkla: ilk konum */
(function(){
  var dg=null;
  function unit(){var sv=ed.querySelector("svg");var w=sv?sv.getBoundingClientRect().width:ed.getBoundingClientRect().width;var vb=sv&&sv.viewBox&&sv.viewBox.baseVal&&sv.viewBox.baseVal.width?sv.viewBox.baseVal.width:720;return w/vb||1;}
  ed.addEventListener("pointerdown",function(e){var g=e.target.closest&&e.target.closest(".txg");if(!g)return;e.preventDefault();e.stopPropagation();
    dg={g:g,x:e.clientX,y:e.clientY,i:+g.getAttribute("data-i"),u:unit(),m:false};try{g.setPointerCapture(e.pointerId);}catch(x){}g.style.cursor="grabbing";ed.style.cursor="grabbing";},true);
  ed.addEventListener("pointermove",function(e){if(!dg)return;var dx=(e.clientX-dg.x)/dg.u,dy=(e.clientY-dg.y)/dg.u;if(Math.abs(dx)>2||Math.abs(dy)>2)dg.m=true;
    dg.g.setAttribute("transform","translate("+dx+","+dy+")");},true);
  function fin(e,ok){if(!dg)return;var q=dg,o=notes[q.i];dg=null;ed.style.cursor="";q.g.style.cursor="grab";try{q.g.releasePointerCapture(e.pointerId);}catch(x){}
    var dx=(e.clientX-q.x)/q.u,dy=(e.clientY-q.y)/q.u;q.g.removeAttribute("transform");
    if(!ok||!o)return;
    if(!q.m){selMk={t:"x",i:q.i};mkSelUi();inf.textContent="Yazı notu seçildi: ▲▼ düğmeleri ya da ok tuşları taşır, sürükleyebilirsiniz.";return;}
    pushHist();var vx=Math.round(Math.max(-300,Math.min(300,(o.tdx||0)+dx))),vy=Math.round(Math.max(-120,Math.min(120,(o.tdy||0)+dy)));
    if(Math.abs(vx)<2)delete o.tdx;else o.tdx=vx;if(Math.abs(vy)<2)delete o.tdy;else o.tdy=vy;
    commit();inf.textContent="Yazı notu taşındı. Çift tıklayınca ilk konumuna döner. · "+inf.textContent;}
  ed.addEventListener("pointerup",function(e){fin(e,true);},true);
  ed.addEventListener("pointercancel",function(e){fin(e,false);},true);
  ed.addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".txg")){e.stopPropagation();e.preventDefault();}},true);
  ed.addEventListener("dblclick",function(e){var g=e.target.closest&&e.target.closest(".txg");if(!g)return;var o=notes[+g.getAttribute("data-i")];if(!o||(!o.tdx&&!o.tdy))return;pushHist();delete o.tdx;delete o.tdy;commit();},true);
})();
(function(){
  var $=function(i){return document.getElementById(i);};
  var CH=["Taksim girer","Taksim biter","Sazlar uzatır","Saz girer","Ses girer","Ritim girer","Karar verilir","Tekrar edilir"];
  function target(){
    if(typeof selMode!=="undefined"&&selMode&&selA>=0)return selA;
    if(!notes.length)return -1;
    var c=cpos();return Math.min(Math.max(c-1,0),notes.length-1);
  }
  function open(){
    var mo=$("more");if(mo)mo.open=false;
    var ti=target();if(ti<0){inf.textContent="Önce bir nota yazın; yazı notu bir notaya bağlanır.";return;}
    var o=notes[ti],pos=o.txp==="d"?"d":"u";
    var d=document.createElement("div");d.className="txd";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Yazı notu");
    d.innerHTML='<div class="box"><h2>Yazı notu <small style="font-weight:400;font-size:14px">('+(ti+1)+'. nota)</small></h2>'
      +'<input type="text" id="txIn" maxlength="60" placeholder="Örn. Taksim girer" autocomplete="off" autocapitalize="sentences" spellcheck="false" aria-label="Not metni">'
      +'<div class="chips">'+CH.map(function(c){return '<button type="button" class="btn" data-c="'+c+'">'+c+'</button>';}).join("")+'</div>'
      +'<div class="pos"><label class="chk"><input type="radio" name="txP" value="u"'+(pos==="u"?" checked":"")+'> Portenin üstünde</label><label class="chk"><input type="radio" name="txP" value="d"'+(pos==="d"?" checked":"")+'> Portenin altında</label></div>'
      +'<div class="acts"><button type="button" class="btn primary" id="txOk">Tamam</button><button type="button" class="btn" id="txDel">Notu kaldır</button><button type="button" class="btn" id="txNo">Vazgeç</button></div></div>';
    document.body.appendChild(d);
    var inp=d.querySelector("#txIn");inp.value=o.tx||"";
    function bye(){if(d.parentNode)d.parentNode.removeChild(d);document.removeEventListener("keydown",kd,true);}
    function kd(e){if(e.key==="Escape"){e.stopPropagation();bye();}else if(e.key==="Enter"&&e.target===inp){e.preventDefault();ok();}else if(e.target&&e.target.closest&&e.target.closest(".txd"))e.stopPropagation();}
    function ok(){
      var v=inp.value.replace(/\s+/g," ").trim().slice(0,60),r=d.querySelector("input[name=txP]:checked"),keep=selMode;
      pushHist();
      if(!v){delete o.tx;delete o.txp;}else{o.tx=v;if(r&&r.value==="d")o.txp="d";else delete o.txp;}
      if(keep)selKeep=true;bye();commit();
      inf.textContent=(v?"Yazı notu eklendi: “"+v+"” · ":"Yazı notu kaldırıldı · ")+inf.textContent;
    }
    d.addEventListener("click",function(e){
      var t=e.target;if(t===d){bye();return;}
      if(t.getAttribute&&t.getAttribute("data-c")){inp.value=t.getAttribute("data-c");inp.focus();}
    });
    d.querySelector("#txOk").addEventListener("click",ok);
    d.querySelector("#txDel").addEventListener("click",function(){inp.value="";ok();});
    d.querySelector("#txNo").addEventListener("click",bye);
    document.addEventListener("keydown",kd,true);
    setTimeout(function(){inp.focus();inp.select();},30);
  }
  $("txBtn").addEventListener("click",open);
  /* ⋯ menüsü: görünür alana sığsın, içeride kaydırılsın */
  var more=$("more");
  if(more)more.addEventListener("toggle",function(){
    var pp=more.querySelector(".morep");if(!pp||!more.open)return;
    var hd=document.querySelector("header"),top=(hd?hd.getBoundingClientRect().bottom:60)+8,kb=$("kbd"),
        sp=document.getElementById("srcPane"),bot=more.getBoundingClientRect().top-6;
    pp.style.maxHeight=Math.max(180,bot-top)+"px";
  });
})();
/* ==[/ÖZELLİK: yazı notu]== */
