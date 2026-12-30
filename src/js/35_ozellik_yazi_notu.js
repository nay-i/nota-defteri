/* ==[ÖZELLİK: yazı notu (taksim girer, sazlar uzatır…)]== */
function txEsc(s){return String(s).replace(/[&<>"]/g,"");}
function txDraw(){
  var h="",i,o,p,oy,y,x,w,yn,up,L=(typeof lyLines==="function")?lyLines():1;
  for(i=0;i<notes.length;i++){
    o=notes[i];if(!o.tx||!LAY.pos[i])continue;
    p=LAY.pos[i];oy=p.r*ROW;up=o.txp!=="d";
    if(up){y=Y1+oy-14;if(o.r!==1){yn=yy(o.n,oy);if(yn-14<y)y=yn-20;}y=Math.max(y,oy+12);}
    else{y=Y0+oy+50+Math.max(1,L)*16;}
    w=String(o.tx).length*6.8;x=Math.max(8,Math.min(p.x-6,710-w));
    h+='<text x="'+x+'" y="'+y+'" font-size="13.5" font-style="italic" font-weight="700" font-family="Georgia,\'Times New Roman\',serif" fill="currentColor" stroke="none" class="txnote">'+txEsc(o.tx)+'</text>';
  }
  return h;
}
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
