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
      if(up&&yc<oy+14)yc=oy+14;
      x1=LAY.pos[a].x-(a===i?5:12);x2=LAY.pos[z].x+(z===j?9:15);
      if(a===i&&notes[a].dy)x1+=16;
      if(z===j&&notes[z].dy&&!/^(cresc|dim)/.test(notes[z].dy))x2-=14;
      var hh=6,single=(j===i);
      if(single){/* tek nota: kısa çatal; yandaki notanın çatalıyla birleşmesin */
        var nx=LAY.pos[i+1],gap=(nx&&nx.r===r)?nx.x-LAY.pos[i].x:60;
        x2=x1+Math.max(14,Math.min(40,gap-24));hh=Math.max(3,Math.min(6,(x2-x1)/6));
      }else if(x2-x1<30)x2=x1+30;
      ln=(o.hp==="c")?[[x1,yc,x2,yc-hh],[x1,yc,x2,yc+hh]]:[[x1,yc-hh,x2,yc],[x1,yc+hh,x2,yc]];
      h+='<g class="hpin" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none">'+
        ln.map(function(q){return '<line x1="'+q[0]+'" y1="'+q[1]+'" x2="'+q[2]+'" y2="'+q[3]+'"/>';}).join("")+'</g>';
    }
  }
  return h;
}
(function(){
  var $=function(i){return document.getElementById(i);};
  function put(t){
    var mo=$("more");if(mo)mo.open=false;
    if(!(typeof selMode!=="undefined"&&selMode&&selA>=0)){inf.textContent="Önce “Seç” ile çatalın kapsayacağı notayı ya da notaları seçin.";return;}
    var a=selA,b=selB,o=notes[a],n=b-a+1,same=(o.hp===t&&o.hn===n);
    pushHist();
    if(same){delete o.hp;delete o.hn;}else{o.hp=t;o.hn=n;}
    selKeep=true;commit();selA=a;selB=b;draw();selUpd();
    inf.textContent=(same?"Çatal kaldırıldı":(t==="c"?"Crescendo":"Decrescendo")+" eklendi ("+n+" nota)")+" · "+inf.textContent;
  }
  $("hpP").addEventListener("click",function(){
    var mo=$("more");if(mo)mo.open=false;
    if(!(typeof selMode!=="undefined"&&selMode&&selA>=0)){inf.textContent="Önce “Seç” ile çatalı olan notayı seçin.";return;}
    var a=selA,b=selB,i,first=null,to;
    for(i=a;i<=b;i++)if(notes[i].hp){first=notes[i];break;}
    if(!first){inf.textContent="Seçimde çatal yok.";return;}
    to=(first.hq==="d")?"u":"d";pushHist();
    for(i=a;i<=b;i++)if(notes[i].hp){if(to==="d")notes[i].hq="d";else delete notes[i].hq;}
    selKeep=true;commit();selA=a;selB=b;draw();selUpd();
    inf.textContent="Çatal "+(to==="d"?"portenin altına":"portenin üstüne")+" alındı · "+inf.textContent;
  });
  $("hpC").addEventListener("click",function(){put("c");});
  $("hpD").addEventListener("click",function(){put("d");});
})();
/* ==[/ÖZELLİK: crescendo / decrescendo çatalı]== */
