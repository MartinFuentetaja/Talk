// Shared science: molecules, docking toy model, quiz data. Used by the talk and the student pages.
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COL = {C:'#3B4752',H:'#FFFFFF',N:'#2B57C9',O:'#D9473F',ink:'#16212B',ink2:'#506070',paper:'#F2F4F6',prot:'#D5DEE7',s:'#E3A919',ok:'#1F8A5B',v:'#7A4FC2'};
const fmt = (v,d=1)=>{const s=Math.abs(v).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});return (v<-0.05?'−':'')+s;};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function fitCanvas(cv,LW,LH){
  const r=cv.getBoundingClientRect(), dpr=Math.min(window.devicePixelRatio||1,2);
  const w=Math.max(1,Math.round(r.width*dpr)), h=Math.max(1,Math.round(r.height*dpr));
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
  const ctx=cv.getContext('2d');
  if(LW) ctx.setTransform(w/LW,0,0,h/LH,0,0); else ctx.setTransform(dpr,0,0,dpr,0,0);
  return {ctx,w:r.width,h:r.height};
}
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;
  if(f>0){r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f;}else{r*=1+f;g*=1+f;b*=1+f;}
  return `rgb(${r|0},${g|0},${b|0})`;}
function ball(ctx,x,y,r,hex,stroke=COL.ink,lw=1.5){
  const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);
  g.addColorStop(0,shade(hex,.55));g.addColorStop(.55,hex);g.addColorStop(1,shade(hex,-.25));
  ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=g;ctx.fill();ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke();
}

/* ---------- molecules (RDKit + MMFF coordinates) ---------- */
const MOLS={
 caffeine:{a:[["C",3.19,-0.96,-0.07],["N",2.16,0.05,-0.03],["C",2.35,1.4,0.01],["N",1.2,2.05,0.04],["C",0.26,1.08,0.03],["C",0.81,-0.17,-0.02],["C",0.04,-1.36,-0.04],["O",0.55,-2.48,-0.08],["N",-1.34,-1.12,-0.02],["C",-2.23,-2.26,-0.04],["C",-1.95,0.15,0.03],["O",-3.18,0.26,0.05],["N",-1.1,1.26,0.05],["C",-1.65,2.61,0.1],["H",3.07,-1.54,-0.98],["H",3.09,-1.59,0.81],["H",4.17,-0.47,-0.07],["H",3.33,1.86,0.01],["H",-2.88,-2.18,-0.92],["H",-1.7,-3.21,-0.07],["H",-2.86,-2.24,0.86],["H",-1.29,3.11,1.0],["H",-2.74,2.6,0.11],["H",-1.32,3.16,-0.79]],b:[[0,1,1],[1,2,1],[2,3,2],[3,4,1],[4,5,2],[5,6,1],[6,7,2],[6,8,1],[8,9,1],[8,10,1],[10,11,2],[10,12,1],[12,13,1],[5,1,1],[12,4,1],[0,14,1],[0,15,1],[0,16,1],[2,17,1],[9,18,1],[9,19,1],[9,20,1],[13,21,1],[13,22,1],[13,23,1]]},
 paracetamol:{a:[["C",-3.65,-0.65,-0.03],["C",-2.19,-0.96,-0.23],["O",-1.83,-2.06,-0.61],["N",-1.39,0.14,0.04],["C",0.02,0.21,-0.04],["C",0.84,-0.86,-0.41],["C",2.23,-0.7,-0.47],["C",2.8,0.52,-0.16],["O",4.15,0.72,-0.2],["C",2.0,1.6,0.22],["C",0.61,1.44,0.27],["H",-4.05,-0.17,-0.93],["H",-4.2,-1.58,0.16],["H",-3.8,0.01,0.83],["H",-1.85,0.99,0.33],["H",0.43,-1.83,-0.67],["H",2.84,-1.55,-0.77],["H",4.57,-0.11,-0.48],["H",2.46,2.55,0.46],["H",0.01,2.3,0.57]],b:[[0,1,1],[1,2,2],[1,3,1],[3,4,1],[4,5,2],[5,6,1],[6,7,2],[7,8,1],[7,9,1],[9,10,2],[10,4,1],[0,11,1],[0,12,1],[0,13,1],[3,14,1],[5,15,1],[6,16,1],[8,17,1],[9,18,1],[10,19,1]]}
};
class MolView{
  constructor(cv,key){this.cv=cv;const m=MOLS[key];
    const n=m.a.length;let cx=0,cy=0,cz=0;m.a.forEach(a=>{cx+=a[1];cy+=a[2];cz+=a[3]});cx/=n;cy/=n;cz/=n;
    this.at=m.a.map(a=>({e:a[0],x:a[1]-cx,y:a[2]-cy,z:a[3]-cz}));this.b=m.b;
    this.R=Math.max(...this.at.map(a=>Math.hypot(a.x,a.y,a.z)))+0.6;this.ang=0.5;this.run=false;}
  start(){if(this.run)return;this.run=true;const tick=()=>{if(!this.run)return;if(!RM)this.ang+=0.006;this.draw();requestAnimationFrame(tick)};tick();}
  stop(){this.run=false}
  draw(){const {ctx,w,h}=fitCanvas(this.cv);ctx.clearRect(0,0,w,h);
    const s=Math.min(w,h)/(2*this.R)*0.92, cx=w/2, cy=h/2;
    const ca=Math.cos(this.ang),sa=Math.sin(this.ang),ct=Math.cos(.45),st=Math.sin(.45);
    const P=this.at.map(a=>{const x1=a.x*ca+a.z*sa, z1=-a.x*sa+a.z*ca; const y2=a.y*ct-z1*st, z2=a.y*st+z1*ct; return {x:cx+x1*s,y:cy-y2*s,z:z2,e:a.e};});
    const items=[];
    this.b.forEach(([i,j,o])=>items.push({z:(P[i].z+P[j].z)/2-0.05,t:'b',i,j,o}));
    P.forEach((p,i)=>items.push({z:p.z,t:'a',i}));
    items.sort((a,b)=>a.z-b.z);
    for(const it of items){
      if(it.t==='b'){const a=P[it.i],b=P[it.j];const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;const nx=-dy/L,ny=dx/L;
        for(const o of (it.o===2?[-.07*s,.07*s]:[0])){ctx.lineCap='round';ctx.lineWidth=Math.max(2,s*.13);ctx.strokeStyle=COL.ink;
          ctx.beginPath();ctx.moveTo(a.x+nx*o,a.y+ny*o);ctx.lineTo(b.x+nx*o,b.y+ny*o);ctx.stroke();
          ctx.lineWidth=Math.max(1,s*.08);const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
          ctx.strokeStyle=shade(COL[a.e],.15);ctx.beginPath();ctx.moveTo(a.x+nx*o,a.y+ny*o);ctx.lineTo(mx+nx*o,my+ny*o);ctx.stroke();
          ctx.strokeStyle=shade(COL[b.e],.15);ctx.beginPath();ctx.moveTo(mx+nx*o,my+ny*o);ctx.lineTo(b.x+nx*o,b.y+ny*o);ctx.stroke();}
      }else{const p=P[it.i];ball(ctx,p.x,p.y,(p.e==='H'?.24:.38)*s*(1+p.z*.04),COL[p.e]);}
    }
  }
}

/* ---------- docking toy model (2D). Tuned so A ≈ −12 kcal/mol in the pocket ---------- */
const RW=20,RL=17,ATT=0.3,EL=200,ESCALE=0.65;
const WALL=(()=>{const w=[],add=(x,y,q=0)=>w.push({x,y,q});
  [124,162,200,238,276,314,352,390,428].forEach(y=>add(540,y,y===238?1:0));
  [578,616,654,692,730].forEach(x=>add(x,430));
  add(734,392,-1);add(734,354);[658,696].forEach(x=>add(x,350));
  [124,162,200,238,276,314,350].forEach(y=>add(620,y));return w;})();
function makeLig(kind){
  let a=[200,238,276,314,352,390].map(y=>({x:580,y,q:0}));a.push({x:618,y:390,q:0},{x:656,y:390,q:0},{x:694,y:390,q:0});
  let bonds=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]];
  a[1].q=-1;a[8].q=1;
  if(kind==='C'){a[1].q=1;a[8].q=-1;}
  if(kind==='B'){a.push({x:618,y:276,q:0},{x:542,y:314,q:0});bonds.push([2,9],[3,10]);}
  if(kind==='D'){a=[{x:0,y:0,q:0},{x:38,y:0,q:0},{x:76,y:0,q:1}];bonds=[[0,1],[1,2]];}
  const cx=a.reduce((s,p)=>s+p.x,0)/a.length,cy=a.reduce((s,p)=>s+p.y,0)/a.length;
  return {kind,atoms:a.map(p=>({x:p.x-cx,y:p.y-cy,q:p.q})),bonds};
}
const LIGS={A:makeLig('A'),B:makeLig('B'),C:makeLig('C'),D:makeLig('D')};
function place(L,p){const c=Math.cos(p.t),s=Math.sin(p.t);return L.atoms.map(a=>({x:p.x+a.x*c-a.y*s,y:p.y+a.x*s+a.y*c,q:a.q}));}
function score(L,p){let E=0,clash=0,elec=0;
  for(const a of place(L,p))for(const w of WALL){const dx=a.x-w.x,dy=a.y-w.y;if(dx>110||dx<-110||dy>110||dy<-110)continue;
    const d=Math.hypot(dx,dy),sig=RW+RL;
    if(d<sig){E+=0.03*(sig-d)*(sig-d);if(sig-d>6)clash++;}else if(d<sig+8)E-=ATT;else if(d<sig+22)E-=ATT*(sig+22-d)/14;
    if(a.q&&w.q){const e=EL*a.q*w.q/Math.max(d,sig);E+=e;elec+=e;}}
  return {E:E*ESCALE,clash,elec:elec*ESCALE};}

class Dock{
  // mode: 'static' (illustration) | 'game'. opts.onScore(result, kind, manual) is called after every change.
  constructor(cv,mode,opts={}){this.cv=cv;this.mode=mode;this.opts=opts;this.kind='A';this.ghost=null;this.search=null;this.run=false;
    if(mode==='static'){this.pose={x:650,y:170,t:0};this.arrow=true;return;}
    this.ui=cv.closest('[data-dockui]');
    this.reset();
    const ligs=$('.ligs',this.ui);
    ['A','B','C','D'].forEach(k=>{const b=document.createElement('button');b.className='btn sm';b.textContent=k;b.setAttribute('aria-pressed',k==='A');
      b.onclick=()=>{this.kind=k;$$('button',ligs).forEach(x=>x.setAttribute('aria-pressed',x===b));this.reset();this.update(true);};ligs.appendChild(b);});
    $$('[data-rot]',this.ui).forEach(b=>b.onclick=()=>{this.stopSearch();this.pose.t+=0.2*b.dataset.rot;this.update(true);});
    const rs=$('[data-reset]',this.ui); if(rs) rs.onclick=()=>{this.reset();this.update(true);};
    const au=$('[data-auto]',this.ui); if(au) au.onclick=()=>this.autodock();
    cv.addEventListener('pointerdown',e=>{const p=this.pt(e);const P=place(LIGS[this.kind],this.pose);
      if(P.some(a=>Math.hypot(a.x-p.x,a.y-p.y)<RL+14)){this.stopSearch();this.drag={dx:this.pose.x-p.x,dy:this.pose.y-p.y};cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing';e.preventDefault();}});
    cv.addEventListener('pointermove',e=>{const p=this.pt(e);
      if(this.drag){this.pose.x=Math.min(980,Math.max(20,p.x+this.drag.dx));this.pose.y=Math.min(580,Math.max(20,p.y+this.drag.dy));this.update(true);}
      else{const P=place(LIGS[this.kind],this.pose);cv.style.cursor=P.some(a=>Math.hypot(a.x-p.x,a.y-p.y)<RL+14)?'grab':'default';}});
    const end=()=>{this.drag=null;cv.style.cursor='default'};
    cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
    cv.addEventListener('wheel',e=>{e.preventDefault();this.stopSearch();this.pose.t+=(e.deltaY>0?1:-1)*0.09;this.update(true);},{passive:false});
    this.update(false);
  }
  pt(e){const r=this.cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*1000,y:(e.clientY-r.top)/r.height*600};}
  reset(){this.stopSearch();this.pose={x:230,y:300,t:this.kind==='D'?0.4:1.15};this.ghost=null;if(this.ui){const c=$('.counter',this.ui);if(c)c.textContent='';}}
  key(e){if(this.mode!=='game')return false;const k=e.key.toLowerCase();if(k==='q'||k==='e'){this.stopSearch();this.pose.t+=(k==='e'?1:-1)*0.12;this.update(true);return true;}return false;}
  stopSearch(){this.search=null;this.ghost=null;}
  update(manual){if(this.mode!=='game')return;const L=LIGS[this.kind];const r=score(L,this.pose);
    const ui=this.ui;$('.energy',ui).innerHTML=fmt(r.E)+'<small>kcal/mol</small>';
    const pct=Math.max(0,Math.min(1,(4-r.E)/18));$('.gauge i',ui).style.left=`calc(${(pct*100).toFixed(1)}% - 2px)`;
    const st=$('.status',ui);let eu,es,cls='';
    if(r.clash){eu='Talka! Atomoak gainjartzen dira';es='¡Choque! Los átomos se solapan';cls='bad';}
    else if(r.elec>0.8){eu='Kargek elkar aldaratzen dute';es='Las cargas se repelen';cls='bad';}
    else if(r.E>-1){eu='Ez dago loturarik';es='No hay unión';}
    else if(r.E>-6){eu='Lotura ahula';es='Unión débil';}
    else if(r.E>-10){eu='Lotura ona';es='Buena unión';cls='good';}
    else {eu='Bikain! Sendagai-hautagaia';es='¡Excelente! Candidato a fármaco';cls='good';}
    st.className='status '+cls;st.innerHTML=`<span class="eu">${eu}</span><span class="es">${es}</span>`;
    if(this.opts.onScore)this.opts.onScore(r,this.kind,!!manual);}
  autodock(){this.stopSearch();const L=LIGS[this.kind];const xs=[],ys=[];for(let x=500;x<=780;x+=8)xs.push(x);for(let y=130;y<=460;y+=8)ys.push(y);
    this.search={L,i:0,total:xs.length*ys.length*30,xs,ys,best:null,bE:1e9,phase:'grid',it:0,t0:performance.now()};}
  stepSearch(){const S=this.search;if(!S)return;const ny=S.ys.length,c=$('.counter',this.ui);
    if(S.phase==='grid'){const now=performance.now(),target=Math.min(S.total,Math.ceil(S.total*(now-S.t0)/2200)+200);let last;
      for(;S.i<target&&performance.now()-now<14;S.i++){const a=S.i%30,yi=Math.floor(S.i/30)%ny,xi=Math.floor(S.i/30/ny);
        const p={x:S.xs[xi],y:S.ys[yi],t:a*Math.PI/15};const e=score(S.L,p).E;last=p;if(e<S.bE){S.bE=e;S.best=p;}}
      this.ghost=last;if(S.best)this.pose={...S.best};
      if(c)c.textContent=`Probatutako posizioak · Posiciones probadas: ${S.i.toLocaleString('es-ES')}`;
      if(S.i>=S.total){S.phase='refine';this.ghost=null;}}
    else{for(let n=0;n<40&&S.it<300;n++,S.it++){const st=6*(1-S.it/300)+0.3;
        for(const d of [[st,0,0],[-st,0,0],[0,st,0],[0,-st,0],[0,0,st/40],[0,0,-st/40]]){const p={x:S.best.x+d[0],y:S.best.y+d[1],t:S.best.t+d[2]};const e=score(S.L,p).E;if(e<S.bE){S.bE=e;S.best=p;}}}
      this.pose={...S.best};
      if(S.it>=300){const secs=((performance.now()-S.t0)/1000).toLocaleString('es-ES',{maximumFractionDigits:1});const n=S.total.toLocaleString('es-ES');
        if(c)c.textContent=`${n} posizio ${secs} s-tan · ${n} posiciones en ${secs} s`;this.search=null;}}
    this.update(false);}
  start(){if(this.run)return;this.run=true;const tick=()=>{if(!this.run)return;this.stepSearch();this.draw();requestAnimationFrame(tick)};tick();}
  stop(){this.run=false}
  drawLig(ctx,L,p,alpha){const P=place(L,p);ctx.save();ctx.globalAlpha=alpha;ctx.lineCap='round';
    for(const [i,j] of L.bonds){ctx.strokeStyle=COL.ink;ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(P[i].x,P[i].y);ctx.lineTo(P[j].x,P[j].y);ctx.stroke();
      ctx.strokeStyle='#8A96A2';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(P[i].x,P[i].y);ctx.lineTo(P[j].x,P[j].y);ctx.stroke();}
    for(const a of P){ball(ctx,a.x,a.y,RL,a.q>0?COL.N:a.q<0?COL.O:COL.C,COL.ink,2);
      if(a.q){ctx.fillStyle='#fff';ctx.font='700 22px "JetBrains Mono", monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(a.q>0?'+':'−',a.x,a.y+1);}}
    ctx.restore();}
  draw(){const {ctx}=fitCanvas(this.cv,1000,600);ctx.clearRect(0,0,1000,600);
    ctx.beginPath();const x0=470,y0=90,x1=830,y1=530,r=70;
    ctx.moveTo(x0+r,y0);ctx.lineTo(x1-r,y0);ctx.quadraticCurveTo(x1,y0,x1,y0+r);ctx.lineTo(x1,y1-r);ctx.quadraticCurveTo(x1,y1,x1-r,y1);
    ctx.lineTo(x0+r,y1);ctx.quadraticCurveTo(x0,y1,x0,y1-r);ctx.lineTo(x0,y0+r);ctx.quadraticCurveTo(x0,y0,x0+r,y0);ctx.closePath();
    ctx.moveTo(560,y0);ctx.lineTo(600,y0);ctx.lineTo(600,370);ctx.lineTo(714,370);ctx.lineTo(714,410);ctx.lineTo(560,410);ctx.closePath();
    ctx.fillStyle=COL.prot;ctx.fill('evenodd');ctx.lineWidth=2;ctx.strokeStyle='#9AABBB';ctx.stroke();
    for(const w of WALL){ball(ctx,w.x,w.y,RW,w.q>0?COL.N:w.q<0?COL.O:'#AEBBC8','#6F8091',1.5);
      if(w.q){ctx.fillStyle='#fff';ctx.font='700 22px "JetBrains Mono", monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(w.q>0?'+':'−',w.x,w.y+1);}}
    ctx.fillStyle=COL.ink2;ctx.font='600 17px "JetBrains Mono", monospace';ctx.textAlign='center';ctx.textBaseline='alphabetic';
    ctx.fillText('PROTEINA · PROTEÍNA',650,500);
    ctx.font='15px "JetBrains Mono", monospace';ctx.fillText('poltsikoa · bolsillo',580,70);
    if(this.ghost)this.drawLig(ctx,LIGS[this.kind],this.ghost,0.22);
    if(this.arrow){ctx.save();ctx.strokeStyle=COL.ink2;ctx.lineWidth=3;ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(420,170);ctx.bezierCurveTo(380,40,560,20,580,95);ctx.stroke();ctx.restore();
      this.drawLig(ctx,LIGS.A,{x:330,y:330,t:0},1);
      ctx.fillStyle=COL.ink2;ctx.font='600 17px "JetBrains Mono", monospace';ctx.textAlign='center';ctx.fillText('SENDAGAIA · FÁRMACO',330,560);}
    else this.drawLig(ctx,LIGS[this.kind],this.pose,1);
  }
}

/* ---------- quiz (shared by presenter and student page) ---------- */
const QUIZ=[
 {eu:'Zer da proteina bat?',es:'¿Qué es una proteína?',o:[['Gozoki mota bat','Un tipo de chuche'],['Gorputzeko makina txiki bat','Una máquina diminuta del cuerpo'],['Bitamina bat','Una vitamina']],ok:1},
 {eu:'Zer egiten du sendagai batek proteinarekin?',es:'¿Qué hace un medicamento con la proteína?',o:[['Hautsi egiten du','La rompe'],['Zulo batean sartzen da','Encaja en un hueco'],['Kolorez aldatzen du','La cambia de color']],ok:1},
 {eu:'Kontrako kargek (+ eta −)…',es:'Las cargas opuestas (+ y −)…',o:[['elkar erakartzen dute','se atraen'],['elkar aldaratzen dute','se repelen'],['ez dute ezer egiten','no hacen nada']],ok:0},
 {eu:'Zenbat urte behar dira sendagai berri bat sortzeko?',es:'¿Cuántos años se tarda en crear un medicamento?',o:[['2 urte','2 años'],['10–15 urte','10–15 años'],['50 urte','50 años']],ok:1},
 {eu:'Tenperatura igotzean, atomoek…',es:'Al subir la temperatura, los átomos…',o:[['azkarrago mugitzen dira','se mueven más rápido'],['gelditu egiten dira','se paran'],['handiago egiten dira','se hacen más grandes']],ok:0},
 {eu:'Zertan laguntzen du ARC proteinak?',es:'¿En qué ayuda la proteína ARC?',o:[['Oroitzapenak gordetzen','A guardar recuerdos'],['Ilea hazten','A que crezca el pelo'],['Odola garbitzen','A limpiar la sangre']],ok:0},
 {eu:'ELAn, zein neuronak hiltzen dira?',es:'En la ELA, ¿qué neuronas mueren?',o:[['Mugimendua kontrolatzen dutenak','Las que controlan el movimiento'],['Usaimenekoak','Las del olfato'],['Bat ere ez','Ninguna']],ok:0},
];
const TEAMS=[['H','Hidrogenoa',COL.H,COL.ink],['C','Karbonoa',COL.C,'#fff'],['N','Nitrogenoa',COL.N,'#fff'],['O','Oxigenoa',COL.O,'#fff']];

window.SCI={$,$$,RM,COL,fmt,esc,fitCanvas,shade,ball,MolView,Dock,LIGS,score,QUIZ,TEAMS};
})();
