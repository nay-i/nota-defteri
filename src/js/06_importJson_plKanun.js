  function importJson(txt){
    var o=JSON.parse(txt),arr,add,n=0;
    if(Array.isArray(o)&&valid(o)){pushHist(true);notes=o;setPdf(null);commit();location.hash="yazim";return "Nota listesi Yazım sayfasında açıldı.";}
    arr=Array.isArray(o)?o:(o&&Array.isArray(o.works)?o.works:(o&&o.notes?[o]:null));
    if(!arr)throw new Error("tanınmayan dosya");
    add=cleanLib(arr);
    if(!add.length)throw new Error("geçerli eser yok");
    add.forEach(function(q){
      var j,k=-1;delete q.pdf;delete q.ney;q.id="u"+Date.now()+Math.random().toString(36).slice(2,6);
      for(j=0;j<own.length;j++)if(own[j].title===q.title&&own[j].mk===q.mk)k=j;
      if(k>=0){own[k]=q;n++;}else if(own.length<LIB_MAX){own.push(q);n++;}
    });
    saveLib();renderLib();
    return n+" eser kütüphaneye eklendi"+(n<add.length?" ("+(add.length-n)+" eser, kütüphane dolu olduğu için eklenmedi)":"")+". PDF bağlantıları dosyayla taşınmaz.";
  }
  /* ==[ÖZELLİK: ney kaydı · Claude]== */
  function neyPlayer(n){
    var w=el("div","ney"),au=document.createElement("audio"),r=el("div","btns"),i1=document.createElement("input"),i2=document.createElement("input"),sp=document.createElement("select"),lp=document.createElement("input"),lb=el("label","chk"),b=el("button","btn","Bölümü başlat"),iv=0;
    function lab(t,x){var l=el("label","field");l.appendChild(el("span","",t));l.appendChild(x);return l;}
    au.controls=true;au.preload="none";au.src="/_blob/"+n.id;au.style.width="100%";
    i1.type=i2.type="number";i1.min=i2.min="0";i1.step=i2.step="0.1";i1.value=n.s||0;i2.value=n.e||"";
    [["0.5","Yarım hız"],["0.75","Dörtte üç hız"],["1","Normal hız"]].forEach(function(o){var x=el("option","",o[1]);x.value=o[0];if(o[0]==="1")x.selected=true;sp.appendChild(x);});
    sp.setAttribute("aria-label","Çalma hızı");lp.type="checkbox";lb.appendChild(lp);lb.appendChild(document.createTextNode(" Döngü"));
    function sv(){n.s=+i1.value||0;n.e=+i2.value||0;try{saveLib();}catch(e){}}
    function ap(){au.playbackRate=+sp.value;au.preservesPitch=true;au.webkitPreservesPitch=true;}
    function chk(){var s=+i1.value||0,e=+i2.value||0;if(e>s&&au.currentTime>=e){if(lp.checked)au.currentTime=s;else au.pause();}}
    sp.addEventListener("change",ap);i1.addEventListener("change",sv);i2.addEventListener("change",sv);
    au.addEventListener("play",function(){var s=+i1.value||0;if(au.currentTime<s-.05)au.currentTime=s;ap();clearInterval(iv);iv=setInterval(chk,60);});
    au.addEventListener("pause",function(){clearInterval(iv);});au.addEventListener("ended",function(){clearInterval(iv);});
    b.type="button";b.addEventListener("click",function(){au.currentTime=+i1.value||0;ap();au.play().catch(function(){});});
    w.appendChild(el("p","","Ney kaydı: "+n.name));w.appendChild(au);
    r.appendChild(lab("Başlangıç (sn)",i1));r.appendChild(lab("Bitiş (sn)",i2));r.appendChild(lab("Hız",sp));r.appendChild(lb);r.appendChild(b);w.appendChild(r);
    return w;
  }
  function attachNey(f){
    var wi=document.getElementById("fWork").value;
    if(wi===""||!own[+wi]){fm.textContent="Ney kaydı için önce eseri kütüphaneye kaydedin, sonra eser listesinden seçin.";return;}
    if(f.size>20*1024*1024){fm.textContent="Ses dosyası 20 MB sınırını aşıyor.";return;}
    if(!(window.claude&&claude.use)){fm.textContent="Ses yükleme bu ortamda kullanılamıyor.";return;}
    fm.textContent="Ses yükleniyor…";
    claude.use("assets").then(function(as){
      if(!as){fm.textContent="Ses yükleme bu hesapta kullanılamıyor (yalnızca sayfanın düzenleyicileri yükleyebilir).";return;}
      return as.upload(f).then(function(r){
        var q=own[+wi];q.ney={id:r.id,name:f.name,s:0,e:0};saveLib();renderLib();
        fm.textContent="Ney kaydı eklendi: "+f.name+" → "+q.title+". Kütüphanede eserin altında çalar; bölüm, hız ve döngü ayarı vardır.";
      });
    }).catch(function(e){fm.textContent="Ses yüklenemedi"+(e&&e.message?" ("+e.message+")":"")+".";});
  }
  /* ==[/ÖZELLİK: ney kaydı]== */
  function attachPdf(f){
    var wi=document.getElementById("fWork").value;
    if(wi===""||!own[+wi]){fm.textContent="PDF için önce eseri kütüphaneye kaydedin, sonra “PDF hangi esere eklensin?” listesinden seçin.";return;}
    if(f.size>20*1024*1024){fm.textContent="PDF 20 MB sınırını aşıyor.";return;}
    if(!(window.claude&&claude.use)){fm.textContent="PDF yükleme bu ortamda kullanılamıyor.";return;}
    fm.textContent="PDF yükleniyor…";
    claude.use("assets").then(function(as){
      if(!as){fm.textContent="PDF yükleme bu hesapta kullanılamıyor (yalnızca sayfanın düzenleyicileri yükleyebilir).";return;}
      return as.upload(f).then(function(r){
        var q=own[+wi];q.pdf={id:r.id,name:f.name};saveLib();renderLib();
        fm.textContent="PDF eklendi: "+f.name+" → "+q.title+". Kütüphanede ve Yazım sayfasında “PDF nota” düğmesiyle açılır.";
      });
    }).catch(function(e){fm.textContent="PDF yüklenemedi"+(e&&e.message?" ("+e.message+")":"")+".";});
  }
  fin.addEventListener("change",function(){
    var f=fin.files&&fin.files[0];if(!f)return;
    var ext=(f.name.split(".").pop()||"").toLowerCase(),ni=nameInfo(f.name);
    fm.textContent="Okunuyor: "+f.name;
    function done(){fin.value="";}
    if(ext==="pdf"){attachPdf(f);done();return;}
    if(/^(mp3|m4a|wav|ogg|aac)$/.test(ext)){attachNey(f);done();return;}
    readText(f).then(function(tx){
      var sel=document.getElementById("fMk").value,msg,ri,rp;
      if(ext==="txt"){
        var mu2=isMu2(tx);if(mu2)tx=mu2ToSym(tx);
        ri=pickMk(sel,ni.mk);rp=symConvert(tx,ri);
        if(!rp.notes.length){fm.textContent="Nota bulunamadı. Dosya sekmeyle ayrılmış SymbTr txt olmalı.";return;}
        if(rp.notes.length>NOTE_MAX){fm.textContent="Eser "+rp.notes.length+" nota; sınır "+NOTE_MAX+".";return;}
        msg=applyImport(rp,ri,ni.name,ni.by,ni.form);
        if(!ri&&ni.mk)msg+=" · Makam ("+ni.mk+") programda tanımlı değil, donanımsız açıldı";
        fm.textContent=msg+".";
      }else if(ext==="xml"||ext==="musicxml"){
        ri=pickMk(sel,"");rp=xmlConvert(tx,ri);
        if(!rp||!rp.notes.length){fm.textContent="MusicXML okunamadı ya da nota bulunamadı.";return;}
        if(rp.notes.length>NOTE_MAX){fm.textContent="Eser "+rp.notes.length+" nota; sınır "+NOTE_MAX+".";return;}
        msg=applyImport(rp,ri,rp.title||ni.name,rp.by,"");curSrc="MusicXML dosyası";save();
        fm.textContent=msg+(rp.flag?" · "+rp.flag+" yer sarı alanla işaretlendi (MusicXML’de koma işareti standart değildir, kontrol edin)":"")+".";
      }else if(ext==="json"){fm.textContent=importJson(tx);}
      else fm.textContent="Desteklenmeyen dosya türü: ."+ext;
    }).catch(function(e){fm.textContent="Dosya işlenemedi"+(e&&e.message?" ("+e.message+")":"")+".";}).then(done);
  });
  document.getElementById("expAll").addEventListener("click",function(){
    if(!own.length){fm.textContent="İndirilecek kendi eseriniz yok. Önce Yazım’daki eseri kütüphaneye ekleyin.";return;}
    exportWorks(own,"nota-defteri-kutuphane");
  });
  var plTm=[],plNodes=[],plRun=false,plTL=[],plRaf=0,plHead=null,plK=-1;
  /* ==[ÖZELLİK: ahenk (çalma perdesi) · Claude]== */
  /* Ahenk, yazılı Dügâh (La) perdesinin kaç koma kaydığını belirler. Mansur = yazıldığı gibi (La=440). Koma aralıkları Bolâhenk'e göre: Davud +9, Şah +13, Mansur +22, Kız +31, Yıldız +35, Müstahsen ≈+40, Süpürde +44. */
  /* ==[ÖZELLİK: mabeyin ahenkleri · Claude]== */
  var AHL=[["Bolâhenk",-22,"Mi"],["Dâvud–Bolâhenk mabeyni",-18,"Fa (yaklaşık)"],["Dâvud",-13,"Fa♯"],["Şâh",-9,"Sol"],["Mansûr–Şâh mabeyni",-4,"Sol♯ (yaklaşık)"],["Mansûr",0,"La · yazıldığı gibi"],["Kız–Mansûr mabeyni",4,"Si♭ (yaklaşık)"],["Kız",9,"Si"],["Yıldız",13,"Do"],["Müstahsen",18,"Do♯ (yaklaşık)"],["Süpürde",22,"Re"],["Bolâhenk–Süpürde mabeyni",26,"Re♯ (yaklaşık)"],["Bolâhenk nısfiye",31,"Mi"]],AHK=0;
  /* ==[/ÖZELLİK: mabeyin ahenkleri]== */
  try{var ah0=parseInt(localStorage.getItem("nd-ahenk-v1"),10);if(!isNaN(ah0)&&AHL.some(function(z){return z[1]===ah0;}))AHK=ah0;}catch(e){}
  function plFreq(o){return 440*Math.pow(2,(ak(o)-40+AHK)/53);}
  /* ==[/ÖZELLİK: ahenk (çalma perdesi)]== */
  var plVoice="kanunk",kanBuf={},kanN=0;
  try{var vv=localStorage.getItem("nd-voice");if(vv==="sade"||vv==="kanun"||vv==="kanunk"||vv==="ney")plVoice=vv;}catch(e){}
  function kanBuild(c,f){
    var key=Math.round(f*20),sr=22050,len=Math.floor(sr*2.6),buf,out,cents=[-1.6,0,1.4],pp=0.13,s,k,n,
        tau1=Math.max(0.7,Math.min(2.6,2.2*Math.pow(220/f,0.25))),K=Math.max(1,Math.min(14,Math.floor(9000/f))),pk=0,sc;
    if(kanBuf[key])return kanBuf[key];
    buf=c.createBuffer(1,len,sr);out=buf.getChannelData(0);
    for(s=0;s<3;s++){
      var fs=f*Math.pow(2,cents[s]/1200);
      for(k=1;k<=K;k++){
        var fk=fs*k*Math.sqrt(1+0.00004*k*k),amp,tau,r,w,c1,c2,y0,y1,yn;
        if(fk>9500)break;
        amp=Math.abs(Math.sin(Math.PI*k*pp))/Math.pow(k,0.85);
        if(amp<0.01)continue;
        tau=tau1/(1+0.55*(k-1));r=Math.exp(-1/(tau*sr));w=2*Math.PI*fk/sr;c1=2*r*Math.cos(w);c2=-r*r;
        y0=0;y1=amp*r*Math.sin(w);out[1]+=y1;
        for(n=2;n<len;n++){yn=c1*y1+c2*y0;out[n]+=yn;y0=y1;y1=yn;}
      }
    }
    for(n=0;n<Math.floor(sr*0.03);n++)out[n]+=(Math.random()*2-1)*0.22*Math.exp(-n/(sr*0.004));
    for(n=0;n<len;n++){var a=Math.abs(out[n]);if(a>pk)pk=a;}
    sc=pk>0?0.55/pk:1;
    for(n=0;n<len;n++)out[n]=Math.tanh(1.3*out[n]*sc);
    if(kanN>60){kanBuf={};kanN=0;}
    kanBuf[key]=buf;kanN++;
    return buf;
  }
  function plKanun(f,t,d){
    var c=usAx(),b=kanBuild(c,f),src=c.createBufferSource(),g=c.createGain();
    d=Math.max(.12,d);
    src.buffer=b;var LG=plLG;g.gain.setValueAtTime(LG,t);g.gain.setValueAtTime(LG,t+d);g.gain.exponentialRampToValueAtTime(.0001,t+d+.45);
    src.connect(g);g.connect(usOut());src.start(t);src.stop(t+d+.5);plNodes.push(src);
  }
