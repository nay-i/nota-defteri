  var EXK="nd-ex-v1";
  function cleanEx(a){
    return a.filter(function(q){return q&&typeof q.title==="string"&&typeof q.mk==="string"&&valid(q.notes);}).slice(0,60)
      .map(function(q){q.id=String(q.id||("e"+Math.random()));q.rep=Math.max(1,Math.min(20,+q.rep||1));q.tp=String(+q.tp||80);return q;});
  }
  function loadEx(){
    try{var o=JSON.parse(localStorage.getItem(EXK));if(o&&typeof o.s==="string"){var a=JSON.parse(o.s);if(Array.isArray(a)){ex=cleanEx(a);exT=o.t||0;}}}catch(e){}
  }
  function saveEx(){
    var sj=JSON.stringify(ex);exT=Date.now();
    try{localStorage.setItem(EXK,JSON.stringify({s:sj,t:exT}));}catch(e){}
    if(exRef){clearTimeout(exSaveT);var t=exT;exSaveT=setTimeout(function(){try{exRef.set({s:sj,t:t}).catch(function(){});}catch(e){}},1500);}
  }
  function syncEx(db,id){
    try{
      var r=db.doc("data/users/"+id+"/ex");
      r.get().then(function(sn){
        var d=sn.exists?sn.data():null;
        if(d&&typeof d.s==="string"&&d.t>exT){
          try{var a=JSON.parse(d.s);if(Array.isArray(a)){ex=cleanEx(a);exT=d.t;
            try{localStorage.setItem(EXK,JSON.stringify({s:JSON.stringify(ex),t:exT}));}catch(e){}renderEx();}}catch(e){}
        }
        exRef=r;
        if((!d||!(d.t>=exT))&&ex.length)saveEx();
      }).catch(function(){});
    }catch(e){}
  }
  function exPlay(it){
    plStop();
    var c=usAx(),q=60/Math.max(30,+it.tp||80),t=c.currentTime+.2,i,r,o,d,sk=key,sn=notes,reps=Math.max(1,it.rep|0);
    key=(it.key&&it.key.length===7)?it.key.slice():sk;notes=it.notes;
    try{for(r=0;r<reps;r++)for(i=0;i<it.notes.length;i++){o=it.notes[i];d=dur(o)/4*q;if(o.r!==1)plNote(plFreq(o),t,d*.96);t+=d;}}
    finally{key=sk;notes=sn;}
    exPlaying=it.id;renderEx();
    plTm.push(setTimeout(function(){exPlaying=null;renderEx();},Math.max(0,(t-c.currentTime)*1000)+300));
  }
  var exArm=null;
  function renderEx(){
    var box=document.getElementById("exList");
    if(!box)return;
    box.innerHTML="";
    if(!ex.length){
      var em=el("div","empty");em.appendChild(el("h2","","Henüz egzersiz yok"));
      em.appendChild(el("p","","Yazım sayfasında Seç ile bir ölçü ya da nota kalıbı seçip “+ Egzersiz”e basın."));
      box.appendChild(em);return;
    }
    ex.forEach(function(it){
      var card=el("div","item"),tx=el("div"),bt=el("div","btns"),ti=el("input","extitle"),cnt=it.notes.filter(function(o){return o.r!==1}).length;
      tx.style.cssText="flex:1 1 200px;min-width:0";
      ti.type="text";ti.value=it.title;ti.maxLength=60;ti.setAttribute("aria-label","Egzersiz adı");
      ti.addEventListener("change",function(){it.title=ti.value.trim()||it.title;saveEx();});
      tx.appendChild(ti);
      tx.appendChild(el("p","",[it.mk,it.us,cnt+" nota"].join(" · ")));
      var ctl=el("div","exctl"),l1=el("label","","Tekrar "),s1=el("select"),l2=el("label","","Tempo "),i2=el("input");
      [1,2,3,4,5,8,10].forEach(function(n){var o=el("option","",String(n));o.value=String(n);s1.appendChild(o);});
      s1.value=String(it.rep);s1.addEventListener("change",function(){it.rep=+s1.value;saveEx();});
      i2.type="number";i2.min="30";i2.max="240";i2.value=it.tp;i2.addEventListener("change",function(){it.tp=String(Math.max(30,Math.min(240,+i2.value||80)));saveEx();});
      l1.appendChild(s1);l2.appendChild(i2);ctl.appendChild(l1);ctl.appendChild(l2);tx.appendChild(ctl);
      var pb=el("button","btn primary",exPlaying===it.id?"Durdur":"Dinle");pb.type="button";
      pb.addEventListener("click",function(){if(exPlaying===it.id){plStop();exPlaying=null;renderEx();}else exPlay(it);});
      var ob=el("button","btn","Yazıma aç");ob.type="button";ob.addEventListener("click",function(){openPiece({title:it.title,mk:it.mk,us:it.us,tp:it.tp,key:it.key,kn:it.kn,pu:it.pu,notes:it.notes});});
      var db2=el("button","btn","Sil");db2.type="button";
      db2.addEventListener("click",function(){
        if(exArm!==it){exArm=it;db2.textContent="Emin misiniz?";return;}
        exArm=null;ex=ex.filter(function(x){return x!==it;});saveEx();renderEx();
      });
      bt.appendChild(pb);bt.appendChild(ob);bt.appendChild(db2);
      card.appendChild(tx);card.appendChild(bt);box.appendChild(card);
    });
  }
  function updRem(){
    var e=document.getElementById("kbRem");if(!e||!LAY)return;
    var Mu=US[usl.value]||[4,4],Mm=LAY.pos[cpos()].M,r=Mm-LAY.pos[cpos()].st;
    if(selMode){e.textContent=selA>=0?(selB-selA+1)+" öğe seçili":"Nota ya da ölçüye dokunun";return;}
    if(pendBm){e.textContent=pendBm==="s"?"Serbest bölüm başlayacak: ilk notayı yazın":"Usule dönülecek: sıradaki notayı yazın";buildKeys();return;}
    e.textContent=Mm===Infinity?"Serbest ölçü (bitirmek için “Ölçüyü bitir”)":(r>0.01&&r<Mm-0.01)?"Kalan: "+vname(r):"Yeni ölçü başlıyor";buildKeys();
  }
  var kw=3,kSig="",kbTr=false,KW_W=58;
  /* ==[ÖZELLİK: tuşlarda Türk perde adları · Claude]== */ try{kbTr=localStorage.getItem("nd-trkeys")==="1";}catch(e){} /* ==[/ÖZELLİK: tuşlarda Türk perde adları]== */
  var NN7=["Do","Re","Mi","Fa","Sol","La","Si"];
  function nName(n){return NN7[((n%7)+7)%7]+(4+Math.floor(n/7));}
  var kwScroll=true;
  function kwHome(){kw=Math.max(NMIN,Math.min(NMAX-7,md(kn)-1));kSig="";kwScroll=true;}
  function buildKeys(){
    var sig=key.join(",")+"|"+(kbTr?1:0)+"|"+kw,host=document.getElementById("keys"),i,n,j,o,b,g,tn,sl;
    if(sig===kSig||!host)return;
    sl=host.scrollLeft;kSig=sig;host.innerHTML="";
    for(n=NMIN;n<=NMAX;n++){
      j=((n%7)+7)%7;o=4+Math.floor(n/7);
      b=document.createElement("button");b.type="button";
      tn=(kbTr&&typeof LNAT!=="undefined")?trNameP(lsP(n,key[j])):null;
      b.textContent=tn||(NN7[j]+((n===NMIN||j===0)?String(o):""));if(tn)b.classList.add("tr");
      if(j===0)b.classList.add("oct");
      b.setAttribute("aria-label",NN7[j]+" "+o+". oktav");
      if(key[j]){g=document.createElement("span");g.className="kg";g.textContent=ac(key[j]);b.appendChild(g);}
      (function(nn){b.addEventListener("click",function(){
        var no=addAt(nn,false);
        if(no&&!no.r&&document.getElementById("kbSndC").checked){try{var c=usAx();plNote(plFreq(no),c.currentTime,.32);}catch(e){}}
      });})(n);
      host.appendChild(b);
    }
    host.scrollLeft=kwScroll?Math.max(0,(kw-NMIN)*(KW_W+3)-4):sl;kwScroll=false;
    try{host.dispatchEvent(new Event("scroll"));}catch(e){}
    document.getElementById("kbWin").textContent=nName(kw)+"–"+nName(kw+7);
  }
  document.getElementById("kbOL").addEventListener("click",function(){kw=Math.max(NMIN,kw-3);kSig="";buildKeys();});
  document.getElementById("kbOR").addEventListener("click",function(){kw=Math.min(NMAX-7,kw+3);kSig="";buildKeys();});
  kwHome();
  mkm.addEventListener("change",function(){
    var m=MK[+mkm.value],d=((m.karar-md(kn)+3)%7+7)%7-3,moved=false,warn=false;
    pushHist(true,lastMk);
    var ns=notes.filter(function(o){return o.r!==1});
    if(d!==0&&ns.length){
      var mn=Math.min.apply(null,ns.map(function(o){return o.n+d})),mx=Math.max.apply(null,ns.map(function(o){return o.n+d})),sh=0;
      if(mn<NMIN&&mx+7<=NMAX)sh=7;else if(mx>NMAX&&mn-7>=NMIN)sh=-7;else if(mn<NMIN||mx>NMAX)warn=true;
      if(!warn){
        notes.forEach(function(o){if(o.r!==1)o.n+=d+sh;});moved=true;
      }
    }
    key=m.key.slice();kn=m.karar;lastMk=mkm.value;kwHome();syncKar();commit();
    if(moved)inf.textContent+=" · Notalar yeni makamın karar perdesine taşındı.";
    if(warn)inf.textContent+=" · Uyarı: notalar porte sınırına sığmadığı için yerinde bırakıldı.";
  });
  usl.addEventListener("change",commit);
  tmp.addEventListener("change",save);
  function histNow(){return {n:JSON.stringify(notes),pu:pu,k:key.slice(),kn:kn,mk:mkm.value};}
  function histApply(h){
    notes=JSON.parse(h.n);pu=h.pu||0;
    if(h.k){key=h.k;kn=h.kn;if(h.mk!==undefined){mkm.value=h.mk;lastMk=mkm.value;}syncKar();}
    commit();
  }
  function redoUi(){var b=document.getElementById("redo");if(b){b.disabled=!redoSt.length;b.style.opacity=redoSt.length?"":".45";}}
  document.getElementById("undo").addEventListener("click",function(){
    var h=hist.pop();insAt=-1;
    if(!h){notes.pop();commit();return;}
    redoSt.push(histNow());if(redoSt.length>100)redoSt.shift();
    histApply(h);redoUi();
  });
  document.getElementById("redo").addEventListener("click",function(){
    var h=redoSt.pop();if(!h){inf.textContent="İleri alınacak işlem yok.";return;}
    hist.push(histNow());if(hist.length>100)hist.shift();insAt=-1;
    histApply(h);redoUi();inf.textContent="İleri alındı. · "+inf.textContent;
  });
  redoUi();
  document.getElementById("syr").addEventListener("click",function(){pushHist();notes.forEach(function(o){delete o.s;});commit();});
  function E(n,d,p,s){var o={n:n,k:0,d:d};if(p)o.p=1;if(s)o.s=1;return o;}
  function eserNotes(){
    var a=[E(4,8,1),E(4,16),E(4,8),E(4,16),E(5,16)],
        b=[E(6,8),E(6,16),E(5,16),E(4,16),E(3,16),E(2,16),E(1,16)],
        c=[E(6,8),E(6,16),E(5,16),E(4,4)],
        a2=[E(4,16,0,1),E(4,8,1,1),E(4,8),E(4,16),E(5,16)],
        t1=[E(8,8),E(8,8),E(8,8),E(7,16),E(6,16)],
        t2=[E(7,8),E(7,16),E(6,16),E(5,4)],
        t3=[E(4,8),E(4,8),E(4,8),E(4,16),E(5,16)];
    return JSON.parse(JSON.stringify([].concat(a,b,a,c,a2,b,a2,c,t1,t2,t3,c)));
  }
  var LIBK="nd-lib-v1",LIB_MAX=100,own=[],libT=0,libRef=null,saveLT=null,armed=null;
  function builtin(){return [{id:"b-ilim",title:"İlim İlim Bilmektir",by:"Tahir Karagöz · Yunus Emre",form:"İlahi",mk:"Rast",us:"Nim Sofyan",notes:eserNotes()}];}
  function allLib(){return builtin().concat(own);}
  function cleanLib(a){
    return a.filter(function(q){return q&&typeof q.title==="string"&&typeof q.mk==="string"&&valid(q.notes);}).slice(0,LIB_MAX)
      .map(function(q){q.own=true;q.id=String(q.id||("u"+Math.random()));return q;});
  }
  function loadLib(){
    try{var o=JSON.parse(localStorage.getItem(LIBK));
      if(o&&typeof o.s==="string"){var a=JSON.parse(o.s);if(Array.isArray(a)){own=cleanLib(a);libT=o.t||0;}}
    }catch(e){}
  }
  function saveLib(){
    var sj=JSON.stringify(own);libT=Date.now();
    try{localStorage.setItem(LIBK,JSON.stringify({s:sj,t:libT}));}catch(e){}
    if(libRef){clearTimeout(saveLT);var t=libT;saveLT=setTimeout(function(){try{libRef.set({s:sj,t:t}).catch(function(){});}catch(e){}},1500);}
  }
  function syncLib(db,id){
    syncEx(db,id);
    try{
      var lr=db.doc("data/users/"+id+"/lib");
      lr.get().then(function(sn){
        var d=sn.exists?sn.data():null;
        if(d&&typeof d.s==="string"&&d.t>libT){
          try{var a=JSON.parse(d.s);if(Array.isArray(a)){own=cleanLib(a);libT=d.t;
            try{localStorage.setItem(LIBK,JSON.stringify({s:JSON.stringify(own),t:libT}));}catch(e){}renderLib();}}catch(e){}
        }
        libRef=lr;
        if((!d||!(d.t>=libT))&&own.length)saveLib();
      }).catch(function(){});
    }catch(e){}
  }
  function openPiece(q){
    var ri=0,i;for(i=0;i<MK.length;i++)if(MK[i].name===q.mk)ri=i;
    pushHist(true);
    mkm.value=ri;lastMk=mkm.value;
    key=(Array.isArray(q.key)&&q.key.length===7?q.key:MK[ri].key).slice();
    kn=Number.isInteger(q.kn)?q.kn:MK[ri].karar;
    usl.value=US[q.us]?q.us:"Sofyan";if(q.tp)tmp.value=q.tp;
    ttl.value=q.title;notes=JSON.parse(JSON.stringify(q.notes));pu=+q.pu>0?+q.pu:0;curSrc=q.src||"";curBy=q.by||"";curForm=q.form||"";curSub=q.sub||"";curGt=q.gt||"";curSec=q.sec||"";curPub=q.pub||"";curUa=q.ua||"";curNa=q.na||"";usPre=q.up===1;setPdf(q.pdf||null);
    syncKar();commit();location.hash="yazim";
  }
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;}
  var libMsg=document.getElementById("libMsg");
  function libSum(){
    var c=notes.filter(function(o){return o.r!==1}).length;
    document.getElementById("libSum").textContent=c?"Şu an Yazım sayfasında: "+MK[+mkm.value].name+" · "+usl.value+" · "+c+" nota":"Yazım sayfasında henüz nota yok.";
  }
  window.addEventListener("hashchange",function(){if(location.hash==="#kutuphane"){libMsg.textContent="";libSum();}});
  /* ==[ÖZELLİK: makam ekle (form) · Claude]== */
  function mkAddForm(){
    var box=document.getElementById("mkAdd");if(!box)return;
    var LN=["Do","Re","Mi","Fa","Sol","La","Si"],VAL=[[0,"yok"],[1,"koma diyez (+1)"],[4,"bakiye diyez (+4)"],[5,"küçük mücenneb diyez (+5)"],[8,"büyük mücenneb diyez (+8)"],[-1,"koma bemol (−1)"],[-4,"bakiye bemol (−4)"],[-5,"küçük mücenneb bemol (−5)"],[-8,"büyük mücenneb bemol (−8)"]];
    var d=el("details","panel"),nm=document.createElement("input"),ka=document.createElement("select"),g=el("div","tools"),btn=el("button","btn primary","Makamı ekle"),ms=el("div","note","");
    function lab(t,x){var l=el("label","field");l.appendChild(el("span","",t));l.appendChild(x);return l;}
    d.appendChild(el("summary","","Yeni makam ekle"));
    d.appendChild(el("p","note","Eklenen makam “Doğrulanmadı” olarak işaretlenir. Durak ve donanımı kendi kaynağınızdan girin. Aynı adı tekrar girerseniz makam güncellenir. Eklenen makamlar silinemez."));
    nm.type="text";nm.maxLength=30;nm.setAttribute("autocomplete","off");
    KAR.forEach(function(x){var o=el("option","",x[0]);o.value=x[1];ka.appendChild(o);});
    g.appendChild(lab("Makam adı",nm));g.appendChild(lab("Durak",ka));
    var ks=LN.map(function(n){var s=document.createElement("select");VAL.forEach(function(v){var o=el("option","",v[1]);o.value=v[0];s.appendChild(o);});g.appendChild(lab("Donanım: "+n,s));return s;});
    d.appendChild(g);btn.type="button";
    btn.addEventListener("click",function(){
      var name=nm.value.trim().slice(0,30),a=[],k=-1,i;
      if(!name||name.toLowerCase()==="donanımsız"){ms.textContent="Makam adı yazın.";return;}
      for(i=0;i<MK.length;i++)if(MK[i].name===name&&!MK[i].user){ms.textContent="Bu adla hazır bir makam var.";return;}
      try{a=JSON.parse(localStorage.getItem(MK_USER_K))||[];}catch(e){a=[];}
      if(!Array.isArray(a))a=[];
      a.forEach(function(m,j){if(m&&m.name===name)k=j;});
      if(k<0&&a.length>=60){ms.textContent="En fazla 60 makam eklenebilir.";return;}
      var rec={name:name,key:ks.map(function(s){return +s.value;}),karar:+ka.value};
      if(k>=0)a[k]=rec;else a.push(rec);
      try{localStorage.setItem(MK_USER_K,JSON.stringify(a));}catch(e){ms.textContent="Kaydedilemedi.";return;}
      ms.textContent="Eklendi: "+name+". Sayfa yenileniyor…";setTimeout(function(){location.reload();},700);
    });
    d.appendChild(btn);d.appendChild(ms);box.appendChild(d);
  }
  mkAddForm();
  /* ==[/ÖZELLİK: makam ekle (form)]== */
  /* ==[ÖZELLİK: serbest donanım · Claude]== */
  /* Donanımı (7 perdenin arızalarını) makamdan bağımsız, elle belirler. Eser ile birlikte kaydedilir. */
  (function(){
    var box=document.getElementById("kdEd");if(!box)return;
    var LN=["Do","Re","Mi","Fa","Sol","La","Si"],VAL=[[0,"yok"],[1,"koma diyez (+1)"],[4,"bakiye diyez (+4)"],[5,"küçük mücenneb diyez (+5)"],[8,"büyük mücenneb diyez (+8)"],[-1,"koma bemol (−1)"],[-4,"bakiye bemol (−4)"],[-5,"küçük mücenneb bemol (−5)"],[-8,"büyük mücenneb bemol (−8)"]],
      d=el("details","kdd"),st=el("p","note",""),g=el("div","tools"),bk=el("button","btn","Makamın donanımına dön"),sel=[];
    d.appendChild(el("summary","","Donanımı elle düzenle"));
    d.appendChild(el("p","note","Her perde için arızayı seçin; donanım hemen yazılı notalara uygulanır. Makamı değiştirirseniz donanım o makamınkine döner."));
    LN.forEach(function(n,i){
      var l=el("label","field"),s=document.createElement("select");
      l.appendChild(el("span","",n));
      VAL.forEach(function(v){var o=el("option","",v[1]);o.value=v[0];s.appendChild(o);});
      s.addEventListener("change",function(){
        var a=sel.map(function(x){return +x.value;});
        pushHist(true,lastMk);key=a;kSig="";commit();kdSync();
      });
      sel.push(s);g.appendChild(l);l.appendChild(s);
    });
    bk.type="button";
    bk.addEventListener("click",function(){pushHist(true,lastMk);key=MK[+mkm.value].key.slice();kSig="";commit();kdSync();});
    d.appendChild(g);d.appendChild(bk);d.appendChild(st);box.appendChild(d);
    function kdSync(){
      var m=MK[+mkm.value]||MK[0],same=true,i;
      for(i=0;i<7;i++){sel[i].value=String(key[i]);if(key[i]!==m.key[i])same=false;}
      st.textContent=same?("Donanım “"+m.name+"” makamınınki.") : "Özel donanım: makamdan farklı.";
      bk.hidden=same;
    }
    d.addEventListener("toggle",function(){if(d.open)kdSync();});
    mkm.addEventListener("change",kdSync);
    window.addEventListener("hashchange",kdSync);
    kdSync();
  })();
  /* ==[/ÖZELLİK: serbest donanım]== */
  function renderMk(){
    var box=document.getElementById("mkList"),LN=["Do","Re","Mi","Fa","Sol","La","Si"],ST=["Doğrulanmadı","Çeşni yapısıyla uyumlu","Doğrulandı (TDV İslâm Ansiklopedisi)"];
    if(!box)return;
    box.innerHTML="";
    MK.forEach(function(m,i){
      if(i===0)return;
      var it=el("div","item"),tx=el("div"),bt=el("div","btns"),p=el("p"),k,kn2="",d=el("span");
      KAR.forEach(function(x){if(x[1]===m.karar)kn2=x[0];});
      tx.appendChild(el("h3","",m.name));
      p.appendChild(document.createTextNode("Durak: "+kn2+" · Donanım: "));
      var any=false;
      for(k=0;k<7;k++){
        if(!m.key[k])continue;
        any=true;
        var c=el("span","");c.style.cssText="display:inline-flex;align-items:center;gap:1px;margin-right:8px";
        c.appendChild(document.createTextNode(LN[k]));
        var g=el("span","");g.style.cssText="display:inline-block;height:20px;width:16px;vertical-align:middle";
        g.innerHTML=accSvg(m.key[k]).replace('<svg ','<svg style="height:20px;width:16px" ');
        c.appendChild(g);p.appendChild(c);
      }
      if(!any)p.appendChild(document.createTextNode("yok"));
      tx.appendChild(p);
      tx.appendChild(el("p","",ST[m.st]));
      var b=el("button","btn primary","Yazımda kullan");b.type="button";
      b.addEventListener("click",function(){mkm.value=i;mkm.dispatchEvent(new Event("change"));location.hash="yazim";});
      bt.appendChild(b);
      var ob=el("button","btn odevB","Ödev olarak ver");ob.type="button";ob.hidden=!window.__ndHocaOk;
      ob.addEventListener("click",function(){if(window.__ndOdevVer)window.__ndOdevVer(null,"Makam: "+m.name,"makam",m.name);});
      bt.appendChild(ob);it.appendChild(tx);it.appendChild(bt);box.appendChild(it);
    });
  }
  function renderLib(){
    libSum();fillWork();
    var box=document.getElementById("libList"),sel=document.getElementById("libMk"),f=sel.value;
    var L=allLib().filter(function(q){return !f||q.mk===f;}),LN0=L.length;
    /* ==[ÖZELLİK: kütüphane arama · Claude]== */L=typeof libFilter==="function"?libFilter(L):L;/* ==[/ÖZELLİK: kütüphane arama]== */
    box.innerHTML="";
    if(!L.length){
      var em=el("div","empty");em.appendChild(el("h2","",LN0?"Aramanıza uyan eser yok":"Bu makamda henüz eser yok"));
      em.appendChild(el("p","",LN0?"Arama sözcüğünü ya da süzgeçleri değiştirin.":"Yazım sayfasında bir eser yazıp “Kütüphaneye kaydet”e basarak ekleyebilirsiniz."));
      box.appendChild(em);return;
    }
    L.forEach(function(q){
      var it=el("div","item"),tx=el("div"),bt=el("div","btns");
      tx.appendChild(el("h3","",q.title));
      var cnt=q.notes.filter(function(o){return o.r!==1}).length;
      tx.appendChild(el("p","",[q.mk,q.us,q.form,q.by,cnt+" nota",q.src?"Kaynak: "+q.src:""].filter(Boolean).join(" · ")));
      if(q.ney)tx.appendChild(neyPlayer(q.ney));
      var b=el("button","btn primary","Yazıma aç");b.type="button";b.addEventListener("click",function(){openPiece(q);});bt.appendChild(b);
      if(q.pdf){var pa=el("a","btn","PDF nota");pa.href="/_blob/"+q.pdf.id;pa.target="_blank";pa.rel="noopener";bt.appendChild(pa);}
      var ex=el("button","btn","Dosya olarak indir");ex.type="button";ex.addEventListener("click",function(){exportWorks([q],q.title);});bt.appendChild(ex);
      if(q.own){
        var dl=el("button","btn","Sil");dl.type="button";
        dl.addEventListener("click",function(){
          if(armed!==q){armed=q;dl.textContent="Emin misiniz?";return;}
          armed=null;own=own.filter(function(x){return x!==q;});saveLib();renderLib();
        });
        bt.appendChild(dl);
      }
      /* ==[ÖZELLİK: kütüphane düzenle · Claude]== */if(typeof libItemExtra==="function")libItemExtra(q,it,tx,bt);/* ==[/ÖZELLİK: kütüphane düzenle]== */
      it.appendChild(tx);it.appendChild(bt);box.appendChild(it);
    });
  }
