  (function(){
    var sel=document.getElementById("libMk"),o=el("option","","Tümü");o.value="";sel.appendChild(o);
    MK.forEach(function(m){var x=el("option","",m.name);x.value=m.name;sel.appendChild(x);});
    sel.addEventListener("change",function(){armed=null;renderLib();});
  })();
  document.getElementById("libSave").addEventListener("click",function(){
    var t=ttl.value.trim();
    if(!t){libMsg.textContent="Kütüphaneye kaydetmek için eser adı yazın.";return;}
    if(!notes.length){libMsg.textContent="Kütüphaneye kaydedilecek nota yok.";return;}
    var nm=MK[+mkm.value].name,k=-1,i;
    for(i=0;i<own.length;i++)if(own[i].title===t&&own[i].mk===nm)k=i;
    if(k<0&&own.length>=LIB_MAX){libMsg.textContent="Kütüphane dolu ("+LIB_MAX+" eser). Önce bir eseri silin.";return;}
    var rec={id:k>=0?own[k].id:"u"+Date.now(),title:t,mk:nm,us:usl.value,tp:tmp.value,key:key.slice(),kn:kn,pu:pu,src:curSrc,by:curBy,form:curForm,sub:curSub,gt:curGt,sec:curSec,pub:curPub,ua:curUa,na:curNa,up:usPre?1:0,pdf:(k>=0&&own[k].pdf)||curPdf||undefined,ney:(k>=0&&own[k].ney)||undefined,fav:(k>=0&&own[k].fav)||undefined,note:(k>=0&&own[k].note)||undefined,notes:JSON.parse(JSON.stringify(notes)),own:true};
    if(k>=0)own[k]=rec;else own.push(rec);
    saveLib();renderLib();
    libMsg.textContent=(k>=0?"Kütüphanede güncellendi: ":"Kütüphaneye kaydedildi: ")+t+" ("+nm+").";
  });
  ttl.addEventListener("input",function(){updTtl();save();});
  var TBL=[[48,1,1],[32,1,0],[24,2,1],[16,2,0],[12,4,1],[8,4,0],[6,8,1],[4,8,0],[3,16,1],[2,16,0],[1.5,32,1],[1,32,0]],
      LET={C:0,D:1,E:2,F:3,G:4,A:5,B:6},NATP=[0,9,18,22,31,40,49];
  function decomp(u){
    var i,l=[],r=u,g=0;
    for(i=0;i<TBL.length;i++)if(Math.abs(TBL[i][0]-u)<1e-6)return {l:[{d:TBL[i][1],p:TBL[i][2]}],ok:true};
    while(r>0.49&&g++<8){
      for(i=0;i<TBL.length;i++)if(TBL[i][0]<=r+1e-6){l.push({d:TBL[i][1],p:TBL[i][2]});r-=TBL[i][0];break;}
      if(i===TBL.length)break;
    }
    return {l:l,ok:false};
  }
  function symRows(txt){
    var out=[],lines=txt.split(/\r?\n/),i,t,w,named,r;
    for(i=0;i<lines.length;i++){
      if(!lines[i].trim()||/^\s*Sira\b/i.test(lines[i]))continue;
      t=lines[i].split("\t");
      if(t.length>=12){r={kod:t[1].trim(),nAE:t[3].trim(),kAE:t[5],pay:t[6],payda:t[7],soz:(t[11]||"").trim(),off:t[12]};}
      else{
        w=lines[i].trim().split(/\s+/);if(w.length<9)continue;
        named=isNaN(parseFloat(w[2]));
        r=named?{kod:w[1],nAE:w[3],kAE:w[5],pay:w[6],payda:w[7],soz:w[11]||"",off:w[w.length-1]}
               :{kod:w[1],nAE:"",kAE:w[3],pay:w[4],payda:w[5],soz:w[9]||"",off:w[w.length-1]};
      }
      out.push(r);
    }
    return out;
  }
  function symConvert(txt,ri){
    var rows=symRows(txt),ky=MK[ri].key,res=[],rep={flag:0,usul:"",unsup:0,skip:0,pu:0,us:null},
        usul=null,mlen=1,first=null,i,r,f,u,dc,m,n,acc,calc,fl,k,j,o;
    for(i=0;i<rows.length;i++){
      r=rows[i];
      if(r.kod==="51"){
        if(usul===null){
          usul=r.soz;f=(+r.pay)/(+r.payda);if(f>0)mlen=f;
          var lo=usul.toLocaleLowerCase("tr"),nm=null,q;
          for(q in US)if(q.toLocaleLowerCase("tr")===lo)nm=q;
          if(!nm)for(q in US)if(US[q][0]===+r.pay&&US[q][1]===+r.payda)nm=q;
          rep.us=nm;rep.usul=usul;
        }
        continue;
      }
      if(r.kod!=="9")continue;
      f=(+r.pay)/(+r.payda);u=f*32;
      if(!(u>0)){rep.skip++;continue;}
      dc=decomp(u);fl=!dc.ok;
      if(!dc.l.length){rep.skip++;continue;}
      if(first===null)first=+r.off||0;
      if(r.nAE==="Es"||(+r.kAE)<0){
        dc.l.forEach(function(x){var o={r:1,d:x.d};if(x.p)o.p=1;if(fl)o.s=1;res.push(o);});
      }else{
        m=/^([A-G])(\d)(?:([#b])(\d+))?$/.exec(r.nAE);
        if(!m){rep.skip++;continue;}
        j=LET[m[1]];n=(+m[2]-4)*7+j;
        calc=(+r.kAE)-265-53*(+m[2]-4)-NATP[j];
        acc=m[3]?(m[3]==="#"?1:-1)*(+m[4]):0;
        if(acc!==calc){acc=calc;fl=true;}
        if(n<NMIN){n+=7;fl=true;}else if(n>NMAX){n-=7;fl=true;}
        k=acc===ky[j]?0:(acc===0?"n":acc);
        dc.l.forEach(function(x,xi){var o={n:n,k:k,d:x.d};if(x.p)o.p=1;if(fl)o.s=1;if(xi<dc.l.length-1)o.t=1;res.push(o);});
      }
      if(fl){rep.flag++;if(!dc.ok)rep.unsup++;}
    }
    var st=first!==null?(first/mlen)%1:0;
    if(st>0.001)rep.pu=Math.round((1-st)*mlen*16*100)/100;
    rep.notes=res;return rep;
  }
  function applyImport(rp,ri,title,by,form){
    pushHist(true);
    mkm.value=ri;lastMk=mkm.value;key=MK[ri].key.slice();kn=MK[ri].karar;
    if(rp.us)usl.value=rp.us;
    notes=rp.notes;pu=rp.pu;curSrc="SymbTr (CC BY-NC-SA 4.0)";curBy=by||"";curForm=form||"";curSub="";curGt="";curSec="";curPub="";curUa="";curNa="";setPdf(null);
    if(title)ttl.value=title;
    syncKar();commit();
    var t=rp.notes.filter(function(o){return o.r!==1}).length+" nota içe aktarıldı";
    if(rp.pu)t+=" · çıkışlı başlangıç";
    if(rp.us===null)t+=" · usul ("+rp.usul+") listede yok, mevcut usul bırakıldı";
    if(rp.skip)t+=" · "+rp.skip+" satır atlandı";
    inf.textContent+=" · "+t;
    location.hash="yazim";
    return t;
  }
  (function(){
    var CK="nd-sym-cat-v1",BR="master",cat=null,
        msg=document.getElementById("symMsg"),box=document.getElementById("symList"),q=document.getElementById("symQ");
    function fold(t){
      return (t||"").toLocaleLowerCase("tr").replace(/ç/g,"c").replace(/ğ/g,"g").replace(/ı/g,"i").replace(/ö/g,"o")
        .replace(/ş/g,"s").replace(/ü/g,"u").replace(/â/g,"a").replace(/î/g,"i").replace(/û/g,"u");
    }
    function pretty(t){return (t||"").replace(/_/g," ").replace(/(^|\s)\S/g,function(c){return c.toLocaleUpperCase("tr");});}
    function parse(n){
      var b=n.replace(/\.txt$/i,""),p=b.split("--");
      return p.length>=4?{mk:p[0],form:p[1],us:p[2],name:p[3],by:p[4]||""}:{mk:"",form:"",us:"",name:b,by:""};
    }
    function jget(u){return fetch(u).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json();});}
    function loadCat(){
      if(cat)return Promise.resolve(cat);
      try{var c=JSON.parse(localStorage.getItem(CK));if(Array.isArray(c)&&c.length){cat=c;return Promise.resolve(cat);}}catch(e){}
      msg.textContent="Eser listesi indiriliyor…";
      return jget("https://api.github.com/repos/MTG/SymbTr/git/trees/"+BR).then(function(j){
        var t=(j.tree||[]).filter(function(x){return x.path==="txt";})[0];
        if(!t)throw new Error("txt klasörü bulunamadı");
        return jget("https://api.github.com/repos/MTG/SymbTr/git/trees/"+t.sha);
      }).then(function(j){
        cat=(j.tree||[]).map(function(x){return x.path;}).filter(function(n){return /\.txt$/i.test(n);});
        if(!cat.length)throw new Error("liste boş");
        try{localStorage.setItem(CK,JSON.stringify(cat));}catch(e){}
        return cat;
      });
    }
    function fail(e){
      msg.textContent="Bu sayfa GitHub’a bağlanamadı ("+(e&&e.message?e.message:"hata")+"). Eseri GitHub’da bulup dosyayı indirin ve “Dosyadan ekle” ile seçin; ya da içeriğini kopyalayıp aşağıdaki “Elle içe aktar”a yapıştırın.";
    }
    function openSym(n){
      var f=parse(n),ri=0,i,mf=fold(f.mk);
      msg.textContent="Eser indiriliyor…";
      for(i=1;i<MK.length;i++)if(fold(MK[i].name).replace(/[\s_-]+/g,"")===mf.replace(/[\s_-]+/g,""))ri=i;
      fetch("https://raw.githubusercontent.com/MTG/SymbTr/"+BR+"/txt/"+encodeURIComponent(n))
        .then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.text();})
        .then(function(tx){
          var rp=symConvert(tx,ri);
          if(!rp.notes.length){msg.textContent="Bu dosyadan nota okunamadı.";return;}
          if(rp.notes.length>NOTE_MAX){msg.textContent="Eser "+rp.notes.length+" nota; sınır "+NOTE_MAX+".";return;}
          var t=applyImport(rp,ri,pretty(f.name),pretty(f.by),pretty(f.form));
          if(!ri&&f.mk)inf.textContent+=" · Makam ("+pretty(f.mk)+") programda tanımlı değil, donanımsız açıldı; işaretler tek tek yazıldı.";
          msg.textContent=t+".";
        }).catch(fail);
    }
    function show(out,total){
      box.innerHTML="";
      msg.textContent=out.length+" eser bulundu ("+total+" eser içinde)"+(out.length>40?" · ilk 40 gösteriliyor, aramayı daraltın":"");
      out.slice(0,40).forEach(function(n){
        var f=parse(n),it=el("div","item"),tx=el("div"),bt=el("div","btns");
        tx.appendChild(el("h3","",pretty(f.name)));
        tx.appendChild(el("p","",[pretty(f.mk),pretty(f.form),pretty(f.us),pretty(f.by)].filter(Boolean).join(" · ")));
        var b=el("button","btn primary","Yazıma aç");b.type="button";b.addEventListener("click",function(){openSym(n);});
        bt.appendChild(b);it.appendChild(tx);it.appendChild(bt);box.appendChild(it);
      });
    }
    function go(){
      var w=fold(q.value).split(/\s+/).filter(Boolean);
      loadCat().then(function(c){
        show(c.filter(function(n){var f=fold(n);return w.every(function(x){return f.indexOf(x)>=0;});}),c.length);
      }).catch(fail);
    }
    document.getElementById("symGo").addEventListener("click",go);
    q.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();go();}});
  })();
  (function(){
    var sel=document.getElementById("impMk");
    MK.forEach(function(m,i){var x=el("option","",m.name);x.value=i;sel.appendChild(x);});
    document.getElementById("impGo").addEventListener("click",function(){
      var msg=document.getElementById("impMsg"),tx=document.getElementById("impTx").value;
      if(!tx.trim()){msg.textContent="Önce SymbTr txt içeriğini yapıştırın.";return;}
      var ri=+sel.value,rp=symConvert(tx,ri);
      if(!rp.notes.length){msg.textContent="Nota bulunamadı. Sütunlar sekmeyle ayrılmış SymbTr txt içeriği olmalı.";return;}
      if(rp.notes.length>NOTE_MAX){msg.textContent="Eser "+rp.notes.length+" nota; sınır "+NOTE_MAX+".";return;}
      document.getElementById("impMsg").textContent=applyImport(rp,ri,"","","")+".";
    });
  })();
  var curPdf=null;
  function setPdf(p){curPdf=p||null;var a=document.getElementById("pdfA");a.hidden=!curPdf;if(curPdf)a.href="/_blob/"+curPdf.id;}
  function fold2(t){return (t||"").toLocaleLowerCase("tr").replace(/ç/g,"c").replace(/ğ/g,"g").replace(/ı/g,"i").replace(/ö/g,"o").replace(/ş/g,"s").replace(/ü/g,"u").replace(/â/g,"a").replace(/î/g,"i").replace(/û/g,"u");}
  function fillWork(){
    var s=document.getElementById("fWork"),v=s.value;s.innerHTML="";
    if(!own.length){var o0=el("option","","Önce eseri kütüphaneye kaydedin");o0.value="";s.appendChild(o0);return;}
    own.forEach(function(q,i){var o=el("option","",q.title+" ("+q.mk+")");o.value=i;s.appendChild(o);});
    if(v!==""&&+v<own.length)s.value=v;
  }
  (function(){var s=document.getElementById("fMk"),o=el("option","","Otomatik (dosya adından)");o.value=-1;s.appendChild(o);
    MK.forEach(function(m,i){var x=el("option","",m.name);x.value=i;s.appendChild(x);});})();
  var fm=document.getElementById("fileMsg"),fin=document.getElementById("fileIn");
  function nameInfo(fn){
    var b=fn.replace(/\.[^.]+$/,""),p=b.split("--");
    function pr(t){return (t||"").replace(/_/g," ").replace(/(^|\s)\S/g,function(c){return c.toLocaleUpperCase("tr");});}
    return p.length>=4?{mk:p[0],name:pr(p[3]),by:pr(p[4]||""),form:pr(p[1])}:{mk:"",name:pr(b),by:"",form:""};
  }
  function pickMk(sel,nameMk){var v=+sel,f=fold2(nameMk),i;if(v>=0)return v;for(i=1;i<MK.length;i++)if(fold2(MK[i].name).replace(/[\s_-]+/g,"")===f.replace(/[\s_-]+/g,""))return i;return 0;}
  function readText(f){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result));};r.onerror=function(){rej(new Error("okunamadı"));};r.readAsText(f);});}
  function isMu2(tx){return /Legato%/.test((tx.split(/\r?\n/,1)[0]||""));}
  function mu2ToSym(tx){
    var SN={Do:"C",Re:"D",Mi:"E",Fa:"F",Sol:"G",La:"A",Si:"B"},LT="CDEFGAB",out=[],ls=tx.split(/\r?\n/),i,t,m,pay,pd,off,j,ac,kae,nae,c=0;
    for(i=1;i<ls.length;i++){
      t=ls[i].split("\t");
      if(t[0]==="51"){out.push([++c,"51","","","","",t[2]||"",t[3]||"","","","",(t[7]||"").trim(),""].join("\t"));continue;}
      if(t[0]!=="9"||!t[2]||!t[3])continue;
      pay=+t[2];pd=+t[3];off=(+t[9]||0)-pay/pd;
      m=/^(Do|Re|Mi|Fa|Sol|La|Si)(\d)(?:([#b])(\d+))?$/.exec((t[1]||"").trim());
      if(m){
        j=LT.indexOf(SN[m[1]]);ac=m[3]?(m[3]==="#"?1:-1)*(+m[4]):0;
        kae=265+53*(+m[2]-4)+NATP[j]+ac;nae=SN[m[1]]+m[2]+(m[3]?m[3]+m[4]:"");
      }else{nae="Es";kae=-1;}
      out.push([++c,"9","",nae,"",kae,pay,pd,"","","","",off].join("\t"));
    }
    return out.join("\n");
  }
  function xmlConvert(txt,ri){
    var doc=new DOMParser().parseFromString(txt,"application/xml");
    if(doc.getElementsByTagName("parsererror").length)return null;
    var ky=MK[ri].key,res=[],rep={flag:0,skip:0,pu:0,us:null,usul:"",title:"",by:"",unsup:0},div=1,voice=null,i,j,e,fl,u,dc,n,acc,k,st,oc,al,v,d,tm,q;
    function tx(p,t){var x=p.getElementsByTagName(t)[0];return x?x.textContent.trim():"";}
    var wt=doc.getElementsByTagName("work-title")[0]||doc.getElementsByTagName("movement-title")[0];
    if(wt)rep.title=wt.textContent.trim();
    var cr=doc.getElementsByTagName("creator");
    for(i=0;i<cr.length;i++)if(cr[i].getAttribute("type")==="composer")rep.by=cr[i].textContent.trim();
    var part=doc.getElementsByTagName("part")[0];if(!part)return null;
    var ms=part.getElementsByTagName("measure");
    for(i=0;i<ms.length;i++){
      for(j=0;j<ms[i].children.length;j++){
        e=ms[i].children[j];
        if(e.tagName==="attributes"){
          if(tx(e,"divisions"))div=+tx(e,"divisions")||div;
          tm=e.getElementsByTagName("time")[0];
          if(tm&&!rep.usul){var b1=+tx(tm,"beats"),b2=+tx(tm,"beat-type");rep.usul=b1+"/"+b2;
            for(q in US)if(US[q][0]===b1&&US[q][1]===b2&&!rep.us)rep.us=q;}
          continue;
        }
        if(e.tagName!=="note")continue;
        if(e.getElementsByTagName("grace").length||e.getElementsByTagName("chord").length){rep.skip++;continue;}
        v=tx(e,"voice")||"1";if(voice===null)voice=v;if(v!==voice){rep.skip++;continue;}
        d=+tx(e,"duration");if(!(d>0)){rep.skip++;continue;}
        u=d/div/4*32;dc=decomp(u);fl=!dc.ok;
        if(!dc.l.length){rep.skip++;continue;}
        if(e.getElementsByTagName("rest").length){
          dc.l.forEach(function(x){var o={r:1,d:x.d};if(x.p)o.p=1;if(fl)o.s=1;res.push(o);});
        }else{
          st=tx(e,"step");oc=+tx(e,"octave");al=parseFloat(tx(e,"alter")||"0")||0;
          if(!(st in LET)||isNaN(oc)){rep.skip++;continue;}
          n=(oc-4)*7+LET[st];acc=Math.round(al*53/12);
          if(al!==0)fl=true;
          if(n<NMIN){n+=7;fl=true;}else if(n>NMAX){n-=7;fl=true;}
          k=acc===ky[LET[st]]?0:(acc===0?"n":acc);
          var tst=Array.prototype.some.call(e.getElementsByTagName("tie"),function(z){return z.getAttribute("type")==="start";});
          dc.l.forEach(function(x,xi){var o={n:n,k:k,d:x.d};if(x.p)o.p=1;if(fl)o.s=1;if(xi<dc.l.length-1||tst)o.t=1;res.push(o);});
        }
        if(fl){rep.flag++;if(!dc.ok)rep.unsup++;}
      }
    }
    rep.notes=res;return rep;
  }
  function exportWorks(arr,name){
    var data=JSON.stringify({nd:1,works:arr.map(function(q){var c=JSON.parse(JSON.stringify(q));delete c.own;delete c.id;delete c.pdf;return c;})},null,1);
    var fn=(name||"nota-defteri").replace(/[\\\/:*?"<>|]+/g,"").trim().replace(/\s+/g,"_")+".nd.json";
    var plain=function(){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));a.download=fn;document.body.appendChild(a);a.click();a.remove();fm.textContent="Dosya indirildi: "+fn;};
    if(!(window.claude&&claude.use)){plain();return;}
    claude.use("downloads").then(function(dl){
      if(!dl){plain();return null;}
      return dl.save({filename:fn,data:data}).then(function(){fm.textContent="İndirme onaya sunuldu: "+fn;});
    }).catch(function(){fm.textContent="Dosya kaydedilemedi ya da iptal edildi.";});
  }
