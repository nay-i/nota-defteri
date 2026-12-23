/* ==[ÖZELLİK: nota oyunu (sınıf yarışması) · Claude]== */
  (function(){
    var S=window.__ndSb,nav=$u("navOyun"),root=$u("oyRoot");
    if(!S||!nav||!root)return;/* yalnızca yayımlanan sürümde (Supabase) çalışır */
    nav.hidden=false;
    var NS=[4,5,6,7,8,9,10,11],TURN=["1. Tur · Rast'tan Gerdâniye'ye sırayla","2. Tur · Karışık sırayla","3. Tur · Türk müziği adlarıyla"],LIM=20000,LK="nd-oyun-oyuncu",PER=8,TOT=24;
    var timer=0,P=null,H=null,sig="";
    function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
    function shuf(a,seed){a=a.slice();var r=rng(seed),i,j,t;for(i=a.length-1;i>0;i--){j=Math.floor(r()*(i+1));t=a[i];a[i]=a[j];a[j]=t;}return a;}
    function getQ(seed,tur,i){var o=tur===0?NS:shuf(NS,seed+tur*101),n=o[i];return {n:n,tur:tur,i:i,tx:tur===2?(trNameP(lsP(n,0))||"?"):(n===4?"Alttaki Sol":n===11?"Üstteki Sol":lsNm(n))};}
    function qText(q){return q.tur===2?q.tx+" perdesini porteye işaretleyin":q.tx+" notasını porteye işaretleyin"+(q.n===4||q.n===11?" (portede iki Sol var)":"");}
    function pts(ok,ms){return ok?500+Math.round(500*Math.max(0,1-ms/LIM)):0;}
    function anon(path,o){return S.req("/rest/v1"+path,o);}
    function enc(x){return encodeURIComponent(x);}
    function clear(){root.textContent="";}
    function panel(){var p=el("div","panel","");root.appendChild(p);return p;}
    function stop(){clearInterval(timer);timer=0;}
    function loop(fn,ms){stop();var busy=false;function run(){if(busy)return;busy=true;Promise.resolve().then(fn).catch(function(){}).then(function(){busy=false;});}timer=setInterval(run,ms);run();}
    function field(host,label,type,id,extra){var w=el("label","field",""),sp=el("span","",label),i=document.createElement("input");i.type=type;i.id=id;if(extra)for(var k in extra)i.setAttribute(k,extra[k]);w.appendChild(sp);w.appendChild(i);host.appendChild(w);return i;}
    function btn(host,t,cls,fn){var b=el("button","btn"+(cls?" "+cls:""),t);b.type="button";b.addEventListener("click",fn);host.appendChild(b);return b;}
    function board(kod,players,ans){
      var by={};players.forEach(function(p){by[p.id]={id:p.id,ad:p.ad,p:0,d:0,n:0};});
      ans.forEach(function(a){var r=by[a.oyuncu];if(!r)return;r.p+=+a.puan||0;r.n++;if(a.dogru)r.d++;});
      return Object.keys(by).map(function(k){return by[k];}).sort(function(a,b){return b.p-a.p||b.d-a.d||(a.ad<b.ad?-1:1);});
    }
    function boardEl(rows,meId,max){
      var t=document.createElement("table"),i;t.className="oyb";
      var h=document.createElement("tr");["#","Oyuncu","Doğru","Puan"].forEach(function(x){var c=document.createElement("th");c.textContent=x;h.appendChild(c);});t.appendChild(h);
      rows.slice(0,max||10).forEach(function(r,i){var tr=document.createElement("tr");if(r.id===meId)tr.className="me";[i+1,r.ad,r.d+"/"+r.n,r.p].forEach(function(x){var c=document.createElement("td");c.textContent=x;tr.appendChild(c);});t.appendChild(tr);});
      if(!rows.length){var tr=document.createElement("tr"),c=document.createElement("td");c.colSpan=4;c.textContent="Henüz oyuncu yok.";tr.appendChild(c);t.appendChild(tr);}
      return t;
    }
    function fetchAll(kod){return Promise.all([anon("/oyun_oyuncu?kod=eq."+enc(kod)+"&select=id,ad"),anon("/oyun_cevap?kod=eq."+enc(kod)+"&select=oyuncu,tur,soru,dogru,puan,ms")]);}
    function getRoom(kod){return anon("/oyun_oda?kod=eq."+enc(kod)+"&select=*").then(function(r){return r&&r[0]||null;});}

    /* ---------- ana ekran ---------- */
    function home(){
      stop();P=null;H=null;sig="";clear();
      var p1=panel();p1.appendChild(el("h2","sub","Oyuna katıl"));
      var ik=field(p1,"Oda kodu (hocanın ekranındaki 4 hane)","text","oyKod",{inputmode:"numeric",maxlength:"4",autocomplete:"off"});
      var ia=field(p1,"Takma adınız","text","oyAd",{maxlength:"20",autocomplete:"off"});
      var m1=el("p","info","");m1.setAttribute("aria-live","polite");
      try{var sv=JSON.parse(localStorage.getItem(LK)||"null");if(sv){ik.value=sv.kod;ia.value=sv.ad;}}catch(e){}
      var ac=el("div","actions","");p1.appendChild(ac);
      btn(ac,"Katıl","primary",function(){
        var kod=ik.value.trim(),ad=ia.value.trim();
        if(!/^\d{4}$/.test(kod)){m1.textContent="Oda kodu 4 haneli bir sayıdır.";return;}
        if(!ad){m1.textContent="Bir takma ad yazın.";return;}
        m1.textContent="Bağlanılıyor…";join(kod,ad,m1);
      });
      p1.appendChild(m1);
      var s=S.ses(),p2=panel();p2.appendChild(el("h2","sub","Oyun kur (hoca)"));
      if(!s){p2.appendChild(el("p","info","Oyun kurmak için sağ üstten hoca hesabınızla giriş yapın."));
        var rb=el("button","btn","Girişten sonra yenile");rb.type="button";rb.addEventListener("click",home);p2.appendChild(rb);return;}
      var m2=el("p","info","Hesabınız denetleniyor…");p2.appendChild(m2);
      S.rest("/profiles?id=eq."+s.uid+"&select=rol").then(function(r){
        if(!r||!r[0]||r[0].rol!=="hoca"){m2.textContent="Bu hesap hoca değil; oyunu yalnızca hoca hesabı kurabilir.";return;}
        m2.textContent="Tempo seçin: hoca ilerletirse sorular herkeste aynı anda açılır; serbest tempoda herkes kendi hızında ilerler.";
        var w=el("label","field",""),sp=el("span","","Tempo"),sel=document.createElement("select");
        [["hoca","Hoca ilerletir (sınıfta projeksiyonla)"],["serbest","Herkes kendi hızında"]].forEach(function(o){var op=document.createElement("option");op.value=o[0];op.textContent=o[1];sel.appendChild(op);});
        w.appendChild(sp);w.appendChild(sel);p2.appendChild(w);
        var a2=el("div","actions","");p2.appendChild(a2);
        btn(a2,"Oda kur","primary",function(){create(sel.value,m2);});
      }).catch(function(e){m2.textContent="Hesap denetlenemedi: "+String((e&&e.message)||e).slice(0,120)+(e&&e.status?" (HTTP "+e.status+")":"");});
    }

    /* ---------- hoca ---------- */
    function create(mod,msg){
      var s=S.ses(),seed=Math.floor(Math.random()*1e6),tries=0;
      function go(){
        var kod=String(1000+Math.floor(Math.random()*9000));
        S.rest("/oyun_oda",{m:"POST",prefer:"return=minimal",b:{kod:kod,hoca:s.uid,mod:mod,durum:mod==="serbest"?"serbest":"bekle",tur:0,soru:0,seed:seed}})
          .then(function(){hoca({kod:kod,mod:mod,seed:seed,durum:mod==="serbest"?"serbest":"bekle",tur:0,soru:0});})
          .catch(function(e){if(e.status===409&&++tries<5){go();return;}msg.textContent="Oda kurulamadı"+(e.status===401||e.status===403?": hoca hesabıyla giriş yaptığınızdan emin olun.":".");});
      }
      msg.textContent="Oda kuruluyor…";go();
    }
    function patch(kod,b){b.guncelleme=new Date().toISOString();return S.rest("/oyun_oda?kod=eq."+enc(kod),{m:"PATCH",prefer:"return=minimal",b:b});}
    function hoca(room){
      stop();clear();H={room:room,rows:[]};
      var p=panel();p.appendChild(el("p","oyh","Öğrenciler bu kodla katılır"));
      p.appendChild(el("div","oykod",room.kod));
      var cnt=el("p","info","0 oyuncu");p.appendChild(cnt);
      var qh=panel(),ctl=el("div","actions",""),bh=panel(),bb=null,nx=null;
      p.appendChild(ctl);
      function setBtns(){
        ctl.textContent="";var d=H.room.durum;
        if(d==="bekle")btn(ctl,"Oyunu başlat","primary",function(){H.room.durum="soru";patch(room.kod,{durum:"soru",tur:0,soru:0});paint();});
        else if(d==="soru")btn(ctl,"Cevabı göster","primary",function(){H.room.durum="sonuc";patch(room.kod,{durum:"sonuc"});paint();});
        else if(d==="sonuc")btn(ctl,"Sonraki soru","primary",function(){
          var r=H.room,i=r.soru+1,t=r.tur;if(i>=PER){i=0;t++;}
          if(t>=3){r.durum="bitti";patch(room.kod,{durum:"bitti"});}else{r.tur=t;r.soru=i;r.durum="soru";patch(room.kod,{durum:"soru",tur:t,soru:i});}
          paint();});
        else if(d==="serbest")ctl.appendChild(el("span","oyh","Herkes kendi hızında ilerliyor."));
        if(d!=="bitti")btn(ctl,"Oyunu bitir","",function(){H.room.durum="bitti";patch(room.kod,{durum:"bitti"});paint();});
        else btn(ctl,"Yeni oyun","primary",home);
      }
      var lastK="";
      function paint(){
        var r=H.room,d=r.durum,k=d+r.tur+"."+r.soru;
        setBtns();
        if(k!==lastK){lastK=k;qh.textContent="";
          if(d==="soru"||d==="sonuc"){
            var q=getQ(r.seed,r.tur,r.soru);
            qh.appendChild(el("p","oyh",TURN[r.tur]+" · Soru "+(r.soru+1)+"/"+PER));
            qh.appendChild(el("div","oyq",qText(q)));
            var st=lsStaff(null);qh.appendChild(st.sw);
            if(d==="sonuc"){st.put(q.n,200,"var(--accent)");lsPlay(q.n);qh.appendChild(el("p","info","Doğru yanıt: "+lsNm(q.n)+" · "+(trNameP(lsP(q.n,0))||"")));}
            else qh.appendChild(el("p","info","Öğrenciler cevaplıyor…"));
          }else if(d==="bekle")qh.appendChild(el("p","info","Öğrenciler katılıyor. Hazır olunca “Oyunu başlat”a basın."));
          else if(d==="bitti")qh.appendChild(el("p","info","Oyun bitti. Sıralama aşağıda."));
          else qh.appendChild(el("p","info","Serbest tempo: öğrenciler 24 soruyu kendi hızında çözer. Sıralama canlı güncellenir."));
        }
        bh.textContent="";bh.appendChild(el("h2","sub","Sıralama"));bh.appendChild(boardEl(H.rows,null,10));
        var ac=0;if(H.ans)H.ans.forEach(function(a){if(a.tur===r.tur&&a.soru===r.soru)ac++;});
        cnt.textContent=H.rows.length+" oyuncu"+((d==="soru"||d==="sonuc")?" · bu soruya "+ac+" yanıt":"");
      }
      paint();
      loop(function(){return fetchAll(room.kod).then(function(r){H.ans=r[1];H.rows=board(room.kod,r[0],r[1]);paint();});},2000);
    }

    /* ---------- öğrenci ---------- */
    function join(kod,ad,msg){
      getRoom(kod).then(function(r){
        if(!r){msg.textContent="Bu kodla bir oda bulunamadı.";return;}
        if(r.durum==="bitti"){msg.textContent="Bu oyun bitmiş.";return;}
        var id=null;try{var sv=JSON.parse(localStorage.getItem(LK)||"null");if(sv&&sv.kod===kod&&sv.ad===ad)id=sv.id;}catch(e){}
        function go(){try{localStorage.setItem(LK,JSON.stringify({kod:kod,ad:ad,id:id}));}catch(e){}student(kod,ad,id);}
        if(id)return go();
        id=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():"p"+Date.now()+Math.random().toString(16).slice(2);
        anon("/oyun_oyuncu",{m:"POST",prefer:"return=minimal",b:{id:id,kod:kod,ad:ad}}).then(go).catch(function(){msg.textContent="Katılınamadı. Bağlantıyı kontrol edin.";});
      }).catch(function(){msg.textContent="Bağlantı kurulamadı.";});
    }
    function student(kod,ad,id){
      stop();P={kod:kod,ad:ad,id:id,room:null,ans:{},t0:0,t0k:"",sel:null,fb:null,rows:[],bk:""};sig="";
      anon("/oyun_cevap?oyuncu=eq."+enc(id)+"&select=tur,soru,dogru,puan").then(function(a){a.forEach(function(x){P.ans[x.tur+"-"+x.soru]={ok:x.dogru,p:x.puan};});}).catch(function(){});
      loop(function(){
        return getRoom(kod).then(function(r){
          if(!r){return;}
          P.room=r;
          var need=r.durum==="bitti"||r.durum==="sonuc"||r.durum==="serbest";
          var bk=r.durum+r.tur+"."+r.soru+"/"+Object.keys(P.ans).length;
          if(need&&P.bk!==bk){P.bk=bk;return fetchAll(kod).then(function(x){P.rows=board(kod,x[0],x[1]);sView();});}
          sView();
        });
      },1200);
    }
    function nextOwn(){var i;for(i=0;i<TOT;i++)if(!P.ans[Math.floor(i/PER)+"-"+(i%PER)])return i;return -1;}
    function rankTxt(){var i,r=P.rows;for(i=0;i<r.length;i++)if(r[i].id===P.id)return (i+1)+". sıradasınız · "+r[i].p+" puan · "+r[i].d+"/"+r[i].n+" doğru";return "";}
    function sView(){
      var r=P.room;if(!r)return;
      var v,t,i,key;
      if(r.durum==="bitti")v="end";
      else if(r.durum==="bekle")v="wait";
      else if(r.durum==="serbest"){
        if(P.fb&&P.fb.until>Date.now())v="fb";
        else{i=nextOwn();if(i<0)v="end";else{t=Math.floor(i/PER);v="q:"+t+"-"+(i%PER);}}
      }else{
        key=r.tur+"-"+r.soru;
        if(r.durum==="sonuc")v="res:"+key;
        else v=P.ans[key]?"ans:"+key:"q:"+key;
      }
      var s2=v+(P.fb?P.fb.until:"")+(v==="end"||v.indexOf("res")===0?P.rows.length+rankTxt():"");
      if(s2===sig)return;sig=s2;clear();
      var p=panel();
      if(v==="wait"){p.appendChild(el("h2","sub","Hazır mısınız, "+P.ad+"?"));p.appendChild(el("p","info","Hoca oyunu başlatınca ilk soru burada açılır."));}
      else if(v==="end"){
        p.appendChild(el("h2","sub",r.durum==="bitti"?"Oyun bitti":"Soruları bitirdiniz"));
        p.appendChild(el("p","oyq",rankTxt()||"Puanınız hesaplanıyor…"));
        p.appendChild(boardEl(P.rows,P.id,10));
        var ac=el("div","actions","");p.appendChild(ac);btn(ac,"Çık","",home);
      }else if(v==="fb"){
        p.appendChild(el("p",P.fb.ok?"oyok":"oyno",P.fb.ok?"Doğru! +"+P.fb.p+" puan":"Yanlış. Doğru yanıt: "+P.fb.cor));
      }else if(v.indexOf("q:")===0){
        var kk=v.slice(2).split("-"),q=getQ(r.seed,+kk[0],+kk[1]);
        if(P.t0k!==v){P.t0k=v;P.t0=Date.now();P.sel=null;}
        p.appendChild(el("p","oyh",TURN[q.tur]+" · Soru "+(q.i+1)+"/"+PER));
        p.appendChild(el("div","oyq",qText(q)));
        var info=el("p","info","Porteye dokunarak notayı seçin, sonra “Cevapla”ya basın."),ok;
        var st=lsStaff(function(n,a){a.clear();a.put(n,200,"var(--accent)");P.sel=n;ok.disabled=false;lsPlay(n);});
        p.appendChild(st.sw);p.appendChild(info);
        var ac2=el("div","actions","");p.appendChild(ac2);
        ok=btn(ac2,"Cevapla","primary",function(){
          if(P.sel===null)return;ok.disabled=true;
          var ms=Date.now()-P.t0,good=P.sel===q.n,pp=pts(good,ms),k2=q.tur+"-"+q.i;
          P.ans[k2]={ok:good,p:pp};
          if(r.durum==="serbest")P.fb={ok:good,p:pp,cor:lsNm(q.n)+(q.tur===2?" · "+(trNameP(lsP(q.n,0))||""):""),until:Date.now()+1300};
          anon("/oyun_cevap",{m:"POST",prefer:"return=minimal",b:{oyuncu:P.id,kod:P.kod,tur:q.tur,soru:q.i,dogru:good,ms:ms,puan:pp}}).catch(function(){});
          sig="";sView();
        });
        ok.disabled=true;
      }else if(v.indexOf("ans:")===0){
        p.appendChild(el("h2","sub","Cevabınız alındı"));p.appendChild(el("p","info","Hoca cevabı gösterene kadar bekleyin."));
      }else if(v.indexOf("res:")===0){
        var q2=getQ(r.seed,r.tur,r.soru),a=P.ans[r.tur+"-"+r.soru];
        p.appendChild(el("p",a?(a.ok?"oyok":"oyno"):"oyno",a?(a.ok?"Doğru! +"+a.p+" puan":"Yanlış"):"Cevap vermediniz"));
        p.appendChild(el("p","oyq","Doğru yanıt: "+lsNm(q2.n)+(q2.tur===2?" · "+(trNameP(lsP(q2.n,0))||""):"")));
        var st2=lsStaff(null);st2.put(q2.n,200,"var(--accent)");p.appendChild(st2.sw);
        p.appendChild(el("p","info",rankTxt()));
      }
    }
    window.addEventListener("hashchange",function(){
      if(location.hash!=="#oyun"){stop();return;}
      if(timer)return;
      if(P)student(P.kod,P.ad,P.id);else if(H)hoca(H.room);else home();
    });
    home();
  })();
/* ==[/ÖZELLİK: nota oyunu (sınıf yarışması)]== */
