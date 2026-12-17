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
function tnDetect(buf,sr){
  var N=2048,tmax=Math.min(Math.floor(sr/120),buf.length-N-2),tmin=Math.max(6,Math.floor(sr/2400)),i,t,mean=0,rms=0,off,x;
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
  var tnS={ah:3,mode:"karar",ref:440,ince:0,tol:3},tnMs=null,tnCtx=null,tnAn=null,tnBuf=null,tnRaf=0,tnT=0,tnHist=[],tnLast=0,tnHold=false,tnShown=null,tnQuiet=0,tnOsc=null;
  function tnLoad(){try{var o=JSON.parse(localStorage.getItem("nd-akort-v1")||"null");if(o){if(o.ah>=0&&o.ah<TN_AH.length)tnS.ah=o.ah|0;if(/^(karar|perde|serbest)$/.test(o.mode))tnS.mode=o.mode;if(o.ref>=400&&o.ref<=480)tnS.ref=+o.ref;if(o.ince>=-50&&o.ince<=50)tnS.ince=+o.ince;if([1,2,3,5].indexOf(+o.tol)>=0)tnS.tol=+o.tol;}}catch(e){}}
  function tnSave(){try{localStorage.setItem("nd-akort-v1",JSON.stringify(tnS));}catch(e){}}
  function tnRefHz(){return tnS.ref*Math.pow(2,tnS.ince/1200);}
  function tnKr(){return tnRefHz()*Math.pow(2,TN_AH[tnS.ah][0]/12);}
  function tnFmt(x,d){return x.toFixed(d).replace(".",",");}
  function tnNameOf(n){var i=((n%12)+12)%12,oct=Math.floor((n+9)/12)+4;return TN_NM[i]+oct;}
  function tnAnalyse(f){
    var rf=tnRefHz(),kr=tnKr(),tf,name,sub,k,j,n;
    if(tnS.mode==="karar"){k=Math.round(Math.log(f/kr)/Math.LN2);tf=kr*Math.pow(2,k);n=Math.round(12*Math.log(tf/rf)/Math.LN2);name=tnNameOf(n);sub=TN_AH[tnS.ah][1]+" neyi karar sesi"+(k?(k>0?" (+"+k+" oktav)":" ("+k+" oktav)"):"");}
    else if(tnS.mode==="perde"){j=Math.round(53*Math.log(f/kr)/Math.LN2);tf=kr*Math.pow(2,j/53);n=Math.round(12*Math.log(tf/rf)/Math.LN2);name=tnNameOf(n);sub="karardan "+(j>=0?"+":"−")+Math.abs(j)+" koma (yaklaşık "+name+")";}
    else{n=Math.round(12*Math.log(f/rf)/Math.LN2);tf=rf*Math.pow(2,n/12);name=tnNameOf(n);sub="12 sesli ölçüm";}
    return {name:name,tf:tf,c:1200*Math.log(f/tf)/Math.LN2,sub:sub};
  }
  function tnBuildG(){
    var g=$u("tnG"),h="",a,i,x1,y1,x2,y2,r1,r2,cx=160,cy=172,R=140,t,maj;
    function pt(r,c){var an=(c*55/50-90)*Math.PI/180;return [cx+r*Math.cos(an),cy+r*Math.sin(an)];}
    for(i=-50;i<=50;i+=5){maj=i%10===0;a=pt(R,i);t=pt(R-(maj?16:9),i);h+='<line class="tk'+(maj?' tkM':'')+'" x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+t[0].toFixed(1)+'" y2="'+t[1].toFixed(1)+'"/>';}
    [-50,-25,0,25,50].forEach(function(c){var p=pt(R+12,c);h+='<text x="'+p[0].toFixed(1)+'" y="'+(p[1]+4).toFixed(1)+'">'+(c>0?"+":"")+c+'</text>';});
    g.innerHTML='<path class="tk" fill="none" d="M '+pt(R,-50)[0].toFixed(1)+' '+pt(R,-50)[1].toFixed(1)+' A '+R+' '+R+' 0 0 1 '+pt(R,50)[0].toFixed(1)+' '+pt(R,50)[1].toFixed(1)+'"/><path id="tnZ" class="zone" d=""/>'+h+'<g id="tnNd"><line class="nd" x1="160" y1="172" x2="160" y2="46"/></g><circle class="hub" cx="160" cy="172" r="7"/><text x="22" y="186">♭ pes</text><text x="298" y="186">tiz ♯</text>';
    tnZone();
  }
  function tnZone(){
    var z=$u("tnZ");if(!z)return;var cx=160,cy=172,R=124;
    function P(c){var an=(c*55/50-90)*Math.PI/180;return (cx+R*Math.cos(an)).toFixed(1)+" "+(cy+R*Math.sin(an)).toFixed(1);}
    z.setAttribute("d","M "+P(-tnS.tol)+" A "+R+" "+R+" 0 0 1 "+P(tnS.tol));
  }
  function tnShow(f){
    var N=$u("tnNote"),S=$u("tnSub"),H=$u("tnHz"),C=$u("tnCt"),T=$u("tnTg"),St=$u("tnSt"),Nd=$u("tnNd"),r,c,ok,cls;
    if(!(f>0)){
      Nd.style.transform="rotate(0deg)";Nd.style.opacity=".25";
      if(!tnHold){N.textContent="—";S.textContent=tnMs?"Bir ses çalın":"";H.textContent="—";C.textContent="—";T.textContent=tnMs?tnFmt(tnS.mode==="serbest"?tnRefHz():tnKr(),2)+" Hz":"—";}
      return;
    }
    r=tnAnalyse(f);c=r.c;Nd.style.opacity="1";
    Nd.style.transform="rotate("+(Math.max(-50,Math.min(50,c))*55/50)+"deg)";
    N.textContent=r.name;S.textContent=r.sub;H.textContent=tnFmt(f,1)+" Hz";
    C.textContent=(c>=0?"+":"−")+tnFmt(Math.abs(c),1)+" sent";T.textContent=tnFmt(r.tf,2)+" Hz";
    ok=Math.abs(c)<=tnS.tol;cls=ok?"ok":(c<0?"lo":"hi");
    St.className="tnst "+cls;St.textContent=ok?"Akortlu":(c<0?"Pes — sesi yükseltin":"Tiz — sesi alçaltın");
    if(Math.abs(c)>50&&tnS.mode==="karar")St.textContent=(c<0?"Pes":"Tiz")+" — hedefe uzak ("+tnFmt(Math.abs(c),0)+" sent)";
  }
  function tnTick(){
    if(!tnAn)return;
    var now=performance.now(),f,i,s,rr=0,d;
    if(now-tnT>=45){
      tnT=now;tnAn.getFloatTimeDomainData(tnBuf);
      for(i=0;i<tnBuf.length;i+=4)rr+=tnBuf[i]*tnBuf[i];
      $u("tnLv").style.width=Math.min(100,Math.sqrt(rr/(tnBuf.length/4))*450)+"%";
      d=tnDetect(tnBuf,tnCtx.sampleRate);
      if(d&&d.c>=0.8){
        tnHist.push(d.f);if(tnHist.length>5)tnHist.shift();
        s=tnHist.slice().sort(function(a,b){return a-b;});f=s[s.length>>1];
        tnLast=now;tnQuiet=0;
        if(!tnHold){tnShown=f;tnShow(f);}
      }else{
        if(now-tnLast>700){tnHist=[];if(!tnHold)tnShow(-1);}
        if(!d)tnQuiet++;
        $u("tnMsg").textContent=(tnQuiet>40&&now-tnLast>1500)?"Ses duyulmuyor. Telefonu ağza yaklaştırın, doğrudan mikrofona üflemeyin (rüzgâr sesi ölçümü bozar).":"";
      }
    }
    tnRaf=requestAnimationFrame(tnTick);
  }
  function tnStopMic(){
    cancelAnimationFrame(tnRaf);
    if(tnMs)tnMs.getTracks().forEach(function(t){t.stop();});
    if(tnCtx){try{tnCtx.close();}catch(e){}}
    tnMs=null;tnCtx=null;tnAn=null;tnHist=[];
    $u("tnMic").textContent="Mikrofonu aç";$u("tnLv").style.width="0";$u("tnSt").className="tnst";$u("tnSt").textContent="Mikrofon kapalı";
    tnShow(-1);
  }
  function tnStartMic(){
    var m=$u("tnMsg");
    if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){micFail(m,"Bu tarayıcıda ya da bu sayfada canlı mikrofon kullanılamıyor. Aşağıdaki “Kayıt yap ve ölç” düğmesini kullanabilirsiniz.");return;}
    m.textContent="Mikrofon izni bekleniyor…";
    navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}).then(function(st){
      var C=window.AudioContext||window.webkitAudioContext;
      tnMs=st;tnCtx=new C();if(tnCtx.resume)tnCtx.resume();
      tnAn=tnCtx.createAnalyser();tnAn.fftSize=4096;tnAn.smoothingTimeConstant=0;tnBuf=new Float32Array(tnAn.fftSize);
      tnCtx.createMediaStreamSource(st).connect(tnAn);
      $u("tnMic").textContent="Mikrofonu kapat";m.textContent="";$u("tnSt").className="tnst";$u("tnSt").textContent="Dinleniyor…";tnLast=0;tnQuiet=0;tnTick();
    }).catch(function(e){micFail(m,((e&&e.name==="NotAllowedError")?"Mikrofon izni verilmedi ya da bu sayfada engellendi.":"Mikrofon açılamadı"+(e&&e.name?" ("+e.name+")":"")+".")+" “Kayıt yap ve ölç” düğmesini deneyin.");});
  }
