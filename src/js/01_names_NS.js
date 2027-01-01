  window.ND_SURUM="{{SURUM}}";
  window.ndGuest=window.ndGuest||function(){return false;};window.ndGate=window.ndGate||function(){return true;};window.ndLog=window.ndLog||function(){};
  var names=["yazim","kutuphane","makam","usul","dersler","notadersleri","makamdersleri","hoca","akort","egzersiz","oyun","sinif","yonetici"];
  function navKey(h){return (h==="notadersleri"||h==="makamdersleri")?"dersler":h;}
  function show(){
    var h=(location.hash||"").replace("#","");
    if(names.indexOf(h)<0)h="yazim";
    if(h==="hoca"&&!window.__ndTeacher)h="yazim";
    if(h==="yonetici"&&!window.__ndAdmin)h="yazim";
    names.forEach(function(n){
      if(n==="notadersleri"||n==="makamdersleri")return;
      document.getElementById("v-"+n).classList.toggle("on",n===navKey(h));
    });
    document.querySelectorAll("nav.tabs a").forEach(function(a){
      if(a.getAttribute("data-tab")===navKey(h))a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    });
    document.body.setAttribute("data-tab",h);
    window.scrollTo(0,0);
    if(typeof setKb==="function")setKb();
  }
  window.addEventListener("hashchange",function(){show();closeMenu();});
  show();
  var navEl=document.getElementById("tabsnav"),mB=document.getElementById("menuB"),mL=document.getElementById("menuL"),tbar=document.querySelector(".topbar");
  function closeMenu(){navEl.classList.remove("open");mB.setAttribute("aria-expanded","false");}
  function setTb(){document.documentElement.style.setProperty("--tb",tbar.offsetHeight+"px");}
  function menuLabel(){
    var h=(location.hash||"").replace("#","");
    var a=document.querySelector('nav.tabs a[data-tab="'+navKey(names.indexOf(h)<0?"yazim":h)+'"]');
    if(a)mL.textContent=a.textContent.trim();
  }
  mB.addEventListener("click",function(e){e.stopPropagation();var o=navEl.classList.toggle("open");mB.setAttribute("aria-expanded",o?"true":"false");});
  document.addEventListener("click",function(e){if(!navEl.contains(e.target)&&e.target!==mB&&!mB.contains(e.target))closeMenu();});
  window.addEventListener("hashchange",menuLabel);menuLabel();
  window.addEventListener("resize",setTb);setTb();
  var hB=document.getElementById("helpB");
  function setHelp(on){document.body.classList.toggle("help",on);hB.setAttribute("aria-pressed",on?"true":"false");try{localStorage.setItem("nd-help",on?"1":"0");}catch(e){}}
  hB.addEventListener("click",function(){setHelp(!document.body.classList.contains("help"));});
  try{if(localStorage.getItem("nd-help")==="1")setHelp(true);}catch(e){}
  var kbdEl=document.getElementById("kbd"),kbT=document.getElementById("kbT"),kbBody=document.getElementById("kbBody");
  function setKb(){if(!kbdEl)return;document.documentElement.style.setProperty("--kb",(kbdEl.offsetHeight||230)+"px");if(isLand()&&typeof ed!=="undefined"&&ed)applyZoom();}
  kbT.addEventListener("click",function(){var h=!kbBody.hidden;kbBody.hidden=h;kbdEl.classList.toggle("col",h);kbT.setAttribute("aria-expanded",h?"false":"true");kbT.textContent=h?"Klavye ▴":"Klavye ▾";setKb();});
  if(window.ResizeObserver)new ResizeObserver(setKb).observe(kbdEl);
  window.addEventListener("resize",setKb);setKb();
  var more=document.getElementById("more");
  more.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("button")){more.removeAttribute("open");}});
  document.addEventListener("click",function(e){if(more.open&&!more.contains(e.target))more.removeAttribute("open");});

  var root=document.documentElement,btn=document.getElementById("themeBtn");
  try{var t=localStorage.getItem("theme");if(t)root.setAttribute("data-theme",t);}catch(e){}
  btn.addEventListener("click",function(){
    var cur=root.getAttribute("data-theme");
    if(!cur)cur=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
    var next=cur==="dark"?"light":"dark";
    root.setAttribute("data-theme",next);
    try{localStorage.setItem("theme",next);}catch(e){}
  });

  var ed=document.getElementById("ed"),dat=document.getElementById("dat"),inf=document.getElementById("inf");
  var mkm=document.getElementById("mkm"),usl=document.getElementById("usl"),kar=document.getElementById("kar"),tmp=document.getElementById("tmp"),ttl=document.getElementById("eserAd");
  /* ==[ÖZELLİK: nota sınırı · Claude]== */
  var NOTE_MAX=2000;
  /* ==[/ÖZELLİK: nota sınırı]== */
  var notes=[],NM=["Do","Re","Mi","Fa","Sol","La","Si"],BASE=[0,9,18,22,31,40,49],ROW=170,Y0=116,Y1=60,NMIN=-3,NMAX=17,insAt=-1,curMode=false;
  var MK=[{name:"Donanımsız",key:[0,0,0,0,0,0,0],karar:4,st:1},
    {name:"Rast",key:[0,0,0,4,0,0,-1],karar:4,st:1},
    {name:"Uşşak",key:[0,0,0,0,0,0,-1],karar:5,st:1},
    {name:"Çargâh",key:[0,0,0,0,0,0,0],karar:0,st:1},
    {name:"Bûselik",key:[0,0,0,0,0,0,0],karar:5,st:1},
    {name:"Kürdî",key:[0,0,0,0,0,0,-5],karar:5,st:1},
    {name:"Hüseynî",key:[0,0,0,4,0,0,-1],karar:5,st:1},
    {name:"Hicaz",key:[4,0,0,4,0,0,-4],karar:5,st:2},
    {name:"Hümayun",key:[4,0,0,0,0,0,-4],karar:5,st:1},
    {name:"Uzzal",key:[4,0,0,4,0,0,-4],karar:5,st:0},
    {name:"Zirgüleli Hicaz",key:[4,0,0,1,4,0,-4],karar:5,st:2},
    {name:"Nihavend",key:[0,0,-5,0,0,0,-5],karar:4,st:2},
    {name:"Hicazkâr",key:[0,0,-4,4,0,-4,-1],karar:4,st:2},
    {name:"Segâh",key:[0,0,0,4,0,0,-1],karar:6,st:0},
    {name:"Hüzzam",key:[0,0,-4,4,0,0,-1],karar:6,st:0},
    {name:"Saba",key:[0,-4,0,0,0,0,-1],karar:5,st:0},
    {name:"Karcığar",key:[0,0,-4,4,0,0,-1],karar:5,st:0}];
  /* ==[ÖZELLİK: makam ekle (yükleme) · Claude]== */
  var MK_USER_K="nd-mk-v1",MK_ACC=[0,1,4,5,8,-1,-4,-5,-8];
  (function(){
    try{
      var a=JSON.parse(localStorage.getItem(MK_USER_K));
      if(Array.isArray(a))a.slice(0,60).forEach(function(m){
        if(!m||typeof m.name!=="string"||!m.name||m.name.length>30||!Array.isArray(m.key)||m.key.length!==7)return;
        if(!m.key.every(function(v){return MK_ACC.indexOf(v)>=0;})||!(m.karar>=0&&m.karar<=6&&m.karar%1===0))return;
        if(MK.some(function(x){return x.name===m.name;}))return;
        MK.push({name:m.name,key:m.key.slice(),karar:m.karar,st:0,user:1});
      });
    }catch(e){}
  })();
  /* ==[/ÖZELLİK: makam ekle (yükleme)]== */
  var KAR=[["Rast (Sol)",4],["Dügâh (La)",5],["Çargâh (Do)",0],["Nevâ (Re)",1],["Hüseynî (Mi)",2],["Acem (Fa)",3],["Segâh (Si koma bemol)",6]];
  var US={"Serbest":[4,4],"Sofyan":[4,4],"Nim Sofyan":[2,4],"Semai":[3,4],"Türk Aksağı":[5,8],"Yürük Semai":[6,8],"Devr-i Hindî":[7,8],"Düyek":[8,8],"Müsemmen":[8,8],"Aksak":[9,8],"Aksak Semai":[10,8],"Curcuna":[10,8]};
  var GR={"Serbest":[4,4,4,4],"Sofyan":[4,4,4,4],"Nim Sofyan":[4,4],"Semai":[4,4,4],"Türk Aksağı":[4,6],"Yürük Semai":[6,6],"Devr-i Hindî":[6,4,4],"Düyek":[4,4,4,4],"Müsemmen":[6,4,6],"Aksak":[4,4,4,6],"Aksak Semai":[10,10],"Curcuna":[6,4,4,6]},hist=[],delMode=false,delSticky=false,lastMk="0",pu=0,curSrc="",curBy="",curForm="",curSub="",curGt="",curSec="",curPub="",usPre=false,accSel=null,mpl=0,zm=130,zml=0,selMode=false,selA=-1,selB=-1,selAnc=-1,selKeep=false,clip=[],ex=[],exT=0,exRef=null,exSaveT=null,exPlaying=null;
  var curUa="",curNa="";

  var BK=[
  ["Nim Sofyan",2,4,0,"Düm:1 Tek:1",[["Velvele","Düm:1 Te:.5 Ke:.5"],["2. Velvele","Düm:1 Tek:.5 Kâ:.5"]]],
  ["Semai",3,4,0,"Düm:1 Tek:1 Tek:1",[["Velvele","Düm:1 Tek:1 Te:.5 Ke:.5"]]],
  ["Sofyan",4,4,0,"Düm:2 Te:1 Ke:1",[["Velvele","Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1"]]],
  ["Türk Aksağı",5,8,0,"Düm:2 Tek:2 Tek:1",[["Velvele","Dü:.5 Me:.5 Düm:1 Hek:2 Tek:1"],["2. Şekil","Düm:2 Tek:3"]]],
  ["Zafer",5,8,0,"Düm:1 Tek:2 Düm:1 Tek:1",[["Velvele","Düm:1 Te:1 Ke:1 Düm:1 Tek:1"]]],
  ["Yürük Semai",6,8,0,"Düm:1 Tek:1 Tek:1 Düm:1 Tek:2",[["Velvele","Düm:1 Tek:1 Kâ:1 Dü:.5 Me:.5 Tek:1 Kâ:1"]]],
  ["Sengin Semai",6,4,0,"Düm:1 Tek:1 Tek:1 Düm:1 Tek:2",[["Velvele","Düm:1 Tek:1 Kâ:1 Dü:.5 Me:.5 Tek:1 Kâ:1"]]],
  ["Darb",6,4,0,"Düm:2 Tek:2 Tek:2",[["Velvele","Düm:2 Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1"]]],
  ["Devr-i Hindî",7,8,0,"Düm:1 Tek:1 Tek:1 Düm:2 Tek:2",[["Velvele","Düm:1 Tek:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1"]]],
  ["Devr-i Turan",7,8,0,"Düm:2 Tek:2 Tek:3",[["Velvele","Dü:1 Me:1 Dü:1 Me:1 Düm:1 Tek:1 Tek:1"]]],
  ["Düyek",8,8,0,"Düm:1 Tek:2 Tek:1 Düm:2 Tek:2",[["Velvele","Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:.5 Me:.5 Düm:1 Hek:1 Te:.5 Ke:.5"]]],
  ["Müsemmen",8,8,0,"Düm:3 Tek:2 Tek:3",[["Velvele","Düm:1 Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:.5 Me:.5 Tek:1 Kâ:1"]]],
  ["Aksak",9,8,0,"Düm:2 Te:1 Ke:1 Düm:2 Tek:2 Tek:1",[["Velvele","Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:.5 Me:.5 Düm:1 Hek:2 Tek:1"]]],
  ["Evfer",9,8,0,"Düm:2 Te:1 Ke:1 Düm:2 Tek:1 Tek:2",[["Velvele","Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:.5 Me:.5 Düm:1 Hek:1 Hek:2"]]],
  ["Aydın",9,8,0,"Düm:2 Tek:2 Düm:2 Tek:3",[["Velvele","Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:.5 Me:.5 Düm:1 Hek:2 Tek:1"]]],
  ["Raks Aksağı",9,8,0,"Düm:2 Tek:3 Düm:2 Tek:2",[["Velvele","Düm:1 Düm:1 Tek:1 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1"]]],
  ["Aksak Semai",10,8,0,"Düm:2 Te:1 Kâ:2 Düm:2 Tek:2 Tek:1",[["Velvele","Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Te:.5 Ke:.5 Dü:.5 Me:.5 Düm:1 Hek:2 Hek:1"]]],
  ["Lenk Fahte",10,4,0,"Düm:2 Tek:3 Düm:1 Tek:2 Te:1 Ke:1",[["Velvele","Düm:1 Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:.5 Me:.5 Tek:1 Kâ:1 Tek:1 Kâ:1"]]],
  ["Ceng-i Harbi",10,8,0,"Düm:1 Tek:1 Düm:1 Tek:1 Düm:1 Tek:1 Tek:1 Düm:1 Tek:1 Tek:1",[]],
  ["Tek Vuruş",11,8,0,"Düm:2 Tek:2 Tek:1 Düm:2 Tek:2 Tek:2",[["Velvele","Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Te:.5 Ke:.5 Düm:2 Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1"]]],
  ["Frenkçin",12,4,0,"Düm:1 Düm:2 Düm:1 Düm:2 Tek:1 Kâ:1 Tek:1 Kâ:1 Tek:1 Kâ:1",[]],
  ["İkiz Aksağı",12,8,0,"Düm:1 Tek:1 Tek:1 Düm:2 Tek:2 Düm:2 Tek:2 Tek:1",[["Velvele","Düm:1 Tek:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Dü:.5 Me:.5 Düm:1 Hek:2 Tek:1"]]],
  ["Nim Çember",12,8,0,"Düm:2 Te:1 Ke:1 Düm:2 Ta:2 Hek:2 Te:1 Ke:1",[["Velvele","Düm:2 Te:1 Ke:1 Düm:1 Tek:1 Dü:.5 Me:.5 Düm:1 Hek:2 Te:1 Ke:1"]]],
  ["Nim Evsat",13,8,0,"Te:1 Ke:1 Te:1 Kâ:2 Düm:4 Düm:4",[]],
  ["Şarkı Devr-i Revani",13,8,0,"Düm:1 Tek:1 Tek:1 Düm:2 Tek:2 Düm:2 Tek:2 Te:1 Ke:1",[["Velvele","Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1"]]],
  ["Devr-i Revan",14,8,0,"Düm:3 Düm:2 Tek:2 Düm:3 Tek:2 Tek:2",[]],
  ["Raksan",15,8,0,"Düm:1 Tek:1 Tek:1 Düm:2 Te:1 Kâ:2 Düm:2 Tek:2 Te:1 Kâ:2",[]],
  ["Bektaşi Raksanı",15,8,0,"Düm:2 Te:1 Kâ:2 Düm:2 Te:1 Kâ:2 Düm:2 Tek:2 Tek:1",[]],
  ["Çifte Düyek",16,8,1,"Düm:2 Tek:4 Tek:2 Düm:1 Düm:1 Tek:4 Tek:1 Kâ:1",[["2. Şekil","Düm:2 Tek:4 Tek:2 Düm:2 Düm:2 Tek:2 Te:1 Ke:1"]]],
  ["Turan Semaisi",17,8,1,"Düm:1 Tek:1 Tek:1 Düm:2 Tek:2 Düm:2 Te:1 Kâ:2 Düm:2 Tek:2 Tek:1",[]],
  ["Nim Hafif",16,4,1,"Düm:1 Tek:1 Tek:2 Düm:1 Tek:1 Tek:2 Düm:1 Tek:1 Düm:1 Düm:1 Ta:1 Hek:1 Te:.5 Ke:.5 Te:.5 Ke:.5",[["Velvele","Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Düm:1 Te:.5 Kâ:.5 Tek:1 Kâ:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1"],["2. Şekil","Düm:1 Tek:1 Tek:2 Düm:1 Tek:1 Tek:2 Düm:1 Tek:1 Düm:1 Düm:1 Tek:2 Tek:1 Kâ:1"]]],
  ["Fer",16,4,1,"Düm:2 Tek:1 Kâ:1 Düm:2 Tek:2 Düm:1 Tek:1 Düm:1 Düm:1 Tek:2 Tek:1 Kâ:1",[["Velvele","Düm:1 Düm:1 Tek:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1"],["2. Şekil","Düm:2 Tek:1 Kâ:1 Düm:2 Tek:2 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Ta:1 Hek:1 Te:.5 Ke:.5 Te:.5 Ke:.5"]]],
  ["Nim Berefşan",16,4,1,"Düm:2 Tek:1 Düm:2 Tek:1 Düm:2 Düm:1 Tek:1 Düm:1 Düm:1 Ta:1 Hek:1 Te:.5 Ke:.5 Te:.5 Ke:.5",[["Velvele","Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1"],["2. Şekil","Düm:2 Tek:1 Düm:2 Tek:1 Düm:2 Düm:1 Tek:1 Düm:1 Düm:1 Tek:2 Tek:1 Kâ:1"]]],
  ["Nim Devir",18,4,1,"Tek:2 Tek:1 Tek:1 Tek:1 Kâ:1 Düm:2 Düm:2 Tek:2 Tek:1 Kâ:1 Düm:2 Düm:2",[["2. Şekil","Tek:2 Tek:1 Tek:1 Tek:1 Kâ:1 Düm:2 Düm:2 Tek:2 Tek:1 Kâ:1 Düm:2 Düm:1 Düm:1"]]],
  ["Darb-ı Türki",18,4,1,"Düm:2 Düm:2 Tek:2 Düm:4 Tek:4 Tek:1 Kâ:1 Tek:1 Kâ:1",[["2. Şekil","Düm:2 Düm:2 Tek:2 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Ta:2 Hek:2 Tek:1 Kâ:1 Tek:1 Kâ:1"],["Velvele","Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Hek:2 Hek:2 Hek:1 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1"]]],
  ["Fahte",20,4,1,"Düm:2 Düm:1 Düm:1 Tek:2 Tek:2 Tek:2 Düm:2 Ta:2 Hek:2 Tek:1 Kâ:1 Tek:1 Kâ:1",[["Velvele","Düm:1 Düm:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Tek:1 Kâ:1"]]],
  ["Durak Evferi",21,4,1,"Te:1 Ke:1 Te:1 Kâ:2 Düm:4 Düm:4 Tek:4 Tek:4",[["2. Şekil","Düm:1 Tek:1 Te:1 Kâ:2 Düm:4 Düm:4 Tek:4 Tek:4"]]],
  ["Hezeç",22,4,1,"Düm:2 Düm:2 Düm:2 Düm:1 Düm:1 Tek:2 Düm:2 Tek:2 Düm:2 Tek:2 Tek:1 Kâ:1 Tek:1 Kâ:1",[["Velvele","Düm:1 Düm:1 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Tek:1 Kâ:1"],["Ezgi Şekli","Düm:2 Düm:1 Düm:1 Tek:2 Düm:1 Düm:1 Tek:2 Düm:2 Tek:2 Düm:2 Tek:2 Te:1 Ke:1 Te:1 Ke:1"],["Heper Şekli","Düm:2 Düm:1 Düm:1 Tek:2 Düm:1 Düm:1 Tek:2 Te:.5 Ke:.5 Te:.5 Ke:.5 Düm:1 Tek:2 Düm:2 Düm:1 Ta:1 Hek:1 Te:.5 Ke:.5 Te:.5 Ke:.5"]]],
  ["Çember",24,4,1,"Düm:2 Tek:1 Kâ:1 Düm:2 Düm:1 Düm:1 Tek:2 Tek:2 Tek:2 Düm:2 Ta:2 Hek:2 Tek:1 Kâ:1 Tek:1 Kâ:1",[["Velvele","Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Düm:1 Düm:1 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:1 Me:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Tek:1 Kâ:1 Tek:1 Kâ:1"]]],
  ["Nim Sakil",24,4,1,"Düm:2 Tek:1 Kâ:1 Düm:2 Tek:1 Kâ:1 Tek:1 Kâ:1 Düm:2 Tek:1 Kâ:1 Tek:1 Kâ:1 Düm:2 Ta:1 Hek:1 Tek:1 Kâ:1 Tek:1 Kâ:1",[["Velvele","Düm:1 Düm:1 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Hek:2 Hek:2 Hek:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1"],["2. Şekil","Düm:2 Tek:1 Kâ:1 Düm:2 Tek:1 Kâ:1 Tek:1 Kâ:1 Düm:2 Tek:1 Kâ:1 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Ta:1 Hek:1 Tek:1 Kâ:1 Tek:1 Kâ:1"]]],
  ["Evsat",26,4,1,"Te:1 Ke:1 Te:1 Kâ:2 Düm:2 Tek:2 Düm:2 Düm:2 Tek:2 Tek:1 Kâ:2 Düm:4 Düm:4",[["Velvele","Düm:1 Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Dü:1 Me:1 Dü:.5 Me:.5 Dü:1 Me:1 Tek:1 Kâ:1 Tek:1 Kâ:1 Tek:1 Kâ:1 Tek:1 Kâ:1"]]],
  ["Beste Devr-i Revan",26,4,1,"Düm:5 Düm:4 Tek:4 Düm:5 Tek:4 Tek:4",[["Velvele","Düm:1 Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:1 Me:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Hek:2 Hek:2 Hek:1 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Tek:1 Kâ:1"]]],
  ["Şarkı Devr-i Revan",26,4,1,"Düm:2 Düm:2 Tek:2 Düm:4 Tek:4 Düm:4 Tek:4 Te:2 Ke:2",[["Velvele","Düm:1 Düm:1 Tek:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:.5 Me:.5 Dü:1 Hek:1 Te:.5 Ke:.5 Dü:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:.5 Me:.5 Dü:1 Hek:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1"]]],
  ["Devr-i Kebir",28,4,1,"Düm:2 Düm:2 Tek:2 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Tek:2 Tek:2 Tek:2 Düm:2 Düm:2 Ta:2 Hek:2 Tek:1 Kâ:1 Tek:1 Kâ:1",[["Velvele","Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Hek:2 Hek:2 Hek:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Te:.5 Ke:.5 Te:.5 Ke:.5 Dü:.5 Me:.5 Dü:.5 Me:.5 Tek:1 Kâ:1 Tek:1 Kâ:1"],["2. Şekil","Düm:2 Düm:2 Tek:2 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Tek:4 Tek:4 Düm:2 Ta:2 Hek:2 Tek:1 Kâ:1 Tek:1 Kâ:1"],["3. Şekil","Düm:2 Düm:2 Tek:2 Düm:4 Tek:4 Tek:4 Düm:2 Ta:2 Hek:2 Tek:1 Kâ:1 Tek:1 Kâ:1"]]],
  ["Remel",28,4,1,"Düm:2 Te:1 Ke:1 Düm:2 Te:1 Ke:1 Te:1 Ke:1 Düm:2 Te:1 Ke:1 Düm:2 Düm:2 Tek:2 Düm:1 Tek:1 Düm:1 Düm:1 Tek:2 Te:1 Ke:1",[["Velvele","Düm:1 Düm:1 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Hek:2 Hek:2 Hek:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Tek:1 Kâ:1"],["3. Şekil","Düm:4 Te:2 Ke:2 Düm:4 Te:2 Ke:2 Te:2 Ke:2 Düm:4 Te:2 Ke:2"],["4. Şekil","Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Tek:4 Düm:4 Düm:2 Tek:2 Düm:2 Düm:2 Ta:2 Hek:2 Te:1 Ke:1 Te:1 Ke:1"]]],
  ["Frenkgifer",28,4,1,"Düm:2 Düm:4 Düm:2 Düm:4 Düm:2 Tek:2 Düm:2 Düm:2 Ta:2 Hek:2 Tek:1 Kâ:1 Tek:1 Kâ:1",[["Velvele","Düm:2 Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Düm:2 Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:1 Me:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Dü:1 Me:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Tek:1 Kâ:1 Tek:1 Kâ:1"],["2. Şekil","Düm:2 Düm:4 Düm:2 Düm:4 Düm:2 Tek:2 Düm:2 Düm:2 Tek:4 Tek:1 Kâ:1 Tek:1 Kâ:1"]]],
  ["Hafif",32,4,1,"Düm:1 Tek:1 Tek:2 Düm:1 Tek:1 Tek:2 Düm:2 Tek:1 Kâ:1 Düm:1 Tek:1 Tek:2 Düm:2 Tek:1 Kâ:1 Düm:1 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Ta:1 Hek:1 Te:.5 Ke:.5 Te:.5 Ke:.5",[["Velvele","Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Tek:1 Kâ:1 Düm:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:1 Me:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Te:.5 Ke:.5 Te:.5 Ke:.5 Hek:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Tek:1 Kâ:1 Tek:1 Kâ:1"]]],
  ["Muhammes",32,4,1,"Düm:2 Tek:1 Kâ:1 Düm:2 Tek:2 Düm:2 Düm:2 Tek:2 Tek:1 Kâ:1 Düm:2 Tek:2 Tek:1 Kâ:1 Düm:2 Ta:2 Hek:2 Tek:1 Kâ:1 Tek:1 Kâ:1",[["Velvele","Düm:1 Düm:1 Tek:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Dü:1 Me:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Hek:2 Hek:2 Hek:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1"],["2. Şekil","Düm:2 Tek:1 Kâ:1 Düm:2 Tek:2 Düm:2 Düm:2 Tek:2 Tek:1 Kâ:1 Düm:2 Tek:2 Tek:1 Kâ:1 Düm:2 Tek:4 Tek:1 Kâ:1 Tek:1 Kâ:1"]]],
  ["Berefşan",32,4,1,"Düm:4 Tek:2 Düm:4 Tek:2 Düm:4 Düm:2 Tek:2 Düm:2 Düm:2 Ta:2 Hek:2 Tek:1 Kâ:1 Tek:1 Kâ:1",[["Velvele","Düm:2 Düm:2 Tek:2 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Dü:1 Me:1 Dü:.5 Me:.5 Dü:.5 Me:.5 Te:.5 Ke:.5 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Hek:2 Hek:1 Te:.5 Ke:.5 Tek:1 Kâ:1 Tek:1 Kâ:1 Tek:1 Kâ:1"],["2. Şekil","Düm:4 Tek:2 Düm:4 Tek:2 Düm:4 Düm:2 Tek:2 Düm:2 Düm:2 Tek:4 Tek:1 Kâ:1 Tek:1 Kâ:1"]]],
  ["Sakil",48,4,1,"Düm:2 Tek:1 Kâ:1 Düm:2 Tek:1 Kâ:1 Tek:1 Kâ:1 Düm:2 Tek:1 Kâ:1 Düm:1 Te:.5 Ke:.5 Tek:2 Tek:2 Düm:2 Düm:2 Tek:2 Düm:2 Tek:2 Tek:2 Düm:2 Tek:1 Kâ:1 Düm:1 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Ta:1 Hek:1 Te:.5 Ke:.5 Te:.5 Ke:.5",[]],
  ["Darb-ı Fetih",88,4,1,"Düm:2 Tek:1 Tek:1 Düm:2 Tek:1 Tek:1 Tek:1 Kâ:1 Düm:2 Tek:1 Tek:1 Düm:2 Tek:2 Düm:2 Tek:2 Düm:2 Tek:1 Kâ:1 Düm:1 Te:.5 Ke:.5 Tek:2 Tek:2 Düm:2 Tek:1 Kâ:1 Tek:1 Kâ:1 Düm:2 Tek:1 Kâ:1 Düm:1 Te:.5 Ke:.5 Tek:2 Düm:2 Düm:2 Düm:2 Tek:1 Kâ:1 Tek:1 Kâ:1 Düm:2 Tek:1 Kâ:1 Düm:1 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Ta:1 Hek:1 Te:.5 Ke:.5 Te:.5 Ke:.5 Düm:1 Tek:1 Tek:2 Düm:1 Tek:1 Tek:2 Düm:1 Tek:1 Düm:1 Düm:1 Ta:1 Hek:1 Te:.5 Ke:.5 Te:.5 Ke:.5",[]],
  ["Havi",64,4,1,"Düm:2 Tek:1 Kâ:1 Düm:.5 Tek:.5 Te:.25 Ke:.25 Düm:.5 Tek:2 Düm:2 Tek:1 Kâ:1 Tek:1 Kâ:1 Düm:2 Tek:1 Kâ:1 Tek:1 Kâ:1 Düm:.5 Tek:.5 Te:.25 Ke:.25 Düm:.5 Tek:2 Düm:2 Düm:2 Tek:1 Kâ:1 Tek:1 Kâ:1 Düm:2 Tek:1 Kâ:1 Düm:1 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Ta:1 Hek:1 Te:.5 Ke:.5 Te:.5 Ke:.5 Düm:1 Tek:1 Tek:2 Düm:1 Tek:1 Tek:2 Düm:1 Tek:1 Düm:1 Düm:1 Ta:1 Hek:1 Te:.5 Ke:.5 Te:.5 Ke:.5",[]],
  ["Eksik Zincir",88,4,1,"Düm:2 Tek:4 Tek:2 Düm:1 Düm:1 Tek:4 Tek:1 Kâ:1 Düm:2 Düm:1 Düm:1 Tek:2 Tek:2 Tek:2 Düm:2 Ta:2 Hek:2 Tek:1 Kâ:1 Tek:1 Kâ:1 Düm:2 Tek:1 Kâ:1 Düm:2 Düm:1 Düm:1 Tek:2 Tek:2 Tek:2 Düm:2 Ta:2 Hek:2 Tek:1 Kâ:1 Tek:1 Kâ:1 Düm:2 Düm:2 Tek:2 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Tek:2 Tek:2 Tek:2 Düm:2 Düm:2 Ta:2 Hek:2 Tek:1 Kâ:1 Tek:1 Kâ:1",[]],
  ["Zincir",120,4,1,"Düm:2 Tek:4 Tek:2 Düm:1 Düm:1 Tek:4 Tek:1 Kâ:1 Düm:2 Düm:1 Düm:1 Tek:2 Tek:2 Tek:2 Düm:2 Ta:2 Hek:2 Tek:1 Kâ:1 Tek:1 Kâ:1 Düm:2 Tek:1 Kâ:1 Düm:2 Düm:1 Düm:1 Tek:2 Tek:2 Tek:2 Düm:2 Ta:2 Hek:2 Tek:1 Kâ:1 Tek:1 Kâ:1 Düm:2 Düm:2 Tek:2 Düm:1 Tek:1 Te:.5 Ke:.5 Düm:1 Tek:2 Tek:2 Tek:2 Düm:2 Düm:2 Ta:2 Hek:2 Tek:1 Kâ:1 Tek:1 Kâ:1 Düm:4 Tek:2 Düm:4 Tek:2 Düm:4 Düm:2 Tek:2 Düm:2 Düm:2 Ta:2 Hek:2 Tek:1 Kâ:1 Tek:1 Kâ:1",[]]
  ];
  var BKX={"Remel":[["1. Şekil","Düm:2 Tek:1 Kâ:1 Düm:2 Tek:1 Kâ:1 Tek:1 Kâ:1 Düm:2 Tek:1 Kâ:1 Düm:.5 Tek:.5 Te:.25 Ke:.25 Düm:.5 Tek:2 Tek:2 Düm:1 Tek:1 Düm:1 Düm:1 Ta:1 Hek:1 Te:.5 Ke:.5 Te:.5 Ke:.5"]],"Fahte":[["2. Şekil","Düm:2 Düm:2 Tek:2 Tek:2 Tek:2 Düm:2 Tek:4 Tek:1 Kâ:1 Tek:1 Kâ:1"],["3. Şekil","Düm:2 Düm:1 Düm:1 Tek:2 Tek:2 Tek:2 Düm:2 Tek:4 Tek:1 Kâ:1 Tek:1 Kâ:1"]],"Devr-i Kebir":[["4. Şekil","Düm:2 Düm:2 Tek:2 Düm:4 Tek:4 Tek:4 Düm:2 Tek:4 Tek:1 Kâ:1 Tek:1 Kâ:1"]]};
  BK.forEach(function(r){(BKX[r[0]]||[]).forEach(function(v){r[5].push(v);});});
  var USVD={};
  function bkAcc(t){var f=1;return t.split(" ").map(function(x){var n=x.split(":")[0].toLocaleLowerCase("tr").replace(/ü+/g,"ü"),a;
    if(n==="düm"){a=f?"+":"'";f=0;}else if(n==="dü"||n==="ta")a="'";else a="-";return x+a;}).join(" ");}
  BK.forEach(function(r){
    var sel,o;
    USVD[r[0]]=r[5].map(function(v){return {n:v[0],s:bkAcc(v[1]),d:1};});
    if(US[r[0]])return;
    US[r[0]]=[r[1],r[2]];
    GR[r[0]]=r[4].split(" ").map(function(t){return (parseFloat(t.split(":")[1])||1)*16/r[2];});
    sel=document.getElementById("usl");o=document.createElement("option");o.textContent=r[0];sel.appendChild(o);
  });
  var USC=[];
  try{USC=JSON.parse(localStorage.getItem("nd-usul-v1"))||[];if(!Array.isArray(USC))USC=[];}catch(e){USC=[];}
  USC.forEach(function(r){
    var sel,o,w;
    if(!r||r.base||typeof r.name!=="string"||!r.name||US[r.name]||!(r.z>=2&&r.z<=32)||(r.m!==4&&r.m!==8)||typeof r.s!=="string")return;
    US[r.name]=[r.z,r.m];
    w=r.s.trim().split(/\s+/).map(function(t){return (parseFloat((t.split(":")[1]||"1").replace(",","."))||1)*16/r.m;});
    GR[r.name]=w;
    sel=document.getElementById("usl");o=document.createElement("option");o.textContent=r.name;sel.appendChild(o);
  });
  var KSN=[7,8,9,10,4,5,6],key=MK[0].key.slice(),kn=4,CL=null,CG="\uD834\uDD1E",SK="nd-state-v2",cloud=null,saveT=null,LAY=null;
  MK.forEach(function(m,i){var o=document.createElement("option");o.value=i;o.textContent=m.name;mkm.appendChild(o);});
  KAR.forEach(function(m,i){var o=document.createElement("option");o.value=i;o.textContent=m[0];kar.appendChild(o);});
  function dur(o){return 16/o.d*(o.p===2?1.75:(o.p?1.5:1))*(o.tr?2/3:1)}
  var VAL=[[24,1,1,"noktalı bütün"],[16,1,0,"bütün"],[12,2,1,"noktalı ikilik"],[8,2,0,"ikilik"],[6,4,1,"noktalı dörtlük"],[4,4,0,"dörtlük"],
           [3,8,1,"noktalı sekizlik"],[2,8,0,"sekizlik"],[1.5,16,1,"noktalı onaltılık"],[1,16,0,"onaltılık"],[0.75,32,1,"noktalı otuzikilik"],[0.5,32,0,"otuzikilik"]];
  function fitVal(rem){var i;for(i=0;i<VAL.length;i++)if(VAL[i][0]<=rem+0.001)return VAL[i];return VAL[VAL.length-1];}
  function vname(u){
    var r=u,out=[],i,g=0;
    while(r>0.24&&g++<8){for(i=0;i<VAL.length;i++)if(VAL[i][0]<=r+0.001){out.push(VAL[i][3]);r-=VAL[i][0];break;}if(i===VAL.length)break;}
    return out.join(" + ")||"çok kısa bir süre";
  }
  function md(n){return ((n%7)+7)%7}
  function na(n){return Math.floor(n/7)*53+BASE[md(n)]}
  function eff(o){return o.k==="n"?0:(o.k?o.k:key[md(o.n)])}
  function ak(o){return na(o.n)+eff(o)}
  function tied(i){var a=notes[i],b=notes[i+1];return !!(a&&b&&a.t===1&&a.r!==1&&b.r!==1&&ak(a)===ak(b));}
  function cleanTies(){var i;for(i=0;i<notes.length;i++)if(notes[i].t!==undefined&&!tied(i))delete notes[i].t;}
  function nm(o){return NM[md(o.n)]+(Math.floor(o.n/7)+4)}
  function ac(k){return k==="n"?"♮":k?(k>0?"♯":"♭")+Math.abs(k):""}
  function accBody(k){
    var V=function(x,a,b,w){return '<line x1="'+x+'" y1="'+a+'" x2="'+x+'" y2="'+b+'" stroke-width="'+(w||1.5)+'"/>';},
        L=function(a,b,c,d,w){return '<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke-width="'+(w||2.4)+'"/>';},
        bars=L(-6,-3,6,-6)+L(-6,6,6,3),
        flat='<path d="M-3 -2C2 -6 9 -4 8 1C7 5 2 7 -3 8" stroke-width="1.7"/>'+V(-3,-15,8,1.6),
        st=L(-7,9,7,-9,1.3);
    if(k==="n")return V(-3.5,-14,6)+V(3.5,-6,14)+L(-3.5,-3,3.5,-5)+L(-3.5,5,3.5,3);
    if(k===1)return V(0,-13,13)+bars;
    if(k===4)return V(-2.6,-13,13)+V(2.6,-13,13)+bars;
    if(k===5)return V(0,-13,13)+bars+st;
    if(k===8)return V(-2.6,-13,13)+V(2.6,-13,13)+bars+st;
    if(k===9)return L(-5,-5,5,5,2.4)+L(-5,5,5,-5,2.4)+'<rect x="-7" y="-7" width="4" height="4" fill="currentColor" stroke="none"/><rect x="3" y="-7" width="4" height="4" fill="currentColor" stroke="none"/><rect x="-7" y="3" width="4" height="4" fill="currentColor" stroke="none"/><rect x="3" y="3" width="4" height="4" fill="currentColor" stroke="none"/>';
    if(k===-1)return '<g transform="scale(-1 1)">'+flat+'</g>';
    if(k===-4)return flat+L(-8,5,4,-7,1.3);
    if(k===-5)return flat;
    if(k===-8)return flat+L(-8,5,4,-7,1.3)+L(-8,10,4,-2,1.3);
    if(k===-9)return '<g transform="translate(-5 0)">'+flat+'</g><g transform="translate(4 0)">'+flat+'</g>';
    return "";
  }
  function accG(k,x,y){return '<g transform="translate('+x+' '+y+')" fill="none" stroke="currentColor" stroke-linecap="round">'+accBody(k)+'</g>';}
  function accSvg(k){return '<svg viewBox="-12 -18 24 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round">'+accBody(k)+'</svg>';}
  function yy(n,oy){return Y0-(n-2)*7+oy}
  function ln(x1,y1,x2,y2,w){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke-width="'+(w||1.2)+'"/>'}
  function syncKar(){for(var i=0;i<KAR.length;i++)if(KAR[i][1]===md(kn))kar.value=i;}
  function kname(){for(var i=0;i<KAR.length;i++)if(KAR[i][1]===md(kn))return KAR[i][0];return "";}
  function valid(a){return Array.isArray(a)&&a.length<=NOTE_MAX&&a.every(function(o){
    if(!o||[1,2,4,8,16,32].indexOf(o.d)<0)return false;
    if(o.p!==undefined&&o.p!==0&&o.p!==1&&o.p!==2)return false;
    if(o.tr!==undefined&&o.tr!==0&&o.tr!==1)return false;
    if(o.s!==undefined&&o.s!==0&&o.s!==1)return false;
    if(o.t!==undefined&&o.t!==0&&o.t!==1)return false;
    if(o.w!==undefined&&(typeof o.w!=="string"||o.w.length>24))return false;
    if(o.wh!==undefined&&o.wh!==0&&o.wh!==1)return false;
    for(fi=2;fi<=5;fi++)if(o["w"+fi]!==undefined&&(typeof o["w"+fi]!=="string"||o["w"+fi].length>24))return false;
    var fk=["sg","se","fn","dc","ds","fe"],fi;
    for(fi=0;fi<fk.length;fi++)if(o[fk[fi]]!==undefined&&o[fk[fi]]!==0&&o[fk[fi]]!==1)return false;
    if(o.bl!==undefined&&o.bl!==0&&o.bl!==1&&o.bl!==2)return false;
    if(o.bm!==undefined&&!(typeof o.bm==="string"&&/^(s|([1-9]|1[0-9])\/(4|8))$/.test(o.bm)))return false;
    if(o.hp!==undefined&&((o.hp!=="c"&&o.hp!=="d")||!(Number.isInteger(o.hn)&&o.hn>=1&&o.hn<=96)))return false;
    if(o.hq!==undefined&&o.hq!=="d")return false;
    if(o.bs!==undefined&&o.bs!==1)return false;
    if((o.sdy!==undefined&&!(Number.isInteger(o.sdy)&&Math.abs(o.sdy)<=80))||(o.tyo!==undefined&&!(Number.isInteger(o.tyo)&&Math.abs(o.tyo)<=80)))return false;
    if((o.tdx!==undefined&&!(Number.isInteger(o.tdx)&&Math.abs(o.tdx)<=300))||(o.tdy!==undefined&&!(Number.isInteger(o.tdy)&&Math.abs(o.tdy)<=120)))return false;
    if(["dyx","dyv","nfx","nfv","scx","scv","fex","fev"].some(function(k){return o[k]!==undefined&&!(Number.isInteger(o[k])&&Math.abs(o[k])<=300);})||(o.dq!==undefined&&o.dq!=="d"))return false;
    if(o.hy!==undefined&&!(Number.isInteger(o.hy)&&Math.abs(o.hy)<=80))return false;
    if(o.tx!==undefined&&(typeof o.tx!=="string"||o.tx.length>80||(o.txp!==undefined&&o.txp!=="u"&&o.txp!=="d")))return false;
    if(o.be!==undefined&&o.be!==0&&o.be!==1)return false;
    if(o.nb!==undefined&&o.nb!==0&&o.nb!==1)return false;
    /* ==[ÖZELLİK: ölçü genişliği · Claude]== */ if(o.wf!==undefined&&!(typeof o.wf==='number'&&o.wf>=0.3&&o.wf<=3))return false; /* ==[/ÖZELLİK: ölçü genişliği]== */
    if((o.lb!==undefined&&o.lb!==0&&o.lb!==1)||(o.lj!==undefined&&o.lj!==0&&o.lj!==1))return false;
    if(o.rs!==undefined&&o.rs!==0&&o.rs!==1)return false;
    if(o.re!==undefined&&o.re!==0&&o.re!==1)return false;
    if(o.v!==undefined&&o.v!==0&&o.v!==1&&o.v!==2)return false;
    if(o.r===1)return true;
    if(!Number.isInteger(o.n)||o.n<NMIN||o.n>NMAX)return false;
    if(o.k===undefined)o.k=0;
    return o.k==="n"||(Number.isInteger(o.k)&&Math.abs(o.k)<=9);});}
  function calib(){
    try{
      if(!(document.fonts&&document.fonts.check('40px "Noto Music"',CG)))return;
      var c=document.createElement("canvas").getContext("2d");c.font='100px "Noto Music"';
      var m=c.measureText(CG),a=m.actualBoundingBoxAscent,d=m.actualBoundingBoxDescent;
      if(a+d>20)CL={a:a,d:d,l:m.actualBoundingBoxLeft};
    }catch(e){}
  }
/* ==[ÖZELLİK: nota şekli seçimi · Claude]== */
  /* ==[ÖZELLİK: boyutlar ve yazı tipi · Claude]== */
  var SZ={n:100,s:100,t:100,f:0,g:0,a:0},SFONTS=[["Nota stiline göre",""],["Times (klasik)","'Times New Roman',Times,serif"],["Georgia","Georgia,serif"],["Palatino","'Palatino Linotype',Palatino,'Book Antiqua',serif"],["Arial (sade)","Arial,Helvetica,sans-serif"],["Verdana (geniş)","Verdana,Geneva,sans-serif"],["Trebuchet","'Trebuchet MS',Tahoma,sans-serif"],["Daktilo (Courier)","'Courier New',Courier,monospace"]];
  try{var _sz=JSON.parse(localStorage.getItem("nd-boy")||"null");if(_sz){SZ.n=Math.max(70,Math.min(140,+_sz.n||100));SZ.s=Math.max(70,Math.min(150,+_sz.s||100));SZ.t=Math.max(70,Math.min(150,+_sz.t||100));SZ.f=Math.max(0,Math.min(SFONTS.length-1,+_sz.f||0));SZ.g=Math.max(0,Math.min(3,+_sz.g||0));SZ.a=Math.max(0,Math.min(2,+_sz.a||0));}}catch(e){}
  /* ==[/ÖZELLİK: boyutlar ve yazı tipi]== */
  var NS=[
    {n:"Standart",h:0,f:'var(--serif)',it:0},
    {n:"Basım (düzgün)",h:1,f:'Georgia,"Times New Roman",serif',it:1},
    {n:"El yazısı (kalem)",h:2,f:'var(--serif)',it:0},
    {n:"Yuvarlak (modern)",h:3,f:'var(--sans)',it:0},
    {n:"Kalın (okunaklı)",h:4,f:'var(--serif)',it:0},
    {n:"Zarif (basım kalitesi)",h:5,f:'Georgia,"Times New Roman",serif',it:1,e:1}
  ];
