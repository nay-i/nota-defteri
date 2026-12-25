  var TN_SOL=["Do","Re","Mi","Fa","Sol","La","Si"],TN_LET=["C","D","E","F","G","A","B"],TN_NAT=[0,9,18,22,31,40,49],TN_SUB={"1":"₁","4":"₄","5":"₅","8":"₈"};
  /* Perde adları: Arel–Ezgi–Uzdilek 53 koma, Çargâh = 0. [ad (Rast oktavı adlandırması), öteki oktavdaki adı] */
  var TN_PD={0:["Çargâh","Kaba Çargâh"],4:["Nîm Hicâz","Kaba Nîm Hicâz"],5:["Hicâz","Kaba Hicâz"],8:["Dik Hicâz","Kaba Dik Hicâz"],9:["Nevâ","Yegâh"],13:["Nîm Hisâr","Kaba Nîm Hisâr"],14:["Hisâr","Kaba Hisâr"],17:["Dik Hisâr","Kaba Dik Hisâr"],18:["Hüseynî","Hüseynî Aşîrân"],22:["Acem","Acem Aşîrân"],23:["Dik Acem","Dik Acem Aşîrân"],26:["Eviç","Irak"],27:["Mâhûr","Geveşt"],30:["Dik Mâhûr","Dik Geveşt"],31:["Râst","Gerdâniye"],35:["Nîm Zirgûle","Nîm Şehnâz"],36:["Zirgûle","Şehnâz"],39:["Dik Zirgûle","Dik Şehnâz"],40:["Dügâh","Muhayyer"],44:["Kürdî","Sünbüle"],45:["Dik Kürdî","Dik Sünbüle"],48:["Segâh","Tîz Segâh"],49:["Bûselik","Tîz Bûselik"],52:["Dik Bûselik","Tîz Dik Bûselik"]};
  var TN_UN={8:1,23:1,30:1,52:1};
  var tnS={out:0,pu:0,ah:5,mode:"perde",ref:440,ince:0,tol:3,view:"yaz",lang:"tr",damp:2,wave:"sine",oct:0,all:0};
  var tnLock=null,tnMs=null,tnCtx=null,tnAn=null,tnBuf=null,tnRaf=0,tnT0=0,tnHist=[],tnLast=0,tnHold=false,tnShown=null,tnQuiet=0,tnOsc=null,tnStatic=false,tnLastR=null;
  var tnDragging=false,tnCur={u:0,c:0,s:0,per:53},tnTgt={u:0,c:0,s:0,on:false},tnAnim=0,tnLf=0,tnWhFor="",tnLiveT=0,tnLiveS="",tnRowEl={},tnRowOn=null,tnDlgBack=null,tnDlgDef=null;
  function tnLoad(){try{var o=JSON.parse(localStorage.getItem("nd-akort-v1")||"null");if(!o)return;
    if(o.ah>=0&&o.ah<TN_AH.length)tnS.ah=o.ah|0;
    if(/^(karar|perde|serbest)$/.test(o.mode))tnS.mode=o.mode;
    if(o.ref>=400&&o.ref<=480)tnS.ref=+o.ref;
    if(o.ince>=-50&&o.ince<=50)tnS.ince=+o.ince;
    if([1,2,3,5].indexOf(+o.tol)>=0)tnS.tol=+o.tol;
    if(o.view==="yaz"||o.view==="duy")tnS.view=o.view;
    if(o.lang==="tr"||o.lang==="en")tnS.lang=o.lang;
    if(o.damp===0||o.damp===1||o.damp===2)tnS.damp=o.damp;
    if(/^(sine|triangle|square|sawtooth)$/.test(o.wave))tnS.wave=o.wave;
    if(o.oct===0||o.oct===1||o.oct===2)tnS.oct=o.oct;
    if(o.all===1||o.all===0)tnS.all=o.all;
  }catch(e){}}
  function tnSave(){try{localStorage.setItem("nd-akort-v1",JSON.stringify(tnS));}catch(e){}}
  function tnRefHz(){return tnS.ref*Math.pow(2,tnS.ince/1200);}
  function tnKr(){return tnRefHz()*Math.pow(2,(TN_AH[tnS.ah][0]+12)/12);}/* ney yazılandan bir oktav tiz öter: Mansur Dügâh'ı La3 yazılır, La4 (440 Hz) duyulur */
  function tnFreqJ(j){return tnKr()*Math.pow(2,j/53);}
  function tnFmt(x,d){return x.toFixed(d).replace(".",",");}
  function tnSg(c){return (Math.abs(c)<0.05)?"0,0":(c>=0?"+":"−")+tnFmt(Math.abs(c),1);}
  function tnLetterize(n){return tnS.lang==="en"?n.replace(/^(Sol|Do|Re|Mi|Fa|La|Si)/,function(m){return TN_LET[TN_SOL.indexOf(m)];}):n;}
  function tnNameOf(n){var i=((n%12)+12)%12,oct=Math.floor((n+9)/12)+4;return tnLetterize(TN_NM[i])+oct;}
  function tnSnd(f){var rf=tnRefHz(),n=Math.round(12*Math.log(f/rf)/Math.LN2),o=1200*Math.log(f/(rf*Math.pow(2,n/12)))/Math.LN2;return tnNameOf(n)+(Math.abs(o)>=5?" "+(o>0?"+":"−")+Math.round(Math.abs(o))+" sent":"");}
  function tnSpell(pc){
    var i,lo=0,d,e,s,f;
    for(i=0;i<7;i++)if(TN_NAT[i]<=pc)lo=i;
    d=pc-TN_NAT[lo];
    if(d===0)return {i:lo,a:""};
    e=(lo===6?53:TN_NAT[lo+1])-pc;
    s=(d===1||d===4||d===5||d===8)?d:0;f=(e===1||e===4||e===5||e===8)?e:0;
    if(s&&(!f||s<=f))return {i:lo,a:"♯"+d};
    if(f)return {i:(lo+1)%7,a:"♭"+e};
    return {i:lo,a:"+"+d};
  }
  function tnWr(pc){var s=tnSpell(pc),b=(tnS.lang==="en"?TN_LET:TN_SOL)[s.i];
    if(!s.a)return b;
    if(s.a.charAt(0)==="+")return b+" "+s.a+" koma";
    return b+s.a.charAt(0)+(TN_SUB[s.a.slice(1)]||s.a.slice(1));}
  function tnPcOf(j){return (((40+j)%53)+53)%53;}
  function tnPd(pc){
    var e=TN_PD[pc],k,d,best=null;
    if(e)return {ad:e[0],alt:e[1],ex:true,un:!!TN_UN[pc]};
    for(k in TN_PD){
      if(TN_UN[k])continue;
      d=pc-(+k);if(d>26)d-=53;if(d<-26)d+=53;
      if(best===null||Math.abs(d)<Math.abs(best[1])||(Math.abs(d)===Math.abs(best[1])&&d>0))best=[+k,d];
    }
    return {ad:TN_PD[best[0]][0]+" "+(best[1]>0?"+":"−")+Math.abs(best[1])+" koma",alt:"",ex:false,un:false};
  }
  function tnOctOf(f){return Math.floor((Math.round(12*Math.log(f/tnRefHz())/Math.LN2)+9)/12)+4;}
  /* ==[ÖZELLİK: akort · icrada perde toleransı · Claude]== */
  /* Perde ölçümünde aralık perdeye göre kendiliğinden belirlenir (icrada perdeler oynar):
     sabit perdeler ±10, değişken perdeler ±20, Segâh bölgesi ±35 sent. Karar ve 12 ses ölçümünde Ayarlar'daki aralık geçerlidir. */
  function tnTolFor(pc){
    var t;
    if(tnS.mode!=="perde")return tnS.tol;
    t=pc===48?35:([0,9,18,22,31,40].indexOf(pc)>=0?10:20);
    /* Kilitsiz ölçümde ses en yakın koma perdesine yuvarlanır (en çok ±11 sent sapma görünür); geniş aralık, perde kilitlenince (hedef perde seçilince) anlam kazanır. */
    return tnLock===null?Math.min(t,11):t;
  }
  function tnTolTxt(pc){
    if(pc===48)return "Segâh bölgesi";
    return [0,9,18,22,31,40].indexOf(pc)>=0?"sabit perde":"değişken perde";
  }
  /* ==[/ÖZELLİK: akort · icrada perde toleransı]== */
  function tnAnalyse(f){
    var rf=tnRefHz(),kr=tnKr(),r={f:f},x,j,pc,tf,n,pd,k;
    if(tnS.mode==="serbest"){
      r.u=12*Math.log(f/rf)/Math.LN2;n=Math.round(r.u);tf=rf*Math.pow(2,n/12);
      r.tf=tf;r.c=1200*Math.log(f/tf)/Math.LN2;r.per=12;r.j=null;
      r.snd0=tnNameOf(n);r.snd=r.snd0;r.wr=r.snd0.replace(/\d+$/,"");r.pd="";r.alt="";r.ex=true;r.un=false;r.sub="";r.tol=tnS.tol;
      r.oct=Math.floor((n+9)/12)+4;
      return r;
    }
    x=53*Math.log(f/kr)/Math.LN2;r.u=x;
    if(tnLock!==null)j=tnLock;else if(tnS.mode==="karar")j=53*Math.round(x/53);else j=Math.round(x);
    tf=kr*Math.pow(2,j/53);pc=tnPcOf(j);pd=tnPd(pc);
    r.j=j;r.pc=pc;r.tf=tf;r.c=1200*Math.log(f/tf)/Math.LN2;r.per=53;
    r.tol=tnTolFor(pc);r.wr=tnWr(pc);r.pd=pd.ex?(tnPerdeAd(j,pc)||pd.ad):pd.ad;r.alt=pd.alt;r.ex=pd.ex;r.un=pd.un;
    n=Math.round(12*Math.log(tf/rf)/Math.LN2);r.snd0=tnNameOf(n);r.snd=tnSnd(tf);
    r.oct=tnOctOf(f);
    k=Math.round(j/53);
    r.sub=(tnS.mode==="karar"&&tnLock===null)?(TN_AH[tnS.ah][1]+" neyin karar sesi"+(k?(k>0?" (+"+k+" oktav)":" ("+k+" oktav)"):"")):"";
    return r;
  }
  function tnToneF(){return tnS.mode==="serbest"?tnRefHz():(tnLock!==null?tnFreqJ(tnLock):tnKr());}
  function tnTargetLine(){
    var j,pc,pd;
    if(tnS.mode==="serbest")return "Hedef: "+tnLetterize("La")+" · "+tnFmt(tnRefHz(),2)+" Hz";
    j=tnLock!==null?tnLock:0;pc=tnPcOf(j);pd=tnPd(pc);
    return "Hedef: "+pd.ad+" ("+tnWr(pc)+") · "+tnFmt(tnFreqJ(j),2)+" Hz"+(tnLock!==null?" · kilitli":"");
  }
  function tnModeL(){return tnS.mode==="perde"?"Perde (53 koma)":(tnS.mode==="karar"?"Karar sesi":"12 ses");}
  function tnR(){return tnS.mode==="perde"?25:50;}

  /* ---- çizim: kadran, ölçek, oktav sırası ---- */
  /* ==[ÖZELLİK: akort · dikey üç tambur (perde / yazılan nota / duyulan nota) · Claude]== */
  var TNW={H:300,R:146,rows:[],per:0},TN_SB="₀₁₂₃₄₅₆₇₈₉";
  /* Perde adı: karar sesine (Dügâh=0) göre p. koma. Ana oktav (Rast…) ad tablosundan, üst oktav Gerdâniye, Muhayyer, Tiz …; alt oktav Kaba …/Yegâh vb. */
  function tnPerdeAd(p,pc){
    var e=TN_PD[pc],n=trNameP(p);
    if(n)return n;
    if(p<-62){n=tnPerdeAd(p+53,pc);if(!n)return "";return /^Kaba /.test(n)?n:"Kaba "+n;}
    if(p>66){n=tnPerdeAd(p-53,pc);if(!n)return "";return /^Tîz /.test(n)?n:"Tîz "+n;}
    if(!e)return "";
    if(p>=44)return "Tîz "+e[0];
    if(p<-9)return "Kaba "+e[0];
    return e[0];
  }
  function tnSub(o){o=Math.max(0,Math.min(9,o));return TN_SB.charAt(o);}
  function tnDrumBuild(){
    var per=tnS.mode==="serbest"?12:53,H=TNW.H,cy=H/2,key=per+"|"+tnS.lang+"|"+H+"|"+tnS.ah,m,pc,e,nat,len,h1="",h2="",h3="",two=per!==12,X1,X2,X3,nm,i,k,p,ah0;
    if(tnWhFor===key)return;tnWhFor=key;
    X1=two?[8,160]:[8,352];X2=[166,256];X3=[262,352];
    function face(x0,x1_){
      var w=x1_-x0;
      return '<rect x="'+x0+'" y="2" width="'+w+'" height="'+(H-4)+'" rx="10" fill="url(#tdB)"/><rect x="'+(x0+4)+'" y="6" width="'+(w-8)+'" height="'+(H-12)+'" rx="7" fill="#0c0d0e"/>'+
        '<rect x="'+(x0+6)+'" y="8" width="'+(w-12)+'" height="'+(H-16)+'" rx="6" fill="url(#tdF)"/>'+
        '<rect x="'+(x0+6)+'" y="8" width="'+(w-12)+'" height="'+(H-16)+'" rx="6" fill="url(#tdT)" pointer-events="none"/>';
    }
    function clip(id,x0,x1_){return '<clipPath id="'+id+'"><rect x="'+(x0+6)+'" y="8" width="'+(x1_-x0-12)+'" height="'+(H-16)+'" rx="6"/></clipPath>';}
    function drum(id,cp,x0,x1_,rows){
      return face(x0,x1_)+'<g clip-path="url(#'+cp+')"><g id="'+id+'">'+rows+'</g><rect x="'+x0+'" y="8" width="'+(x1_-x0)+'" height="'+(H-16)+'" fill="url(#tdS)" pointer-events="none"/><rect class="dl" x="'+(x0+6)+'" y="'+(cy-1)+'" width="'+(x1_-x0-12)+'" height="2"/></g>';
    }
    ah0=TN_AH[tnS.ah][0]+12;
    for(m=0;m<per;m++){
      if(per===12){
        nm=TN_NM[m];nat=nm.indexOf("♭")<0&&nm.indexOf("♯")<0;
        h1+='<g class="dr" data-m="'+m+'"><line class="dt dtN" x1="18" x2="'+(nat?46:34)+'" y1="0" y2="0"/><text class="'+(nat?"dn":"da")+'" x="'+((X1[0]+X1[1])/2+8)+'" y="0">'+tnLetterize(nm)+'</text></g>';
        continue;
      }
      pc=(40+m)%53;e=TN_PD[pc];nat=TN_NAT.indexOf(pc)>=0;len=nat?30:(e?18:9);
      h1+='<g class="dr" data-m="'+m+'" data-pc="'+pc+'"><line class="dt'+(nat?" dtN":(e?" dtE":""))+'" x1="18" x2="'+(18+len)+'" y1="0" y2="0"/><text class="'+(nat?"dn":"da")+'" x="'+(nat?100:98)+'" y="0"></text></g>';
      h2+='<g class="dr" data-m="'+m+'"><line class="dt'+(nat?" dtN":(e?" dtE":""))+'" x1="174" x2="'+(174+Math.min(len,24))+'" y1="0" y2="0"/>'+
        ((nat||(e&&!TN_UN[pc]))?'<text class="'+(nat?"dw":"dx")+'" x="223" y="0">'+tnWr(pc)+'</text>':'')+'</g>';
    }
    if(two){/* üçüncü tambur: duyulan, eşit aralıklı 12 sesli Batı notaları; 10 sentte bir çizgi */
      for(k=0;k<120;k++){
        nat=(k%10===0);i=k/10;
        h3+='<g class="dr" data-s="'+(k/10)+'" '+(nat?'data-i="'+i+'"':'')+'><line class="dt'+(nat?" dtN":(k%10===5?" dtE":""))+'" x1="270" x2="'+(270+(nat?26:(k%10===5?16:8)))+'" y1="0" y2="0"/>'+(nat?'<text class="'+(TN_NM[i].length>2?"d3a":"d3n")+'" x="324" y="0"></text>':'')+'</g>';
      }
    }
    $u("tnRot").innerHTML='<defs>'+
      '<linearGradient id="tdB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0d98a"/><stop offset=".5" stop-color="#9c7a2c"/><stop offset="1" stop-color="#e3c76f"/></linearGradient>'+
      '<linearGradient id="tdF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a6a38"/><stop offset=".22" stop-color="#e6d79c"/><stop offset=".5" stop-color="#fbf1c8"/><stop offset=".78" stop-color="#e6d79c"/><stop offset="1" stop-color="#7a6a38"/></linearGradient>'+
      '<pattern id="tdT" width="7" height="5" patternUnits="userSpaceOnUse"><rect width="7" height="5" fill="none"/><path d="M0 .5h7" stroke="#3a2c08" stroke-opacity=".10" stroke-width=".8"/><circle cx="1.6" cy="2.6" r=".55" fill="#3a2c08" fill-opacity=".14"/><circle cx="4.9" cy="4.1" r=".45" fill="#3a2c08" fill-opacity=".11"/><circle cx="5.6" cy="1.6" r=".45" fill="#fff" fill-opacity=".30"/><circle cx="3.1" cy="3.9" r=".35" fill="#fff" fill-opacity=".22"/></pattern>'+
      '<linearGradient id="tdS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".25" stop-color="#000" stop-opacity=".08"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>'+
      clip("tdC1",X1[0],X1[1])+(two?clip("tdC2",X2[0],X2[1])+clip("tdC3",X3[0],X3[1]):'')+'</defs>'+
      drum("tnD1","tdC1",X1[0],X1[1],h1)+(two?drum("tnD2","tdC2",X2[0],X2[1],h2)+drum("tnD3","tdC3",X3[0],X3[1],h3):'');
    TNW.rows=Array.prototype.slice.call($u("tnRot").querySelectorAll(".dr")).map(function(g){
      var ii=g.getAttribute("data-i"),pp=g.getAttribute("data-pc");
      return {g:g,m:+g.getAttribute("data-m"),s:g.hasAttribute("data-s")?+g.getAttribute("data-s"):null,i:ii===null?-1:+ii,tx:ii===null?null:g.querySelector("text"),o:-99,nt:pp===null?null:g.querySelector("text"),pc:+pp,p:-999};
    });
    $u("tnPtr").setAttribute("d","M0 "+cy+"l10-8v16zM360 "+cy+"l-10-8v16z");
    TNW.per=per;TNW.ah=ah0;tnCur.per=per;
    tnDrumDraw();
  }
  function tnBuildWheel(){tnDrumBuild();}
  function tnDrumDraw(){
    var per=TNW.per||53,u=tnCur.u,s=per===12?33:7.5,i,r,d,a,c,n,o,rad=Math.PI/180,S;
    /* 3. tambur: ney ahengine bağlı değil; Batı (12 eşit aralıklı, La = referans) sistemine göre mutlak ses yüksekliği */
    if(tnDragging||tnS.out)tnCur.s=12*u/53+TNW.ah;
    S=tnCur.s;
    for(i=0;i<TNW.rows.length;i++){
      r=TNW.rows[i];
      if(r.s!==null){
        d=r.s-S;d-=12*Math.round(d/12);a=d*33;
        if(a>82||a<-82){r.g.setAttribute("visibility","hidden");continue;}
        c=Math.cos(a*rad);
        r.g.setAttribute("transform","translate(0 "+(TNW.H/2-TNW.R*Math.sin(a*rad)).toFixed(1)+") scale(1 "+c.toFixed(3)+")");
        r.g.setAttribute("opacity",(0.2+0.8*c*c).toFixed(2));r.g.removeAttribute("visibility");
        if(r.tx){o=Math.floor((Math.round(S+d)+9)/12)+4;if(r.o!==o){r.o=o;r.tx.textContent=TN_NM[r.i].replace(/^(Sol|Do|Re|Mi|Fa|La|Si)/,function(m){return TN_LET[TN_SOL.indexOf(m)];})+tnSub(o);}}
        continue;
      }
      d=r.m-u;d-=per*Math.round(d/per);a=d*s;
      if(a>82||a<-82){r.g.setAttribute("visibility","hidden");continue;}
      c=Math.cos(a*rad);
      r.g.setAttribute("transform","translate(0 "+(TNW.H/2-TNW.R*Math.sin(a*rad)).toFixed(1)+") scale(1 "+c.toFixed(3)+")");
      r.g.setAttribute("opacity",(0.2+0.8*c*c).toFixed(2));r.g.removeAttribute("visibility");
      if(r.nt){/* perde adı: satırın karar sesine göre gerçek yüksekliğine (oktavına) göre */
        n=Math.round(u+d);
        if(r.p!==n){r.p=n;r.nt.textContent=tnPerdeAd(n,r.pc);}
      }
    }
  }
  /* ==[/ÖZELLİK: akort · dikey üç tambur (perde / yazılan nota / duyulan nota)]== */
  function tnDrumFit(){
    var sv=$u("tnWh"),dv=$u("tnDev"),H=300,r;
    if(dv.classList.contains("fs")){r=sv.getBoundingClientRect();if(r.width>0&&r.height>0)H=Math.max(300,Math.min(640,Math.round(360*r.height/r.width)));}
    if(H!==TNW.H){TNW.H=H;TNW.R=(H/2-8)/Math.sin(82*Math.PI/180);sv.setAttribute("viewBox","0 0 360 "+H);tnDrumBuild();}
  }
  window.__tnDrumFit=tnDrumFit;
  function tnDrumPk(){return TNW.R*(TNW.per===12?33:7.5)*Math.PI/180;}/* merkezde bir komanın (12 sesliyse bir yarım sesin) görünür yüksekliği */
  /* ==[/ÖZELLİK: akort · dikey iki tambur (perde / Batı notası)]== */
  function tnZoneSet(t){
    var z=document.querySelector("#tnScale .z"),R=tnR(),zl;
    if(!z)return;zl=Math.min(R,t)/R*50;z.style.left=(50-zl)+"%";z.style.width=(zl*2)+"%";
  }
  function tnBuildScale(){
    var R=tnR(),st=R/25,h="",i,pct,zl;
    zl=Math.min(R,tnS.tol)/R*50;
    h+='<div class="z" style="left:'+(50-zl)+'%;width:'+(zl*2)+'%"></div>';
    for(i=-25;i<=25;i++){
      pct=50+i*2;
      h+='<i class="t'+(i%10===0?' M':(i%5===0?' m':''))+'" style="left:'+pct+'%"></i>';
      if(i%10===0)h+='<b style="left:'+pct+'%">'+(i>0?"+":(i<0?"−":""))+Math.abs(i*st)+'</b>';
    }
    $u("tnScale").innerHTML=h+'<div class="mk" id="tnMk"></div>';
  }
  function tnBuildOcts(){var h="",i;for(i=0;i<10;i++)h+='<button type="button" data-o="'+i+'" aria-label="'+i+'. oktav">'+i+'</button>';$u("tnOcts").innerHTML=h;}
  function tnOct(o){var el=$u("tnOcts").children,i;for(i=0;i<el.length;i++)el[i].className=(i===o)?"on":"";}
  function tnLevel(l){var el=$u("tnLv").children,i,th=[.05,.2,.4,.65];for(i=0;i<el.length;i++)el[i].className=(l>th[i])?"on":"";}

  /* ---- animasyon: kadran ve ölçek ibresi ---- */
  function tnKick(){if(!tnAnim)tnAnim=requestAnimationFrame(tnLoop);}
  function tnLoop(ts){
    tnAnim=0;
    var k=[1,.35,.14][tnS.damp],dt=Math.min(.1,Math.max(.001,(ts-tnLf)/1000)),kk,d,dc,R=tnR(),per=tnCur.per,mk=$u("tnMk");
    tnLf=ts;kk=(k>=1)?1:1-Math.pow(1-k,dt*60);
    d=tnTgt.u-tnCur.u;if(Math.abs(d)>per/2){tnCur.u=tnTgt.u;d=0;}/* oktav atlayınca tambur doğrudan yeni oktava geçer (adlar oktava göre değişir) */
    dc=tnTgt.c-tnCur.c;
    var ds=tnTgt.s-tnCur.s;if(Math.abs(ds)>6){tnCur.s=tnTgt.s;ds=0;}
    if(tnTgt.on&&!tnDragging&&!tnS.out){tnCur.u+=d*kk;tnCur.c+=dc*kk;tnCur.s+=ds*kk;}
    else if(tnTgt.on&&!tnDragging){tnCur.u+=d*kk;tnCur.c+=dc*kk;}
    tnDrumDraw();
    if(mk){mk.style.left=(50+Math.max(-1,Math.min(1,tnCur.c/R))*50)+"%";mk.style.opacity=tnTgt.on?"1":"0";}
    if(tnTgt.on&&(Math.abs(d)>0.002||Math.abs(dc)>0.05||Math.abs(ds)>0.0005))tnKick();
  }

  /* ---- gösterge metinleri ---- */
  function tnTexts(r){
    var m,s,t;
    if(tnS.mode==="serbest")return {m:r.snd0,s:"12 sesli ölçüm (Batı)",t:"",cap:r.snd0};
    if(tnS.view==="duy"){m=r.snd0;s="Yazılan: "+r.wr+" · "+r.pd;t=r.sub;}
    else{m=r.wr;s=r.pd;t="Duyulan: "+r.snd+(r.sub?" · "+r.sub:"");}
    return {m:m,s:s,t:t,cap:(tnS.view==="duy"?r.snd0:r.wr)};
  }
  function tnStat(r){
    var c=r.c,ok=Math.abs(c)<=(r.tol||tnS.tol),k;
    if(ok)return {cls:"ok",t:"Akortlu"};
    if(Math.abs(c)>50){k=Math.round(Math.abs(c)/(1200/53));return {cls:c<0?"lo":"hi",t:(c<0?"Pes":"Tiz")+" — hedefe uzak ("+(r.j===null?tnFmt(Math.abs(c),0)+" sent":k+" koma")+")"};}
    return {cls:c<0?"lo":"hi",t:c<0?"Pes — sesi yükseltin":"Tiz — sesi alçaltın"};
  }
  function tnRender(r){
    if(tnS.out)return;
    var T=tnTexts(r),S=tnStat(r),c=r.c,near=Math.abs(c)<=Math.max(10,r.tol||0),j;
    tnZoneSet(r.tol||tnS.tol);
    tnTgt.u=r.u;tnTgt.c=Math.max(-100,Math.min(100,c));tnTgt.s=12*Math.log(r.f/tnRefHz())/Math.LN2;tnTgt.on=true;
    if(tnCur.per!==r.per){tnCur.per=r.per;tnCur.u=r.u;tnCur.s=tnTgt.s;tnBuildWheel();}
    $u("tnNote").textContent=T.m;$u("tnSub").textContent=T.s;$u("tnSub2").textContent=T.t;
    $u("tnCapN").textContent=T.cap;$u("tnCapH").textContent=tnFmt(r.f,1)+" Hz";
    $u("tnHzLine").textContent=tnTargetLineOf(r);$u("tnHzLine").title=$u("tnHzLine").textContent;
    $u("tnWrC").textContent=(r.j===null)?r.snd0:r.wr;
    $u("tnSndC").textContent=r.snd;
    $u("tnHz").textContent=tnFmt(r.f,1)+" Hz";
    $u("tnTg").textContent=tnFmt(r.tf,2)+" Hz";
    $u("tnCt").textContent=(Math.abs(c)>=100?(c>0?"+":"−")+Math.round(Math.abs(c)):tnSg(c))+" sent";
    $u("tnJ").textContent=(r.j===null)?"—":(r.j===0?"0":(r.j>0?"+":"−")+Math.abs(r.j))+" koma";
    $u("tnSt").className="tnst "+S.cls;$u("tnSt").textContent=S.t;
    $u("tnDev").setAttribute("data-st",S.cls==="ok"?"ok":(near?"mid":"bad"));
    tnOct(r.oct);tnTblMark(r.j);tnKick();
    j=r.j===null?r.snd0:(r.pd+" "+r.wr);
    if(j!==tnLiveS&&performance.now()-tnLiveT>900){tnLiveS=j;tnLiveT=performance.now();$u("tnLive").textContent=j+", "+S.t;}
  }
  function tnTargetLineOf(r){
    if(r.j===null)return "Hedef: "+r.snd0+" · "+tnFmt(r.tf,2)+" Hz";
    return "Hedef: "+r.pd+" ("+r.wr+") · "+tnFmt(r.tf,2)+" Hz"+(tnS.mode==="perde"?" · ±"+r.tol+" sent ("+tnTolTxt(r.pc)+")":"")+(tnLock!==null?" · kilitli":"");
  }
  function tnIdle(){
    if(tnS.out){tnPlayUi();return;}
    var i,ids=["tnHz","tnCt","tnJ","tnWrC","tnSndC"];
    tnTgt.on=false;tnLastR=null;
    for(i=0;i<ids.length;i++)$u(ids[i]).textContent="—";
    $u("tnTg").textContent=tnFmt(tnToneF(),2)+" Hz";
    $u("tnNote").textContent="—";$u("tnSub").textContent=tnMs?"Bir ses çalın":"";$u("tnSub2").textContent="";
    $u("tnCapN").textContent="—";$u("tnCapH").textContent="";
    $u("tnHzLine").textContent=tnTargetLine();
    $u("tnSt").className="tnst";$u("tnSt").textContent=tnMs?"Dinleniyor…":"Mikrofon kapalı";
    $u("tnDev").setAttribute("data-st","idle");
    tnOct(tnOctOf(tnToneF()));tnTblMark(null);tnKick();
  }
  function tnFeed(f){tnLastR=tnAnalyse(f);tnRender(tnLastR);}

  /* ---- perde tablosu ---- */
  function tnTblBuild(){
    var tb=$u("tnTbl"),i,jj,pc,pd,f,base=53*tnS.oct,tr,td,b,sm,bt,s;
    tb.textContent="";tnRowEl={};tnRowOn=null;
    for(i=0;i<53;i++){
      jj=base+i;pc=tnPcOf(jj);pd=tnPd(pc);
      if(!tnS.all&&!pd.ex)continue;
      f=tnFreqJ(jj);
      tr=document.createElement("tr");tr.className=pd.un?"un":"";
      td=document.createElement("td");td.className="k";td.textContent=String(i);tr.appendChild(td);
      td=document.createElement("td");
      b=document.createElement("b");b.textContent=tnWr(pc);td.appendChild(b);
      s=document.createElement("span");s.className="pd";s.textContent=" "+(pd.ex?(tnPerdeAd(jj,pc)||pd.ad):pd.ad);td.appendChild(s);
      if(pd.ex&&pd.alt){sm=document.createElement("small");sm.textContent="Öteki oktavda: "+pd.alt;td.appendChild(sm);}
      if(pd.un){sm=document.createElement("small");sm.textContent="pratikte kullanılmaz";td.appendChild(sm);}
      sm=document.createElement("small");sm.textContent="Duyulan ≈ "+tnSnd(f);td.appendChild(sm);
      tr.appendChild(td);
      td=document.createElement("td");td.className="hz";td.textContent=tnFmt(f,2);tr.appendChild(td);
      td=document.createElement("td");bt=document.createElement("button");bt.type="button";bt.className="pl";bt.textContent="▶";
      bt.setAttribute("aria-label",pd.ad+" perdesini çal ya da durdur ve ölçümü kilitle");
      (function(j2){bt.addEventListener("click",function(){tnRowPlay(j2);});})(jj);
      td.appendChild(bt);tr.appendChild(td);
      tb.appendChild(tr);tnRowEl[jj]=tr;
    }
    if(tnLock!==null&&tnRowEl[tnLock])tnRowEl[tnLock].classList.add("lk");
    var k,els=document.querySelectorAll("#tnOctSel .btn");
    for(k=0;k<els.length;k++)els[k].setAttribute("aria-pressed",els[k].getAttribute("data-oct")===String(tnS.oct)?"true":"false");
    $u("tnAll").checked=!!tnS.all;
    tnToneUi();
  }
  function tnTblMark(j){
    var w=$u("tnTblW"),el,top,bot;
    if(tnRowOn!==null&&tnRowEl[tnRowOn])tnRowEl[tnRowOn].classList.remove("on");
    tnRowOn=null;
    if(j===null||j===undefined)return;
    el=tnRowEl[j];if(!el)return;
    el.classList.add("on");tnRowOn=j;
    top=el.offsetTop;bot=top+el.offsetHeight;
    if(top<w.scrollTop+34)w.scrollTop=Math.max(0,top-34);
    else if(bot>w.scrollTop+w.clientHeight)w.scrollTop=bot-w.clientHeight;
  }
  function tnLockSet(j){
    var k;
    if(tnLock!==null&&tnRowEl[tnLock])tnRowEl[tnLock].classList.remove("lk");
    tnLock=j;
    if(j!==null&&tnRowEl[j])tnRowEl[j].classList.add("lk");
    $u("tnLk").setAttribute("aria-pressed",j!==null?"true":"false");
    tnTitleSet();
    if(tnShown>0&&(tnMs||tnHold||tnStatic))tnFeed(tnShown);else tnIdle();
  }
  function tnRowPlay(j){
    if(tnS.out&&tnS.mode!=="serbest"){if(tnOsc&&tnS.pu===j){tnToneStop();tnPlayUi();return;}tnS.pu=j;tnFitPu();tnPlayF(tnPlayFreq(),null);tnPlayUi();return;}
    if(tnS.mode==="serbest"){tnS.mode="perde";tnSave();tnLock=null;tnUi();}
    if(tnOsc&&tnOsc.j===j){tnToneStop();return;}
    tnLockSet(j);tnPlayF(tnFreqJ(j),j);
  }
  function tnTitleSet(){
    var a=TN_AH[tnS.ah],t=a[1]+" · "+tnModeL();
    if(tnLock!==null&&tnS.mode!=="serbest")t+=" · kilit: "+tnPd(tnPcOf(tnLock)).ad;
    $u("tnTitleT").textContent=t;
  }

  /* ---- referans ses ---- */
  function tnToneUi(){
    var k,b;
    tnMicUi();
    for(k in tnRowEl){b=tnRowEl[k].querySelector(".pl");if(b){b.textContent=(tnOsc&&tnOsc.j===+k)?"■":"▶";b.setAttribute("aria-pressed",(tnOsc&&tnOsc.j===+k)?"true":"false");}}
  }
  function tnToneStop(){
    if(tnOsc){var z=tnOsc;tnOsc=null;try{z.g.gain.cancelScheduledValues(0);z.g.gain.setTargetAtTime(0,z.c.currentTime,.04);z.o.stop(z.c.currentTime+.25);}catch(e){}}
    tnToneUi();
  }
  function tnPlayF(f,j){
    tnToneStop();
    var c=usAx(),o=c.createOscillator(),g=c.createGain(),me;
    if(c.resume)c.resume();
    o.type=tnS.wave;o.frequency.value=f;g.gain.value=0;g.gain.setTargetAtTime(tnS.wave==="sine"?.25:.11,c.currentTime,.04);
    o.connect(g);g.connect(c.destination);o.start();
    me={o:o,g:g,c:c,j:(j===undefined?null:j)};tnOsc=me;tnToneUi();
    o.onended=function(){if(tnOsc===me){tnOsc=null;tnToneUi();}};
  }
  function tnTonePlay(){if(tnOsc){tnToneStop();return;}tnPlayF(tnToneF(),tnLock);}

  /* ---- mikrofon ---- */
  function tnTick(){
    if(!tnAn)return;
    var now=performance.now(),f,i,s,rr=0,d;
    if(now-tnT0>=45){
      tnT0=now;tnAn.getFloatTimeDomainData(tnBuf);
      for(i=0;i<tnBuf.length;i+=4)rr+=tnBuf[i]*tnBuf[i];
      tnLevel(Math.min(1,Math.sqrt(rr/(tnBuf.length/4))*4.5));
      d=tnDetect(tnBuf,tnCtx.sampleRate);
      if(d&&d.c>=0.8){
        tnHist.push(d.f);if(tnHist.length>5)tnHist.shift();
        s=tnHist.slice().sort(function(a,b){return a-b;});f=s[s.length>>1];
        tnLast=now;tnQuiet=0;
        if(!tnHold){tnShown=f;tnFeed(f);}
      }else{
        if(now-tnLast>700){tnHist=[];if(!tnHold)tnIdle();}
        if(!d)tnQuiet++;
        $u("tnMsg").textContent=(tnQuiet>40&&now-tnLast>1500)?"Ses duyulmuyor. Telefonu ağza yaklaştırın, doğrudan mikrofona üflemeyin (rüzgâr sesi ölçümü bozar).":"";
      }
    }
    tnRaf=requestAnimationFrame(tnTick);
  }
  function tnMicUi(){var on=tnS.out?!!tnOsc:!!tnMs;$u("tnMic").setAttribute("aria-pressed",on?"true":"false");$u("tnMicL").textContent=tnS.out?(tnOsc?"Sesi durdur":"Sesi başlat"):(tnMs?"Mikrofonu kapat":"Mikrofonu aç");}
  function tnStopMic(){
    cancelAnimationFrame(tnRaf);
    if(tnMs)tnMs.getTracks().forEach(function(t){t.stop();});
    if(tnCtx){try{tnCtx.close();}catch(e){}}
    tnMs=null;tnCtx=null;tnAn=null;tnHist=[];tnStatic=false;
    tnMicUi();tnLevel(0);tnIdle();
  }
  function tnStartMic(){
    var m=$u("tnMsg");
    if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){micFail(m,"Bu tarayıcıda ya da bu sayfada canlı mikrofon kullanılamıyor. Aşağıdaki “Kayıt yap ve ölç” düğmesini kullanabilirsiniz.");return;}
    m.textContent="Mikrofon izni bekleniyor…";
    navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}).then(function(st){
      var C=window.AudioContext||window.webkitAudioContext;
      tnMs=st;tnCtx=new C();if(tnCtx.resume)tnCtx.resume();
      tnAn=tnCtx.createAnalyser();tnAn.fftSize=8192;tnAn.smoothingTimeConstant=0;tnBuf=new Float32Array(tnAn.fftSize);
      tnCtx.createMediaStreamSource(st).connect(tnAn);
      m.textContent="";tnStatic=false;tnMicUi();tnIdle();tnLast=0;tnQuiet=0;tnTick();
    }).catch(function(e){micFail(m,((e&&e.name==="NotAllowedError")?"Mikrofon izni verilmedi ya da bu sayfada engellendi.":"Mikrofon açılamadı"+(e&&e.name?" ("+e.name+")":"")+".")+" “Kayıt yap ve ölç” düğmesini deneyin.");});
  }

  /* ---- kayıttan ölçüm ---- */
  function tnFileRun(file){
    var m=$u("tnMsg"),R=$u("tnRes"),rd=new FileReader();R.innerHTML="";
    if(!file)return;
    if(file.size>12*1024*1024){m.textContent="Dosya 12 MB'ı aşıyor.";return;}
    m.textContent="Kayıt çözülüyor…";
    rd.onload=function(){
      usDec(rd.result).then(function(buf){
        var x0=buf.getChannelData(0),sr=buf.sampleRate,len=Math.min(x0.length,Math.floor(sr*30)),W=4608,H=Math.floor(sr*0.04),fr=[],pos=0,d;
        (function step(){
          var k=0;
          while(pos+W<=len&&k<10){d=tnDetect(x0.subarray(pos,pos+W),sr);fr.push({t:pos/sr,f:(d&&d.c>=0.8)?d.f:0});pos+=H;k++;}
          if(pos+W<=len){m.textContent="Ölçülüyor… %"+Math.round(100*pos/len);setTimeout(step,0);}
          else tnFileDone(fr,H/sr);
        })();
      }).catch(function(){m.textContent="Ses dosyası çözülemedi. wav, mp3 veya m4a deneyin.";});
    };
    rd.readAsArrayBuffer(file);
  }
  function tnFileDone(fr,hop){
    var m=$u("tnMsg"),R=$u("tnRes"),segs=[],cur=null,i,p,gap=0;
    function med_(a){var s=a.slice().sort(function(x,y){return x-y;});return s[s.length>>1];}
    function close(){if(cur&&cur.fs.length>=6)segs.push(cur);cur=null;}
    for(i=0;i<fr.length;i++){
      p=fr[i];
      if(!p.f){gap++;if(gap>=3)close();continue;}
      gap=0;
      if(cur&&Math.abs(1200*Math.log(p.f/med_(cur.fs))/Math.LN2)<30){cur.fs.push(p.f);cur.t1=p.t+hop;}
      else{close();cur={t0:p.t,t1:p.t+hop,fs:[p.f]};}
    }
    close();
    if(!segs.length){m.textContent="Kayıtta sabit bir ses bulunamadı. Daha yakından, sabit bir nota ile tekrar deneyin.";return;}
    m.textContent=segs.length+" sabit ses bulundu.";
    segs.forEach(function(sg,k){
      var f=med_(sg.fs),r=tnAnalyse(f),sd=0,mean=0,j,c;
      for(j=0;j<sg.fs.length;j++)mean+=1200*Math.log(sg.fs[j]/f)/Math.LN2;mean/=sg.fs.length;
      for(j=0;j<sg.fs.length;j++){c=1200*Math.log(sg.fs[j]/f)/Math.LN2-mean;sd+=c*c;}
      sd=Math.sqrt(sd/sg.fs.length);
      var row=document.createElement("button");row.type="button";row.className="btn";row.style.cssText="display:block;width:100%;text-align:left;margin-bottom:6px";
      row.textContent=tnFmt(sg.t0,1)+"–"+tnFmt(sg.t1,1)+" sn · "+(r.j===null?r.snd0:r.wr+" · "+r.pd)+" · "+tnFmt(f,1)+" Hz · "+(r.c>=0?"+":"−")+tnFmt(Math.abs(r.c),1)+" sent · oynama ±"+tnFmt(sd,1)+" sent";
      row.addEventListener("click",function(){tnHold=false;$u("tnHold").textContent="Dondur";$u("tnHold").setAttribute("aria-pressed","false");tnShown=f;tnStatic=true;tnFeed(f);});
      R.appendChild(row);
      if(k===0){tnShown=f;tnStatic=true;tnFeed(f);}
    });
  }

  /* ---- ayarlar listesi ve seçim penceresi ---- */
  function tnSetDefs(){
    var a=TN_AH[tnS.ah];
    return [
      {t:"Ney (ahenk)",get:a[1]+" · "+a[2],type:"pick",cur:tnS.ah,opts:TN_AH.map(function(z,i){return {v:i,l:z[1]+" ("+z[2]+")"};}),set:function(v){tnS.ah=+v;}},
      {t:"Ölçüm biçimi",get:tnModeL(),type:"pick",cur:tnS.mode,opts:[{v:"perde",l:"Perde (53 koma)"},{v:"karar",l:"Yalnız karar sesi (ney akordu)"},{v:"serbest",l:"Serbest (12 ses)"}],set:function(v){tnS.mode=v;tnLock=null;$u("tnLk").setAttribute("aria-pressed","false");}},
      {t:"Büyük yazılan ad",get:tnS.view==="yaz"?"Yazılan nota (ney okunuşu)":"Duyulan ses (gerçek perde)",type:"pick",cur:tnS.view,opts:[{v:"yaz",l:"Yazılan nota (ney okunuşu)"},{v:"duy",l:"Duyulan ses (gerçek perde)"}],set:function(v){tnS.view=v;}},
      {t:"Nota adları",get:tnS.lang==="tr"?"Do Re Mi (Türkçe)":"C D E (harf)",type:"pick",cur:tnS.lang,opts:[{v:"tr",l:"Do Re Mi (Türkçe)"},{v:"en",l:"C D E (harf)"}],set:function(v){tnS.lang=v;tnWhFor="";}},
      {t:"Referans La (A4)",get:tnFmt(tnS.ref,1)+" Hz",type:"num",cur:tnS.ref,min:400,max:480,step:0.1,unit:"Hz",quick:[415,440,442],set:function(v){tnS.ref=Math.round(v*10)/10;}},
      {t:"İnce ayar",get:(tnS.ince>0?"+":(tnS.ince<0?"−":""))+tnFmt(Math.abs(tnS.ince),1)+" sent",type:"num",cur:tnS.ince,min:-50,max:50,step:0.5,unit:"sent",quick:[0],set:function(v){tnS.ince=Math.round(v*2)/2;}},
      {t:"İbre yumuşatma",get:["Kapalı","Orta","Yüksek"][tnS.damp],type:"pick",cur:tnS.damp,opts:[{v:0,l:"Kapalı"},{v:1,l:"Orta"},{v:2,l:"Yüksek"}],set:function(v){tnS.damp=+v;}},
      {t:"Referans ses dalgası",get:{sine:"Sinüs",triangle:"Üçgen",square:"Kare",sawtooth:"Testere"}[tnS.wave],type:"pick",cur:tnS.wave,opts:[{v:"sine",l:"Sinüs"},{v:"triangle",l:"Üçgen"},{v:"square",l:"Kare"},{v:"sawtooth",l:"Testere"}],set:function(v){tnS.wave=v;}},
      {t:"Akortlu aralığı (karar ve 12 ses ölçümü)",get:"±"+tnS.tol+" sent",type:"pick",cur:tnS.tol,opts:[{v:1,l:"±1 sent"},{v:2,l:"±2 sent"},{v:3,l:"±3 sent"},{v:5,l:"±5 sent"}],set:function(v){tnS.tol=+v;}}
    ];
  }
  function tnSetBuild(){
    var box=$u("tnSet"),defs=tnSetDefs(),i,b,s1,s2;
    box.textContent="";
    for(i=0;i<defs.length;i++){
      b=document.createElement("button");b.type="button";b.className="tns-r";
      s1=document.createElement("span");s1.textContent=defs[i].t;
      s2=document.createElement("span");s2.className="v";s2.textContent=defs[i].get;
      b.appendChild(s1);b.appendChild(s2);
      (function(d){b.addEventListener("click",function(){tnDlgOpen(d,this);});})(defs[i]);
      box.appendChild(b);
    }
  }
  function tnChg(){tnSave();tnUi();}
  function tnDlgClose(){
    var d=$u("tnDlg");d.hidden=true;document.removeEventListener("keydown",tnDlgKey,true);
    if(tnDlgBack&&tnDlgBack.focus){try{tnDlgBack.focus();}catch(e){}}
    tnDlgBack=null;tnDlgDef=null;
  }
  function tnDlgKey(e){
    var el,f=[],i,a,k;
    if(e.key==="Escape"){e.preventDefault();e.stopPropagation();tnDlgClose();return;}
    if(e.key==="Enter"&&tnDlgDef&&tnDlgDef.type==="num"&&e.target&&e.target.id==="tnDlgN"){e.preventDefault();$u("tnDlgOk").click();return;}
    if(e.key==="Tab"){
      el=$u("tnDlg").querySelectorAll("input,button");
      for(i=0;i<el.length;i++)if(!el[i].disabled&&el[i].offsetParent!==null)f.push(el[i]);
      if(!f.length)return;
      a=document.activeElement;k=f.indexOf(a);
      if(e.shiftKey&&k<=0){e.preventDefault();f[f.length-1].focus();}
      else if(!e.shiftKey&&(k===f.length-1||k<0)){e.preventDefault();f[0].focus();}
    }
  }
  function tnDlgOpen(def,back){
    var d=$u("tnDlg"),b=$u("tnDlgB"),ok=$u("tnDlgOk"),i,lb,rd,sp,inp,q,qb,first=null;
    tnDlgDef=def;tnDlgBack=back;$u("tnDlgT").textContent=def.t;b.textContent="";
    if(def.type==="pick"){
      ok.hidden=true;
      for(i=0;i<def.opts.length;i++){
        lb=document.createElement("label");lb.className="tnm-o";
        sp=document.createElement("span");sp.textContent=def.opts[i].l;
        rd=document.createElement("input");rd.type="radio";rd.name="tnpk";rd.value=String(def.opts[i].v);rd.checked=(String(def.opts[i].v)===String(def.cur));
        lb.appendChild(sp);lb.appendChild(rd);b.appendChild(lb);
        if(rd.checked||!first)first=rd;
        (function(v){rd.addEventListener("change",function(){tnDlgClose();def.set(v);tnChg();});})(def.opts[i].v);
      }
    }else{
      ok.hidden=false;
      lb=document.createElement("label");lb.className="tnm-n";lb.textContent=def.unit+" ";
      inp=document.createElement("input");inp.type="text";inp.id="tnDlgN";inp.value=String(def.cur).replace(".",",");inp.setAttribute("inputmode","decimal");inp.setAttribute("autocomplete","off");inp.setAttribute("aria-label",def.t+" ("+def.min+" ile "+def.max+" arası)");
      lb.appendChild(inp);b.appendChild(lb);first=inp;
      if(def.quick){
        q=document.createElement("div");q.className="tnm-q";
        def.quick.forEach(function(v){qb=document.createElement("button");qb.type="button";qb.className="btn";qb.textContent=String(v).replace(".",",");qb.addEventListener("click",function(){inp.value=String(v).replace(".",",");});q.appendChild(qb);});
        b.appendChild(q);
      }
    }
    d.hidden=false;document.addEventListener("keydown",tnDlgKey,true);
    if(first)first.focus();
  }

  function tnUi(){
    var a=TN_AH[tnS.ah],pd=tnPd(40),wasOn=!!tnOsc;
    tnToneStop();tnBuildWheel();tnBuildScale();tnTitleSet();tnSetBuild();tnTblBuild();
    $u("tnAhInfo").textContent=a[1]+" neyin karar sesi (Dügâh): yazılan "+a[2]+" · çalınan "+tnFmt(tnKr(),2)+" Hz · boy "+a[3];
    $u("tnLk").setAttribute("aria-pressed",tnLock!==null?"true":"false");
    if(tnS.out){tnFitPu();tnPlayUi();if(wasOn)tnPlayF(tnPlayFreq(),null);}
    else if(tnShown>0&&(tnMs||tnHold||tnStatic))tnFeed(tnShown);else tnIdle();
    tnKick();
  }
  /* ==[ÖZELLİK: akort · ses verme kipi, tambur çevirme, oktav seçimi, ayar sayfası · Claude]== */
  function tnPer(){return tnS.mode==="serbest"?12:53;}
  function tnPlayFreq(){return tnS.mode==="serbest"?tnRefHz()*Math.pow(2,tnS.pu/12):tnKr()*Math.pow(2,tnS.pu/53);}
  function tnFitPu(){tnS.pu=Math.round(tnS.pu);tnCur.u=tnS.pu;tnTgt.u=tnS.pu;tnTgt.c=0;tnTgt.on=false;}
  function tnPlayUi(){
    var f=tnPlayFreq(),pc,pd,n,nm,sub,sub2,en=tnS.mode==="serbest";
    tnTgt.on=false;tnLastR=null;
    if(en){n=tnS.pu;nm=tnNameOf(n);sub="12 sesli ölçüm (Batı)";sub2="";}
    else{pc=tnPcOf(tnS.pu);pd=tnPd(pc);nm=(tnS.view==="duy")?tnNameOf(Math.round(12*Math.log(f/tnRefHz())/Math.LN2)):tnWr(pc);sub=pd.ad;sub2="Duyulan: "+tnSnd(f);}
    $u("tnNote").textContent=nm;$u("tnSub").textContent=sub;$u("tnSub2").textContent=sub2;
    $u("tnCapN").textContent=nm;$u("tnCapH").textContent=tnFmt(f,1)+" Hz";
    $u("tnHzLine").textContent="Çalınan: "+tnFmt(f,2)+" Hz · tamburları çevirin, üstteki sayıdan oktav seçin";
    $u("tnWrC").textContent=en?nm:tnWr(pc);$u("tnSndC").textContent=en?nm:tnSnd(f);
    $u("tnHz").textContent="—";$u("tnTg").textContent=tnFmt(f,2)+" Hz";$u("tnCt").textContent="—";
    $u("tnJ").textContent=en?"—":(tnS.pu===0?"0":(tnS.pu>0?"+":"−")+Math.abs(tnS.pu))+" koma";
    $u("tnSt").className="tnst"+(tnOsc?" ok":"");$u("tnSt").textContent=tnOsc?"Ses veriyor":"Ses durdu · başlatmak için düğmeye basın";
    $u("tnDev").setAttribute("data-st","idle");
    tnOct(tnOctOf(f));tnTblMark(en?null:tnS.pu);tnKick();
  }
  function tnSetPu(u){
    u=Math.round(u);if(u===tnS.pu&&tnOsc)return;
    tnS.pu=u;tnCur.u=u;tnTgt.u=u;
    var f=tnPlayFreq();
    if(tnOsc)tnOsc.o.frequency.setTargetAtTime(f,tnOsc.c.currentTime,.012);else tnPlayF(f,null);
    tnPlayUi();
  }
  function tnModeUi(){
    $u("tnDev").setAttribute("data-out",tnS.out?"1":"0");
    $u("tnMode").setAttribute("aria-pressed",tnS.out?"true":"false");
    $u("tnModeL").textContent=tnS.out?"Ses verme · dinlemek için dokunun":"Dinleme · ses vermek için dokunun";
    $u("tnMode").setAttribute("aria-label",tnS.out?"Ses verme kipi açık. Dinleme kipine geçmek için dokunun":"Dinleme kipi açık. Ses verme kipine geçmek için dokunun");
    tnMicUi();
  }
  function tnModeSet(o){
    var m=$u("tnMsg");m.textContent="";
    if(o){
      if(tnMs)tnStopMic();
      tnS.pu=(tnS.mode==="serbest")?Math.round(tnLastR?tnLastR.u:0):(tnLock!==null?tnLock:(tnLastR&&tnLastR.j!==null?tnLastR.j:0));
      tnS.out=1;tnModeUi();tnFitPu();tnLevel(0);
      tnPlayF(tnPlayFreq(),null);tnPlayUi();
    }else{
      tnToneStop();tnS.out=0;tnModeUi();tnIdle();tnStartMic();
    }
  }
  (function(){
    var w=$u("tnWh"),d=null;
    function sc(){var r=w.getBoundingClientRect();return Math.min(r.width/360,r.height/TNW.H)||1;}
    function serbestHint(){if(!tnS.out&&tnS.mode==="serbest"){$u("tnMsg").textContent="Tamburla hedef perde seçmek için perde veya karar kipini kullanın; serbest (12 ses) kipinde ses verme kipine geçerek tamburu çevirebilirsiniz.";return true;}return false;}
    w.addEventListener("pointerdown",function(e){
      if(serbestHint())return;
      d={y:e.clientY,u0:tnS.out?tnS.pu:(tnTgt.on?tnTgt.u:tnCur.u),uf:null};
      tnDragging=true;try{w.setPointerCapture(e.pointerId);}catch(x){}e.preventDefault();
    });
    w.addEventListener("pointermove",function(e){
      if(!d)return;
      var uf=d.u0+(e.clientY-d.y)/sc()/tnDrumPk();d.uf=uf;
      if(tnS.out){tnSetPu(Math.round(uf));tnCur.u=uf;tnDrumDraw();}
      else{tnCur.u=uf;tnDrumDraw();}
      e.preventDefault();
    });
    function end(e){
      if(!d)return;var q=d;d=null;tnDragging=false;try{w.releasePointerCapture(e.pointerId);}catch(x){}
      if(q.uf===null){tnKick();return;}
      if(tnS.out){tnSetPu(Math.round(q.uf));tnCur.u=tnS.pu;tnDrumDraw();}
      else{var u=Math.round(q.uf);tnLockSet(u);$u("tnMsg").textContent="Hedef perde seçildi ve kilitlendi: "+tnPd(tnPcOf(u)).ad+". Kilidi kaldırmak için tamburun altındaki düğmeye basın.";}
      tnKick();
    }
    w.addEventListener("wheel",function(e){
      if(serbestHint())return;
      var k=e.deltaY<0?1:-1;/* yukarı kaydırma: daha tiz */
      if(tnS.out)tnSetPu(tnS.pu+k);else{var u=Math.round(tnTgt.on?tnTgt.u:tnCur.u)+k;tnLockSet(u);}
      tnKick();e.preventDefault();
    },{passive:false});
    w.addEventListener("pointerup",end);w.addEventListener("pointercancel",end);
    $u("tnOcts").addEventListener("click",function(e){
      var b=e.target.closest&&e.target.closest("button");if(!b)return;
      if(!tnS.out){$u("tnMsg").textContent="Oktav seçmek için sağdaki düğmeyle ses verme kipine geçin.";return;}
      tnSetPu(tnS.pu+(+b.getAttribute("data-o")-tnOctOf(tnPlayFreq()))*tnPer());
    });
    $u("tnMode").addEventListener("click",function(){tnModeSet(tnS.out?0:1);});
    var sh=$u("tnSheet");
    function shKey(e){if(e.key==="Escape"){e.preventDefault();shClose();}}
    function shClose(){sh.hidden=true;document.removeEventListener("keydown",shKey);try{$u("tnInfoB").focus();}catch(x){}}
    $u("tnInfoB").addEventListener("click",function(){sh.hidden=false;document.addEventListener("keydown",shKey);$u("tnShOk").focus();});
    $u("tnShOk").addEventListener("click",shClose);
    sh.addEventListener("click",function(e){if(e.target===sh)shClose();});
    window.__tnSheetClose=function(){if(!sh.hidden)shClose();};
    tnModeUi();
  })();
  /* ==[/ÖZELLİK: akort · ses verme kipi, tambur çevirme, oktav seçimi, ayar sayfası]== */
  (function(){
    tnLoad();tnBuildOcts();tnUi();tnMicUi();tnLevel(0);
    $u("tnTitle").addEventListener("click",function(){tnDlgOpen(tnSetDefs()[0],this);});
    $u("tnMic").addEventListener("click",function(){if(tnS.out){if(tnOsc){tnToneStop();tnPlayUi();}else{tnPlayF(tnPlayFreq(),null);tnPlayUi();}return;}if(tnMs)tnStopMic();else tnStartMic();});
    $u("tnLk").addEventListener("click",function(){
      var m=$u("tnMsg");
      if(tnS.mode==="serbest"){m.textContent="Kilit, perde ve karar sesi ölçümlerinde kullanılır.";return;}
      if(tnLock!==null){tnLockSet(null);m.textContent="";return;}
      if(tnLastR&&tnLastR.j!==null){tnLockSet(tnLastR.j);m.textContent="";}
      else m.textContent="Kilitlemek için önce bir ses çalın ya da perde tablosundan bir perde seçin.";
    });
    (function(){
      var b=$u("tnLk"),t=0,lp=false;
      function all(){
        var k;lp=true;
        if(tnLock!==null)tnLockSet(null);
        for(k in tnRowEl)tnRowEl[k].classList.remove("lk");
        if(tnOsc&&!tnS.out){tnToneStop();}
        $u("tnMsg").textContent="Tüm kilitler kaldırıldı.";
      }
      b.addEventListener("pointerdown",function(){lp=false;clearTimeout(t);t=setTimeout(all,600);});
      ["pointerup","pointerleave","pointercancel"].forEach(function(n){b.addEventListener(n,function(){clearTimeout(t);});});
      b.addEventListener("click",function(e){if(lp){lp=false;e.stopImmediatePropagation();}},true);
      b.addEventListener("dblclick",all);
    })();
    $u("tnHold").addEventListener("click",function(){tnHold=!tnHold;$u("tnHold").textContent=tnHold?"Devam":"Dondur";$u("tnHold").setAttribute("aria-pressed",tnHold?"true":"false");});
    $u("tnRec").addEventListener("click",function(){window.__tnSheetClose();if(tnS.out)tnModeSet(0);$u("tnFileRec").value="";$u("tnFileRec").click();});
    $u("tnPick").addEventListener("click",function(){window.__tnSheetClose();if(tnS.out)tnModeSet(0);$u("tnFilePick").value="";$u("tnFilePick").click();});
    $u("tnFileRec").addEventListener("change",function(){tnFileRun(this.files&&this.files[0]);});
    $u("tnFilePick").addEventListener("change",function(){tnFileRun(this.files&&this.files[0]);});
    $u("tnDlgNo").addEventListener("click",tnDlgClose);
    $u("tnDlg").addEventListener("click",function(e){if(e.target===this)tnDlgClose();});
    $u("tnDlgOk").addEventListener("click",function(){
      var d=tnDlgDef,v;if(!d||d.type!=="num")return;
      v=parseFloat(String($u("tnDlgN").value).replace(",","."));
      if(!(v>=d.min&&v<=d.max)){$u("tnDlgN").setCustomValidity("Değer "+d.min+" ile "+d.max+" arasında olmalı.");$u("tnDlgN").reportValidity();$u("tnDlgN").setCustomValidity("");return;}
      tnDlgClose();d.set(v);tnChg();
    });
    Array.prototype.forEach.call(document.querySelectorAll("#tnOctSel .btn"),function(b){b.addEventListener("click",function(){tnS.oct=+b.getAttribute("data-oct");tnSave();tnTblBuild();$u("tnTblW").scrollTop=0;if(tnLastR)tnTblMark(tnLastR.j);});});
    $u("tnAll").addEventListener("change",function(){tnS.all=this.checked?1:0;tnSave();tnTblBuild();if(tnLastR)tnTblMark(tnLastR.j);});
    window.addEventListener("hashchange",function(){if(location.hash!=="#akort"){if(tnMs)tnStopMic();tnToneStop();if(!$u("tnDlg").hidden)tnDlgClose();window.__tnSheetClose();}});
    window.__tnTest={cur:tnCur,tgt:tnTgt,detect:tnDetect,analyse:tnAnalyse,state:tnS,kr:tnKr,feed:tnFeed,pd:tnPd,spell:tnSpell,wr:tnWr,freq:tnFreqJ,pc:tnPcOf,ui:tnUi,lock:function(j){tnLockSet(j);}};
  })();
  /* ==[ÖZELLİK: akort · iletiler kendiliğinden kaybolur · Claude]== */
(function(){var m=document.getElementById("tnMsg"),t=0;if(!m||!window.MutationObserver)return;
  new MutationObserver(function(){clearTimeout(t);if(m.textContent)t=setTimeout(function(){m.textContent="";},7000);}).observe(m,{childList:true,characterData:true,subtree:true});})();
/* ==[/ÖZELLİK: akort · iletiler kendiliğinden kaybolur]== */
/* ==[ÖZELLİK: akort · tam ekran kipi · Claude]== */
  (function(){
    var d=document.getElementById("tnDev"),b=document.getElementById("tnFs"),K="nd-akort-tam";
    if(!d||!b)return;
    function lg(){try{return localStorage.getItem(K);}catch(e){return null;}}
    function ls(v){try{localStorage.setItem(K,v);}catch(e){}}
    function set(on,keep){
      d.classList.toggle("fs",on);b.setAttribute("aria-pressed",on?"true":"false");
      b.setAttribute("aria-label",on?"Tam ekrandan çık":"Tam ekran");
      document.documentElement.classList.toggle("tn-fs",on);
      if(!keep)ls(on?"1":"0");
    }
    function fit(){/* tam ekranda kadran, kalan alanı yanlardan taşacak kadar büyüyerek doldurur */
      var w=d.querySelector(".tnx-wh"),sv=document.getElementById("tnWh");if(!w||!sv)return;
      var r=w.getBoundingClientRect(),q=r.height>0?r.width/r.height:9,sl=false;
      sv.setAttribute("preserveAspectRatio","xMidYMid meet");if(window.__tnDrumFit)window.__tnDrumFit();
    }
    window.addEventListener("resize",fit);
    if(window.ResizeObserver){try{new ResizeObserver(fit).observe(d.querySelector(".tnx-wh"));}catch(e){}}
    b.addEventListener("click",function(){set(!d.classList.contains("fs"));setTimeout(fit,30);});
    document.addEventListener("keydown",function(e){if(e.key==="Escape"&&d.classList.contains("fs")&&document.getElementById("tnSheet").hidden)set(false);});
    window.addEventListener("hashchange",function(){document.documentElement.classList.toggle("tn-fs",location.hash==="#akort"&&d.classList.contains("fs"));});
    var v=lg();set(v===null?(window.innerWidth<=700):v==="1",true);
    document.documentElement.classList.toggle("tn-fs",location.hash==="#akort"&&d.classList.contains("fs"));
    setTimeout(fit,50);
  })();
  /* ==[/ÖZELLİK: akort (ney)]== */
  usNote();usRender();
