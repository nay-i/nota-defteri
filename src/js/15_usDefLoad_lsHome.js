  function usDefLoad(k){
    if(!USDEF[k])return;
    var a=atob(USDEF[k].split(",")[1]),u=new Uint8Array(a.length),i;
    for(i=0;i<a.length;i++)u[i]=a.charCodeAt(i);
    usDec(u.buffer).then(function(b){if(!usBuf[k]){usBuf[k]=b;usDef[k]=1;usSamples();}}).catch(function(){});
  }
  Object.keys(USDEF).forEach(usDefLoad);
  function usPick(inst,k){var a=usBuf[inst+"|"+k],b=usBuf[inst+"|"+k+"#2"];return (a&&b)?(Math.random()<.5?a:b):(a||b);}
  usIdb().then(function(db){
    usDB=db;if(!db)return;
    var rq=db.transaction("s").objectStore("s").openCursor();
    rq.onsuccess=function(){var cu=rq.result;if(!cu)return;var k=cu.key;
      usDec(cu.value).then(function(b){usBuf[k]=b;delete usDef[k];usSamples();}).catch(function(){});cu.continue();};
  });
  var qzA=null,qzOK=0,qzN=0,qzMode=0,qzDone=false,qzStage=0,qzList=[],qzP=0,qzSOK=0,qzSN=0,qzPend=null;
  function qzShuf(a){var i,j,t;for(i=a.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=a[i];a[i]=a[j];a[j]=t;}return a;}
  function qzDiff(u){return u.z*10+u.b.length;}
  function qzBuild(st){
    var big=st===1;
    qzStage=st;qzP=0;qzSOK=0;qzSN=0;
    qzList=UL.filter(function(u){return (u.g===1)===big;}).sort(function(a,b){return qzDiff(a)-qzDiff(b);});
  }
  function qzPlay(){
    if(!qzA)return;
    var c=usAx(),spz=60/110,t=c.currentTime+.1,k;
    for(k=0;k<2;k++)qzA.b.forEach(function(b){usHit(usInst,b,t);t+=b.w*spz;});
  }
  function qzDraw(){
    var box=$u("qzOpts"),pool,others,opts;
    qzDone=false;
    pool=qzList.filter(function(u){return u!==qzA;});
    if(pool.length<3)pool=UL.filter(function(u){return u!==qzA;});
    others=qzShuf(pool).slice(0,3);
    opts=qzShuf(others.concat([qzA]));
    box.innerHTML="";$u("qzFb").textContent="";$u("qzNext").hidden=true;$u("qzNext").textContent="Sonraki soru";
    $u("qzSnd").hidden=qzMode!==0;$u("qzWrap").hidden=qzMode!==1;
    $u("qzSt").textContent=(qzStage?"Büyük usuller":"Küçük usuller")+" · soru "+(qzP+1)+" / "+qzList.length;
    if(qzMode===1)usNotate($u("qzSvg"),qzA,qzA.m);
    opts.forEach(function(u){
      var b=el("button","uitem","");b.type="button";b.appendChild(el("b","",u.name));
      b.addEventListener("click",function(){
        if(qzDone)return;
        qzDone=true;qzN++;qzSN++;
        var ok=u===qzA;if(ok){qzOK++;qzSOK++;}
        qzP++;
        $u("qzFb").textContent=ok?"Doğru!":"Yanlış. Doğrusu: "+qzA.name+" ("+qzA.z+" zamanlı).";
        Array.prototype.forEach.call(box.children,function(x){if(x.textContent===qzA.name)x.style.borderColor="var(--accent)";});
        if(!ok)b.style.opacity=".55";
        $u("qzSc").textContent="Doğru: "+qzOK+" / "+qzN;$u("qzNext").hidden=false;$u("qzSnd").hidden=false;
      });
      box.appendChild(b);
    });
    if(qzMode===0)qzPlay();
  }
  function qzNext(){
    var r,pass,nx=$u("qzNext"),fb=$u("qzFb");
    if(qzPend){var f=qzPend;qzPend=null;f();return;}
    if(qzP>=qzList.length){
      r=qzSN?qzSOK/qzSN:0;pass=r>=.7;
      qzA=null;$u("qzOpts").innerHTML="";$u("qzSnd").hidden=true;$u("qzWrap").hidden=true;
      $u("qzSt").textContent=(qzStage?"Büyük usuller":"Küçük usuller")+" tamamlandı";
      if(qzStage===0){
        if(pass){fb.textContent="Küçük usullerde "+qzSOK+" / "+qzSN+" doğru. Büyük usullere geçebilirsiniz.";nx.textContent="Büyük usullere geç";qzPend=function(){qzBuild(1);qzNext();};}
        else{fb.textContent="Küçük usullerde "+qzSOK+" / "+qzSN+" doğru. Büyük usullere geçmek için en az %70 gerekir; küçük usulleri bir kez daha deneyin.";nx.textContent="Küçük usulleri tekrarla";qzPend=function(){qzBuild(0);qzNext();};}
      }else{
        fb.textContent="Büyük usullerde "+qzSOK+" / "+qzSN+" doğru. Test bitti.";nx.textContent="Baştan başla";
        qzPend=function(){qzOK=0;qzN=0;$u("qzSc").textContent="Doğru: 0 / 0";qzBuild(0);qzNext();};
      }
      nx.hidden=false;return;
    }
    if(!qzList.length){qzBuild(0);}
    qzA=qzList[qzP];qzDraw();
  }
  $u("qzOpen").addEventListener("click",function(){
    usStop();$u("usListView").hidden=true;$u("usDetail").hidden=true;$u("qzView").hidden=false;
    qzOK=0;qzN=0;qzPend=null;$u("qzSc").textContent="Doğru: 0 / 0";qzBuild(0);qzNext();
  });
  $u("qzBack").addEventListener("click",function(){$u("qzView").hidden=true;$u("usListView").hidden=false;});
  $u("qzNext").addEventListener("click",qzNext);
  $u("qzSnd").addEventListener("click",qzPlay);
  Array.prototype.forEach.call($u("qzMode").querySelectorAll("button"),function(x,i){
    x.addEventListener("click",function(){
      Array.prototype.forEach.call($u("qzMode").querySelectorAll("button"),function(y){y.setAttribute("aria-pressed",y===x?"true":"false");});
      qzMode=i;
      if(qzA&&!qzDone)qzDraw();else if(qzA){$u("qzSnd").hidden=qzMode!==0;$u("qzWrap").hidden=qzMode!==1;if(qzMode===1)usNotate($u("qzSvg"),qzA,qzA.m);}
    });
  });

  /* ===== Dersler ===== */
  var LSK=[
   {t:"Kademe 1 · Ritim ve zaman",kind:"usul",L:[
    {id:"1-1",t:"Vuruş ve sayma",txt:["Müzik düzenli vuruşlarla ilerler. Bu eşit aralıklı vuruşların her birine zaman denir. Metronom, zamanı eşit aralıkla duyuran araçtır.","Aşağıdaki örnekte dört eşit zaman var. Dinlerken 1-2-3-4 diye sayın."],
     demo:[{l:"Dört eşit zaman",z:4,m:4,p:"Tek:1- Tek:1- Tek:1- Tek:1-"}],
     q:[{t:"Müzikte düzenli vuruşların her birine ne denir?",o:["Zaman","Makam","Perde","Usul adı"],a:0},
        {t:"Metronom ne işe yarar?",o:["Sesin perdesini bulur","Zamanı eşit aralıkla duyurur","Notayı yazar","Makamı belirler"],a:1},
        {t:"Dinlediğiniz kalıpta kaç eşit zaman vardı?",o:["2","3","4","6"],a:2,pd:{z:4,m:4,p:"Tek:1- Tek:1- Tek:1- Tek:1-"}}]},
    {id:"1-2",t:"Kuvvetli ve zayıf vuruş",txt:["Kudümde iki ana vuruş vardır. Düm kalın, derin ve kuvvetli sesli vuruştur. Tek ise ince ve zayıf sesli vuruştur.","Usul, Düm ve Tek vuruşlarının belli bir düzenle dizilmesidir. Aşağıda Düm ve Tek'in sırayla çalındığı bir kalıp var."],
     demo:[{l:"Düm Tek Tek",z:3,m:4,p:"Düm:1+ Tek:1- Tek:1-"}],
     q:[{t:"Kuvvetli ve kalın sesli kudüm vuruşunun adı nedir?",o:["Tek","Düm","Ke","Hek"],a:1},
        {t:"Hangisi zayıf vuruştur?",o:["Düm","Tek","İkisi de kuvvetli","İkisi de zayıf"],a:1},
        {t:"Dinlediğiniz kalıp hangisiyle başlıyor?",o:["Zayıf vuruşla","Kuvvetli vuruşla","Sessizlikle","Fark edilmiyor"],a:1,pd:{z:3,m:4,p:"Düm:1+ Tek:1- Tek:1-"}}]},
    {id:"1-3",t:"Uzun ve kısa vuruş, ölçü",txt:["Bir vuruş 1 zaman sürebilir, 2 zaman da sürebilir. Uzun vuruşta ses daha uzun beklenir. Yazıda Düm:2 demek, Düm'ün 2 zaman sürdüğü anlamına gelir.","Bir usulün zaman sayısı, içindeki vuruşların sürelerinin toplamıdır. Örneğin Düm:2 Te:1 Ke:1 toplam 4 zamandır. Bu, 4 zamanlı Sofyan usulüdür.","Usulün başındaki iki sayı ölçüyü verir. Üstteki sayı zaman sayısıdır, alttaki sayı ise zaman sayma birimidir (4 ya da 8)."],
     demo:[{u:"Nim Sofyan",l:"2 zamanlı: Nim Sofyan"},{u:"Semai",l:"3 zamanlı: Semai"},{u:"Sofyan",l:"4 zamanlı: Sofyan"}],
     q:[{t:"Düm:2 Te:1 Ke:1 kalıbı kaç zamanlıdır?",o:["2","3","4","5"],a:2},
        {t:"Düm:1 Tek:1 Tek:1 kalıbı kaç zamanlıdır?",o:["2","3","4","6"],a:1},
        {t:"Dinlediğiniz usul kaç zamanlı?",o:["2","3","4","5"],a:1,pu:"Semai"},
        {t:"Dinlediğiniz usul kaç zamanlı?",o:["2","3","4","5"],a:2,pu:"Sofyan"}]},
    {id:"1-4",t:"Usul yazısı",txt:["Usul yazısında iki yatay çizgi vardır. Üstteki çizgi sağ eli, alttaki çizgi sol eli gösterir. Düm üst çizgide yazılır. Tek ise alt çizgide yazılır.","Nota başının yanındaki + işareti kuvvetli, ' orta, − ise zayıf vuruşu gösterir. Notanın şekli süreyi belirler: uzun vuruşun başı içi boş yazılır."],
     demo:[{u:"Sofyan",l:"Sofyan, 4 zaman"}],
     q:[{t:"Usul yazısında üst çizgi hangi eli gösterir?",o:["Sol el","Sağ el","Her iki eli","Hiçbirini"],a:1},
        {t:"Tek hangi çizgide yazılır?",o:["Üst çizgide","Alt çizgide","Çizgi dışında","Ortada"],a:1},
        {t:"Bu yazı hangi usula aittir?",o:["Nim Sofyan","Semai","Sofyan","Aksak"],a:2,su:"Sofyan"},
        {t:"Nota başının yanındaki − işareti ne demektir?",o:["Kuvvetli vuruş","Orta vuruş","Zayıf vuruş","Sessizlik"],a:2}]},
    {id:"1-T",t:"Kademe 1 testi",test:true,txt:["Bu test kademe 1'in tüm konularını sorar. Geçmek için en az %70 gerekir."],
     gen:{names:["Nim Sofyan","Semai","Sofyan"],n:6}}
   ]},
   {t:"Kademe 2 · Küçük usuller",kind:"usul",L:[
    {id:"2-1",t:"2, 3 ve 4 zamanlı usuller",txt:["Nim Sofyan, Semai ve Sofyan en kısa usullerdir. Her birini dinleyip yazısına bakın.","Nim Sofyan: Düm Tek. Semai: Düm Tek Tek. Sofyan: Düm 2 zaman, Te, Ke. Bu üç usulü ayırt edebilmek sonraki usullerin temelidir."],
     names:["Nim Sofyan","Semai","Sofyan"]},
    {id:"2-2",t:"5 ve 6 zamanlı usuller",txt:["Türk Aksağı ve Zafer 5 zamanlıdır. Yürük Semai 6 zamanlıdır. Bu usuller aksak gruplara bölünür (örneğin 2+3)."],
     names:["Türk Aksağı","Zafer","Yürük Semai"]},
    {id:"2-3",t:"7 ve 8 zamanlı usuller",txt:["Devr-i Hindî 7 zamanlıdır. Düyek ve Müsemmen 8 zamanlıdır. Düyek, Türk müziğinin en çok kullanılan usullerinden biridir."],
     names:["Devr-i Hindî","Düyek","Müsemmen"]},
    {id:"2-4",t:"9 ve 10 zamanlı usuller",txt:["Aksak ve Evfer 9 zamanlıdır. Aksak Semai ve Ceng-i Harbi 10 zamanlıdır. Bu usuller daha uzun olduğu için gruplara ayırarak sayın."],
     names:["Aksak","Evfer","Aksak Semai","Ceng-i Harbi"]},
    {id:"2-T",t:"Kademe 2 testi",test:true,txt:["Bu test kademe 2'deki tüm usullerden sorar. Geçmek için en az %70 gerekir."],
     gen:{names:["Nim Sofyan","Semai","Sofyan","Türk Aksağı","Zafer","Yürük Semai","Devr-i Hindî","Düyek","Müsemmen","Aksak","Evfer","Aksak Semai","Ceng-i Harbi"],n:8}}
   ]},
   {t:"Kademe 3 · Velvele ve kudüm tekniği",kind:"usul",L:[
    {id:"3-1",t:"Velvele: Düm ve Tek bölünür",txt:["Velvele, usulün ana kalıbındaki uzun vuruşların kısa vuruşlara bölünerek çalınmasıdır. Zaman sayısı değişmez, yalnızca vuruşlar sıklaşır.","Sofyan'ın ana kalıbı Düm:2 Te:1 Ke:1'dir. Velvelede Düm:2, Düm:1 Te:½ Ke:½ olur. Te:1 Ke:1 ise Tek:1 Kâ:1 olur. İki kalıp da 4 zamandır.","Te, Tek gibi ilk hece vuruşları sağ zahmeyle; Ke ve Kâ gibi ikinci hece vuruşları sol zahmeyle çalınır."],
     demo:[{l:"Sofyan, ana kalıp",z:4,m:4,p:"Düm:2+ Te:1- Ke:1-",kud:1},{l:"Sofyan, velvele",z:4,m:4,p:"Düm:1+ Te:.5- Ke:.5- Tek:1- Kâ:1-",kud:1}],
     q:[{t:"Sofyan velvelesi kaç zamanlıdır?",o:["2","3","4","8"],a:2},
        {t:"Velvelede ne değişir?",o:["Zaman sayısı artar","Uzun vuruşlar kısa vuruşlara bölünür","Usul değişir","Düm kalkar"],a:1},
        {t:"Te hangi zahmeyle çalınır?",o:["Sağ zahme","Sol zahme","İki zahme birlikte","Fark etmez"],a:0},
        {t:"Ke hangi zahmeyle çalınır?",o:["Sağ zahme","Sol zahme","İki zahme birlikte","Fark etmez"],a:1}]},
    {id:"3-2",t:"Dü ve Me, hangi el hangi kudüme vurur",txt:["Kudüm iki kudümden oluşur. Sağ kudüme Düm ve Dü vurulur. Sol kudüme ise Te, Tek, Ke, Kâ ve Me vurulur.","Sağ zahme Düm ve Dü'de sağ kudüme vurur. Te ve Tek'te ise sağ zahme sol kudüme gider. Sol zahme Ke, Kâ ve Me vuruşlarını sol kudümde çalar ve hiçbir zaman sağ kudüme gitmez.","Animasyonda iki zahmeyi izleyin. Sonraki vuruş sol kudümdeyse iki zahme de sol kudümün üstünde hazır bekler."],
     demo:[{l:"Düyek, velvele (8/8)",z:8,m:8,p:"Düm:1+ Te:.5- Ke:.5- Tek:1- Kâ:1- Dü:.5' Me:.5- Düm:1' Hek:1- Te:.5- Ke:.5-",kud:1}],
     q:[{t:"Düm hangi kudüme vurulur?",o:["Sağ kudüme","Sol kudüme","İkisine birden","Kenara"],a:0},
        {t:"Te'yi sağ zahme hangi kudüme vurur?",o:["Sağ kudüme","Sol kudüme","Yere","İki kudüme"],a:1},
        {t:"Sol zahme hangi kudüme hiçbir zaman gitmez?",o:["Sağ kudüme","Sol kudüme","Hiçbirine","Her ikisine"],a:0},
        {t:"Me hangi zahmeyle çalınır?",o:["Sağ zahme","Sol zahme","İki zahme","Elle"],a:1}]},
    {id:"3-3",t:"Ta, Hek ve çift zahme",txt:["Ta ve Hek, büyük usullerde Düm ve Tek yerine gelen uzun (genellikle 2 zamanlık) vuruşlardır. Ta üst çizgide, sağ el tarafında yazılır.","Hek'te iki zahme birlikte sol kudüme iner. Animasyonda Hek vuruşunda iki zahmenin birlikte sol kudümde olduğunu görün.","Nim Çember (12 zaman) bu vuruşları içerir: Düm:2 Te:1 Ke:1 Düm:2 Ta:2 Hek:2 Te:1 Ke:1."],
     demo:[{l:"Nim Çember, ana kalıp",z:12,m:8,p:"Düm:2+ Te:1- Ke:1- Düm:2' Ta:2' Hek:2- Te:1- Ke:1-",kud:1},{l:"Nim Çember, velvele",z:12,m:8,p:"Düm:2+ Te:1- Ke:1- Düm:1' Tek:1- Dü:.5' Me:.5- Düm:1' Hek:2- Te:1- Ke:1-",kud:1}],
     q:[{t:"Hek vuruşunda zahmeler nasıl çalışır?",o:["Yalnız sağ zahme","Yalnız sol zahme","İki zahme birlikte, sol kudüme","İki zahme birlikte, sağ kudüme"],a:2},
        {t:"Ta ve Hek hangi vuruşların yerine gelir?",o:["Düm ve Tek","Te ve Ke","Ke ve Kâ","Hiçbirinin"],a:0},
        {t:"Nim Çember kaç zamanlıdır?",o:["8","10","12","16"],a:2}]},
    {id:"3-4",t:"Velveleli çalma ve vurgu işaretleri",txt:["Vurgu işaretleri, vuruşun ne kadar güçlü çalınacağını gösterir. + kuvvetli, ' orta, − zayıf anlamına gelir.","Genel kural şudur: kalıbın başındaki Düm kuvvetli (+) çalınır. Diğer Düm, Dü ve Ta orta (') çalınır. Tek, Te, Ke, Kâ, Me ve Hek zayıf (−) çalınır.","Aşağıda Düyek velvelesini vurgularıyla dinleyin: ilk Düm daha güçlü duyulmalı."],
     demo:[{l:"Düyek, velvele ve vurgular",z:8,m:8,p:"Düm:1+ Te:.5- Ke:.5- Tek:1- Kâ:1- Dü:.5' Me:.5- Düm:1' Hek:1- Te:.5- Ke:.5-",kud:1}],
     q:[{t:"+ işareti ne anlama gelir?",o:["Zayıf vuruş","Orta vuruş","Kuvvetli vuruş","Sessizlik"],a:2},
        {t:"− işareti ne anlama gelir?",o:["Zayıf vuruş","Orta vuruş","Kuvvetli vuruş","Uzatma"],a:0},
        {t:"Kalıbın başındaki Düm hangi vurguyla çalınır?",o:["Zayıf","Orta","Kuvvetli","Vurgusuz"],a:2},
        {t:"Düyek velvelesi kaç zamanlıdır?",o:["4","6","8","10"],a:2}]},
    {id:"3-T",t:"Kademe 3 testi",test:true,txt:["Bu test kademe 3'ün tüm konularından 8 soru sorar. Geçmek için en az %70 gerekir."],pool:["3-1","3-2","3-3","3-4"],n:8}
   ]},
   {t:"Kademe 4 · Büyük usuller",kind:"usul",soon:["12–15 zamanlı usuller","16 zamanlı usuller","20–28 zamanlı usuller","32–88 zamanlı usuller"]},
   {t:"Kademe 0 · Porteyi tanıyalım",kind:"nota",L:[
    {id:"6-1",t:"Porte, çizgi ve aralık",ex:"tap",ng:function(){return lsNg61();},
     txt:["Notalar, porte denen beş çizgili alana yazılır. Çizgiler alttan yukarı sayılır: 1., 2., 3., 4. ve 5. çizgi. Çizgilerin arasındaki dört boşluğa aralık denir; aralıklar da alttan yukarı sayılır.","Notanın porte üzerindeki yüksekliği sesin inceliğini belirler. Nota yukarı çıktıkça ses incelir, aşağı indikçe kalınlaşır.","Portenin başındaki Sol anahtarının kıvrımı 2. çizgiyi sarar. Bu çizgideki notanın Sol olduğunu gösterir.","Porteye sığmayan sesler için ek çizgi kullanılır. Portenin hemen altındaki ek çizgide Do vardır.","Aşağıdaki porteye dokunun: nota yerleşir, adı ve yeri yazılır, sesi çalar."]},
    {id:"6-2",t:"Do, Re, Mi… Si sesleri",ex:"scale",ng:function(){return lsNg62();},
     txt:["Yedi ses adı sırayla şöyledir: Do, Re, Mi, Fa, Sol, La, Si. Sonra Do yeniden gelir; bu Do, ilk Do'nun bir oktav üstüdür.","Çizgilere alttan yukarı Mi, Sol, Si, Re, Fa yazılır. Aralıklara alttan yukarı Fa, La, Do, Mi yazılır.","Aşağıdaki düğmeyle Do'dan sekiz sesi dinleyin. Notalar yukarı çıktıkça sesin inceldiğine dikkat edin."]},
    {id:"6-3",t:"Ölçüyü dolduralım",ng:function(){return lsNg63();},
     txt:["Sofyan usulünde bir ölçü 4 zamandır. Ölçüdeki notaların zamanlarının toplamı 4 olmalıdır.","Bütün nota 4, ikilik 2, dörtlük 1, sekizlik ½ zamandır. Noktalı nota yarısı kadar uzar: noktalı dörtlük 1½, noktalı ikilik 3 zamandır.","Her soruda ölçünün eksik notasını seçerek ölçüyü tamamlayın."]}
   ]},
   {t:"Kademe 1 · Nota öğrenme",kind:"nota",L:[
    {id:"5-1",t:"Nota değerleri",txt:["Bir nota üç parçadan oluşur: nota başı, sap ve bayrak. Notanın biçimi, kaç zaman süreceğini gösterir.","Bütün nota 4 zaman sürer: içi boştur, sapı yoktur. İkilik nota 2 zamandır: içi boş ve saplıdır. Dörtlük nota 1 zamandır: içi dolu ve saplıdır. Sekizlik nota ½ zamandır: bir bayrağı vardır. Onaltılık nota ¼ zamandır: iki bayrağı vardır.","Notanın yanındaki nokta, notanın süresini yarısı kadar uzatır. Noktalı dörtlük 1 + ½ = 1½ zamandır.","Aşağıdaki örneklerde yalnızca nota biçimlerine bakın. Zaman sayısı hep 4'tür."],
     demo:[{l:"Bütün nota (4 zaman)",z:4,m:4,p:"Düm:4"},{l:"İki ikilik nota (2 + 2)",z:4,m:4,p:"Düm:2 Düm:2"},{l:"Dört dörtlük nota (1+1+1+1)",z:4,m:4,p:"Düm:1 Düm:1 Düm:1 Düm:1"},{l:"Sekizlik notalar (½ ×8)",z:4,m:4,p:"Düm:.5 Düm:.5 Düm:.5 Düm:.5 Düm:.5 Düm:.5 Düm:.5 Düm:.5"},{l:"Noktalı dörtlük + sekizlik + ikilik",z:4,m:4,p:"Düm:1.5 Düm:.5 Düm:2"}],
     q:[{t:"İçi boş ve saplı nota kaç zamandır?",o:["1","2","4","½"],a:1},
        {t:"Bir bayraklı (sekizlik) nota kaç zamandır?",o:["¼","½","1","2"],a:1},
        {t:"Noktalı dörtlük nota kaç zamandır?",o:["1","1½","2","2½"],a:1},
        {t:"Bütün nota kaç zaman sürer?",o:["1","2","3","4"],a:3},
        {t:"İki bayraklı nota kaç zamandır?",o:["¼","½","1","2"],a:0}]},
    {id:"5-2",t:"Ses adları",txt:["Türk müziğinde sesler Batı müziğindeki do, re, mi gibi adlarla değil, kendi adlarıyla anılır.","Çargâh (Do), Nevâ (Re), Hüseynî (Mi), Acem (Fa), Rast (Sol), Dügâh (La), Segâh (Si). Bu program karar perdesi listesinde de bu adları kullanır.","Bir eserin bittiği ve çevresinde dolaştığı ana sese karar perdesi denir. Karar perdesini, eserin makamı belirler."],
     q:[{t:"Do sesinin Türk müziğindeki adı nedir?",o:["Rast","Çargâh","Dügâh","Nevâ"],a:1},
        {t:"Rast hangi sesin adıdır?",o:["Do","Re","Mi","Sol"],a:3},
        {t:"La sesinin adı nedir?",o:["Dügâh","Segâh","Nevâ","Acem"],a:0},
        {t:"Re sesinin adı nedir?",o:["Hüseynî","Nevâ","Acem","Çargâh"],a:1},
        {t:"Karar perdesi nedir?",o:["Eserin ilk sesi","Eserin bittiği ve dolaştığı ana ses","En tiz ses","Usulün adı"],a:1}]},
    {id:"5-3",t:"Koma işaretleri",txt:["Türk müziğinde sesler arasındaki küçük farklar koma ile ölçülür. Bir tam ses 9 koma, bir oktav 53 koma kabul edilir.","Diyez bir sesi tizleştirir, bemol pesleştirir. Bu programda 1 koma, 4 koma (bakiye) ve 5 koma (küçük mücenneb) işaretleri kullanılır.","Koma işaretleri Arel-Ezgi-Uzdilek sistemine yakın çizilir. Aynı notada diyez ya da bemol değişimi, o sesi koma kadar tiz ya da pes yapar."],
     q:[{t:"Bir tam ses kaç komadır?",o:["4","5","9","53"],a:2},
        {t:"Bakiye kaç komadır?",o:["1","4","5","9"],a:1},
        {t:"Küçük mücenneb kaç komadır?",o:["1","4","5","9"],a:2},
        {t:"Diyez sesi nasıl değiştirir?",o:["Pesleştirir","Tizleştirir","Uzatır","Susturur"],a:1},
        {t:"Bir oktav kaç komadır?",o:["12","24","53","100"],a:2}]},
    {id:"5-4",t:"Makam ve nota yazma",txt:["Makam, belirli sesler, bir karar sesi ve bir seyir (ilerleyiş) düzenidir. Yazım sekmesinde makamı, usulü ve karar perdesini seçersiniz.","Porteye dokunarak nota eklenir. Her notanın süresini ve gerekirse koma işaretini seçersiniz.","Çargâh makamının karar sesi Çargâh (Do) perdesidir. Rast makamının karar sesi ise Rast (Sol) perdesidir."],
     q:[{t:"Yazım sekmesinde nota nasıl eklenir?",o:["Porteye dokunarak","Yalnızca JSON yazarak","Ses dosyası yükleyerek","Usul seçerek"],a:0},
        {t:"Çargâh makamının karar perdesi hangisidir?",o:["Çargâh (Do)","Rast (Sol)","Dügâh (La)","Segâh (Si)"],a:0},
        {t:"Rast makamının karar perdesi hangisidir?",o:["Çargâh (Do)","Rast (Sol)","Dügâh (La)","Nevâ (Re)"],a:1},
        {t:"Makamı belirleyen unsurlardan hangisi doğrudur?",o:["Karar sesi ve seyir","Yalnız tempo","Yalnız usul","Yalnız güfte"],a:0}]},
    {id:"5-5",t:"Usulle nota birlikte",txt:["Bir eser ölçülere bölünür. Her ölçüdeki nota değerlerinin toplamı, usulün zaman sayısına eşit olmalıdır.","Örneğin 4 zamanlı Sofyan'da bir ikilik ile iki dörtlük bir ölçüyü doldurur: 2 + 1 + 1 = 4.","3 zamanlı Semai'de bir ikilik ile bir dörtlük ölçüyü doldurur: 2 + 1 = 3."],
     demo:[{u:"Sofyan",l:"Sofyan: bir ölçü 4 zaman"},{u:"Semai",l:"Semai: bir ölçü 3 zaman"}],
     q:[{t:"Semai'nin (3 zaman) bir ölçüsünü hangisi tam doldurur?",o:["İkilik + dörtlük","İkilik + ikilik","Dörtlük + dörtlük","Bütün nota"],a:0},
        {t:"Sofyan'ın (4 zaman) bir ölçüsünü hangisi tam doldurur?",o:["Dörtlük + dörtlük","Bütün nota","İkilik + dörtlük","Üç dörtlük"],a:1},
        {t:"Nim Sofyan'ın (2 zaman) bir ölçüsünü hangisi tam doldurur?",o:["Bütün nota","İkilik nota","Üç dörtlük","İkilik + dörtlük"],a:1},
        {t:"Noktalı dörtlük + sekizlik kaç zamandır?",o:["1","1½","2","3"],a:2}]},
    {id:"5-T",t:"Nota kademe 1 testi",test:true,txt:["Bu test nota kademe 1’in tüm konularından 8 soru sorar. Geçmek için en az %70 gerekir."],pool:["5-1","5-2","5-3","5-4","5-5"],n:8}
   ]},
   /* ==[ÖZELLİK: Türk perde adları dersi · Claude]== */
   {t:"Kademe 2 · Türk perde adları",kind:"nota",L:[
    {id:"7-1",t:"Perdelerin adları",ex:"tr",ng:function(){return lsNg71();},
     txt:["Türk müziğinde her perdenin kendi adı vardır. Bu derste Arel-Ezgi-Uzdilek sistemi ve Mansur ahengi kullanılır: Dügâh = La, 440 Hz. Sol perdesine Rast denir.","Sol anahtarlı porteyi okurken sesler alttan yukarı şöyle adlanır: Re (Yegâh), Mi (Hüseynî Aşîrân), Fa (Acem Aşîrân), Sol (Rast), La (Dügâh), Si (Bûselik), Do (Çargâh), Re (Nevâ), Mi (Hüseynî), Fa (Acem), Sol (Gerdâniye), La (Muhayyer).","Alt oktavdaki Hüseynî ve Acem'e Aşîrân eki gelir. Kaba bir oktav pes, tiz bir oktav tiz demektir. Portenin altındaki ek çizgideki Do'ya Kaba Çargâh denir.","Ahenk değişirse perdelerin yüksekliği değişir, ama adlar Dügâh'a göre aynı kalır. Adlar ve Hz değerleri, Can Akkoç'un “Geleneksel Türk Musikîsinde Bölgesel Iskalalar” makalesindeki Arel-Ezgi-Uzdilek tablosuna dayanır.","Aşağıdaki porteye dokunun: notanın Do-Si adı, Türk adı ve yeri görünür; sesi çalar."]},
    {id:"7-2",t:"Koma işaretleri ve ses",ex:"kom",ng:function(){return lsNg72();},
     txt:["Türk müziğinde oktav 53 koma sayılır. Tam ses 9 komadır; Mi–Fa ve Si–Do yarım sestir ve 4 komadır. 1 koma yaklaşık 22,6 sent eder.","Koma işaretleri bir notayı küçük adımlarla değiştirir: 1 koma, bakiye 4 koma, küçük mücenneb 5 koma. Bakiye diyez ve küçük mücenneb bemol, Batı müziğindeki ♯ ve ♭ gibi yazılır; AEU'da ♯ 4, ♭ 5 komadır.","Segâh, Si'nin 1 koma pesidir (Si koma bemol). Dik Kürdî Si bakiye bemoldür (4 koma pes). Kürdî Si küçük mücenneb bemoldür (5 koma pes).","Düğmelere basarak bu seslerin farkını dinleyin."]}
   ]},
   /* ==[/ÖZELLİK: Türk perde adları dersi]== */
   {t:"Kademe 1 · Makam, durak ve donanım",kind:"makam",L:[
    {id:"m1-1",t:"Makam nedir",txt:["Makam, Türk müziğinde bir ezginin hangi seslerle ve hangi yoldan ilerleyeceğini belirleyen düzendir.","Her makamın bir dizisi, bir durağı (ezginin bittiği ana ses) ve bir seyri (ezginin ilerleyiş yolu) vardır.","Bu kademede durağı ve donanımı öğreneceksiniz. Dizi ve seyir sonraki kademelerde gelecek."],
     q:[{t:"Ezginin bittiği ana sese ne denir?",o:["Durak (karar)","Usul","Velvele","Zaman"],a:0},
        {t:"Makamın ezgide ilerleyiş yoluna ne denir?",o:["Seyir","Donanım","Zahme","Ölçü"],a:0},
        {t:"Aşağıdakilerden hangisi makamı belirleyen unsurlardandır?",o:["Durak ve seyir","Yalnız tempo","Yalnız güfte","Yalnız kudüm"],a:0}]},
    {id:"m1-2",t:"Durak (karar sesi)",mk:"durak",txt:["Durak, ezginin sonunda kalınan ana sestir. Karar da denir.","Örnekler: Rast makamının durağı Rast (Sol), Uşşak makamının durağı Dügâh (La), Çargâh makamının durağı Çargâh (Do).","Makam sekmesinde her makamın durağı ve donanımı yazılıdır. Önce oraya bakıp sonra soruları yanıtlayabilirsiniz. Bilgiler o sekmedeki listeye dayanır; nazariyat danışmanı onayı bekliyor."],
     q:[{t:"Rast makamının durağı hangisidir?",o:["Rast (Sol)","Dügâh (La)","Çargâh (Do)","Segâh (Si)"],a:0},
        {t:"Uşşak makamının durağı hangisidir?",o:["Rast (Sol)","Dügâh (La)","Çargâh (Do)","Nevâ (Re)"],a:1},
        {t:"Çargâh makamının durağı hangisidir?",o:["Dügâh (La)","Rast (Sol)","Çargâh (Do)","Acem (Fa)"],a:2}]},
    {id:"m1-3",t:"Donanım",mk:"donanim",txt:["Donanım, makamın seslerini her notada tekrar yazmamak için porte başında bir kez yazılan işaretlerdir.","Çargâh ve Bûselik donanımsızdır. Uşşak'ta tek işaret vardır: Si koma bemolü. Rast'ta iki işaret vardır: Fa diyezi ve Si koma bemolü.","Makam sekmesinden her makamın donanımını görebilirsiniz."],
     q:[{t:"Hangi makam donanımsızdır?",o:["Çargâh","Rast","Uşşak","Hicaz"],a:0},
        {t:"Uşşak makamının donanımında kaç işaret vardır?",o:["0","1","2","3"],a:1},
        {t:"Rast makamının donanımında kaç işaret vardır?",o:["0","1","2","3"],a:2}]},
    {id:"m1-T",t:"Makam kademe 1 testi",test:true,txt:["Bu test makam kademe 1'in tüm konularından 8 soru sorar. Geçmek için en az %70 gerekir."],pool:["m1-1","m1-2","m1-3"],n:8}
   ]},
   {t:"Kademe 2 · Dizi, güçlü ve seyir",kind:"makam",soon:["Dizi ve çeşniler","Güçlü ve yeden","Seyir: çıkıcı, inici, çıkıcı-inici","Rast makamı","Uşşak makamı","Hicaz makamı","Makam kademe 2 testi"]}
  ];
  LSK.forEach(function(k){(k.L||[]).forEach(function(l){l.kind=k.kind;});});
  var lsD={},lsC=null,lsLoadOK=false;
  try{lsD=JSON.parse(localStorage.getItem("nd-ders-v1"))||{};}catch(e){lsD={};}
  var NC={on:false,teacher:false,uid:null,db:null,user:null,asg:null,pg:null,pgs:{},asgs:{},prof:{},sel:null,edit:{},last:{}};
  function ndArm(b,msg){if(b.getAttribute("data-arm")==="1"){b.removeAttribute("data-arm");if(b._t0)b.textContent=b._t0;return true;}
    b._t0=b.textContent;b.setAttribute("data-arm","1");b.textContent=msg;
    setTimeout(function(){if(b.getAttribute("data-arm")==="1"){b.removeAttribute("data-arm");b.textContent=b._t0;}},4000);return false;}
  function lsSave(){try{localStorage.setItem("nd-ders-v1",JSON.stringify(lsD));}catch(e){}}
  function lsUl(n){var r=null;UL.forEach(function(u){if(u.name===n)r=u;});return r;}
  function lsObj(d){
    var p;
    if(d.u)return lsUl(d.u);
    p=usParse(d.p,d.z);if(p.err)return null;
    return {name:d.l,z:d.z,m:d.m,b:p.b};
  }
  var lsTm=[],lsKudEl=document.getElementById("usKud"),lsKudP=lsKudEl.parentNode,lsKudN=lsKudEl.nextSibling;
  function lsKudBack(){if(lsKudEl.parentNode!==lsKudP)lsKudP.insertBefore(lsKudEl,lsKudN);}
  function lsSound(u,host){
    if(!u)return;
    var c=usAx(),spz=60/110,t=c.currentTime+.1,k,e0=t;
    lsTm.forEach(clearTimeout);lsTm=[];
    if(host){host.appendChild(lsKudEl);kudReset();}
    for(k=0;k<2;k++)u.b.forEach(function(b,i){
      usHit(usInst,b,t);
      if(host)(function(b,i,dt){lsTm.push(setTimeout(function(){kudHit(b,u.b,i);},Math.max(0,dt*1000)));})(b,i,t-c.currentTime);
      t+=b.w*spz;
    });
  }
  function lsDone(id){return !!lsD[id];}
  function lsKind(){return location.hash==="#notadersleri"?"nota":(location.hash==="#makamdersleri"?"makam":"usul");}
  function lsAll(kd){var a=[];LSK.forEach(function(k){if(kd&&k.kind!==kd)return;(k.L||[]).forEach(function(l){l.kind=k.kind;a.push(l);});});return a;}
  function lsAsg(l){return !!(NC.asg&&NC.asg.lessons&&NC.asg.lessons.indexOf(l.id)>=0);}
  /* ==[ÖZELLİK: tüm dersleri aç · Claude]== */
  var lsFree=false;try{lsFree=localStorage.getItem("nd-ders-acik")==="1";}catch(e){}
  function lsFreeOn(){return lsFree&&(!NC.on||NC.teacher);}
  /* ==[/ÖZELLİK: tüm dersleri aç]== */
  function lsOpen(l){if(lsFreeOn())return true;if(lsDone(l.id))return true;if(NC.on&&NC.teacher)return true;if(NC.on){if(!lsAsg(l))return false;var q=lsAll(l.kind).filter(lsAsg),k=q.indexOf(l),m;for(m=0;m<k;m++)if(!lsDone(q[m].id))return false;return true;}var a=lsAll(l.kind),i=a.indexOf(l),j;for(j=0;j<i;j++)if(!lsDone(a[j].id))return false;return true;}
  function lsHome(){
    var box=$u("lsList"),kd=lsKind();box.innerHTML="";clSt();
    /* ==[ÖZELLİK: tüm dersleri aç · Claude]== */
    (function(){var fc=$u("lsFree"),fw=$u("lsFreeW");if(!fc)return;fw.hidden=!!(NC.on&&!NC.teacher);fc.checked=lsFree;fc.onchange=function(){lsFree=fc.checked;try{localStorage.setItem("nd-ders-acik",lsFree?"1":"0");}catch(e){}lsHome();};})();
    /* ==[/ÖZELLİK: tüm dersleri aç]== */
    $u("h-dersler").textContent="Dersler";Array.prototype.forEach.call($u("dTabs").children,function(a){a.setAttribute("aria-selected",a.getAttribute("data-k")===kd?"true":"false");});
    $u("lsLead").textContent=(kd==="nota"?"Notayı":(kd==="makam"?"Makamı":"Usulü"))+" adım adım öğrenin. Her ders kısa bir anlatım, dinleme ve sorulardan oluşur. Bir ders, en az %70 doğru yapılınca tamamlanır ve sıradaki ders açılır.";
    LSK.forEach(function(k){
      if(k.kind!==kd)return;
      var d=el("div","panel","");d.style.marginBottom="12px";
      d.appendChild(el("h2","sub",k.t));
      if(k.soon){
        d.appendChild(el("p","note","Hazırlanıyor. Planlanan dersler:"));
        var ul=el("ul","note","");k.soon.forEach(function(x){ul.appendChild(el("li","",x));});d.appendChild(ul);
        box.appendChild(d);return;
      }
      k.L.forEach(function(l){
        var gl=ndGuest()&&lsAll(l.kind).indexOf(l)>=5,open=!gl&&lsOpen(l),b=el("button","uitem","");b.type="button";
        b.style.cssText="display:flex;justify-content:space-between;align-items:center;width:100%;margin-bottom:6px;text-align:left";
        b.appendChild(el("b","",(l.test?"★ ":"")+l.t));
        b.appendChild(el("small","",lsDone(l.id)?"✓ Tamamlandı ("+lsD[l.id]+")":(gl?"🔒 Üyelere özel":(open?"Başla":(NC.on&&!NC.teacher&&!lsAsg(l)?"Atanmadı":"Kilitli")))));
        b.disabled=!open&&!gl;if(!open)b.style.opacity=".55";
        b.addEventListener("click",function(){if(gl){ndGate("İlk 5 dersten sonrası üyelere açıktır. Üyelik ücretsizdir.","ders-kilit");return;}lsShow(l);});
        d.appendChild(b);
      });
      box.appendChild(d);
    });
  }
