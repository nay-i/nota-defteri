/* ==[ÖZELLİK: akort · Dijital görünüm (koyu ekran: perde adı, sent ölçeri, spektrum) · Claude]==
   Tambur (Dikey) ile aynı ölçüm verisini kullanır; yalnız gösterimi değiştirir. tnRender/tnIdle buraya bildirir. */
/* Vuru (üç telin birbirine yakın perdeleri yüzünden sesin dalgalanması): son ~3 sn'lik ses şiddeti zarfındaki dalgalanma hızı.
   env: [{t:ms, v:rms}] ; dönüş: Hz ya da null (ölçülemiyor) */
function dgBeat(env){
  var n=env.length,i,a,b,sx=0,sy=0,sxx=0,sxy=0,y=[],m,z=0,last=null,zc=[],dur,ys;
  if(n<30)return null;
  dur=(env[n-1].t-env[0].t)/1000;if(dur<1.2)return null;
  for(i=0;i<n;i++){var v=Math.log(Math.max(1e-5,env[i].v)),x=(env[i].t-env[0].t)/1000;y.push(v);sx+=x;sy+=v;sxx+=x*x;sxy+=x*v;}
  b=(n*sxy-sx*sy)/(n*sxx-sx*sx||1);a=(sy-b*sx)/n;
  for(i=0;i<n;i++)y[i]-=a+b*((env[i].t-env[0].t)/1000);
  /* hafif yumuşatma */
  ys=y.map(function(q,k){return ((y[k-1]===undefined?q:y[k-1])+q+(y[k+1]===undefined?q:y[k+1]))/3;});
  m=0;for(i=0;i<n;i++)m+=Math.abs(ys[i]);m/=n;if(m<0.04)return 0;
  for(i=1;i<n;i++){if(ys[i-1]<0&&ys[i]>=0)zc.push(env[i].t);}
  if(zc.length<2)return 0;
  return (zc.length-1)/((zc[zc.length-1]-zc[0])/1000);
}
var dgEnv=[];
var tnHz=false,dgSm=null,dgRaf=0,dgLast=null,dgOk=0,dgOkDone=false;
function dgKaba(n){return String(n||"").replace(/^Kaba /,"");}
/* Kanun mandal rehberi: açık telin (doğal perde) mandal konumları, koma olarak (Arel–Ezgi 24 perde sisteminde) */
var DG_MD=[["Açık",0],["Bakiye",4],["K. Mücenneb",5],["B. Mücenneb",8],["Tanini",9]],dgMdKey="";
function dgMandal(){
  var el=$u("dgMd"),h="",i,k,j,key;
  if(!el)return;
  if(tnS.inst!=="kanun"){el.hidden=true;return;}
  el.hidden=false;
  key=tnLock+"|"+tnMandBase+"|"+tnS.ah+"|"+tnS.ref+"|"+tnS.ince+"|"+tnS.a53+"|"+tnS.kok;
  if(key===dgMdKey)return;dgMdKey=key;
  if(tnLock===null||tnMandBase===null){el.innerHTML='<div class="dg-mh">Mandal için önce bir tel seçip <b>Perdeye kilitle</b>yin</div>';return;}
  h='<div class="dg-mt">'+dgKaba(tnPerdeAd(tnMandBase,tnPcOf(tnMandBase)))+' teli · mandal</div><div class="dg-mc">';
  for(i=0;i<DG_MD.length;i++){k=DG_MD[i][1];j=tnMandBase+k;
    h+='<button type="button" data-k="'+k+'" class="'+(tnLock===j?"on":"")+'"><span>'+DG_MD[i][0]+'</span><b>'+tnFmt(tnFreqJ(j),1)+' Hz</b></button>';}
  el.innerHTML=h+'</div>';
}
function dgMdClick(e){
  var b=e.target.closest&&e.target.closest("button[data-k]");if(!b||tnMandBase===null)return;
  tnMandChip=true;try{tnLockSet(tnMandBase+(+b.getAttribute("data-k")));}finally{tnMandChip=false;}
  dgMdKey="";dgMandal();
}
function dgBuild(){
  var m=$u("dgMeter"),h="",i;
  if(!m||m.getAttribute("data-b"))return;m.setAttribute("data-b","1");
  for(i=-20;i<=20;i++)h+='<i class="'+(i===0?"z0":(i%5===0?"m":""))+'" style="left:'+(50+i*2.5)+'%"></i>';
  m.insertAdjacentHTML("afterbegin",'<div class="dg-zone" id="dgZone"></div>'+h);
}
function dgRender(r){
  var el=$u("dgName");if(!el)return;dgLast=r;dgMandal();
  var nm,sub="",c=0,on=!!r,ct,arr="",tol=tnS.tol;
  dgBuild();
  if(r){
    nm=(r.j===null||tnS.mode==="serbest")?r.snd0:dgKaba(r.pd);
    var mm=/^(.*?)\s([+−-]\d+ koma)$/.exec(nm);if(mm){nm=mm[1];sub=mm[2]+" (ara perde)";}
    c=r.c;tol=r.tol||tnS.tol;
    $u("dgWr").textContent=(r.j===null)?r.snd0:r.wr;
    $u("dgSn").textContent=r.snd;
    $u("dgJ").textContent=(r.j===null)?"—":(r.j===0?"0":(r.j>0?"+":"−")+Math.abs(r.j))+" koma";
    $u("dgHz").textContent=tnFmt(r.f,1)+" Hz";
    ct=Math.abs(c)>=100?(c>0?"+":"−")+Math.round(Math.abs(c)):tnSg(c);
    $u("dgCt").textContent=ct+" c";
    arr=Math.abs(c)<=tol?"ok":(c>0?"hi":"lo");
  }else{
    nm=($u("tnNote").textContent||"—");
    $u("dgWr").textContent="—";$u("dgSn").textContent="—";$u("dgJ").textContent="—";
    $u("dgHz").textContent="—";$u("dgCt").textContent="—";
  }
  el.textContent=nm;el.className="dg-name"+(nm.length>13?" s3":(nm.length>8?" s2":""))+(on?"":" off");
  if(r&&tnS.inst==="kanun"&&tnS.tel==="uc"){var bt=dgBeat(dgEnv);sub=(sub?sub+" · ":"")+(bt===null?"Vuru ölçülüyor…":(bt<0.3?"Vuru yok · teller eşit ✓":"Vuru "+tnFmt(bt,1)+" Hz · teller eşit değil"));}
  if(!r)dgEnv=[];
  $u("dgSub").textContent=r?sub:($u("tnSub").textContent||"");
  $u("dgTg").textContent=$u("tnHzLine").textContent;
  $u("dgArr").setAttribute("data-a",arr);
  var tg=$u("tnDg"),bn=$u("dgBan"),now=performance.now(),kan=tnS.inst==="kanun";
  tg.setAttribute("data-a",arr);
  if(arr==="ok"){if(!dgOk)dgOk=now;if(now-dgOk>1000&&!dgOkDone){dgOkDone=true;try{if(navigator.vibrate)navigator.vibrate(70);}catch(e){}}}
  else{dgOk=0;if(arr)dgOkDone=false;}
  bn.textContent=!r?(tnMs?"Bir ses çalın":"Mikrofonu açın"):(arr==="ok"?(dgOkDone?"✓ AKORTLANDI":"✓ AKORTLU"):(arr==="lo"?"SESİ YÜKSELT ▲":"SESİ ALÇALT ▼"));
  bn.className="dg-ban"+(r?" a-"+arr:"");
  if(r&&kan&&now-tnLast>400)bn.textContent+=" · son ölçüm";
  var k=$u("dgKnob"),z=$u("dgZone");
  if(k){k.style.left=(50+Math.max(-1,Math.min(1,c/50))*50)+"%";k.style.opacity=on?"1":".25";}
  if(z){var zl=Math.min(50,tol)/50*50;z.style.left=(50-zl)+"%";z.style.width=(zl*2)+"%";}
}
function dgSpec(){
  dgRaf=0;
  var dv=$u("tnDev"),cv=$u("dgSp");
  if(!dv||dv.getAttribute("data-dir")!=="d"||!cv||cv.offsetParent===null){return;}
  var dpr=Math.min(2,window.devicePixelRatio||1),W=Math.round(cv.clientWidth*dpr),H=Math.round(cv.clientHeight*dpr),g=cv.getContext("2d"),i,x,y,f,b,bins,sr,N,fmin=60,fmax=4000,lf=Math.log(fmin),lr=Math.log(fmax/fmin),fs=[100,200,500,1000,2000],st=getComputedStyle(dv);
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
  g.clearRect(0,0,W,H);
  g.font=(10*dpr)+"px system-ui,sans-serif";g.textBaseline="bottom";
  g.strokeStyle="rgba(255,255,255,.10)";g.fillStyle="rgba(255,255,255,.45)";g.lineWidth=1;
  for(i=0;i<fs.length;i++){x=Math.round((Math.log(fs[i])-lf)/lr*W)+.5;g.beginPath();g.moveTo(x,0);g.lineTo(x,H-14*dpr);g.stroke();g.fillText(fs[i]>=1000?(fs[i]/1000)+"k":fs[i],x+3*dpr,H-1);}
  for(i=1;i<4;i++){y=Math.round((H-14*dpr)*i/4)+.5;g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();}
  if(tnAn&&tnCtx&&!tnS.out){
    N=tnAn.frequencyBinCount;if(!dgSm||dgSm.length!==N)dgSm=new Float32Array(N).fill(-120);
    bins=new Float32Array(N);tnAn.getFloatFrequencyData(bins);sr=tnCtx.sampleRate;
    for(i=0;i<N;i++){b=bins[i];if(!isFinite(b))b=-120;dgSm[i]=b>dgSm[i]?b:dgSm[i]*.82+b*.18;}
    g.beginPath();var H2=H-14*dpr,first=true,lastx=-1;
    for(x=0;x<W;x+=1){
      f=Math.exp(lf+x/W*lr);var i0=Math.floor(f*2*N/sr),i1=Math.max(i0,Math.floor(Math.exp(lf+(x+1)/W*lr)*2*N/sr)),mx=-120,q;
      for(q=i0;q<=i1&&q<N;q++)if(dgSm[q]>mx)mx=dgSm[q];
      y=H2-Math.max(0,Math.min(1,(mx+95)/70))*H2*.95;
      if(first){g.moveTo(x,y);first=false;}else g.lineTo(x,y);
    }
    g.strokeStyle="#5fe08a";g.lineWidth=1.6*dpr;g.stroke();
    g.lineTo(W,H2);g.lineTo(0,H2);g.closePath();g.fillStyle="rgba(95,224,138,.10)";g.fill();
  }else{
    g.fillStyle="rgba(255,255,255,.4)";g.textBaseline="middle";g.textAlign="center";g.font=(12*dpr)+"px system-ui,sans-serif";
    g.fillText(tnS.out?"Ses veriliyor":"Spektrum için mikrofonu açın",W/2,H*.42);g.textAlign="start";
  }
  if(dgLast&&dgLast.f&&!tnS.out){
    x=(Math.log(dgLast.f)-lf)/lr*W;
    if(x>=0&&x<=W){g.strokeStyle="#fff";g.lineWidth=2*dpr;g.beginPath();g.moveTo(x,0);g.lineTo(x,H-14*dpr);g.stroke();
      g.fillStyle="#fff";g.beginPath();g.moveTo(x-6*dpr,0);g.lineTo(x+6*dpr,0);g.lineTo(x,9*dpr);g.fill();}
    if(dgLast.tf){x=(Math.log(dgLast.tf)-lf)/lr*W;if(x>=0&&x<=W){g.setLineDash([4*dpr,4*dpr]);g.strokeStyle="#f0c24b";g.lineWidth=1.5*dpr;g.beginPath();g.moveTo(x,0);g.lineTo(x,H-14*dpr);g.stroke();g.setLineDash([]);}}
  }
  dgRaf=requestAnimationFrame(dgSpec);
}
function dgApply(){
  var dv=$u("tnDev"),b=$u("tnCDir");
  tnS.dir=(tnS.dir==="d")?"d":"v";
  dv.setAttribute("data-dir",tnS.dir);
  if(b)b.textContent=tnS.dir==="d"?"▦ Dijital":"◎ Tambur";
  if(tnS.dir==="d"){dgBuild();dgRender(tnLastR||null);if(!dgRaf)dgRaf=requestAnimationFrame(dgSpec);}
  else if(window.__tnDrumFit){window.__tnDrumFit();tnWhFor="";tnBuildWheel();tnKick();}
}
(function(){
  var md=$u("dgMd");if(md)md.addEventListener("click",dgMdClick);
  var b=$u("tnCDir");
  if(b)b.addEventListener("click",function(){tnS.dir=(tnS.dir==="d")?"v":"d";tnSave();dgApply();});
  window.addEventListener("hashchange",function(){if(tnS.dir==="d"&&!dgRaf)dgRaf=requestAnimationFrame(dgSpec);});
  dgApply();
})();
/* ==[/ÖZELLİK: akort · Dijital görünüm]== */
