  function kkLoad(c){
    if(kkB||kkLd)return;kkLd=true;var out=[],n=0;
    KANS.forEach(function(z,i){
      try{
        var b=atob(z.u.split(",")[1]),u=new Uint8Array(b.length),k;for(k=0;k<b.length;k++)u[k]=b.charCodeAt(k);
        var done=function(buf){out[i]={f:z.f,b:buf};if(++n===KANS.length)kkB=out;};
        var pr=c.decodeAudioData(u.buffer,done,function(){if(++n===KANS.length)kkB=out.filter(Boolean);});
        if(pr&&pr.catch)pr.catch(function(){});
      }catch(e){n++;}
    });
  }
  /* ney: gerçek kayıt örnekleri; uzun notalarda ls–le bölümü döngüye alınır */
  var neB=null,neLd=false;
  function neLoad(c){
    if(neB||neLd)return;neLd=true;var out=[],n=0;
    NEYS.forEach(function(z,i){
      try{
        var b=atob(z.u.split(",")[1]),u=new Uint8Array(b.length),k;for(k=0;k<b.length;k++)u[k]=b.charCodeAt(k);
        var done=function(buf){out[i]={f:z.f,ls:z.ls,le:z.le,b:buf};if(++n===NEYS.length)neB=out.filter(Boolean);};
        var pr=c.decodeAudioData(u.buffer,done,function(){if(++n===NEYS.length)neB=out.filter(Boolean);});
        if(pr&&pr.catch)pr.catch(function(){});
      }catch(e){n++;}
    });
  }
  function plNeyK(f,t,d){
    var c=usAx();
    if(!neB||!neB.length){neLoad(c);plKanun(f,t,d);return;}
    var best=null,bd=1e9;neB.forEach(function(z){var q=Math.abs(Math.log(f/z.f));if(q<bd){bd=q;best=z;}});
    var src=c.createBufferSource(),g=c.createGain(),rate=f/best.f,nat=best.b.duration/rate;
    d=Math.max(.15,d);
    src.buffer=best.b;src.playbackRate.value=rate;
    if(d>nat*.9){src.loop=true;src.loopStart=best.ls;src.loopEnd=best.le;}
    var LG=plLG*1.4;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(LG,t+.03);
    g.gain.setValueAtTime(LG,t+d);g.gain.linearRampToValueAtTime(.0001,t+d+.14);
    src.connect(g);g.connect(usOut());src.start(t);src.stop(t+d+.16);plNodes.push(src);
  }
  function plKanunK(f,t,d){
    var c=usAx();
    if(!kkB||!kkB.length){kkLoad(c);plKanun(f,t,d);return;}
    var best=null,bd=1e9;kkB.forEach(function(z){if(!z)return;var q=Math.abs(Math.log(f/z.f));if(q<bd){bd=q;best=z;}});
    if(!best){plKanun(f,t,d);return;}
    var src=c.createBufferSource(),g=c.createGain();d=Math.max(.12,d);
    src.buffer=best.b;src.playbackRate.value=f/best.f;
    var LG=plLG;g.gain.setValueAtTime(LG,t);g.gain.setValueAtTime(LG,t+d);g.gain.exponentialRampToValueAtTime(.0001,t+d+.4);
    src.connect(g);g.connect(usOut());src.start(t);src.stop(t+d+.45);plNodes.push(src);
  }
  /* ==[/ÖZELLİK: gerçek kanun kaydı]== */
  /* ==[ÖZELLİK: çalarken ses sayısı · Claude]== */
  var plOK=0,plOS=0,plLG=1,plDyn=1;
  try{var ok0=parseInt(localStorage.getItem("nd-oct-k"),10),os0=parseInt(localStorage.getItem("nd-oct-s"),10);if(ok0===-1||ok0===1)plOK=ok0;if(os0===-1||os0===1)plOS=os0;}catch(e){}
  /* oktav katı: notanın yanında alt/üst oktavı da çalar; oktav kaydır: tüm çalmayı bir oktav aşağı/yukarı alır. raw=true: referans sesi, kaydırılmaz */
  function plNote(f,t,d,raw){
    var fb=raw?f:f*Math.pow(2,plOS);
    plLG=plDyn;plNote1(fb,t,d);
    if(plOK&&!raw){plLG=plDyn*.6;plNote1(fb*Math.pow(2,plOK),t+.004,d);}
    plLG=1;
  }
  /* ==[/ÖZELLİK: çalarken ses sayısı]== */
  function plNote1(f,t,d){
    if(plVoice==="kanunk"){plKanunK(f,t,d);return;}
    if(plVoice==="ney"){plNeyK(f,t,d);return;}
    if(plVoice==="kanun"){plKanun(f,t,d);return;}
    var c=usAx(),o1=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),g2=c.createGain();
    d=Math.max(.08,d);
    o1.type="sine";o2.type="triangle";o1.frequency.value=f;o2.frequency.value=f*2;g2.gain.value=.22;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3*plLG,t+.035);
    g.gain.setValueAtTime(.3*plLG,t+Math.max(.04,d-.14));g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o1.connect(g);o2.connect(g2);g2.connect(g);g.connect(usOut());
    o1.start(t);o2.start(t);o1.stop(t+d+.03);o2.stop(t+d+.03);plNodes.push(o1,o2);
  }
  function plMark(i){var g=ed.querySelectorAll(".pn"),k;for(k=0;k<g.length;k++)g[k].classList.toggle("on",+g[k].getAttribute("data-i")===i);}
  /* ==[ÖZELLİK: döngü · Claude]== */
  function plLoopOn(){var l=document.getElementById("plLoop");return !!(l&&l.checked);}
  function plEnd(ra,rb){if(plRun&&plLoopOn()){plStop();plPlay(ra,rb);}else plStop();}
  /* ==[/ÖZELLİK: döngü]== */
  function plStop(){
    plTm.forEach(clearTimeout);plTm=[];
    plNodes.forEach(function(n){try{n.stop(0);}catch(e){}});plNodes=[];
    plRun=false;if(plRaf){cancelAnimationFrame(plRaf);plRaf=0;}plHeadHide();plLabel();plMark(-1);
  }
  function plAcc(c,t0,tEnd,q){
    var name=usl.value,u=null,i;
    for(i=0;i<UL.length;i++)if(UL[i].name===name)u=UL[i];
    if(!u)return false;
    var us=q/4,M=US[name]||[4,4],Mu=M[0]*16/M[1],ph=(pu>0&&pu<Mu-.001)?Mu-pu:0,zs=us*(16/u.m),tt=t0-ph*us,bi=0;
    (function pump(){
      if(!plRun)return;
      while(tt<Math.min(tEnd,c.currentTime+1.5)){
        var b=u.b[bi];
        if(tt>=t0-.001)usHit(usInst,b,tt);
        tt+=b.w*zs;bi=(bi+1)%u.b.length;
      }
      if(tt<tEnd)plTm.push(setTimeout(pump,500));
    })();
    return true;
  }
  (function(){
    var sa=document.getElementById("plAhenk");
    if(sa){AHL.forEach(function(z){var o=document.createElement("option");o.value=String(z[1]);o.textContent=z[0]+" ("+z[2]+")";sa.appendChild(o);});
      sa.value=String(AHK);
      sa.addEventListener("change",function(){AHK=parseInt(sa.value,10)||0;try{localStorage.setItem("nd-ahenk-v1",String(AHK));}catch(e){}try{var c=usAx();plNote(440*Math.pow(2,(40-40+AHK)/53),c.currentTime+.03,.9);}catch(e){}});}
    var sk=document.getElementById("plOctK"),so=document.getElementById("plOctS");
    if(sk){sk.value=String(plOK);sk.addEventListener("change",function(){plOK=parseInt(sk.value,10)||0;try{localStorage.setItem("nd-oct-k",String(plOK));}catch(e){}try{var c=usAx();plNote(391.1,c.currentTime+.03,.9);}catch(e){}});}
    if(so){so.value=String(plOS);so.addEventListener("change",function(){plOS=parseInt(so.value,10)||0;try{localStorage.setItem("nd-oct-s",String(plOS));}catch(e){}try{var c=usAx();plNote(391.1,c.currentTime+.03,.9);}catch(e){}});}
    var sel=document.getElementById("plVoiceSel");
    if(!sel)return;
    sel.value=plVoice;if(plVoice==="ney"){document.addEventListener("pointerdown",function once2(){document.removeEventListener("pointerdown",once2);try{neLoad(usAx());}catch(e){}},true);}if(plVoice==="kanunk"){document.addEventListener("pointerdown",function once(){document.removeEventListener("pointerdown",once);try{kkLoad(usAx());}catch(e){}},true);}
    sel.addEventListener("change",function(){
      plVoice=sel.value;if(plVoice==="ney"){try{neLoad(usAx());}catch(e){}}if(plVoice==="kanunk"){try{kkLoad(usAx());}catch(e){}}try{localStorage.setItem("nd-voice",plVoice);}catch(e){}
      try{var c=usAx();plNote(391.1,c.currentTime+.03,.9);}catch(e){}
    });
  })();
  function plLabel(){var b=document.getElementById("plBtn");if(b)plTxt(plRun?"Durdur":((selMode&&selA>=0)?"Seçimi çal":"Çal"));}
  function rangeSeq(a,b){var o=[],i;for(i=a;i<=b;i++)o.push(i);return o;}
  function plHeadDraw(x,r){
    var NS="http://www.w3.org/2000/svg",y1=Y1+r*ROW-30,y2=Y0+r*ROW+22;
    if(!plHead||!ed.contains(plHead)){
      plHead=document.createElementNS(NS,"g");plHead.setAttribute("pointer-events","none");
      var l=document.createElementNS(NS,"line"),g=document.createElementNS(NS,"polygon");
      l.setAttribute("style","stroke:var(--accent);stroke-width:2.4;opacity:.9");g.setAttribute("style","fill:var(--accent)");
      plHead.appendChild(l);plHead.appendChild(g);ed.appendChild(plHead);
    }
    var ln=plHead.firstChild,pg=plHead.lastChild;
    ln.setAttribute("x1",x);ln.setAttribute("x2",x);ln.setAttribute("y1",y1);ln.setAttribute("y2",y2);
    pg.setAttribute("points",(x-7)+","+(y1-11)+" "+(x+7)+","+(y1-11)+" "+x+","+(y1+1));
  }
  function plHeadHide(){if(plHead&&plHead.parentNode)plHead.parentNode.removeChild(plHead);plHead=null;}
  function plFollow(p){
    try{
      var r=ed.getBoundingClientRect(),k=r.height/ed.viewBox.baseVal.height,y=r.top+(p.r*ROW+Y0)*k,
          top=(tbar?tbar.getBoundingClientRect().bottom:60)+12,bot=window.innerHeight-(kbdEl?kbdEl.offsetHeight:0)-12,dy=0,wrap=ed.parentNode,cx=p.x*(r.width/720);
      /* çalan satırın bir altındaki satır da (varsa) dock’un üstünde görünsün; ama çalan satır da ekrandan çıkmasın */
      var nx=Math.min(p.r+1,(LAY&&LAY.rows?LAY.rows:p.r+1)-1),yn=r.top+(nx*ROW+Y0+34)*k;
      if(yn>bot)dy=yn-bot;
      if(dy>0&&y-70*k-dy<top)dy=Math.max(0,y-70*k-top);
      if(y>bot-ROW*k*0.3&&!dy)dy=y-(bot-ROW*k*0.3);
      if(!dy&&y-70*k<top)dy=y-70*k-top;
      if(dy)window.scrollBy({top:dy,behavior:"smooth"});
      if(wrap&&wrap.scrollWidth>wrap.clientWidth){
        if(cx>wrap.scrollLeft+wrap.clientWidth-60)wrap.scrollLeft=cx-wrap.clientWidth*0.4;
        else if(cx<wrap.scrollLeft+40)wrap.scrollLeft=Math.max(0,cx-80);
      }
    }catch(e){}
  }
  function plRafLoop(c){
    var k=0;
    function step(){
      plRaf=0;
      if(!plRun||!plTL.length)return;
      var tn=c.currentTime,seg,nx,a,b,p,x;
      while(k+1<plTL.length&&tn>=plTL[k+1].t0)k++;
      seg=plTL[k];a=LAY.pos[seg.i];
      if(!a)return;
      p=Math.max(0,Math.min(1,(tn-seg.t0)/Math.max(.01,seg.t1-seg.t0)));
      nx=plTL[k+1];b=nx?LAY.pos[nx.i]:null;
      x=a.x+p*((b&&b.r===a.r&&b.x>a.x)?(b.x-a.x):26);
      plHeadDraw(x,a.r);
      if(k!==plK){plK=k;plMark(seg.i);plFollow(a);}
      plRaf=requestAnimationFrame(step);
    }
    plRaf=requestAnimationFrame(step);
  }
  function plSeq(){
    var me=LAY.meas,nm=me.length,out=[],i=0,start=0,pass=1,lastV=0,skipRs=false,done={},g=0,mm,a,z,j,v,jumped=false,sgM=0;
    for(j=0;j<nm;j++){if(me[j].n&&notes[me[j].i0].sg){sgM=j;break;}if(me[j].n&&notes[me[j].i0+me[j].n-1].se){sgM=Math.min(j+1,nm-1);break;}}
    function mv(k){return me[k].n?(notes[me[k].i0].v||0):0;}
    while(i<nm&&g++<4000){
      mm=me[i];if(!mm.n){i++;continue;}
      a=notes[mm.i0];z=notes[mm.i0+mm.n-1];v=mv(i);
      if(lastV===2&&v!==2){pass=1;start=i;}
      if(a.rs&&!(skipRs&&i===start)){start=i;pass=1;}
      skipRs=false;lastV=v;
      if(v&&v!==pass){i++;continue;}
      for(j=0;j<mm.n;j++)out.push(mm.i0+j);
      if(jumped&&z.fn)break;
      if(!jumped&&(z.dc||z.ds)){jumped=true;pass=2;lastV=0;start=0;i=z.dc?0:sgM;continue;}
      if(!jumped&&z.re&&!done[i]){done[i]=true;pass=2;i=start;skipRs=true;continue;}
      if(!jumped&&z.re){pass=1;start=i+1;}
      i++;
    }
    if(!out.length)for(j=0;j<notes.length;j++)out.push(j);
    return out;
  }
  var DYV={pp:.35,p:.5,mp:.65,mf:.8,f:1,ff:1.2,sfz:1.2};
  function plPlay(ra,rb){
    plDyn=1;
    if(!notes.length){inf.textContent="Çalınacak nota yok.";return;}
    var c=usAx(),q=60/Math.max(30,+tmp.value||80),t0=c.currentTime+.2,t=t0,i,o,d,k,seq=(ra!==undefined&&ra>=0)?rangeSeq(ra,rb):plSeq();
    var tS=function(z){return z+1<seq.length&&seq[z+1]===seq[z]+1&&tied(seq[z]);};
    plRun=true;plTxt("Durdur");plTL=[];plK=-1;
    for(k=0;k<seq.length;k++){
      i=seq[k];o=notes[i];d=dur(o)/4*q*(o.fe?2:1);
      if(o.dy&&DYV[o.dy]!==undefined)plDyn=DYV[o.dy];
      if(o.r!==1&&!(k>0&&tS(k-1))){
        var dd=d,jj=k;while(tS(jj)){jj++;dd+=dur(notes[seq[jj]])/4*q*(notes[seq[jj]].fe?2:1);}
        plNote(plFreq(o),t,dd*(jj>k?1:(o.stc?.45:(o.nf?.65:(o.sy?1:.96)))));
      }
      plTL.push({i:i,t0:t,t1:t+d});
      t+=d;
    }
    plDyn=1;
    plRafLoop(c);
    plTm.push(setTimeout(function(){plEnd(ra,rb);},Math.max(0,(t-c.currentTime)*1000)+(plLoopOn()?0:300)));
    if(document.getElementById("plAcc").checked&&!plAcc(c,t0,t,q))inf.textContent+=" · Bu usul için kudüm eşliği henüz yok.";
  }
  document.getElementById("plBtn").addEventListener("click",function(){if(plRun)plStop();else if(selMode&&selA>=0)plPlay(selA,selB);else plPlay();});
  window.addEventListener("hashchange",function(){if(location.hash!=="#yazim"&&plRun)plStop();});
  var micS=null,micAn=null,micCtx=null,micRaf=0,micHist=[],micLast=0,micBuf=null,micT=0;
  function micDetect(buf,sr){
    var n=buf.length,half=n>>1,rms=0,i,tau,sum=0,d,x,yin,max=Math.min(half,Math.floor(sr/70));
    for(i=0;i<n;i++)rms+=buf[i]*buf[i];
    if(Math.sqrt(rms/n)<0.01)return -1;
    yin=new Float32Array(max+1);
    for(tau=1;tau<=max;tau++){d=0;for(i=0;i<half;i++){x=buf[i]-buf[i+tau];d+=x*x;}yin[tau]=d;}
    yin[0]=1;
    for(tau=1;tau<=max;tau++){sum+=yin[tau];yin[tau]=sum?yin[tau]*tau/sum:1;}
    for(tau=2;tau<max;tau++){
      if(yin[tau]<0.12){
        while(tau+1<max&&yin[tau+1]<yin[tau])tau++;
        var a=yin[tau-1],b=yin[tau],c=yin[tau+1],den=2*(a-2*b+c);
        return sr/(tau+(den?(a-c)/den:0));
      }
    }
    return -1;
  }
  function micShow(f){
    var N=document.getElementById("micN"),F=document.getElementById("micF"),D=document.getElementById("micD"),nd=document.getElementById("needle");
    if(!(f>0)){N.textContent="—";F.textContent="—";D.textContent="—";nd.style.opacity=0;return;}
    var kf=40+53*Math.log(f/440)/Math.LN2,kr=Math.round(kf),dev=kf-kr,best=null,n,e;
    for(n=-8;n<=22;n++){e=kr-na(n);if(best===null||Math.abs(e)<Math.abs(best.e))best={n:n,e:e};}
    N.textContent=NM[md(best.n)]+(Math.floor(best.n/7)+4)+(best.e?(best.e>0?" +":" −")+Math.abs(best.e)+" k":"");
    F.textContent=f.toFixed(1)+" Hz";
    D.textContent=(dev>=0?"+":"−")+Math.abs(dev).toFixed(2).replace(".",",")+" koma";
    nd.style.opacity=1;nd.style.left=(50+Math.max(-0.5,Math.min(0.5,dev))*100)+"%";
  }
  function micTick(){
    if(!micAn)return;
    var now=performance.now();
    if(now-micT>=60){
      micT=now;
      micAn.getFloatTimeDomainData(micBuf);
      var f=micDetect(micBuf,micCtx.sampleRate),r=0,i,s;
      for(i=0;i<micBuf.length;i+=8)r+=micBuf[i]*micBuf[i];
      document.getElementById("micLv").style.width=Math.min(100,Math.sqrt(r/(micBuf.length/8))*400)+"%";
      if(f>0){micHist.push(f);if(micHist.length>5)micHist.shift();s=micHist.slice().sort(function(a,b){return a-b;});micShow(s[s.length>>1]);micLast=now;}
      else if(now-micLast>400){micHist=[];micShow(-1);}
    }
    micRaf=requestAnimationFrame(micTick);
  }
  function micStop(){
    cancelAnimationFrame(micRaf);
    if(micS)micS.getTracks().forEach(function(t){t.stop();});
    if(micCtx){try{micCtx.close();}catch(e){}}
    micS=null;micCtx=null;micAn=null;micHist=[];
    document.getElementById("micBtn").textContent="Mikrofonu aç";
    document.getElementById("micLv").style.width="0";micShow(-1);
    document.getElementById("micMsg").textContent="Mikrofon kapalı.";
  }
  function micFail(m,t){
    var d="Tanı: "+location.protocol+" · güvenli bağlam "+(window.isSecureContext?"evet":"hayır")+" · çerçeve içinde "+(window.top!==window?"evet":"hayır")+" · mikrofon API "+((navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)?"var":"yok");
    m.textContent=t+" ("+d+")";
    try{navigator.permissions.query({name:"microphone"}).then(function(r){m.textContent=t+" ("+d+" · izin durumu "+r.state+")";}).catch(function(){});}catch(e){}
  }
  function micStart(){
    var m=document.getElementById("micMsg");
    if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){micFail(m,"Bu tarayıcıda ya da bu sayfada mikrofon kullanılamıyor.");return;}
    m.textContent="Mikrofon izni bekleniyor…";
    navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}).then(function(st){
      var C=window.AudioContext||window.webkitAudioContext;
      micS=st;micCtx=new C();if(micCtx.resume)micCtx.resume();
      micAn=micCtx.createAnalyser();micAn.fftSize=4096;micBuf=new Float32Array(micAn.fftSize);
      micCtx.createMediaStreamSource(st).connect(micAn);
      document.getElementById("micBtn").textContent="Mikrofonu kapat";
      m.textContent="Mikrofon açık. Bir ses söyleyin ya da çalın.";micLast=0;micTick();
    }).catch(function(e){micFail(m,(e&&e.name==="NotAllowedError")?"Mikrofon izni verilmedi ya da bu sayfada engellendi. Aşağıdaki “Kayıttan nota” bölümünü kullanabilirsiniz.":"Mikrofon açılamadı"+(e&&e.name?" ("+e.name+")":"")+".");});
  }
  document.getElementById("micBtn").addEventListener("click",function(){if(micS)micStop();else micStart();});
  document.getElementById("refBtn").addEventListener("click",function(){plNote(440,usAx().currentTime+.05,1.6,true);});
  window.addEventListener("hashchange",function(){if(location.hash!=="#egzersiz"&&micS)micStop();});
  var auNotes=[],AU_OK=[0,1,4,5,8,9],auCand=null;
  function auCands(){
    if(auCand)return auCand;auCand=[];var n,i,e;
    for(n=-8;n<=22;n++)for(i=0;i<AU_OK.length;i++){e=AU_OK[i];auCand.push({n:n,e:e,a:na(n)+e});if(e)auCand.push({n:n,e:-e,a:na(n)-e});}
    return auCand;
  }
  function auPick(kf){
    var c=auCands(),b=null,i,d;
    for(i=0;i<c.length;i++){d=Math.abs(c[i].a-kf)+Math.abs(c[i].e)*0.001;if(b===null||d<b.d)b={c:c[i],d:d};}
    return b.c;
  }
  function auNear(u){var i,b=null,d;for(i=0;i<VAL.length;i++){d=Math.abs(VAL[i][0]-u);if(b===null||d<b.d)b={v:VAL[i],d:d};}return b.v;}
  function auBuild(fr,hop,q){
    var segs=[],cur=null,gap=0,out=[],i;
    function close(){if(cur&&cur.t1-cur.t0>=0.11)segs.push({t0:cur.t0,t1:cur.t1,kf:cur.s/cur.n});cur=null;}
    fr.forEach(function(p){
      if(p.kf===null){gap++;if(gap>=2)close();return;}
      gap=0;
      if(cur&&Math.abs(p.kf-cur.s/cur.n)<0.9){cur.s+=p.kf;cur.n++;cur.t1=p.t+hop;}
      else{close();cur={t0:p.t,t1:p.t+hop,s:p.kf,n:1};}
    });
    close();
    if(!segs.length)return null;
    var picks=segs.map(function(s){return auPick(s.kf);}),
        med=picks.map(function(c){return c.n;}).sort(function(a,b){return a-b;})[picks.length>>1],
        shift=7*Math.round((7-med)/7),prev=0;
    segs.forEach(function(s,i){
      var c=picks[i],n=c.n+shift,e=c.e,flag=Math.abs(c.a-s.kf)>0.6,u=(s.t1-s.t0)/q*4,nv=auNear(u),g=s.t0-prev,o,r;
      if(i>0&&g>=q*0.4){r=auNear(Math.min(16,g/q*4));out.push(r[2]?{r:1,d:r[1],p:1}:{r:1,d:r[1]});}
      if(Math.abs(nv[0]-u)/u>0.3)flag=true;
      if(n<NMIN){n+=7;flag=true;}else if(n>NMAX){n-=7;flag=true;}
      o={n:n,k:(e===key[md(n)]?0:(e===0?"n":e)),d:nv[1]};
      if(nv[2])o.p=1;
      if(flag)o.s=1;
      out.push(o);prev=s.t1;
    });
    return {notes:out,count:segs.length,shift:shift,segs:segs,picks:picks};
  }
