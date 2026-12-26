/* ==[ÖZELLİK: sınıf · ödev · teslim · bağlantıyla paylaşım]== */
  (function(){
    var S=window.__ndSb,nav=$u("navSinif"),root=$u("snRoot");
    if(!S||!nav||!root)return;/* yalnızca yayımlanan sürümde (Supabase) çalışır */
    nav.hidden=false;
    var MAXS=550000,LK="nd-sinif-ad",pend=null,view={t:"home"},st=null,rol=null,rolUid=null;
    var DU={teslim:"Teslim edildi",duzeltme:"Düzeltme istendi",tamam:"Tamam"};
    var m=/^#paylas=([A-Za-z0-9]{6,12})$/.exec(location.hash||"");
    if(m){pend=m[1].toUpperCase();try{history.replaceState(null,"",location.pathname+location.search+"#sinif");}catch(e){}
      window.dispatchEvent(new Event("hashchange"));}
    function enc(x){return encodeURIComponent(x);}
    function rq(path,m,b,prefer){return S.rest(path,{m:m||"GET",b:b,prefer:prefer});}
    function rpc(name,b){return rq("/rpc/"+name,"POST",b);}
    function uid(){var s=S.ses();return s?s.uid:null;}
    function clear(){root.textContent="";st=el("p","info","");st.setAttribute("aria-live","polite");root.appendChild(st);}
    function say(t){if(st)st.textContent=t||"";}
    function panel(t){var p=el("div","panel","");if(t)p.appendChild(el("h2","sub",t));root.appendChild(p);return p;}
    function btn(host,t,cls,fn){var b=el("button","btn"+(cls?" "+cls:""),t);b.type="button";b.addEventListener("click",function(){fn(b);});host.appendChild(b);return b;}
    function field(host,label,type,extra,val){
      var w=el("label","field",""),sp=el("span","",label),i=document.createElement(type==="area"?"textarea":"input");
      if(type!=="area")i.type=type;if(extra)for(var k in extra)i.setAttribute(k,extra[k]);if(val)i.value=val;
      w.appendChild(sp);w.appendChild(i);host.appendChild(w);return i;}
    function row(host,t,sub){var r=el("div","snr",""),a=el("div","snt",""),b=el("b","",t);a.appendChild(b);
      if(sub)a.appendChild(el("small","",sub));r.appendChild(a);var x=el("div","sna","");r.appendChild(x);host.appendChild(r);return x;}
    function chip(host,d){var c=el("span","snc "+d,DU[d]||d);host.appendChild(c);}
    function fdt(x){try{return new Date(x).toLocaleString("tr-TR",{dateStyle:"short",timeStyle:"short"});}catch(e){return x||"";}}
    function fd(x){try{return new Date(x+"T12:00:00").toLocaleDateString("tr-TR");}catch(e){return x||"";}}
    function err(e){var t=(e&&e.message)||"";
      if(/sinif bulunamadi/.test(t))return "Bu kodla bir sınıf bulunamadı.";
      if(/yetki/.test(t))return "Bu işlem için yetkiniz yok.";
      if(/giris/.test(t)||(e&&e.status===401))return "Önce sağ üstten giriş yapın.";
      if(/row-level|permission|42501/.test(t))return "Bu işlem için yetkiniz yok (hoca hesabı gerekebilir).";
      if(/relation|schema cache|does not exist|column|PGRST/.test(t))return "Veritabanı eksik: sql klasöründeki 03 ve 04 numaralı dosyaları Supabase'de çalıştırın.";
      return "İşlem yapılamadı"+(t?" ("+t.slice(0,80)+")":"")+".";}
    function go(v){view=v;render();}
    function back(host,t,v){var b=btn(host,"← "+t,"back",function(){go(v);});return b;}

    /* ---------- Yazım ile köprü ---------- */
    function curWork(){
      if(!notes.length){say("Yazım sekmesinde henüz nota yok; önce bir çalışma yazın ya da kütüphaneden açın.");return null;}
      var s=snap();if(s.length>MAXS){say("Çalışma çok büyük, gönderilemiyor.");return null;}
      return s;}
    function openWork(s){
      if(typeof s!=="string"||!s)return false;
      try{pushHist();}catch(e){}
      if(!apply(s)){say("Bu çalışma açılamadı (biçim geçersiz).");return false;}
      syncKar();draw();save();location.hash="#yazim";return true;}
    function openBtn(host,t,s){
      return btn(host,t,"",function(b){
        if(notes.length&&!ndArm(b,"Yazım'daki çalışma değişecek; açmak için tekrar tıklayın"))return;
        openWork(s);});}


    /* ---------- ödev türleri: eser · usul · makam · egzersiz ---------- */
    var TUR={eser:"Nota yazma",usul:"Usul",makam:"Makam",egzersiz:"Egzersiz"};
    function turAd(o){var t=o.tur||"eser";return TUR[t]+(o.ayar&&(t==="usul"||t==="makam")?": "+o.ayar:"");}
    function optNames(sel){var r=[];for(var i=0;i<sel.options.length;i++)r.push(sel.options[i].textContent);return r;}
    function uygun(o,eser){
      if(!eser||!o||(o.tur!=="usul"&&o.tur!=="makam"))return "";
      try{var x=JSON.parse(eser);
        if(o.tur==="usul")return x.us===o.ayar?"Usul uygun: "+o.ayar:"Dikkat: ödev usulü "+o.ayar+", teslimde "+(x.us||"?");
        var mk=MK[+x.mk]&&MK[+x.mk].name;return mk===o.ayar?"Makam uygun: "+o.ayar:"Dikkat: ödev makamı "+o.ayar+", teslimde "+(mk||"?");
      }catch(e){return "";}}
    function bosCalisma(mut,baslik){var o=JSON.parse(snap());o.notes=[];o.pu=0;mut(o);o.ti=baslik||o.ti;return JSON.stringify(o);}
    function exEkle(s,baslik){
      var o;try{o=JSON.parse(s);}catch(e){say("Egzersiz okunamadı.");return;}
      if(!valid(o.notes)||!o.notes.length){say("Egzersizde nota yok.");return;}
      if(ex.length>=60){say("Egzersiz listesi dolu (60).");return;}
      var mi=MK[+o.mk]?+o.mk:0;
      ex.push({id:"e"+Date.now(),title:String(baslik||"Ödev egzersizi").slice(0,60),mk:MK[mi].name,us:US[o.us]?o.us:usl.value,tp:String(+o.tp||80),
        key:(o.key&&o.key.length===7)?o.key:key.slice(),kn:Number.isInteger(o.kn)?o.kn:kn,pu:0,rep:1,notes:o.notes});
      saveEx();renderEx();say("Egzersiz listenize eklendi; Egzersiz sekmesinden çalışabilirsiniz.");}
    function turEylem(a,o,hoca){
      var t=o.tur||"eser";
      if(t==="usul"){
        btn(a,"Usul sekmesinde incele","",function(){var q=$u("usSearch");if(q){q.value=o.ayar;q.dispatchEvent(new Event("input"));}location.hash="#usul";});
        btn(a,"Yazım'da bu usulle başla","",function(b){
          if(!US[o.ayar]){say("Bu usul sizde tanımlı değil.");return;}
          if(notes.length&&!ndArm(b,"Yazım'daki çalışma değişecek; tekrar tıklayın"))return;
          openWork(bosCalisma(function(x){x.us=o.ayar;},o.baslik));});
      }else if(t==="makam"){
        btn(a,"Makam sekmesine git","",function(){location.hash="#makam";});
        btn(a,"Yazım'da bu makamla başla","",function(b){
          var i=optNames(mkm).indexOf(o.ayar);if(i<0){say("Bu makam sizde tanımlı değil.");return;}
          if(notes.length&&!ndArm(b,"Yazım'daki çalışma değişecek; tekrar tıklayın"))return;
          openWork(bosCalisma(function(x){x.mk=String(mkm.options[i].value);},o.baslik));});
      }else if(t==="egzersiz"){
        if(o.eser)btn(a,"Egzersiz listeme ekle","",function(){exEkle(o.eser,o.baslik);});
      }
      if(o.eser&&t!=="egzersiz")openBtn(a,hoca?"Ödev notasını Yazım'da aç":(t==="eser"?"Ödevi Yazım'da aç":"Hocanın örneğini Yazım'da aç"),o.eser);
    }
    function newForm(host,sinifs,draft,done){
      draft=draft||{};
      var csel=null;
      if(sinifs.length>1||!sinifs[0].id){var cw=el("label","field",""),cs=el("span","","Sınıf");csel=document.createElement("select");
        sinifs.forEach(function(c){var op=document.createElement("option");op.value=c.id;op.textContent=c.ad;csel.appendChild(op);});cw.appendChild(cs);cw.appendChild(csel);host.appendChild(cw);}
      var tw=el("label","field",""),tsel=document.createElement("select");tw.appendChild(el("span","","Ödev türü"));
      Object.keys(TUR).forEach(function(k){var op=document.createElement("option");op.value=k;op.textContent=TUR[k];tsel.appendChild(op);});tw.appendChild(tsel);host.appendChild(tw);
      tsel.value=draft.tur||"eser";
      var uw=el("label","field",""),us=document.createElement("select");uw.appendChild(el("span","","Usul"));optNames(usl).forEach(function(n){var op=document.createElement("option");op.value=n;op.textContent=n;us.appendChild(op);});uw.appendChild(us);host.appendChild(uw);us.value=usl.value;if(draft.tur==="usul"&&draft.ayar&&optNames(us).indexOf(draft.ayar)>=0)us.value=draft.ayar;
      var mw=el("label","field",""),ms=document.createElement("select");mw.appendChild(el("span","","Makam"));optNames(mkm).forEach(function(n){var op=document.createElement("option");op.value=n;op.textContent=n;ms.appendChild(op);});mw.appendChild(ms);host.appendChild(mw);if(draft.tur==="makam"&&draft.ayar&&optNames(ms).indexOf(draft.ayar)>=0)ms.value=draft.ayar;
      var ib=field(host,"Başlık","text",{maxlength:"100",autocomplete:"off"},draft.baslik||""),ic=field(host,"Açıklama (isteğe bağlı)","area",{maxlength:"2000"}),d2=field(host,"Son tarih (isteğe bağlı)","date");
      var cw2=el("label","field",""),cb=document.createElement("input"),cl=el("span","","");cb.type="checkbox";cb.style.width="auto";cw2.appendChild(cb);cw2.appendChild(cl);host.appendChild(cw2);
      function sync(){var t=tsel.value;uw.hidden=t!=="usul";mw.hidden=t!=="makam";cw2.hidden=t==="egzersiz";
        cl.textContent=t==="eser"?"Yazım'daki çalışmayı ödevle birlikte ver (öğrenci açıp devam eder)":"Yazım'daki çalışmayı örnek olarak ekle";
        if(!ib.value||ib._auto){ib._auto=1;ib.value=t==="usul"?"Usul: "+us.value:t==="makam"?"Makam: "+ms.value:t==="egzersiz"?"Egzersiz":"";if(t==="eser"&&draft.baslik)ib.value=draft.baslik;}}
      cb.checked=!!draft.eser||(notes.length>0&&(draft.tur||"eser")==="eser");
      ib.addEventListener("input",function(){ib._auto=0;});[tsel,us,ms].forEach(function(x){x.addEventListener("change",sync);});sync();
      btn(host,"Ödevi ver","primary",function(b){
        var t=tsel.value,bs=ib.value.trim(),sn=csel?csel.value:sinifs[0].id;if(!bs){say("Ödeve bir başlık yazın.");return;}
        var e=null;if(t==="egzersiz"||cb.checked){e=draft.eser||curWork();if(!e)return;}
        b.disabled=true;rq("/odevler","POST",{sinif:sn,baslik:bs,aciklama:ic.value.trim()||null,son_tarih:d2.value||null,eser:e,tur:t,ayar:t==="usul"?us.value:t==="makam"?ms.value:null},"return=representation")
          .then(function(x){done(x[0].id,sn);},function(er){b.disabled=false;say(err(er));});});
    }
    function vYeni(){
      var u=uid(),top=el("div","","");root.appendChild(top);back(top,"Sınıflar",{t:"home"});
      if(!u){var p0=panel("Giriş gerekli");p0.appendChild(el("p","info","Ödev vermek için hoca hesabıyla giriş yapın."));return;}
      say("Yükleniyor…");
      getRol(u).then(function(r){if(r!=="hoca"){say("Ödevi yalnızca hoca hesabı verebilir.");return;}
        return rq("/siniflar?hoca=eq."+u+"&select=id,ad&order=olusturma.desc").then(function(cs){say("");
          if(!cs||!cs.length){panel("Önce sınıf kurun").appendChild(el("p","info","Ödev vermek için Sınıf sekmesinde bir sınıf kurmanız gerekir."));return;}
          var p=panel("Yeni ödev"+(draftOdev&&draftOdev.eser?" (seçtiğiniz notalarla)":""));
          newForm(p,cs,draftOdev,function(id,sn){draftOdev=null;go({t:"odev",id:id,sinif:sn});});});
      }).catch(function(e){say(err(e));});
    }
    var draftOdev=null;
    window.__ndOdevVer=function(s,baslik,tur,ayar){draftOdev={eser:s,baslik:baslik,tur:tur||"eser",ayar:ayar};view={t:"yeni"};if(location.hash==="#sinif")render();else location.hash="#sinif";};

    /* ---------- ana ekran ---------- */
    function render(){
      clear();
      if(view.t==="sinif")return vSinif();
      if(view.t==="odev")return vOdev();
      if(view.t==="yeni")return vYeni();
      vHome();
    }
    function vHome(){
      var u=uid();
      if(pend)vPend();
      if(!u){var p=panel("Giriş gerekli");
        p.appendChild(el("p","info","Sınıf ve ödev için sağ üstten giriş yapın. Hoca hesabı sınıf kurar; öğrenci hesabı kodla sınıfa katılır."));
        btn(p,"Girişten sonra yenile","",function(){render();});return;}
      var host=el("div","","");root.appendChild(host);
      say("Yükleniyor…");
      Promise.all([getRol(u),rq("/siniflar?hoca=eq."+u+"&select=id,ad,kod&order=olusturma.desc"),
        rq("/sinif_uyeler?ogrenci=eq."+u+"&select=sinif,ad,siniflar(ad)&order=katilma.desc")]).then(function(r){
        say("");var hoca=r[0]==="hoca",my=r[1]||[],uy=r[2]||[];
        if(hoca){
          var p=panel("Sınıflarım");
          if(!my.length)p.appendChild(el("p","info","Henüz sınıf yok. Aşağıdan bir sınıf kurun; öğrencilere verilecek kod otomatik oluşur."));
          my.forEach(function(c){var a=row(p,c.ad,"Kod: "+c.kod);btn(a,"Aç","primary",function(){go({t:"sinif",id:c.id});});});
          var q=panel("Yeni sınıf");var sa=field(q,"Sınıf adı (ör. Ney 1. sınıf)","text",{maxlength:"60",autocomplete:"off"});
          btn(q,"Sınıf kur","primary",function(b){var ad=sa.value.trim();if(!ad){say("Sınıfa bir ad verin.");return;}
            b.disabled=true;rq("/siniflar","POST",{ad:ad},"return=representation").then(function(x){go({t:"sinif",id:x[0].id});},function(e){b.disabled=false;say(err(e));});});
        }
        var p2=panel(hoca?"Öğrenci olarak katıl":"Katıldığım sınıflar");
        uy.forEach(function(c){var a=row(p2,(c.siniflar&&c.siniflar.ad)||"Sınıf","Adınız: "+c.ad);btn(a,"Aç","primary",function(){go({t:"sinif",id:c.sinif});});});
        if(!uy.length&&!hoca)p2.appendChild(el("p","info","Hocanızın verdiği 6 haneli kodla bir sınıfa katılın."));
        var ik=field(p2,"Sınıf kodu","text",{maxlength:"6",autocomplete:"off",autocapitalize:"characters"});
        var ia=field(p2,"Adınız (hocanın göreceği)","text",{maxlength:"40",autocomplete:"name"},ls0());
        btn(p2,"Katıl","primary",function(b){var k=ik.value.trim().toUpperCase(),a=ia.value.trim();
          if(!/^[A-Z0-9]{6}$/.test(k)){say("Kod 6 karakterdir.");return;}if(!a){say("Adınızı yazın.");return;}
          b.disabled=true;try{localStorage.setItem(LK,a);}catch(e){}
          rpc("sinifa_katil",{p_kod:k,p_ad:a}).then(function(id){go({t:"sinif",id:id});},function(e){b.disabled=false;say(err(e));});});
        vPaylasim();
      },function(e){say(err(e));});
    }
    function ls0(){try{return localStorage.getItem(LK)||"";}catch(e){return "";}}
    function getRol(u){if(rolUid===u&&rol)return Promise.resolve(rol);
      return rq("/profiles?id=eq."+u+"&select=rol").then(function(r){rol=(r&&r[0]&&r[0].rol)||"ogrenci";rolUid=u;return rol;});}

    /* ---------- paylaşım ---------- */
    function vPend(){
      var p=panel("Size bir çalışma paylaşıldı");var info=el("p","info","Yükleniyor…");p.appendChild(info);
      S.req("/rest/v1/rpc/paylasim_getir",{m:"POST",b:{p_kod:pend}}).then(function(r){
        var x=r&&r[0];if(!x){info.textContent="Bu bağlantı geçersiz ya da paylaşım kaldırılmış.";return;}
        info.textContent="“"+(x.baslik||"Adsız")+"” — açmak için Yazım sekmesine aktarılır.";
        var a=el("div","actions","");p.appendChild(a);
        openBtn(a,"Yazım'da aç",x.eser);
        btn(a,"Kapat","",function(){pend=null;render();});
      },function(){info.textContent="Paylaşım okunamadı. Bağlantıyı kontrol edin.";});
    }
    function linkOf(k){return location.origin+location.pathname+"#paylas="+k;}
    function vPaylasim(){
      var p=panel("Bağlantıyla paylaş");
      p.appendChild(el("p","info","Yazım'daki çalışmanın o anki hâlini bağlantıyla paylaşırsınız; bağlantıyı açan giriş yapmadan görüp kendi Yazım'ına aktarabilir."));
      var list=el("div","","");
      btn(p,"Şu anki çalışmayı paylaş","primary",function(b){var s=curWork();if(!s)return;b.disabled=true;
        rq("/paylasim","POST",{baslik:ttl.value||"Adsız",eser:s},"return=representation").then(function(x){b.disabled=false;say("Bağlantı hazır; aşağıdan kopyalayın.");load();},function(e){b.disabled=false;say(err(e));});});
      p.appendChild(list);
      function load(){list.textContent="";rq("/paylasim?select=kod,baslik,olusturma&order=olusturma.desc&limit=20").then(function(r){
        (r||[]).forEach(function(x){var a=row(list,x.baslik||"Adsız",fdt(x.olusturma));
          btn(a,"Bağlantıyı kopyala","",function(b){var l=linkOf(x.kod);
            (navigator.clipboard?navigator.clipboard.writeText(l):Promise.reject()).then(function(){say("Bağlantı kopyalandı.");},function(){window.prompt("Bağlantı:",l);});});
          btn(a,"Kaldır","",function(b){if(!ndArm(b,"Silmek için tekrar tıklayın"))return;
            rq("/paylasim?kod=eq."+enc(x.kod),"DELETE").then(load,function(e){say(err(e));});});});
      },function(){});}
      load();
    }

    /* ---------- sınıf ---------- */
    function vSinif(){
      var u=uid(),id=view.id;if(!u){go({t:"home"});return;}
      var top=el("div","","");root.appendChild(top);back(top,"Sınıflar",{t:"home"});say("Yükleniyor…");
      Promise.all([rq("/siniflar?id=eq."+id+"&select=*"),rq("/sinif_uyeler?sinif=eq."+id+"&select=ogrenci,ad&order=ad"),
        rq("/odevler?sinif=eq."+id+"&select=id,baslik,aciklama,son_tarih,olusturma,eser,tur,ayar&order=olusturma.desc")]).then(function(r){
        say("");var c=r[0]&&r[0][0];if(!c){go({t:"home"});return;}
        var hoca=c.hoca===u,uy=r[1]||[],od=r[2]||[];
        var h=panel(c.ad);
        if(hoca){h.appendChild(el("p","info","Öğrencilerinizin katılması için bu kodu verin:"));h.appendChild(el("div","snk",c.kod));
          var a=el("div","actions","");h.appendChild(a);
          btn(a,"Sınıfı sil","",function(b){if(!ndArm(b,"Ödevler ve teslimler de silinir; onaylamak için tekrar tıklayın"))return;
            rq("/siniflar?id=eq."+id,"DELETE").then(function(){go({t:"home"});},function(e){say(err(e));});});}
        else{var a2=el("div","actions","");h.appendChild(a2);
          btn(a2,"Sınıftan ayrıl","",function(b){if(!ndArm(b,"Ayrılmak için tekrar tıklayın"))return;
            rq("/sinif_uyeler?sinif=eq."+id+"&ogrenci=eq."+u,"DELETE").then(function(){go({t:"home"});},function(e){say(err(e));});});}
        function odevlerPanel(mine){
          var p=panel("Ödevler");if(!od.length)p.appendChild(el("p","info",hoca?"Henüz ödev yok.":"Hocanız henüz ödev vermedi."));
          od.forEach(function(o){var sub=turAd(o)+" · "+(o.son_tarih?"Son tarih: "+fd(o.son_tarih):"Süre sınırı yok");var a=row(p,o.baslik,sub);
            var t=mine&&mine[o.id];if(t)chip(a,t.durum);
            btn(a,"Aç","primary",function(){go({t:"odev",id:o.id,sinif:id});});});
        }
        if(hoca){
          odevlerPanel(null);
          var q=panel("Yeni ödev");newForm(q,[{id:id,ad:c.ad}],null,function(x){go({t:"odev",id:x,sinif:id});});
          var p3=panel("Öğrenciler ("+uy.length+")");if(!uy.length)p3.appendChild(el("p","info","Henüz katılan yok."));
          uy.forEach(function(x){var a=row(p3,x.ad);btn(a,"Çıkar","",function(b){if(!ndArm(b,"Çıkarmak için tekrar tıklayın"))return;
            rq("/sinif_uyeler?sinif=eq."+id+"&ogrenci=eq."+x.ogrenci,"DELETE").then(function(){render();},function(e){say(err(e));});});});
        }else{
          var ids=od.map(function(o){return o.id;});
          (ids.length?rq("/teslimler?ogrenci=eq."+u+"&odev=in.("+ids.join(",")+")&select=odev,durum"):Promise.resolve([])).then(function(t){
            var mp={};(t||[]).forEach(function(x){mp[x.odev]=x;});odevlerPanel(mp);},function(e){say(err(e));odevlerPanel({});});
        }
      },function(e){say(err(e));});
    }

    /* ---------- ödev ---------- */
    function vOdev(){
      var u=uid(),id=view.id;if(!u){go({t:"home"});return;}
      var top=el("div","","");root.appendChild(top);back(top,"Sınıfa dön",{t:"sinif",id:view.sinif});say("Yükleniyor…");
      rq("/odevler?id=eq."+id+"&select=*").then(function(r){
        var o=r&&r[0];if(!o){go({t:"sinif",id:view.sinif});return;}
        return rq("/siniflar?id=eq."+o.sinif+"&select=hoca").then(function(c){
          var hoca=c&&c[0]&&c[0].hoca===u;
          var h=panel(o.baslik);
          if(o.son_tarih)h.appendChild(el("p","info","Son tarih: "+fd(o.son_tarih)));
          if(o.aciklama)h.appendChild(el("div","sng",o.aciklama));
          var a=el("div","actions","");h.appendChild(a);
          h.insertBefore(el("p","info","Tür: "+turAd(o)),h.children[1]);
          turEylem(a,o,hoca);
          if(hoca){btn(a,"Ödevi sil","",function(b){if(!ndArm(b,"Teslimler de silinir; onaylamak için tekrar tıklayın"))return;
            rq("/odevler?id=eq."+id,"DELETE").then(function(){go({t:"sinif",id:o.sinif});},function(e){say(err(e));});});}
          say("");
          return hoca?hocaTeslim(o):ogrTeslim(o,u);
        });
      }).catch(function(e){say(err(e));});
    }
    function ogrTeslim(o,u){
      return rq("/teslimler?odev=eq."+o.id+"&ogrenci=eq."+u+"&select=*").then(function(r){
        var t=r&&r[0];var p=panel("Teslimim");
        if(t){var a=row(p,"Son teslim: "+fdt(t.t));chip(a,t.durum);
          if(t.puan!=null)p.appendChild(el("p","info","Puan: "+t.puan));
          if(t.hoca_notu){p.appendChild(el("p","info","Hocanın notu:"));p.appendChild(el("div","sng",t.hoca_notu));}
          var b2=el("div","actions","");p.appendChild(b2);if(t.eser)openBtn(b2,"Teslimimi Yazım'da aç",t.eser);
        }else p.appendChild(el("p","info","Henüz teslim etmediniz."));
        var inn=field(p,"Hocaya not (isteğe bağlı)","area",{maxlength:"1000"},t&&t.ogrenci_notu||"");
        p.appendChild(el("p","info","Teslim, Yazım'daki çalışmanın o anki hâlini gönderir. Düzeltince yeniden teslim edebilirsiniz."));
        btn(p,o.tur==="egzersiz"?(t?"Yeniden bildir":"Çalıştım, teslim et"):(t?"Yeniden teslim et":"Şu anki çalışmamı teslim et"),"primary",function(b){var s=null;if(o.tur!=="egzersiz"){s=curWork();if(!s)return;}b.disabled=true;
          rpc("teslim_et",{p_odev:o.id,p_eser:s,p_not:inn.value.trim()||null}).then(function(){say("Teslim edildi.");render();},function(e){b.disabled=false;say(err(e));});});
      });
    }
    function hocaTeslim(o){
      return Promise.all([rq("/teslimler?odev=eq."+o.id+"&select=*&order=t.desc"),rq("/sinif_uyeler?sinif=eq."+o.sinif+"&select=ogrenci,ad&order=ad")]).then(function(r){
        var ts=r[0]||[],uy=r[1]||[],var1={};ts.forEach(function(t){var1[t.ogrenci]=1;});
        var p=panel("Teslimler ("+ts.length+"/"+uy.length+")");if(!ts.length)p.appendChild(el("p","info","Henüz teslim yok."));
        ts.forEach(function(t){
          var box=el("div","snb","");p.appendChild(box);
          var a=row(box,t.ad||"Öğrenci",fdt(t.t));chip(a,t.durum);
          if(t.ogrenci_notu){box.appendChild(el("div","sng","Öğrenci: "+t.ogrenci_notu));}
          var uy2=uygun(o,t.eser);if(uy2)box.appendChild(el("div","sng",uy2));
          var ac=el("div","actions","");box.appendChild(ac);if(t.eser)openBtn(ac,"Yazım'da aç",t.eser);
          var sd=document.createElement("select");[["teslim","Teslim edildi"],["duzeltme","Düzeltme iste"],["tamam","Tamam"]].forEach(function(x){var op=document.createElement("option");op.value=x[0];op.textContent=x[1];sd.appendChild(op);});sd.value=t.durum;
          var wl=el("label","field",""),ws=el("span","","Durum");wl.appendChild(ws);wl.appendChild(sd);box.appendChild(wl);
          var np=field(box,"Not","area",{maxlength:"2000"},t.hoca_notu||""),pu=field(box,"Puan (0-100, isteğe bağlı)","number",{min:"0",max:"100"},t.puan!=null?String(t.puan):"");
          btn(box,"Kaydet","primary",function(b){var pv=pu.value===""?null:Math.max(0,Math.min(100,Math.round(+pu.value)));
            b.disabled=true;rpc("teslim_degerlendir",{p_teslim:t.id,p_durum:sd.value,p_not:np.value.trim()||null,p_puan:pv}).then(function(){say("Kaydedildi.");render();},function(e){b.disabled=false;say(err(e));});});
        });
        var eks=uy.filter(function(x){return !var1[x.ogrenci];});
        if(eks.length){var q=panel("Teslim etmeyenler ("+eks.length+")");eks.forEach(function(x){row(q,x.ad);});}
      });
    }

    function hocaBtn(){var u=uid();if(!u)return;getRol(u).then(function(r){if(r!=="hoca")return;window.__ndHocaOk=true;
      document.querySelectorAll(".odevB").forEach(function(b){b.hidden=false;});}).catch(function(){});}
    window.addEventListener("hashchange",hocaBtn);setTimeout(hocaBtn,1500);
    window.addEventListener("hashchange",function(){if(location.hash==="#sinif")render();});
    if(location.hash==="#sinif")setTimeout(render,0);
  })();
/* ==[/ÖZELLİK: sınıf · ödev · teslim · paylaşım]== */
