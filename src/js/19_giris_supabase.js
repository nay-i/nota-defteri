/* ==[ÖZELLİK: giriş / üye ol (Supabase) · Claude]== */
  (function(){
    var SB_URL="https://vnfxbhllgbgnhlufqtsl.supabase.co",SB_KEY="sb_publishable_dKfPQcjOkBSajf8bR2mg9g_ziKVbGxS";/* yalnızca herkese açık anahtar; veri satır güvenliği (RLS) ile korunur */
    window.ndGuest=function(){return false;};window.ndGate=function(){return true;};window.ndLog=function(){};
    if(window.claude&&claude.use)return;/* Claude içindeki sürümde kendi bulut katmanı var */
    var SS="nd-sb-oturum",LU="nd-sb-son",ses=null,mode="in",busy=false;
    var B=$u("sbB"),D=$u("sbDlg"),MSG=$u("sbMsg");
    if(!B||!D)return;
    B.hidden=false;
    window.__ndSb={req:req,rest:rest,ses:function(){return ses;}};/* oyun modülü için */
    /* ==[ÖZELLİK: üyelik kapısı ve kullanım sayacı]== */
    window.ndGuest=function(){return !ses;};
    window.ndGate=function(why,key){
      if(ses)return true;
      window.ndLog("kilit",key||"genel");
      open();var w=$u("sbWhy");if(w){w.textContent=why||"Bu özellik için üye olmanız gerekir.";w.hidden=false;}
      return false;
    };
    var DEV=lg("nd-cihaz");if(!DEV){DEV=(Date.now().toString(36)+Math.random().toString(36).slice(2,10));ls("nd-cihaz",DEV);}
    window.ndLog=function(tur,ad){
      try{
        var b={cihaz:DEV,tur:tur,ad:String(ad||"").slice(0,60),surum:String(window.ND_SURUM||"").slice(0,30)};
        var send=function(t){return req("/rest/v1/olaylar",{m:"POST",prefer:"return=minimal",tok:t||undefined,b:b}).catch(function(){});};
        if(ses)token().then(send,function(){send();});else send();
      }catch(e){}
    };
    /* ==[/ÖZELLİK: üyelik kapısı ve kullanım sayacı]== */
    function lg(k){try{return localStorage.getItem(k);}catch(e){return null;}}
    function ls(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}}
    function msg(t,c){MSG.textContent=t||"";MSG.className="sbs"+(c?" "+c:"");}
    function saveSes(){ls(SS,ses?JSON.stringify(ses):null);}
    function setSes(r){
      var u=r.user||{},md=u.user_metadata||{};
      ses={a:r.access_token,r:r.refresh_token,x:Date.now()+(+r.expires_in||3600)*1000,uid:u.id,em:u.email||"",ad:md.ad||(u.email||"").split("@")[0]};
      saveSes();
    }
    function trErr(e){
      var m=String((e&&(e.msg||e.message||e.error_description||e.error))||"").toLowerCase();
      if(m.indexOf("invalid login")>=0)return "E-posta veya parola yanlış.";
      if(m.indexOf("not confirmed")>=0)return "E-posta henüz onaylanmadı. Gelen kutunuzdaki bağlantıya tıklayın.";
      if(m.indexOf("already")>=0)return "Bu e-posta ile zaten üyelik var. Giriş yapmayı deneyin.";
      if(m.indexOf("password")>=0&&(m.indexOf("least")>=0||m.indexOf("short")>=0||m.indexOf("weak")>=0))return "Parola en az 6 karakter olmalı.";
      if(m.indexOf("rate")>=0||m.indexOf("seconds")>=0||m.indexOf("too many")>=0)return "Kısa sürede çok deneme yapıldı. Biraz bekleyip yeniden deneyin.";
      if(m.indexOf("valid email")>=0||m.indexOf("invalid format")>=0||m.indexOf("email address")>=0)return "E-posta adresi geçerli görünmüyor.";
      if(m.indexOf("failed to fetch")>=0||m.indexOf("network")>=0)return "Bağlantı kurulamadı. İnternetinizi kontrol edin.";
      return "İşlem yapılamadı"+(m?" ("+m.slice(0,80)+")":"")+".";
    }
    function req(path,opt){
      opt=opt||{};
      var h={"apikey":SB_KEY,"Content-Type":"application/json"};
      if(opt.tok)h.Authorization="Bearer "+opt.tok;
      if(opt.prefer)h.Prefer=opt.prefer;
      return fetch(SB_URL+path,{method:opt.m||"GET",headers:h,body:opt.b?JSON.stringify(opt.b):undefined}).then(function(r){
        return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null;}catch(e){}
          if(!r.ok){var er=new Error((j&&(j.msg||j.message||j.error_description||j.error))||("HTTP "+r.status));er.status=r.status;er.j=j;throw er;}
          return j;});
      });
    }
    var refP=null;
    function token(){
      if(!ses)return Promise.reject(new Error("oturum yok"));
      if(ses.x-Date.now()>30000)return Promise.resolve(ses.a);
      if(!refP)refP=req("/auth/v1/token?grant_type=refresh_token",{m:"POST",b:{refresh_token:ses.r}}).then(function(r){setSes(r);refP=null;return ses.a;},function(e){refP=null;if(e.status>=400&&e.status<500){ses=null;saveSes();ui();}throw e;});
      return refP;
    }
    function rest(path,opt){opt=opt||{};return token().then(function(t){opt.tok=t;return req("/rest/v1"+path,opt);});}
    /* Mevcut bulut katmanının beklediği db.doc(yol).get()/set() arayüzü: veriler "durum" tablosunda, anahtar başına bir satır */
    function sbDb(uid){
      return {doc:function(path){
        var m=/^data\/users\/[^\/]+\/(\w+)$/.exec(path),k=m?m[1]:"x";
        return {
          get:function(){return rest("/durum?user_id=eq."+uid+"&anahtar=eq."+k+"&select=veri,t").then(function(rows){
            var r=rows&&rows[0];return {exists:!!r,data:function(){return r?{s:r.veri,t:+r.t}:null;}};});},
          set:function(o){return rest("/durum?on_conflict=user_id,anahtar",{m:"POST",prefer:"resolution=merge-duplicates,return=minimal",b:{user_id:uid,anahtar:k,veri:o.s,t:o.t}});}
        };
      }};
    }
    function attach(){
      var uid=ses.uid,db=sbDb(uid),ref=db.doc("data/users/"+uid+"/state"),loc=null;
      try{loc=JSON.parse(localStorage.getItem(SK));}catch(e){}
      return ref.get().then(function(sn){
        var d=sn.exists?sn.data():null,lt=(loc&&loc.t)||0;
        if(d&&typeof d.s==="string"&&d.t>lt&&apply(d.s)){syncKar();draw();ls(SK,JSON.stringify({s:d.s,t:d.t}));}
        cloud=ref;
        if(!d||!(d.t>=lt)){if(notes.length)save();}
        syncLib(db,uid);
        stat("Eşitlendi · "+new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"}));
      }).catch(function(){stat("Eşitlenemedi; çalışmalarınız bu cihazda saklanıyor, bağlantı gelince yeniden denenecek.");});
    }
    function stat(t){var e=$u("sbSt");if(e)e.textContent=t;}
    function ui(){
      var inn=!!ses;
      B.textContent=inn?"● "+(ses.ad||"Hesap"):"Giriş";B.classList.toggle("on",inn);
      $u("sbOut").hidden=!inn;$u("sbForm").hidden=inn;
      $u("sbT").textContent=inn?"Hesabım":"Giriş / Üye ol";
      if(inn)$u("sbWho").textContent=ses.ad+" · "+ses.em;
    }
    function setMode(m){
      mode=m;
      $u("sbTi").setAttribute("aria-pressed",m==="in"?"true":"false");$u("sbTu").setAttribute("aria-pressed",m==="up"?"true":"false");
      $u("sbAdW").hidden=m!=="up";
      $u("sbPaW").hidden=m==="reset";
      $u("sbPaL").textContent=m==="new"?"Yeni parola (en az 6 karakter)":"Parola (en az 6 karakter)";
      $u("sbPa").autocomplete=m==="in"?"current-password":"new-password";
      $u("sbGo").textContent=m==="in"?"Giriş yap":m==="up"?"Üye ol":m==="new"?"Parolayı kaydet":"Bağlantı gönder";
      msg("");
    }
    function open(){D.hidden=false;ui();msg("");setTimeout(function(){var f=$u(ses?"sbExit":"sbEp");if(f)f.focus();},30);}
    function close(){D.hidden=true;var w=$u("sbWhy");if(w)w.hidden=true;B.focus();}
    function fresh(uid){/* hesap değiştiyse önceki kullanıcının yerel verisi yeni hesaba karışmasın */
      var son=lg(LU);ls(LU,uid);
      if(son&&son!==uid){ls(SK,null);ls(LIBK,null);ls(EXK,null);return true;}
      return false;
    }
    function done(r){
      var wasGuest=!ses;
      setSes(r);
      if(fresh(ses.uid)){location.reload();return;}
      ui();msg("Giriş yapıldı.","ok");attach();setTimeout(function(){if(!D.hidden)close();},900);
      if(wasGuest)setTimeout(function(){location.reload();},1600);/* kilitli bölümler açılsın */
    }
    function submit(ev){
      ev.preventDefault();if(busy)return;
      var em=$u("sbEp").value.trim(),pa=$u("sbPa").value,ad=$u("sbAd").value.trim();
      if(mode!=="new"&&!/^\S+@\S+\.\S+$/.test(em)){msg("Geçerli bir e-posta adresi yazın.","err");return;}
      if(mode!=="reset"&&pa.length<6){msg("Parola en az 6 karakter olmalı.","err");return;}
      busy=true;$u("sbGo").disabled=true;msg("Lütfen bekleyin…");
      var p;
      if(mode==="in")p=req("/auth/v1/token?grant_type=password",{m:"POST",b:{email:em,password:pa}}).then(done);
      else if(mode==="up")p=req("/auth/v1/signup",{m:"POST",b:{email:em,password:pa,data:{ad:ad||em.split("@")[0]}}}).then(function(r){
        if(r&&r.access_token){done(r);}
        else msg("Üyelik oluşturuldu. E-postanıza bir onay bağlantısı gönderdik; tıkladıktan sonra giriş yapabilirsiniz. (Gelmediyse istenmeyen/spam klasörüne bakın.)","ok");
      });
      else if(mode==="reset")p=req("/auth/v1/recover",{m:"POST",b:{email:em}}).then(function(){msg("Bu e-posta kayıtlıysa parola yenileme bağlantısı gönderildi.","ok");});
      else p=token().then(function(t){return req("/auth/v1/user",{m:"PUT",tok:t,b:{password:pa}});}).then(function(){msg("Parolanız değiştirildi.","ok");setMode("in");ui();setTimeout(close,1200);});
      p.catch(function(e){msg(trErr(e),"err");}).then(function(){busy=false;$u("sbGo").disabled=false;});
    }
    function flush(){
      var tasks=[];
      try{if(cloud)tasks.push(cloud.set({s:snap(),t:Date.now()}));}catch(e){}
      try{if(libRef)tasks.push(libRef.set({s:JSON.stringify(own),t:libT||Date.now()}));}catch(e){}
      try{if(exRef)tasks.push(exRef.set({s:JSON.stringify(ex),t:exT||Date.now()}));}catch(e){}
      return Promise.all(tasks.map(function(p){return p&&p.catch?p.catch(function(){}):p;}));
    }
    function logout(){
      $u("sbExit").disabled=true;stat("Kaydediliyor…");
      flush().then(function(){
        var rt=ses&&ses.r,tk=ses&&ses.a;
        ses=null;saveSes();ls(LU,null);ls(SK,null);ls(LIBK,null);ls(EXK,null);
        try{req("/auth/v1/logout",{m:"POST",tok:tk}).catch(function(){});}catch(e){}
        location.reload();
      });
    }
    B.addEventListener("click",open);
    $u("sbClose").addEventListener("click",close);$u("sbClose2").addEventListener("click",close);
    D.addEventListener("click",function(e){if(e.target===D)close();});
    document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!D.hidden)close();});
    $u("sbTi").addEventListener("click",function(){setMode("in");});
    $u("sbTu").addEventListener("click",function(){setMode("up");});
    $u("sbForgot").addEventListener("click",function(){setMode("reset");});
    $u("sbForm").addEventListener("submit",submit);
    $u("sbExit").addEventListener("click",logout);
    /* e-postadaki onay / parola yenileme bağlantısıyla dönüş: adres çubuğundaki #access_token=... */
    var h=location.hash||"",rec=false;
    if(/access_token=/.test(h)){
      try{
        var q=new URLSearchParams(h.replace(/^#/,""));
        if(q.get("access_token")){
          ses={a:q.get("access_token"),r:q.get("refresh_token"),x:Date.now()+(+q.get("expires_in")||3600)*1000,uid:"",em:"",ad:""};
          rec=q.get("type")==="recovery";
        }
      }catch(e){}
      history.replaceState(null,"",location.pathname+location.search+"#yazim");
      if(ses){
        req("/auth/v1/user",{tok:ses.a}).then(function(u){
          ses.uid=u.id;ses.em=u.email||"";ses.ad=(u.user_metadata&&u.user_metadata.ad)||ses.em.split("@")[0];saveSes();
          if(fresh(ses.uid)){location.reload();return;}
          ui();
          if(rec){setMode("new");$u("sbForm").hidden=false;$u("sbOut").hidden=true;$u("sbT").textContent="Yeni parola";open();$u("sbForm").hidden=false;$u("sbOut").hidden=true;}
          else{attach();}
        }).catch(function(){ses=null;saveSes();ui();});
      }
    }else{
      try{ses=JSON.parse(lg(SS)||"null");}catch(e){ses=null;}
      if(ses&&ses.uid){ui();attach();}else{ses=null;ui();}
    }
    ui();setMode("in");
  })();
/* ==[/ÖZELLİK: giriş / üye ol (Supabase)]== */
