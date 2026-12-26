  /* ==[ÖZELLİK: yapay zekâ ile PDF/resimden nota + güfte aktarma (Gemini) · Claude]== */
  /* Sayfalar tarayıcıda resme çevrilir (pdf.js), kullanıcının kendi Google AI Studio anahtarıyla Gemini’ye gönderilir;
     gelen JSON (nota, süre, arıza, hece) uygulamanın nota yapısına çevrilir. Anahtar yalnızca bu tarayıcıda saklanır. */
  (function(){
    var $=function(i){return document.getElementById(i);},KEY="nd-gemini-key",MODK="nd-gemini-model",
        PDFJS="https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js",PDFW="https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js",
        API="https://generativelanguage.googleapis.com/v1beta/",pdfDoc=null,imgFile=null,running=false,cancel=false;
    if(!$("aiBox"))return;
    function ls(k,v){try{if(v===undefined)return localStorage.getItem(k)||"";if(v)localStorage.setItem(k,v);else localStorage.removeItem(k);}catch(e){}return "";}
    function say(t){$("aiMsg").textContent=t;}
    function logl(t){var l=$("aiLog");l.textContent+=(l.textContent?"\n":"")+t;l.scrollTop=l.scrollHeight;}
    var KI=[].slice.call(document.querySelectorAll("#aiKeys .aiK"));
    function keyVals(){return KI.map(function(i){return i.value.trim();}).filter(Boolean);}
    function keyShow(){var n=0;KI.forEach(function(i,k){if(i.value.trim())n=k;});KI.forEach(function(i,k){i.hidden=k>0&&k>n+(KI[n].value.trim()?0:0)&&!i._open&&k>n;});
      $("aiKeyAdd").hidden=KI.every(function(i){return !i.hidden;});}
    (ls(KEY)||"").split(/[\s,;]+/).filter(Boolean).slice(0,KI.length).forEach(function(v,k){KI[k].value=v;});
    $("aiMod").value=ls(MODK);keyShow();
    KI.forEach(function(i){i.addEventListener("change",function(){ls(KEY,keyVals().join(","));keyShow();});});
    $("aiKeyAdd").addEventListener("click",function(){var h=KI.filter(function(i){return i.hidden;})[0];if(h){h.hidden=false;h._open=1;h.focus();}$("aiKeyAdd").hidden=KI.every(function(i){return !i.hidden;});});
    $("aiMod").addEventListener("change",function(){ls(MODK,$("aiMod").value.trim());});

    function loadScript(src){return new Promise(function(ok,no){var s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=function(){no(new Error("Kütüphane yüklenemedi: "+src));};document.head.appendChild(s);});}
    function pdfLib(){
      if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
      return loadScript(PDFJS).then(function(){window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDFW;return window.pdfjsLib;});
    }
    $("aiFile").addEventListener("change",function(){
      var f=$("aiFile").files&&$("aiFile").files[0];pdfDoc=null;imgFile=null;$("aiGo").disabled=true;if(!f)return;
      if(/\.pdf$/i.test(f.name)||f.type==="application/pdf"){
        say("PDF açılıyor…");
        pdfLib().then(function(L){return f.arrayBuffer().then(function(b){return L.getDocument({data:b}).promise;});}).then(function(d){
          pdfDoc=d;$("aiTo").value=Math.min(d.numPages,+$("aiTo").value||d.numPages);$("aiFrom").value=1;$("aiTo").value=d.numPages;
          $("aiGo").disabled=false;say(f.name+": "+d.numPages+" sayfa. Sayfa aralığını ayarlayıp “Aktar”a basın.");
        }).catch(function(e){say("PDF açılamadı: "+(e&&e.message||e));});
      }else if(/^image\//.test(f.type)){imgFile=f;$("aiFrom").value=1;$("aiTo").value=1;$("aiGo").disabled=false;say("Resim hazır: "+f.name);}
      else say("PDF ya da resim (JPG/PNG) seçin.");
    });

    function pageData(n){
      if(imgFile){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){var s=String(r.result);ok({b64:s.split(",")[1],mime:imgFile.type,text:""});};r.onerror=no;r.readAsDataURL(imgFile);});}
      return pdfDoc.getPage(n).then(function(pg){
        var v0=pg.getViewport({scale:1}),sc=Math.min(3,2300/Math.max(v0.width,v0.height)),v=pg.getViewport({scale:sc}),cv=document.createElement("canvas");
        cv.width=Math.round(v.width);cv.height=Math.round(v.height);
        var cx=cv.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,cv.width,cv.height);
        return pg.render({canvasContext:cx,viewport:v}).promise.then(function(){
          return pg.getTextContent().then(function(tc){
            var rows={},ks;tc.items.forEach(function(it){var y=Math.round(it.transform[5]/4)*4;(rows[y]=rows[y]||[]).push(it);});
            ks=Object.keys(rows).map(Number).sort(function(a,b){return b-a;});
            var tx=ks.map(function(y){return rows[y].sort(function(a,b){return a.transform[4]-b.transform[4];}).map(function(i){return i.str;}).join(" ").replace(/\s+/g," ").trim();}).filter(Boolean).join("\n");
            return {b64:cv.toDataURL("image/jpeg",0.85).split(",")[1],mime:"image/jpeg",text:tx.slice(0,4000)};
          });
        });
      });
    }

    var SCHEMA={type:"OBJECT",properties:{
      title:{type:"STRING",nullable:true},composer:{type:"STRING",nullable:true},lyricist:{type:"STRING",nullable:true},form:{type:"STRING",nullable:true},
      makam:{type:"STRING",nullable:true},usul:{type:"STRING",nullable:true},timeNum:{type:"INTEGER",nullable:true},timeDen:{type:"INTEGER",nullable:true},
      keySig:{type:"ARRAY",items:{type:"OBJECT",properties:{s:{type:"STRING"},a:{type:"INTEGER"}},required:["s","a"]}},
      notes:{type:"ARRAY",items:{type:"OBJECT",properties:{
        s:{type:"STRING"},o:{type:"INTEGER"},a:{type:"INTEGER",nullable:true},d:{type:"STRING"},dot:{type:"INTEGER"},
        tie:{type:"BOOLEAN"},tr:{type:"BOOLEAN"},w:{type:"STRING",nullable:true},w2:{type:"STRING",nullable:true},w3:{type:"STRING",nullable:true},bar:{type:"BOOLEAN"},q:{type:"BOOLEAN"}},required:["s","d"]}}
    },required:["notes"]};

    function prompt(page,total,ctx,hint){
      return "Bu görüntü bir Türk müziği (makam) notası sayfasıdır ("+page+"/"+total+"). Sayfadaki ANA MELODİ portesini (en üstteki/şarkı ya da ney partisi; tek ses) soldan sağa, satır satır, her notayı atlamadan oku ve JSON olarak ver.\n"+
      "KURALLAR:\n"+
      "- Her nota/es için bir öğe: s = harf adı C D E F G A B (Do=C, Re=D, Mi=E, Fa=F, Sol=G, La=A, Si=B); es için s=\"R\". o = oktav (sol anahtarı yazıldığı gibi; orta Do = C4, ikinci çizgi Sol = G4). \n"+
      "- a = bu notanın YANINDA YAZILI arıza işareti, KOMA cinsinden tamsayı: koma diyez +1, bakiye diyez +4, küçük mücenneb diyez +5, büyük mücenneb diyez +8, tam diyez +9; bemoller için aynı değerler eksi (−1, −4, −5, −8, −9); natürel (bekar) işareti 0. Notanın yanında işaret YOKSA a=null. Donanımdaki (porte başındaki) arızaları buraya yazma, onları keySig alanına yaz.\n"+
      "- keySig = sayfadaki/eserin başındaki donanım arızaları: [{s:\"B\",a:-4}, {s:\"F\",a:4}] gibi (koma cinsinden).\n"+
      "- d = süre, bütünün kesri olarak: \"1\", \"1/2\", \"1/4\", \"1/8\", \"1/16\", \"1/32\". dot = noktalı ise 1 (çift nokta 2), yoksa 0. Ölçü toplamları usule uymalı; uymuyorsa süreleri yeniden kontrol et.\n"+
      "- tr = bu nota üçleme (3 nota 2 notanın yerine) grubundaysa true; d bu durumda notanın YAZILI süresidir (üçlemedeki sekizlikler d=\"1/8\", tr=true).\n"+
      "- tie = bu nota bir sonrakine bağ (ligatür) ile bağlıysa true.\n"+
      "- bar = bu notadan SONRA ölçü çizgisi varsa true.\n"+
      "- w = notanın ALTINDA yazılı güfte hecesi, tam o notaya hizalı. Sözcük sonraki notada devam ediyorsa hecenin sonuna \"-\" koy. Altında hece yoksa (uzatma/bağ) w=null. Birinci kıtanın hecesi w alanına, notanın altında ikinci satır halinde yazılı ikinci kıta varsa w2, üçüncü varsa w3 alanına (aynı hizalama ve tire kuralıyla) yazılır; kıta yoksa null. Türkçe harfleri (ç ğ ı ö ş ü â î û) doğru yaz.\n"+
      "- q = o notadan emin değilsen true.\n"+
      "- Üst bilgi (sadece ilk sayfada varsa): title, composer (beste), lyricist (güfte), form, makam, usul (adı), timeNum/timeDen (ölçü sayısı, ör. 9/8).\n"+
      "- Süslemeleri, tempo/dinamik yazılarını, akor işaretlerini, ikinci ses ve alt portelerini yok say. Tekrar işaretlerini açma, yazıldığı gibi oku.\n"+
      "- Sadece JSON döndür."+(ctx?"\nÖNCEKİ SAYFALARDAN BİLGİ (aynı eser): "+ctx:"")+(hint?"\nSayfanın metin katmanı (güfte yazımı için yardımcı, sıra güvenilir olmayabilir):\n"+hint:"");
    }

    function api(path,opt){return fetch(API+path,opt).then(function(r){return r.text().then(function(t){var j=null;try{j=JSON.parse(t);}catch(e){}if(!r.ok){var m=(j&&j.error&&j.error.message)||t.slice(0,200);var er=new Error(m);er.status=r.status;throw er;}return j;});});}
    function pickModel(key){
      var m=ls(MODK);if(m)return Promise.resolve(m);
      return api("models?pageSize=200&key="+encodeURIComponent(key)).then(function(j){
        var best="",bv=-1;
        (j.models||[]).forEach(function(x){
          var n=(x.name||"").replace("models/",""),mm=/^gemini-(\d+(?:\.\d+)?)-flash$/.exec(n);
          if(mm&&(x.supportedGenerationMethods||[]).indexOf("generateContent")>=0&&+mm[1]>bv){bv=+mm[1];best=n;}
        });
        return best||"gemini-2.5-flash";
      });
    }
    function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
    var noThink=false,PR={base:"",t0:0,n:0,tm:0};
    function prShow(){var e=Math.floor((Date.now()-PR.t0)/1000),m=Math.floor(e/60),sec=e%60;
      $("aiMsg").textContent=PR.base+(PR.n?" · "+PR.n+" nota alındı":"")+" · "+m+":"+(sec<10?"0":"")+sec;}
    function prStart(t){PR.base=t;PR.n=0;PR.t0=Date.now();prShow();$("aiBar").hidden=false;if(!PR.tm)PR.tm=setInterval(prShow,1000);}
    function prBase(t){PR.base=t;PR.n=0;PR.t0=Date.now();prShow();}
    function prStop(){clearInterval(PR.tm);PR.tm=0;$("aiBar").hidden=true;}
    function stream(path,body){
      return fetch(API+path,{method:"POST",headers:{"Content-Type":"application/json"},body:body}).then(function(r){
        if(!r.ok)return r.text().then(function(t){var j=null;try{j=JSON.parse(t);}catch(e){}var er=new Error((j&&j.error&&j.error.message)||t.slice(0,200));er.status=r.status;throw er;});
        var acc="",raw="",buf="",fin="";
        function eat(ch){raw+=ch;buf+=ch;var ls=buf.split("\n");buf=ls.pop();ls.forEach(function(l){if(l.indexOf("data:")!==0)return;var d=l.slice(5).trim();if(!d)return;
          try{var j=JSON.parse(d),c=j.candidates&&j.candidates[0];if(c&&c.content&&c.content.parts)c.content.parts.forEach(function(p){acc+=p.text||"";});if(c&&c.finishReason)fin=c.finishReason;}catch(e){}});
          PR.n=(acc.match(/"d":/g)||[]).length;}
        function done(){if(!acc){try{var j=JSON.parse(raw),c=j.candidates&&j.candidates[0];if(c&&c.content&&c.content.parts)acc=c.content.parts.map(function(p){return p.text||"";}).join("");if(c&&c.finishReason)fin=c.finishReason;}catch(e){}}
          return {text:acc,fin:fin};}
        if(!r.body||!r.body.getReader)return r.text().then(function(t){eat(t+"\n");return done();});
        var rd=r.body.getReader(),dec=new TextDecoder();
        return (function pump(){return rd.read().then(function(x){if(x.done){eat(dec.decode()+"\n");return done();}eat(dec.decode(x.value,{stream:true}));return pump();});})();
      });
    }
    function gen(key,model,parts,tries){
      var gc={temperature:0.1,responseMimeType:"application/json",responseSchema:SCHEMA,maxOutputTokens:30000};
      if(!noThink)gc.thinkingConfig={thinkingBudget:2048};
      return stream("models/"+model+":streamGenerateContent?alt=sse&key="+encodeURIComponent(key),JSON.stringify({contents:[{role:"user",parts:parts}],generationConfig:gc}))
      .catch(function(e){if(e.status===400&&/think/i.test(String(e.message))&&!noThink){noThink=true;return gen(key,model,parts,tries);}throw e;})
      .then(function(res){
        var t=res.text;
        if(!t)throw new Error("Boş yanıt"+(res.fin?" ("+res.fin+")":""));
        try{return JSON.parse(t);}catch(e){
          /* yarım kalan JSON: son tam notaya kadar kurtar */
          var k=t.lastIndexOf("},");if(k>0){try{return JSON.parse(t.slice(0,k+1)+"]}");}catch(e2){}}
          throw new Error("Yanıt okunamadı");
        }
      }).catch(function(e){
        if((e.status===429||e.status===503)&&tries>0){logl("Yoğunluk/kota sınırı; 25 sn bekleniyor…");prBase("Kota/yoğunluk nedeniyle bekleniyor");return wait(25000).then(function(){return gen(key,model,parts,tries-1);});}
        throw e;
      });
    }

    /* birden çok anahtar: kotası dolan/geçersiz anahtardan sonrakine geçer */
    var KEYS=[],ki=0;
    function genK(model,parts,tries,n){
      n=n||0;var old=ki;
      return gen(KEYS[ki],model,parts,0).catch(function(e){
        var kotasi=e.status===429||e.status===503,gecersiz=(e.status===400||e.status===403)&&/api key|permission|denied/i.test(String(e.message||""));
        if((kotasi||gecersiz)&&KEYS.length>1&&n<KEYS.length-1){
          ki=(ki+1)%KEYS.length;logl((gecersiz?"Anahtar "+(old+1)+" geçersiz":"Anahtar "+(old+1)+" kotası doldu")+"; "+(ki+1)+". anahtara geçildi.");
          return genK(model,parts,tries,n+1);}
        if(kotasi&&tries>0){logl("Yoğunluk/kota sınırı; 25 sn bekleniyor…");return wait(25000).then(function(){return genK(model,parts,tries-1,0);});}
        throw e;});
    }

    /* bir sayfanın ölçü toplamlarını usule göre denetler; uymayan ölçülerin açıklamasını döndürür */
    function badBars(j,M){
      var bad=[],acc=0,bi=1,first=true,n=j.notes||[],i,x,den,u;
      for(i=0;i<n.length;i++){
        x=n[i];den=x.d==="1"?1:(+(String(x.d).split("/")[1])||0);if(!den)continue;
        u=16/den;if(x.dot===1)u*=1.5;else if(x.dot===2)u*=1.75;if(x.tr)u*=2/3;acc+=u;
        if(x.bar){
          if(Math.abs(acc-M)>0.06&&!(first&&acc<M))bad.push((bi)+". ölçü (sayfada)"+": "+(Math.round(acc*100)/100)+"/"+M+" birim");
          acc=0;bi++;first=false;
        }
      }
      return bad;
    }
    function metOf(j){var ts=j.timeNum&&j.timeDen?j.timeNum*16/j.timeDen:0,uq=(j.usul||"").toLocaleLowerCase("tr"),q2;if(!ts)for(q2 in US)if(uq&&q2.toLocaleLowerCase("tr")===uq)ts=US[q2][0]*16/US[q2][1];return ts;}
    function ksOf(a){var key=[0,0,0,0,0,0,0];(a||[]).forEach(function(x){var i=LET[(x.s||"").toUpperCase()];if(i!==undefined)key[i]=+x.a||0;});return key;}
    function convert(pages,ri){
      var res=[],rep={flag:0,skip:0,pu:0,us:null,usul:"",key:null,title:"",by:"",gt:"",form:"",mk:"",bars:0},ky=null,mem={},acc0=0,firstBar=-1,M=16,i,all=[];
      pages.forEach(function(p){
        if(!rep.title&&p.title)rep.title=p.title;if(!rep.by&&p.composer)rep.by=p.composer;if(!rep.gt&&p.lyricist)rep.gt=p.lyricist;if(!rep.form&&p.form)rep.form=p.form;if(!rep.mk&&p.makam)rep.mk=p.makam;
        if(!rep.usul&&(p.usul||p.timeNum))rep.usul=p.usul||"";
        if(!rep.tn&&p.timeNum&&p.timeDen){rep.tn=+p.timeNum;rep.td=+p.timeDen;}
        if(!ky&&p.keySig&&p.keySig.length)ky=ksOf(p.keySig);
        (p.notes||[]).forEach(function(n){all.push(n);});
      });
      if(ky)rep.key=ky;else ky=MK[ri].key.slice();
      var us=null,q,lo=(rep.usul||"").toLocaleLowerCase("tr");
      for(q in US)if(lo&&q.toLocaleLowerCase("tr")===lo)us=q;
      if(!us&&rep.tn)for(q in US)if(US[q][0]===rep.tn&&US[q][1]===rep.td&&!us)us=q;
      rep.us=us;if(us)M=US[us][0]*16/US[us][1];else if(rep.tn)M=rep.tn*16/rep.td;
      for(i=0;i<all.length;i++){
        var x=all[i],u,den,dc,fl=!!x.q,st=(x.s||"").toUpperCase(),n,a,k,ac;
        den=x.d==="1"?1:(+(String(x.d).split("/")[1])||0);
        if(!den){rep.skip++;continue;}
        u=32/den;if(x.dot===1)u*=1.5;else if(x.dot===2)u*=1.75;
        dc=decomp(u);if(!dc.l.length){rep.skip++;continue;}if(!dc.ok)fl=true;
        if(st==="R"){
          dc.l.forEach(function(z){var o={r:1,d:z.d};if(z.p)o.p=1;if(x.tr)o.tr=1;if(fl)o.s=1;res.push(o);});
        }else{
          if(!(st in LET)||typeof x.o!=="number"){rep.skip++;continue;}
          var j=LET[st],ky2=ky;n=(x.o-4)*7+j;
          if(x.a!==null&&x.a!==undefined){ac=+x.a;mem[st+x.o]=ac;}
          else ac=(mem[st+x.o]!==undefined)?mem[st+x.o]:ky2[j];
          if(n<NMIN){n+=7;fl=true;}else if(n>NMAX){n-=7;fl=true;}
          k=ac===ky2[j]?0:(ac===0?"n":ac);
          dc.l.forEach(function(z,zi){
            var o={n:n,k:k,d:z.d};if(z.p)o.p=1;if(x.tr)o.tr=1;if(fl)o.s=1;
            if(zi<dc.l.length-1||x.tie)o.t=1;
            if(zi===0)[["w","wh",x.w],["w2","wh2",x.w2],["w3","wh3",x.w3]].forEach(function(f){
              if(f[2]){o[f[0]]=String(f[2]).replace(/-+$/,"").slice(0,24);if(/-$/.test(String(f[2])))o[f[1]]=1;}
            });
            res.push(o);
          });
        }
        if(fl)rep.flag++;
        acc0+=u/2;/* 32'lik → 16'lık (tam nota=16) */
        if(x.bar){rep.bars++;if(firstBar<0){firstBar=acc0;}mem={};acc0=0;}
      }
      if(firstBar>0&&firstBar<M-0.01&&rep.bars>1)rep.pu=Math.round(firstBar*100)/100;
      rep.notes=res;return rep;
    }

    $("aiStop").addEventListener("click",function(){cancel=true;say("Durduruluyor…");});
    $("aiGo").addEventListener("click",function(){
      if(running)return;
      var ak=keyVals().join(","),from=Math.max(1,+$("aiFrom").value||1),to=+$("aiTo").value||1,total,out=[],ctx="",model;
      KEYS=ak.split(/[\s,;]+/).filter(function(x){return x.length>20;});if(ki>=KEYS.length)ki=0;
      if(!KEYS.length){say("Önce Google AI Studio anahtarınızı yazın (aşağıdaki adımlara bakın).");return;}
      ls(KEY,ak);
      if(!pdfDoc&&!imgFile){say("Önce PDF ya da resim seçin.");return;}
      total=imgFile?1:pdfDoc.numPages;to=Math.min(to,total);if(from>to){say("Sayfa aralığı geçersiz.");return;}
      if(notes.length&&!confirm("Yazım sayfasındaki mevcut notaların yerine aktarılan eser konacak. Devam edilsin mi? (Geri al ile döner)"))return;
      running=true;cancel=false;prStart("Başlıyor");$("aiGo").disabled=true;$("aiStop").hidden=false;$("aiLog").textContent="";
      pickModel(KEYS[ki]).then(function(m){
        model=m;logl("Model: "+model);
        var seq=Promise.resolve(),pg,aiM=0;
        for(pg=from;pg<=to;pg++)(function(pn){
          seq=seq.then(function(){
            if(cancel)throw new Error("İptal edildi");
            prBase("Sayfa "+pn+"/"+to+" hazırlanıyor");
            return pageData(pn).then(function(d){
              prBase("Sayfa "+pn+"/"+to+" · yapay zekâ okuyor (ilk notalar 10-60 sn içinde gelir)");
              var parts=[{text:prompt(pn,total,ctx,d.text)},{inlineData:{mimeType:d.mime,data:d.b64}}];
              return genK(model,parts,3).then(function(j){
                var M=aiM||metOf(j),bad=M?badBars(j,M):[];
                if(!bad.length||cancel)return j;
                logl("Sayfa "+pn+": "+bad.length+" ölçünün süresi usule uymuyor; yeniden okutuluyor…");
                var again=parts.concat([{text:"ÖNCEKİ OKUMANIZ (hatalı):\n"+JSON.stringify(j.notes)+"\n\nŞU ÖLÇÜLERİN SÜRE TOPLAMI USULE ("+M+" birim; tam nota=16) UYMUYOR: "+bad.join("; ")+".\nSayfayı yeniden dikkatle oku; bu ölçülerdeki notaların sürelerini, noktaları, bağları, susları ve ölçü çizgilerini düzelt. Tam, düzeltilmiş JSON'u ver."}]);
                return genK(model,again,2).then(function(j2){
                  var b2=badBars(j2,M);
                  if(b2.length<bad.length){logl("Sayfa "+pn+": düzeltme sonrası hatalı ölçü "+bad.length+" → "+b2.length+".");return j2;}
                  logl("Sayfa "+pn+": yeniden okuma daha iyi çıkmadı, ilk okuma kullanıldı.");return j;
                }).catch(function(){return j;});
              });
            }).then(function(j){
              var c=(j.notes||[]).length;logl("Sayfa "+pn+": "+c+" nota/es okundu.");
              out.push(j);
              if(!aiM)aiM=metOf(j);
              if(!ctx&&(j.makam||j.usul||j.timeNum||(j.keySig&&j.keySig.length)))
                ctx="makam="+(j.makam||"?")+"; usul="+(j.usul||"?")+" "+(j.timeNum?j.timeNum+"/"+j.timeDen:"")+"; donanım="+JSON.stringify(j.keySig||[])+". Aynı donanım sürüyorsa tekrar yazma.";
            });
          });
        })(pg);
        return seq;
      }).then(function(){
        var mk=out.find(function(p){return p.makam;}),ri=pickMk("-1",mk?mk.makam:""),rp=convert(out,ri);
        if(!rp.notes.length)throw new Error("Hiç nota okunamadı");
        if(rp.notes.length>NOTE_MAX)throw new Error("Eser "+rp.notes.length+" nota; sınır "+NOTE_MAX);
        var msg=applyImport(rp,ri,rp.title,rp.by,rp.form);
        if(rp.key){key=rp.key.slice();syncKar();commit();}
        curSrc="PDF/resimden yapay zekâ ile aktarıldı (kontrol edin)";curGt=rp.gt||"";save();
        var ln=rp.notes.filter(function(o){return o.w;}).length;
        prStop();say("Bitti: "+msg+" · "+ln+" hece · "+rp.flag+" yer sarı işaretli (emin olunamayan). Yazım sayfasında kırmızı ölçü çizgileri süre hatası gösterir; ▶/◀ ile sözü kaydırabilir, notaları düzeltebilirsiniz.");
      }).catch(function(e){
        var m=e&&e.message||String(e);
        if(e&&e.status===400&&/API key/i.test(m))m="Anahtar geçersiz görünüyor (AI Studio’dan yeniden alın).";
        else if(e&&e.status===404)m="Model bulunamadı: “Model” kutusunu boşaltıp yeniden deneyin.";
        else if(e&&e.status===429)m=KEYS.length>1?"Tüm anahtarların ücretsiz kotası doldu; biraz bekleyin ya da yarın deneyin.":"Ücretsiz kota doldu; biraz bekleyin, yeni bir anahtar ekleyin (virgülle ayırarak) ya da yarın deneyin.";
        prStop();say("Aktarılamadı: "+m);
      }).then(function(){running=false;prStop();$("aiGo").disabled=false;$("aiStop").hidden=true;});
    });
  })();
  /* ==[/ÖZELLİK: yapay zekâ ile PDF aktarma]== */
