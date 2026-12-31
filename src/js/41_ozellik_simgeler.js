/* ==[ÖZELLİK: düğme simgeleri (Word benzeri)]== */
var ICO={
  undo:'<path d="M9 7 4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12" transform="translate(0,-4)"/>',
  redo:'<path d="m15 7 5 5-5 5"/><path d="M20 12H10a6 6 0 0 0 0 12" transform="translate(0,-4)"/>',
  del:'<path d="m7 21-4-4a2 2 0 0 1 0-2.8L14.2 3a2 2 0 0 1 2.8 0l4 4a2 2 0 0 1 0 2.8L10.8 20.5"/><path d="M7 21h13M6 12l6 6"/>',
  copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  cut:'<circle cx="6" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
  paste:'<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2"/>',
  trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  play:'<path d="M7 4v16l13-8z" fill="currentColor"/>',
  stop:'<rect x="6" y="6" width="12" height="12" rx="1" fill="currentColor"/>'
};
function ico(n){if(typeof ICO==="undefined")return "";return '<svg class="ico" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICO[n]+'</svg>';}
function plTxt(s){var b=document.getElementById("plBtn");if(!b)return;b.innerHTML=ico(s==="Durdur"?"stop":"play")+'<span class="ibt">'+s+'</span>';}
(function(){
  function only(id,n,label){var b=document.getElementById(id);if(!b)return;b.innerHTML=ico(n);b.setAttribute("aria-label",label);b.classList.add("icb");if(!b.title)b.title=label;}
  only("undo","undo","Geri al");only("redo","redo","İleri al");
  only("del","del","Silgi: notaya dokununca siler");
  only("scCopy","copy","Kopyala");only("scCut","cut","Kes");only("scPaste","paste","Yapıştır");only("scDel","trash","Sil");
  var pb=document.getElementById("plBtn");if(pb)plTxt((pb.textContent||"Çal").trim()||"Çal");
})();
/* ==[/ÖZELLİK: düğme simgeleri]== */
