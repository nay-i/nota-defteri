/* ==[ÖZELLİK: yeni sürüm bildirimi]==
   Açık sayfa, yayındaki sürümü arada bir kontrol eder; daha yeni bir sürüm varsa küçük bir uyarı gösterir. */
(function(){
  if(!/^https?:$/.test(location.protocol))return;
  var mt=document.querySelector('meta[name="nd-surum"]');if(!mt)return;
  var mine=mt.content,shown="";
  function num(v){var m=/^(\d+)-(\d+)-(\d+)\.(\d+)$/.exec(v||"");return m?[+m[1],+m[2],+m[3],+m[4]]:null;}
  function newer(a,b){var x=num(a),y=num(b),i;if(!x||!y)return false;for(i=0;i<4;i++){if(x[i]!==y[i])return x[i]>y[i];}return false;}
  function bar(v){
    if(shown===v)return;shown=v;
    var o=document.getElementById("nvBar");if(o&&o.parentNode)o.parentNode.removeChild(o);
    var d=document.createElement("div");d.id="nvBar";d.setAttribute("role","status");
    d.style.cssText="position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 8px);transform:translateX(-50%);z-index:90;max-width:94vw;display:flex;gap:10px;align-items:center;background:#1f6f4a;color:#fff;padding:8px 12px;border-radius:12px;font:600 14px/1.3 system-ui,sans-serif;box-shadow:0 3px 14px rgba(0,0,0,.3)";
    d.innerHTML='<span>Yeni sürüm yayında ('+v+')</span><button type="button" style="min-height:34px;padding:0 12px;border:0;border-radius:8px;background:#fff;color:#1f6f4a;font:700 14px system-ui,sans-serif">Yenile</button><button type="button" aria-label="Kapat" style="min-height:34px;min-width:34px;border:0;border-radius:8px;background:transparent;color:#fff;font-size:18px">×</button>';
    var bs=d.querySelectorAll("button");
    bs[0].addEventListener("click",function(){location.reload();});
    bs[1].addEventListener("click",function(){if(d.parentNode)d.parentNode.removeChild(d);});
    document.body.appendChild(d);
  }
  function check(){
    if(document.hidden||!navigator.onLine)return;
    fetch(location.pathname+(location.search||""),{cache:"no-store"}).then(function(r){return r.ok?r.text():"";}).then(function(t){
      var m=/<meta name="nd-surum" content="([^"]+)"/.exec(t||"");
      if(m&&newer(m[1],mine))bar(m[1]);
    }).catch(function(){});
  }
  setTimeout(check,8000);
  setInterval(check,10*60*1000);
  document.addEventListener("visibilitychange",function(){if(!document.hidden)setTimeout(check,1500);});
})();
/* ==[/ÖZELLİK: yeni sürüm bildirimi]== */
