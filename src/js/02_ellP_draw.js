  function ellP(cx,cy,rx,ry,deg){var a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a),f=function(v){return Math.round(v*100)/100};
    var x1=cx-rx*c,y1=cy-rx*s,x2=cx+rx*c,y2=cy+rx*s;
    return "M"+f(x1)+" "+f(y1)+"A"+rx+" "+ry+" "+deg+" 1 0 "+f(x2)+" "+f(y2)+"A"+rx+" "+ry+" "+deg+" 1 0 "+f(x1)+" "+f(y1)+"Z";}
  function engOn(){return !!NS[NHS].e;}
  function engFlag(sx,ey,dir,k){var y=ey+dir*k*7.5,t=dir;
    return '<path stroke="none" d="M'+sx+' '+y+'C'+(sx+1)+' '+(y+t*6)+' '+(sx+12)+' '+(y+t*7)+' '+(sx+10)+' '+(y+t*19)+'C'+(sx+9.5)+' '+(y+t*12)+' '+(sx+4)+' '+(y+t*10)+' '+sx+' '+(y+t*9)+'Z"/>';}
  var NHS=(function(){try{var v=+localStorage.getItem("nd-nsty-v1");return v>=0&&v<NS.length?v:0}catch(e){return 0}})();
  function headSvg(x,y,hollow,sty){
    var r=headSvg0(x,y,hollow,sty);
    return SZ.n===100?r:'<g transform="translate('+x+' '+y+') scale('+(SZ.n/100)+') translate('+(-x)+' '+(-y)+')">'+r+"</g>";
  }
  function headSvg0(x,y,hollow,sty){
    var f=hollow?"none":"currentColor",h=NS[sty===undefined?NHS:sty].h;
    if(h===1)return '<ellipse cx="'+x+'" cy="'+y+'" rx="8.2" ry="5.6" transform="rotate(-22 '+x+' '+y+')" stroke-width="1.5" fill="'+f+'"/>';
    if(h===2)return '<ellipse cx="'+x+'" cy="'+y+'" rx="8.8" ry="5.2" transform="rotate(-30 '+x+' '+y+')" stroke-width="'+(hollow?2.3:1.2)+'" fill="'+f+'"/>';
    if(h===3)return '<circle cx="'+x+'" cy="'+y+'" r="6.6" stroke-width="1.5" fill="'+f+'"/>';
    if(h===5){var d=ellP(x,y,7.9,5,-24);if(hollow)d+=ellP(x,y,5.9,2.3,-52);return '<path stroke="none" fill-rule="evenodd" fill="currentColor" d="'+d+'"/>';}
    if(h===4)return '<ellipse cx="'+x+'" cy="'+y+'" rx="9.2" ry="6.9" stroke-width="'+(hollow?2.4:1.8)+'" fill="'+f+'"/>';
    return '<ellipse cx="'+x+'" cy="'+y+'" rx="8" ry="6" stroke-width="1.5" fill="'+f+'"/>';
  }
  function lyAttr(){var t=NS[NHS],f=SZ.f?SFONTS[SZ.f][1]:t.f;return 'font-family="'+f+'"'+(t.it&&!SZ.f?' font-style="italic"':'');}
  function nstPrev(k){
    var t=NS[k],y=[26,20,14],x=[24,52,80],g='<svg viewBox="0 0 110 54" width="100%" aria-hidden="true"><g stroke="currentColor" stroke-width="1" fill="none">',i;
    for(i=0;i<5;i++)g+='<line x1="4" y1="'+(10+i*7)+'" x2="106" y2="'+(10+i*7)+'"/>';
    g+='</g><g stroke="currentColor" fill="currentColor">';
    for(i=0;i<3;i++){g+=headSvg(x[i],y[i]+8,i===2,k)+'<line x1="'+(x[i]+7.5)+'" y1="'+(y[i]+8)+'" x2="'+(x[i]+7.5)+'" y2="'+(y[i]-12)+'" stroke-width="1.3"/>';}
    g+='</g><g fill="currentColor" stroke="none" font-size="10" '+'font-family="'+t.f+'"'+(t.it?' font-style="italic"':'')+'><text x="24" y="50" text-anchor="middle">Es</text><text x="52" y="50" text-anchor="middle">tağ</text><text x="80" y="50" text-anchor="middle">fi</text></g></svg>';
    return g;
  }
  function nstApply(){document.body.setAttribute("data-nst",String(NHS));}
  nstApply();
  /* ==[/ÖZELLİK: nota şekli seçimi]== */
  function clef(oy){
    var yG=yy(4,oy);
    if(CL){var fs=100*98/(CL.a+CL.d),top=yG-61.5;
      return '<text x="'+(14+CL.l*fs/100)+'" y="'+(top+CL.a*fs/100)+'" font-size="'+fs+'" font-family="\'Noto Music\'" fill="currentColor" stroke="none">'+CG+'</text>';}
    return '<text x="16" y="'+(yG+16)+'" font-size="58" font-style="italic" font-family="var(--serif)" fill="currentColor" stroke="none">G</text>';
  }
  /* ==[ÖZELLİK: ölçü değişimi / serbest ölçü · Claude]== */
  function tsigB(b,x,oy){
    if(b==="s")return '<text x="'+x+'" y="'+(Y1+oy-8)+'" font-size="14" font-style="italic" font-family="var(--serif)" fill="currentColor" stroke="none">serbest</text>';
    var t=b.split("/");
    return '<g font-family="var(--serif)" font-weight="700" font-size="30" text-anchor="middle" fill="currentColor" stroke="none"><text x="'+(x+14)+'" y="'+(Y1+oy+26)+'">'+t[0]+'</text><text x="'+(x+14)+'" y="'+(Y1+oy+54)+'">'+t[1]+'</text></g>';
  }
  /* ==[/ÖZELLİK: ölçü değişimi]== */
  function tsig(x,oy){
    var t=US[usl.value]||[4,4];
    return '<g font-family="var(--serif)" font-weight="700" font-size="30" text-anchor="middle" fill="currentColor" stroke="none"><text x="'+(x+14)+'" y="'+(Y1+oy+26)+'">'+t[0]+'</text><text x="'+(x+14)+'" y="'+(Y1+oy+54)+'">'+t[1]+'</text></g>';
  }
  function rest(o,x,oy){
    var m=Y1+oy+28,c='<g fill="currentColor" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">',n,q,dy;
    if(o.d===1)c+='<rect x="'+(x-8)+'" y="'+(m-14)+'" width="16" height="6" stroke="none"/>';
    else if(o.d===2)c+='<rect x="'+(x-8)+'" y="'+(m-6)+'" width="16" height="6" stroke="none"/>';
    else if(o.d===4)c+='<path fill="none" d="M'+(x-3)+' '+(m-16)+'L'+(x+3)+' '+(m-7)+'L'+(x-3)+' '+(m+3)+'L'+(x+3)+' '+(m+12)+'"/>';
    else{n=o.d===8?1:(o.d===16?2:3);
      for(q=0;q<n;q++){dy=q*9;c+='<circle cx="'+(x-4)+'" cy="'+(m-10+dy)+'" r="2.6" stroke="none"/><path fill="none" d="M'+(x-4)+' '+(m-10+dy)+'C'+(x+1)+' '+(m-10+dy)+' '+(x+3)+' '+(m-13+dy)+' '+(x+4)+' '+(m-17)+'"/>';}
      c+='<path fill="none" d="M'+(x+4)+' '+(m-17)+'L'+(x-4)+' '+(m+9+(n-1)*9)+'"/>';}
    if(o.p)c+='<circle cx="'+(x+10)+'" cy="'+(m-4)+'" r="2" stroke="none"/>';if(o.p===2)c+='<circle cx="'+(x+16)+'" cy="'+(m-4)+'" r="2" stroke="none"/>';
    return c+'</g>';
  }
  function cs(r,n){return 52+n*24+(r===0?40:0)}
  /* ==[ÖZELLİK: ölçü değişimi / serbest ölçü · Claude]== */
  function bmv(b){if(b==="s")return Infinity;var p=String(b).split("/");return (+p[0])*16/(+p[1]);}
  function bmg(b,M){var a=[],i,u=(b&&b.split("/")[1]==="8")?6:4;if(M===Infinity)u=4;for(i=0;i<(M===Infinity?80:Math.ceil(M/u));i++)a.push(u);return a;}
  function bmw(m){return (m.n&&m.i0>0&&notes[m.i0].bm)?30:0}
  /* ==[/ÖZELLİK: ölçü değişimi]== */
  function nat(m){return (bmw(m)+36+46*Math.max(m.n,1)+(m.n&&notes[m.i0].rs?10:0)+(m.n&&notes[m.i0+m.n-1].re?10:0)+(m.n&&notes[m.i0+m.n-1].bl?6:0))*/* ==[ÖZELLİK: ölçü genişliği · Claude]== */(m.n&&notes[m.i0].wf&&!m.split?notes[m.i0].wf:1)/* ==[/ÖZELLİK: ölçü genişliği]== */}
  function layout(nk){
    var t=US[usl.value]||[4,4],M=t[0]*16/t[1],acc=(pu>0&&pu<M-0.001)?M-pu:0,i,
        cur={i0:0,n:0,done:false,bad:false},ms=[cur],pos=[],bars=[],meas=[],over=0,ovl=[],lol=[],rows=[],row=null,short=false,N=mpl;
    /* ==[ÖZELLİK: ölçü değişimi / serbest ölçü · Claude]== */
    var M0=M,GRc=GR[usl.value]||[4,4,4,4],anyBm=false;
    notes.forEach(function(o){if(o.bm)anyBm=true;});
    /* ==[/ÖZELLİK: ölçü değişimi]== */
    for(i=0;i<notes.length;i++){
      /* ==[ÖZELLİK: ölçü değişimi / serbest ölçü · Claude]== */ if(cur.n===0&&notes[i].bm){M=bmv(notes[i].bm);GRc=bmg(notes[i].bm,M);} /* ==[/ÖZELLİK: ölçü değişimi]== */
      pos.push({st:acc,m:ms.length-1,x:0,r:0,M:M,gr:GRc});
      cur.n++;acc+=dur(notes[i]);
      /* ==[ÖZELLİK: ölçü çizgisini sürükle (nota taşı) · Claude]== */ if(notes[i].nb||notes[i].bs)cur.xt=1; /* ==[/ÖZELLİK: ölçü çizgisini sürükle (nota taşı)]== */
      if(M===Infinity?!!notes[i].be:(!!notes[i].be||(acc>=M-0.001&&!notes[i].nb))){
        cur.done=true;cur.bad=acc>M+0.001&&!cur.xt;
        if(cur.bad){over++;ovl.push(ms.length);}else if(M!==Infinity&&!cur.xt&&acc<M-0.001&&!(ms.length===1&&pu>0))lol.push(ms.length);
        acc=0;cur={i0:i+1,n:0,done:false,bad:false};ms.push(cur);
      }
    }
    pos.push({st:acc,m:ms.length-1,x:0,r:0,M:M,gr:GRc});
    (function(){var o1={},o2={};ms.forEach(function(m){if(m.n){o1[m.i0]=1;o2[m.i0+m.n-1]=1;}});
      notes.forEach(function(o,i){if(!o1[i]){delete o.rs;delete o.v;delete o.sg;delete o.bm;delete o.lb;delete o.lj;delete o.wf;}if(o2[i])delete o.nb;if(!o2[i]){delete o.se;delete o.re;delete o.fn;delete o.dc;delete o.ds;delete o.bl;}});})();
    /* ==[ÖZELLİK: uzun ölçüyü satırlara böl · Claude]== */
    var cap=Math.max(4,Math.floor((710-cs(0,nk)-44)/(N>0?30:46))),segs=[],stS={},gg=GR[usl.value]||[4,4,4,4],gs=0;
    stS[0]=1;if(anyBm)for(var q4=0;q4<=400;q4+=4)stS[q4]=1;gg.forEach(function(x){gs+=x;stS[Math.round(gs*4)/4]=1;});
    ms.forEach(function(m,mi){
      if(m.n<=cap){segs.push({i0:m.i0,n:m.n,done:m.done,bad:m.bad,mi:mi,first:true,last:true});return;}
      var k=Math.ceil(m.n/cap),a=m.i0,end=m.i0+m.n,prev=a,c,ideal,lo,hi,best,j;
      for(c=1;c<k;c++){
        ideal=a+Math.round(c*m.n/k);lo=Math.max(prev+1,end-(k-c)*cap);hi=Math.min(prev+cap,end-(k-c));best=-1;
        for(j=lo;j<=hi;j++)if(stS[Math.round(pos[j].st*4)/4]&&(best<0||Math.abs(j-ideal)<Math.abs(best-ideal)))best=j;
        if(best<0)best=Math.max(lo,Math.min(hi,ideal));
        segs.push({i0:prev,n:best-prev,done:false,bad:false,mi:mi,first:c===1,last:false,split:true});prev=best;
      }
      segs.push({i0:prev,n:end-prev,done:m.done,bad:m.bad,mi:mi,first:false,last:true,split:true});
    });
    segs.forEach(function(m){
      var c=N>0?0.36:0.92,av;
      if(row){
        av=710-cs(rows.length-1,nk);
        /* ==[ÖZELLİK: ölçü çizgisini sürükle (satır sonu) · Claude]== */
        var h0=(!m.split||m.first)&&m.n>0,fb=h0&&notes[m.i0].lb,fj=h0&&notes[m.i0].lj&&!fb;
        /* ==[/ÖZELLİK: ölçü çizgisini sürükle]== */
        if(fb)row=null;
        else if(fj){}
        else if(N>0&&row.ms.length>=N)row=null;
        else if(m.split&&m.first)row=null;
        else if(row.sum+nat(m)>av/c){if(N>0&&row.ms.length<N)short=true;row=null;}
      }
      if(!row){row={ms:[],sum:0};rows.push(row);}
      row.ms.push(m);row.sum+=nat(m);
      if(m.split&&!m.last)row=null;
    });
    /* ==[/ÖZELLİK: uzun ölçüyü satırlara böl]== */
    var popped=false;
    if(rows.length>1&&notes.length>0){var lrw=rows[rows.length-1];
      if(lrw.ms.length===1&&lrw.ms[0].n===0&&!lrw.ms[0].done){rows.pop();popped=true;}}
    var rEnd=[];
    rows.forEach(function(rw,ri){
      var av=710-cs(ri,nk),last=ri===rows.length-1,lm=rw.ms[rw.ms.length-1],
          full=!last||(N>0&&rw.ms.length===N&&lm.done)||(rw.ms.length===1&&lm.n===1&&notes[lm.i0].bs),sc=full?av/rw.sum:Math.min(1,av/rw.sum),sk=Math.min(sc,1),
          x=cs(ri,nk);
      rw.ms.forEach(function(m,mi){
        var w=nat(m)*sc,pl=(22+bmw(m)+(m.n&&notes[m.i0].rs?10:0))*sk,pr=(14+(m.n&&notes[m.i0+m.n-1].re?10:0)+(m.n&&notes[m.i0+m.n-1].bl?6:0))*sk,sl=(w-pl-pr)/Math.max(m.n,1),j;
        for(j=0;j<m.n;j++){pos[m.i0+j].x=x+pl+(j+0.5)*sl;pos[m.i0+j].r=ri;}
        if(m.i0+m.n===notes.length&&!m.done){pos[notes.length].x=x+pl+(m.n+0.5)*(m.n?sl:46);pos[notes.length].r=ri;}
        if(m.first)meas[m.mi]={i0:ms[m.mi].i0,n:ms[m.mi].n,r:ri,x0:x,w:w,segs:[{r:ri,x0:x,w:w}]};
        else meas[m.mi].segs.push({r:ri,x0:x,w:w});
        x+=w;
        if(m.done){var bx=(full&&mi===rw.ms.length-1)?710:x;bars.push({x:bx,r:ri,bad:m.bad,e:m.i0+m.n-1,s0:ms[m.mi].i0,l:(!m.split||m.last)});
          /* ==[ÖZELLİK: ölçü çizgisini sürükle (satır sonu) · Claude]== */
          if(mi===rw.ms.length-1&&ri<rows.length-1&&ms[m.mi].n>0&&(!m.split||m.last)){var nx=ms[m.mi+1];rEnd.push({r:ri,x:bx,a:ms[m.mi].i0,b:(nx&&nx.n>0)?nx.i0:-1,k:rw.ms.length});}
          /* ==[/ÖZELLİK: ölçü çizgisini sürükle]== */}
      });
    });
    if(pos[notes.length].x===0){var lr=rows.length-1,lb=bars.length?bars[bars.length-1]:null;pos[notes.length].x=(popped&&lb&&lb.r===lr)?Math.min(lb.x,706)-4:cs(lr,nk)+30;pos[notes.length].r=lr;}
    return {pos:pos,bars:bars,meas:meas,over:over,ovl:ovl,lol:lol,rows:rows.length,short:short,rEnd:rEnd};
  }
  function grp(st,du,gx){
    var g=gx||GR[usl.value]||[4,4,4,4],a=0,i;
    for(i=0;i<g.length;i++){
      if(st<a+g[i]-0.001)return (st+du<=a+g[i]+0.001)?i:-1;
      a+=g[i];
    }
    return -1;
  }
  function beams(){
    var res=[],run=null,i,o,p,g;
    function close(){if(run&&run.i.length>1)res.push(run);run=null;}
    for(i=0;i<notes.length;i++){
      o=notes[i];p=LAY.pos[i];
      g=(o.r===1||o.d<8)?-1:grp(p.st,dur(o),p.gr);
      if(g<0){close();continue;}
      if(run&&(run.m!==p.m||run.r!==p.r||run.g!==g))close();
      if(!run)run={m:p.m,r:p.r,g:g,i:[]};
      run.i.push(i);
    }
    close();return res;
  }
  function bpoly(x1,y1,x2,y2){if(engOn())return '<polygon stroke-linejoin="round" stroke-width="1.4" points="'+x1+','+(y1-1.9)+' '+x2+','+(y2-1.9)+' '+x2+','+(y2+1.9)+' '+x1+','+(y1+1.9)+'"/>';return '<polygon points="'+x1+','+(y1-2.5)+' '+x2+','+(y2-2.5)+' '+x2+','+(y2+2.5)+' '+x1+','+(y1+2.5)+'"/>';}
  var redoSt=[];
  function pushHist(wk,mk){
    insAt=-1;redoSt.length=0;try{redoUi();}catch(x){}var e={n:JSON.stringify(notes),pu:pu};
    if(wk){e.k=key.slice();e.kn=kn;e.mk=mk!==undefined?mk:mkm.value;}
    hist.push(e);if(hist.length>100)hist.shift();
  }
  /* ==[ÖZELLİK: güfte mesafesi ve satır aralığı · Claude]== */
  var LYBC=[];
  function lyB(r){
    if(LYBC[r]!==undefined)return LYBC[r];
    var g=SZ.g|0,lo=Y0,need=34,i,o,p,v;
    if(g===2)v=46;else if(g===1)v=34;else if(g===3)v=58;
    else{
      for(i=0;i<notes.length;i++){o=notes[i];p=LAY.pos[i];if(!p||p.r!==r)continue;
        if(o.r!==1){var y=yy(o.n,0);if(y>lo)lo=y;}
        if(o.dy||(o.hp&&o.hq==="d"))need=Math.max(need,46);
        if(o.sy||o.t||o.stc)need=Math.max(need,38);
      }
      v=Math.max(need,Math.round(lo-Y0+30));
    }
    return (LYBC[r]=v);
  }
  function calcRow(){
    var mx=46,r,any=lyOn||notes.some(function(o){return o.r!==1&&lyW(o,1);});
    if(any){mx=0;for(r=0;r<LAY.rows;r++)mx=Math.max(mx,lyB(r));}
    return Math.max(120,170+16*(lyLines()-1)+(mx-46)+[0,-26,24][SZ.a|0]);
  }
  /* ==[/ÖZELLİK: güfte mesafesi ve satır aralığı]== */
  function draw(){
    var ks=[],j,r,i;
    cleanTies();
    for(j=0;j<7;j++)if(key[j])ks.push(j);
    LAY=layout(ks.length);LYBC=[];ROW=calcRow();
    var rows=LAY.rows,h='<g stroke="currentColor" opacity=".75">';
    for(r=0;r<rows;r++){var oy=r*ROW;
      for(i=0;i<5;i++)h+=ln(10,Y1+oy+i*14,710,Y1+oy+i*14);
      h+=ln(10,Y1+oy,10,Y0+oy,2)+ln(710,Y1+oy,710,Y0+oy,2);
    }
    LAY.bars.forEach(function(b){if(notes[b.e]&&notes[b.e].bs)return;h+=b.bad?'<line x1="'+b.x+'" y1="'+(Y1+b.r*ROW)+'" x2="'+b.x+'" y2="'+(Y0+b.r*ROW)+'" stroke="#D64545" stroke-width="3"/>':(b.x>=709.5?'':ln(b.x,Y1+b.r*ROW,b.x,Y0+b.r*ROW,1.4));});
    h+='</g>';
    /* ==[ÖZELLİK: ölçü çizgisini sürükle (satır sonu) · Claude]== */
/* ==[ÖZELLİK: ölçü çizgisini sürükle (nota taşı) · Claude]== */
    LAY.bars.forEach(function(b){if(b.x>=709.5||!b.l||b.e<0||(notes[b.e]&&notes[b.e].bs))return;var isEnd=(LAY.rEnd||[]).some(function(q){return q.r===b.r&&Math.abs(q.x-b.x)<0.5;});if(isEnd)return;var oy=b.r*ROW;
      h+='<g class="bdn" data-e="'+b.e+'" data-s="'+b.s0+'" style="cursor:ew-resize;touch-action:none"><rect x="'+(b.x-12)+'" y="'+(Y1+oy-6)+'" width="24" height="'+(Y0-Y1+12)+'" fill="transparent"/><rect class="bdg" x="'+(b.x-2.5)+'" y="'+(Y1+oy+17)+'" width="5" height="'+(Y0-Y1-34)+'" rx="2.5" fill="currentColor" opacity=".18"/></g>';});
    /* ==[/ÖZELLİK: ölçü çizgisini sürükle (nota taşı)]== */
    (LAY.rEnd||[]).forEach(function(e){var oy=e.r*ROW;h+='<g class="bdr" data-a="'+e.a+'" data-b="'+e.b+'" data-k="'+e.k+'" style="cursor:ew-resize;touch-action:none"><rect x="'+(e.x-12)+'" y="'+(Y1+oy-6)+'" width="24" height="'+(Y0-Y1+12)+'" fill="transparent"/><rect class="bdg" x="'+(e.x-2)+'" y="'+(Y1+oy+14)+'" width="4" height="'+(Y0-Y1-28)+'" rx="2" fill="currentColor" opacity=".0"/></g>';});
    /* ==[/ÖZELLİK: ölçü çizgisini sürükle]== */
    for(r=0;r<rows;r++){(function(oy,rr){
      h+=clef(oy);
      ks.forEach(function(s,q){h+=accG(key[s],58+q*24,yy(KSN[s],oy));});
      if(rr===0)h+=(notes.length&&notes[0].bm)?tsigB(notes[0].bm,52+ks.length*24,oy):tsig(52+ks.length*24,oy);
    })(r*ROW,r);}
    /* ==[ÖZELLİK: ölçü değişimi / serbest ölçü · Claude]== */
    LAY.meas.forEach(function(m){if(m&&m.n&&m.i0>0&&notes[m.i0].bm){var sg0=m.segs[0];h+=tsigB(notes[m.i0].bm,sg0.x0+8,sg0.r*ROW);}});
    /* ==[/ÖZELLİK: ölçü değişimi]== */
    var BM={},bh='';
    beams().forEach(function(g){
      var oy=g.r*ROW,mx=-99,mn=99,P=[],k;
      g.i.forEach(function(i){mx=Math.max(mx,notes[i].n);mn=Math.min(mn,notes[i].n);});
      var up=(mx-6)<(6-mn),LS=g.i.some(function(i){return notes[i].d===32})?44:34;
      g.i.forEach(function(i){var x=LAY.pos[i].x;P.push({i:i,sx:up?x+7.5:x-7.5,y:yy(notes[i].n,oy)});});
      var f=P[0],l=P[P.length-1],s=Math.max(-12,Math.min(12,l.y-f.y))/(l.sx-f.sx),b0=up?1e9:-1e9;
      P.forEach(function(p){var v=p.y+(up?-LS:LS)-s*(p.sx-f.sx);b0=up?Math.min(b0,v):Math.max(b0,v);});
      var by=function(x){return b0+s*(x-f.sx);},d1=up?2.5:-2.5;
      bh+=bpoly(f.sx,by(f.sx)+d1,l.sx,by(l.sx)+d1);
      P.forEach(function(p){BM[p.i]={up:up,tip:by(p.sx)};});
      [16,32].forEach(function(lv,li){
        var dl=(up?1:-1)*(10+li*7.5),cn=[];
        for(k=0;k<P.length-1;k++){
          if(notes[P[k].i].d>=lv&&notes[P[k+1].i].d>=lv){
            bh+=bpoly(P[k].sx,by(P[k].sx)+dl,P[k+1].sx,by(P[k+1].sx)+dl);cn[k]=cn[k+1]=true;
          }
        }
        P.forEach(function(p,k){
          if(notes[p.i].d>=lv&&!cn[k]){var x2=k===P.length-1?p.sx-10:p.sx+10;bh+=bpoly(p.sx,by(p.sx)+dl,x2,by(x2)+dl);}
        });
      });
    });
    var yh='',fr=null,nS=0;
    function fl(){if(fr){yh+='<rect x="'+fr.x1+'" y="'+fr.lo+'" width="'+(fr.x2-fr.x1)+'" height="'+(fr.hi-fr.lo)+'" rx="6" fill="#F5C518" fill-opacity=".4" stroke="#C99700" stroke-width="1" stroke-dasharray="3 2"/>';fr=null;}}
    notes.forEach(function(o,i){
      var p=LAY.pos[i],oy=p.r*ROW,lo,hi,yv,bv,uv,ev;
      if(!o.s){fl();return;}
      nS++;
      if(o.r===1){lo=Y1+oy+10;hi=Y1+oy+46;}
      else{yv=yy(o.n,oy);bv=BM[i];uv=bv?bv.up:o.n<6;ev=o.d>=2?(bv?bv.tip:(uv?yv-34:yv+34)):yv;lo=Math.min(yv,ev)-9;hi=Math.max(yv,ev)+9;}
      if(fr&&fr.r!==p.r)fl();
      var xr=p.x+(o.p===2?32:(o.p?26:19));
      if(!fr)fr={r:p.r,x1:p.x-17-(o.r!==1&&o.k?18:0),x2:xr,lo:Math.min(lo,Y1+oy-8),hi:Math.max(hi,Y0+oy+8)};
      else{fr.x2=xr;fr.lo=Math.min(fr.lo,lo);fr.hi=Math.max(fr.hi,hi);}
    });
    fl();
    if(selA>=0&&selB>=selA&&selB<notes.length){
      var sr={},si;
      for(si=selA;si<=selB;si++){var sp=LAY.pos[si];if(!sr[sp.r])sr[sp.r]={x1:sp.x-20,x2:sp.x+20,r:sp.r};sr[sp.r].x1=Math.min(sr[sp.r].x1,sp.x-20);sr[sp.r].x2=Math.max(sr[sp.r].x2,sp.x+20);}
      Object.keys(sr).forEach(function(k){var q2=sr[k];yh+='<rect x="'+q2.x1+'" y="'+(Y1+q2.r*ROW-26)+'" width="'+(q2.x2-q2.x1)+'" height="'+(Y0-Y1+52)+'" rx="6" fill="#4C8DFF" fill-opacity=".22" stroke="#4C8DFF" stroke-width="1.2" stroke-dasharray="4 3"/>';});
    }
    notes.forEach(function(o,i){
      var p=LAY.pos[i],oy=p.r*ROW,x=p.x;
      if(o.bs)return;
      if(o.r===1){h+=rest(o,x,oy);return;}
      var b=BM[i],y=yy(o.n,oy),up=b?b.up:o.n<6,m;
      h+='<g class="pn" data-i="'+i+'" stroke="currentColor" fill="currentColor">';
      for(m=0;m>=o.n;m-=2)h+=ln(x-13,yy(m,oy),x+13,yy(m,oy));
      for(m=12;m<=o.n;m+=2)h+=ln(x-13,yy(m,oy),x+13,yy(m,oy));
      h+=headSvg(x,y,o.d<=2);
      if(o.d>=2){var sx=up?x+7.5:x-7.5,ey=b?b.tip:(up?y-(o.d===32?44:34):y+(o.d===32?44:34));h+=ln(sx,y,sx,ey,engOn()?1.1:1.4);
        if(engOn()){var fd=up?1:-1,nf=o.d>=32?3:(o.d>=16?2:(o.d>=8?1:0)),fk;if(!b)for(fk=0;fk<nf;fk++)h+=engFlag(sx,ey,fd,fk);}
        else{
        if(!b&&o.d>=8)h+=ln(sx,ey,x+(up?16:1),ey+(up?10:-10),1.6);
        if(!b&&o.d>=16)h+=ln(sx,ey+(up?8:-8),x+(up?16:1),ey+(up?18:-18),1.6);
        if(!b&&o.d===32)h+=ln(sx,ey+(up?16:-16),x+(up?16:1),ey+(up?26:-26),1.6);}}
      if(o.p)h+='<circle cx="'+(x+14)+'" cy="'+(y+(o.n%2===0?-7:0))+'" r="2" stroke="none"/>';if(o.p===2)h+='<circle cx="'+(x+20)+'" cy="'+(y+(o.n%2===0?-7:0))+'" r="2" stroke="none"/>';
      if(o.k)h+=accG(o.k,x-21,y);
      h+='</g>';
    });
    notes.forEach(function(o,i){
      if(!tied(i))return;
      var p1=LAY.pos[i],p2=LAY.pos[i+1],b1=BM[i],up=b1?b1.up:o.n<6,s=up?1:-1,y=yy(o.n,p1.r*ROW)+s*9,
          ar=function(xa,xb,ya){var q=Math.max(6,Math.min(14,(xb-xa)*0.22))*s;return '<path d="M'+xa+' '+ya+' Q'+((xa+xb)/2)+' '+(ya+q*1.6)+' '+xb+' '+ya+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>';};
      var to=o.tyo||0,tg0='<g class="tig" data-i="'+i+'" style="cursor:grab;touch-action:none"><g transform="translate(0,'+to+')">';
      y+=0;
      if(p1.r===p2.r){h+=tg0+ar(p1.x+4,p2.x-4,y)+'<path class="tihit" fill="none" stroke="transparent" stroke-width="16" pointer-events="stroke" d="M'+(p1.x+4)+' '+y+' L'+(p2.x-4)+' '+y+'"/></g></g>';}
      else{
        h+=tg0+ar(p1.x+4,706,y)+ar(cs(p2.r,ks.length)+4,p2.x-4,yy(o.n,p2.r*ROW)+s*9)+'</g></g>';
      }
    });
    (function(){
      var ex=function(t){return String(t).replace(/[&<>]/g,function(c){return c==="&"?"&amp;":(c==="<"?"&lt;":"&gt;");});},
          T=function(x,y,fs,t){return '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+fs+'" '+lyAttr()+' fill="currentColor" stroke="none">'+t+'</text>';},
          mOf=function(i){var q,m;for(q=0;q<LAY.meas.length;q++){m=LAY.meas[q];if(i>=m.i0&&i<m.i0+m.n)return q;}return -1;},V,vl=lyLines();
      if(lyOn){/* söz cetveli: her hece için kareli defter gözü */
        var tgL=lyrTargets();
        tgL.forEach(function(ci,q){
          var pc=LAY.pos[ci],dmin=60,nb,vv,xw,yy0;
          [tgL[q-1],tgL[q+1]].forEach(function(nj){if(nj===undefined)return;nb=LAY.pos[nj];if(nb.r===pc.r)dmin=Math.min(dmin,Math.abs(nb.x-pc.x));});
          xw=Math.max(18,Math.min(46,dmin-3));
          for(vv=1;vv<=vl;vv++){
            yy0=Y0+pc.r*ROW+lyB(pc.r)+(vv-1)*16-12;
            h+='<rect class="lycell" x="'+(pc.x-xw/2)+'" y="'+yy0+'" width="'+xw+'" height="16" rx="2" fill="'+(ci===lyAt&&vv===lyVv?'rgba(255,214,90,.55)':'rgba(128,128,128,.07)')+'" stroke="'+(ci===lyAt&&vv===lyVv?'#b8860b':'#9a9a9a')+'" stroke-width="'+(ci===lyAt&&vv===lyVv?1.6:.6)+'"/>';
          }
        });
      }
      if(vl>1)for(V=1;V<=vl;V++)for(j=0;j<LAY.rows;j++)h+=T(13,Y0+j*ROW+lyB(j)+(V-1)*16,11,V+".").replace('fill="currentColor"','fill="currentColor" opacity=".6"');
      for(V=1;V<=vl;V++)notes.forEach(function(o,i){
        var w=lyW(o,V),wh=lyH(o,V);
        if(!w||o.r===1)return;
        var p=LAY.pos[i],y=Y0+p.r*ROW+lyB(p.r)+(V-1)*16,j=i+1,q,fs=(w.length>6?12:14)*SZ.s/100,x2,jj,last=-1;
        h+=T(p.x,y,fs,ex(w));
        if(wh){
          while(j<notes.length&&(notes[j].r===1||!lyW(notes[j],V)))j++;
          q=LAY.pos[j];
          if(q&&q.r===p.r)h+=T((p.x+q.x)/2,y,14,"-");
          else h+=T(p.x+14+w.length*3,y,14,"-");
        }else{
          /* uzatma: bu hece bitti, aynı ölçüde hecesiz devam eden notalar varsa altına çizgi */
          jj=i+1;
          while(jj<notes.length&&notes[jj].r!==1&&!lyW(notes[jj],V)&&LAY.pos[jj].r===p.r&&mOf(jj)===mOf(i)){last=jj;jj++;}
          if(last>i){
            x2=LAY.pos[last].x+6;
            h+='<line x1="'+(p.x+w.length*3.4+3)+'" y1="'+(y+2)+'" x2="'+x2+'" y2="'+(y+2)+'" stroke="currentColor" stroke-width="1" opacity=".8"/>';
          }
        }
      });
    })();
    /* ==[ÖZELLİK: dinamik işaretleri · Claude]== */
    notes.forEach(function(o,i){
      if(!o.dy)return;var p=LAY.pos[i],oy=p.r*ROW,y=Y1+oy-7,yn;
      if(o.dq==="d"){y=Y0+oy+27;if(o.r!==1){yn=yy(o.n,oy);if(yn>Y0+oy-2)y=Math.max(y,yn+24);}}
      else if(o.r!==1){yn=yy(o.n,oy);if(yn-15<y)y=yn-15;}
      var wd=/\.$/.test(o.dy)?'normal':'700',tw=String(o.dy).length*9+10;
      h+='<g class="mkg" data-k="d" data-i="'+i+'" transform="translate('+(o.dyx||0)+','+(o.dyv||0)+')" style="cursor:grab;touch-action:none"><rect x="'+(p.x-tw/2)+'" y="'+(y-15)+'" width="'+tw+'" height="22" fill="transparent" stroke="none" pointer-events="all"/><text x="'+p.x+'" y="'+y+'" text-anchor="middle" font-size="15" font-style="italic" font-weight="'+wd+'" font-family="Georgia,\'Times New Roman\',serif" fill="currentColor" stroke="none">'+String(o.dy).replace(/[&<>]/g,"")+'</text></g>';
    });
    /* ==[/ÖZELLİK: dinamik işaretleri]== */
    if(typeof txDraw==="function")h+=txDraw();
    if(typeof hpDraw==="function")h+=hpDraw();
    if(typeof bsDraw==="function")h+=bsDraw();
    /* ==[ÖZELLİK: staccato, nefes, yay · Claude]== */
    (function(){
      var sx='',i,o,p,oy,b,up,y,x;
      notes.forEach(function(o,i){
        p=LAY.pos[i];oy=p.r*ROW;
        if(o.stc&&o.r!==1){b=BM[i];up=b?b.up:o.n<6;y=yy(o.n,oy);var sy0=up?y+14:y-14;sx+='<g class="mkg" data-k="c" data-i="'+i+'" transform="translate('+(o.scx||0)+','+(o.scv||0)+')" style="cursor:grab;touch-action:none"><rect x="'+(p.x-8)+'" y="'+(sy0-8)+'" width="16" height="16" fill="transparent" stroke="none" pointer-events="all"/><circle cx="'+(p.x)+'" cy="'+sy0+'" r="2.1" stroke="none"/></g>';}
        if(o.nf){sx+='<g class="mkg" data-k="n" data-i="'+i+'" transform="translate('+(o.nfx||0)+','+(o.nfv||0)+')" style="cursor:grab;touch-action:none"><rect x="'+(p.x+9)+'" y="'+(Y1+oy-26)+'" width="14" height="26" fill="transparent" stroke="none" pointer-events="all"/><text x="'+(p.x+15)+'" y="'+(Y1+oy-8)+'" font-size="26" font-weight="700" font-family="Georgia,serif" stroke="none">,</text></g>';}
      });
      i=0;
      while(i<notes.length){
        if(!notes[i].sy||i+1>=notes.length||LAY.pos[i+1].r!==LAY.pos[i].r){i++;continue;}
        var j=i;while(notes[j].sy&&j+1<notes.length&&LAY.pos[j+1].r===LAY.pos[i].r)j++;
        var last=j;
        var oy2=LAY.pos[i].r*ROW,k,up2=0,cnt=0,ex=[];
        for(k=i;k<=last;k++){if(notes[k].r===1)continue;var bb=BM[k];up2+=(bb?bb.up:notes[k].n<6)?1:0;cnt++;ex.push(yy(notes[k].n,oy2));}
        if(!cnt){i=last+1;continue;}
        var below=notes[i].sy===2?false:(notes[i].sy===3?true:up2*2>=cnt),ye=below?Math.max.apply(null,ex)+13:Math.min.apply(null,ex)-13,xa=LAY.pos[i].x,xb=LAY.pos[last].x,dir=below?1:-1,
            ya=(notes[i].r===1?ye:yy(notes[i].n,oy2)+dir*11),yb=(notes[last].r===1?ye:yy(notes[last].n,oy2)+dir*11),ym=(below?Math.max(ya,yb,ye):Math.min(ya,yb,ye))+dir*8;
        var sd=notes[i].sdy||0,dd='M'+xa+' '+(ya+sd)+' Q'+((xa+xb)/2)+' '+(2*ym-(ya+yb)/2+sd)+' '+xb+' '+(yb+sd);
        sx+='<g class="syg" data-i="'+i+'" style="cursor:grab;touch-action:none"><path class="syhit" fill="none" stroke="transparent" stroke-width="16" pointer-events="stroke" d="'+dd+'"/><path fill="none" stroke-width="1.7" stroke-linecap="round" d="'+dd+'"/></g>';
        i=last+1;
      }
      if(sx)h+='<g fill="currentColor" stroke="currentColor">'+sx+'</g>';
    })();
    /* ==[/ÖZELLİK: staccato, nefes, yay]== */
    notes.forEach(function(o,i){
      if(!o.fe)return;
      var p=LAY.pos[i],oy=p.r*ROW,ty=o.r===1?Y1+oy-6:Math.min(Y1+oy-6,yy(o.n,oy)-34);
      h+='<g class="mkg" data-k="f" data-i="'+i+'" transform="translate('+(o.fex||0)+','+(o.fev||0)+')" style="cursor:grab;touch-action:none" stroke="currentColor" fill="currentColor"><rect x="'+(p.x-11)+'" y="'+(ty-18)+'" width="22" height="22" fill="transparent" stroke="none" pointer-events="all"/><path d="M'+(p.x-9)+' '+ty+' Q'+p.x+' '+(ty-13)+' '+(p.x+9)+' '+ty+'" fill="none" stroke-width="1.7" stroke-linecap="round"/><circle cx="'+p.x+'" cy="'+(ty-3)+'" r="1.8" stroke="none"/></g>';
    });
    (function(){
      var runs=[],cr=null,hasFine=notes.some(function(o){return o.fn;}),dots=function(x,y){return '<circle cx="'+x+'" cy="'+(y+21)+'" r="2.4"/><circle cx="'+x+'" cy="'+(y+35)+'" r="2.4"/>';};
      LAY.meas.forEach(function(m,k){
        if(!m.n)return;
        var a=notes[m.i0],z=notes[m.i0+m.n-1],oy=m.r*ROW,y=Y1+oy,L=m.segs?m.segs[m.segs.length-1]:m,xr=Math.min(L.x0+L.w,708),yz=Y1+L.r*ROW;
        if(a.rs)h+='<g stroke="currentColor" fill="currentColor"><line x1="'+(m.x0+3)+'" y1="'+y+'" x2="'+(m.x0+3)+'" y2="'+(y+56)+'" stroke-width="4.5"/><line x1="'+(m.x0+9)+'" y1="'+y+'" x2="'+(m.x0+9)+'" y2="'+(y+56)+'" stroke-width="1.4"/>'+dots(m.x0+15,y)+'</g>';
        if(z.re)h+='<g stroke="currentColor" fill="currentColor"><line x1="'+(xr-3)+'" y1="'+yz+'" x2="'+(xr-3)+'" y2="'+(yz+56)+'" stroke-width="4.5"/><line x1="'+(xr-9)+'" y1="'+yz+'" x2="'+(xr-9)+'" y2="'+(yz+56)+'" stroke-width="1.4"/>'+dots(xr-15,yz)+'</g>';
        if(z.bl===1)h+='<line x1="'+(xr-5)+'" y1="'+yz+'" x2="'+(xr-5)+'" y2="'+(yz+56)+'" stroke="currentColor" stroke-width="1.4"/>';
        if(z.bl===2)h+='<line x1="'+(xr-8)+'" y1="'+yz+'" x2="'+(xr-8)+'" y2="'+(yz+56)+'" stroke="currentColor" stroke-width="1.4"/><line x1="'+(xr-2)+'" y1="'+yz+'" x2="'+(xr-2)+'" y2="'+(yz+56)+'" stroke="currentColor" stroke-width="4.5"/>';
        if(a.sg)h+='<g transform="translate('+(m.x0+14)+' '+(y-14)+')" stroke="currentColor" fill="currentColor"><path d="M4 -6 C1 -9 -5 -7 -4 -3 C-3 1 3 0 4 4 C5 8 -1 9 -4 6" fill="none" stroke-width="1.8" stroke-linecap="round"/><line x1="7" y1="-8" x2="-7" y2="8" stroke-width="1.2"/><circle cx="-6" cy="-3" r="1.3" stroke="none"/><circle cx="6" cy="4" r="1.3" stroke="none"/></g>';
        if(z.se)h+='<g transform="translate('+(xr-16)+' '+(yz-14)+')" stroke="currentColor" fill="currentColor"><path d="M4 -6 C1 -9 -5 -7 -4 -3 C-3 1 3 0 4 4 C5 8 -1 9 -4 6" fill="none" stroke-width="1.8" stroke-linecap="round"/><line x1="7" y1="-8" x2="-7" y2="8" stroke-width="1.2"/><circle cx="-6" cy="-3" r="1.3" stroke="none"/><circle cx="6" cy="4" r="1.3" stroke="none"/></g>';
        var tx=z.fn?"Fine":(z.dc?"D.C."+(hasFine?" al Fine":""):(z.ds?"D.S."+(hasFine?" al Fine":""):""));
        if(tx)h+='<text x="'+(xr-(z.se?30:6))+'" y="'+(y-12)+'" text-anchor="end" font-size="13" font-style="italic" font-weight="700" font-family="var(--serif)" fill="currentColor" stroke="none">'+tx+'</text>';
        if(a.v){
          if(cr&&cr.v===a.v&&cr.r===m.r&&cr.k===k-1){cr.x2=m.x0+m.w-2;cr.k=k;}
          else{cr={v:a.v,r:m.r,x1:m.x0+2,x2:m.x0+m.w-2,k:k,first:!(runs.length&&runs[runs.length-1].v===a.v&&runs[runs.length-1].k===k-1)};runs.push(cr);}
        }
      });
      runs.forEach(function(q,qi){
        var y=Y1+q.r*ROW-30,nx=runs[qi+1],cont=nx&&nx.v===q.v&&nx.first===false,tk=q.v===1&&!cont;
        h+='<g stroke="currentColor" fill="none" stroke-width="1.4"><path d="M'+q.x1+' '+(q.first?(y+10)+' L'+q.x1+' '+y:y)+' L'+q.x2+' '+y+(tk?' L'+q.x2+' '+(y+10):'')+'"/></g>';
        if(q.first)h+='<text x="'+(q.x1+5)+'" y="'+(y+14)+'" font-size="13" font-weight="700" fill="currentColor" stroke="none">'+q.v+'.</text>';
      });
    })();
    if(curMode||(insAt>=0&&insAt<notes.length)){
      var cp0=LAY.pos[cpos()],cx0=Math.max(14,cp0.x-17),cy0=cp0.r*ROW;
      h+='<g stroke="var(--accent)" fill="var(--accent)"><line x1="'+cx0+'" y1="'+(Y1+cy0-8)+'" x2="'+cx0+'" y2="'+(Y0+cy0+8)+'" stroke-width="2.4" stroke-dasharray="5 3"/><polygon points="'+(cx0-5)+','+(Y1+cy0-15)+' '+(cx0+5)+','+(Y1+cy0-15)+' '+cx0+','+(Y1+cy0-7)+'" stroke="none"/></g>';
    }
    /* ==[ÖZELLİK: çift nokta ve üçleme (üçleme işareti) · Claude]== */
    (function(){
      var i=0,run,sum,j,o,tx='';
      while(i<notes.length){
        if(!notes[i].tr){i++;continue;}
        run=[];sum=0;j=i;
        while(j<notes.length&&notes[j].tr&&LAY.pos[j].r===LAY.pos[i].r&&LAY.pos[j].m===LAY.pos[i].m){
          o=notes[j];run.push(j);sum+=16/o.d*(o.p===2?1.75:(o.p?1.5:1));j++;
          var q3=sum/3;if(Math.abs(sum-Math.round(sum))<0.001&&Math.round(sum)%3===0&&[1,2,4,8].indexOf(Math.round(q3))>=0)break;
        }
        if(!run.length){i++;continue;}
        var oy=LAY.pos[run[0]].r*ROW,top=Y1+oy-10,x1=LAY.pos[run[0]].x-9,x2=LAY.pos[run[run.length-1]].x+(notes[run[run.length-1]].p?18:9);
        run.forEach(function(k){var oo=notes[k],b=BM[k],yv=oo.r===1?Y1+oy+20:yy(oo.n,oy),up=oo.r===1?true:(b?b.up:oo.n<6);top=Math.min(top,up?(b?b.tip:yv-34)-8:yv-14);});
        var xm=(x1+x2)/2;
        tx+='<path fill="none" stroke-width="1" d="M'+x1+' '+(top+5)+'L'+x1+' '+top+'L'+(xm-7)+' '+top+'M'+(xm+7)+' '+top+'L'+x2+' '+top+'L'+x2+' '+(top+5)+'"/><text x="'+xm+'" y="'+(top+4)+'" text-anchor="middle" font-size="12" font-style="italic" font-family="Georgia,serif" stroke="none">3</text>';
        i=j;
      }
      if(tx)h+='<g fill="currentColor" stroke="currentColor">'+tx+'</g>';
    })();
    /* ==[/ÖZELLİK: çift nokta ve üçleme (üçleme işareti)]== */
    if(bh)h+='<g fill="currentColor" stroke="none">'+bh+'</g>';
    if(!notes.length)h+='<text class="lbl" x="250" y="94">Nota eklemek için porteye dokunun</text>';
    ed.setAttribute("viewBox","0 0 720 "+rows*ROW);
    ed.innerHTML=yh+h;updRem();updChips();curUpd();updTtl();if(lyOn)lyPlace();try{mkMark();}catch(e){}try{mkSelUi();}catch(e){}try{menuUi();}catch(e){}
    dat.value=JSON.stringify(notes);
    var l=null;for(i=notes.length-1;i>=0;i--)if(notes[i].r!==1){l=notes[i];break;}
    var kt=ks.map(function(s){return NM[s]+" "+ac(key[s])}).join(", ");
    inf.textContent="Donanım: "+(kt||"yok")+" · Karar: "+kname()+" · "+LAY.bars.length+" ölçü"+(l?" · Son nota: "+nm(l)+", koma konumu "+ak(l):"")+(nS?" · Sarı alan: "+nS+" nota kontrol edilecek":"")+(LAY.short?" · Satıra "+mpl+" ölçü sığmadığı için bazı satırlarda daha az ölçü var (ölçüler çok yoğun; daha az ölçü seçin ya da Otomatik bırakın).":"")+(LAY.lol&&LAY.lol.length?" · Eksik vuruşlu ölçü: "+LAY.lol.join(", ")+". ölçü (usul değerinden kısa).":"")+(typeof mkMsg==="function"?mkMsg():"")+(LAY.over?" · Uyarı: "+LAY.ovl.join(", ")+". ölçü usul değerini aşıyor (kırmızı çizgi). “Taşan ölçüleri düzelt”e basın.":"");
  }
