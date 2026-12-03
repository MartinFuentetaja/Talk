// Presenter: slides, navigation, interactive pieces and live (Firebase / rehearsal) features.
(()=>{
"use strict";
const {$,$$,RM,COL,fmt,fitCanvas,shade,ball,MolView,Dock,QUIZ,TEAMS}=SCI;

/* ===================== editable data ===================== */
// Photo credits (Wikimedia Commons). Your own photos need no credit.
const CREDITS={
  dipc:'Argazkia · Foto: Luistxo, CC BY-SA 3.0 (Wikimedia Commons)',
  ibm:'Argazkia · Foto: Íñigo Sierra, Irekia / Eusko Jaurlaritza, CC BY 4.0 (Wikimedia Commons)',
  hawking:'Foto: Jim Campbell/Aero-News Network (via NASA), CC BY 3.0',
  unzue:'Foto: Xavier Rondón Medina, CC BY-SA 2.0',
};
// "Un día normal": [start, end, category, eu, es]. Times in hours (9.5 = 9:30). Adjust to your real day.
const DAY=[
  [8.5,9.5,'x','Kafea, emailak','Café, correos'],
  [9.5,11.5,'code','Kodea idatzi','Escribir código'],
  [11.5,12.5,'meet','Taldea','Reunión'],
  [12.5,13.5,'sim','Simulazioak','Simulaciones'],
  [13.5,14.5,'x','Bazkaria','Comida'],
  [14.5,16.5,'ana','Emaitzak aztertu','Analizar resultados'],
  [16.5,18,'read','Artikuluak','Artículos'],
];
const DAYCAT={code:[COL.N,'Kodea · Código'],meet:[COL.s,'Bilerak · Reuniones'],sim:[COL.O,'Superordenagailua · Superordenador'],ana:[COL.ok,'Analisia · Análisis'],read:[COL.v,'Irakurri, idatzi · Leer, escribir'],x:['#C9D1D9','Beste · Otros']};
// Simulation build-up on "Un día normal": images in img/sim/ (16:9), last step plays the video.
const SIM=[
  {img:'box_and_protein_atoms',eu:'Proteina, atomoz atomo',es:'La proteína, átomo a átomo'},
  {img:'box_and_protein_atoms_cartoon',eu:'Bere egitura: helizeak',es:'Su estructura: hélices'},
  {img:'box_and_protein_ligand',eu:'Sendagaia poltsikoan (urdin argia)',es:'El fármaco en su bolsillo (azul claro)'},
  {img:'box_and_protein_ligand_water',eu:'Ura gehitu',es:'Añadir agua'},
  {img:'box_and_protein_ligand_water_ion',eu:'Ioiak gehitu: gatza, gorputzean bezala',es:'Añadir iones: sal, como en el cuerpo'},
  {video:'sim',eu:'Simulazioa martxan!',es:'¡La simulación en marcha!'},
];
// Degree change / dropout (Ministerio de Universidades, Datos y Cifras del SUE 2022-2023).
const STATS={sciDrop:23.3, sciChange:11.6, neverFinish:33.2};
// Trajectory nodes. Photos: img/bidea-1.jpg … img/bidea-5.jpg
const TL=[
 {k:'Batx.',sub:'17',t:['Batxilergoa','Bachillerato'],a:['Hemen zaudete zuek. Erabaki handi baten aurrean.','Aquí estáis vosotros. Ante una gran decisión.'],b:['Galdera: zer gustatzen zait benetan?','Pregunta: ¿qué me gusta de verdad?']},
 {k:'Fisika',sub:'4 urte · años',t:['Fisikako gradua','Grado en Física'],a:['Matematika, mekanika, elektromagnetismoa, kuantikoa, laborategiak eta programazioa.','Matemáticas, mecánica, electromagnetismo, cuántica, laboratorios y programación.'],b:['Lehen urtea gogorra da: erritmo aldaketa handia.','Primero es duro: el cambio de ritmo es grande.']},
 {k:'Masterra',sub:'kuantikoa · cuántica',t:['Zientzia eta Teknologia Kuantikoa','Ciencia y Tecnología Cuántica'],a:['Mekanika kuantikoa sakonean: atomoak, molekulak, informazio kuantikoa.','La cuántica a fondo: átomos, moléculas, información cuántica.'],b:['Atomoen mundua ulertzeko tresnak.','Las herramientas para entender el mundo de los átomos.']},
 {k:'Doktoretza',sub:'DIPC · fármacos',t:['Kimika konputazionala eta sendagaien diseinua','Química computacional y diseño de fármacos'],a:['Ordenagailuz simulatu zein molekulak lotuko diren proteina bati, sintetizatu aurretik.','Simular con ordenador qué moléculas se unirán a una proteína, antes de sintetizarlas.'],b:['Kontratu batekin: ikertzea lana da.','Con contrato: investigar es un trabajo.']},
 {k:'Eta gero?',sub:'?',t:['Eta gero?','¿Y después?'],a:['Unibertsitatea, ikerketa-zentroak, farmazia-enpresak, datu-zientzia…','Universidad, centros de investigación, farmacéuticas, ciencia de datos…'],b:['Ez dago bide bakarra.','No hay un único camino.']},
];
// 3º ESO version: same path, first stop adapted to their age.
const TL_ESO=[
 {k:'DBH',sub:'14–15',t:['DBH eta Batxilergoa','ESO y Bachillerato'],a:['Zuen lekuan nengoen, ikasgela batean.','Estaba donde estáis vosotros, en un aula.'],b:['Galdera: zer gustatzen zait benetan?','Pregunta: ¿qué me gusta de verdad?']},
 ...TL.slice(1),
];
const QBANK=[
 ['Zaila da Fisika?','¿Es muy difícil Física?'],['Zein ikasgai kostatu zitzaizun gehien?','¿Qué asignatura te costó más?'],
 ['Eta karreraz oker banago?','¿Y si me equivoco de carrera?'],['Erraza da lana aurkitzea?','¿Es fácil encontrar trabajo?'],
 ['Zenbat kobratzen da doktoretzan?','¿Cuánto se cobra en el doctorado?'],['Nolakoa da egun arrunt bat unibertsitatean?','¿Cómo es un día normal en la universidad?'],
 ['Erasmusa egin zenuen? Merezi du?','¿Hiciste Erasmus? ¿Merece la pena?'],['Zer egingo zenuke desberdin?','¿Qué harías diferente?'],
 ['Ikasteko trikimailurik?','¿Algún truco para estudiar?'],['Masterra egin behar da?','¿Hace falta hacer un máster?'],
 ['Nola aukeratu zenuen karrera?','¿Cómo elegiste la carrera?'],['Nota oso onak behar dira?','¿Hacen falta notas muy altas?'],
 ['Programatzen jakin behar da?','¿Hay que saber programar?'],['Kanpora joan beharko dut ikertzeko?','¿Tendré que irme fuera para investigar?'],
 ['Zer da zehazki doktoretza bat?','¿Qué es exactamente un doctorado?'],['Adimen artifizialak zure lana ordezkatuko du?','¿La IA va a sustituir tu trabajo?'],
];

/* ===================== helpers ===================== */
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;};
const bi=(eu,es)=>`<span class="eu">${eu}</span><span class="es">${es}</span>`;
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
const lerp=(a,b,t)=>a+(b-a)*t;
function confirmBtn(btn,action){let tm=null;const orig=btn.innerHTML;
  btn.addEventListener('click',()=>{if(btn.dataset.armed==='true'){clearTimeout(tm);btn.dataset.armed='false';btn.innerHTML=orig;action();return;}
    btn.dataset.armed='true';btn.innerHTML='Ziur? · ¿Seguro?';tm=setTimeout(()=>{btn.dataset.armed='false';btn.innerHTML=orig;},3000);});}
$$('[data-credit]').forEach(e=>{e.textContent=CREDITS[e.dataset.credit]||'';});

/* ===================== molecular dynamics ===================== */
class MD{
  constructor(cv){this.cv=cv;this.N=180;this.W=40;this.H=22.4;this.T0=0.08;this.steps=0;this.run=false;
    const N=this.N;for(const k of ['x','y','vx','vy','fx','fy'])this[k]=new Float64Array(N);
    const cols=Math.ceil(Math.sqrt(N*this.W/this.H*1.6));
    for(let i=0;i<N;i++){this.x[i]=1+(i%cols)*1.12+((Math.floor(i/cols)%2)*.56);this.y[i]=this.H-1-Math.floor(i/cols)*.97;this.vx[i]=(Math.random()-.5)*.4;this.vy[i]=(Math.random()-.5)*.4;}
    this.forces();
    const wrap=cv.closest('.mdwrap');this.slider=$('input[type=range]',wrap);this.phase=$('.phase',wrap);this.cnt=$('.mdc',wrap);
    this.slider.addEventListener('input',()=>{this.T0=+this.slider.value;this.label();});this.label();}
  label(){const T=this.T0;const [eu,es]=T<0.3?['Solidoa','Sólido']:T<0.95?['Likidoa','Líquido']:['Gasa','Gas'];this.phase.innerHTML=bi(eu,es);}
  forces(){const {N,x,y,fx,fy}=this;fx.fill(0);fy.fill(0);
    for(let i=0;i<N;i++){fy[i]+=0.05;for(let j=i+1;j<N;j++){const dx=x[i]-x[j],dy=y[i]-y[j];let r2=dx*dx+dy*dy;if(r2>6.25)continue;if(r2<0.6)r2=0.6;
      const ir2=1/r2,ir6=ir2*ir2*ir2,f=24*ir2*ir6*(2*ir6-1);fx[i]+=f*dx;fy[i]+=f*dy;fx[j]-=f*dx;fy[j]-=f*dy;}}}
  step(dt){const {N,x,y,vx,vy,fx,fy,W,H}=this;
    for(let i=0;i<N;i++){vx[i]+=.5*dt*fx[i];vy[i]+=.5*dt*fy[i];x[i]+=dt*vx[i];y[i]+=dt*vy[i];
      if(x[i]<.5){x[i]=.5;vx[i]=Math.abs(vx[i]);}if(x[i]>W-.5){x[i]=W-.5;vx[i]=-Math.abs(vx[i]);}
      if(y[i]<.5){y[i]=.5;vy[i]=Math.abs(vy[i]);}if(y[i]>H-.5){y[i]=H-.5;vy[i]=-Math.abs(vy[i]);}}
    this.forces();let ke=0;for(let i=0;i<N;i++){vx[i]+=.5*dt*fx[i];vy[i]+=.5*dt*fy[i];ke+=vx[i]*vx[i]+vy[i]*vy[i];}
    const T=ke/(2*N),lam=Math.sqrt(Math.max(.8,Math.min(1.25,1+dt/.2*(this.T0/Math.max(T,1e-6)-1))));
    for(let i=0;i<N;i++){vx[i]*=lam;vy[i]*=lam;}this.steps++;}
  start(){if(this.run)return;this.run=true;const tick=()=>{if(!this.run)return;for(let k=0;k<8;k++)this.step(.005);this.draw();requestAnimationFrame(tick)};tick();}
  stop(){this.run=false}
  draw(){const {ctx}=fitCanvas(this.cv,1000,560);const s=25;ctx.clearRect(0,0,1000,560);
    ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(0,0,1000,560);ctx.strokeStyle=COL.ink;ctx.lineWidth=3;ctx.strokeRect(1.5,1.5,997,557);
    for(let i=0;i<this.N;i++){const f=Math.min(1,Math.hypot(this.vx[i],this.vy[i])/2.6);
      ctx.beginPath();ctx.arc(this.x[i]*s,this.y[i]*s,s*.5,0,7);ctx.fillStyle=`hsl(${222-218*f},${62+10*f}%,${46+4*f}%)`;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=COL.ink;ctx.stroke();}
    if(this.cnt)this.cnt.textContent=`${this.N} atomo · urratsak / pasos: ${this.steps.toLocaleString('es-ES')}`;}
}

/* ===================== ARC capsid sketch ===================== */
function drawCapsid(cv){const {ctx,w,h}=fitCanvas(cv);const R=Math.min(w,h)/2*.94,cx=w/2,cy=h/2;ctx.clearRect(0,0,w,h);
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.clip();ctx.fillStyle='#E7ECF1';ctx.fillRect(0,0,w,h);
  const a=R/6.2,hx=a*Math.sqrt(3);
  for(let row=-12;row<=12;row++)for(let col=-12;col<=12;col++){
    const px=col*hx+(row%2?hx/2:0),py=row*a*1.5,dist=Math.hypot(px,py),th=dist/R;if(th>1.5)continue;const d=th/1.5;
    const k=dist?R*Math.sin(th)/dist:1,X=cx+px*k,Y=cy+py*k,sz=a*(.3+.7*Math.cos(th));
    const pent=(Math.abs(row)%4===0&&Math.abs(col)%3===0);
    ctx.beginPath();const sides=pent?5:6;for(let i=0;i<sides;i++){const t=Math.PI/sides*2*i+Math.PI/6;ctx.lineTo(X+sz*.88*Math.cos(t),Y+sz*.88*Math.sin(t));}ctx.closePath();
    ctx.fillStyle=pent?COL.s:shade('#2B57C9',.15+d*.5);ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=COL.ink;ctx.stroke();}
  ctx.restore();
  const g=ctx.createRadialGradient(cx-R*.35,cy-R*.4,R*.1,cx,cy,R);g.addColorStop(0,'rgba(255,255,255,.45)');g.addColorStop(.6,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(22,33,43,.35)');
  ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fillStyle=g;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=COL.ink;ctx.stroke();}

/* ===================== ARC → TDP-43 mechanism animation ===================== */
class Mech{
  constructor(root){this.root=root;this.cv=$('canvas',root);this.stageEl=$('.stage',root);this.stagesEl=$('.stages',root);
    this.drugEl=$('[data-drug]',root);this.playBtn=$('[data-play]',root);this.t=0;this.dur=15;this.playing=true;this.run=false;
    const rnd=((s)=>()=>{s=(s*16807)%2147483647;return s/2147483647;})(42);
    const inA=()=>{const a=rnd()*6.283,r=40+rnd()*100;return {x:230+Math.cos(a)*r,y:260+Math.sin(a)*r};};
    this.mono=Array.from({length:18},(_,i)=>({s:inA(),th:i/18*6.283,ph:rnd()*6}));
    this.tdp=Array.from({length:5},()=>({s:inA(),o:{x:(rnd()-.5)*26,y:(rnd()-.5)*26},end:{x:770+(rnd()-.5)*200,y:260+(rnd()-.5)*200},ph:rnd()*6}));
    this.extra=Array.from({length:8},()=>({p:{x:770+(rnd()-.5)*230,y:260+(rnd()-.5)*230},d:rnd()*.6}));
    this.drugs=Array.from({length:9},()=>({s:{x:60+rnd()*60,y:120+rnd()*280}}));
    this.stageNames=[['Muntaketa','Montaje'],['Irteera','Salida'],['Bidaia','Viaje'],['Sarrera','Entrada'],['Askapena','Liberación']];
    this.stagesEl.innerHTML=this.stageNames.map((s,i)=>`<span>${i+1}. ${s[0]} · ${s[1]}</span>`).join('');
    this.playBtn.onclick=()=>{this.playing=!this.playing;this.playBtn.textContent=this.playing?'❚❚ Gelditu':'▶ Jarraitu';};
    $('[data-restart]',root).onclick=()=>{this.t=0;};
    this.drugEl.onchange=()=>{this.t=0;};}
  start(){if(this.run)return;this.run=true;let last=performance.now();const tick=now=>{if(!this.run)return;const dt=Math.min(.05,(now-last)/1000);last=now;
      if(this.playing&&!RM)this.t=(this.t+dt)%this.dur;else if(RM&&this.playing)this.t=Math.min(this.dur*.9,this.t+dt);this.draw();requestAnimationFrame(tick);};requestAnimationFrame(tick);}
  stop(){this.run=false}
  caption(f,drug){
    if(drug){if(f<.08)return[0,'ARC piezak eta TDP-43 (gorria) A neuronan. Sendagaia (horia) iristen da.','Piezas de ARC y TDP-43 (rojo) en la neurona A. Llega el fármaco (amarillo).'];
      if(f<.4)return[0,'Sendagaia ARC piezei lotzen zaie: ezin dute kapsula muntatu.','El fármaco se une a las piezas de ARC: no pueden montar la cápsula.'];
      return[0,'Kapsularik ez → TDP-43 ez da B neuronara pasatzen.','Sin cápsula → el TDP-43 no pasa a la neurona B.'];}
    if(f<.08)return[0,'ARC piezak eta TDP-43 (gorria) A neuronan.','Piezas de ARC y TDP-43 (rojo) en la neurona A.'];
    if(f<.32)return[0,'ARC piezak kapsula batean muntatzen dira, TDP-43 barruan harrapatuz.','Las piezas de ARC se montan en una cápsula que encierra el TDP-43.'];
    if(f<.45)return[1,'Kapsula neuronatik ateratzen da, besikula batean bilduta.','La cápsula sale de la neurona envuelta en una vesícula.'];
    if(f<.58)return[2,'Besikulak neuronen arteko tartea zeharkatzen du.','La vesícula cruza el espacio entre neuronas.'];
    if(f<.70)return[3,'B neuronak besikula irensten du.','La neurona B absorbe la vesícula.'];
    return[4,'Kapsula irekitzen da: TDP-43 askatu eta B neuronan zabaltzen da.','La cápsula se abre: el TDP-43 se libera y se extiende por la neurona B.'];}
  draw(){const {ctx}=fitCanvas(this.cv,1000,520);ctx.clearRect(0,0,1000,520);
    const f=this.t/this.dur,drug=this.drugEl.checked,T=performance.now()/1000;
    const [si,eu,es]=this.caption(f,drug);this.stageEl.innerHTML=bi(eu,es);
    $$('span',this.stagesEl).forEach((s,i)=>s.classList.toggle('on',!drug&&i===si));
    const sick=drug?0:ease((f-.72)/.18);
    // neurons
    const cell=(x,label,tint)=>{ctx.beginPath();ctx.arc(x,260,165,0,7);ctx.fillStyle=tint>0?`rgb(${lerp(238,248,tint)|0},${lerp(241,214,tint)|0},${lerp(245,210,tint)|0})`:'#EEF1F5';ctx.fill();
      ctx.lineWidth=4;ctx.strokeStyle=COL.ink;ctx.stroke();ctx.fillStyle=COL.ink2;ctx.font='600 18px "JetBrains Mono", monospace';ctx.textAlign='center';ctx.fillText(label,x,70);};
    cell(230,'A NEURONA · NEURONA A',0);cell(770,'B NEURONA · NEURONA B',sick);
    ctx.fillStyle=COL.ink2;ctx.font='15px "JetBrains Mono", monospace';ctx.fillText('sinapsia · sinapsis',500,250);
    // capsid centre path
    const C0={x:260,y:260};let C=C0;
    if(!drug){if(f>=.32&&f<.45)C={x:lerp(260,395,ease((f-.32)/.13)),y:260};else if(f>=.45&&f<.58)C={x:lerp(395,605,ease((f-.45)/.13)),y:260-Math.sin((f-.45)/.13*Math.PI)*30};
      else if(f>=.58&&f<.70)C={x:lerp(605,720,ease((f-.58)/.12)),y:260};else if(f>=.70)C={x:720,y:260};}
    const pA=ease((f-.08)/.24),open=drug?0:ease((f-.70)/.12);
    // vesicle
    if(!drug&&f>=.35&&f<.70){const a=f<.4?ease((f-.35)/.05):f>.64?1-ease((f-.64)/.06):1;ctx.save();ctx.globalAlpha=a;ctx.beginPath();ctx.arc(C.x,C.y,62,0,7);ctx.fillStyle='rgba(255,255,255,.75)';ctx.fill();ctx.lineWidth=3;ctx.setLineDash([7,6]);ctx.strokeStyle=COL.ink;ctx.stroke();ctx.restore();}
    // TDP-43
    const blob=(x,y,r,ph)=>{ctx.beginPath();for(let k=0;k<9;k++){const a=k/9*6.283,rr=r*(1+.18*Math.sin(a*3+ph+T*2));ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}ctx.closePath();ctx.fillStyle=COL.O;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=COL.ink;ctx.stroke();};
    this.tdp.forEach(b=>{let x,y;const j=Math.sin(T*1.7+b.ph)*3;
      if(drug||f<.08){x=b.s.x+j;y=b.s.y+Math.cos(T*1.3+b.ph)*3;}
      else if(f<.32){x=lerp(b.s.x,C0.x+b.o.x,pA);y=lerp(b.s.y,C0.y+b.o.y,pA);}
      else if(f<.70){x=C.x+b.o.x;y=C.y+b.o.y;}
      else{x=lerp(C.x+b.o.x,b.end.x,open)+j;y=lerp(C.y+b.o.y,b.end.y,open);}
      blob(x,y,10,b.ph);});
    if(sick>0)this.extra.forEach(e=>{const g=ease((sick-e.d)/(1-e.d));if(g>0)blob(e.p.x,e.p.y,10*g,e.d*9);});
    // ARC monomers
    const hex=(x,y,r)=>{ctx.beginPath();for(let k=0;k<6;k++){const a=k/6*6.283+Math.PI/6;ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}ctx.closePath();ctx.fillStyle=COL.N;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=COL.ink;ctx.stroke();};
    this.mono.forEach((m,i)=>{let x,y;const ring={x:Math.cos(m.th)*42,y:Math.sin(m.th)*42};const j=Math.sin(T*2+m.ph)*2.5;
      if(drug){const p=this.mono[i^1];const mid={x:(m.s.x+p.s.x)/2,y:(m.s.y+p.s.y)/2};const g=pA;x=lerp(m.s.x,mid.x+(i%2?-9:9),g)+j;y=lerp(m.s.y,mid.y,g)+Math.cos(T*1.6+m.ph)*2.5;}
      else if(f<.08){x=m.s.x+j;y=m.s.y+Math.cos(T*1.6+m.ph)*2.5;}
      else if(f<.32){x=lerp(m.s.x,C0.x+ring.x,pA);y=lerp(m.s.y,C0.y+ring.y,pA);}
      else{const k=1+2.2*open;x=C.x+ring.x*k+j*open;y=C.y+ring.y*k;}
      hex(x,y,9);m.x=x;m.y=y;});
    // drug molecules bind to monomer pairs
    if(drug)this.drugs.forEach((d,i)=>{const m=this.mono[(i*2)%18];const g=ease(f/.3);const x=lerp(d.s.x,m.x+(i%2?-9:9)*0,g),y=lerp(d.s.y,m.y-14,g);
      ctx.beginPath();ctx.moveTo(x,y-8);ctx.lineTo(x+8,y);ctx.lineTo(x,y+8);ctx.lineTo(x-8,y);ctx.closePath();ctx.fillStyle=COL.s;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=COL.ink;ctx.stroke();});
    if(drug&&f>.4){ctx.fillStyle=COL.ok;ctx.font='700 22px "Bricolage Grotesque", sans-serif';ctx.textAlign='center';ctx.fillText('✓ osasuntsu · sana',770,270);}
  }
}

/* ===================== protein: ribbon → atoms ===================== */
// Crambin (PDB 1CRN, 46 aminoácidos, 327 átomos pesados)
const PROT={e:"NCCOCOCNCCOCOCNCCOCSNCCOCSNCCOCCCNCCOCONCCOCCCCNCCOCCCNCCOCNCCOCCCNCNNNCCOCONCCOCCONNCCOCCCCCCCNCCOCCONNCCOCCCNCCOCSNCCOCCCNCNNNCCOCCCCNCCOCCCNCCONCCOCOCNCCOCCCNCCOCCCOONCCOCNCCOCCCCNCCOCSNCCOCNCCOCOCNCCOCCCCCCCONCCOCOCNCCONCCOCSNCCOCCCCNCCOCCCCNCCOCCCCNCCOCCCNCCONCCOCNCCOCOCNCCOCSNCCOCCCNCCONCCOCCOONCCOCCCCCCCONCCOCNCCOCCONO",x:[17,14.1,3.6,17,12.8,4.3,15.7,12.8,5.1,15.3,13.8,5.6,18.2,12.7,5.3,19.3,12.8,4.5,18.1,11.5,6.3,15.1,11.6,5.3,13.9,11.5,6.1,14.2,10.8,7.4,15,9.9,7.4,12.7,10.7,5.3,13.3,9.4,4.9,12.5,11.4,3.9,13.5,11.2,8.4,13.7,10.7,9.8,12.3,10.4,10.3,11.4,11.3,10.2,14.4,11.7,10.7,15.9,12.4,10,12,9.3,10.9,10.6,9,11.4,10.7,8.8,12.9,11.7,8.3,13.5,10.1,7.8,10.7,9.8,8,8.9,9.6,9.1,13.6,9.4,9,15,9.3,7.7,15.6,9.5,7.5,16.8,8.2,10,15.3,7.3,9.8,14.1,8.4,9.8,13,8.9,6.7,14.8,8.7,5.3,15.3,8.8,4.4,14.1,8.7,4.9,12.9,7.3,5.1,16,6.3,5.2,15,8.9,3.1,14.4,8.9,2.1,13.3,7.6,2.1,12.5,7.7,2,11.2,9.2,0.7,13.9,10.7,0.7,14.3,8.8,-0.5,13,11.2,-0.5,15.1,6.5,2.2,13.2,5.1,2.2,12.5,5.1,3.4,11.5,4.7,3.3,10.3,4,2.4,13.5,2.7,2.9,12.9,3.8,1,14.2,5.6,4.5,11.9,5.6,5.8,11.1,6.4,5.5,9.8,6.1,5.9,8.7,6,7,11.9,7.6,4.9,10,8.5,4.6,8.8,7.8,3.6,7.9,7.9,3.8,6.7,9.8,4,9.3,10.8,3.6,8.1,11.2,4.7,7.2,12.1,5.6,8,12.8,6.6,7.4,12.5,6.9,6.2,13.6,7.3,8.2,7.2,2.6,8.4,6.5,1.6,7.6,5.4,2.3,6.8,5.2,2,5.6,5.9,0.5,8.4,7,-0.3,9,4.6,3.2,7.4,3.5,3.9,6.8,4.1,4.9,5.7,3.5,5,4.6,2.7,4.7,7.7,1.8,3.7,8.6,1.6,2.6,8.2,1.4,4.3,9.8,5.3,5.5,6,5.9,6.4,5.1,6.3,5.6,3.8,6.1,6.1,2.7,7.2,7,5.8,7.9,8,4.9,8.9,7.6,4,7.5,9.4,5,9.6,8.5,3.2,8.2,10.3,4.1,9.1,9.8,3.3,6.9,4.4,4,7.3,3.6,2.8,6.1,3.2,1.9,6.2,3.1,0.7,8.1,2.4,3.2,9.6,2.9,3.7,10,3.9,3.3,10.1,2,4.5,5,2.9,2.6,3.8,2.6,1.7,3.3,3.9,1,2.9,3.8,-0.2,2.7,2,2.6,1.4,1.8,1.8,3.2,0.5,3,3.3,5,1.7,2.9,6.3,1.1,3.7,6.6,-0.1,3.2,7.1,-1.1,3,7.4,2.2,2.6,9,1.6,5,6.2,-0.1,5.9,6.5,-1.2,5.7,5.6,-2.4,6.2,5.9,-3.5,7.4,6.5,-0.7,7.7,7.7,0.2,7.9,8.9,-0.6,9.2,8.9,-1.3,9.5,9.5,-2.4,8.7,10.3,-3,10.8,9.5,-2.9,5.1,4.4,-2.2,4.9,3.4,-3.3,4.4,4,-4.6,5,3.8,-5.7,4.2,2.2,-2.9,5,1.2,-2,3.9,0.1,-1.6,6.1,0.6,-2.8,3.3,4.8,-4.5,2.8,5.4,-5.8,3.6,6.5,-6.3,3.3,7,-7.4,1.4,5.8,-5.5,1.2,5.7,-4,2.4,4.9,-3.4,4.6,7,-5.6,5.4,8.2,-6,5,9.5,-5.3,5.5,10.5,-5.7,4.2,9.4,-4.3,3.8,10.6,-3.5,5,11.4,-3,5.9,10.8,-2.5,3,10.2,-2.2,2.1,9.1,-2.6,2.3,11.3,-1.6,5,12.7,-3.2,6.1,13.5,-2.7,6.4,13.2,-1.2,5.5,13.1,-0.4,5.7,15,-2.9,4.7,14.9,-4,4,13.6,-3.8,7.7,13.3,-0.9,8.1,13.1,0.5,7.4,14.1,1.4,7,13.7,2.5,9.6,13.3,0.7,10.4,12.1,0.1,11.9,12.2,0.4,12.4,13.2,0.7,12.5,11.1,0.3,7.2,15.3,1,6.6,16.3,1.9,5.2,15.9,2.4,4.8,16.2,3.5,6.6,17.7,1.2,4.4,15.3,1.4,3.1,14.9,1.8,3.1,13.6,2.6,2.3,13.5,3.6,2.2,14.6,0.5,1.8,16,-0.1,0.9,13.9,0.8,0.8,16.8,0.8,4,12.8,2.3,4.2,11.5,3.2,4.6,11.9,4.6,4.2,11.3,5.5,5,10.5,2.5,4.3,9.8,1,5.4,13,4.7,5.9,13.5,6,4.7,13.9,6.9,4.5,13.4,8,6.9,14.6,5.8,3.8,14.8,6.4,2.7,15.2,7.2,1.7,14.1,7.4,0.9,14.1,8.5,2,16.5,6.6,1.7,16.2,5.2,2.9,17.7,6.7,1.6,13.2,6.5,0.7,12,6.7,1.1,11.1,7.8,0.3,10.6,8.5,0.8,11.2,5.3,-0.2,10,5.4,-1.5,10.3,5.6,0.2,8.8,5.1,-2.5,9.3,5.7,-0.8,7.7,5.2,-2.1,8,5.4,-3.1,7.1,5.5,2.5,11,8,3,10,8.9,3.6,10.5,10.2,3.8,9.7,11.2,4.1,9.1,8.2,5.1,10,7.8,3.5,8.3,7,4,11.8,10.2,4.8,12.3,11.4,6.3,12.2,11.1,7,12.8,12,6.7,11.6,10,8.1,11.7,9.6,8.5,13.1,9.2,7.6,13.9,8.9,8.5,10.7,8.5,8,9,8.9,9.8,13.4,9.2,10.3,14.8,8.8,11.3,14.7,7.7,12,13.6,7.6,10.8,15.5,10.1,12.1,14.8,10.7,9.7,15.7,11.1,12.7,15.7,11.8,11.5,15.8,7,12.6,15.9,6,13.6,16.9,6.6,13.2,18,6.9,12,16.4,4.7,10.9,15.3,4.2,13.1,16.5,3.6,10.2,16,2.9,14.9,16.5,6.5,15.9,17.5,6.9,16.9,17.6,5.8,17.1,16.7,5,16.6,17,8.3,17.4,15.7,8.1,15.6,17,9.4,18.3,15.2,9.2,17.7,18.7,5.8,18.6,18.9,4.7,19.9,18,4.9,20.6,17.7,3.9,18.9,20.4,4.8,18.2,20.9,5.9,17.4,19.9,6.6,20.2,17.7,6.2,21.5,17,6.5,21.1,15.5,6.4,20.1,15,5.9,22.1,14.7,7,22,13.2,7,21.9,12.6,8.4,21.9,11.4,8.4,23.2,12.7,6.3,21.9,13.4,9.4,21.9,12.9,10.8,20.6,13.2,11.5,20.4,14.3,11.9,23.1,13.6,11.6,24.3,13.4,10.7,23.3,12.9,13,19.8,12.1,11.6,18.5,12.3,12.3,18.7,12.5,13.8,19.5,11.7,14.4,17.6,11.1,12,17.2,10.9,10.2,17.9,13.3,14.4,17.9,13.4,15.9,17.4,12.2,16.6,16.7,11.4,16,17.1,14.7,16.1,16.1,14.7,15,16.9,14.2,13.8,17.7,12.1,17.9,17.3,11,18.7,15.9,10.7,18.9,15.4,9.6,19.2,15,11.7,18.7,13.6,11.6,18.8,12.9,11.2,17.5,11.7,11,17.4,12.9,12.7,19.6,13.1,14.1,19,14.1,14.3,18.2,12.3,15,19.3,13.7,11.2,16.4,13.3,10.7,15.1,14.3,9.7,14.6,14.9,9.9,13.6,13.2,11.9,14.1,12,12.8,14.4,12.1,13.9,15.3,10.8,12.6,13.8,11,14.7,15.6,9.7,13.4,14,9.8,14.5,15,8.7,15.3,15.3,14.3,8.6,15.4,15.4,7.7,15.2,15.2,6.5,14.3,16.1,5.7,14,15.7,7.1,16.7,14,6.5,13.7,13.5,5.4,12.9,13.3,5.9,11.5,13.7,6.9,11,12.3,4.8,13.5,12.5,4.3,14.9,12,4.8,15.9,13.4,3.3,15,12.7,5,10.7],ca:[1,8,15,21,27,34,40,48,55,60,71,77,85,96,104,111,117,128,136,143,147,154,161,170,175,183,189,194,201,213,220,224,230,238,246,254,261,265,270,277,283,290,294,302,314,319]};
class ProteinView{
  constructor(root){this.root=root;this.cv=$('canvas',root);this.run=false;this.mode=0;this.t=0;this.ang=0.4;
    const n=PROT.e.length;let cx=0,cy=0,cz=0;this.at=[];
    for(let i=0;i<n;i++){const a={e:PROT.e[i],x:PROT.x[3*i],y:PROT.x[3*i+1],z:PROT.x[3*i+2]};this.at.push(a);cx+=a.x;cy+=a.y;cz+=a.z;}
    cx/=n;cy/=n;cz/=n;this.at.forEach(a=>{a.x-=cx;a.y-=cy;a.z-=cz;});
    this.R=Math.max(...this.at.map(a=>Math.hypot(a.x,a.y,a.z)))+1;
    // covalent bonds from distances (S–S bridges are a bit longer)
    this.b=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const A=this.at[i],B=this.at[j];
      if(Math.hypot(A.x-B.x,A.y-B.y,A.z-B.z)<((A.e==='S'||B.e==='S')?2.15:1.75))this.b.push([i,j]);}
    // smooth Cα trace (Catmull-Rom), coloured blue → red from start to end of the chain
    const ca=PROT.ca.map(i=>this.at[i]),m=ca.length;this.tr=[];
    for(let k=0;k<m-1;k++){const p0=ca[Math.max(0,k-1)],p1=ca[k],p2=ca[k+1],p3=ca[Math.min(m-1,k+2)];
      for(let q=0;q<6;q++){const t=q/6,t2=t*t,t3=t2*t,f=(a,b,c,d)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t2+(3*b-a-3*c+d)*t3);
        this.tr.push({x:f(p0.x,p1.x,p2.x,p3.x),y:f(p0.y,p1.y,p2.y,p3.y),z:f(p0.z,p1.z,p2.z,p3.z),u:(k+t)/(m-1)});}}
    this.tr.push({x:ca[m-1].x,y:ca[m-1].y,z:ca[m-1].z,u:1});
    const cnt={};this.at.forEach(a=>{cnt[a.e]=(cnt[a.e]||0)+1;});
    const lg=$('.protlegend',root);
    if(lg)lg.innerHTML=[['C','Karbonoa','Carbono'],['N','Nitrogenoa','Nitrógeno'],['O','Oxigenoa','Oxígeno'],['S','Sufrea','Azufre']]
      .map(([e,eu,es])=>`<span><i style="background:${this.col(e)}"></i><b>${cnt[e]||0}</b><span>${bi(eu,es)}</span></span>`).join('');
    this.btns=$$('[data-pmode]',root);this.btns.forEach(b=>b.onclick=()=>this.set(+b.dataset.pmode));this.set(0);}
  col(e){return e==='S'?COL.s:COL[e]||COL.C;}
  set(m){this.mode=m;this.btns.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.pmode===m)));this.root.classList.toggle('atoms',m===1);if(RM)this.t=m;}
  key(e){if(e.key==='ArrowRight'&&this.mode===0){this.set(1);return true;}if(e.key==='ArrowLeft'&&this.mode===1){this.set(0);return true;}return false;}
  start(){if(this.run)return;this.run=true;let last=performance.now();
    const tick=now=>{if(!this.run)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(!RM)this.ang+=dt*.3;
      const d=this.mode-this.t;this.t+=Math.sign(d)*Math.min(Math.abs(d),dt*1.4);this.draw();requestAnimationFrame(tick);};requestAnimationFrame(tick);}
  stop(){this.run=false}
  draw(){const {ctx,w,h}=fitCanvas(this.cv);ctx.clearRect(0,0,w,h);
    const s=Math.min(w,h)/(2*this.R)*1.02,cx=w/2,cy=h/2,ca=Math.cos(this.ang),sa=Math.sin(this.ang),ct=Math.cos(.35),st=Math.sin(.35),R=this.R;
    const pr=a=>{const x1=a.x*ca+a.z*sa,z1=-a.x*sa+a.z*ca;return {x:cx+x1*s,y:cy-(a.y*ct-z1*st)*s,z:a.y*st+z1*ct};};
    const t=ease(this.t);
    if(t<.999){ // ribbon, the way proteins appear in textbooks
      // one polyline per residue (6 samples), painted back to front
      ctx.globalAlpha=1-t;const P=this.tr.map(pr),ch=[];
      for(let i=0;i<P.length-1;i+=6){const j=Math.min(P.length-1,i+6);let z=0;for(let k=i;k<=j;k++)z+=P[k].z;ch.push({i,j,z:z/(j-i+1)});}
      ch.sort((a,b)=>a.z-b.z);ctx.lineJoin='round';
      for(const c of ch){const u=this.tr[c.i].u;
        ctx.beginPath();ctx.moveTo(P[c.i].x,P[c.i].y);for(let k=c.i+1;k<=c.j;k++)ctx.lineTo(P[k].x,P[k].y);
        ctx.lineCap='butt';ctx.lineWidth=s*1.7;ctx.strokeStyle=COL.ink;ctx.stroke();
        // colour starts one sample earlier so it hides the outline where two residues meet
        const i0=Math.max(0,c.i-1);ctx.beginPath();ctx.moveTo(P[i0].x,P[i0].y);for(let k=i0+1;k<=c.j;k++)ctx.lineTo(P[k].x,P[k].y);
        ctx.lineCap='round';ctx.lineWidth=s*1.2;ctx.strokeStyle=`hsl(${222-212*u},62%,${50+c.z/R*14}%)`;ctx.stroke();}
    }
    if(t>.001){ // every atom: C, N, O, S
      ctx.globalAlpha=t;const P=this.at.map(pr),items=[];
      this.b.forEach(([i,j])=>items.push({z:(P[i].z+P[j].z)/2-.05,i,j}));P.forEach((p,i)=>items.push({z:p.z,i,j:-1}));
      items.sort((a,b)=>a.z-b.z);const gr=.6+.4*t;
      for(const it of items){const a=P[it.i];
        if(it.j<0){const e=this.at[it.i].e;ball(ctx,a.x,a.y,(e==='S'?.62:.46)*s*gr*(1+a.z/R*.15),this.col(e),COL.ink,1);continue;}
        const b=P[it.j],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;ctx.lineCap='round';
        ctx.lineWidth=s*.26;ctx.strokeStyle=COL.ink;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
        ctx.lineWidth=s*.14;ctx.strokeStyle=shade(this.col(this.at[it.i].e),.15);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(mx,my);ctx.stroke();
        ctx.strokeStyle=shade(this.col(this.at[it.j].e),.15);ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(b.x,b.y);ctx.stroke();}
    }
    ctx.globalAlpha=1;}
}

/* ===================== degree-change stats (unit chart) ===================== */
function drawStats(host){const ch=Math.round(STATS.sciChange),lv=Math.round(STATS.sciDrop)-ch;
  const cells=Array.from({length:100},(_,i)=>`<i style="${i<ch?`background:${COL.N};border-color:${COL.ink}`:i<ch+lv?`background:${COL.s};border-color:${COL.ink}`:''}"></i>`).join('');
  const pc=v=>String(v).replace('.',',')+' %';
  host.innerHTML=`<div class="wstat"><div class="waffle" role="img" aria-label="100 ikasletik ${ch+lv}">${cells}</div>
    <div style="display:grid;gap:10px"><div class="bignum">${pc(STATS.sciDrop)}</div>
    <p class="txt">${bi('Zientzietako ikasle berrien %23k lehen urtean uzten du hasitako gradua.','El 23 % de quienes empiezan un grado de Ciencias lo deja en el primer año.')}</p>
    <div class="legend"><span><i style="background:${COL.N}"></i>${pc(STATS.sciChange)} beste gradu batera · cambia de grado</span><span><i style="background:${COL.s}"></i>${pc(Math.round((STATS.sciDrop-STATS.sciChange)*10)/10)} unibertsitatetik irteten da · sale de la universidad</span></div></div></div>
    <p class="kicker">${bi(`Guztira, hasitako graduen 3tik 1 ez da inoiz amaitzen (${pc(STATS.neverFinish)}).`,`En total, 1 de cada 3 grados empezados no se termina (${pc(STATS.neverFinish)}).`)}</p>
    <p class="src">Iturria · Fuente: Ministerio de Universidades, Datos y Cifras del SUE 2022-2023 (Ciencias, universidades públicas, cohorte 2018-19; «1 de cada 3»: todas las universidades, cohorte 2016-17).</p>`;}

/* ===================== day strip ===================== */
function drawDay(host,legend){const W=1000,L=10,R=10,t0=8.5,t1=18,H=170;const X=t=>L+(t-t0)/(t1-t0)*(W-L-R);
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Egun arrunt baten ordutegia">`;
  for(let h=9;h<=18;h++)s+=`<line x1="${X(h)}" x2="${X(h)}" y1="22" y2="92" stroke="rgba(22,33,43,.12)"/><text x="${X(h)}" y="16" text-anchor="middle" font-size="13">${h}:00</text>`;
  DAY.forEach(([a,b,c,eu,es])=>{const x=X(a)+1,w=X(b)-X(a)-2,cx=(X(a)+X(b))/2;
    s+=`<g><title>${Math.floor(a)}:${a%1?'30':'00'}–${Math.floor(b)}:${b%1?'30':'00'} · ${es}</title><rect x="${x}" y="26" width="${w}" height="62" rx="4" fill="${DAYCAT[c][0]}" stroke="${COL.ink}" stroke-width="1.5"/></g>`;
    s+=`<text x="${cx}" y="114" text-anchor="middle" font-size="15" class="bl">${eu}</text><text x="${cx}" y="134" text-anchor="middle" font-size="12" font-style="italic">${es}</text>`;});
  host.innerHTML=s+'</svg>';
  legend.innerHTML=[...new Set(DAY.map(d=>d[2]))].map(c=>`<span><i style="background:${DAYCAT[c][0]}"></i>${DAYCAT[c][1]}</span>`).join('');}

/* ===================== simulation build-up ===================== */
class SimBuild{
  constructor(root){this.root=root;const view=$('.simview',root),list=$('.simsteps',root);this.idx=0;this.loaded=false;
    this.media=SIM.map(s=>{if(s.video){const v=el('video');v.muted=true;v.loop=true;v.playsInline=true;v.preload='none';
        v.poster=`img/sim/${s.video}-poster.jpg`;v.src=`img/sim/${s.video}.mp4`;v.setAttribute('aria-label',s.eu);view.appendChild(v);return v;}
      const im=el('img');im.src=`img/sim/${s.img}.jpg`;im.alt=s.eu;view.appendChild(im);return im;});
    this.video=this.media.find(m=>m.tagName==='VIDEO');
    this.btns=SIM.map((s,i)=>{const li=el('li'),b=el('button');b.innerHTML=`<span class="n">${i+1}</span><span>${bi(s.eu,s.es)}</span>`;b.onclick=()=>this.show(i);li.appendChild(b);list.appendChild(li);return b;});
    this.show(0);}
  show(i){this.idx=i;this.media.forEach((m,k)=>m.classList.toggle('on',k===i));this.btns.forEach((b,k)=>{b.classList.toggle('on',k===i);b.classList.toggle('done',k<i);});
    if(this.video){if(this.media[i]===this.video){this.video.currentTime=0;this.video.play().catch(()=>{});}else this.video.pause();}}
  start(){if(!this.loaded&&this.video){this.video.preload='auto';this.video.load();this.loaded=true;}if(this.media[this.idx]===this.video)this.video.play().catch(()=>{});}
  stop(){if(this.video)this.video.pause();}
  key(e){const k=e.key,last=SIM.length-1;
    if((k==='ArrowRight'||k==='PageDown'||k==='ArrowDown'||k===' ')&&this.idx<last){this.show(this.idx+1);return true;}
    if((k==='ArrowLeft'||k==='PageUp'||k==='ArrowUp'||k==='Backspace')&&this.idx>0){this.show(this.idx-1);return true;}
    return false;}
}

/* ===================== timeline ===================== */
function setupTimeline(box){const T=box.dataset.tl==='eso'?TL_ESO:TL;const svg=$('svg',box),det=$('.tldetail',box.parentElement),NS='http://www.w3.org/2000/svg';
  const path=document.createElementNS(NS,'path');
  path.setAttribute('d','M40,190 C150,200 190,90 300,110 S430,220 520,170 S600,40 700,80 S800,190 870,140 S940,60 960,70');
  for(const [k,v] of Object.entries({fill:'none',stroke:COL.ink,'stroke-width':3,'stroke-dasharray':'2 9','stroke-linecap':'round'}))path.setAttribute(k,v);
  svg.appendChild(path);const L=path.getTotalLength(),fr=[0.02,0.25,0.5,0.74,0.98],nodes=[];
  // travelled part of the trajectory (solid, deck accent) and a particle that moves along it
  const trail=document.createElementNS(NS,'path');trail.setAttribute('d',path.getAttribute('d'));
  for(const [k,v] of Object.entries({fill:'none',stroke:'var(--acc)','stroke-width':5,'stroke-linecap':'round','stroke-dasharray':`${L} ${L}`,'stroke-dashoffset':L}))trail.setAttribute(k,v);
  svg.appendChild(trail);
  const particle=document.createElementNS(NS,'circle');
  for(const [k,v] of Object.entries({r:11,fill:'var(--acc)',stroke:'#fff','stroke-width':3}))particle.setAttribute(k,v);
  let idx=0,pos=fr[0],anim=null;
  const place=f=>{const p=path.getPointAtLength(L*f);particle.setAttribute('cx',p.x);particle.setAttribute('cy',p.y);trail.setAttribute('stroke-dashoffset',L*(1-f));};
  const moveTo=f=>{cancelAnimationFrame(anim);const f0=pos,t0=performance.now(),dur=RM?0:Math.min(1100,250+Math.abs(f-f0)*2600);
    const step=now=>{const k=dur?Math.min(1,(now-t0)/dur):1;pos=f0+(f-f0)*ease(k);place(pos);if(k<1)anim=requestAnimationFrame(step);};anim=requestAnimationFrame(step);};
  const sel=i=>{idx=i;nodes.forEach((n,k)=>{n.classList.toggle('on',k===i);n.classList.toggle('done',k<i);});moveTo(fr[i]);const d=T[i],img=`img/bidea-${i+1}.jpg`;
    det.innerHTML=`<div><h3>${bi(d.t[0],d.t[1])}</h3></div><div style="display:grid;gap:12px"><p class="txt">${bi(d.a[0],d.a[1])}</p><p class="txt"><b><span class="eu">${d.b[0]}</span></b><span class="es">${d.b[1]}</span></p></div>
      <figure class="photo" style="--ar:4/3"><div class="frame" data-file="${img}"><img src="${img}" alt="${d.t[0]}"></div></figure>`;
    const im=$('img',det);im.onerror=()=>im.closest('.photo').classList.add('missing');};
  T.forEach((d,i)=>{const p=path.getPointAtLength(L*fr[i]);const g=document.createElementNS(NS,'g');g.setAttribute('class','node');g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',d.t[0]);
    const lx=Math.min(930,Math.max(70,p.x));
    g.innerHTML=`<line x1="${p.x}" y1="${p.y+17}" x2="${lx}" y2="236" stroke="${COL.ink2}" stroke-width="1.5" stroke-dasharray="3 4"></line><circle cx="${p.x}" cy="${p.y}" r="15"></circle><text x="${lx}" y="262" text-anchor="middle">${d.k}</text><text class="s" x="${lx}" y="284" text-anchor="middle">${d.sub}</text>`;
    g.addEventListener('click',()=>sel(i));g.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();sel(i);}});
    svg.appendChild(g);nodes.push(g);});
  svg.appendChild(particle);place(pos);sel(0);
  // → / ← walk the nodes one by one; only past the last node does the slide advance
  return {key(e){const k=e.key,last=T.length-1;
    if((k==='ArrowRight'||k==='PageDown'||k==='ArrowDown'||k===' ')&&idx<last){sel(idx+1);return true;}
    if((k==='ArrowLeft'||k==='PageUp'||k==='ArrowUp'||k==='Backspace')&&idx>0){sel(idx-1);return true;}
    return false;}};}

/* ===================== roulette ===================== */
function setupRoulette(box){let pool=[];const qq=$('.qq',box),left=$('[data-left]',box);
  const show=q=>{qq.innerHTML=bi(q[0],q[1]);};
  $('[data-spin]',box).onclick=()=>{if(!pool.length)pool=QBANK.map((_,i)=>i).sort(()=>Math.random()-.5);
    const pick=pool.pop();let n=0;qq.classList.add('spin');
    const iv=setInterval(()=>{show(QBANK[Math.floor(Math.random()*QBANK.length)]);if(++n>=(RM?1:12)){clearInterval(iv);qq.classList.remove('spin');show(QBANK[pick]);left.textContent=`${pool.length} geratzen dira · quedan`;}},80);};}

/* ===================== live features ===================== */
const LIVE={ok:false,admin:false};
const canWrite=()=>LIVE.ok&&Live.isAdmin();
let toastTm=null;
function toast(msg,kind){const t=$('#toast');t.textContent=msg;t.className=kind||'';t.hidden=false;clearTimeout(toastTm);toastTm=setTimeout(()=>{t.hidden=true;},5500);}
const DENIED='Sin permiso: entra como ponente (botón «Entrar como ponente», abajo a la derecha).';
// resolves true on success, false on failure (and tells the presenter why)
const safe=p=>Promise.resolve(p).then(()=>true).catch(e=>{console.warn('live',e);const c=String(e&&(e.code||e.message)||'');
  toast(/permission/i.test(c)?DENIED:'Error de conexión: '+c,'bad');setConn();return false;});
function needAdmin(){if(canWrite())return true;toast(LIVE.ok?DENIED:'No hay conexión con la base de datos.','bad');return false;}
let warnedQuiz=0;
function siteURL(path){const base=window.SITE_URL||location.href;try{return new URL(path,base).href;}catch(_){return path;}}
function renderQR(box){const url=siteURL(box.dataset.qr);box.innerHTML='';const code=el('div','code');const u=el('div','url');u.innerHTML=url.replace(/^https?:\/\//,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/\//g,'/<wbr>');box.append(code,u);
  try{new QRCode(code,{text:url,width:512,height:512,colorDark:'#16212B',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M});}catch(_){code.textContent='(QR)';}}

function setupBoard(box){const room=box.dataset.board,ol=$('ol',box),pl=$('[data-players]',box);
  Live.on(`rooms/${room}/dock`,v=>{const all=Object.values(v||{}).filter(x=>x&&typeof x.best==='number');
    pl.textContent=`${all.length} jokalari · jugadores`;
    const top=all.sort((a,b)=>a.best-b.best).slice(0,8);
    if(!top.length){ol.replaceChildren(el('li','empty','Inor ez oraindik · Nadie todavía'));return;}
    ol.replaceChildren(...top.map((x,i)=>{const li=el('li');li.append(el('span','i',i+1+'.'),el('span','n',String(x.name||'?').slice(0,20)),el('span','l',x.lig?'mol. '+String(x.lig).slice(0,1):''),el('span','e',fmt(x.best)));return li;}));});
  confirmBtn($('[data-clear]',box),async()=>{if(needAdmin()&&await safe(Live.remove(`rooms/${room}/dock`)))toast('Clasificación borrada ✓','ok');});}

function setupLiveQuiz(box){const room=box.dataset.livequiz;let q=0,reveal=false,answers={},scores={},unsub=null;
  const teams=$('.teams',box),votes=$('[data-votes]',box);
  const rows={};
  TEAMS.forEach(t=>{const d=el('div','team');
    d.innerHTML=`<span class="el" style="background:${t[2]};color:${t[3]}">${t[0]}</span><span class="nm">${t[1]}<small class="ans">—</small></span><button aria-label="Kendu puntua">−</button><span class="pts">0</span><button aria-label="Gehitu puntua">+</button>`;
    const [m,p]=$$('button',d);m.onclick=()=>setScore(t[0],Math.max(0,(scores[t[0]]||0)-1));p.onclick=()=>setScore(t[0],(scores[t[0]]||0)+1);
    rows[t[0]]=d;teams.appendChild(d);});
  function setScore(k,v){scores={...scores,[k]:v};paintScores();if(canWrite())safe(Live.set(`rooms/${room}/quiz/scores/${k}`,v));}
  function paintScores(){TEAMS.forEach(t=>{$('.pts',rows[t[0]]).textContent=scores[t[0]]||0;});}
  function teamMajority(){const per={};Object.values(answers).forEach(a=>{if(!a||!rows[a.team])return;(per[a.team]=per[a.team]||[0,0,0])[a.opt]++;});
    const res={};for(const k in per){const c=per[k];const m=c.indexOf(Math.max(...c));res[k]={opt:m,n:c.reduce((x,y)=>x+y,0)};}return res;}
  // summary box under the teams: who has answered, then (after "Erantzuna") who got it right
  const sum=el('div','qsum');sum.setAttribute('aria-live','polite');teams.after(sum);
  function paintAnswers(){const all=Object.values(answers).filter(Boolean);const cnt=[0,0,0];all.forEach(a=>{if(a.opt>=0&&a.opt<3)cnt[a.opt]++;});
    // option counts stay hidden until the answer is revealed, so teams cannot copy from the projector
    $$('.opt',box).forEach((o,k)=>{$('.cnt',o).textContent=reveal&&cnt[k]?cnt[k]:'';$('.bar',o).style.width=reveal&&all.length?`${cnt[k]/all.length*100}%`:'0';});
    const maj=teamMajority(),ok=QUIZ[q].ok,right=[],wrong=[],none=[];
    TEAMS.forEach(t=>{const m=maj[t[0]],row=rows[t[0]],a=$('.ans',row);row.classList.remove('answered','right','wrong');
      if(!m){a.textContent=reveal?'ez du erantzun · sin respuesta':'itxaroten · esperando…';none.push(t[1]);return;}
      if(!reveal){row.classList.add('answered');a.textContent=`✓ erantzunda · respondido${m.n>1?` (${m.n})`:''}`;return;}
      const good=m.opt===ok;row.classList.add(good?'right':'wrong');(good?right:wrong).push(t[1]);
      a.textContent=`${'ABC'[m.opt]} · ${good?'zuzen · bien (+1)':'gaizki · mal'}`;});
    const n=TEAMS.length-none.length;
    if(!reveal){sum.className='qsum'+(n===TEAMS.length?' ready':'');
      sum.textContent=n===TEAMS.length?`${n}/${TEAMS.length} talde · equipos ✓ Prest! · ¡Listos! Pulsa «Erantzuna».`:`${n}/${TEAMS.length} talde · equipos han respondido`;}
    else{sum.className='qsum done';sum.replaceChildren(
      el('div','r',`✓ Zuzen · Bien: ${right.join(', ')||'inor ez · nadie'}`),
      ...(wrong.length?[el('div','w',`✗ Gaizki · Mal: ${wrong.join(', ')}`)]:[]),
      ...(none.length?[el('div','x',`— Erantzunik gabe · Sin respuesta: ${none.join(', ')}`)]:[]));}
    votes.textContent=`${all.length} erantzun · respuestas`;}
  function render(){const Q=QUIZ[q];box.classList.toggle('revealed',reveal);
    $('.qn',box).textContent=`GALDERA · PREGUNTA ${q+1} / ${QUIZ.length}`;$('.q',box).innerHTML=bi(Q.eu,Q.es);
    const o=$('.opts',box);o.innerHTML='';Q.o.forEach((x,k)=>{const b=el('button','opt');if(k===Q.ok)b.dataset.ok='';
      b.innerHTML=`<span class="bar"></span><b>${'ABC'[k]}</b><span>${bi(x[0],x[1])}</span><span class="cnt"></span>`;b.onclick=()=>$$('.opt',o).forEach(z=>z.classList.toggle('picked',z===b));o.appendChild(b);});
    if(unsub)unsub();answers={};paintAnswers();unsub=Live.on(`rooms/${room}/quiz/answers/${q}`,v=>{answers=v||{};paintAnswers();});}
  // ---- answer timer: the presenter starts it; phones show the same countdown (server time) and lock at 0
  const QTIME=30;let open=false,ends=0;
  const timer=el('div','qtimer');
  timer.innerHTML=`<button class="btn primary" data-qstart>▶ Hasi · Empezar ${QTIME}″</button><div class="tbar"><i></i></div><span class="tnum">${QTIME}</span>`;
  $('.q',box).after(timer);
  const tnum=$('.tnum',timer),tbar=$('.tbar i',timer),tbtn=$('[data-qstart]',timer);
  function paintTimer(){const rem=ends?Math.max(0,ends-Live.now()):QTIME*1000,s=Math.ceil(rem/1000);
    const running=open&&rem>0,up=!!ends&&rem===0;
    timer.className='qtimer'+(running?' run':'')+(running&&s<=10?' warn':'')+(up?' up':'');
    tnum.textContent=up?'0 · Denbora! · ¡Tiempo!':s+'″';tbar.style.width=`${rem/(QTIME*1000)*100}%`;
    tbtn.textContent=ends?`↺ Berriz · Otra vez ${QTIME}″`:`▶ Hasi · Empezar ${QTIME}″`;}
  setInterval(()=>{if(box.closest('.slide.active'))paintTimer();},200);
  tbtn.onclick=()=>{if(!needAdmin()&&Live.mode!=='local')return;open=true;ends=Live.now()+QTIME*1000;reveal=false;box.classList.remove('revealed');paintAnswers();paintTimer();push();};
  // sends the current question to the students' phones (only the presenter account may)
  function push(){if(canWrite()){safe(Live.set(`rooms/${room}/quiz/state`,{q,open,reveal,ends}));return;}
    if(LIVE.ok&&Live.mode!=='local'&&Date.now()-warnedQuiz>20000){warnedQuiz=Date.now();toast('Los móviles no verán las preguntas hasta que entres como ponente (abajo a la derecha).','bad');}}
  $('[data-qprev]',box).onclick=()=>{q=Math.max(0,q-1);reveal=false;open=false;ends=0;render();paintTimer();push();};
  $('[data-qnext]',box).onclick=()=>{q=Math.min(QUIZ.length-1,q+1);reveal=false;open=false;ends=0;render();paintTimer();push();};
  const awardedLocal=new Set();
  $('.reveal',box).onclick=async()=>{if(reveal)return;reveal=true;open=false;box.classList.add('revealed');push();paintAnswers();paintTimer();
    const maj=teamMajority(),ok=QUIZ[q].ok,key=`rooms/${room}/quiz/awarded/${q}`;
    // award +1 once per question (also safe if the button is pressed again after a reload)
    let done=awardedLocal.has(q);
    if(!done&&LIVE.ok){await new Promise(r=>{let u=null;u=Live.on(key,v=>{done=!!v;setTimeout(()=>u&&u(),0);r();});});}
    if(done)return;awardedLocal.add(q);
    for(const k in maj)if(maj[k].opt===ok)setScore(k,(scores[k]||0)+1);
    if(canWrite())safe(Live.set(key,true));};
  confirmBtn($('[data-clear]',box),async()=>{if(!needAdmin())return;if(!await safe(Live.remove(`rooms/${room}/quiz`)))return;
    scores={};awardedLocal.clear();paintScores();q=0;reveal=false;open=false;ends=0;render();paintTimer();push();toast('Concurso reiniciado ✓','ok');});
  Live.on(`rooms/${room}/quiz/scores`,v=>{scores=v||{};paintScores();});
  render();paintTimer();
  return {start:push};}

function setupQCount(e){Live.on(`rooms/${e.dataset.qcount}/questions`,v=>{e.textContent=Object.keys(v||{}).length;});}
function setupQWall(box){const room=box.dataset.qwall,wall=$('.qwall',box),n=$('[data-qn]',box),cards=new Map();
  Live.on(`rooms/${room}/questions`,v=>{const items=Object.entries(v||{}).filter(([,x])=>x&&typeof x.text==='string').sort((a,b)=>(a[1].t||0)-(b[1].t||0));
    n.textContent=items.length;const ids=new Set(items.map(i=>i[0]));
    for(const [id,c] of cards)if(!ids.has(id)){c.remove();cards.delete(id);}
    items.forEach(([id,x],i)=>{if(cards.has(id))return;const c=el('button','qcard');c.append(el('span','k','#'+(i+1)),el('div','tx',x.text.slice(0,280)));
      c.onclick=()=>{if(!c.classList.contains('open'))c.classList.add('open');else c.classList.toggle('done');};wall.appendChild(c);cards.set(id,c);});
    if(!items.length&&!$('.empty',wall))wall.replaceChildren(el('p','src empty','Oraindik ez dago galderarik · Todavía no hay preguntas'));
    else if(items.length){const e=$('.empty',wall);if(e)e.remove();}});
  $('[data-showall]',box).onclick=()=>cards.forEach(c=>c.classList.add('open'));
  confirmBtn($('[data-clear]',box),async()=>{if(needAdmin()&&await safe(Live.remove(`rooms/${room}/questions`)))toast('Preguntas borradas ✓','ok');});}

function setConn(){const c=$('#conn'),t=$('span',c),h=$('#homeconn'),hb=$('#homelogin');let txt,cls;
  if(!LIVE.ok){txt='sin conexión';cls='warn';}
  else if(Live.mode==='local'){txt='ensayo local';cls='warn';}
  else if(Live.isAdmin()){txt='ponente ✓';cls='ok';}
  else{txt='Entrar como ponente';cls='warn';}
  t.textContent=txt;c.className=cls;
  // persistent role badge (top-right)
  const r=$('#role'),rt=$('span',r);
  if(!LIVE.ok){rt.textContent='Sin conexión';r.className='bad';}
  else if(Live.mode==='local'){rt.textContent='Ensayo local';r.className='warn';}
  else if(Live.isAdmin()){rt.textContent='Ponente';r.className='ok';}
  else{rt.textContent='Anónimo · entrar';r.className='warn';}
  if(h){h.className='homeconn '+cls;
    h.textContent=!LIVE.ok?'Sin conexión con la base de datos.':Live.mode==='local'?'Modo ensayo (sin Firebase): solo entre pestañas de este navegador.'
      :Live.isAdmin()?`Directo listo · ponente: ${Live.user.email||''}`:'Directo conectado, pero no has entrado como ponente: los alumnos no verán las preguntas del concurso y no podrás borrar.';
    hb.hidden=Live.mode==='local'||!LIVE.ok;hb.textContent=Live.isAdmin()?'Cuenta de ponente':'Entrar como ponente';}}
function openLogin(){const o=$('#login');o.hidden=false;$('#lgerr').textContent='';
  $('#loginmsg').textContent=Live.mode==='local'
    ?'Modo ensayo: no hay Firebase configurado. Todo funciona, pero solo entre pestañas de este navegador. Rellena js/firebase-config.js para el directo real (ver README).'
    :(Live.isAdmin()?`Has entrado como ponente (${Live.user.email||''}). Esta sesión se recuerda en este navegador.`:'Entra con la cuenta de ponente que creaste en Firebase (Authentication → Users). Solo hace falta una vez por navegador: se recuerda.');
  $('#loginform').hidden=Live.mode==='local'||Live.isAdmin();$('#logout').hidden=!(Live.mode!=='local'&&Live.isAdmin());
  if(!$('#loginform').hidden)setTimeout(()=>$('#lg-email').focus(),50);}
function loginErr(err){const c=String(err&&err.code||'');
  if(/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c))return 'Email o contraseña incorrectos. Comprueba el usuario en Firebase → Authentication → Users.';
  if(/operation-not-allowed/.test(c))return 'El acceso con email y contraseña no está activado: Firebase → Authentication → Sign-in method → Email/Password → Enable.';
  if(/too-many-requests/.test(c))return 'Demasiados intentos. Espera un minuto y vuelve a probar.';
  if(/invalid-email/.test(c))return 'Ese email no es válido.';
  if(/network/.test(c))return 'Sin conexión a internet.';
  return 'No se pudo entrar: '+(c||err.message);}
function restartCurrent(){const s=cur();if(s)comps.forEach(c=>{if(s.contains(c.el))c.start();});}

/* ---------- private talks (gate) ----------
   With Firebase configured, the home page is public, but opening a talk (#eso-…, #bach-…) needs an
   account that the database rules accept as presenter (the emails in the ".write" rule).
   Student pages (jokoa, lehiaketa, galderak) stay public. */
const GATED=Live.mode==='firebase';
let verified=!GATED,pending=null,gateTimer=null;
function lock(){document.body.classList.add('locked');$('#gate').hidden=false;$('#gateerr').textContent='';
  if(LIVE.ok)showGateForm();else{$('#gatemsg').textContent='Conectando…';$('#gateform').hidden=true;}
  // if Firebase cannot be reached (e.g. blocked school network), offer to continue without live features
  clearTimeout(gateTimer);gateTimer=setTimeout(()=>{if(!$('#gate').hidden&&!LIVE.ok){$('#gatemsg').textContent='No se puede conectar con Firebase (¿red del centro?). Puedes seguir sin las partes en directo.';$('#gateoffline').hidden=false;}},12000);}
function closeGate(){document.body.classList.remove('locked');$('#gate').hidden=true;pending=null;showHome(true);}
function unlock(){verified=true;document.body.classList.remove('locked');$('#gate').hidden=true;setConn();
  const p=pending;pending=null;if(p)go(p[0],p[1],p[2]);else restartCurrent();}
async function verifyAdmin(){try{await Live.set('rooms/eso/_ping',Date.now());await Live.remove('rooms/eso/_ping');return true;}catch(_){return false;}}
function showGateForm(msg){$('#gatemsg').textContent=msg||'Esta presentación es privada. Entra con tu cuenta de ponente.';$('#gateform').hidden=false;setTimeout(()=>$('#gate-email').focus(),50);}
$('#gateform').addEventListener('submit',async e=>{e.preventDefault();const email=$('#gate-email').value.trim(),btn=$('button',$('#gateform'));$('#gateerr').textContent='';btn.disabled=true;
  try{await Live.login(email,$('#gate-pw').value);}catch(err){$('#gateerr').textContent=loginErr(err);btn.disabled=false;return;}
  if(!await verifyAdmin()){$('#gateerr').textContent=`Esta cuenta (${email}) no tiene permiso de ponente. Para darle acceso, añade su email a la regla ".write" en Firebase → Realtime Database → Rules y pulsa Publish.`;btn.disabled=false;return;}
  btn.disabled=false;$('#gate-pw').value='';unlock();toast('Has entrado como ponente ✓','ok');});
$('#gateoffline').onclick=unlock;
$('#gateback').onclick=closeGate;
$('[data-lclose]').onclick=()=>{$('#login').hidden=true;};
$('#homelogin').onclick=openLogin;
$('#role').onclick=openLogin;
$('#loginform').addEventListener('submit',async e=>{e.preventDefault();const email=$('#lg-email').value.trim(),btn=$('button',$('#loginform'));$('#lgerr').textContent='';btn.disabled=true;
  try{await Live.login(email,$('#lg-pw').value);}catch(err){$('#lgerr').textContent=loginErr(err);btn.disabled=false;return;}
  // self-check: can this account write? (fails if the email in the database rules does not match)
  try{await Live.set('rooms/eso/_ping',Date.now());await Live.remove('rooms/eso/_ping');}
  catch(err){$('#lgerr').textContent=`Has entrado, pero las reglas de la base de datos no reconocen «${email}». En Firebase → Realtime Database → Rules, la línea ".write" de $room debe llevar exactamente este email (en minúsculas). Cámbialo y pulsa Publish.`;btn.disabled=false;setConn();return;}
  btn.disabled=false;$('#lg-pw').value='';$('#login').hidden=true;setConn();toast('Has entrado como ponente ✓','ok');restartCurrent();});
$('#logout').onclick=async()=>{try{await Live.logout();}catch(_){} $('#login').hidden=true;if(GATED){location.replace(location.pathname+location.search);return;}setTimeout(setConn,800);};

/* ===================== wiring ===================== */
const comps=[];
$$('canvas[data-mol]').forEach(cv=>{const m=new MolView(cv,cv.dataset.mol);comps.push({el:cv,start:()=>m.start(),stop:()=>m.stop()});});
const homeMol=new MolView($('#mol-home'),'caffeine');
$$('canvas[data-dock]').forEach(cv=>{const d=new Dock(cv,cv.dataset.dock);comps.push({el:cv,start:()=>d.start(),stop:()=>d.stop(),key:e=>d.key(e)});});
$$('canvas[data-md]').forEach(cv=>{const m=new MD(cv);comps.push({el:cv,start:()=>m.start(),stop:()=>m.stop()});});
$$('canvas[data-capsid]').forEach(cv=>comps.push({el:cv,start:()=>drawCapsid(cv),stop:()=>{}}));
$$('[data-mech]').forEach(r=>{const m=new Mech(r);comps.push({el:r,start:()=>m.start(),stop:()=>m.stop()});});
$$('[data-protein]').forEach(r=>{const p=new ProteinView(r);comps.push({el:r,start:()=>p.start(),stop:()=>p.stop(),key:e=>p.key(e)});});
$$('[data-simbuild]').forEach(r=>{const b=new SimBuild(r);comps.push({el:r,start:()=>b.start(),stop:()=>b.stop(),key:e=>b.key(e)});});
$$('[data-stats]').forEach(drawStats);
$$('[data-day]').forEach(h=>drawDay(h,$('[data-daylegend]',h.parentElement)));
$$('[data-timeline]').forEach(b=>{const t=setupTimeline(b);comps.push({el:b,start:()=>{},stop:()=>{},key:e=>t.key(e)});});
$$('[data-roulette]').forEach(setupRoulette);
$$('[data-qr]').forEach(renderQR);
$$('.poll').forEach(p=>{const opts=$$('.opt',p);opts.forEach(o=>o.onclick=()=>opts.forEach(z=>z.classList.toggle('picked',z===o)));$('.reveal',p).onclick=()=>p.classList.add('revealed');});
$$('.flip').forEach(f=>f.onclick=()=>f.classList.toggle('on'));

Live.init().then(async()=>{LIVE.ok=true;
  $$('[data-board]').forEach(setupBoard);
  $$('[data-livequiz]').forEach(b=>{const q=setupLiveQuiz(b);comps.push({el:b,start:q.start,stop:()=>{}});});
  $$('[data-qcount]').forEach(setupQCount);
  $$('[data-qwall]').forEach(setupQWall);
  Live.onAuth=()=>{setConn();if(Live.isAdmin())restartCurrent();};setConn();
  if(GATED){verified=Live.isAdmin()&&await verifyAdmin();
    if(!$('#gate').hidden){if(verified)unlock();else showGateForm(Live.isAdmin()?'Esta cuenta no tiene permiso de ponente. Entra con otra.':undefined);}}
  restartCurrent();
}).catch(e=>{console.warn('live init',e);setConn();if(GATED&&!$('#gate').hidden){$('#gatemsg').textContent='No se puede conectar con Firebase. Puedes seguir sin las partes en directo.';$('#gateoffline').hidden=false;}});

/* ===================== presenter core ===================== */
const DECKS={eso:{name:'DBH 3 · 3º ESO'},bach:{name:'2. Batxilergoa'}};
for(const k in DECKS){DECKS[k].slides=$$(`#deck-${k} > .slide`);
  DECKS[k].slides.forEach((s,i)=>{const t=el('div','tile');t.innerHTML=`<span class="z">${i+1}</span><span class="m">${s.dataset.min}'</span><span class="sym">${s.dataset.sym}</span><span class="nm">${s.dataset.name}</span>`;$('.shead',s).prepend(t);});}
const st={deck:null,idx:0,t0:null,notes:false};
let bc=null;try{bc=new BroadcastChannel('fisika-sendagaiak');bc.onmessage=e=>{const m=e.data;if(m&&m.deck)go(m.deck,m.idx,{steps:m.steps,silent:true});else if(m&&m.home)showHome(true);};}catch(_){}
function cur(){return st.deck?DECKS[st.deck].slides[st.idx]:null}
function showHome(silent){st.deck=null;document.body.removeAttribute('data-deck');$('#home').hidden=false;$('#stage').hidden=true;$('#bar').hidden=true;$('#notes').hidden=true;
  comps.forEach(c=>c.stop());homeMol.start();try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}
  if(!silent&&bc)bc.postMessage({home:true});}
function go(deck,idx,opt={}){
  if(!verified){pending=[deck,idx,opt];lock();return;}   // talks are private: ask for the presenter account first
  const D=DECKS[deck];idx=Math.max(0,Math.min(D.slides.length-1,idx));
  if(st.deck!==deck&&!st.t0)st.t0=Date.now();
  st.deck=deck;st.idx=idx;document.body.dataset.deck=deck;
  $('#home').hidden=true;$('#stage').hidden=false;$('#bar').hidden=false;homeMol.stop();
  for(const k in DECKS)$(`#deck-${k}`).hidden=k!==deck;
  D.slides.forEach((s,i)=>s.classList.toggle('active',i===idx));
  const s=D.slides[idx],steps=$$('.step',s),n=opt.steps==null?(opt.fromEnd?steps.length:0):opt.steps;
  steps.forEach((e,i)=>e.classList.toggle('shown',i<n));
  $('#stage').scrollTop=0;
  comps.forEach(c=>{if(s.contains(c.el))requestAnimationFrame(()=>c.start());else c.stop();});
  $('#deckname').textContent=D.name;$('#count').textContent=`${idx+1} / ${D.slides.length}`;
  $('#prog i').style.width=`${(idx+1)/D.slides.length*100}%`;
  renderNotes();tickTimer();
  try{history.replaceState(null,'',`#${deck}-${idx+1}`)}catch(_){}
  if(!opt.silent&&bc)bc.postMessage({deck,idx,steps:n});
}
const stepsShown=()=>$$('.step.shown',cur()).length;
function next(){const s=cur();if(!s)return;const h=$$('.step:not(.shown)',s);if(h.length){h[0].classList.add('shown');if(bc)bc.postMessage({deck:st.deck,idx:st.idx,steps:stepsShown()});return;}
  if(st.idx<DECKS[st.deck].slides.length-1)go(st.deck,st.idx+1);}
function prev(){const s=cur();if(!s)return;const sh=$$('.step.shown',s);if(sh.length){sh[sh.length-1].classList.remove('shown');if(bc)bc.postMessage({deck:st.deck,idx:st.idx,steps:stepsShown()});return;}
  if(st.idx>0)go(st.deck,st.idx-1,{fromEnd:true});}
function renderNotes(){const e=$('#notes');e.hidden=!st.notes||!st.deck;$('[data-act=notes]').setAttribute('aria-pressed',st.notes);
  if(!st.deck)return;const s=cur(),n=$('.notes',s),nx=DECKS[st.deck].slides[st.idx+1];
  e.innerHTML=`<div class="nh">Notas · ${st.idx+1}. ${s.dataset.name} · ${s.dataset.min} min${nx?` · siguiente: ${nx.dataset.name}`:''}</div>${n?n.innerHTML:''}`;}
function planUntil(){let m=0;for(let i=0;i<=st.idx;i++)m+=+DECKS[st.deck].slides[i].dataset.min;return m;}
function tickTimer(){if(!st.deck||!st.t0)return;const s=Math.floor((Date.now()-st.t0)/1000),plan=planUntil(),t=$('#timer');
  t.textContent=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')} · plan ${plan}'`;t.classList.toggle('late',s/60>plan+2);}
setInterval(tickTimer,1000);
$('#timer').onclick=()=>{st.t0=Date.now();tickTimer();};
function buildGuion(deck){const D=DECKS[deck];let acc=0;
  $('#glist').innerHTML=`<p class="eyebrow" style="margin-bottom:8px">${D.name} · ${D.slides.reduce((a,s)=>a+ +s.dataset.min,0)} min</p>`+D.slides.map((s,i)=>{acc+=+s.dataset.min;
    const h=s.querySelector('h2,h1'),n=s.querySelector('.notes');
    return `<div class="gitem"><div class="tile" style="--tc:${deck==='eso'?COL.O:COL.N}"><span class="z">${i+1}</span><span class="m">${s.dataset.min}'</span><span class="sym">${s.dataset.sym}</span><span class="nm">${s.dataset.name}</span></div>
      <div style="min-width:0"><h3>${h?h.innerHTML:''}</h3><div class="eyebrow" style="margin-top:6px">minuto ${acc-s.dataset.min}–${acc}</div><div class="gn">${n?n.innerHTML:''}</div></div></div>`;}).join('');
  $$('[data-g]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===deck));}
function toggleGuion(force){const g=$('#guion'),open=force!=null?force:g.hidden;g.hidden=!open;if(open){buildGuion(st.deck||'eso');g.scrollTop=0;}}
$$('[data-g]').forEach(b=>b.onclick=()=>buildGuion(b.dataset.g));
$('[data-gclose]').onclick=()=>toggleGuion(false);
function fullscreen(){try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{});}catch(_){}}
$$('[data-open]').forEach(b=>b.onclick=()=>{st.t0=null;go(b.dataset.open,0);try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{})}catch(_){}});
$('#bar').addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;const k=a.dataset.act;
  if(k==='home')showHome();else if(k==='prev')prev();else if(k==='next')next();else if(k==='notes'){st.notes=!st.notes;renderNotes();}
  else if(k==='guion')toggleGuion();else if(k==='fs')fullscreen();else if(k==='conn')openLogin();});
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(document.body.classList.contains("locked")){if(e.key==='Escape')closeGate();return;}
  const t=e.target,tag=t&&t.tagName,k=e.key;
  if(!$('#login').hidden){if(k==='Escape')$('#login').hidden=true;return;}
  if(tag==='INPUT'||tag==='TEXTAREA'||t.isContentEditable)return;
  if(!$('#guion').hidden){if(k==='Escape'||k==='g'||k==='G'){toggleGuion(false);e.preventDefault();}return;}
  if(k==='g'||k==='G'){toggleGuion(true);return;}
  if(!st.deck){if(k==='1')$('[data-open=eso]').click();if(k==='2')$('[data-open=bach]').click();return;}
  const s=cur();for(const c of comps)if(c.key&&s.contains(c.el)&&c.key(e)){e.preventDefault();return;}
  const onBtn=tag==='BUTTON'||(t.getAttribute&&t.getAttribute('role')==='button');
  if(k==='ArrowRight'||k==='PageDown'||k==='ArrowDown'||(k===' '&&!onBtn)||(k==='Enter'&&!onBtn)){e.preventDefault();next();}
  else if(k==='ArrowLeft'||k==='PageUp'||k==='ArrowUp'||k==='Backspace'){e.preventDefault();prev();}
  else if(k==='Home')go(st.deck,0);else if(k==='End')go(st.deck,DECKS[st.deck].slides.length-1);
  else if(k==='n'||k==='N'){st.notes=!st.notes;renderNotes();}
  else if(k==='f'||k==='F')fullscreen();
  else if(k==='Escape')showHome();
});
window.addEventListener('resize',()=>{const s=cur();if(s)$$('canvas[data-capsid]',s).forEach(drawCapsid);});
function route(){const m=/^#(eso|bach)-(\d+)$/.exec(location.hash);if(m)go(m[1],+m[2]-1,{silent:true});else showHome(true);}
window.addEventListener('hashchange',()=>{const m=/^#(eso|bach)-(\d+)$/.exec(location.hash);if(m&&(m[1]!==st.deck||+m[2]-1!==st.idx))go(m[1],+m[2]-1,{silent:true});});
route();
})();
