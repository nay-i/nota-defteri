/* ==[ÖZELLİK: kütüphane arama · Claude]== */
  /* Kütüphane sayfasına arama kutusu, usul / form süzgeci ve sıralama ekler. Kendi arayüzünü kütüphane listesinin hemen üstüne kendisi koyar (HTML dosyasına dokunmaz). renderLib() listeyi libFilter() ile süzer. */
  var LQ={q:"",us:"",form:"",sort:"",fav:false},LQ_UI=null;
  function lqNorm(s){return String(s||"").toLocaleLowerCase("tr").replace(/[âä]/g,"a").replace(/[îı]/g,"i").replace(/[ûü]/g,"u").replace(/ö/g,"o").replace(/ş/g,"s").replace(/ç/g,"c").replace(/ğ/g,"g");}
  function lqText(q){return lqNorm([q.title,q.by,q.mk,q.us,q.form,q.sub,q.src,q.gt,q.note].filter(Boolean).join(" "));}
  function lqUniq(a,k){var m={},r=[];a.forEach(function(q){var v=q[k];if(v&&!m[v]){m[v]=1;r.push(v);}});return r.sort(function(x,y){return x.localeCompare(y,"tr");});}
  function lqOpts(sel,vals,all){
    var cur=sel.value,o=document.createElement("option");
    sel.innerHTML="";o.value="";o.textContent=all;sel.appendChild(o);
    vals.forEach(function(v){var x=document.createElement("option");x.value=v;x.textContent=v;sel.appendChild(x);});
    sel.value=vals.indexOf(cur)>=0?cur:"";return sel.value;
  }
  function lqLab(t,x){var l=el("label","field");l.appendChild(el("span","",t));l.appendChild(x);return l;}
  function lqUi(){
    if(LQ_UI)return LQ_UI;
    var box=document.getElementById("libList");if(!box||!box.parentNode)return null;
    var w=el("div","lq"),q=document.createElement("input"),us=document.createElement("select"),fo=document.createElement("select"),so=document.createElement("select"),cl=el("button","btn","Süzgeçleri temizle"),cnt=el("div","note",""),fv=document.createElement("input"),fl=el("label","chk");
    w.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin:0 0 12px";
    q.type="search";q.placeholder="Eser, besteci, makam ara";q.setAttribute("autocomplete","off");q.maxLength=60;q.style.minWidth="160px";
    [["","Eklenme sırası"],["ad","Ad (A–Z)"],["by","Besteci"],["mk","Makam"],["n","Nota sayısı (çoktan aza)"],["own","Kendi eserlerim önce"],["fav","Sık kullanılanlar önce"]].forEach(function(o){var x=el("option","",o[1]);x.value=o[0];so.appendChild(x);});
    fv.type="checkbox";fl.appendChild(fv);fl.appendChild(document.createTextNode(" ★ Yalnız sık kullanılanlar"));cl.type="button";cl.hidden=true;cnt.style.cssText="flex-basis:100%;margin:0";
    q.addEventListener("input",function(){LQ.q=q.value;renderLib();});
    us.addEventListener("change",function(){LQ.us=us.value;renderLib();});
    fo.addEventListener("change",function(){LQ.form=fo.value;renderLib();});
    so.addEventListener("change",function(){LQ.sort=so.value;renderLib();});
    fv.addEventListener("change",function(){LQ.fav=fv.checked;renderLib();});
    cl.addEventListener("click",function(){LQ.q="";LQ.us="";LQ.form="";q.value="";us.value="";fo.value="";LQ.fav=false;fv.checked=false;renderLib();q.focus();});
    w.appendChild(lqLab("Ara",q));w.appendChild(lqLab("Usul",us));w.appendChild(lqLab("Form",fo));w.appendChild(lqLab("Sırala",so));w.appendChild(fl);w.appendChild(cl);w.appendChild(cnt);
    box.parentNode.insertBefore(w,box);
    LQ_UI={q:q,us:us,form:fo,sort:so,clear:cl,cnt:cnt,fav:fv};return LQ_UI;
  }
  function libFilter(L){
    if(!LQ)return L;/* renderLib ilk açılışta bu dosyadan önce çalışır; değişkenler henüz atanmamıştır */
    var u=lqUi();if(!u)return L;
    var all=allLib(),ws,R,act,cmp,i;
    LQ.us=lqOpts(u.us,lqUniq(all,"us"),"Tüm usuller");LQ.form=lqOpts(u.form,lqUniq(all,"form"),"Tüm formlar");
    ws=lqNorm(LQ.q).split(/\s+/).filter(Boolean);
    R=L.filter(function(q){
      var t,j;
      if(LQ.us&&q.us!==LQ.us)return false;
      if(LQ.form&&q.form!==LQ.form)return false;
      if(LQ.fav&&!q.fav)return false;
      if(ws.length){t=lqText(q);for(j=0;j<ws.length;j++)if(t.indexOf(ws[j])<0)return false;}
      return true;
    });
    act=!!(ws.length||LQ.us||LQ.form||LQ.fav);
    if(LQ.sort){
      cmp={
        ad:function(a,b){return String(a.title).localeCompare(String(b.title),"tr");},
        by:function(a,b){return (a.by?0:1)-(b.by?0:1)||String(a.by||"").localeCompare(String(b.by||""),"tr")||String(a.title).localeCompare(String(b.title),"tr");},
        mk:function(a,b){return String(a.mk).localeCompare(String(b.mk),"tr")||String(a.title).localeCompare(String(b.title),"tr");},
        n:function(a,b){return b.notes.length-a.notes.length;},
        fav:function(a,b){return (b.fav?1:0)-(a.fav?1:0)||String(a.title).localeCompare(String(b.title),"tr");},
        own:function(a,b){return (b.own?1:0)-(a.own?1:0)||String(a.title).localeCompare(String(b.title),"tr");}
      }[LQ.sort];
      R=R.map(function(q,k){return [q,k];}).sort(function(a,b){return cmp(a[0],b[0])||a[1]-b[1];}).map(function(p){return p[0];});
    }
    u.clear.hidden=!act;
    u.cnt.textContent=act?L.length+" eserden "+R.length+" tanesi gösteriliyor.":L.length+" eser";
    return R;
  }
  try{renderLib();}catch(e){}/* arayüz ve süzgeç seçenekleri ilk açılışta kurulsun */
/* ==[/ÖZELLİK: kütüphane arama]== */
