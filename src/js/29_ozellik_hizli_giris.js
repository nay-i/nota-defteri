/* ==[ÖZELLİK: klavyeyle hızlı nota girişi]== */
(function(){
  var octOff=0,hT=0,hEl=null;
  (function(){var s=document.createElement("style");s.textContent=
    "#hgHint{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--kbh,150px) + 14px);z-index:60;max-width:92vw;background:#2b2b2b;color:#fff;padding:7px 12px;border-radius:10px;font:600 13px/1.4 system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.3);pointer-events:none;opacity:0;transition:opacity .2s;white-space:pre-line;text-align:center}#hgHint.on{opacity:.95}";
    document.head.appendChild(s);})();
  function hint(t,ms){
    if(!hEl){hEl=document.createElement("div");hEl.id="hgHint";hEl.setAttribute("aria-live","polite");document.body.appendChild(hEl);}
    try{hEl.style.setProperty("--kbh",((typeof kbdEl!=="undefined"&&kbdEl&&kbdEl.offsetHeight)||100)+"px");hEl.style.bottom=(((typeof kbdEl!=="undefined"&&kbdEl&&kbdEl.offsetHeight)||100)+14)+"px";}catch(e){}
    hEl.textContent=t;hEl.classList.add("on");clearTimeout(hT);hT=setTimeout(function(){hEl.classList.remove("on");},ms||1300);
  }
  function B(i){return document.getElementById(i);}
  function pressed(){
    var box=B("palN").hidden?B("palR"):B("palN"),bs=[].slice.call(box.querySelectorAll("button")),i;
    for(i=0;i<bs.length;i++)if(bs[i].getAttribute("aria-pressed")==="true")return {bs:bs,i:i};
    return {bs:bs,i:2};
  }
  function durName(){var p=pressed(),n=["Bütün","İkilik","Dörtlük","Sekizlik","Onaltılık","Otuzikilik"][p.i]||"";
    var dv=B("dot").value;return n+(dv==="1"?" noktalı":dv==="2"?" çift noktalı":"");}
  function prevPitched(){for(var i=cpos()-1;i>=0;i--)if(notes[i]&&notes[i].r!==1&&typeof notes[i].n==="number")return notes[i];return null;}
  function pitchFor(j){
    var p=prevPitched(),n;
    if(p)n=j+7*Math.round((p.n-j)/7);else n=kw+(((j-kw)%7)+7)%7;
    n+=octOff*7;octOff=0;
    while(n>NMAX)n-=7;while(n<NMIN)n+=7;
    return n;
  }
  function play(no){if(no&&!no.r&&B("kbSndC").checked){try{var c=usAx();plNote(plFreq(no),c.currentTime,.32);}catch(e){}}}
  function stepDur(dir){var p=pressed(),k=p.i+dir;if(k<0||k>=p.bs.length){hint(dir>0?"En kısa süre":"En uzun süre");return;}p.bs[k].click();hint(durName());}
  document.addEventListener("keydown",function(e){
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    var t=e.target,tg=t&&t.tagName;if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT"||(t&&t.isContentEditable))return;
    var h=(location.hash||"").replace("#","");if(h&&h!=="yazim")return;
    if(typeof lyOn!=="undefined"&&lyOn)return;
    if(typeof selMode!=="undefined"&&selMode)return;
    var pa=B("printArea");if(pa&&pa.classList.contains("show"))return;
    var dl=document.querySelectorAll("[role=dialog]:not([hidden])"),q;for(q=0;q<dl.length;q++)if(dl[q].getClientRects().length)return;
    var k=e.key,no;
    if(/^[1-7]$/.test(k)){
      e.preventDefault();
      no=addAt(pitchFor(+k-1),false);if(no){play(no);hint(nName(no.n)+" · "+durName());}return;
    }
    if(k==="0"){e.preventDefault();no=addAt(0,true);if(no)hint("Sus · "+durName());return;}
    if(k==="+"||k==="="){e.preventDefault();stepDur(-1);return;}
    if(k==="-"||k==="_"){e.preventDefault();stepDur(1);return;}
    if(k==="."){e.preventDefault();B("dotB").click();hint(durName());return;}
    if(k==="r"||k==="R"){
      var p=prevPitched();if(!p)return;e.preventDefault();
      try{if(typeof accSel==="function")accSel(p.k===undefined?"0":String(p.k));}catch(x){}
      no=addAt(p.n,false);if(no){play(no);hint(nName(no.n)+" tekrar · "+durName());}return;
    }
    if(e.shiftKey&&(k==="ArrowUp"||k==="ArrowDown")){e.preventDefault();octOff+=k==="ArrowUp"?1:-1;octOff=Math.max(-2,Math.min(2,octOff));hint("Sıradaki nota "+(octOff===0?"en yakın oktavda":Math.abs(octOff)+" oktav "+(octOff>0?"yukarıda":"aşağıda")));return;}
    if(k===","){e.preventDefault();B("mNf").click();hint("Nefes işareti");return;}
    if(k==="<"){e.preventDefault();B("hpC").click();hint("Crescendo < (son nota)");return;}
    if(k===">"){e.preventDefault();B("hpD").click();hint("Decrescendo > (son nota)");return;}
    if(k==="Backspace"){e.preventDefault();B("undo").click();return;}
  });
  var kb=B("kbKeys");
  if(kb)kb.addEventListener("click",function(){
    var d=B("more");if(d)d.open=false;
    hint("Klavye ile hızlı yazma\n1–7 Do…Si (en yakın oktav) · 0 sus · R önceki notayı tekrarla\n+ / − süre uzat/kısalt · . noktalı · Shift+↑/↓ oktav · ⌫ geri al\n, nefes · < crescendo · > decrescendo (son yazılan nota)",9000);
  });
})();
/* ==[/ÖZELLİK: klavyeyle hızlı nota girişi]== */
