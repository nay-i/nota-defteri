/* ==[ÖZELLİK: son notayı / seçimi taşı + fare ile yazarken hayali nota]== */
(function(){
  function sound(o){if(o&&o.r!==1&&document.getElementById("kbSndC").checked){try{var c=usAx();plNote(plFreq(o),c.currentTime,.32);}catch(e){}}}
  function mv(d){
    if(Math.abs(d)===1&&typeof mkMove==="function"&&mkMove(d))return;
    var a,b,sel=(typeof selMode!=="undefined"&&selMode&&selA>=0),i,o,mn=1e9,mx=-1e9;
    if(sel){a=selA;b=selB;}
    else{a=b=cpos()-1;if(a<0||!notes[a]){inf.textContent="Önce bir nota yazın.";return;}}
    for(i=a;i<=b;i++){o=notes[i];if(o&&o.r!==1&&typeof o.n==="number"){mn=Math.min(mn,o.n);mx=Math.max(mx,o.n);}}
    if(mn>mx){inf.textContent="Taşınacak nota yok (yalnız sus).";return;}
    if(mn+d<NMIN||mx+d>NMAX){inf.textContent="Porte sınırına sığmadığı için taşınamadı.";return;}
    var an=selAnc;pushHist();
    for(i=a;i<=b;i++){o=notes[i];if(o&&o.r!==1&&typeof o.n==="number")o.n+=d;}
    if(sel)selKeep=true;
    commit();
    if(sel){selA=a;selB=b;selAnc=an;draw();selUpd();}
    sound(notes[b]);
    inf.textContent=(sel?(b-a+1)+" öğe ":nName(notes[a].n)+" notası ")+(Math.abs(d)===7?"1 oktav ":"1 perde ")+(d>0?"yukarı":"aşağı")+" taşındı. · "+inf.textContent;
  }
  [["mvU",1],["mvD",-1],["scOU",7],["scOD",-7]].forEach(function(x){
    var b=document.getElementById(x[0]);if(b)b.addEventListener("click",function(){mv(x[1]);});
  });
  document.addEventListener("keydown",function(e){
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    if(e.key!=="ArrowUp"&&e.key!=="ArrowDown")return;
    var t=e.target,tg=t&&t.tagName;if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT"||(t&&t.isContentEditable))return;
    var h=(location.hash||"").replace("#","");if(h&&h!=="yazim")return;
    if(typeof selMode==="undefined"||!selMode||selA<0)return;
    e.preventDefault();mv(e.key==="ArrowUp"?1:-1);
  });

  /* hayali nota: fare porte üstünde/altında gezerken notanın düşeceği yer görünür */
  var NS="http://www.w3.org/2000/svg",gh=null;
  function clear(){if(gh&&gh.parentNode)gh.parentNode.removeChild(gh);gh=null;}
  function show(e){
    if(e.pointerType&&e.pointerType!=="mouse"){clear();return;}
    if((typeof delMode!=="undefined"&&delMode)||(typeof selMode!=="undefined"&&selMode)||(typeof curMode!=="undefined"&&curMode)||(typeof lyOn!=="undefined"&&lyOn)||(e.buttons&1)){clear();return;}
    if(e.target.closest&&e.target.closest(".hpin,.txg,.syg,.tig,.mkg,.bsx,.bdr,.bdn")){clear();return;}/* taşınabilir işaretin üstünde hayali nota çıkmasın */
    var r=ed.getBoundingClientRect(),vh=ed.viewBox.baseVal.height,vy=(e.clientY-r.top)*(vh/r.height),vx=(e.clientX-r.left)*(720/r.width);
    var row=Math.min(Math.floor(vy/ROW),LAY.rows-1),ly=vy-row*ROW,n=Math.max(NMIN,Math.min(NMAX,2+Math.round((Y0-ly)/7))),oy=row*ROW,y=yy(n,oy),h="",ty;
    if(vx<14||vx>706){clear();return;}
    /* porte dışında kalan yardımcı çizgiler */
    for(ty=Y0+oy+14;ty<=y+0.1;ty+=14)h+='<line x1="'+(vx-13)+'" x2="'+(vx+13)+'" y1="'+ty+'" y2="'+ty+'" stroke="#888" stroke-width="1.3"/>';
    for(ty=Y1+oy-14;ty>=y-0.1;ty-=14)h+='<line x1="'+(vx-13)+'" x2="'+(vx+13)+'" y1="'+ty+'" y2="'+ty+'" stroke="#888" stroke-width="1.3"/>';
    h+='<line x1="10" x2="710" y1="'+y+'" y2="'+y+'" stroke="#2f6fed" stroke-width="1" stroke-dasharray="3 4" opacity=".45"/>';
    h+='<ellipse cx="'+vx+'" cy="'+y+'" rx="8" ry="5.5" fill="#2f6fed" opacity=".45" transform="rotate(-18 '+vx+' '+y+')"/>';
    h+='<text x="'+(vx+14)+'" y="'+(y-8)+'" font-size="11" font-weight="700" fill="#2f6fed" opacity=".9">'+nName(n)+'</text>';
    if(!gh){gh=document.createElementNS(NS,"g");gh.setAttribute("pointer-events","none");gh.id="ghostNote";ed.appendChild(gh);}
    else if(gh.parentNode!==ed)ed.appendChild(gh);
    gh.innerHTML=h;
  }
  ed.addEventListener("pointermove",show);
  ed.addEventListener("pointerleave",clear);
  ed.addEventListener("pointerdown",clear);
})();
/* ==[/ÖZELLİK: son notayı / seçimi taşı + hayali nota]== */
