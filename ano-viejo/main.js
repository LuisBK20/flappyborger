{
const $=i=>document.getElementById(i),carga=$('carga'),PAN=['inicio','armar','carta','listo','fin'];
const calma=matchMedia('(prefers-reduced-motion:reduce)').matches,MAXV=4;
// ---- hora de Ecuador (UTC-5, sin horario de verano) ----
const ec=()=>new Date(Date.now()-5*36e5),dd=n=>String(n).padStart(2,'0');
const anio=(()=>{const d=ec();return d.getUTCMonth()==0&&d.getUTCDate()<=15?d.getUTCFullYear()-1:d.getUTCFullYear()})();
const doce=Date.UTC(anio+1,0,1,5);
document.querySelectorAll('.anio').forEach(e=>e.textContent=anio);
const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];

let E,Fu,Po,ren,cam,estado='inicio',panel='',t=0,tq=-1,luz=0,mezcla=1,esperando=false,camp=0,escala=1,W=0,H=0,sombraT=0,voz=-1,arma='petardo',fuera=0;
let tf=-1,pila=0,rit=1,lin=-9,vuelta=-1,vueltas=0,maleta,gala=0;
let datos=[],sel=0,mirar=0,salto=-1,saltados=0,pasoN=0,piernas,todos=-1;
const mx={x:0,y:0,X:0,Y:0},RET=5; // segundos entre un viejo y el siguiente
const nuevo=k=>({tipo:k,letrero:PERSONAJES[k].l,propio:false,cartas:[]});
const autores=()=>[...new Set(datos.flatMap(d=>d.cartas.map(c=>c.de)).filter(Boolean))];

function tamano(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,1.75)*escala;ren.setPixelRatio(d);ren.setSize(W,H,false);Fu.medir(Math.round(W*d),Math.round(H*d))}
function ver(id){panel=id;for(const p of PAN)$(p).classList.toggle('oculto',p!==id);$('sombra').style.opacity=id?1:0;$('polvora').classList.toggle('oculto',!!id||tq<0||salto>=0||vuelta>=0);$('terminar').hidden=estado!=='brasas'}
let tv;function decir(s){$('voz').style.opacity=0;clearTimeout(tv);tv=setTimeout(()=>{$('voz').textContent=s;$('voz').style.bottom=($('polvora').classList.contains('oculto')?64:$('polvora').offsetHeight+32)+'px';$('voz').style.opacity=s?1:0},s?700:0)}

// ---- armar los viejos ----
function vestir(i){const d=datos[i],v=E.poner(i,d.tipo);v.letrero(d.letrero,anio);v.cartas(d.cartas);sombraT=0}
function pintar(){const d=datos[sel];$('fila').replaceChildren(...datos.map((x,i)=>{const b=document.createElement('button');b.type='button';b.className='ch';b.textContent=`${i+1}. ${PERSONAJES[x.tipo].n}`;b.setAttribute('aria-pressed',i===sel);b.onclick=()=>{sel=i;pintar()};return b}));
  $('otro').hidden=datos.length>=MAXV;$('quitar').hidden=datos.length<2;
  $('tipos').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.value===d.tipo));if($('letrero').value!==d.letrero)$('letrero').value=d.letrero;
  for(const c of['fila','tipos']){const q=$(c),b=q.querySelector('[aria-pressed=true]');if(b)q.scrollLeft=b.offsetLeft-q.offsetLeft-60}}
function pintarCartas(){const s=$('para'),v=s.value;s.replaceChildren(...datos.map((d,i)=>{const o=new Option(`${datos.length>1?i+1+'. ':''}${PERSONAJES[d.tipo].n}`,i);o.disabled=d.cartas.length>=MAXC;return o}));
  const libre=datos.findIndex(d=>d.cartas.length<MAXC);s.value=v!==''&&datos[v]&&datos[v].cartas.length<MAXC?v:Math.max(0,libre);$('paraF').hidden=datos.length<2;$('dar').disabled=libre<0;
  const l=datos.flatMap((d,i)=>d.cartas.map((c,j)=>[c,i,j]));$('dadas').replaceChildren(...l.map(([c,i,j])=>{const b=document.createElement('button');b.type='button';b.className='ch';b.textContent=`${c.de||'Sin nombre'} ×`;b.setAttribute('aria-label',`Quitar la carta de ${c.de||'sin nombre'}`);b.onclick=()=>{datos[i].cartas.splice(j,1);E.viejos[i].cartas(datos[i].cartas);sombraT=0;pintarCartas()};return b}));
  $('yaestan').textContent=l.length?(l.length===1?'1 carta entregada. Pasa el teléfono al siguiente.':`${l.length} cartas entregadas.`):'';$('seguir').textContent=l.length?'Ya están todas':'Quemar sin cartas'}

// ---- avance del fuego: segundos -> frente de quema ----
const avance=s=>s<0?-1:s<12?lerp(-.2,.1,s/12):s<130?.1+(s-12)*.0127:s<175?1.6+(s-130)*.0085:Math.min(2.4,1.98+(s-175)*.004);
const extra=()=>(datos.length-1)*RET;
const guion=()=>{const n=datos.length,c=datos.reduce((a,d)=>a+d.cartas.length,0),x=extra(),V=n>1;return[[5,'Primero agarra el papel. Después, la ropa.'],[12,''],
 [52,V?'Los viejos dejaron testamento.':'El viejo dejó testamento.'],[58,'«A mis hijos les dejo las deudas, y las ganas de pagarlas.»'],[66,'«A la vecina, las ollas que nunca le devolví.»'],[75,'«Al año que viene, mis zapatos. Que camine él.»'],[84,'«A los que se fueron lejos, su puesto en la mesa. Nadie se ha sentado ahí.»'],[95,''],
 [112+x,c>1?'Sus cartas ya son ceniza.':c?'Tu carta ya es ceniza.':V?'Ya casi no queda nada de ellos.':'Ya casi no queda nada de él.'],[121+x,''],[128+x,'Bajó la llama. Ahora se salta.'],[140+x,'']]};
let lineas=[];

function prender(){estado='quema';esperando=false;tq=tf=0;pila=0;camp=0;voz=0;lin=-9;vuelta=-1;vueltas=0;gala=0;saltados=0;lineas=guion();ver('');Sonido.iniciar();Sonido.fosforo();Sonido.musica(.12);$('voz').textContent=''}
function reiniciar(){tq=tf=-1;vuelta=-1;gala=0;luz=0;salto=-1;fuera=0;todos=-1;Fu.reiniciar();Po.limpiar();while(E.viejos.length)E.quitar(0);datos=[nuevo('clasico')];sel=0;vestir(0);decir('');$('saltar').classList.add('oculto');estado='inicio';ver('inicio');Sonido.musica(.16)}

function acta(){const a=new Date(),e=ec(),h=`${dd(a.getHours())}:${dd(a.getMinutes())}`,q=`${dd(e.getUTCHours())}:${dd(e.getUTCMinutes())}`,l=$('lugar').value.trim(),au=autores(),n=datos.length;
  const quien=au.length>1?`${lista(au)} ${n>1?`quemaron ${n} viejos`:'lo quemaron'}`:au.length?`${au[0]} ${n>1?`quemó ${n} viejos`:'lo quemó'}`:n>1?`Quemaste ${n} viejos`:'Lo quemaste';
  $('acta').textContent=`${quien}${l?` desde ${l}`:''}, a las ${h}.`+(h===q?' La misma hora que en Ecuador.':` En Ecuador eran las ${q}.`)}

let segA=-1;
function horario(){const s=Math.floor(Date.now()/1000);if(s===segA)return;segA=s;const e=ec(),f=doce-Date.now(),h=`En Ecuador son las ${dd(e.getUTCHours())}:${dd(e.getUTCMinutes())}`;
  const dias=Math.floor(f/864e5),hh=Math.floor(f/36e5),mm=Math.floor(f/6e4)%60,sg=Math.floor(f/1000)%60;
  const falta=dias>=1?`${dias===1?'Falta 1 día':`Faltan ${dias} días`} para la medianoche del 31.`:`Faltan ${hh}:${dd(mm)}:${dd(sg)} para la medianoche.`;
  $('hora').textContent=f>0?`${h}. ${falta}`:`${h}. Allá ya es ${anio+1}, pero el viejo te esperó.`;
  $('medianoche').hidden=!(f>0&&f<12*36e5)||esperando;
  $('espera').hidden=!esperando;if(esperando)$('espera').textContent=`${falta} Deja esta página abierta: se prende solo.`;
  if(esperando&&f<=0)prender()}

// ---- el salto ----
const turno=()=>{const a=autores();return a.length?a[saltados%a.length]:''};
function botonSalto(){const q=turno(),s=saltados&&!faltan()?'Saltar otra vez':q?`Que salte ${q}`:'Saltar las brasas';$('saltar').textContent=s;$('saltarF').textContent=s}
function saltar(){if(salto>=0||vuelta>=0)return;salto=0;pasoN=0;decir('');ver('');$('saltar').classList.add('oculto')}
const T0=.8,T1=2.35,T2=3.45,TG=6,TV=7.6,T3=14.2,FIN=15;
const faltan=()=>Math.max(0,autores().length-saltados);
function pasoSalto(dt){const a=salto;salto+=dt;const s=salto;
  if(s>T0*.2&&s<T1){const n=Math.floor(s<T0?s*2.4:2+(s-T0)*4.6);if(n>pasoN){pasoN=n;Sonido.pisada(s<T0?.3:.6)}}
  if(a<T1&&s>=T1){Sonido.pisada(1);Sonido.siseo(1,.07)}
  if(a<T1+.4&&s>=T1+.4)Po.estallido(0,.1);
  if(a<T2&&s>=T2){Sonido.pisada(1.5);gala=4;for(let i=0;i<5;i++)Fu.cohete(p=>Sonido.petardo(p,.4));quien=turno();saltados++;decir(quien?`¡Eso, ${quien}!`:'¡Eso!')}
  // se da la vuelta: las brasas escriben su nombre
  if(a<TG+.6&&s>=TG+.6){decir('');const an=2*3.3*Math.tan(.558)*W/H*.84;Po.letras(quien||String(anio+1),Math.min(2.7,an))}
  if(a<TV+1.4&&s>=TV+1.4)decir(quien?`${quien} ya está en el ${anio+1}.`:'Lo malo se quedó del otro lado.');
  if(a<T3-1.2&&s>=T3-1.2)decir('');
  $('negro').style.opacity=ss(T3,FIN,s);
  if(s>=FIN){salto=-1;$('negro').style.opacity=0;botonSalto();
    if(!faltan()||estado==='fin'){estado='fin';gala=14;acta();ver('fin')}else{ver('');$('saltar').classList.remove('oculto')}}}
let quien='';

// ---- la vuelta con la maleta ----
const DV=8.6;
function correr(){if(vuelta>=0||salto>=0||tq<0)return;vuelta=0;pasoN=0;vueltas++;ver('');decir('');const l=$('lugar').value.trim();setTimeout(()=>decir(vueltas>1?'Otra vuelta. Que sean dos viajes.':l?`Con la maleta, para que el ${anio+1} te lleve de ${l} a Ecuador.`:`Con la maleta, para que el ${anio+1} venga con viaje.`),500)}
function pasoVuelta(dt){vuelta+=dt;const n=Math.floor(vuelta*2.7);if(n>pasoN&&vuelta<DV-.6){pasoN=n;Sonido.pisada(.6)}if(vuelta>=DV){vuelta=-1;lin=t;decir('');ver('')}}

function mover(dt){ // historia
  t+=dt;U.uT.value=t;const n=E.viejos.length;let F=0,brasa=0,Pm=9;
  if(tq>=0){tq+=dt;const x=extra(),lleno=tf>126+x; // cada cosa que cae al fuego lo apura
    const mas=lleno?0:Math.min(pila,dt*3.2);pila=lleno?0:pila-mas;rit=lerp(rit,lleno?1:1.45+(pila>.05?3.2:0),1-Math.exp(-dt*3));tf+=dt*(lleno?1:1.45)+mas}
  E.viejos.forEach((v,i)=>{const P=tq<0?-1:avance(tf-i*RET);v.U.uP.value=P;v.U.uK.value=ss(.72,1.38,P);v.U.uKs.value=ss(1.2,1.62,P);U.uV.value[i].z=P;Pm=Math.min(Pm,P);
    if(P>-1){F+=ss(-.12,.55,P)*(1-ss(1.25,1.95,P))+.035*ss(-.2,-.1,P);brasa+=ss(.9,1.5,P)*(1-.55*ss(1.8,2.4,P))}});
  if(tq>=0){const x=extra();
    if(tq>6+camp*1.8&&camp<12){camp++;Sonido.campana()}
    if(camp===12&&tq>28.5){camp=13;lin=t;if(salto<0&&vuelta<0)decir(`¡Feliz ${anio+1}!`)}
    // cada línea espera a que se lea la anterior; si el fuego va muy rápido, se salta el resto del testamento
    if(voz<lineas.length&&tf>lineas[voz][0]&&salto<0&&vuelta<0){if(tf>108+x&&lineas[voz][0]<108)voz++;else if((voz<2||camp===13||tf>108+x)&&t-lin>(voz<2?0:4.4)){const l=lineas[voz++];decir(l[1]);if(l[1])lin=t}}
    if(todos<0&&tf>128+x){todos=1;botonSalto();$('saltar').classList.remove('oculto')}
    if(estado==='quema'&&tf>176+x&&salto<0&&vuelta<0){estado='fin';acta();decir('');$('saltar').classList.add('oculto');ver('fin')}}
  if(salto>=0)pasoSalto(dt);if(vuelta>=0)pasoVuelta(dt);gala=Math.max(0,gala-dt);
  Po.mover(dt,t,rit);E.lejos.position.z=salto>TG+.7&&salto<FIN?7.5:-6.4;
  F/=Math.pow(n,.72);brasa/=Math.pow(n,.55);luz=lerp(luz,F,1-Math.exp(-dt*2));
  const fl=.8+.2*Math.sin(t*11+Math.sin(t*7)*2)*Math.sin(t*5.3)+.16*(vn(t*9+5,1)-.5)*2,K=E.viejos[0].U.uK.value,L1=Math.min(1,luz),an=(n-1)*.3;
  const[a,b,c]=E.luces;E.contra.intensity=6*(1-.85*L1);E.cieloL.intensity=.9-.6*L1;a.intensity=luz*3.6*fl;b.intensity=luz*21*(.7+.3*fl);c.intensity=(luz*2.2+brasa*.35)*fl;
  a.position.set(an+.1+.13*Math.sin(t*6.1),lerp(.8,.4,K)+.07*Math.sin(t*8.3),1.5);c.position.set(-.35-an,.25,1.55);
  E.frente.intensity=lerp(7,.6,ss(0,.35,luz))*(1-.75*ss(1.2,1.7,Pm))*(salto>=0?.12:1);E.frente.position.x=-1.1+mirar;E.farol.intensity=lerp(70,16,ss(0,.35,luz))*(Pm>1.6?lerp(1,1.5,ss(1.6,2,Pm)):1);
  const antes=doce-Date.now()<36e5?.35:.1,ritmo=tq<0?antes:gala>0?5:tq<27?.3:tq<75?2.6:tq<120?.8:.3;
  Fu.artificio(dt,calma?ritmo*.3:ritmo,p=>{if(Math.random()<.75)Sonido.petardo(p,.12+Math.random()*.4)});
  Fu.chispas(dt,t,luz+brasa*.07,(n-1)*.9);Sonido.cuadro(Math.min(1,luz+brasa*.09))}

function fluido(dt){if(tq<0)return;Fu.paso(dt,t,{ign:E.viejos.map((v,i)=>{const s=tf-i*RET;return{x:v.g.position.x,f:s>0&&s<14?ss(0,1.5,s)*(1-ss(10,14,s))*.95:0}}),luz:Math.min(1,luz)})}

const cen=new THREE.Vector2(.5,.5);
function camara(dt){const vert=W/H<1||W<=760,p=!!panel,as=W/H,n=E.viejos.length,k=calma?0:1;
  mezcla=lerp(mezcla,p?1:0,1-Math.exp(-dt*.9));mx.x=lerp(mx.x,mx.X,1-Math.exp(-dt*1.5));mx.y=lerp(mx.y,mx.Y,1-Math.exp(-dt*1.5));cam.aspect=as;
  const foco=panel==='armar'?sel:panel==='carta'?+$('para').value||0:-1,xf=foco>=0&&E.viejos[foco]?E.viejos[foco].g.position.x:0;mirar=lerp(mirar,xf,1-Math.exp(-dt*2.2));
  fuera=lerp(fuera,foco>=0||panel==='inicio'?0:1,1-Math.exp(-dt*1.1));
  const x=extra(),arde=tq<0?0:ss(6,45,tf)*(1-ss(108+x,140+x,tf)),fin=tq<0?0:ss(112+x,145+x,tf);
  let d=lerp(4.35,5.9,arde);d=lerp(d,3.9,fin);if(as<1)d*=lerp(1.05,1.22,1-as);
  const ancho=(n-1)*.92+1.05,cabe=ancho/(2*Math.tan(.314)*as*(vert?1:1-.36*mezcla))+.5;d=lerp(d,Math.max(d,cabe),fuera);
  const ty=lerp(lerp(.86,1.32,arde),.5,fin),sk=Po.sacudon*k*.05;
  let px=mirar+mx.x*.32+k*(.03*Math.sin(t*.43)+.012*Math.sin(t*1.13)),py=lerp(1.22,1.36,fin)+mx.y*-.1+k*.014*Math.sin(t*.61),pz=d,fov=36;
  piernas.visible=false;
  if(salto>=0){const s=salto,cor=ss(T0,T1,s),u=clamp((s-T1)/(T2-T1)),ini=ss(0,T0,s);fov=lerp(36,64,ini);
    pz=s<T0?d+.7*ini:s<T1?lerp(d+.7,1.75,Math.pow((s-T0)/(T1-T0),1.35)):s<T2?lerp(1.75,-1.9,u):lerp(-1.9,-2.7,ss(T2,T2+1.3,s))-.6*ss(TG,TV,s);
    py=lerp(py,1.5,ini)+.86*4*u*(1-u)*(s<T2?1:0);if(s>T0&&s<T1&&k)py+=.045*Math.abs(Math.sin((s-T0)*4.6*Math.PI))-.1*ss(T1-.25,T1,s);if(s>=T2)py-=.38*Math.sin(clamp((s-T2)/.6)*Math.PI);
    if(k&&s>T0&&s<T1)px+=.03*Math.sin((s-T0)*4.6*Math.PI);
    const baja=ss(0,.3,u)*(1-ss(.62,1,u)),pit=lerp(Math.atan2(.45-py,d+.7),-.2,cor)*(1-ss(T2-.2,T2+1.2,s))-baja*.82+.12*ss(T2+.2,T2+1.8,s);
    cam.position.set(px,py,pz);cam.rotation.set(pit,0,k*.03*Math.sin(s*7)*cor*(1-u),'YXZ');
    if(s>TG){const g=ss(TG,TV,s);cam.rotation.set(lerp(pit,-.12,g),-Math.PI*g,0,'YXZ')}
    if(s>T1-.05&&s<T2){piernas.visible=true;const e=Math.sin(u*Math.PI);piernas.position.set(px,py+.05+e*.07,pz-.04);piernas.rotation.x=.12*e}}
  else{cam.position.set(px+sk*Math.sin(t*61),py+sk*Math.sin(t*73),pz);cam.lookAt(mirar+mx.x*.05,ty,0);
    if(vuelta>=0){const s=vuelta,b=ss(0,1,s)*(1-ss(DV-1,DV,s)),a=Math.PI*2*(.25*ss(.3,DV-.3,s)+.75*clamp((s-.3)/(DV-.6))),rx=Math.min(3,(n-1)*.46+2.1),rz=2.75,p0=cam.position.clone(),q0=cam.quaternion.clone(),bo=k*Math.abs(Math.sin(s*2.7*Math.PI/1));
      cam.position.set(rx*Math.sin(a),1.42+.05*bo,rz*Math.cos(a));const tg=V3(rx*Math.cos(a),0,-rz*Math.sin(a)).normalize().multiplyScalar(2.6).add(cam.position);tg.y=1;cam.lookAt(tg.lerp(V3(0,.95,0),W<H?.86:.6));cam.rotateZ(k*.018*Math.sin(s*2.7*Math.PI));
      cam.position.lerpVectors(p0,cam.position.clone(),b);cam.quaternion.slerpQuaternions(q0,cam.quaternion.clone(),b);fov=lerp(36,W/H<1?70:60,b)}}
  maleta.visible=vuelta>.35&&vuelta<DV-.35;if(maleta.visible){const s=vuelta,b=ss(.35,1.1,s)*(1-ss(DV-1.1,DV-.35,s)),an=Math.min(.36,.62*as*.62);cam.updateMatrixWorld();maleta.position.copy(cam.localToWorld(V3(an*.92,-.35-(1-b)*.8+k*.022*Math.sin(s*2.7*Math.PI*2),-1.02)));maleta.quaternion.copy(cam.quaternion);maleta.rotateX(.42);maleta.rotateY(.62+k*.07*Math.sin(s*2.7*Math.PI))}
  Fu.giro(vuelta>=0?Math.atan2(cam.position.x,cam.position.z):salto>T2?Math.PI:0);
  cam.fov=fov;if(salto>=0)cam.clearViewOffset();else cam.setViewOffset(W,H,(vert?0:-.19*mezcla)*W,(vert?.2*mezcla:0)*H,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const v=new THREE.Vector3(mirar,1,0).project(cam);cen.set(v.x*.5+.5,v.y*.5+.5)}
function dibujar(){ren.shadowMap.needsUpdate=(tq>=0&&++sombraT%3==0)||sombraT<4&&++sombraT>0;Fu.revelar(cam,salto>=0?0:Math.min(1,luz),cen,W/H)}

let ult=0,lento=0,cuad=0;
function bucle(n){requestAnimationFrame(bucle);const real=Math.min(.25,(n-ult)/1000||.016);ult=n;
  horario();mover(real);fluido(Math.min(real,1/30));camara(real);dibujar();
  cuad++;if(cuad>40){lento=lerp(lento||real,real,.04);if(cuad%90==0&&lento>.027&&escala>.45){escala*=.82;lento=0;tamano()}}}

async function abrir(){
  await Promise.race([Promise.all([document.fonts.load('150px "Permanent Marker"','AÑ2'),document.fonts.load('500 40px Caveat','añ')]).catch(()=>{}),new Promise(r=>setTimeout(r,3000))]);
  await new Promise(r=>setTimeout(r,30));
  ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'});
  if(!ren.capabilities.isWebGL2)throw 0;ren.getContext().getExtension('EXT_color_buffer_float')||ren.getContext().getExtension('EXT_color_buffer_half_float');
  ren.autoClear=false;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
  E=crearEscena();datos=[nuevo('clasico')];vestir(0);Fu=crearFuego(ren,E);Po=crearPolvora(E,Fu,calma,x=>{if(tq>=0)pila=Math.min(40,pila+x)});cam=new THREE.PerspectiveCamera(36,1,.08,120);
  // las piernas de quien salta
  piernas=new THREE.Group();{const mj=new THREE.MeshLambertMaterial({color:0x182a5c,map:jean(),normalMap:nTela(5)}),mz=new THREE.MeshStandardMaterial({color:0x777777,map:cuero(),roughness:.6}),z=CUERPO().zapatos;for(const s of[-1,1])piernas.add(new THREE.Mesh(tubo([[s*.13,-.98,.2],[s*.2,-.9,-.12],[s*.23,-.93,-.3],[s*.235,-1.08,-.47],[s*.235,-1.24,-.6]],[[.1,.09],[.085,.085],[.078,.078],[.066,.07],[.074,.078]],48,100,arrugas(s+3,.55,1.1),[2,4],V3(0,1,0)),mj));const m=new THREE.Mesh(z.clone().translate(0,0,-.49).rotateY(Math.PI).scale(1.38,1,1).translate(0,-1.33,-.62),mz);piernas.add(m);piernas.traverse(o=>o.frustumCulled=false)}E.scene.add(piernas);piernas.visible=false;
  // la maleta y la mano que la lleva
  maleta=new THREE.Group();{const ma=(o)=>new THREE.MeshLambertMaterial(o),cu=ma({map:cuero(),color:0xe0a878}),os=ma({color:0x2a1710}),la=ma({color:0xa88442}),pi=ma({color:0x9a6644}),mg=ma({map:cuadros()}),me=(g,m)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;maleta.add(o)};
    const sh=new THREE.Shape(),w=.27,h=.18,r=.035;sh.moveTo(-w+r,-h);sh.lineTo(w-r,-h);sh.quadraticCurveTo(w,-h,w,-h+r);sh.lineTo(w,h-r);sh.quadraticCurveTo(w,h,w-r,h);sh.lineTo(-w+r,h);sh.quadraticCurveTo(-w,h,-w,h-r);sh.lineTo(-w,-h+r);sh.quadraticCurveTo(-w,-h,-w+r,-h);
    const g=new THREE.ExtrudeGeometry(sh,{depth:.13,bevelSize:.012,bevelThickness:.012,bevelSegments:4,curveSegments:10}).rotateY(Math.PI/2).translate(-.065,-.27,0);{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*3,u.getY(i)*3)}me(g,cu);
    for(const z of[-.16,.16])me(new THREE.BoxGeometry(.162,.392,.034).translate(0,-.27,z),os);me(new THREE.BoxGeometry(.006,.4,.57).translate(0,-.27,0).scale(1,.98,.97),os);
    for(const z of[-.16,.16])me(new THREE.BoxGeometry(.045,.012,.045).translate(0,-.07,z),la);for(const y of[-.445,-.095])for(const z of[-.265,.265])me(new THREE.BoxGeometry(.166,.05,.05).translate(0,y,z),la);
    me(tubo([[0,-.08,-.085],[0,-.035,-.075],[0,-.022,0],[0,-.035,.075],[0,-.08,.085]],[[.011,.011],[.013,.013],[.011,.011]],14,40,null,[1,1],V3(1,0,0)),os);
    for(let i=0;i<4;i++){const z=-.036+i*.024;me(tubo([[.034,.012,z],[.036,-.022,z],[.012,-.046,z],[-.02,-.038,z],[-.028,-.018,z]],[[.0125,.0125],[.0125,.0125],[.0118,.0118],[.004,.004]],14,26,null,[1,1],V3(0,0,1)),pi)}
    me(tubo([[.0,.0,-.052],[.002,.014,-.02],[.004,.018,.02],[.006,.03,.062],[.01,.05,.1]],[[.012,.01],[.04,.02],[.042,.024],[.034,.028],[.03,.03]],26,30,null,[1,1],V3(0,1,0)),pi);
    me(tubo([[.008,.042,.085],[.014,.075,.15],[.03,.17,.34],[.05,.32,.75]],[[.042,.042],[.05,.05],[.058,.058],[.075,.075]],36,60,arrugas(4,.3),[1,2],V3(0,1,0)),mg)}E.scene.add(maleta);maleta.visible=false;
  tamano();
  addEventListener('resize',tamano);addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx.X=e.clientX/W*2-1;mx.Y=e.clientY/H*2-1}});
  $('tipos').replaceChildren(...Object.entries(PERSONAJES).map(([k,p])=>{const b=document.createElement('button');b.type='button';b.className='ch';b.value=k;b.textContent=p.n;b.onclick=()=>{const d=datos[sel];d.tipo=k;if(!d.propio)d.letrero=p.l;vestir(sel);pintar()};return b}));
  $('escoger').onclick=()=>{Sonido.iniciar();estado='armar';pintar();ver('armar')};
  $('letrero').oninput=()=>{const d=datos[sel];d.letrero=$('letrero').value.toUpperCase();d.propio=!!d.letrero;E.viejos[sel].letrero(d.letrero,anio)};
  $('otro').onclick=()=>{const u=datos.map(d=>d.tipo);datos.push(nuevo(Object.keys(PERSONAJES).find(k=>!u.includes(k))));sel=datos.length-1;vestir(sel);pintar()};
  $('quitar').onclick=()=>{datos.splice(sel,1);E.quitar(sel);sel=Math.min(sel,datos.length-1);sombraT=0;pintar()};
  $('acartas').onclick=()=>{pintarCartas();$('para').value=datos[sel].cartas.length<MAXC?sel:$('para').value;ver('carta');if(matchMedia('(pointer:fine)').matches)$('texto').focus()};
  const dar=()=>{const s=$('texto').value.trim();if(!s)return false;const i=+$('para').value;if(datos[i].cartas.length>=MAXC)return false;datos[i].cartas.push({de:$('de').value.trim(),texto:s});E.viejos[i].cartas(datos[i].cartas);sombraT=0;$('texto').value=$('de').value='';pintarCartas();return true};
  $('carta').onsubmit=e=>{e.preventDefault();if(!dar())$('texto').focus()};
  $('seguir').onclick=()=>{dar();document.activeElement?.blur();const c=datos.reduce((a,d)=>a+d.cartas.length,0),V=datos.length>1;estado='listo';$('listoT').textContent=c?(c>1?`Ya tienen sus ${c} cartas`:'Ya tiene la carta'):V?'Los viejos están listos':'El viejo está listo';if(c>1&&!V)$('listoT').textContent=`Ya tiene sus ${c} cartas`;$('prender').textContent=V?'Prenderlos':'Prenderlo';ver('listo');segA=-1};
  $('volver').onclick=()=>{pintar();ver('armar')};
  $('prender').onclick=prender;$('medianoche').onclick=()=>{Sonido.iniciar();esperando=true;segA=-1;horario()};
  // pólvora: el botón tira uno; tocar la calle lo tira ahí
  const armas=[...$('armas').querySelectorAll('button')];const marcar=()=>armas.forEach(b=>b.setAttribute('aria-pressed',b.value===arma));marcar();
  let ultT=0;const tirar=q=>{if(tq<0||panel||salto>=0||vuelta>=0||performance.now()-ultT<160)return;ultT=performance.now();Po.lanzar(arma,q,cam)};
  armas.forEach(b=>b.onclick=()=>{arma=b.value;marcar();tirar()});
  const ray=new THREE.Raycaster(),pl=new THREE.Plane(V3(0,0,1),-.3);
  $('maleta').onclick=correr;
  $('c').addEventListener('pointerdown',e=>{if(salto>TV+1&&salto<T3){salto=T3;decir('');return}if(tq<0||panel||salto>=0||vuelta>=0)return;ray.setFromCamera(new THREE.Vector2(e.clientX/W*2-1,1-e.clientY/H*2),cam);const q=ray.ray.intersectPlane(pl,V3());if(q)tirar(q)});
  $('saltar').onclick=$('saltarF').onclick=saltar;
  $('brasas').onclick=()=>{estado='brasas';ver('')};$('terminar').onclick=()=>{estado='fin';acta();$('saltar').classList.add('oculto');ver('fin')};$('otra').onclick=()=>{sombraT=0;reiniciar()};
  $('tradicion').onclick=()=>$('dlg').showModal();$('cerrar').onclick=()=>$('dlg').close();
  let s=true;$('son').onclick=()=>{s=!s;Sonido.activar(s);$('son').textContent=s?'Silenciar':'Activar sonido';$('son').setAttribute('aria-pressed',s)};
  horario();window.__viejo={E,correr,get tf(){return tf},get vuelta(){return vuelta},mover,fluido,camara,dibujar,prender,saltar,get Po(){return Po},get cam(){return cam},get tq(){return tq},get salto(){return salto}};
  if(location.hash!=='#prueba')requestAnimationFrame(bucle);ver('inicio');carga.classList.add('oculto')
}
abrir().catch(e=>{console.error(e);carga.innerHTML='<p>Este navegador no pudo dibujar la calle. Prueba con otro navegador o activa la aceleración gráfica.</p>'});
}
