  function usWorksDraw(){
    usWorks.innerHTML="";
    var all=builtin().concat(own).filter(function(q){return q.us===UL[usI].name;});
    if(!all.length){usWorks.appendChild(el("p","note","Bu usulle kütüphanede eser yok."));return;}
    all.forEach(function(q){
      var r=el("div","");r.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line)";
      r.appendChild(el("span","",q.title+" ("+q.mk+")"));
      var b=el("button","btn","Yazıma aç");b.type="button";b.addEventListener("click",function(){usStop();openPiece(q);});
      r.appendChild(b);usWorks.appendChild(r);
    });
  }
  function usDetail(){
    var u=UL[usI],ch=$u("usChips");
    $u("usTitle").textContent=u.name||"Yeni usul";ch.innerHTML="";$u("usEditB").hidden=!!usEd;$u("usDelB").hidden=!!usEd||!(u.custom||u.edited);$u("usDelB").textContent=u.custom?"Sil":"Varsayılana dön";
    ch.appendChild(el("span","chip","Ölçü: "+u.z+"/"+usM));ch.appendChild(el("span","chip",u.z+" zamanlı"));
    Array.prototype.forEach.call($u("usMer").querySelectorAll("button"),function(x){x.setAttribute("aria-pressed",+x.getAttribute("data-m")===usM?"true":"false");});
    usKalDraw();usNotate();usWorksDraw();
  }
  var edB=[],edSel=-1,edW=1,edA,EDK=[["düm","Düm",0],["tek","Tek",1],["te","Te",0],["ke","Ke",1],["ka","Kâ",1],["dü","Dü",0],["me","Me",1],["ta","Ta",0],["hek","Hek",1]],EDA=[["+","+ kuvvetli"],["'","' orta"],["-","− zayıf"]],EDD=[[0.25,"¼"],[0.5,"½"],[1,"1"],[2,"2"],[3,"3"],[4,"4"]];
  function edTot(){return Math.round(edB.reduce(function(a,b){return a+b.w;},0)*100)/100;}
  function edLab(t,w){
    var b={düm:"Düm",tek:"Tek",te:"Te",ke:"Ke",ka:"Kâ",dü:"Dü",me:"Me",ta:"Ta",hek:"Hek"}[t],n=Math.max(1,Math.round(w)),i=b.search(/[üeâa]/);
    return b.slice(0,i)+new Array(n+1).join(b.charAt(i))+b.slice(i+1);
  }
  function edText(){return edB.length?edB.map(function(b){return b.l+":"+b.w+(b.a||"");}).join(" "):$u("usVt").value;}
  function edReset(){edB=[];edSel=-1;edDraw();}
  function edNote(t){$u("edInfo").textContent=t+" · "+$u("edInfo").textContent;}
  function edDraw(){
    var u=UL[usI],tot=edTot(),r=Math.round((u.z-tot)*100)/100,strip=$u("edStrip");
    if(!strip)return;
    strip.innerHTML="";
    edB.forEach(function(b,i){
      var d=el("button","edb","");d.type="button";d.style.flex=String(b.w);
      d.appendChild(document.createTextNode(b.l+(b.a||"")));d.appendChild(el("small","",b.w+" z"));
      d.setAttribute("aria-pressed",i===edSel?"true":"false");
      d.addEventListener("click",function(){edSel=(edSel===i?-1:i);edDraw();});
      strip.appendChild(d);
    });
    if(r>0){var f=el("span","edf","boş "+r);f.style.flex=String(Math.max(r,.6));strip.appendChild(f);}
    $u("edInfo").textContent="Toplam "+tot+" / "+u.z+" zaman"+(r===0?" · tamam":" · kalan "+r)+(edSel>=0?" · "+(edSel+1)+". vuruş seçili, değiştirebilirsiniz":"");
    var cw=edSel>=0?edB[edSel].w:edW;
    Array.prototype.forEach.call($u("edDur").children,function(b,i){b.setAttribute("aria-pressed",EDD[i][0]===cw?"true":"false");});
    var ca=edSel>=0?edB[edSel].a:edA;
    Array.prototype.forEach.call($u("edAcc").children,function(b,i){b.setAttribute("aria-pressed",EDA[i][0]===(ca||"")?"true":"false");});
    $u("edPlay").disabled=!(r===0&&edB.length);
    usNotate($u("edSvg"),{z:u.z,name:u.name,b:edB},usM);
  }
  function edKey(t,h){
    var u=UL[usI],r=Math.round((u.z-edTot())*100)/100;
    if(edSel>=0){var b=edB[edSel];b.t=t;b.h=h;b.l=edLab(t,b.w);edDraw();return;}
    if(r<0.25-1e-6){edDraw();edNote("Usul dolu: bir vuruşa dokunup değiştirin ya da silin.");return;}
    var w=edW,info="";
    if(w>r+1e-6){w=[4,3,2,1,0.5,0.25].filter(function(x){return x<=r+1e-6;})[0];info="Kalan "+r+" zaman olduğu için vuruş "+w+" zaman eklendi.";}
    edB.push({t:t,l:edLab(t,w),h:h,w:w,a:edA});edDraw();if(info)edNote(info);
  }
  function edDur(w){
    edW=w;
    if(edSel>=0){
      var b=edB[edSel],other=edTot()-b.w;
      if(other+w>UL[usI].z+1e-6){edDraw();edNote("Bu süre usulün zamanını aşar.");return;}
      b.w=w;b.l=edLab(b.t,w);
    }
    edDraw();
  }
  (function(){
    var k=$u("edKeys"),d=$u("edDur");
    EDK.forEach(function(x){var b=el("button","",x[1]);b.type="button";b.addEventListener("click",function(){edKey(x[0],x[2]);});k.appendChild(b);});
    EDD.forEach(function(x){var b=el("button","",x[1]);b.type="button";b.setAttribute("aria-label",x[1]+" zaman");b.addEventListener("click",function(){edDur(x[0]);});d.appendChild(b);});
    EDA.forEach(function(x){var b=el("button","",x[1]);b.type="button";b.addEventListener("click",function(){
      if(edSel>=0){var q=edB[edSel];q.a=(q.a===x[0]?undefined:x[0]);}else edA=(edA===x[0]?undefined:x[0]);
      edDraw();});$u("edAcc").appendChild(b);});
    $u("edSvg").addEventListener("click",function(ev){
      var g=ev.target.closest?ev.target.closest(".nt"):null,i;
      if(!g)return;i=+g.getAttribute("data-i");edSel=(edSel===i?-1:i);edDraw();
    });
    $u("edDel").addEventListener("click",function(){
      if(!edB.length)return;
      if(edSel>=0){edB.splice(edSel,1);edSel=-1;}else edB.pop();
      edDraw();
    });
    $u("edClr").addEventListener("click",edReset);
    $u("edPlay").addEventListener("click",function(){
      if(usRun&&usOv){usStop();return;}
      if(edTot()!==UL[usI].z||!edB.length)return;
      usStop();usOv=edB.map(function(b){return {t:b.t,l:b.l,h:b.h,w:b.w,a:b.a};});usStart();$u("edPlay").textContent="Durdur";
    });
    edDraw();
  })();
  function usKalDraw(){
    var box=$u("usKal"),v=usVels(),names=["Ana kalıp"].concat(v.map(function(x){return x.n;}));
    box.innerHTML="";
    names.forEach(function(n,i){
      var li=document.createElement("li"),b=el("button","",n);b.type="button";b.setAttribute("aria-pressed",i===usK?"true":"false");
      b.addEventListener("click",function(){usStop();usK=i;usDetail();});li.appendChild(b);box.appendChild(li);
    });
    $u("usVdel").hidden=usK<=usVdN();box.hidden=names.length<2||!!usEd;
  }
  $u("usVs").addEventListener("click",function(){
    if(usEd){usSaveUsul();return;}
    var u=UL[usI],list=USV[u.name]||(USV[u.name]=[]),nm=$u("usVn").value.trim()||(list.length+1)+". Tip Velvele",tx=edText(),r=usParse(tx,u.z),m=$u("usVm");
    if(r.err){m.textContent=r.err;return;}
    if(list.length>=8){m.textContent="En çok 8 velvele eklenebilir.";return;}
    list.push({n:nm,s:tx.trim()});usVSave();usK=list.length+usVdN();m.textContent="Kaydedildi: "+nm+".";$u("usVt").value="";$u("usVn").value="";edReset();usDetail();
  });
  $u("usVdel").addEventListener("click",function(){var l=USV[UL[usI].name];if(!l||usK<=usVdN())return;l.splice(usK-1-usVdN(),1);usVSave();usK=0;usDetail();});
  function usShow(i){usStop();usI=i;usK=0;usM=UL[i].m;edReset();$u("usListView").hidden=true;$u("usDetail").hidden=false;usDetail();window.scrollTo(0,0);}
  $u("usOdevB").addEventListener("click",function(){var n=UL[usI]&&UL[usI].name;if(n&&window.__ndOdevVer)window.__ndOdevVer(null,"Usul: "+n,"usul",n);});
  function usBack(){if(usEd){usCancel();return;}usStop();$u("usDetail").hidden=true;$u("usListView").hidden=false;}
  var usEd=null;
  function usSelSync(){
    var sel=$u("usl"),have={},i;
    UL.forEach(function(u){if(!u.draft)have[u.name]=1;});
    for(i=sel.options.length-1;i>=0;i--)if(!have[sel.options[i].value])sel.remove(i);
    sel.value;
    UL.forEach(function(u){var f=false,j;if(u.draft)return;for(j=0;j<sel.options.length;j++)if(sel.options[j].value===u.name)f=true;if(!f){var o=document.createElement("option");o.textContent=u.name;sel.appendChild(o);}});
  }
  function usStoreSave(){try{localStorage.setItem("nd-usul-v1",JSON.stringify(USC));}catch(e){}}
  function usModeUI(on){
    var d=$u("edD"),sm=d.querySelector("summary"),nt=d.querySelector("p.note");
    $u("usMeta").hidden=!on;$u("usKal").hidden=on;$u("usVn").parentNode.hidden=on;if(nt)nt.hidden=on;
    sm.textContent=on?"Vuruş kalıbı":"Kalıp yaz (vuruş editörü)";
    $u("usVs").textContent=on?"Usulü kaydet":"Kaydet";
    if(on)d.open=true;
  }
  function usMetaFill(u,lock){
    $u("usMn").value=u.name;$u("usMz").value=u.z;$u("usMd").value=String(u.m);$u("usMg").value=String(u.g||0);
    ["usMn","usMz","usMd","usMg"].forEach(function(id){$u(id).disabled=lock;});
    $u("usMnote").textContent=lock?"Hazır usulün adı, zamanı ve ölçüsü değişmez; yalnızca vuruş kalıbını düzenleyebilirsiniz. “Varsayılana dön” ile ilk haline dönebilirsiniz.":(usEd&&usEd.mode==="edit"?"Usulün adı sonradan değiştirilemez; zaman sayısını, ölçüyü ve kalıbı değiştirebilirsiniz.":"Önce adı ve zaman sayısını girin, sonra vuruşları ekleyin. Vuruşların toplamı zaman sayısına eşit olmalı.");
    $u("usMm").textContent="";
  }
  function usOpenEd(){
    $u("usListView").hidden=true;$u("qzView")&&($u("qzView").hidden=true);$u("usDetail").hidden=false;
    usModeUI(true);usDetail();edDraw();window.scrollTo(0,0);
  }
  $u("usAdd").addEventListener("click",function(){
    var d={name:"",z:4,m:4,g:usGrp,b:[],draft:1,custom:1};
    usStop();UL.push(d);usI=UL.length-1;usK=0;usM=4;usEd={mode:"new"};edReset();usMetaFill(d,false);usOpenEd();
  });
  $u("usEditB").addEventListener("click",function(){
    var u=UL[usI];usStop();
    usEd={mode:"edit",snap:{z:u.z,m:u.m,g:u.g},builtin:!u.custom};
    edB=u.b.map(function(b){return {t:b.t,l:b.l,h:b.h,w:b.w,a:b.a};});edSel=-1;
    usMetaFill(u,!u.custom);usOpenEd();
  });
  function usMetaLive(){
    var u=UL[usI],z=parseInt($u("usMz").value,10);
    if(!usEd||usEd.builtin)return;
    if(z>=2&&z<=32)u.z=z;
    u.m=+$u("usMd").value;u.g=+$u("usMg").value;usM=u.m;
    usDetail();edDraw();
  }
  ["usMz","usMd","usMg"].forEach(function(id){$u(id).addEventListener("input",usMetaLive);$u(id).addEventListener("change",usMetaLive);});
  function usSaveUsul(){
    var u=UL[usI],m=$u("usMm"),nm=$u("usMn").value.trim(),z=parseInt($u("usMz").value,10),md=+$u("usMd").value,g=+$u("usMg").value,tot=edTot(),f=false,rec,i,txt;
    if(usEd.builtin){nm=u.name;z=u.z;md=u.m;g=u.g||0;}
    if(!nm){m.textContent="Usulün adını yazın.";return;}
    UL.forEach(function(x,j){if(j!==usI&&!x.draft&&x.name.toLocaleLowerCase("tr")===nm.toLocaleLowerCase("tr"))f=true;});
    if(f){m.textContent="Bu adda bir usul zaten var.";return;}
    if(!(z>=2&&z<=32)){m.textContent="Zaman sayısı 2 ile 32 arasında olmalı.";return;}
    if(!edB.length){m.textContent="Önce vuruş ekleyin.";return;}
    if(Math.abs(tot-z)>0.001){m.textContent="Vuruşların toplamı "+tot+"; usulün zamanı "+z+" olmalı.";return;}
    txt=edB.map(function(b){return b.l+":"+b.w+(b.a||"");}).join(" ");
    u.name=nm;u.z=z;u.m=md;u.g=g;u.b=edB.map(function(b){return {t:b.t,l:b.l,h:b.h,w:b.w,a:b.a};});
    if(usEd.builtin){u.edited=1;rec={name:nm,base:1,s:txt};}
    else{delete u.draft;US[nm]=[z,md];GR[nm]=u.b.map(function(b){return b.w*16/md;});rec={name:nm,z:z,m:md,g:g,s:txt};}
    for(i=USC.length-1;i>=0;i--)if(USC[i].name===nm)USC.splice(i,1);
    USC.push(rec);usStoreSave();usSelSync();
    usEd=null;usModeUI(false);edReset();usGrp=g;usStop();
    $u("usDetail").hidden=true;$u("usListView").hidden=false;usRender();
    $u("usMsg").textContent="“"+nm+"” kaydedildi; "+(["Küçük","Büyük","Dizi"][g])+" grubunda görünür ve Yazım sekmesinden seçilebilir.";
    if(typeof draw==="function")draw();
  }
  $u("usMsave").addEventListener("click",function(){if(usEd)usSaveUsul();});
  function usCancel(){
    var u=UL[usI];
    if(usEd&&usEd.mode==="new"){UL.splice(usI,1);usI=0;}
    else if(usEd&&u&&usEd.snap){u.z=usEd.snap.z;u.m=usEd.snap.m;u.g=usEd.snap.g;}
    usEd=null;usModeUI(false);edReset();usStop();
    $u("usDetail").hidden=true;$u("usListView").hidden=false;usRender();
  }
  $u("usMcancel").addEventListener("click",usCancel);
  $u("usDelB").addEventListener("click",function(){
    var u=UL[usI],nm=u.name,i,o;
    if(!ndArm(this,u.custom?"Silmek için tekrar tıklayın":"Sıfırlamak için tekrar tıklayın"))return;
    for(i=USC.length-1;i>=0;i--)if(USC[i].name===nm)USC.splice(i,1);
    usStoreSave();usStop();
    if(u.custom){
      UL.splice(usI,1);delete US[nm];delete GR[nm];delete USV[nm];usVSave();usI=0;usSelSync();
      if(usl.value===nm||!US[usl.value]){usl.value="Sofyan";}
      if(typeof commit==="function")commit();
      $u("usMsg").textContent="“"+nm+"” silindi.";
    }else{
      var p=null;o=ORIGPAT[nm];if(o){p=usParse(o,u.z);if(!p.err)u.b=p.b;}
      delete u.edited;$u("usMsg").textContent="“"+nm+"” ilk haline döndü.";
    }
    $u("usDetail").hidden=true;$u("usListView").hidden=false;usRender();
  });
  function usRender(){
    var q=fold2($u("usSearch").value),box=$u("usItems"),n=0;
    Array.prototype.forEach.call($u("usTabs").querySelectorAll("button"),function(x,i){x.setAttribute("aria-pressed",i===usGrp?"true":"false");});
    box.innerHTML="";
    UL.forEach(function(u,i){
      if(u.draft||(u.g||0)!==usGrp)return;
      if(q&&fold2(u.name).indexOf(q)<0)return;n++;
      var b=el("button","uitem",""),lk=ndGuest()&&UL.filter(function(x){return !x.draft;}).indexOf(u)>=10;b.type="button";
      b.appendChild(el("span","badge",lk?"🔒":u.z+"/"+u.m));
      var d=el("span","","");d.appendChild(el("b","",u.name));d.appendChild(document.createElement("br"));d.appendChild(el("small","",lk?"Üyelere özel":u.z+" zamanlı"+(u.custom?" · özel":(u.edited?" · düzenlendi":""))));
      if(lk)b.style.opacity=".7";
      b.appendChild(d);b.addEventListener("click",function(){if(lk){ndGate("İlk 10 usulden sonrasını görmek için üye olun. Üyelik ücretsizdir.","usul-kilit");return;}usShow(i);});box.appendChild(b);
    });
    if(!n)box.appendChild(el("p","note",q?"Eşleşen usul yok.":"Bu grupta usul yok. “+ Usul ekle” ile yenisini ekleyebilirsiniz."));
  }
  Array.prototype.forEach.call($u("usTabs").querySelectorAll("button"),function(x,i){x.addEventListener("click",function(){usGrp=i;usRender();});});
  $u("usSearch").addEventListener("input",usRender);
  $u("usBack").addEventListener("click",usBack);
  Array.prototype.forEach.call($u("usMer").querySelectorAll("button"),function(x){x.addEventListener("click",function(){usM=+x.getAttribute("data-m");usDetail();});});
  function usBpm(v){v=Math.max(40,Math.min(200,v));bpm.value=v;bpmV.textContent=v;}
  bpm.addEventListener("input",function(){usBpm(+bpm.value);});
  $u("bpmM").addEventListener("click",function(){usBpm(+bpm.value-5);});
  $u("bpmP").addEventListener("click",function(){usBpm(+bpm.value+5);});
  usPlay.addEventListener("click",function(){if(usRun)usStop();else usStart();});
  window.addEventListener("hashchange",function(){if(location.hash!=="#usul")usStop();else if(!$u("usDetail").hidden)usWorksDraw();});
  $u("usRev").addEventListener("input",function(){$u("revV").textContent=$u("usRev").value;usRev();});
  $u("usVol").addEventListener("input",function(){$u("volV").textContent=$u("usVol").value;usRev();usLvSave();});
  function usLvSave(){try{localStorage.setItem("nd-usul-ses-v1",JSON.stringify({vol:+$u("usVol").value,rev:+$u("usRev").value,st:+$u("usSt").value,wk:+$u("usWk").value,pd:+$u("usPd").value,pt:+$u("usPt").value}));}catch(e){}}
  /* ==[ÖZELLİK: düm / tek perde ayarı · Claude]== */
  var PB={d:174.6,t:196.0},PNM=["Do","Do♯","Re","Mi♭","Mi","Fa","Fa♯","Sol","Sol♯","La","Si♭","Si"];
  function pName(f){var m=69+12*Math.log2(f/440),r=Math.round(m),c=Math.round((m-r)*100);return PNM[((r%12)+12)%12]+(Math.floor(r/12)-1)+(c?(c>0?" +":" ")+c+" sent":"");}
  function pFill(sel,base,cur){var h='<option value="">Özel</option>',k;for(k=-6;k<=6;k++){h+='<option value="'+(k*100)+'">'+pName(base*Math.pow(2,k/12)).replace(/ [+-]\d+ sent$/,"")+(k===0?" (kayıt)":"")+'</option>';}sel.innerHTML=h;}
  function pShow(sel,out,base,cents){var f=base*Math.pow(2,cents/1200);out.textContent="≈ "+f.toFixed(1)+" Hz · "+pName(f);sel.value=(cents%100===0&&Math.abs(cents)<=600)?String(cents):"";}
  /* ==[/ÖZELLİK: düm / tek perde ayarı]== */
  function usLvApply(){usCd=+$u("usPd").value;usCt=+$u("usPt").value;$u("pdV").textContent=(usCd>0?"+":"")+usCd;$u("ptV").textContent=(usCt>0?"+":"")+usCt;pShow($u("usPdN"),$u("pdN"),PB.d,usCd);pShow($u("usPtN"),$u("ptN"),PB.t,usCt);usSt=+$u("usSt").value/100;usWk=+$u("usWk").value/100;$u("stV").textContent=$u("usSt").value;$u("wkV").textContent=$u("usWk").value;$u("volV").textContent=$u("usVol").value;$u("revV").textContent=$u("usRev").value;}
  ["usSt","usWk"].forEach(function(id){$u(id).addEventListener("input",function(){usLvApply();usLvSave();});});
  $u("usRev").addEventListener("input",usLvSave);
  /* ==[ÖZELLİK: düm / tek perde ayarı · Claude]== */
  [["usPd","düm"],["usPt","tek"]].forEach(function(q){var el2=$u(q[0]);el2.addEventListener("input",function(){usLvApply();usLvSave();});el2.addEventListener("change",function(){usVoice(usInst,q[1],usAx().currentTime+.02);});});
  pFill($u("usPdN"),PB.d);pFill($u("usPtN"),PB.t);usLvApply();
  [["usPdN","usPd","düm"],["usPtN","usPt","tek"]].forEach(function(q){$u(q[0]).addEventListener("change",function(){var v=$u(q[0]).value;if(v==="")return;$u(q[1]).value=v;usLvApply();usLvSave();usVoice(usInst,q[2],usAx().currentTime+.02);});});
  $u("usPdT").addEventListener("click",function(){usVoice(usInst,"düm",usAx().currentTime+.02);});
  $u("usPtT").addEventListener("click",function(){usVoice(usInst,"tek",usAx().currentTime+.02);});
  $u("usPR").addEventListener("click",function(){$u("usPd").value=0;$u("usPt").value=0;usLvApply();usLvSave();});
  /* ==[/ÖZELLİK: düm / tek perde ayarı]== */
  $u("usLvR").addEventListener("click",function(){$u("usSt").value=100;$u("usWk").value=100;$u("usVol").value=70;$u("usRev").value=20;$u("usPd").value=0;$u("usPt").value=0;usLvApply();usRev();usLvSave();});
  try{var lv=JSON.parse(localStorage.getItem("nd-usul-ses-v1"));if(lv){if(lv.vol>=10&&lv.vol<=100)$u("usVol").value=lv.vol;if(lv.rev>=0&&lv.rev<=80)$u("usRev").value=lv.rev;if(lv.st>=0&&lv.st<=150)$u("usSt").value=lv.st;if(lv.wk>=0&&lv.wk<=150)$u("usWk").value=lv.wk;if(lv.pd>=-600&&lv.pd<=600)$u("usPd").value=lv.pd;if(lv.pt>=-600&&lv.pt<=600)$u("usPt").value=lv.pt;}}catch(e){}
  usLvApply();
  var ins=$u("instr"),note=$u("instrNote");
  function usNote(){note.textContent="Çalgı: "+usInst+". Kayıt yüklenmeyen vuruşlar sentez sesle çalar."+(usInst==="Bendir"?" Bendir düm ve tek kayıtları: Barış Bozkurt (Freesound), CC BY 4.0; kırpıldı ve ses seviyesi ayarlandı.":"");usSamples();}
  ins.addEventListener("click",function(e){
    var b=e.target.closest("button");if(!b)return;
    ins.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});
    usInst=b.textContent;usNote();
  });
  var usBuf={},usDB=null;
  function usSmpMsg(t){$u("usSmpMsg").textContent=t;}
  function usIdb(){return new Promise(function(res){try{var r=indexedDB.open("nd-samples",1);r.onupgradeneeded=function(){r.result.createObjectStore("s");};r.onsuccess=function(){res(r.result);};r.onerror=function(){res(null);};}catch(e){res(null);}});}
  function usPut(k,ab){if(!usDB)return;try{usDB.transaction("s","readwrite").objectStore("s").put(ab,k);}catch(e){}}
  function usDel(k){if(!usDB)return;try{usDB.transaction("s","readwrite").objectStore("s").delete(k);}catch(e){}}
  function usDec(ab){
    var C=window.OfflineAudioContext||window.webkitOfflineAudioContext,c=new C(1,1,44100);
    return new Promise(function(res,rej){var p=c.decodeAudioData(ab.slice(0),res,rej);if(p&&p.catch)p.catch(rej);});
  }
  function usSample(bf,t,r,gn){var c=usAx(),s=c.createBufferSource(),g=c.createGain();s.buffer=bf;s.playbackRate.value=(r||1)*usPF;g.gain.value=gn||.7;s.connect(g);g.connect(usOut());s.start(t);}
