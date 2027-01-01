/* ==[ÖZELLİK: üyelik kapısı (misafir sınırları) + kullanım sayacı + Yönetici sekmesi · Claude]==
   Üye olmayan (misafir): Basit yazım, ilk 10 usul, ilk 5 ders. Sınıf/Egzersiz/Oyun, kütüphaneye kaydetme, yazdırma/indirme üyelere özel.
   Not: bu, tarayıcı tarafında bir kapıdır (kibar engel); verilerin asıl güvenliği sunucudaki satır güvenliği kurallarındadır. */
(function(){
  var $=function(i){return document.getElementById(i);};
  function guest(){return typeof ndGuest==="function"&&ndGuest();}
  var TABS={sinif:["Sınıf bölümü üyelere özeldir. Üyelik ücretsizdir.","sekme-sinif"],egzersiz:["Egzersiz bölümü üyelere özeldir. Üyelik ücretsizdir.","sekme-egzersiz"],oyun:["Oyun bölümü üyelere özeldir. Üyelik ücretsizdir.","sekme-oyun"]};
  var ACT={
    prBtn:["Yazdırmak ve PDF almak için üye olun. Üyelik ücretsizdir.","yazdir"],
    expAll:["Eserlerinizi dosya olarak indirmek için üye olun.","indir-eserler"],
    libSave:["Eserinizi kütüphaneye kaydetmek için üye olun. Üyelik ücretsizdir.","kutuphane-kaydet"],
    usAdd:["Kendi usulünüzü eklemek için üye olun.","usul-ekle"],
    ydBtn:["Yedek almak ve geri yüklemek için üye olun.","yedek"]
  };
  var LOGK={prBtn:1,expAll:1,libSave:1,usAdd:1,ydBtn:1};
  /* tıklamalar: misafirse kapıyı göster, üyeyse işlemi say */
  document.addEventListener("click",function(e){
    var t=e.target,id,a;
    if(!t||!t.closest)return;
    for(id in ACT){if(t.closest("#"+id)){
      if(guest()){e.preventDefault();e.stopImmediatePropagation();ndGate(ACT[id][0],ACT[id][1]);return;}
      ndLog("islem",ACT[id][1]);return;}}
    if(t.closest("#gdBtn,#gdTop")&&guest()&&document.body.classList.contains("nd-basit")){
      e.preventDefault();e.stopImmediatePropagation();ndGate("Gelişmiş yazım araçları (serbest ölçü, yazı notu, çatal, ölçü çizgisi aracı…) üyelere özeldir. Üyelik ücretsizdir.","gelismis-yazim");return;}
    a=t.closest("nav.tabs a[data-tab]");
    if(a&&guest()&&TABS[a.getAttribute("data-tab")]){e.preventDefault();e.stopImmediatePropagation();var q=TABS[a.getAttribute("data-tab")];ndGate(q[0],q[1]);}
  },true);
  document.addEventListener("keydown",function(e){
    if((e.ctrlKey||e.metaKey)&&(e.key==="p"||e.key==="P")&&guest()){e.preventDefault();e.stopImmediatePropagation();ndGate(ACT.prBtn[0],ACT.prBtn[1]);}
  },true);
  window.addEventListener("beforeprint",function(){
    if(!guest())return;var x=$("printArea");if(x)x.remove();ndGate(ACT.prBtn[0],ACT.prBtn[1]);
  });
  function tabNow(){return (location.hash||"").replace("#","")||"yazim";}
  function chkTab(){
    var h=tabNow();
    if(guest()&&TABS[h]){var q=TABS[h];location.hash="#yazim";setTimeout(function(){ndGate(q[0],q[1]);},50);}
  }
  window.addEventListener("hashchange",chkTab);chkTab();
  /* misafir: her zaman Basit görünüm */
  if(guest()){
    document.body.classList.add("nd-basit");
    var gb=$("gdBtn");if(gb)gb.textContent="Görünüm: Basit · Gelişmiş için üye olun";
    var gt=$("gdTop");if(gt)gt.textContent="Basit";
    var ub=$("usTabs");if(ub){var b0=ub.querySelector("button");if(b0)b0.click();}/* usul listesi kilitli görünümle yenilensin */
  }
  /* kullanım sayacı: günde bir ziyaret, her sekme geçişi */
  var last="";
  function logTab(){var h=tabNow();if(h===last)return;last=h;ndLog("sekme",h);}
  try{
    var day=new Date().toISOString().slice(0,10)+(guest()?":g":":u"),k="nd-zy";
    if(localStorage.getItem(k)!==day){localStorage.setItem(k,day);ndLog("ziyaret","");}
  }catch(e){ndLog("ziyaret","");}
  logTab();window.addEventListener("hashchange",logTab);
  /* yönetici mi? */
  var S=window.__ndSb;
  function adminCheck(){
    if(!S||!S.ses())return;
    S.rest("/rpc/yonetici_mi",{m:"POST",b:{}}).then(function(ok){
      if(ok===true){window.__ndAdmin=true;var n=$("navYon");if(n)n.hidden=false;if(tabNow()==="yonetici")window.dispatchEvent(new Event("hashchange"));}
    }).catch(function(){});
  }
  adminCheck();
  /* Yönetici sekmesi */
  var box=$("ynBox"),st=$("ynSt");
  function E(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;}
  function card(a,v,sub){var c=E("div","panel","");c.style.cssText="flex:1 1 140px;min-width:130px;margin:0";c.appendChild(E("div","note",a));var b=E("div","","" +(v===null||v===undefined?"–":v));b.style.cssText="font-size:26px;font-weight:700";c.appendChild(b);if(sub)c.appendChild(E("div","note",sub));return c;}
  function tbl(title,rows,cols,empty){
    var p=E("div","panel","");p.style.marginTop="12px";p.appendChild(E("h2","sub",title));
    if(!rows||!rows.length){p.appendChild(E("p","note",empty||"Henüz kayıt yok."));return p;}
    var t=E("table","",""),tr=E("tr","","");t.style.cssText="width:100%;border-collapse:collapse;font-size:14px";
    cols.forEach(function(c){var th=E("th","",c[0]);th.style.cssText="text-align:left;padding:4px 6px;border-bottom:1px solid #8884";tr.appendChild(th);});t.appendChild(tr);
    rows.forEach(function(r){var q=E("tr","","");cols.forEach(function(c){var td=E("td","",String(c[1](r)));td.style.cssText="padding:4px 6px;border-bottom:1px solid #8882";q.appendChild(td);});t.appendChild(q);});
    p.appendChild(t);return p;
  }
  var AD={yazim:"Yazım",kutuphane:"Kütüphane",makam:"Makam",usul:"Usul",dersler:"Dersler",notadersleri:"Nota dersleri",makamdersleri:"Makam dersleri",akort:"Akort",egzersiz:"Egzersiz",oyun:"Oyun",sinif:"Sınıf",hoca:"Öğrenciler",yonetici:"Yönetici",
    "gelismis-yazim":"Gelişmiş yazım","usul-kilit":"10'dan sonraki usuller","ders-kilit":"5'ten sonraki dersler","sekme-sinif":"Sınıf sekmesi","sekme-egzersiz":"Egzersiz sekmesi","sekme-oyun":"Oyun sekmesi","kutuphane-kaydet":"Kütüphaneye kaydet","yazdir":"Yazdır / PDF","indir-eserler":"Eserleri indir","usul-ekle":"Usul ekle","yedek":"Yedek"};
  function ad(x){return AD[x]||x||"(genel)";}
  function dt(x){return x?new Date(x).toLocaleDateString("tr-TR",{day:"2-digit",month:"2-digit",year:"numeric"}):"–";}
  function render(r){
    box.textContent="";
    var g=E("div","","");g.style.cssText="display:flex;flex-wrap:wrap;gap:10px;margin:12px 0";
    g.appendChild(card("Toplam üye",r.uye_toplam,(r.uye_onayli||0)+" e-postası onaylı"));
    g.appendChild(card("Yeni üye (7 gün)",r.uye_son7,"30 gün: "+(r.uye_son30||0)));
    g.appendChild(card("Bugün ziyaretçi",r.ziyaretci_bugun,"7 gün: "+(r.ziyaretci_7g||0)+" · 30 gün: "+(r.ziyaretci_30g||0)));
    g.appendChild(card("Aktif üye (7 gün)",r.aktif_uye_7g,"30 gün: "+(r.aktif_uye_30g||0)));
    g.appendChild(card("Hoca / Sınıf",(r.hoca||0)+" / "+(r.sinif===null?"–":r.sinif),"Ödev: "+(r.odev===null?"–":r.odev)+" · Teslim: "+(r.teslim===null?"–":r.teslim)));
    box.appendChild(g);
    /* günlük çubuklar */
    var p=E("div","panel","");p.appendChild(E("h2","sub","Son 14 gün ziyaretçi (koyu: üye)"));
    var mx=1;(r.gunluk||[]).forEach(function(x){mx=Math.max(mx,x.ziyaretci);});
    (r.gunluk||[]).forEach(function(x){
      var row=E("div","","");row.style.cssText="display:flex;align-items:center;gap:8px;margin:3px 0;font-size:13px";
      var l=E("span","",dt(x.gun).slice(0,5));l.style.cssText="width:42px";row.appendChild(l);
      var bar=E("div","","");bar.style.cssText="flex:1;height:14px;background:#8882;border-radius:3px;overflow:hidden;position:relative";
      var b1=E("div","","");b1.style.cssText="position:absolute;left:0;top:0;bottom:0;background:#8aa;width:"+(x.ziyaretci/mx*100)+"%";
      var b2=E("div","","");b2.style.cssText="position:absolute;left:0;top:0;bottom:0;background:#274;width:"+(x.uye/mx*100)+"%";
      bar.appendChild(b1);bar.appendChild(b2);row.appendChild(bar);row.appendChild(E("span","",x.ziyaretci+" ("+x.uye+")"));p.appendChild(row);
    });
    if(!(r.gunluk||[]).length)p.appendChild(E("p","note","Henüz ziyaret kaydı yok. Bu sürümü yükleyen kullanıcılar açıldıkça dolar."));
    box.appendChild(p);
    box.appendChild(tbl("En çok açılan bölümler (30 gün)",r.sekmeler,[["Bölüm",function(x){return ad(x.ad);}],["Açılış",function(x){return x.sayi;}],["Kişi",function(x){return x.kisi;}]]));
    box.appendChild(tbl("Üyelik isteyen kapılar (30 gün): misafirlerin en çok denediği kilitli özellikler",r.kilitler,[["Özellik",function(x){return ad(x.ad);}],["Deneme",function(x){return x.sayi;}],["Kişi",function(x){return x.kisi;}]],"Henüz kilitli özellik denenmedi."));
    box.appendChild(tbl("Üyelerin yaptığı işlemler (30 gün)",r.islemler,[["İşlem",function(x){return ad(x.ad);}],["Sayı",function(x){return x.sayi;}],["Kişi",function(x){return x.kisi;}]]));
    box.appendChild(tbl("Sürümler (son 7 gün, kişi)",r.surumler,[["Sürüm",function(x){return x.ad||"?";}],["Kişi",function(x){return x.kisi;}]]));
    box.appendChild(tbl("Son üyeler",r.son_uyeler,[["Ad",function(x){return x.ad||"–";}],["E-posta",function(x){return x.eposta;}],["Kayıt",function(x){return dt(x.kayit);}],["Son giriş",function(x){return dt(x.son_giris);}]]));
  }
  function load(){
    if(!S||!S.ses()){st.textContent="Giriş gerekli.";return;}
    st.textContent="Yükleniyor…";
    S.rest("/rpc/istatistik",{m:"POST",b:{}}).then(function(r){render(r||{});st.textContent="Güncellendi: "+new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"});})
    .catch(function(e){st.textContent=(e&&e.status===404)?"İstatistik işlevi bulunamadı: Supabase'de sql/05_yonetici_istatistik.sql dosyasını çalıştırın.":((e&&/yetkisiz/.test(e.message||""))?"Bu hesap yönetici değil.":"Alınamadı: "+((e&&e.message)||"hata"));});
  }
  if($("ynYen"))$("ynYen").addEventListener("click",load);
  window.addEventListener("hashchange",function(){if(tabNow()==="yonetici")load();});
  if(tabNow()==="yonetici")setTimeout(load,800);
})();
/* ==[/ÖZELLİK: üyelik kapısı]== */
