  function clRecord(id,ok,n,pass){
    if(!NC.on||NC.teacher||!NC.db||!NC.uid)return;
    var p=NC.pg||{done:{},tries:{},att:[]};
    p.done=JSON.parse(JSON.stringify(lsD));
    p.tries=p.tries||{};p.tries[id]=(p.tries[id]||0)+1;
    p.att=(p.att||[]).concat([{l:id,ok:ok,n:n,p:pass?1:0,t:Date.now()}]).slice(-40);
    p.last=Date.now();NC.pg=p;
    NC.db.doc("progress/"+NC.uid).set(p).catch(function(){$u("clSt").textContent="İlerleme kaydedilemedi. Bağlantıyı kontrol edin.";});
  }
  var NSK=["nd-usul-v1","nd-velvele-v1","nd-usul-ses-v1","nd-lib-v1","nd-mk-v1","nd-state-v2","nd-ex-v1","nd-akort-v1","nd-sym-cat-v1","theme","nd-help"];
  function lget(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  function clSettings(){
    var col=NC.db.collection("data/users/"+NC.uid);
    return col.get().then(function(qs){
      var rem={},ch=false;qs.docs.forEach(function(d){rem[d.id]=d.data();});
      NSK.forEach(function(k){
        var lv=lget(k),r=rem[k];
        if(r&&typeof r.v==="string"){NC.last[k]=r.v;if(r.v!==lv){try{localStorage.setItem(k,r.v);ch=true;}catch(e){}}}
      });
      var fl=false;try{fl=sessionStorage.getItem("nd-cl-rl")==="1";}catch(e){}
      if(ch&&!fl){try{sessionStorage.setItem("nd-cl-rl","1");}catch(e){}location.reload();return "reload";}
      return "ok";
    });
  }
  function clPush(){
    if(!NC.on||!NC.db||!NC.uid)return;
    NSK.forEach(function(k){
      var lv=lget(k);if(lv===null||lv===NC.last[k]||lv.length>700000)return;
      NC.last[k]=lv;
      NC.db.collection("data/users/"+NC.uid).doc(k).set({v:lv,t:Date.now()}).catch(function(){NC.last[k]=undefined;});
    });
  }
  function clInit(){
    var cl=window.claude;if(!cl||!cl.use){clSt();return;}
    var to=new Promise(function(r){setTimeout(function(){r("to");},10000);});
    Promise.race([Promise.all([cl.use("db"),cl.use("user")]),to]).then(function(x){
      if(x==="to"||!x[0]||!x[1]){clSt();return;}
      NC.db=x[0];NC.user=x[1];
      return Promise.all([NC.user.id(),NC.user.isOwner()]).then(function(v){
        NC.uid=v[0];NC.teacher=!!v[1];
        if(!NC.uid){NC.db=null;clSt();return;}
        return clSettings().then(function(st){
          if(st==="reload")return;
          NC.on=true;window.__ndTeacher=NC.teacher;
          setInterval(clPush,3000);window.addEventListener("pagehide",clPush);
          if(NC.teacher){$u("navHoca").hidden=false;clTeacher();clSt();lsHome();if(location.hash==="#hoca")window.dispatchEvent(new Event("hashchange"));return;}
          return NC.db.doc("progress/"+NC.uid).get().then(function(s){
            if(s.exists){NC.pg=s.data();lsD=NC.pg.done||{};}
            else{lsD={};NC.pg={done:{},tries:{},att:[],first:Date.now(),last:Date.now()};NC.db.doc("progress/"+NC.uid).set(NC.pg).catch(function(){});}
            lsSave();
            NC.db.doc("assign/"+NC.uid).onSnapshot(function(a){NC.asg=a.exists?a.data():null;clSt();lsHome();},function(){});
            clSt();lsHome();
          });
        });
      });
    }).catch(function(){NC.on=false;clSt();});
  }
  /* hoca paneli */
  function hcDate(t){return t?new Date(t).toLocaleString("tr-TR",{dateStyle:"short",timeStyle:"short"}):"-";}
  function hcName(id){var p=NC.prof[id];return (p&&p.name)||("Öğrenci …"+id.slice(-4));}
  function lsTitleOf(id){var a=lsAll(),i;for(i=0;i<a.length;i++)if(a[i].id===id)return a[i].t;return id;}
  function hcStat(done,kd){var a=lsAll(kd),d=0,sum=0,cnt=0;a.forEach(function(l){var v=done&&done[l.id];if(v){d++;var m=String(v).match(/(\d+)\s*\/\s*(\d+)/);if(m&&+m[2]){sum+=+m[1]/+m[2];cnt++;}}});return {d:d,t:a.length,sum:sum,cnt:cnt};}
  function clTeacher(){
    NC.db.collection("progress").onSnapshot(function(qs){
      NC.pgs={};qs.docs.forEach(function(d){NC.pgs[d.id]=d.data();});
      var ids=Object.keys(NC.pgs);
      var fin=function(){if(location.hash==="#hoca")hcRender(true);};
      if(NC.user.profiles&&ids.length)NC.user.profiles(ids).then(function(p){NC.prof=p||{};fin();}).catch(fin);else fin();
    },function(){});
    NC.db.collection("assign").onSnapshot(function(qs){NC.asgs={};qs.docs.forEach(function(d){NC.asgs[d.id]=d.data();});},function(){});
    window.addEventListener("hashchange",function(){if(location.hash==="#hoca")hcRender();});
  }
  function hcOpen(id){var a=NC.asgs[id];NC.sel=id;NC.edit={};((a&&a.lessons)||[]).forEach(function(x){NC.edit[x]=1;});NC.note=(a&&a.note)||"";hcRender();}
  function hcProg(box,id){
    var p=NC.pgs[id]||{},h=el("div","","");
    var u=hcStat(p.done,"usul"),n=hcStat(p.done,"nota"),mk=hcStat(p.done,"makam"),avg=(u.cnt+n.cnt+mk.cnt)?Math.round((u.sum+n.sum+mk.sum)/(u.cnt+n.cnt+mk.cnt)*100):null;
    h.appendChild(el("p","info","Usul dersleri: "+u.d+" / "+u.t+" · Nota dersleri: "+n.d+" / "+n.t+" · Makam dersleri: "+mk.d+" / "+mk.t+" · Ortalama başarı: "+(avg===null?"-":"%"+avg)+" · Son giriş: "+hcDate(p.last)));
    var d=el("div","panel","");d.style.marginBottom="12px";d.appendChild(el("h2","sub","Ders durumu"));
    lsAll().forEach(function(l){
      var v=p.done&&p.done[l.id],t=(p.tries&&p.tries[l.id])||0;
      var r=el("div","hcrow","");r.appendChild(el("span","",l.t+(NC.edit[l.id]?"":" (atanmadı)")));
      r.appendChild(el("small","",v?("✓ "+v+" · "+t+" deneme"):(t?(t+" deneme, geçmedi"):"Başlamadı")));d.appendChild(r);
    });
    h.appendChild(d);
    var d2=el("div","panel","");d2.appendChild(el("h2","sub","Son denemeler"));
    var at=(p.att||[]).slice().reverse().slice(0,20);
    if(!at.length)d2.appendChild(el("p","note","Henüz deneme yok."));
    at.forEach(function(x){var r=el("div","hcrow","");r.appendChild(el("span","",lsTitleOf(x.l)));r.appendChild(el("small","",x.ok+" / "+x.n+(x.p?" geçti":" geçmedi")+" · "+hcDate(x.t)));d2.appendChild(r);});
    h.appendChild(d2);box.innerHTML="";box.appendChild(h);
  }
  function hcRender(soft){
    var box=$u("hcBox");if(!box)return;
    if(soft&&NC.sel){var pb=$u("hcProg");if(pb)hcProg(pb,NC.sel);return;}
    box.innerHTML="";
    var ids=Object.keys(NC.pgs).sort(function(a,b){return (NC.pgs[b].last||0)-(NC.pgs[a].last||0);});
    if(!NC.sel){
      box.appendChild(el("p","note",ids.length?ids.length+" öğrenci kayıtlı.":"Henüz öğrenci yok. Öğrencileri sayfanın Paylaş menüsünden Katkıda bulunan olarak ekleyin. İlk girişlerinden sonra burada görünürler."));
      ids.forEach(function(id){
        var p=NC.pgs[id],u=hcStat(p.done,"usul"),n=hcStat(p.done,"nota"),a=NC.asgs[id],cnt=(a&&a.lessons)?a.lessons.length:0;
        var b=el("button","uitem","");b.type="button";b.className="uitem hcrow";
        b.appendChild(el("b","",hcName(id)));
        b.appendChild(el("small","","Usul "+u.d+"/"+u.t+" · Nota "+n.d+"/"+n.t+" · Makam "+hcStat(p.done,"makam").d+"/"+hcStat(p.done,"makam").t+" · Atanan: "+cnt+" · Son: "+hcDate(p.last)));
        b.addEventListener("click",function(){hcOpen(id);});box.appendChild(b);
      });
      return;
    }
    var id=NC.sel,back=el("button","btn","← Öğrenciler");back.type="button";back.addEventListener("click",function(){NC.sel=null;hcRender();});
    box.appendChild(back);box.appendChild(el("h2","sub",hcName(id)));
    var pb=el("div","","");pb.id="hcProg";box.appendChild(pb);
    var ed=el("div","panel","");ed.style.margin="12px 0";ed.appendChild(el("h2","sub","Ders ataması"));
    LSK.forEach(function(k){
      if(!k.L)return;
      var g=el("label","hcgrp","");var kc=document.createElement("input");kc.type="checkbox";g.appendChild(kc);g.appendChild(document.createTextNode(" "+k.t));ed.appendChild(g);
      var cbs=[];
      k.L.forEach(function(l){
        var r=el("label","hclr","");var c=document.createElement("input");c.type="checkbox";c.checked=!!NC.edit[l.id];
        c.addEventListener("change",function(){if(c.checked)NC.edit[l.id]=1;else delete NC.edit[l.id];sync();hcProg(pb,id);});
        cbs.push(c);r.appendChild(c);r.appendChild(document.createTextNode(" "+l.t));ed.appendChild(r);
      });
      function sync(){var on=cbs.filter(function(c){return c.checked;}).length;kc.checked=on===cbs.length;kc.indeterminate=on>0&&on<cbs.length;}
      kc.addEventListener("change",function(){k.L.forEach(function(l,i){cbs[i].checked=kc.checked;if(kc.checked)NC.edit[l.id]=1;else delete NC.edit[l.id];});hcProg(pb,id);});
      sync();
    });
    ed.appendChild(el("p","note","Not (öğrenci görür):"));
    var ta=document.createElement("textarea");ta.rows=2;ta.style.cssText="width:100%;box-sizing:border-box";ta.value=NC.note||"";ta.addEventListener("input",function(){NC.note=ta.value;});ed.appendChild(ta);
    var ac=el("div","actions","");var sv=el("button","btn primary","Atamayı kaydet");sv.type="button";var ms=el("span","note","");
    sv.addEventListener("click",function(){
      NC.db.doc("assign/"+id).set({lessons:Object.keys(NC.edit),note:NC.note||"",updated:Date.now()}).then(function(){ms.textContent="Kaydedildi.";}).catch(function(){ms.textContent="Kaydedilemedi.";});
    });
    ac.appendChild(sv);ac.appendChild(ms);ed.appendChild(ac);box.appendChild(ed);
    hcProg(pb,id);
  }
  clInit();

  /* ==[ÖZELLİK: akort (ney) · Claude]== */
/*TN-DSP*/
function tnDetect(buf,sr,opt){
  var N=2560,tmax=Math.min(Math.floor(sr/55),buf.length-N-2),tmin=Math.max(6,Math.floor(sr/2400)),i,t,mean=0,rms=0,off,x;
  if(tmax<tmin+4)return null;
  off=buf.length-N-tmax-1;
  x=new Float32Array(N+tmax+1);
  for(i=0;i<x.length;i++)mean+=buf[off+i];
  mean/=x.length;
  for(i=0;i<x.length;i++)x[i]=buf[off+i]-mean;
  for(i=0;i<N;i++)rms+=x[i]*x[i];
  rms=Math.sqrt(rms/N);
  if(rms<0.004)return null;
  var ns=new Float32Array(tmax+2),ac,m,e0=0,e1;
  for(i=0;i<N;i++)e0+=x[i]*x[i];
  e1=e0;
  for(t=1;t<=tmax;t++){
    ac=0;
    for(i=0;i<N;i++)ac+=x[i]*x[i+t];
    e1+=x[N+t-1]*x[N+t-1]-x[t-1]*x[t-1];
    m=e0+e1;
    ns[t]=m>0?2*ac/m:0;
  }
  var best=-1,reg=[],pk=0,pt=0,inReg=false,started=false;
  for(t=1;t<tmax;t++){
    if(!started){if(ns[t]<0)started=true;continue;}
    if(ns[t]>0&&ns[t-1]<=0){inReg=true;pk=0;pt=0;}
    if(inReg){
      if(ns[t]>pk&&ns[t]>=ns[t-1]&&ns[t]>=ns[t+1]){pk=ns[t];pt=t;}
      if(ns[t]<=0&&ns[t-1]>0){if(pt>=tmin){reg.push([pt,pk]);if(pk>best)best=pk;}inReg=false;}
    }
  }
  if(inReg&&pt>=tmin&&pk>0){reg.push([pt,pk]);if(pk>best)best=pk;}
  if(opt&&opt.f0){/* odak: yalnızca hedef sese (herhangi bir oktavda) yakın dönemleri kabul et */
    reg=reg.filter(function(r){var cc=1200*Math.log(sr/r[0]/opt.f0)/Math.LN2;cc=((cc%1200)+1800)%1200-600;return Math.abs(cc)<=opt.w;});
    best=-1;for(i=0;i<reg.length;i++)if(reg[i][1]>best)best=reg[i][1];
  }
  if(best<0.5||!reg.length)return null;
  var c=null;
  for(i=0;i<reg.length;i++)if(reg[i][1]>=0.88*best){c=reg[i];break;}
  t=c[0];
  var a=ns[t-1],b=ns[t],d=ns[t+1],den=a-2*b+d,del=den?0.5*(a-d)/den:0;
  if(Math.abs(del)>1)del=0;
  return {f:sr/(t+del),c:b,rms:rms};
}
/*/TN-DSP*/

  var TN_AH=[[-17,"Bolâhenk","Mi3","≈104 cm"],[-16,"Davud–Bolâhenk mabeyni","Fa3","≈97 cm"],[-15,"Davud","Fa♯3","≈91 cm"],[-14,"Şah","Sol3","≈86 cm"],[-13,"Mansur–Şah mabeyni","Sol♯3","≈82 cm"],[-12,"Mansur","La3","≈78 cm"],[-11,"Kız–Mansur mabeyni","Si♭3","≈74,5 cm"],[-10,"Kız","Si3","≈71 cm"],[-9,"Yıldız","Do4","≈66,5 cm"],[-8,"Müstahsen","Do♯4","≈62 cm"],[-7,"Süpürde","Re4","≈58 cm"],[-6,"Bolâhenk–Süpürde mabeyni","Mi♭4","≈55 cm"],[-5,"Bolâhenk nısfiye","Mi4","≈52 cm"]];
  var TN_NM=["La","Si♭","Si","Do","Do♯","Re","Mi♭","Mi","Fa","Fa♯","Sol","Sol♯"];
