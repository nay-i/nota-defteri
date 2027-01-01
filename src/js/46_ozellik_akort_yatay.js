/* ==[ÖZELLİK: akort · yatay tambur düzeni (Dikey / Yatay seçilebilir) · Claude]==
   Aynı durum (tnCur.u, tnCur.s) ile çalışır; yalnız çizim ve sürükleme ekseni değişir. */
var tnHz=false;
function tnHKaba(n){return String(n||"").replace(/^Kaba /,"");}
function tnHInfo(){
  var per=tnS.mode==="serbest"?12:53,two=per!==12,S=two?[96,68,72]:[74,70],T=[6],k;
  for(k=1;k<S.length;k++)T.push(T[k-1]+S[k-1]+8);
  return {per:per,two:two,n:S.length,S:S,T:T,H:T[S.length-1]+S[S.length-1]+6};
}
function tnHTxt(el,name,ya,yb){
  var w=String(name||"").split(" "),a,b;
  while(el.firstChild)el.removeChild(el.firstChild);
  if(w.length>1){a=w.shift();b=w.join(" ");}else{a="";b=w[0];}
  [[a,ya],[b,yb]].forEach(function(q){if(!q[0])return;var t=document.createElementNS("http://www.w3.org/2000/svg","tspan");t.setAttribute("x","0");t.setAttribute("y",q[1]);t.textContent=q[0];el.appendChild(t);});
}
function tnHBuild(){
  var I=tnHInfo(),per=I.per,key="h|"+per+"|"+tnS.lang+"|"+tnS.ah+"|"+tnRefHz(),sv=$u("tnWh"),W=360,m,pc,e,nat,len,i,k,h1="",h2="",h3="",ah0,faces="",c,T=I.T,S=I.S,tk=[],ni,lo;
  if(tnWhFor===key)return;tnWhFor=key;
  for(c=0;c<I.n;c++)tk.push(T[c]+S[c]-22);
  TNW.H=I.H;TNW.per=per;TNW.pk=8.6;TNW.pk12=46;TNW.y3=T[2]||9999;TNW.R=1;
  sv.setAttribute("viewBox","0 0 "+W+" "+I.H);
  ah0=TN_AH[tnS.ah][0]+12;TNW.ah=ah0;tnCur.per=per;
  function strip(t,h){return '<rect x="3" y="'+(t-2)+'" width="354" height="'+(h+4)+'" rx="10" fill="url(#hB)"/><rect x="6" y="'+t+'" width="348" height="'+h+'" rx="8" fill="#0c0d0e"/><rect x="8" y="'+(t+2)+'" width="344" height="'+(h-4)+'" rx="7" fill="url(#hF)"/>';}
  for(c=0;c<I.n;c++)faces+=strip(T[c],S[c]);
  function cap(t,a,b){return '<text class="hcap" x="14" y="'+(t+12)+'">'+a+'<tspan class="hcd"> · '+b+'</tspan></text>';}
  for(m=0;m<per;m++){
    if(per===12){
      var nm=TN_NM[m],nt=nm.indexOf("♭")<0&&nm.indexOf("♯")<0;
      h1+='<g class="dr" data-m="'+m+'" data-l="'+tnLetterize(nm)+'"><line class="dt dtN" x1="0" x2="0" y1="'+tk[0]+'" y2="'+(tk[0]+(nt?20:13))+'"/><text class="dl" style="font-size:'+(nt?30:25)+'px" x="0" y="'+(T[0]+44)+'"></text></g>';
      h2+='<g class="dr" data-m="'+m+'"><line class="dt dtN" x1="0" x2="0" y1="'+tk[1]+'" y2="'+(tk[1]+(nt?20:13))+'"/><text class="dh" x="0" y="'+(T[1]+42)+'"></text></g>';
      continue;
    }
    pc=(40+m)%53;e=TN_PD[pc];nat=TN_NAT.indexOf(pc)>=0;len=nat?20:(e?12:6);
    ni=TN_NAT.indexOf(pc);lo=nat&&((pc-TN_NAT[(ni+6)%7]+53)%53<7);
    h1+='<g class="dr" data-m="'+m+'" data-pc="'+pc+'" data-lo="'+(lo?1:0)+'"><line class="dt'+(nat?" dtN":(e?" dtE":""))+'" x1="0" x2="0" y1="'+tk[0]+'" y2="'+(tk[0]+len)+'"/>'+(nat?'<text class="dn" x="0" y="0"></text>':'')+'</g>';
    h2+='<g class="dr" data-m="'+m+'"><line class="dt'+(nat?" dtN":(e?" dtE":""))+'" x1="0" x2="0" y1="'+tk[1]+'" y2="'+(tk[1]+len)+'"/>'+(nat?'<text class="dw" x="0" y="'+(T[1]+42)+'">'+tnWr(pc)+'</text>':'')+'</g>';
  }
  if(I.two){
    for(k=0;k<120;k++){
      nat=(k%10===0);i=k/10;
      h3+='<g class="dr" data-s="'+(k/10)+'" '+(nat?'data-i="'+i+'"':'')+'><line class="dt'+(nat?" dtN":(k%10===5?" dtE":""))+'" x1="0" x2="0" y1="'+tk[2]+'" y2="'+(tk[2]+(nat?20:(k%10===5?12:6)))+'"/>'+(nat?'<text class="d3n" style="font-size:'+(TN_NM[i].length>2?19:23)+'px" x="0" y="'+(T[2]+41)+'"></text>':'')+'</g>';
    }
  }
  $u("tnRot").innerHTML='<defs>'+
    '<linearGradient id="hB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffbd8"/><stop offset=".22" stop-color="#d8b44a"/><stop offset=".42" stop-color="#fff1a8"/><stop offset=".7" stop-color="#b8913a"/><stop offset="1" stop-color="#f6df8a"/></linearGradient>'+
    '<linearGradient id="hF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdb878"/><stop offset=".2" stop-color="#f3e6b8"/><stop offset=".5" stop-color="#fff8dc"/><stop offset=".8" stop-color="#f3e6b8"/><stop offset="1" stop-color="#cdb878"/></linearGradient>'+
    '<linearGradient id="hS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a2508" stop-opacity=".55"/><stop offset=".14" stop-color="#3a2508" stop-opacity=".08"/><stop offset=".5" stop-opacity="0"/><stop offset=".86" stop-color="#3a2508" stop-opacity=".08"/><stop offset="1" stop-color="#3a2508" stop-opacity=".55"/></linearGradient>'+
    '<clipPath id="hC"><rect x="8" y="0" width="344" height="'+I.H+'"/></clipPath></defs>'+
    faces+
    '<g clip-path="url(#hC)"><g id="hD1">'+h1+'</g><g id="hD2">'+h2+'</g>'+(I.two?'<g id="hD3">'+h3+'</g>':'')+'</g>'+
    (function(){var o="",cc;for(cc=0;cc<I.n;cc++)o+='<rect x="8" y="'+(T[cc]+2)+'" width="344" height="'+(S[cc]-4)+'" rx="7" fill="url(#hS)" pointer-events="none"/>';return o;})()+
    (per===12?cap(T[0],"NOTA","çalınan Batı sesi")+cap(T[1],"FREKANS","Hz cinsinden"):cap(T[0],"PERDE","Türk müziği perde adı")+cap(T[1],"YAZILAN NOTA","partide yazıldığı gibi")+cap(T[2],"DUYULAN NOTA","gerçekte çıkan Batı sesi"))+
    '<rect class="hcl" x="178.5" y="2" width="3" height="'+(I.H-4)+'" rx="1.5"/>';
  TNW.rows=Array.prototype.slice.call($u("tnRot").querySelectorAll(".dr")).map(function(g){
    var ii=g.getAttribute("data-i"),pp=g.getAttribute("data-pc"),lb=g.getAttribute("data-l"),tt=g.querySelectorAll("text"),lw=g.getAttribute("data-lo")==="1";
    return {lb:lb,lt:lb?tt[0]:null,ht:(lb===null&&per===12)?tt[0]:null,g:g,m:+g.getAttribute("data-m"),s:g.hasAttribute("data-s")?+g.getAttribute("data-s"):null,i:ii===null?-1:+ii,tx:ii===null?null:g.querySelector("text"),o:-99,nt:pp===null?null:g.querySelector("text"),pc:+pp,p:-999,ya:T[0]+(lw?56:28),yb:T[0]+(lw?69:42)};
  });
  TNW.kn=null;
  var pt=I.H;$u("tnPtr").setAttribute("d","M173 0h14l-7 9zM173 "+pt+"h14l-7 -9z");
  tnHDraw();
}
function tnHDraw(){
  var per=TNW.per||53,u=tnCur.u,pk=per===12?TNW.pk12:TNW.pk,i,r,d,x,n,o,S,pkS=TNW.pk*53/12,ax,op;
  if(tnDragging||tnS.out)tnCur.s=12*u/53+TNW.ah;
  S=tnCur.s;
  for(i=0;i<TNW.rows.length;i++){
    r=TNW.rows[i];
    if(r.s!==null){
      d=r.s-S;d-=12*Math.round(d/12);ax=d*pkS;
      if(ax>168||ax<-168){r.g.setAttribute("visibility","hidden");continue;}
      r.g.setAttribute("transform","translate("+(180+ax).toFixed(1)+" 0)");
      r.g.setAttribute("opacity",(1-0.75*Math.pow(ax/170,2)).toFixed(2));r.g.removeAttribute("visibility");
      if(r.tx){o=Math.floor((Math.round(S+d)+9)/12)+4;if(r.o!==o){r.o=o;r.tx.textContent=TN_NM[r.i].replace(/^(Sol|Do|Re|Mi|Fa|La|Si)/,function(mm){return TN_LET[TN_SOL.indexOf(mm)];})+tnSub(o);}}
      continue;
    }
    d=r.m-u;d-=per*Math.round(d/per);ax=d*pk;
    if(ax>168||ax<-168){r.g.setAttribute("visibility","hidden");continue;}
    r.g.setAttribute("transform","translate("+(180+ax).toFixed(1)+" 0)");
    r.g.setAttribute("opacity",(1-0.75*Math.pow(ax/170,2)).toFixed(2));r.g.removeAttribute("visibility");
    if(per===12&&(r.lt||r.ht)){
      n=Math.round(u+d);
      if(r.p!==n){r.p=n;o=4+Math.floor((n+9)/12);
        if(r.lt)r.lt.textContent=r.lb+tnSub(o);
        else{var hf=tnRefHz()*Math.pow(2,n/12);r.ht.textContent=tnFmt(hf,hf<100?2:1)+" Hz";}}
    }
    if(r.nt){n=Math.round(u+d);if(r.p!==n){r.p=n;tnHTxt(r.nt,tnHKaba(tnPerdeAd(n,r.pc)),r.ya,r.yb);}}
  }
}
function tnHApply(){
  var dv=$u("tnDev"),sv=$u("tnWh"),was=tnHz;
  tnHz=(tnS.dir==="h");
  dv.setAttribute("data-dir",tnHz?"h":"v");
  var b=$u("tnCDir");if(b)b.textContent=tnHz?"↔ Yatay":"↕ Dikey";
  var t=document.querySelector("#v-akort .vm-t"),bb=document.querySelector("#v-akort .vm-b");
  if(t)t.textContent=tnHz?"TİZ ▶":"TİZ ▲";if(bb)bb.textContent=tnHz?"◀ PES":"▼ PES";
  tnWhFor="";
  if(!tnHz&&was){TNW.H=300;TNW.R=(300/2-8)/Math.sin(82*Math.PI/180);sv.setAttribute("viewBox","0 0 360 300");}
  if(window.__tnDrumFit)window.__tnDrumFit();
  tnBuildWheel();tnBuildScale();tnKick();
}
(function(){
  var b=$u("tnCDir");
  if(b)b.addEventListener("click",function(){tnS.dir=(tnS.dir==="h")?"v":"h";tnSave();tnHApply();});
  if(tnS.dir==="h"||$u("tnCDir"))tnHApply();
})();
/* ==[/ÖZELLİK: akort · yatay tambur düzeni]== */
