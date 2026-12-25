  function lsMkGen(l){
    var src=MK.filter(function(m){return m.st>=1&&m.name!=="Donanımsız";}),out=[],pool=qzShuf(src.slice()).slice(0,7);
    pool.forEach(function(m){
      var o,a,ans,t;
      if(l.mk==="durak"){
        var kr=KAR.filter(function(k){return k[1]===m.karar;})[0];if(!kr)return;
        o=qzShuf(KAR.map(function(k){return k[0];})).slice(0,3);if(o.indexOf(kr[0])<0)o[0]=kr[0];o=qzShuf(o.concat([]));
        out.push({t:m.name+" makamının durağı hangisidir?",o:o,a:o.indexOf(kr[0])});
      }else{
        ans=m.key.filter(function(x){return x!==0;}).length;
        o=[0,1,2,3,4].filter(function(x){return x!==ans;});o=qzShuf(o).slice(0,3).concat([ans]);o=qzShuf(o);
        out.push({t:m.name+" makamının donanımında kaç işaret vardır?",o:o.map(String),a:o.indexOf(ans)});
      }
    });
    return out;
  }
  function lsGen(l){
    var names=l.gen?l.gen.names:l.names,pool=names.map(lsUl).filter(Boolean),qs=[],n=l.gen?l.gen.n:pool.length*2,i,u,zs,opts,o;
    var order=qzShuf(pool.slice());
    for(i=0;qs.length<n&&i<order.length*2;i++){
      u=order[i%order.length];
      if(i<order.length){
        o=qzShuf(pool.filter(function(x){return x!==u;})).slice(0,3);
        if(o.length<3)o=o.concat(qzShuf(UL.filter(function(x){return x!==u&&o.indexOf(x)<0;})).slice(0,3-o.length));
        opts=qzShuf(o.concat([u]));
        qs.push({t:"Dinlediğiniz usul hangisi?",o:opts.map(function(x){return x.name;}),a:opts.indexOf(u),pu:u.name});
      }else{
        zs=[u.z-1,u.z,u.z+1,u.z+2].filter(function(z){return z>0;});
        zs=zs.slice(0,4);while(zs.length<4)zs.push(zs[zs.length-1]+1);
        zs=qzShuf(zs);
        qs.push({t:u.name+" kaç zamanlıdır?",o:zs.map(String),a:zs.indexOf(u.z)});
      }
    }
    return qs;
  }
  function lsShow(l){
    lsKudBack();lsTm.forEach(clearTimeout);
    lsC={l:l,qs:null,i:0,ok:0};
    $u("lsTitle").textContent=l.t;
    var tx=$u("lsText"),dm=$u("lsDemos");tx.innerHTML="";dm.innerHTML="";
    (l.txt||[]).forEach(function(p){var e=el("p","",p);e.style.cssText="margin:0 0 10px;line-height:1.5";tx.appendChild(e);});
    var demos=l.demo||(l.names||[]).map(function(n){return {u:n,l:n};});
    demos.forEach(function(d){
      var u=lsObj(d),w=el("div","panel","");w.style.marginBottom="10px";
      if(!u)return;
      w.appendChild(el("strong","",d.l||u.name+" "+u.z+"/"+u.m));
      var sv=document.createElementNS("http://www.w3.org/2000/svg","svg");sv.setAttribute("class","staff");sv.setAttribute("viewBox","0 0 640 190");sv.style.minWidth="0";sv.style.width="100%";sv.setAttribute("role","img");sv.setAttribute("aria-label",(d.l||u.name)+" vuruş yazısı");
      var sw=el("div","staffwrap","");sw.appendChild(sv);w.appendChild(sw);
      usNotate(sv,u,u.m);
      var b=el("button","btn primary","Dinle");b.type="button";b.addEventListener("click",function(){lsSound(u);});
      var a=el("div","actions","");a.appendChild(b);
      if(d.kud){var kh=el("div","",""),kb=el("button","btn","Kudümde göster");kb.type="button";kb.addEventListener("click",function(){lsSound(u,kh);});a.appendChild(kb);w.appendChild(a);w.appendChild(kh);}
      else w.appendChild(a);
      dm.appendChild(w);
    });
    if(l.ex)lsExplore(dm,l.ex);
    $u("lsQ").hidden=true;$u("lsStart").hidden=false;$u("lsRes").textContent="";
    $u("lsStart").textContent=l.test?"Teste başla":"Sorulara geç";
    $u("lsHome").hidden=true;$u("lsLesson").hidden=false;window.scrollTo(0,0);
  }
/* ==[ÖZELLİK: Türk perde adları dersi · Claude]== */
  /* Perde adı tablosu: AEU tablosuyla (Yarman, 2007) karşılaştırılıp eksik 16 ad tamamlandı */
  var TRT=null;
  function trTab(){
    if(TRT)return TRT;
    var u={0:"Dügâh",4:"Kürdî",5:"Dik Kürdî",8:"Segâh",9:"Bûselik",12:"Dik Bûselik",13:"Çargâh",17:"Nîm Hicâz",18:"Hicâz",21:"Dik Hicâz",22:"Nevâ",26:"Nîm Hisâr",27:"Hisâr",30:"Dik Hisâr",31:"Hüseynî",35:"Acem",36:"Dik Acem",39:"Eviç",40:"Mâhûr",43:"Dik Mâhûr",44:"Gerdâniye",48:"Nîm Şehnâz",49:"Şehnâz",52:"Dik Şehnâz",53:"Muhayyer"},
        l={"-1":"Dik Zirgûle","-4":"Zirgûle","-5":"Nîm Zirgûle","-9":"Râst","-10":"Dik Geveşt","-17":"Dik Acem Aşîrân","-23":"Kaba Dik Hisâr","-26":"Kaba Hisâr","-27":"Kaba Nîm Hisâr","-32":"Kaba Dik Hicâz","-35":"Kaba Hicâz","-36":"Kaba Nîm Hicâz","57":"Sünbüle","58":"Dik Sünbüle","-13":"Geveşt","-14":"Irak","-18":"Acem Aşîrân","-22":"Hüseynî Aşîrân","-31":"Yegâh","-40":"Kaba Çargâh","-44":"Kaba Bûselik","-45":"Kaba Segâh","-48":"Kaba Dik Kürdî","-49":"Kaba Kürdî","-53":"Kaba Dügâh","-62":"Kaba Râst"},k;
    TRT={};
    for(k in u){TRT[k]=u[k];if(+k>0&&+k<53)TRT[+k+53]="Tîz "+u[k];}
    for(k in l)TRT[k]=l[k];
    return TRT;
  }
  function trNameP(p){return trTab()[p]||null;}
  var LNN=["Do","Re","Mi","Fa","Sol","La","Si"],LNAT=[0,9,18,22,31,40,49],LNS="http://www.w3.org/2000/svg";
  function lsP(n,k){var j=((n%7)+7)%7;return LNAT[j]+53*Math.floor(n/7)+(k||0)-40;}
  function lsNm(n){return LNN[((n%7)+7)%7];}
  function lsFreq(n,k){return 440*Math.pow(2,lsP(n,k)/53);}
  function lsPlay(n,d,k){try{var c=usAx();plNote(lsFreq(n,k),c.currentTime+.03,d||.7);}catch(e){}}
  function lsPos(n){
    if(n%2===0&&n>=2&&n<=10)return "alttan "+((n-2)/2+1)+". çizgide";
    if(n%2!==0&&n>=3&&n<=9)return "alttan "+((n-3)/2+1)+". aralıkta";
    if(n===1)return "alt çizginin hemen altındaki aralıkta";
    if(n===0)return "portenin altındaki ek çizgide";
    if(n===-1)return "ek çizginin altındaki aralıkta";
    if(n===11)return "üst çizginin hemen üstündeki aralıkta";
    if(n===12)return "portenin üstündeki ek çizgide";
    return "";
  }
  function lsLedger(n,cx){
    var h="",k;
    if(n<=0)for(k=0;k>=n;k-=2)h+='<line x1="'+(cx-13)+'" x2="'+(cx+13)+'" y1="'+yy(k,0)+'" y2="'+yy(k,0)+'" stroke="currentColor" stroke-width="1.2"/>';
    if(n>=12)for(k=12;k<=n;k+=2)h+='<line x1="'+(cx-13)+'" x2="'+(cx+13)+'" y1="'+yy(k,0)+'" y2="'+yy(k,0)+'" stroke="currentColor" stroke-width="1.2"/>';
    return h;
  }
  function lsHead(n,cx,col,hollow){
    return lsLedger(n,cx)+'<ellipse cx="'+cx+'" cy="'+yy(n,0)+'" rx="8" ry="5.8" transform="rotate(-18 '+cx+' '+yy(n,0)+')" '+(hollow?'fill="none" stroke="'+col+'" stroke-width="1.6" stroke-dasharray="3 2"':'fill="'+col+'" stroke="none"')+'/>';
  }
  function lsLines(x1,x2){var h='<g stroke="currentColor" stroke-width="1.2">',i;for(i=0;i<5;i++)h+=ln(x1,yy(2+2*i,0),x2,yy(2+2*i,0));return h+'</g>'+clef(0);}
  function lsCard(n,k){return '<svg viewBox="0 14 130 138" width="100%" style="display:block;color:var(--ink)" aria-hidden="true">'+lsLines(4,126)+lsHead(n,88,"currentColor")+(k?accG(k,70,yy(n,0)):"")+'</svg>';}
  function lsStaff(onTap){
    var sv=document.createElementNS(LNS,"svg"),mg=document.createElementNS(LNS,"g"),sw=el("div","staffwrap","");
    sv.setAttribute("class","staff");sv.setAttribute("viewBox","0 14 340 138");sv.style.minWidth="0";sv.style.width="100%";sv.setAttribute("role","img");sv.setAttribute("aria-label","Porte");
    sv.innerHTML=lsLines(10,330);sv.appendChild(mg);sw.appendChild(sv);
    var api={sw:sw,sv:sv,put:function(n,cx,col,hollow,label){mg.innerHTML+=lsHead(n,cx,col||"currentColor",hollow)+(label?'<text x="'+cx+'" y="'+(yy(-3,0))+'" text-anchor="middle" font-size="11" fill="var(--muted)" stroke="none">'+label+'</text>':"");},clear:function(){mg.innerHTML="";}};
    if(onTap)sv.addEventListener("click",function(e){
      var r=sv.getBoundingClientRect(),vy=(e.clientY-r.top)*(138/r.height)+14,n=Math.round(2+(Y0-vy)/7);
      n=Math.max(-1,Math.min(12,n));onTap(n,api);
    });
    return api;
  }
  function lsExplore(host,kind){
    var w=el("div","panel",""),inf2=el("p","info",""),st;
    w.style.marginBottom="10px";
    w.appendChild(el("strong","",(kind==="tap"||kind==="tr")?"Dokunarak keşfedin":(kind==="kom"?"Farkı dinleyin":"Sesleri dinleyin")));
    inf2.setAttribute("aria-live","polite");
    if(kind==="tap"||kind==="tr"){
      st=lsStaff(function(n,a){a.clear();a.put(n,200,"var(--accent)");inf2.textContent=(kind==="tr"?lsNm(n)+" → "+(trNameP(lsP(n,0))||"?")+" · ":lsNm(n)+" · ")+lsPos(n);lsPlay(n);});
      inf2.textContent="Porteye dokunun.";
      w.appendChild(st.sw);w.appendChild(inf2);
    }else if(kind==="kom"){
      st=lsStaff(null);w.appendChild(st.sw);w.appendChild(inf2);
      var KM=[["Bûselik (Si)",0],["Segâh (Si♭ 1 koma)",-1],["Dik Kürdî (Si♭ 4 koma)",-4],["Kürdî (Si♭ 5 koma)",-5]],a3=el("div","actions","");
      inf2.textContent="Bir düğmeye basın; sesi dinleyin ve işareti görün.";
      KM.forEach(function(m){
        var b=el("button","btn",m[0]);b.type="button";
        b.addEventListener("click",function(){
          st.clear();st.put(6,230,"currentColor");st.sv.lastChild.innerHTML+=(m[1]?accG(m[1],208,yy(6,0)):"");
          inf2.textContent=m[0]+(m[1]?" · Bûselik'ten "+Math.abs(m[1])+" koma pes":"");lsPlay(6,.9,m[1]);
        });
        a3.appendChild(b);
      });
      w.appendChild(a3);
    }else{
      st=lsStaff(null);w.appendChild(st.sw);w.appendChild(inf2);
      var b=el("button","btn primary","Do'dan Do'ya dinle"),a2=el("div","actions","");b.type="button";
      b.addEventListener("click",function(){
        lsTm.forEach(clearTimeout);lsTm=[];st.clear();inf2.textContent="";
        var i;
        for(i=0;i<8;i++)(function(i){lsTm.push(setTimeout(function(){
          st.put(i,92+i*29,i===7?"var(--accent)":"currentColor",false);
          st.sv.lastChild.innerHTML+='<text x="'+(92+i*29)+'" y="'+yy(-3,0)+'" text-anchor="middle" font-size="11" fill="var(--muted)" stroke="none">'+LNN[i%7]+'</text>';
          inf2.textContent=LNN[i%7]+(i===7?" (bir oktav üstte)":"");lsPlay(i,.5);
        },i*600));})(i);
      });
      a2.appendChild(b);w.appendChild(a2);
    }
    host.appendChild(w);
  }
  var LVAL={4:{d:1,n:"bütün (4)"},3:{d:2,p:1,n:"noktalı ikilik (3)"},2:{d:2,n:"ikilik (2)"},1.5:{d:4,p:1,n:"noktalı dörtlük (1½)"},1:{d:4,n:"dörtlük (1)"},0.5:{d:8,n:"sekizlik (½)"}};
  function lsGlyph(z){var v=LVAL[z];return noteSvg(v.d).replace('<svg ','<svg style="height:30px;width:auto" ')+(v.p?'<span style="font-size:18px;line-height:1">•</span>':'');}
  function lsNg61(){
    var P=[[2,"alttan 1. çizgiye"],[4,"alttan 2. çizgiye"],[6,"alttan 3. çizgiye"],[8,"alttan 4. çizgiye"],[10,"en üst çizgiye"],[3,"alttan 1. aralığa"],[5,"alttan 2. aralığa"],[7,"alttan 3. aralığa"],[9,"en üst aralığa"],[0,"portenin altındaki ek çizgiye"]];
    return qzShuf(P.slice()).slice(0,6).map(function(p){return {k:"tap",t:"Bir notayı "+p[1]+" yerleştirin.",ok:[p[0]]};});
  }
  function lsNg62(){
    var T=[[4,"Sol"],[2,"Mi"],[6,"Si"],[8,"Re"],[3,"Fa"],[5,"La"],[7,"Do"],[9,"Mi"]],qs=[],tp=qzShuf(T.slice()).slice(0,4),i;
    tp.forEach(function(p){
      var j=((p[0]%7)+7)%7,ok=[];for(i=-1;i<=12;i++)if(((i%7)+7)%7===j)ok.push(i);
      qs.push({k:"tap",t:p[1]+" sesini porteye işaretleyin.",ok:ok,sh:p[0]});
    });
    qzShuf([0,1,2,3,4,5,6,7,8,9]).slice(0,4).forEach(function(n){
      var c=[n],d=qzShuf([-2,-1,1,2,3].filter(function(x){return n+x>=0&&n+x<=12;}));
      c.push(n+d[0]);c.push(n+d[1]);c=qzShuf(c);
      qs.push({k:"hear",t:"Çalınan ses hangisi?",n:n,o:c,a:c.indexOf(n)});
    });
    return qzShuf(qs);
  }
  function lsNg63(){
    var P=[[2,1,1],[1,1,2],[1,2,1],[1.5,0.5,2],[2,1.5,0.5],[1,1,1,1],[0.5,0.5,1,2],[3,1],[1,3],[2,2],[0.5,0.5,0.5,0.5,2],[1,0.5,0.5,2]];
    return qzShuf(P.slice()).slice(0,6).map(function(pt){
      var hi=Math.floor(Math.random()*pt.length),ans=pt[hi],pool=[0.5,1,1.5,2,3,4].filter(function(x){return x!==ans;}),
          opts=qzShuf(qzShuf(pool).slice(0,3).concat([ans]));
      return {k:"fill",t:"Sofyan ölçüsü 4 zamandır. Eksik notayı seçin.",vals:pt,hi:hi,o:opts,a:opts.indexOf(ans)};
    });
  }
  function lsTrOpts(n,cnt){
    var all=[1,2,3,4,5,6,7,8,9,10,11,12],pool=qzShuf(all.filter(function(x){return x!==n;})).slice(0,cnt-1).map(function(x){return trNameP(lsP(x,0));});
    pool.push(trNameP(lsP(n,0)));pool=qzShuf(pool);return {o:pool,a:pool.indexOf(trNameP(lsP(n,0)))};
  }
  function lsNg71(){
    var T=[4,5,6,7,8,9,10,11,12,1,2,3],qs=[];
    qzShuf(T.slice()).slice(0,3).forEach(function(n){qs.push({k:"tap",t:trNameP(lsP(n,0))+" perdesini porteye işaretleyin.",ok:[n]});});
    qzShuf(T.slice()).slice(0,3).forEach(function(n){var x=lsTrOpts(n,4);qs.push({k:"nm",t:"Gösterilen notanın Türk müziğindeki adı nedir?",n:n,o:x.o,a:x.a});});
    qzShuf(T.slice()).slice(0,2).forEach(function(n){var x=lsTrOpts(n,4);qs.push({k:"nh",t:"Çalan perdenin adı nedir?",n:n,o:x.o,a:x.a});});
    return qzShuf(qs);
  }
  function lsNg72(){
    var qs=[],Q=[
      ["Oktavda kaç koma vardır?",["53","24","12","9"],0],
      ["Tam ses kaç komadır?",["4","5","9","12"],2],
      ["Mi–Fa ve Si–Do arası yarım sestir. Kaç komadır?",["4","5","9","1"],0],
      ["Segâh hangi sestir?",["Si'nin 1 koma pesi (Si koma bemol)","Si'nin 4 koma pesi","Do diyez","Sol"],0],
      ["Hangisi Kürdî'dir?",["Si koma bemol","Si bakiye bemol (4 koma)","Si küçük mücenneb bemol (5 koma)","Si diyez"],2],
      ["1 koma yaklaşık kaç sent eder?",["≈22,6 sent","≈100 sent","≈5 sent","≈50 sent"],0]];
    Q.forEach(function(q){qs.push({k:"mc",t:q[0],o:q[1],a:q[2]});});
    qzShuf([[0,"Si (Bûselik)"],[-1,"Segâh (Si koma bemol)"],[-4,"Dik Kürdî (Si bakiye bemol)"],[-5,"Kürdî (Si küçük mücenneb bemol)"]]).slice(0,2).forEach(function(p){
      var c=[{n:6,k:0},{n:6,k:p[0]}].filter(function(x,i,a){return i===0||x.k!==a[0].k;});
      c=qzShuf(c);qs.push({k:"hear",t:"Çalan ses hangisi?",n:6,kk:p[0],o:c,a:c.findIndex(function(x){return x.k===p[0];}),fb:"Çalan ses "+p[1]+"."});
    });
    return qzShuf(qs);
  }
  function lsAskX(q){
    var c=lsC,box=$u("lsQo"),md=$u("lsQmedia"),done=false;
    function fin(ok,msg){
      if(ok)c.ok++;$u("lsQf").textContent=msg;
      $u("lsQnext").textContent=c.i+1<c.qs.length?"Sonraki":"Sonucu gör";$u("lsQnext").hidden=false;
    }
    if(q.k==="tap"){
      var st=lsStaff(function(n,a){
        if(done)return;done=true;
        var ok=q.ok.indexOf(n)>=0;
        a.put(n,200,ok?"var(--accent)":"#D64545");lsPlay(n);
        if(ok)fin(true,"Doğru! "+lsNm(n)+", "+lsPos(n)+".");
        else{var g=q.sh!==undefined?q.sh:q.ok[0];a.put(g,260,"var(--accent)",true);fin(false,"Yanlış. Doğrusu: "+lsNm(g)+", "+lsPos(g)+" (kesikli nota).");}
      });
      md.appendChild(st.sw);
    }else if(q.k==="hear"){
      var sb=el("button","btn primary","▶ Dinle");sb.type="button";sb.addEventListener("click",function(){lsPlay(q.n,.9,q.kk);});md.appendChild(sb);
      setTimeout(function(){lsPlay(q.n,.9,q.kk);},250);
      box.style.cssText="display:grid;grid-template-columns:repeat(3,1fr);gap:8px";
      q.o.forEach(function(n0,i){
        var n=(typeof n0==="object")?n0.n:n0,kc=(typeof n0==="object")?n0.k:0;
        var b=el("button","uitem","");b.type="button";b.innerHTML=lsCard(n,kc);b.style.padding="4px";
        b.addEventListener("click",function(){
          if(done)return;done=true;
          var ok=i===q.a;
          Array.prototype.forEach.call(box.children,function(x,k){if(k===q.a)x.style.borderColor="var(--accent)";});
          if(!ok)b.style.opacity=".55";
          lsPlay(q.n,.9,q.kk);
          fin(ok,q.fb?((ok?"Doğru! ":"Yanlış. ")+q.fb):ok?"Doğru! Çalan ses "+lsNm(q.n)+" ("+lsPos(q.n)+").":"Yanlış. Çalan ses "+lsNm(q.n)+" idi, "+lsPos(q.n)+".");
        });
        box.appendChild(b);
      });
    }else if(q.k==="nm"||q.k==="nh"||q.k==="mc"){
      if(q.k==="nm"){var st2=lsStaff(null);st2.put(q.n,200,"currentColor");md.appendChild(st2.sw);}
      if(q.k==="nh"){var sb2=el("button","btn primary","▶ Dinle");sb2.type="button";sb2.addEventListener("click",function(){lsPlay(q.n,.9);});md.appendChild(sb2);setTimeout(function(){lsPlay(q.n,.9);},250);}
      q.o.forEach(function(txt,i){
        var b=el("button","uitem",txt);b.type="button";
        b.addEventListener("click",function(){
          if(done)return;done=true;
          var ok=i===q.a;
          Array.prototype.forEach.call(box.children,function(x,k){if(k===q.a)x.style.borderColor="var(--accent)";});
          if(!ok)b.style.opacity=".55";
          if(q.k!=="mc")lsPlay(q.n,.9);
          fin(ok,ok?"Doğru!":"Yanlış. Doğrusu: "+q.o[q.a]+(q.k==="mc"?".":" ("+lsNm(q.n)+", "+lsPos(q.n)+")."));
        });
        box.appendChild(b);
      });
    }else if(q.k==="fill"){
      var strip=el("div","edstrip","");strip.style.margin="0 0 8px";
      q.vals.forEach(function(z,i){
        var d=el("div","edb","");d.style.flex=String(z);d.style.cursor="default";
        if(i===q.hi){d.style.borderStyle="dashed";d.appendChild(el("b","","?"));d.appendChild(el("small","","?"));}
        else{d.innerHTML=lsGlyph(z);d.appendChild(el("small","",z+" zaman"));}
        strip.appendChild(d);
      });
      md.appendChild(strip);
      q.o.forEach(function(z,i){
        var b=el("button","uitem","");b.type="button";b.style.cssText="display:flex;align-items:center;gap:10px";
        b.innerHTML=lsGlyph(z);b.appendChild(el("b","",LVAL[z].n));
        b.addEventListener("click",function(){
          if(done)return;done=true;
          var ok=i===q.a;
          Array.prototype.forEach.call(box.children,function(x,k){if(k===q.a)x.style.borderColor="var(--accent)";});
          if(!ok)b.style.opacity=".55";
          fin(ok,ok?"Doğru! Toplam 4 zaman oldu.":"Yanlış. Eksik değer "+LVAL[q.vals[q.hi]].n+" olmalıydı; toplam 4 zaman eder.");
        });
        box.appendChild(b);
      });
    }
  }
/* ==[/ÖZELLİK: Türk perde adları dersi]== */
/* ==[ÖZELLİK: tuşlarda Türk perde adları · Claude]== */
  (function(){
    var c=document.getElementById("kbTrB");
    if(!c)return;
    c.setAttribute("aria-pressed",kbTr?"true":"false");
    c.addEventListener("click",function(){kbTr=!kbTr;c.setAttribute("aria-pressed",kbTr?"true":"false");kSig="";try{localStorage.setItem("nd-trkeys",kbTr?"1":"0");}catch(e){}buildKeys();});
    if(kbTr){kSig="";buildKeys();}
  })();
/* ==[/ÖZELLİK: tuşlarda Türk perde adları]== */
  function lsAsk(){
    var c=lsC,q=c.qs[c.i],box=$u("lsQo"),md=$u("lsQmedia"),u;
    $u("lsQn").textContent="Soru "+(c.i+1)+" / "+c.qs.length;
    $u("lsQt").textContent=q.t;$u("lsQf").textContent="";$u("lsQnext").hidden=true;box.innerHTML="";md.innerHTML="";
    if(q.k){lsAskX(q);return;}
    u=q.pu?lsUl(q.pu):(q.pd?lsObj(q.pd):null);
    if(u&&!q.su){
      var sb=el("button","btn primary","Dinle");sb.type="button";sb.addEventListener("click",function(){lsSound(u);});md.appendChild(sb);
    }
    if(q.su){
      var su=lsUl(q.su),sv=document.createElementNS("http://www.w3.org/2000/svg","svg"),sw=el("div","staffwrap","");
      sv.setAttribute("class","staff");sv.setAttribute("viewBox","0 0 640 190");sv.style.minWidth="0";sv.style.width="100%";
      sw.appendChild(sv);md.appendChild(sw);if(su)usNotate(sv,su,su.m);
    }
    var done=false;
    q.o.forEach(function(t,i){
      var b=el("button","uitem","");b.type="button";b.appendChild(el("b","",t));
      b.addEventListener("click",function(){
        if(done)return;done=true;
        var ok=i===q.a;if(ok)c.ok++;
        $u("lsQf").textContent=ok?"Doğru!":"Yanlış. Doğrusu: "+q.o[q.a];
        Array.prototype.forEach.call(box.children,function(x,k){if(k===q.a)x.style.borderColor="var(--accent)";});
        if(!ok)b.style.opacity=".55";
        $u("lsQnext").textContent=c.i+1<c.qs.length?"Sonraki":"Sonucu gör";$u("lsQnext").hidden=false;
      });
      box.appendChild(b);
    });
  }
  function lsEnd(){
    var c=lsC,n=c.qs.length,r=c.ok/n,pass=r>=.7,sc=c.ok+" / "+n;
    setTimeout(function(){clRecord(c.l.id,c.ok,n,pass);},0);
    $u("lsQ").hidden=true;$u("lsStart").hidden=false;$u("lsStart").textContent="Tekrar dene";
    if(pass){
      if(!lsD[c.l.id]||parseInt(lsD[c.l.id],10)<c.ok)lsD[c.l.id]=sc;
      lsSave();
      $u("lsRes").textContent=sc+" doğru. Ders tamamlandı. Dersler sayfasından sıradaki dersi açabilirsiniz.";
    }else $u("lsRes").textContent=sc+" doğru. Geçmek için en az %70 gerekir. Anlatımı tekrar okuyup yeniden deneyin.";
  }
  $u("lsStart").addEventListener("click",function(){
    var l=lsC.l;
    if(l.ng){lsC.qs=l.ng();}else if(l.mk){lsC.qs=lsMkGen(l);}else if(l.pool){var pq=[];lsAll().forEach(function(x){if(l.pool.indexOf(x.id)>=0)pq=pq.concat(x.q);});lsC.qs=qzShuf(pq).slice(0,l.n||8);}else lsC.qs=(l.gen||l.names)?lsGen(l):qzShuf(l.q.slice());
    if(l.names&&!l.gen&&l.q)lsC.qs=lsC.qs.concat([]);
    lsC.i=0;lsC.ok=0;$u("lsRes").textContent="";$u("lsStart").hidden=true;$u("lsQ").hidden=false;lsAsk();
  });
  $u("lsQnext").addEventListener("click",function(){lsC.i++;if(lsC.i<lsC.qs.length)lsAsk();else lsEnd();});
  $u("lsBack").addEventListener("click",function(){lsTm.forEach(clearTimeout);lsKudBack();$u("lsLesson").hidden=true;$u("lsHome").hidden=false;lsHome();window.scrollTo(0,0);});
  $u("lsReset").addEventListener("click",function(){if(NC.on)return;if(ndArm(this,"Silmek için tekrar tıklayın")){lsD={};lsSave();lsHome();}});
  window.addEventListener("hashchange",function(){var dh=location.hash==="#dersler"||location.hash==="#notadersleri"||location.hash==="#makamdersleri";if(!dh)lsKudBack();if(dh){$u("lsLesson").hidden=true;$u("lsHome").hidden=false;lsHome();}});
  lsHome();

  /* ===== Hoca / öğrenci katmanı ===== */
  function clSt(){
    var e=$u("clSt"),r=$u("lsReset");if(!e)return;
    if(r)r.hidden=!!NC.on;
    if(!NC.on){e.textContent="Yerel mod: ilerleme yalnızca bu tarayıcıda tutulur.";return;}
    if(NC.teacher){e.textContent="Hoca olarak girdiniz. Tüm dersler açıktır; sizin ilerlemeniz kaydedilmez. Öğrenciler sekmesinden atama yapabilirsiniz.";return;}
    var n=(NC.asg&&NC.asg.lessons)?NC.asg.lessons.length:0;
    e.textContent=n?("Hocanızın size atadığı ders sayısı: "+n+"."+(NC.asg.note?" Hocanızın notu: "+NC.asg.note:"")):"Hocanız henüz size ders atamadı. Atama yapılınca dersler burada açılır.";
  }
