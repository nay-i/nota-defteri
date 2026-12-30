/* ==[ÖZELLİK: makama uzak ses uyarısı]== */
var mkRes={bad:[],tot:0,name:""};
function mkFold(s){return String(s||"").toLowerCase().replace(/[çÇ]/g,"c").replace(/[ğĞ]/g,"g").replace(/[ıİ]/g,"i").replace(/[öÖ]/g,"o").replace(/[şŞ]/g,"s").replace(/[üÜ]/g,"u").replace(/[âîû]/g,function(c){return {"â":"a","î":"i","û":"u"}[c];}).replace(/\s+/g,"_").replace(/[^a-z_]/g,"").replace(/kar$/,"kar");}
var MKALIAS={"humayun":"hicaz_humayun","uzzal":"hicaz_uzzal","zirguleli_hicaz":"hicaz_zirgule","nihavend":"nihavent"};
function mkData(){
  try{var m=MK[+mkm.value];if(!m)return null;var f=mkFold(m.name),k=MKALIAS[f]||f;
    return (typeof MKSES!=="undefined"&&MKSES[k])?{k:k,d:MKSES[k],name:m.name}:null;}catch(e){return null;}
}
function mkMark(){
  var old=document.getElementById("mkw");if(old&&old.parentNode)old.parentNode.removeChild(old);
  mkRes={bad:[],tot:0,name:""};
  var md0=mkData();if(!md0||!notes.length||!LAY)return;
  var h="",tot=0,i,o,pc,p;mkRes.name=md0.name;
  for(i=0;i<notes.length;i++){
    o=notes[i];if(o.r===1||typeof o.n!=="number")continue;tot++;
    pc=((ak(o)%53)+53)%53;
    if(md0.d.p[pc]===undefined){
      mkRes.bad.push(i);p=LAY.pos[i];if(!p)continue;
      h+='<circle cx="'+p.x+'" cy="'+(yy(o.n,p.r*ROW)+17)+'" r="3.2" fill="#E8890C"/>';
    }
  }
  mkRes.tot=tot;
  if(h){var g=document.createElementNS("http://www.w3.org/2000/svg","g");g.id="mkw";g.setAttribute("pointer-events","none");g.innerHTML=h;ed.appendChild(g);}
}
function mkMsg(){
  var b=mkRes.bad.length;if(!b||!mkRes.tot)return "";
  if(b/mkRes.tot>0.3)return " · Notaların çoğu "+mkRes.name+" makamında az kullanılan seslerden; makam doğru mu?";
  var m=[],seen={},i,mi;
  mkRes.bad.forEach(function(ix){mi=(LAY.pos[ix]||{}).m;if(mi!==undefined&&!seen[mi]){seen[mi]=1;m.push(mi+1);}});
  return " · "+mkRes.name+" makamında az kullanılan ses (turuncu nokta): "+m.slice(0,6).join(", ")+(m.length>6?"…":"")+". ölçü — geçki olabilir, gözden geçirin.";
}
/* ==[/ÖZELLİK: makama uzak ses uyarısı]== */
