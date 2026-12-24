/* ==[ÖZELLİK: kütüphane düzenle · Claude]== */
  /* Kütüphanedeki kendi eserlerinde: ad, besteci, form ve not düzenleme; sık kullanılanlara yıldız. renderLib() her eser için libItemExtra() çağırır. Not ve yıldız eserle birlikte (q.note, q.fav) kaydedilir ve buluta gider. */
  var LE_ID=null;
  function leField(t,x){var l=el("label","field");l.appendChild(el("span","",t));l.appendChild(x);return l;}
  function leInp(v,max){var x=document.createElement("input");x.type="text";x.maxLength=max;x.value=v||"";return x;}
  function leStar(q){
    var b=el("button","btn",q.fav?"★":"☆");b.type="button";
    b.setAttribute("aria-label",q.fav?"Sık kullanılanlardan çıkar":"Sık kullanılanlara ekle");b.setAttribute("aria-pressed",q.fav?"true":"false");
    b.addEventListener("click",function(){if(q.fav)delete q.fav;else q.fav=1;saveLib();renderLib();});
    return b;
  }
  function leForm(q){
    var w=el("div","panel"),ti=leInp(q.title,120),by=leInp(q.by,120),fo=leInp(q.form,40),nt=document.createElement("textarea"),r=el("div","btns"),ok=el("button","btn primary","Kaydet"),no=el("button","btn","Vazgeç"),ms=el("div","note","");
    nt.maxLength=300;nt.rows=3;nt.value=q.note||"";ok.type="button";no.type="button";
    no.addEventListener("click",function(){LE_ID=null;renderLib();});
    ok.addEventListener("click",function(){
      var t=ti.value.trim(),b=by.value.trim(),f=fo.value.trim(),n=nt.value.trim(),i;
      if(!t){ms.textContent="Eser adı boş olamaz.";return;}
      for(i=0;i<own.length;i++)if(own[i]!==q&&own[i].title===t&&own[i].mk===q.mk){ms.textContent="Bu makamda aynı adlı başka bir eser var.";return;}
      q.title=t;
      if(b)q.by=b;else delete q.by;
      if(f)q.form=f;else delete q.form;
      if(n)q.note=n;else delete q.note;
      LE_ID=null;saveLib();renderLib();
    });
    w.appendChild(leField("Eser adı",ti));w.appendChild(leField("Besteci",by));w.appendChild(leField("Form (ör. Şarkı, İlahi)",fo));w.appendChild(leField("Not (en çok 300 harf)",nt));
    r.appendChild(ok);r.appendChild(no);w.appendChild(r);w.appendChild(ms);
    return w;
  }
  function libItemExtra(q,it,tx,bt){
    var d;
    if(q.note){var p=el("div","note",q.note);p.style.whiteSpace="pre-wrap";tx.appendChild(p);}
    if(!q.own)return;
    bt.insertBefore(leStar(q),bt.firstChild);
    d=el("button","btn","Düzenle");d.type="button";
    d.addEventListener("click",function(){LE_ID=(LE_ID===q.id?null:q.id);renderLib();});
    bt.insertBefore(d,bt.lastChild);
    if(LE_ID===q.id)tx.appendChild(leForm(q));
  }
/* ==[/ÖZELLİK: kütüphane düzenle]== */
