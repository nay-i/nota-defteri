  document.getElementById("ld").addEventListener("click",function(){
    try{
      var a=JSON.parse(dat.value);
      if(!valid(a))throw 0;
      pushHist();notes=a.map(function(o){var z=o.r===1?{r:1,d:o.d}:{n:o.n,k:o.k,d:o.d};if(o.p)z.p=o.p;if(o.tr)z.tr=1;if(o.s)z.s=1;if(o.t)z.t=1;if(o.rs)z.rs=1;if(o.re)z.re=1;if(o.v)z.v=o.v;if(o.w){z.w=o.w;if(o.wh)z.wh=1;}if(o.w2){z.w2=o.w2;if(o.wh2)z.wh2=1;}if(o.w3){z.w3=o.w3;if(o.wh3)z.wh3=1;}if(o.w4){z.w4=o.w4;if(o.wh4)z.wh4=1;}if(o.w5){z.w5=o.w5;if(o.wh5)z.wh5=1;}if(o.sg)z.sg=1;if(o.se)z.se=1;if(o.fn)z.fn=1;if(o.dc)z.dc=1;if(o.ds)z.ds=1;if(o.fe)z.fe=1;if(o.stc)z.stc=1;if(o.dy)z.dy=o.dy;if(o.nf)z.nf=1;if(o.sy)z.sy=o.sy;if(o.sdy)z.sdy=o.sdy;if(o.tyo)z.tyo=o.tyo;if(o.bl)z.bl=o.bl;if(o.bm)z.bm=o.bm;if(o.tx){z.tx=o.tx;if(o.txp)z.txp=o.txp;if(o.tdx)z.tdx=o.tdx;if(o.tdy)z.tdy=o.tdy;}if(o.hp){z.hp=o.hp;z.hn=o.hn;if(o.hq)z.hq=o.hq;if(o.hy)z.hy=o.hy;}["dyx","dyv","nfx","nfv","scx","scv","fex","fev","dq"].forEach(function(k){if(o[k])z[k]=o[k];});if(o.be)z.be=1;return z;});commit();
    }catch(x){inf.textContent='Nota verisi okunamadı. Biçim: [{"n":4,"k":0,"d":4},{"r":1,"d":8}]';}
  });
  var loc=null;
  try{loc=JSON.parse(localStorage.getItem(SK));}catch(e){}
  if(loc&&loc.s)apply(loc.s);
  syncKar();draw();loadLib();renderLib();renderMk();loadEx();renderEx();selUpd();placeChips();if(!notes.length)chipOpen("e",true);
  if(document.fonts&&document.fonts.load){document.fonts.load('40px "Noto Music"',CG).then(function(){calib();draw();}).catch(function(){});}
  try{
    if(window.claude&&claude.use){
      Promise.all([claude.use("db"),claude.use("user")]).then(function(r){
        if(!r[0]||!r[1])return;
        return r[1].id().then(function(id){
          if(!id)return;
          var ref=r[0].doc("data/users/"+id+"/state");
          return ref.get().then(function(sn){
            var d=sn.exists?sn.data():null,lt=(loc&&loc.t)||0;
            if(d&&typeof d.s==="string"&&d.t>lt&&apply(d.s)){
              syncKar();draw();
              try{localStorage.setItem(SK,JSON.stringify({s:d.s,t:d.t}));}catch(e){}
            }
            cloud=ref;
            if(!d||!(d.t>=lt)){if(notes.length)save();}
            syncLib(r[0],id);
          });
        });
      }).catch(function(){});
    }
  }catch(e){}

  var who=document.getElementById("who"),neyF=document.getElementById("neyBoyField");
  who.addEventListener("change",function(){neyF.style.display=who.value==="Ney"?"":"none";});

  var UL=[
    {name:"Nim Sofyan",z:2,m:4,b:[{l:"Düm",t:"düm",h:0,w:1},{l:"Tek",t:"tek",h:1,w:1}]},
    {name:"Semai",z:3,m:4,b:[{l:"Düm",t:"düm",h:0,w:1},{l:"Tek",t:"tek",h:1,w:1},{l:"Tek",t:"tek",h:1,w:1}]},
    {name:"Sofyan",z:4,m:4,b:[{l:"Düüm",t:"düm",h:0,w:2},{l:"Te",t:"te",h:0,w:1},{l:"Ke",t:"ke",h:1,w:1}]},
    {name:"Türk Aksağı",z:5,m:8,b:[{l:"Düüm",t:"düm",h:0,w:2},{l:"Teek",t:"tek",h:1,w:2},{l:"Tek",t:"tek",h:1,w:1}]}
  ];
  var USN={"düm":0,"dü":0,"te":0,"ta":0,"me":1,"hek":1,"tek":1,"ke":1,"ka":1};
  function usParse(txt,z){
    var out=[],sum=0,toks,i,m,nm,w,base,ac;
    if(!txt||!txt.trim())return {b:[],err:"Kalıp boş."};
    toks=txt.replace(/,/g," ").trim().split(/\s+/);
    for(i=0;i<toks.length;i++){
      m=toks[i].split(":");nm=m[0];w=m.length>1?parseFloat(m[1].replace(",",".")):1;ac=/[+\-']$/.test(toks[i])?toks[i].slice(-1):"";if(!m.length||m.length<2)nm=nm.replace(/[+\-']$/,"");
      base=nm.toLocaleLowerCase("tr").replace(/ü+/g,"ü").replace(/e+/g,"e").replace(/â/g,"a").replace(/a+/g,"a");
      if(!(base in USN))return {b:[],err:"Bilinmeyen vuruş: "+nm+" (düm, dü, te, ta, tek, ke, kâ, me, hek)."};
      if(!(w>=0.25)||w>z)return {b:[],err:"Geçersiz süre: "+toks[i]+" (en az 0,25 zaman)."};
      out.push({l:nm.charAt(0).toLocaleUpperCase("tr")+nm.slice(1),t:base,h:USN[base],w:w,a:ac||undefined});sum+=w;
    }
    if(z&&Math.abs(sum-z)>0.001)return {b:[],err:"Süreler toplamı "+sum+", usulün zamanı "+z+" olmalı."};
    return {b:out,err:""};
  }
  [["Yürük Semai",6,8,"Düm:1 Tek:1 Tek:1 Düm:1 Teek:2"],["Devr-i Hindî",7,8,"Düm:1 Tek:1 Tek:1 Düüm:2 Teek:2"],["Düyek",8,8,"Düm:1 Teek:2 Tek:1 Düüm:2 Teek:2"],["Müsemmen",8,8,"Düüüm:3 Teek:2 Teeek:3"],["Aksak",9,8,"Düüm:2 Tek:1 Kâ:1 Düüm:2 Teek:2 Tek:1"],["Aksak Semai",10,8,"Düüm:2 Te:1 Kâ:2 Düüm:2 Teek:2 Tek:1"]].forEach(function(r){
    var p=usParse(r[3],r[1]);if(!p.err)UL.push({name:r[0],z:r[1],m:r[2],b:p.b});
  });
  function bkLab(n,w){var b=n.toLocaleLowerCase("tr");if(w>=2&&b==="düm")return "D"+"ü".repeat(Math.min(w,4))+"m";if(w>=2&&b==="tek")return "T"+"e".repeat(Math.min(w,4))+"k";return n;}
  BK.forEach(function(r){
    var p=usParse(bkAcc(r[4]),r[1]),u=null;
    if(p.err){if(window.console)console.warn("usul",r[0],p.err);return;}
    p.b.forEach(function(b){b.l=bkLab(b.l,b.w);});
    UL.forEach(function(x){if(x.name===r[0])u=x;});
    if(u){u.b=p.b;}else UL.push({name:r[0],z:r[1],m:r[2],g:r[3],b:p.b,book:1});
    USVD[r[0]]=(USVD[r[0]]||[]).filter(function(v){return !usParse(v.s,r[1]).err;});
  });
  UL=UL.map(function(u,i){return [u,i];}).sort(function(a,b){return a[0].z-b[0].z||a[1]-b[1];}).map(function(x){return x[0];});
  var ORIGB={},ORIGPAT={};
  UL.forEach(function(u){ORIGB[u.name]=1;ORIGPAT[u.name]=u.b.map(function(b){return b.l+":"+b.w+(b.a||"");}).join(" ");});
  USC.forEach(function(r){
    var u,p;
    if(!r||typeof r.name!=="string"||typeof r.s!=="string")return;
    u=null;UL.forEach(function(x){if(x.name===r.name)u=x;});
    if(r.base){
      if(!u)return;
      p=usParse(r.s,u.z);if(!p.err){u.b=p.b;u.edited=1;}
    }else if(!u&&US[r.name]){
      p=usParse(r.s,r.z);if(p.err)return;
      UL.push({name:r.name,z:r.z,m:r.m,g:+r.g||0,b:p.b,custom:1});
    }
  });
  var USV={};
  try{USV=JSON.parse(localStorage.getItem("nd-velvele-v1"))||{};}catch(e){USV={};}
  function usVSave(){try{localStorage.setItem("nd-velvele-v1",JSON.stringify(USV));}catch(e){}}
  function usVels(){var n=UL[usI].name;return (USVD[n]||[]).concat(USV[n]||[]);}
  function usVdN(){return (USVD[UL[usI].name]||[]).length;}
  function usPatB(){if(usOv)return usOv;var u=UL[usI],v=usVels()[usK-1],r;if(usK>0&&v){r=usParse(v.s,u.z);if(!r.err)return r.b;}return u.b;}
  var usI=0,usM=4,usK=0,usGrp=0,usInst="Kudüm",usAX=null,usNB=null,usSch=null,usTm=[],usT=0,usS=0,usRun=false,usDir=1,usOv=null;
  var $u=function(id){return document.getElementById(id);};
  var usSvg=$u("usSvg"),bpm=$u("bpm"),bpmV=$u("bpmV"),tick=$u("tick"),usPlay=$u("usPlay"),usWorks=$u("usWorks");
  function usAx(){if(!usAX){var C=window.AudioContext||window.webkitAudioContext;try{usAX=new C({latencyHint:"playback"});}catch(e){usAX=new C();}}if(usAX.state==="suspended")usAX.resume();return usAX;}
  var usBus=null;
  function usIR(c){var n=Math.floor(c.sampleRate*0.6),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0),i,p=0,w;for(i=0;i<n;i++){w=(Math.random()*2-1)*Math.exp(-i/(c.sampleRate*0.16));p=p*0.6+w*0.4;d[i]=p;}return b;}
  function usRev(){if(!usBus)return;var b=usBus,v=+$u("usRev").value/100,on=v>0.001;b.wet.gain.value=v*0.9;b.dry.gain.value=1-v*0.25;b.mg.gain.value=+$u("usVol").value/100;if(on&&!b.cvOn){b.lp.connect(b.cv);b.cvOn=true;}else if(!on&&b.cvOn){b.lp.disconnect(b.cv);b.cvOn=false;}}
  var usLvG=null,usSt=1,usWk=1;
  function usHit(inst,b,t){
    var v=(b.h?usWk:usSt)*(b.a==="+"?1.3:(b.a==="-"?0.55:(b.a==="'"?0.85:1))),c,g;
    if(Math.abs(v-1)<0.01){usVoice(inst,b.t,t);return;}
    c=usAx();g=c.createGain();g.gain.value=v;g.connect(usOut());usLvG=g;
    try{usVoice(inst,b.t,t);}finally{usLvG=null;}
  }
  function usOut(){
    var c=usAx();
    if(!usBus){
      var inp=c.createGain(),hp=c.createBiquadFilter(),lp=c.createBiquadFilter(),dry=c.createGain(),wet=c.createGain(),cv=c.createConvolver(),cp=c.createDynamicsCompressor(),mg=c.createGain();
      inp.gain.value=.5;hp.type="highpass";hp.frequency.value=60;lp.type="lowpass";lp.frequency.value=7000;
      cp.threshold.value=-14;cp.knee.value=12;cp.ratio.value=4;cp.attack.value=.015;cp.release.value=.25;
      cv.buffer=usIR(c);
      inp.connect(hp);hp.connect(lp);lp.connect(dry);dry.connect(cp);cv.connect(wet);wet.connect(cp);cp.connect(mg);mg.connect(c.destination);
      usBus={inp:inp,lp:lp,cv:cv,cvOn:false,wet:wet,dry:dry,mg:mg};usRev();
    }
    return usLvG||usBus.inp;
  }
  function usNoise(){var c=usAx();if(!usNB){usNB=c.createBuffer(1,Math.floor(c.sampleRate*0.5),c.sampleRate);var d=usNB.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;}return usNB;}
  /* ==[ÖZELLİK: düm / tek perde ayarı · Claude]== */
  var usPF=1,usCd=0,usCt=0;
  function usPfOf(k){return Math.pow(2,((k==="düm"||k==="dü"||k==="ta")?usCd:usCt)/1200);}
  /* ==[/ÖZELLİK: düm / tek perde ayarı]== */
  function usTone(f0,f1,dur,vol,t){
    f0*=usPF;f1*=usPF;var c=usAx(),o=c.createOscillator(),g=c.createGain();
    o.type="sine";o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*0.6);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    o.connect(g);g.connect(usOut());o.start(t);o.stop(t+dur+0.02);
  }
  function usHiss(ft,fq,dur,vol,t){
    fq=Math.max(30,Math.min(18000,fq*usPF));var c=usAx(),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
    s.buffer=usNoise();f.type=ft;f.frequency.value=fq;
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    s.connect(f);f.connect(g);g.connect(usOut());s.start(t,Math.random()*0.2);s.stop(t+dur+0.02);
  }
/* ==[ÖZELLİK: düm / tek perde ayarı · Claude]== */
  function usVoice(inst,k,t){var p0=usPF;usPF=usPfOf(k);try{usVoice0(inst,k,t);}finally{usPF=p0;}}
  /* ==[/ÖZELLİK: düm / tek perde ayarı]== */
  function usVoice0(inst,k,t){
    var c,AL={"dü":"düm","ta":"düm","ka":"ke","me":"te","hek":"tek"},kk=(inst==="Halile"&&k!=="düm")?"tek":k,bf=usPick(inst,kk);
    if(bf){usSample(bf,t);return;}
    if(AL[k]){usVoice(inst,AL[k],t);return;}
    if(k==="te"&&usBuf[inst+"|tek"]){usSample(usBuf[inst+"|tek"],t);return;}
    if(k==="ke"&&usBuf[inst+"|tek"]){usSample(usBuf[inst+"|tek"],t,.85,.6);return;}
    if(k==="te")k="tek";
    if(inst==="Kudüm"){
      if(k==="düm")usTone(150,70,.45,.9,t);
      else if(k==="tek"){usTone(340,260,.16,.95,t);usHiss("highpass",3000,.04,.3,t);}
      else{usTone(270,210,.14,.85,t);usHiss("bandpass",2200,.03,.2,t);}
    }else if(inst==="Bendir"||inst==="Zilli bendir"){
      if(k==="düm"){usTone(120,65,.4,.85,t);usHiss("lowpass",700,.1,.35,t);}
      else if(k==="tek"){usHiss("highpass",2200,.09,.8,t);usTone(420,380,.07,.4,t);}
      else usHiss("bandpass",1800,.07,.55,t);
      if(inst==="Zilli bendir")usHiss("highpass",6500,k==="düm"?.35:.22,.22,t);
    }else{
      c=usAx();
      [2200,3150,4310].forEach(function(f){
        var o=c.createOscillator(),g=c.createGain(),h=c.createBiquadFilter();
        o.type="square";o.frequency.value=f*usPF;h.type="highpass";h.frequency.value=1500;
        g.gain.setValueAtTime(k==="düm"?.12:.07,t);g.gain.exponentialRampToValueAtTime(0.001,t+.2);
        o.connect(h);h.connect(g);g.connect(usOut());o.start(t);o.stop(t+.22);
      });
    }
  }

  var KD={};
  (function(){
    var box=$u("usKud"),ns="http://www.w3.org/2000/svg",h="";
    if(!box)return;
    function mal(id,ex,x,y){
      return '<g id="kdm'+id+'" style="transform:translate('+x+'px,'+y+'px)"><line x1="0" y1="0" x2="'+ex+'" y2="112" stroke="#6b3a12" stroke-width="8" stroke-linecap="round"/><line x1="0" y1="0" x2="'+ex+'" y2="112" stroke="url(#kdWood)" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="0" r="9" fill="#1a1a1a"/><circle cx="-3" cy="-3" r="3" fill="#fff" opacity=".22"/></g>';
    }
    function drum(px,py,rot,id,lab,sc){
      var rx=64,ry=40,k,lace="",rope="";var ex=id==="L"?-46:46;
      for(k=-4;k<=4;k++){lace+='<path d="M'+(k*13)+' '+(ry-2+Math.abs(k)*0.5)+' L'+(k*13+6)+' 78 L'+(k*13+12)+' '+(ry-2+Math.abs(k+1)*0.5)+'" fill="none" stroke="#f3e6c4" stroke-width="2.2" stroke-linejoin="round"/>';}
      return '<g transform="translate('+px+' '+py+') rotate('+rot+') scale('+sc+')" id="kd'+id+'">'+
        '<ellipse cx="0" cy="104" rx="70" ry="13" fill="#000" opacity=".18"/>'+
        '<ellipse cx="0" cy="96" rx="52" ry="13" fill="url(#kdLea)" stroke="#2a1608" stroke-width="1.5"/>'+
        '<path d="M-64 6 C-64 52 -40 84 -26 90 L26 90 C40 84 64 52 64 6Z" fill="url(#kdBod)" stroke="#3a1e0c" stroke-width="2"/>'+
        '<path d="M-60 12 C-58 44 -38 70 -24 80" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="5" stroke-linecap="round"/>'+
        lace+
        '<path d="M-64 6 Q0 '+(ry*2+4)+' 64 6" fill="none" stroke="#efe0b8" stroke-width="4" stroke-linecap="round"/>'+
        '<ellipse cx="0" cy="0" rx="'+rx+'" ry="'+ry+'" fill="url(#kdSkin)" stroke="#a88f62" stroke-width="2.5"/>'+
        '<ellipse cx="0" cy="0" rx="'+(rx-9)+'" ry="'+(ry-6)+'" fill="none" stroke="#b79f70" stroke-opacity=".35" stroke-width="1"/>'+
        '<ellipse id="kdf'+id+'" cx="0" cy="0" rx="'+(rx-5)+'" ry="'+(ry-4)+'" fill="var(--accent)" opacity="0"/>'+
        '<ellipse id="kdr'+id+'" cx="0" cy="0" rx="10" ry="6" fill="none" stroke="var(--accent)" stroke-width="3" opacity="0"/>'+
        '</g>'+
        '<text id="kdl'+id+'" x="'+px+'" y="-10" text-anchor="middle" font-size="22" font-weight="700" fill="var(--accent)" opacity="0" font-family="var(--sans)"></text>'+
        '<text class="kdt" x="'+px+'" y="218" text-anchor="middle">'+lab+'</text>';
    }
    h='<svg viewBox="0 -34 380 262" role="img" aria-label="Kudüm animasyonu"><defs>'+
      '<radialGradient id="kdSkin" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fffaf0"/><stop offset=".7" stop-color="#eadfc2"/><stop offset="1" stop-color="#cdbb92"/></radialGradient>'+
      '<linearGradient id="kdBod" x1="0" x2="1"><stop offset="0" stop-color="#4a230d"/><stop offset=".35" stop-color="#a5521f"/><stop offset=".6" stop-color="#8a4318"/><stop offset="1" stop-color="#3b1b09"/></linearGradient>'+
      '<linearGradient id="kdLea" x1="0" x2="1"><stop offset="0" stop-color="#2b160a"/><stop offset=".5" stop-color="#5a3318"/><stop offset="1" stop-color="#25120a"/></linearGradient>'+
      '<linearGradient id="kdWood" x1="0" x2="1"><stop offset="0" stop-color="#e3a65a"/><stop offset="1" stop-color="#b87a34"/></linearGradient></defs>'+
      drum(100,78,-13,"L","Sol kudüm",.88)+drum(272,72,13,"R","Sağ kudüm",1)+mal("L",-46,84,60)+mal("R",46,186,60)+'</svg>';
    box.innerHTML=h;
    KD.on=true;KD.pL=null;
  })();
  var KC={L:[100,78,56],R:[272,72,64]},KH={L:[84,60],R:[186,60]};
  function kinfo(P,i){
    var b=P[i],n=P[(i+1)%P.length],t=b.t;
    if(t==="hek")return {h:["L","R"],d:"L"};
    return {h:[(t==="ke"||t==="ka"||t==="me"||(t==="tek"&&!(n&&n.t==="ka")))?"L":"R"],d:(t==="düm"||t==="dü"||t==="ta")?"R":"L"};
  }
  function knd(P,idx,hd,dr){var j,q;if(!P)return dr;for(j=1;j<=P.length;j++){q=kinfo(P,(idx+j)%P.length);if(q.h.indexOf(hd)>=0)return q.d;}return dr;}
  function kudReset(){["L","R"].forEach(function(hd){var m=document.getElementById("kdm"+hd);KD["p"+hd]=null;if(m)m.style.transform="translate("+KH[hd][0]+"px,"+KH[hd][1]+"px)";});}
  function kudHit(b,P,idx){
    var t=b.t,inf=P?kinfo(P,idx):{h:["R"],d:"R"},dr=inf.d,rim=(t==="te"||t==="ke"||t==="ka"||t==="me"||t==="dü"),
        sg=dr==="L"?-1:1,amp=(b.a==="+"?1.25:(b.a==="-"?.6:(b.a==="'"?.85:1)))*(rim?.7:1),
        f=document.getElementById("kdf"+dr),r=document.getElementById("kdr"+dr),l=document.getElementById("kdl"+dr);
    if(!KD.on||!f||!f.animate)return;
    r.setAttribute("cx",rim?sg*36:0);
    l.textContent=b.l;
    f.animate([{opacity:.55*amp},{opacity:0}],{duration:340,easing:"ease-out"});
    r.animate([{opacity:.9,transform:"scale(1)",transformOrigin:"center",transformBox:"fill-box"},{opacity:0,transform:"scale("+(3+4*amp)+")",transformOrigin:"center",transformBox:"fill-box"}],{duration:420,easing:"ease-out"});
    l.animate([{opacity:1,transform:"translateY(8px)"},{opacity:0,transform:"translateY(-6px)"}],{duration:520,easing:"ease-out"});
    inf.h.forEach(function(hd,k){
      var m=document.getElementById("kdm"+hd),cur=KD["p"+hd]||KH[hd],tx,ty=KC[dr][1]-2,nd=knd(P,idx,hd,dr),nr;
      if(dr==="R")tx=KC.R[0]+(rim?KC.R[2]*.4:0);
      else tx=KC.L[0]+(hd==="L"?-1:1)*(t==="hek"?22:(rim?26:16));
      nr=hd==="L"?[KC.L[0]-16,KC.L[1]-18]:(nd==="R"?[KC.R[0],KC.R[1]-18]:[KC.L[0]+16,KC.L[1]-18]);
      if(!m)return;
      function p(x,y){return "translate("+x+"px,"+y+"px)";}
      m.style.transform=p(nr[0],nr[1]);KD["p"+hd]=nr;
      m.animate([{transform:p(cur[0],cur[1])},{transform:p(tx,ty-18),offset:.35},{transform:p(tx,ty),offset:.5},{transform:p(tx,ty-12),offset:.68},{transform:p(nr[0],nr[1])}],{duration:340,easing:"ease-in-out"});
    });
    ["L","R"].forEach(function(hd){
      var m,cur,nd,nr;
      if(inf.h.indexOf(hd)>=0)return;
      m=document.getElementById("kdm"+hd);cur=KD["p"+hd]||KH[hd];nd=knd(P,idx,hd,dr);
      nr=hd==="L"?[KC.L[0]-16,KC.L[1]-18]:(nd==="R"?[KC.R[0],KC.R[1]-18]:[KC.L[0]+16,KC.L[1]-18]);
      if(!m||(Math.abs(cur[0]-nr[0])<1&&Math.abs(cur[1]-nr[1])<1))return;
      m.style.transform="translate("+nr[0]+"px,"+nr[1]+"px)";KD["p"+hd]=nr;
      m.animate([{transform:"translate("+cur[0]+"px,"+cur[1]+"px)"},{transform:"translate("+nr[0]+"px,"+nr[1]+"px)"}],{duration:300,easing:"ease-in-out"});
    });
  }
  function usMark(i){var g=usSvg.querySelectorAll(".nt"),k;for(k=0;k<g.length;k++)g[k].classList.toggle("on",+g[k].getAttribute("data-i")===i);}
  function usLater(i,t,c,b,nx){usTm.push(setTimeout(function(){usMark(i);if(b)kudHit(b,nx,i);},Math.max(0,(t-c.currentTime)*1000)));if(usTm.length>300)usTm=usTm.slice(-150);}
  function usFlip(){}
  function usStop(){usOv=null;var pe=document.getElementById("edPlay");if(pe)pe.textContent="Dinle";clearInterval(usSch);usTm.forEach(clearTimeout);usTm=[];usRun=false;usPlay.textContent="Çal";usMark(-1);usDir=1;}
  function usStart(){
    var u=UL[usI],c=usAx(),P=usPatB();
    usS=0;kudReset();usT=c.currentTime+.1;usRun=true;usPlay.textContent="Durdur";
    function sch(){
      while(usT<c.currentTime+.2){
        var b=P[usS],spz=60/(+bpm.value),k;
        usHit(usInst,b,usT);
        for(k=0;k<b.w;k++){if(tick.checked)usTone(1000,1000,.03,.12,usT+k*spz);usFlip(usT+k*spz,spz,c);}
        usLater(usS,usT,c,b,P);
        usT+=b.w*spz;usS=(usS+1)%P.length;
      }
    }
    sch();usSch=setInterval(sch,40);
  }
  function usNotate(svg,uu,mm){
    var u=uu||UL[usI],M=mm||usM,up=70,lo=112,x0=80,P=uu?uu.b:usPatB(),long=u.z>12,pz=long?40:520/u.z,gap=26,RH=185,
        rows=[[]],xr=0,rw=[0],r=0,H,out="",i,tgt=svg||usSvg;
    P.forEach(function(b,k){
      var inc=long?Math.max(b.w*pz,gap):b.w*pz;
      if(long&&xr>0&&xr+inc>520){r++;rows.push([]);rw.push(0);xr=0;}
      rows[r].push({b:b,k:k,x:x0+xr});xr+=inc;rw[r]=xr;
    });
    rows.forEach(function(row,ri){
      var h="",wd=long?Math.min(560,rw[ri]+28):560;
      h+='<g stroke="currentColor" opacity=".45" fill="none"><rect x="52" y="'+up+'" width="'+wd+'" height="'+(lo-up)+'"/></g>';
      if(ri===0)h+='<g font-family="var(--serif)" font-weight="700" font-size="24" fill="currentColor" text-anchor="middle"><text x="26" y="'+(up+8)+'">'+u.z+'</text><text x="26" y="'+(lo+4)+'">'+M+'</text></g>';
      row.forEach(function(e){
        var b=e.b,x=e.x,y=b.h?lo:up,v=b.w*(M===4?1:.5),d=b.h?1:-1,sx=b.h?x-7:x+7;
        h+='<g class="nt" data-i="'+e.k+'" stroke="currentColor" fill="currentColor">';
        h+='<rect class="hl" x="'+(x-15)+'" y="'+(up-52)+'" width="30" height="'+(lo-up+122)+'" rx="8"/>';
        h+='<ellipse cx="'+x+'" cy="'+y+'" rx="8" ry="6" transform="rotate(-20 '+x+' '+y+')" fill="'+(v>=2?"none":"currentColor")+'" stroke-width="1.6"/>';
        if(v<4)h+='<line x1="'+sx+'" y1="'+y+'" x2="'+sx+'" y2="'+(y+d*34)+'" stroke-width="1.6"/>';
        if(v<1)h+='<path d="M'+sx+' '+(y+d*34)+' q 10 '+(d*8)+' 6 '+(d*18)+'" fill="none" stroke-width="1.6"/>';
        if(v<0.5)h+='<path d="M'+sx+' '+(y+d*24)+' q 10 '+(d*8)+' 6 '+(d*18)+'" fill="none" stroke-width="1.6"/>';
        if(v===1.5||v===3)h+='<circle cx="'+(x+14)+'" cy="'+(y-4)+'" r="2" stroke="none"/>';
        h+='<text x="'+x+'" y="'+(b.h?lo+58:up-40)+'" text-anchor="middle" font-size="'+(long?18:22)+'" stroke="none" font-family="var(--sans)">'+b.l+'</text></g>';
        if(b.a)h+='<text x="'+(x-18)+'" y="'+(y+7)+'" text-anchor="middle" font-size="22" font-weight="700" stroke="none" fill="currentColor">'+(b.a==="-"?"−":b.a)+'</text>';
      });
      out+='<g transform="translate(0,'+(ri*RH)+')">'+h+'</g>';
    });
    H=rows.length===1?190:rows.length*RH+5;
    tgt.setAttribute("viewBox","0 0 640 "+H);tgt.innerHTML=out;
  }
