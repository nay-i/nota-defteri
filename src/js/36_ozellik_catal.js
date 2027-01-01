/* ==[ÖZELLİK: crescendo / decrescendo çatalı (< >)]== */
function hpDraw(){
  var h="",i,j,o,p,r,a,z,k,x1,x2,yc,oy,yn,ln,st;
  /* çatallar her zaman portenin ÜSTÜNE çizilir (güfteyle çakışmasın) */
  for(i=0;i<notes.length;i++){
    o=notes[i];if(!o.hp||!LAY.pos[i])continue;
    var up=o.hq!=="d";
    j=Math.min(notes.length-1,i+(o.hn||1)-1);if(j<i)continue;
    for(r=LAY.pos[i].r;r<=LAY.pos[j].r;r++){
      a=-1;z=-1;for(k=i;k<=j;k++)if(LAY.pos[k].r===r){if(a<0)a=k;z=k;}
      if(a<0)continue;
      oy=r*ROW;yc=up?Y1+oy-12:Y0+oy+20;
      for(k=a;k<=z;k++)if(notes[k].r!==1){yn=yy(notes[k].n,oy);if(up){if(yn-20<yc)yc=yn-20;}else if(yn+22>yc)yc=yn+22;}
      if(up){for(k=a;k<=z;k++)if(notes[k].sy){yc-=14;break;}}/* yay varsa çatal biraz yukarı */
      yc+=(o.hy||0);if(yc<oy+8)yc=oy+8;
      x1=LAY.pos[a].x-(a===i?5:12);x2=LAY.pos[z].x+(z===j?9:15);
      if(a===i&&notes[a].dy&&(notes[a].dq==="d")===(o.hq==="d"))x1+=16;
      if(z===j&&notes[z].dy&&!/^(cresc|dim)/.test(notes[z].dy)&&(notes[z].dq==="d")===(o.hq==="d"))x2-=14;
      var hh=6,single=(j===i);
      if(single){/* tek nota: kısa çatal; yandaki notanın çatalıyla birleşmesin */
        var nx=LAY.pos[i+1],gap=(nx&&nx.r===r)?nx.x-LAY.pos[i].x:60;
        x2=x1+Math.max(14,Math.min(40,gap-24));hh=Math.max(3,Math.min(6,(x2-x1)/6));
      }else if(x2-x1<30)x2=x1+30;
      ln=(o.hp==="c")?[[x1,yc,x2,yc-hh],[x1,yc,x2,yc+hh]]:[[x1,yc-hh,x2,yc],[x1,yc+hh,x2,yc]];
      h+='<g class="hpin" data-i="'+i+'" style="cursor:grab;touch-action:none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none">'+
        '<rect class="hphit" x="'+(x1-4)+'" y="'+(yc-12)+'" width="'+(x2-x1+8)+'" height="24" fill="transparent" stroke="none" pointer-events="all"/>'+
        ln.map(function(q){return '<line x1="'+q[0]+'" y1="'+q[1]+'" x2="'+q[2]+'" y2="'+q[3]+'"/>';}).join("")+'</g>';
    }
  }
  return h;
}
/* seçili işaret (çatal / yazı notu): dokununca seçilir, ▲▼ ve ok tuşları yukarı-aşağı taşır */
var selMk=null,MKAD={h:"Çatal",x:"Yazı notu",s:"Yay",t:"Bağ",m:"İşaret"},MKM={d:"Dinamik",n:"Nefes",c:"Staccato",f:"Fermata"},MKF={d:["dyx","dyv"],n:["nfx","nfv"],c:["scx","scv"],f:["fex","fev"]};
function mkName(m){return m.t==="m"?MKM[m.k]:MKAD[m.t];}
function mkSelUi(){
  setTimeout(mkDelUi,0);
  var q=document.querySelectorAll("#ed .mksel,.mksel");Array.prototype.forEach.call(q,function(x){x.classList.remove("mksel");});
  if(!selMk)return;
  var g=document.querySelector("#ed "+(selMk.t==="m"?'.mkg[data-k="'+selMk.k+'"]':({h:".hpin",x:".txg",s:".syg",t:".tig"})[selMk.t])+'[data-i="'+selMk.i+'"]');
  if(g)g.classList.add("mksel");else selMk=null;
}
function mkDelUi(){var b=document.getElementById("mkDel");if(b)b.hidden=!selMk;}
function mkDelete(){
  if(!selMk)return false;var o=notes[selMk.i],m=selMk;if(!o){selMk=null;mkDelUi();return false;}
  pushHist();
  if(m.t==="h"){delete o.hp;delete o.hn;delete o.hy;delete o.hq;}
  else if(m.t==="x"){delete o.tx;delete o.txp;delete o.tdx;delete o.tdy;}
  else if(m.t==="s"){var kk=m.i;while(notes[kk]&&notes[kk].sy){delete notes[kk].sy;delete notes[kk].sdy;kk++;}}
  else if(m.t==="t"){delete o.t;delete o.tyo;}
  else if(m.t==="m"){({d:["dy","dq"],n:["nf"],c:["stc"],f:["fe"]})[m.k].concat(MKF[m.k]).forEach(function(k){delete o[k];});}
  selMk=null;commit();mkDelUi();inf.textContent=mkName(m)+" silindi. Geri al ile döndürebilirsiniz. · "+inf.textContent;return true;
}
function mkMove(d){/* d=+1 yukarı, -1 aşağı; işaret seçiliyse true döner */
  if(!selMk)return false;var o=notes[selMk.i];if(!o){selMk=null;return false;}
  pushHist();var st=5,k=selMk.t==="m"?MKF[selMk.k][1]:({h:"hy",x:"tdy",s:"sdy",t:"tyo"})[selMk.t],lim=selMk.t==="x"?120:80;
  var v=Math.max(-lim,Math.min(lim,(o[k]||0)-d*st));if(Math.abs(v)<2)delete o[k];else o[k]=v;
  var m=selMk;commit();selMk=m;mkSelUi();
  inf.textContent=mkName(m)+(d>0?" yukarı":" aşağı")+" taşındı. ▲▼ ile devam edin; vazgeçmek için boş yere dokunun.";
  return true;
}
document.addEventListener("keydown",function(e){
  if(!selMk)return;if(e.key==="Escape"){selMk=null;mkSelUi();return;}
  if((e.key==="Delete"||e.key==="Backspace")&&!(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))){e.preventDefault();e.stopImmediatePropagation();mkDelete();return;}
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||(e.key!=="ArrowUp"&&e.key!=="ArrowDown"))return;
  var t=e.target,tg=t&&t.tagName;if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT"||(t&&t.isContentEditable))return;
  e.preventDefault();e.stopImmediatePropagation();mkMove(e.key==="ArrowUp"?1:-1);
},true);
ed.addEventListener("pointerdown",function(e){if(selMk&&!(e.target.closest&&e.target.closest(".hpin,.txg,.syg,.tig,.mkg"))){selMk=null;mkSelUi();}},true);
/* çatalı fare/parmakla yukarı-aşağı sürükle; çift tıkla: sıfırla */
(function(){
  var dg=null;
  function unit(){var sv=ed.querySelector("svg");var w=sv?sv.getBoundingClientRect().width:ed.getBoundingClientRect().width;var vb=sv&&sv.viewBox&&sv.viewBox.baseVal&&sv.viewBox.baseVal.width?sv.viewBox.baseVal.width:720;return w/vb||1;}
  ed.addEventListener("pointerdown",function(e){var g=e.target.closest&&e.target.closest(".hpin");if(!g)return;e.preventDefault();e.stopPropagation();
    dg={g:g,y:e.clientY,i:+g.getAttribute("data-i"),u:unit(),m:false};try{g.setPointerCapture(e.pointerId);}catch(x){}g.style.cursor="grabbing";ed.style.cursor="grabbing";},true);
  ed.addEventListener("pointermove",function(e){if(!dg)return;var d=(e.clientY-dg.y)/dg.u;if(Math.abs(d)>2)dg.m=true;
    dg.g.setAttribute("transform","translate(0,"+Math.max(-80,Math.min(80,d))+")");},true);
  function fin(e,ok){if(!dg)return;var q=dg,o=notes[q.i];dg=null;ed.style.cursor="";q.g.style.cursor="grab";try{q.g.releasePointerCapture(e.pointerId);}catch(x){}
    var d=(e.clientY-q.y)/q.u;q.g.removeAttribute("transform");
    if(!ok||!o)return;
    if(!q.m){selMk={t:"h",i:q.i};mkSelUi();inf.textContent="Çatal seçildi: ▲▼ düğmeleri ya da ok tuşları taşır, sürükleyebilirsiniz.";return;}
    pushHist();var v=Math.round(Math.max(-80,Math.min(80,(o.hy||0)+d)));if(Math.abs(v)<2)delete o.hy;else o.hy=v;
    commit();inf.textContent="Çatal taşındı. Çift tıklayınca ilk konumuna döner. · "+inf.textContent;}
  ed.addEventListener("pointerup",function(e){fin(e,true);},true);
  ed.addEventListener("pointercancel",function(e){fin(e,false);},true);
  ed.addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".hpin")){e.stopPropagation();e.preventDefault();}},true);
  ed.addEventListener("dblclick",function(e){var g=e.target.closest&&e.target.closest(".hpin");if(!g)return;var o=notes[+g.getAttribute("data-i")];if(!o||!o.hy)return;pushHist();delete o.hy;commit();},true);
})();
(function(){
  var $=function(i){return document.getElementById(i);};
  function put(t){
    var mo=$("more");if(mo)mo.open=false;
    var hasSel=typeof selMode!=="undefined"&&selMode&&selA>=0,a,b;
    if(hasSel){a=selA;b=selB;}
    else{if(!notes.length){inf.textContent="Önce nota yazın.";return;}a=b=(insAt>=0&&insAt<notes.length)?Math.max(0,insAt-1):notes.length-1;if(notes[a].r===1){inf.textContent="Çatal bir notaya konur; sus seçili değil.";return;}}
    var o=notes[a],n=b-a+1,same=(o.hp===t&&o.hn===n);
    pushHist();
    if(same){delete o.hp;delete o.hn;}else{o.hp=t;o.hn=n;}
    if(hasSel){selKeep=true;commit();selA=a;selB=b;draw();selUpd();}else commit();
    inf.textContent=(same?"Çatal kaldırıldı":(t==="c"?"Crescendo":"Decrescendo")+" eklendi ("+n+" nota)")+" · "+inf.textContent;
  }
  $("hpP").addEventListener("click",function(){
    var mo=$("more");if(mo)mo.open=false;
    if(!(typeof selMode!=="undefined"&&selMode&&selA>=0)){inf.textContent="Önce “Seç” ile çatalı olan notayı seçin.";return;}
    var a=selA,b=selB,i,first=null,to;
    for(i=a;i<=b;i++)if(notes[i].hp){first=notes[i];break;}
    if(!first){
      var dn=null;for(i=a;i<=b;i++)if(notes[i].dy){dn=notes[i];break;}
      if(!dn){inf.textContent="Seçimde çatal ya da dinamik harf yok.";return;}
      to=(dn.dq==="d")?"u":"d";pushHist();
      for(i=a;i<=b;i++)if(notes[i].dy){if(to==="d")notes[i].dq="d";else delete notes[i].dq;}
      selKeep=true;commit();selA=a;selB=b;draw();selUpd();
      inf.textContent="Dinamik harf "+(to==="d"?"portenin altına":"portenin üstüne")+" alındı · "+inf.textContent;return;}
    to=(first.hq==="d")?"u":"d";pushHist();
    for(i=a;i<=b;i++)if(notes[i].hp){if(to==="d")notes[i].hq="d";else delete notes[i].hq;}
    selKeep=true;commit();selA=a;selB=b;draw();selUpd();
    inf.textContent="Çatal "+(to==="d"?"portenin altına":"portenin üstüne")+" alındı · "+inf.textContent;
  });
  $("hpC").addEventListener("click",function(){put("c");});
  $("hpD").addEventListener("click",function(){put("d");});
})();
/* ==[/ÖZELLİK: crescendo / decrescendo çatalı]== */
