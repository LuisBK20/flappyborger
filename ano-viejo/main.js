{
const $=i=>document.getElementById(i),carga=$('carga');
const calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---- hora de Ecuador (UTC-5, sin horario de verano) ----
const ec=()=>new Date(Date.now()-5*36e5),dd=n=>String(n).padStart(2,'0');
const anio=(()=>{const d=ec();return d.getUTCMonth()==0&&d.getUTCDate()<=15?d.getUTCFullYear()-1:d.getUTCFullYear()})();
const doce=Date.UTC(anio+1,0,1,5);
document.querySelectorAll('.anio').forEach(e=>e.textContent=anio);

let E,Fu,ren,cam,estado='inicio',t=0,tq=-1,reloj=0,luz=0,mezcla=1,lugar='',conCarta=false,esperando=false,camp=0,escala=1,W=0,H=0,sombraT=0,voz=-1;
const mx={x:0,y:0,X:0,Y:0};

function tamano(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,1.75)*escala;ren.setPixelRatio(d);ren.setSize(W,H,false);Fu.medir(Math.round(W*d),Math.round(H*d))}
function ver(id){for(const p of['inicio','carta','listo','fin'])$(p).classList.toggle('oculto',p!==id);$('sombra').style.opacity=id?1:0}
let tv;function decir(s){$('voz').style.opacity=0;clearTimeout(tv);tv=setTimeout(()=>{$('voz').textContent=s;$('voz').style.opacity=s?1:0},s?700:0)}

// ---- avance del fuego: segundos -> frente de quema ----
const avance=s=>s<0?-1:s<12?lerp(-.2,.1,s/12):s<130?.1+(s-12)*.0127:s<175?1.6+(s-130)*.0085:Math.min(2.4,1.98+(s-175)*.004);
const guion=()=>[[5,'Primero agarra el papel. Después, la ropa.'],[12,''],[35.5,`¡Feliz ${anio+1}!`],[43,''],
 [50,'El viejo dejó testamento.'],[57,'«A mis hijos les dejo las deudas, y las ganas de pagarlas.»'],[66,'«A la vecina, las ollas que nunca le devolví.»'],[75,'«Al año que viene, mis zapatos. Que camine él.»'],[84,'«A los que se fueron lejos, su puesto en la mesa. Nadie se ha sentado ahí.»'],[95,''],
 [112,conCarta?'Tu carta ya es ceniza.':'Ya casi no queda nada de él.'],[121,''],[138,'Cuando baja la llama, los más valientes saltan sobre las brasas.'],[148,'']];
let lineas=[];

function prender(){estado='quema';esperando=false;tq=0;camp=0;voz=0;lineas=guion();ver('');Sonido.iniciar();Sonido.fosforo();Sonido.musica(.12)}
function reiniciar(){tq=-1;luz=0;U.uP.value=-1;U.uK.value=U.uKs.value=0;Fu.reiniciar();E.escribir('');$('texto').value='';conCarta=false;decir('');estado='inicio';ver('inicio');Sonido.musica(.16)}

function acta(){const a=new Date(),e=ec(),h=`${dd(a.getHours())}:${dd(a.getMinutes())}`,q=`${dd(e.getUTCHours())}:${dd(e.getUTCMinutes())}`;
  const donde=lugar?`Lo quemaste desde ${lugar}, a las ${h}.`:`Lo quemaste a las ${h}.`;$('acta').textContent=donde+(h===q?' La misma hora que en Ecuador.':` En Ecuador eran las ${q}.`)}

let segA=-1;
function horario(){const s=Math.floor(Date.now()/1000);if(s===segA)return;segA=s;const e=ec(),f=doce-Date.now(),h=`En Ecuador son las ${dd(e.getUTCHours())}:${dd(e.getUTCMinutes())}`;
  const dias=Math.floor(f/864e5),hh=Math.floor(f/36e5),mm=Math.floor(f/6e4)%60,sg=Math.floor(f/1000)%60;
  const falta=dias>=1?`${dias===1?'Falta 1 día':`Faltan ${dias} días`} para la medianoche del 31.`:`Faltan ${hh}:${dd(mm)}:${dd(sg)} para la medianoche.`;
  $('hora').textContent=f>0?`${h}. ${falta}`:`${h}. Allá ya es ${anio+1}, pero el viejo te esperó.`;
  $('medianoche').hidden=!(f>0&&f<12*36e5)||esperando;
  $('espera').hidden=!esperando;if(esperando)$('espera').textContent=`${falta} Deja esta página abierta: se prende solo.`;
  if(esperando&&f<=0)prender()}

function mover(dt){ // historia
  t+=dt;U.uT.value=t;
  if(tq>=0){tq+=dt;const P=U.uP.value=avance(tq);U.uK.value=ss(.72,1.38,P);U.uKs.value=ss(1.2,1.62,P);
    if(tq>8+camp*2.2&&camp<12){camp++;Sonido.campana()}
    while(voz>=0&&voz<lineas.length&&tq>lineas[voz][0])decir(lineas[voz++][1]);
    if(estado==='quema'&&tq>158){estado='fin';acta();decir('');ver('fin')}}
  const P=U.uP.value,F=tq<0?0:ss(-.12,.55,P)*(1-ss(1.25,1.95,P))+.035*ss(-.2,-.1,P);
  luz=lerp(luz,F,1-Math.exp(-dt*2));
  const brasa=ss(.9,1.5,P)*(1-.55*ss(1.8,2.4,P));
  const fl=.8+.2*Math.sin(t*11+Math.sin(t*7)*2)*Math.sin(t*5.3)+.16*(vn(t*9+5,1)-.5)*2;
  const[a,b,c]=E.luces;E.contra.intensity=6*(1-.85*luz);E.cieloL.intensity=.9-.6*luz;a.intensity=luz*3.6*fl;b.intensity=luz*21*(.7+.3*fl);c.intensity=(luz*2.2+brasa*.35)*fl;
  a.position.set(.1+.13*Math.sin(t*6.1),lerp(.8,.4,U.uK.value)+.07*Math.sin(t*8.3),1.5);c.position.z=1.55;
  E.frente.intensity=lerp(7,.6,ss(0,.35,luz))*(1-.75*ss(1.2,1.7,P));E.farol.intensity=lerp(70,16,ss(0,.35,luz))*(P>1.6?lerp(1,1.5,ss(1.6,2,P)):1);
  const antes=doce-Date.now()<36e5?.35:.1,ritmo=tq<0?antes:tq<33?.3:tq<85?2.6:tq<150?.8:.22;
  Fu.artificio(dt,calma?ritmo*.3:ritmo,p=>{if(Math.random()<.75)Sonido.petardo(p,.12+Math.random()*.4)});
  Fu.chispas(dt,t,luz+brasa*.07);Sonido.cuadro(Math.min(1,luz+brasa*.09))}

function fluido(dt){if(tq<0)return;const P=U.uP.value;Fu.paso(dt,t,{ign:tq<14?ss(0,1.5,tq)*(1-ss(10,14,tq))*.95:0,pot:1,luz})}

function camara(dt){const vert=W/H<1||W<=760,p=!$('inicio').classList.contains('oculto')||!$('carta').classList.contains('oculto')||!$('listo').classList.contains('oculto')||!$('fin').classList.contains('oculto');
  mezcla=lerp(mezcla,p?1:0,1-Math.exp(-dt*.9));mx.x=lerp(mx.x,mx.X,1-Math.exp(-dt*1.5));mx.y=lerp(mx.y,mx.Y,1-Math.exp(-dt*1.5));
  const arde=tq<0?0:ss(6,45,tq)*(1-ss(110,155,tq)),fin=tq<0?0:ss(115,165,tq),as=W/H;
  let d=lerp(4.35,5.9,arde);d=lerp(d,3.9,fin);if(as<1)d*=lerp(1.05,1.22,1-as);
  const ty=lerp(lerp(.86,1.32,arde),.5,fin),k=calma?0:1;
  cam.fov=36;cam.aspect=as;cam.position.set(mx.x*.32+k*(.03*Math.sin(t*.43)+.012*Math.sin(t*1.13)),lerp(1.22,1.36,fin)+mx.y*-.1+k*.014*Math.sin(t*.61),d);cam.lookAt(mx.x*.05,ty,0);
  const ox=vert?0:-.19*mezcla,oy=vert?.2*mezcla:0;cam.setViewOffset(W,H,ox*W,oy*H,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const v=new THREE.Vector3(0,1,0).project(cam);cen.set(v.x*.5+.5,v.y*.5+.5)}
const cen=new THREE.Vector2(.5,.5);
function dibujar(){E.viejo.visible=true;ren.shadowMap.needsUpdate=(tq>=0&&++sombraT%3==0)||sombraT<4&&++sombraT>0;Fu.revelar(cam,luz,cen,W/H)}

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
  E=crearEscena();E.letrero(anio);Fu=crearFuego(ren,E);cam=new THREE.PerspectiveCamera(36,1,.1,120);tamano();
  addEventListener('resize',tamano);addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx.X=e.clientX/W*2-1;mx.Y=e.clientY/H*2-1}});
  $('escribir').onclick=()=>{Sonido.iniciar();ver('carta');if(matchMedia('(pointer:fine)').matches)$('texto').focus()};
  const listo=()=>{lugar=$('lugar').value.trim();estado='listo';$('listoT').textContent=conCarta?'Ya tiene tu carta':'El viejo está listo';ver('listo');segA=-1};
  $('carta').onsubmit=e=>{e.preventDefault();const s=$('texto').value.trim();conCarta=!!s;E.escribir(s);sombraT=0;document.activeElement?.blur();listo()};
  $('sincarta').onclick=()=>{conCarta=false;E.escribir('');sombraT=0;listo()};
  $('prender').onclick=prender;$('medianoche').onclick=()=>{Sonido.iniciar();esperando=true;segA=-1;horario()};
  $('brasas').onclick=()=>{estado='brasas';ver('')};$('otra').onclick=()=>{sombraT=0;reiniciar()};
  $('tradicion').onclick=()=>$('dlg').showModal();$('cerrar').onclick=()=>$('dlg').close();
  let s=true;$('son').onclick=()=>{s=!s;Sonido.activar(s);$('son').textContent=s?'Silenciar':'Activar sonido';$('son').setAttribute('aria-pressed',s)};
  // al volver de las brasas, un toque devuelve el cierre
  $('c').onclick=()=>{if(estado==='brasas'){estado='fin';ver('fin')}};
  horario();window.__viejo={E,mover,fluido,camara,dibujar,prender,ver,get tq(){return tq}};
  if(location.hash!=='#prueba')requestAnimationFrame(bucle);ver('inicio');carga.classList.add('oculto')
}
abrir().catch(e=>{console.error(e);carga.innerHTML='<p>Este navegador no pudo dibujar la calle. Prueba con otro navegador o activa la aceleración gráfica.</p>'});
}
