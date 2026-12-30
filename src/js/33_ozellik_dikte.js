/* ==[ÖZELLİK: dikte — dinle ve perdeleri bul]== */
(function(){
  var $=function(i){return document.getElementById(i);};
  if(!$("dkPanel"))return;
  var cur=null,sel=0,done=false,shown=false;
  function withKey(k,fn){var sk=key;if(k&&k.length===7)key=k.slice();try{return fn();}finally{key=sk;}}
  function srcList(){
    var a=[{id:"yazim",title:"Yazım’daki eser",it:null}];
    ex.forEach(function(e){a.push({id:e.id,title:e.title,it:e});});return a;
  }
  function fillSrc(){
    var s=$("dkSrc"),v=s.value,l=srcList();s.innerHTML="";
    l.forEach(function(x){var o=document.createElement("option");o.value=x.id;o.textContent=x.title;s.appendChild(o);});
    if(v&&l.some(function(x){return x.id===v;}))s.value=v;
  }
  function pitchName(o){
    return withKey(cur&&cur.key,function(){
      var e=eff(o),tn=null;try{tn=trNameP(lsP(o.n,e));}catch(x){}
      var j=((o.n%7)+7)%7,sol=["Do","Re","Mi","Fa","Sol","La","Si"][j]+(4+Math.floor(o.n/7));
      return (tn?tn+" · ":"")+sol;
    });
  }
  function build(){
    var l=srcList(),sid=$("dkSrc").value,src=l.filter(function(x){return x.id===sid;})[0]||l[0],N=+$("dkN").value,
        base,key0,tp;
    if(src.it){base=JSON.parse(JSON.stringify(src.it.notes));key0=src.it.key;tp=+src.it.tp||80;}
    else{base=JSON.parse(JSON.stringify(notes));key0=key.slice();tp=+tmp.value||80;}
    var idx=[],i;for(i=0;i<base.length;i++)if(base[i].r!==1&&typeof base[i].n==="number")idx.push(i);
    if(idx.length<3){$("dkMsg").textContent="Kaynakta en az 3 nota olmalı. Önce Yazım’da bir melodi yazın ya da egzersiz ekleyin.";return;}
    N=Math.min(N,idx.length);
    var st=idx.length>N?Math.floor(Math.random()*(idx.length-N+1)):0,from=idx[st],to=idx[st+N-1],win=base.slice(from,to+1);
    win.forEach(function(o){delete o.s;delete o.t;delete o.w;delete o.wh;});
    var picks=win.filter(function(o){return o.r!==1;});
    /* seçenekler: aralıktaki tüm dereceler (donanıma göre) + eserde geçen perdeler */
    var opts=withKey(key0,function(){
      var mn=1e9,mx=-1e9,seen={},out=[];
      picks.forEach(function(o){mn=Math.min(mn,o.n);mx=Math.max(mx,o.n);});
      function add(o){var a=ak(o);if(seen[a])return;seen[a]=1;var e=eff(o);out.push({n:o.n,k:e===0?"n":e,a:a});}
      picks.forEach(add);
      for(var n=mn;n<=mx;n++)add({n:n});
      out.sort(function(x,y){return x.a-y.a;});return out;
    });
    cur={win:win,picks:picks,key:key0,tp:tp,opts:opts,ans:picks.map(function(){return null;}),n:picks.length};
    sel=0;done=false;shown=false;
    $("dkPlay").disabled=false;$("dkChk").disabled=false;$("dkAns").disabled=false;
    $("dkMsg").textContent="Melodiyi dinleyin, sonra her notanın perdesini seçin.";
    render();play();
  }
  function play(){
    if(!cur)return;plStop();
    var c=usAx(),q=60/Math.max(30,cur.tp),t=c.currentTime+.2,sk=key,sn=notes;
    key=(cur.key&&cur.key.length===7)?cur.key.slice():sk;notes=cur.win;
    try{cur.win.forEach(function(o){var d=dur(o)/4*q;if(o.r!==1)plNote(plFreq(o),t,d*.96);t+=d;});}
    finally{key=sk;notes=sn;}
  }
  function tone(o){try{var c=usAx(),sk=key;key=cur.key.slice();try{plNote(plFreq(o),c.currentTime+.02,.7);}finally{key=sk;}}catch(e){}}
  function render(){
    var sl=$("dkSlots"),pk=$("dkPick");sl.innerHTML="";pk.innerHTML="";if(!cur)return;
    cur.picks.forEach(function(o,i){
      var b=document.createElement("button");b.type="button";b.className="btn dk-s"+(i===sel&&!done?" on":"");
      var a=cur.ans[i],t=a?pitchName(a).split(" · ").pop():"?";b.textContent=(i+1)+" · "+t;
      if(done||shown){var ok=a&&ak(a)===withKey(cur.key,function(){return ak(o);});b.classList.add(shown&&!a?"no":(ok?"ok":"no"));}
      b.addEventListener("click",function(){if(done&&!shown)return;sel=i;render();});sl.appendChild(b);
    });
    cur.opts.forEach(function(o){
      var b=document.createElement("button");b.type="button";b.className="btn dk-o";b.textContent=pitchName(o).replace(" · ","\n");
      b.addEventListener("click",function(){
        if(shown)return;if(done){done=false;}
        cur.ans[sel]={n:o.n,k:o.k};if($("dkSnd").checked)tone(cur.ans[sel]);
        if(sel<cur.n-1)sel++;render();
      });pk.appendChild(b);
    });
  }
  function check(){
    if(!cur)return;
    var miss=cur.ans.filter(function(a){return !a;}).length;
    if(miss){$("dkMsg").textContent="Henüz "+miss+" nota seçilmedi.";return;}
    var ok=0;withKey(cur.key,function(){cur.picks.forEach(function(o,i){if(ak(cur.ans[i])===ak(o))ok++;});});
    done=true;render();
    $("dkMsg").textContent=ok+"/"+cur.n+" doğru"+(ok===cur.n?" — tebrikler!":". Kırmızıları düzeltip tekrar kontrol edebilir, yeniden dinleyebilirsiniz.");
  }
  function answer(){
    if(!cur)return;
    cur.ans=withKey(cur.key,function(){return cur.picks.map(function(o){var e=eff(o);return {n:o.n,k:e===0?"n":e};});});
    shown=true;done=true;render();$("dkMsg").textContent="Doğru cevap gösteriliyor. Yeni dikte için “Yeni dikte”ye basın.";
  }
  $("dkNew").addEventListener("click",build);
  $("dkPlay").addEventListener("click",play);
  $("dkChk").addEventListener("click",check);
  $("dkAns").addEventListener("click",answer);
  fillSrc();
  window.addEventListener("hashchange",function(){if((location.hash||"")==="#egzersiz")fillSrc();});
  document.addEventListener("click",function(e){var t=e.target;if(t&&t.closest&&t.closest("a[href='#egzersiz'],[data-v='egzersiz']"))setTimeout(fillSrc,50);},true);
  var st=document.createElement("style");
  st.textContent=".dk-slots,.dk-pick{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.dk-s{min-width:64px}.dk-s.on{outline:2px solid var(--accent);outline-offset:1px}.dk-s.ok{background:#2E9E6B;color:#fff;border-color:#2E9E6B}.dk-s.no{background:#D2563F;color:#fff;border-color:#D2563F}.dk-o{white-space:pre-line;line-height:1.25;min-width:72px;font-size:13px}";
  document.head.appendChild(st);
})();
/* ==[/ÖZELLİK: dikte]== */
