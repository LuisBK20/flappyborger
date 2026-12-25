// Escena: calle de Quito, monigote y materiales que se queman.
const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.5+n3(p*2.1+3.)*.27+n3(p*4.3+7.)*.15+n3(p*8.7+1.)*.08;}`;

// uP: avance del fuego. uK: derrumbe del cuerpo. uKs: derrumbe de la silla. uMask: 1 = solo combustible.
const U = { uP:{value:-1}, uK:{value:0}, uKs:{value:0}, uMask:{value:0}, uT:{value:0} };

const lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let seed=7; const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}, RR=(a,b)=>a+(b-a)*R();
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
function vn(x,y,p=4096){const i=Math.floor(x),j=Math.floor(y),m=v=>((v%p)+p)%p;let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);
  return lerp(lerp(hash(m(i),m(j)),hash(m(i+1),m(j)),f),lerp(hash(m(i),m(j+1)),hash(m(i+1),m(j+1)),f),g)}
const fbm=(x,y,p)=>vn(x,y,p)*.5+vn(x*2,y*2,p&&p*2)*.27+vn(x*4,y*4,p&&p*4)*.15+vn(x*8,y*8,p&&p*8)*.08;

function lienzo(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h,c);return c}
function tex(c,srgb=true,rep=false){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
function pixeles(w,h,f){return lienzo(w,h,g=>{const d=g.createImageData(w,h);let k=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=f(x,y);d.data[k++]=c[0];d.data[k++]=c[1];d.data[k++]=c[2];d.data[k++]=255}g.putImageData(d,0,0)})}
function normalDe(H,w,h,k){return pixeles(w,h,(x,y)=>{const a=H[y*w+(x+1)%w]-H[y*w+(x+w-1)%w],b=H[((y+1)%h)*w+x]-H[((y+h-1)%h)*w+x];let X=-a*k,Y=b*k,l=1/Math.hypot(X,Y,1);return[(X*l*.5+.5)*255,(Y*l*.5+.5)*255,(l*.5+.5)*255]})}

// ---- material que arde ----
function arde(mat,{off=0,hole=.16,silla=false}={}){
  const loc={uOff:{value:off},uHole:{value:hole}};
  const vd=`varying vec3 vR;varying float vB;uniform float uP,uK,uKs,uOff;${NOISE}`;
  const vb=`
  vR=position; vB=distance(position*vec3(1.,1.,.8),vec3(-.12,.1,.4))*.56+uOff;
  float nk=n3(position*7.);
  ${silla?`float k=uKs; transformed.y=mix(transformed.y,.035+.09*nk*transformed.y,k); transformed.x+=k*(nk-.5)*.5*position.y; transformed.z+=k*(n3(position*5.+9.)-.35)*.6*position.y;`
  :`float k=uK, a=k*1.05*smoothstep(.5,.75,position.y); float ca=cos(a),sa=sin(a); vec2 q=transformed.yz-vec2(.55,-.05);
  transformed.yz=vec2(.55,-.05)+vec2(q.x*ca-q.y*sa,q.x*sa+q.y*ca);
  transformed.x+=k*.16*max(position.y-.5,0.);
  float down=smoothstep(.25,1.,k); transformed.y=mix(transformed.y,.03+.16*nk*min(transformed.y,1.),down); transformed.xz*=1.+.2*down*(nk-.3);`}`;
  const fd=`varying vec3 vR;varying float vB;uniform float uP,uHole,uMask,uT;${NOISE}`;
  const quema=`
  float q1=fb(vR*9.), q2=fb(vR*31.+4.); float b=uP-vB-(q1-.5)*.34-(q2-.5)*.1;
  if(b>uHole+q2*.62) discard;`;
  const mk=(m,depth)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,loc);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+vd).replace('#include <begin_vertex>','#include <begin_vertex>\n'+vb);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+fd).replace('#include <map_fragment>','#include <map_fragment>\n'+quema+(depth?'':`
  float gr=.75+.5*n3(vR*140.);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.34,.2,.11),smoothstep(-.17,-.03,b));
  float ch=smoothstep(-.04,.025,b);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.009,.008,.0075)*gr,ch);`));
    if(!depth)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  float ed=exp(-pow((b-.012)/.014,2.));
  float cr=pow(1.-abs(n3(vR*52.+q2*2.5+vec3(0.,-uT*.12,0.))*2.-1.),5.)*(.55+.45*sin(uT*2.3+q1*40.));
  float gl=smoothstep(0.,.05,b)*(1.-smoothstep(.35,1.1,b));
  totalEmissiveRadiance+=vec3(1.,.27,.045)*(ed*1.5+cr*gl*.75*smoothstep(.4,.62,q1));
  if(!gl_FrontFacing) totalEmissiveRadiance+=vec3(1.,.3,.06)*gl*(.1+.5*q2);`)
      .replace('#include <dithering_fragment>',`#include <dithering_fragment>
  if(uMask>.5) gl_FragColor=vec4(smoothstep(-.03,.05,b)*(1.-smoothstep(.3,.75,b)));`)};
    m.customProgramCacheKey=()=>'arde'+silla+depth};
  mk(mat,false); mat.side=THREE.DoubleSide;
  const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide}); mk(d,true); mat.userData.dep=d;
  return mat;
}
function malla(g,m,grupo){const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;if(m.userData.dep)o.customDepthMaterial=m.userData.dep;grupo.add(o);return o}

// Tubo de tela relleno: pts, radios [rx,rz] por punto, desplazamiento en metros.
function tubo(pts,rad,nu,nv,disp,rep=[1,1],up=new THREE.Vector3(0,0,1)){
  const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),false,'centripetal');
  const P=[],UV=[],I=[],n=rad.length-1,T=new THREE.Vector3(),A=up.clone(),B=new THREE.Vector3(),q=new THREE.Vector3();
  const r=t=>{const x=t*n,i=Math.min(n-1,Math.floor(x)),f=ss(0,1,x-i);return[lerp(rad[i][0],rad[i+1][0],f),lerp(rad[i][1],rad[i+1][1],f)]};
  for(let j=0;j<=nv;j++){const t=j/nv,p=c.getPoint(t);c.getTangent(t,T);A.addScaledVector(T,-A.dot(T)).normalize();B.crossVectors(T,A);
    const[rx,rz]=r(t);
    for(let i=0;i<=nu;i++){const a=(i%nu)/nu*Math.PI*2,d=disp?disp(a,t):0,cs=Math.cos(a),sn=Math.sin(a);
      q.copy(p).addScaledVector(B,cs*(rx+d)).addScaledVector(A,sn*(rz+d));P.push(q.x,q.y,q.z);UV.push(i/nu*rep[0],t*rep[1])}}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;I.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
  const N=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu;const x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=1/(Math.hypot(x,y,z)||1);N.setXYZ(a,x*l,y*l,z*l);N.setXYZ(b,x*l,y*l,z*l)}
  return g}
// arrugas: pliegues que rodean la articulación (en t=j) y bultos de relleno
const arrugas=(s,j,amp=1)=>(a,t)=>{const e=Math.exp(-Math.pow((t-j)/.16,2)),w=vn(Math.cos(a)*1.6+s*9+5,Math.sin(a)*1.6+t*7+5);
  const f=Math.sin(t*52+w*17+Math.cos(a+s)*2.6)*vn(Math.sin(a)*2+30,t*13+s*7);
  return amp*((w-.5)*.034+f*Math.abs(f)*.013*(.12+e)+(vn(Math.cos(a)*3+20,t*24+s*5+Math.sin(a)*3)-.5)*.013)};

function crearEscena(){
  const scene=new THREE.Scene(); scene.background=new THREE.Color(0x03050b);
  const viejo=new THREE.Group(); scene.add(viejo);
  const V=THREE.Vector3;

  // ---- telas ----
  const W=256,HT=new Float32Array(W*W);for(let y=0;y<W;y++)for(let x=0;x<W;x++)HT[y*W+x]=(((x>>1)+(y>>1))%2?.5+.5*Math.sin(x*Math.PI/2):.5+.5*Math.sin(y*Math.PI/2))*.5+vn(x/9,y/9,28)*.6;
  const nTela=tex(normalDe(HT,W,W,1.1),false,true); nTela.repeat.set(5,5);
  const cuadros=tex(pixeles(512,512,(x,y)=>{const u=x/512,v=y/512,ban=(q,a,b)=>q>a&&q<b?1:0,n=(fbm(x/24,y/24,512)-.5)*34+(hash(x,y)-.5)*22;
    const a=ban(u,.08,.42),b=ban(v,.08,.42),c=ban(u,.68,.72)+ban(u,.78,.8),d=ban(v,.68,.72)+ban(v,.78,.8);const tw=((x+y)>>1)%2?1:.86;
    let r=176,g=160,bl=134;const m=(k,R1,G1,B1)=>{r=lerp(r,R1,k);g=lerp(g,G1,k);bl=lerp(bl,B1,k)};m(a*.6,122,26,22);m(b*.6,122,26,22);m(c*.6,28,34,52);m(d*.6,28,34,52);return[r*tw+n,g*tw+n,bl*tw+n]}),true,true);
  const jean=tex(pixeles(512,512,(x,y)=>{const tw=((x+y)%4<2)?14:-10,f=fbm(x/60,y/90,512),w=(f-.42)*120+(hash(x>>1,y)-.5)*30+tw;return[62+w,80+w,112+w*.9]}),true,true);
  const yute=tex(pixeles(256,256,(x,y)=>{const k=((x>>2)+(y>>2))%2?16:-14,n=(hash(x,y)-.5)*40+k;return[150+n,122+n,82+n]}),true,true);
  const cuero=tex(pixeles(256,256,(x,y)=>{const n=(fbm(x/20,y/20,64)-.4)*60+(hash(x,y)-.5)*10;return[62+n,42+n*.8,28+n*.6]}),true,true);
  const M=(o,b)=>arde(new THREE.MeshStandardMaterial({roughness:.95,...o}),b);
  const mCam=M({map:cuadros,normalMap:nTela}), mJean=M({map:jean,normalMap:nTela}), mGuante=M({map:yute,normalMap:nTela}), mZap=M({map:cuero,roughness:.55},{off:.06,hole:.35});

  // ---- cuerpo ----
  malla(tubo([[0,.47,.0],[.005,.62,-.06],[.012,.85,-.1],[.0,1.05,-.085],[-.01,1.16,-.06],[-.01,1.235,-.035]],[[.13,.11],[.2,.165],[.212,.16],[.205,.13],[.125,.085],[.062,.058]],120,150,(a,t)=>{
    const w=vn(Math.cos(a)*1.4+4,Math.sin(a)*1.4+t*5+4),f=Math.sin(t*46+w*17+Math.cos(a*2)*1.9)*vn(Math.cos(a)*2+50,t*11+50),z=Math.sin(a);
    const bot=Math.exp(-Math.pow((a-Math.PI/2)/.045,2));return(w-.5)*.045+f*Math.abs(f)*.011*(1.3-t)+bot*.005+Math.max(0,z)*.012*Math.sin(t*9)+(vn(a*5,t*30,31)-.5)*.007},[5,4]),mCam,viejo);
  for(const s of[-1,1]){
    const m=s<0?0:1;
    malla(tubo([[s*.13,1.125,-.075],[s*.225,1.08,-.07],[s*.3,.93,-.05],[s*.325,.83,.0+m*.02],[s*.27,.745,.13],[s*.185,.7,.235]],[[.06,.06],[.082,.085],[.07,.075],[.07,.068],[.06,.062],[.058,.058]],72,150,arrugas(s+2,.52),[2,4]),mCam,viejo);
    malla(tubo([[s*.18,.695,.24],[s*.165,.684,.262]],[[.06,.06],[.055,.055]],40,6,null,[2,.3]),mCam,viejo);
    malla(tubo([[s*.06,.53,-.07],[s*.1,.55,.08],[s*.145,.565,.3],[s*.165,.54,.42],[s*.172,.4,.475],[s*.17,.24,.47],[s*.175,.1,.475]],[[.095,.09],[.115,.1],[.098,.09],[.095,.092],[.085,.088],[.082,.088],[.094,.1]],80,190,arrugas(s+5,.55,1.25),[2,5],new V(0,1,0)),mJean,viejo);
    // guante con dedos
    malla(tubo([[s*.18,.695,.24],[s*.155,.683,.285],[s*.125,.675,.325],[s*.118,.672,.338]],[[.036,.03],[.044,.03],[.042,.028],[.012,.01]],36,30,(a,t)=>(vn(a*2,t*8)-.5)*.008,[2,1]),mGuante,viejo);
    for(let k=0;k<4;k++){const o=(k-1.5)*.021;malla(tubo([[s*(.128+o*.75),.676,.318+o*.35*1],[s*(.103+o*.7),.687,.345+o*.4],[s*(.078+o*.6),.682,.36+o*.4],[s*(.07+o*.6),.676,.361+o*.4]],[[.0125,.0125],[.0135,.0135],[.012,.012],[.003,.003]],14,16,null,[1,1]),mGuante,viejo)}
    malla(tubo([[s*.15,.695,.285],[s*.118,.713,.305],[s*.095,.717,.322],[s*.088,.716,.326]],[[.014,.014],[.0145,.0145],[.012,.012],[.003,.003]],14,16,null),mGuante,viejo);
    // zapato
    const q=s*.17;
    malla(tubo([[q,.075,.4],[q,.075,.425],[q+s*.004,.078,.49],[q+s*.02,.062,.58],[q+s*.036,.052,.66],[q+s*.044,.048,.705],[q+s*.045,.046,.712]],[[.006,.01],[.044,.05],[.05,.062],[.052,.046],[.056,.036],[.034,.026],[.002,.002]],48,60,(a,t)=>-.006*Math.max(0,Math.sin(t*60))*ss(.4,.55,t)*(1-ss(.6,.72,t))*Math.max(0,Math.sin(a)),[1,2],new V(0,1,0)),mZap,viejo);
    malla(tubo([[q,.014,.39],[q+s*.004,.014,.5],[q+s*.036,.014,.66],[q+s*.046,.016,.722]],[[.03,.014],[.05,.014],[.06,.014],[.012,.01]],32,30,null,[1,1],new V(0,1,0)),mZap,viejo);
  }
  // cinturón de cabuya
  const mCab=M({map:yute});{const p=[];for(let i=0;i<=24;i++){const a=i/24*Math.PI*2;p.push([.002+Math.cos(a)*.222,.625+Math.sin(a*2)*.006,-.06+Math.sin(a)*.187])}malla(tubo(p,[[.009,.009],[.009,.009]],10,160,(a,t)=>Math.sin(t*500+a*2)*.0018,[1,30],new V(0,1,0)),mCab,viejo)}

  // ---- cabeza: careta de cartón pintado ----
  const careta=lienzo(1024,1024,(g,w,h)=>{const X=x=>w*(.5+x/.36),Y=y=>h*(.5-y/.42);
    g.fillStyle='#b98058';g.fillRect(0,0,w,h);
    const bl=(x,y,r,c)=>{const G=g.createRadialGradient(X(x),Y(y),0,X(x),Y(y),r*w/.36);G.addColorStop(0,c);G.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=G;g.fillRect(0,0,w,h)};
    bl(-.065,-.025,.05,'#b8452fcc');bl(.065,-.025,.05,'#b8452fcc');bl(0,-.012,.034,'#b54a33bb');bl(0,.11,.09,'#cf9b7088');
    for(const s of[-1,1]){bl(s*.045,.03,.036,'#6b3c26aa')}
    g.lineCap='round';g.strokeStyle='#6b3a24aa';
    const L=(a,l)=>{g.lineWidth=l;g.beginPath();g.moveTo(X(a[0]),Y(a[1]));g.quadraticCurveTo(X(a[2]),Y(a[3]),X(a[4]),Y(a[5]));g.stroke()};
    for(const y of[.082,.099,.114])L([-.055,y,0,y+.012,.055,y-.002],5);
    for(const s of[-1,1]){L([s*.028,-.018,s*.062,-.035,s*.064,-.075],7);for(const d of[.012,0,-.012])L([s*.078,.03+d*.3,s*.09,.03+d,s*.1,.03+d*2],4);L([s*.026,.012,s*.046,.002,s*.066,.014],5);
      g.fillStyle='#e8dfcf';g.beginPath();g.ellipse(X(s*.046),Y(.03),54,29,0,0,7);g.fill();
      g.fillStyle='#3a2112';g.beginPath();g.arc(X(s*.046),Y(.029),24,0,7);g.fill();g.fillStyle='#0a0605';g.beginPath();g.arc(X(s*.046),Y(.029),13,0,7);g.fill();
      g.fillStyle='#fff';g.beginPath();g.arc(X(s*.046)-8,Y(.034),5,0,7);g.fill();
      g.strokeStyle='#2a160e';g.lineWidth=8;g.beginPath();g.ellipse(X(s*.046),Y(.03),56,31,0,Math.PI*1.03,Math.PI*1.97);g.stroke();
      g.fillStyle='#a87149';g.beginPath();g.ellipse(X(s*.046),Y(.044),58,20,0,0,7);g.fill();g.strokeStyle='#6b3a24aa'}
    g.fillStyle='#7c2a22';g.beginPath();g.ellipse(X(0),Y(-.088),68,17,0,0,7);g.fill();g.fillStyle='#3a100d';g.fillRect(X(-.022),Y(-.0865),125,5);
    const pelo=(x,y,a,l,c)=>{g.strokeStyle=c;g.lineWidth=RR(2,4.5);g.beginPath();g.moveTo(X(x),Y(y));g.quadraticCurveTo(X(x+Math.cos(a)*l*.5),Y(y+Math.sin(a)*l*.5+.004),X(x+Math.cos(a)*l),Y(y+Math.sin(a)*l));g.stroke()};
    const gris=()=>{const v=RR(150,232)|0;return`rgb(${v},${v-4},${v-14})`};
    for(const s of[-1,1]){for(let i=0;i<150;i++){const u=R();pelo(s*(.02+u*.055),.058+Math.sin(u*2.6)*.012+RR(-.006,.006),s>0?RR(-.4,.5):Math.PI-RR(-.4,.5),RR(.012,.024),gris())}
      for(let i=0;i<420;i++){const u=R();pelo(s*u*.062,-.05-u*u*.02+RR(-.009,.007),s>0?RR(-.75,-.35):Math.PI+RR(.35,.75),RR(.014,.032),gris())}
      for(let i=0;i<700;i++)pelo(s*RR(.108,.18),RR(-.05,.16),-Math.PI/2+RR(-.3,.3),RR(.01,.03),gris())}
    for(let i=0;i<4200;i++){g.fillStyle=R()>.5?'#ffffff0d':'#1a0a0416';g.fillRect(R()*w,R()*h,RR(1,5),RR(1,4))}
    g.strokeStyle='#2d190e55';g.lineWidth=1.5;for(let i=0;i<26;i++){let x=R()*w,y=R()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++)g.lineTo(x+=RR(-24,24),y+=RR(-24,24));g.stroke()}
  });
  const cab=new THREE.SphereGeometry(1,150,120),cp=cab.attributes.position,cu=cab.attributes.uv,G2=(x,y,a,b,sx,sy)=>Math.exp(-(((x-a)/sx)**2)-(((y-b)/sy)**2));
  for(let i=0;i<cp.count;i++){let x=cp.getX(i)*.123,y=cp.getY(i)*.163,z=cp.getZ(i)*.122;const X=Math.abs(x),f=z>0?ss(0,.05,z):0;x*=1-.18*ss(0,-.16,y);
    let d=G2(X,y,0,-.004,.0165,.027)*.05+G2(X,y,0,-.013,.027,.014)*.02+G2(X,y,.02,-.017,.011,.01)*.01+G2(X,y,.042,.056,.036,.011)*.016-G2(X,y,.045,.03,.026,.017)*.014+G2(X,y,.046,.03,.017,.011)*.009+G2(X,y,.064,-.022,.026,.024)*.014
     +G2(X,y,.026,-.055,.036,.013)*.02+G2(X,y,.02,-.09,.03,.007)*.007+G2(X,y,0,-.128,.036,.02)*.016-G2(X,y,.05,-.058,.012,.03)*.002;
    z+=d*f+(vn(x*90+50,y*90+50)-.5)*.0022*f;const ear=G2(y,z,.012,-.008,.034,.02);if(X>.09)x+=Math.sign(x)*ear*.024;
    cu.setXY(i,.5+x/.36,.5+y/.42);
    const ro=.09,yy=y*Math.cos(ro)-z*Math.sin(ro),zz=y*Math.sin(ro)+z*Math.cos(ro);cp.setXYZ(i,x*Math.cos(.06)-yy*Math.sin(.06)-.012,1.375+yy*Math.cos(.06)+x*Math.sin(.06),-.01+zz)}
  cab.computeVertexNormals();
  malla(cab,M({map:tex(careta),roughness:.52},{off:-.02}),viejo);

  // ---- sombrero de paja toquilla ----
  const paja=tex(pixeles(512,512,(x,y)=>{const k=((x>>3)+(y>>3))%2,s=k?Math.sin((x%8)/8*Math.PI):Math.sin((y%8)/8*Math.PI),n=s*34-20+(fbm(x/40,y/40,512)-.5)*50;return[204+n,176+n,124+n*.8]}),true,true);paja.repeat.set(6,4);
  const perfil=[[0,.106],[.03,.108],[.066,.114],[.088,.106],[.098,.082],[.106,.035],[.112,.002],[.125,-.004],[.16,-.006],[.2,-.002],[.218,.004],[.219,.001],[.2,-.006],[.13,-.009]].map(p=>new THREE.Vector2(...p));
  const som=new THREE.LatheGeometry(new THREE.SplineCurve(perfil).getPoints(70),110);
  const coloca=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const r=Math.hypot(x,z),a=Math.atan2(z,x);z*=1.12;
    if(r<.105&&y>.05)y-=.026*Math.exp(-((x/.022)**2))*ss(.03,.1,y);if(r<.1&&y>.05&&z>.03)x*=1-.16*ss(.03,.1,z);
    if(r>.12){const k=ss(.12,.22,r);y+=k*(Math.cos(a*2)*.02+Math.sin(a*3+1)*.007-.004)}
    const t=-.13,Y=y*Math.cos(t)-z*Math.sin(t),Z=y*Math.sin(t)+z*Math.cos(t),l=.1;p.setXYZ(i,x*Math.cos(l)-Y*Math.sin(l)-.016,1.458+Y*Math.cos(l)+x*Math.sin(l),-.022+Z)}g.computeVertexNormals();return g};
  malla(coloca(som),M({map:paja,normalMap:nTela}),viejo);
  malla(coloca(new THREE.LatheGeometry([[.1125,.004],[.1135,.018],[.108,.036]].map(p=>new THREE.Vector2(...p)),90)),M({color:0x14100f,roughness:.8}),viejo);

  // ---- letrero y carta ----
  const mCart=M({roughness:.9,color:0xffffff}), mCarta=M({roughness:.85});
  const hoja=(w,h,cv,rot,pos)=>{const g=new THREE.PlaneGeometry(w,h,24,24),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,-cv*x*x*6+(vn(x*14+9,y*14+9)-.5)*.009)}g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)));g.translate(...pos);g.computeVertexNormals();return g};
  malla(hoja(.35,.22,.22,[-.09,.02,-.05],[.0,.955,.098]),mCart,viejo);
  const carta=malla(hoja(.185,.25,.12,[-.62,.0,.03],[.0,.742,.345]),mCarta,viejo);carta.visible=false;
  malla(tubo([[-.15,1.06,.075],[-.1,1.14,.03],[-.06,1.2,.01]],[[.0035,.0035],[.0035,.0035]],6,20),mCab,viejo);malla(tubo([[.15,1.045,.075],[.1,1.13,.03],[.05,1.2,.01]],[[.0035,.0035],[.0035,.0035]],6,20),mCab,viejo);
  function letrero(y){mCart.map?.dispose();mCart.map=tex(lienzo(1024,640,(g,w,h)=>{g.fillStyle='#a07a4e';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=9){g.fillStyle=`rgba(60,35,12,${.05+.05*R()})`;g.fillRect(x,0,3,h)}for(let i=0;i<3000;i++){g.fillStyle=R()>.5?'#ffe6b812':'#2a140714';g.fillRect(R()*w,R()*h,RR(2,22),1.5)}
    g.fillStyle='#17100bee';g.textAlign='center';g.save();g.translate(w/2,0);g.rotate(-.015);g.font='150px "Permanent Marker",cursive';g.fillText('AÑO VIEJO',0,235,w*.9);g.font='300px "Permanent Marker",cursive';g.fillText(y,0,530,w*.86);g.restore()}));mCart.needsUpdate=true}
  function escribir(txt){carta.visible=!!txt;if(!txt)return;mCarta.map?.dispose();mCarta.map=tex(lienzo(740,1000,(g,w,h)=>{g.fillStyle='#e6dcc4';g.fillRect(0,0,w,h);for(let i=0;i<2500;i++){g.fillStyle=R()>.5?'#ffffff14':'#6a4a2010';g.fillRect(R()*w,R()*h,RR(1,9),RR(1,3))}
    g.strokeStyle='#5a6a9040';g.lineWidth=2;let s=150,ls;const parte=()=>{g.font=`500 ${s}px Caveat,cursive`;ls=[];for(const par of txt.split('\n')){let l='';for(const p of par.split(/\s+/)){if(l&&g.measureText(l+' '+p).width>w-120){ls.push(l);l=p}else l=l?l+' '+p:p}ls.push(l)}};
    parte();while((ls.length*s*1.05>h-140||ls.some(l=>g.measureText(l).width>w-100))&&s>30){s-=4;parte()}
    for(let y=110+s*.2;y<h-30;y+=s*1.05){g.beginPath();g.moveTo(40,y);g.lineTo(w-40,y);g.stroke()}g.fillStyle='#1b2750';ls.forEach((l,i)=>g.fillText(l,60,104+s*.2+i*s*1.05))}));mCarta.needsUpdate=true}

  // ---- paja que asoma ----
  {const n=520,g=new THREE.BufferGeometry(),P=[],I=[],UV=[];const sitio=[[0,1.23,-.03,.055,0,1,.25],[-.19,.69,.27,.04,.5,0,1],[.19,.69,.27,.04,-.5,0,1],[-.175,.09,.47,.08,0,-.6,.2],[.175,.09,.47,.08,0,-.6,.2],[0,.6,.1,.16,0,.35,1]];
   for(let i=0;i<n;i++){const s=sitio[i%6],a=R()*6.283,r=s[3],o=new V(s[0]+Math.cos(a)*r,s[1]+(s[4]||!s[6]?Math.sin(a)*r:RR(-.02,.02)),s[2]+Math.sin(a)*r*.9);const d=new V(s[4]+Math.cos(a)*.9+RR(-.4,.4),s[5]+RR(-.5,.3),s[6]+Math.sin(a)*.9+RR(-.4,.4)).normalize().multiplyScalar(RR(.03,.085));
     const b=o.clone().add(d),e=new V().crossVectors(d,new V(RR(-1,1),RR(-1,1),RR(-1,1))).normalize().multiplyScalar(.0014),k=P.length/3;for(const p of[o.clone().add(e),o.clone().sub(e),b.clone().add(e),b.clone().sub(e)]){P.push(p.x,Math.max(.006,p.y),p.z);UV.push(R(),R())}I.push(k,k+1,k+2,k+2,k+1,k+3)}
   g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();malla(g,M({color:0xc9a560},{off:-.05,hole:.02}),viejo)}

  // ---- silla ----
  const madera=tex(pixeles(256,512,(x,y)=>{const v=fbm(x/9+vn(x/40,y/90)*3,y/130)*1.2,n=(v-.5)*80+(hash(x,y>>3)-.5)*18;return[92+n,60+n*.75,36+n*.55]}),true,true);
  const mSilla=M({map:madera,roughness:.75},{off:.26,hole:.75,silla:true});
  const palo=(a,b,w,h)=>{const A=new V(...a),B=new V(...b),l=A.distanceTo(B),g=new THREE.BoxGeometry(w,l,h,3,24,3),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+(vn(p.getY(i)*9+a[0]*30+40,3)-.5)*.007,p.getY(i),p.getZ(i));g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),B.clone().sub(A).normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);g.computeVertexNormals();malla(g,mSilla,viejo)};
  for(const s of[-1,1]){palo([s*.235,0,.2],[s*.225,.44,.18],.042,.042);palo([s*.23,0,-.3],[s*.225,.45,-.25],.042,.042);palo([s*.225,.45,-.25],[s*.22,1.2,-.33],.042,.036);palo([s*.23,.2,-.28],[s*.23,.2,.19],.024,.03)}
  palo([-.23,.24,.19],[.23,.24,.19],.024,.03);for(const y of[.72,.92,1.13])palo([-.22,y,-.27-(y-.45)*.085],[.22,y,-.27-(y-.45)*.085],.07,.02);
  for(let i=0;i<5;i++)palo([-.25,.45,-.22+i*.1],[.25,.45,-.22+i*.1],.088,.022);
  viejo.rotation.y=-.16;

  // ---- calle de adoquín hexagonal ----
  const N=1024,cols=6,filas=6,sx=N/cols,sy=N/filas,H=new Float32Array(N*N),tono=new Float32Array(N*N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x/sx*Math.sqrt(3),Y=y/sy*1.5;let d1=9,d2=9,ci=0,cj=0;const r=Math.floor(Y/1.5);
    for(let j=r-1;j<=r+2;j++){const o=(j&1)?.5:0,c=Math.round(X/Math.sqrt(3)-o);for(let i=c-1;i<=c+1;i++){const d=Math.hypot(X-(i+o)*Math.sqrt(3),Y-j*1.5);if(d<d1){d2=d1;d1=d;ci=i;cj=j}else if(d<d2)d2=d}}
    const e=(d2-d1)*.5,id=hash(((ci%cols)+cols)%cols+3,((cj%filas)+filas)%filas+11),n=fbm(x/32,y/32,32),g=hash(x,y);
    H[y*N+x]=ss(.0,.13,e+(n-.5)*.05)*.75+id*.12+n*.32+g*.05;tono[y*N+x]=ss(.01,.09,e)*(.62+id*.38)*(.65+n*.7)*(.9+g*.2)}
  const suT=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(16/(cols*.2252),36/(filas*.195));t.anisotropy=12;return t};
  const sueloMat=new THREE.MeshStandardMaterial({map:suT(tex(pixeles(N,N,(x,y)=>{const t=tono[y*N+x]*104+10;return[t*1.02,t*.99,t*.95]}))),normalMap:suT(tex(normalDe(H,N,N,5),false)),roughnessMap:suT(tex(pixeles(N,N,(x,y)=>{const t=tono[y*N+x],v=(.93-t*.42)*255;return[v,v,v]}),false)),roughness:1});
  sueloMat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR;uniform float uP,uT;'+NOISE).replace('#include <map_fragment>',`#include <map_fragment>
    float man=fb(vec3(vR.xz*.7,1.));diffuseColor.rgb*=.55+.8*man;
    float rr=length((vR.xz-vec2(.0,.2))*vec2(1.,1.1))+(fb(vec3(vR.xz*3.,2.))-.5)*.9;
    float qz=smoothstep(.1,1.3,uP);diffuseColor.rgb*=1.-.9*qz*(1.-smoothstep(.35,1.15,rr));
    float cz=smoothstep(.56,.75,n3(vec3(vR.xz*70.,3.)))*(1.-smoothstep(.4,1.7,rr))*smoothstep(.8,1.7,uP);diffuseColor.rgb+=vec3(.16,.155,.15)*cz;
    float as=smoothstep(.66,.8,n3(vec3(vR.xz*160.,3.))*.7+n3(vec3(vR.xz*7.,8.))*.45)*(1.-smoothstep(.5,1.3,rr))*(1.-qz);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.27,.13),as*.8);`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float br=smoothstep(.8,.9,n3(vec3(vR.xz*78.,5.)))*(1.-smoothstep(.45,1.2,rr))*smoothstep(.6,1.4,uP);totalEmissiveRadiance+=vec3(1.,.24,.04)*br*(1.2+sin(uT*1.7+vR.x*50.+vR.z*31.))*.45;`)};
  const suelo=new THREE.Mesh(new THREE.PlaneGeometry(16,36),sueloMat);suelo.rotation.x=-Math.PI/2;suelo.position.z=-9;suelo.receiveShadow=true;scene.add(suelo);

  // ---- montón de ceniza ----
  const cg=new THREE.CircleGeometry(1,120,0,Math.PI*2);{const g=new THREE.PlaneGeometry(2,2,150,150),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),r=Math.hypot(x,y),n=fbm(x*3+20,y*3+20),m=vn(x*17+60,y*17+60),b=ss(1,.0,r+(n-.5)*.7);p.setXYZ(i,x*.78,b*.17*(.55+n*.9)+(m-.5)*.035*ss(0,.3,b)-.012,-y*.62+.16)}g.computeVertexNormals();cg.copy(g)}
  const mCen=new THREE.MeshStandardMaterial({color:0x26231f,roughness:1,transparent:true});
  mCen.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vR;uniform float uP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;float sube=smoothstep(.7,1.5,uP);transformed.y=mix(-.03,position.y,sube);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR;uniform float uP,uT,uMask;'+NOISE).replace('#include <map_fragment>',`#include <map_fragment>
    float a1=fb(vR*vec3(9.,14.,9.)),a2=n3(vR*75.);diffuseColor.rgb=mix(vec3(.012),vec3(.17,.165,.16),smoothstep(.42,.72,a1*.5+a2*.55));if(vR.y<.004)discard;`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float v1=n3(vR*22.+vec3(uT*.05)),v2=pow(1.-abs(v1*2.-1.),4.),pu=.6+.4*sin(uT*(.7+a1)+a1*40.);float vivo=smoothstep(.7,1.2,uP)*(1.-.62*smoothstep(1.7,2.3,uP));
    float foco=exp(-dot((vR.xz-vec2(0.,.16))*vec2(2.1,2.6),(vR.xz-vec2(0.,.16))*vec2(2.1,2.6)));
    totalEmissiveRadiance+=vec3(1.,.21,.03)*(v2*1.5*pu+smoothstep(.7,.85,a2)*.9*pu)*vivo*foco*smoothstep(.42,.66,a1+foco*.1);`)
    .replace('#include <dithering_fragment>',`#include <dithering_fragment>
    if(uMask>.5)gl_FragColor=vec4(vivo*foco*smoothstep(.5,.62,a1)*.55*(1.-smoothstep(1.55,2.,uP)));`)};
  const ceniza=malla(cg,mCen,viejo);ceniza.castShadow=false;

  // ---- fachadas coloniales ----
  function fachada(z0,zoc){const w=2048,h=1024,m=w/18;let al,em;
    em=lienzo(w,h,g=>{g.fillStyle='#000';g.fillRect(0,0,w,h)});const ge=em.getContext('2d');
    al=lienzo(w,h,g=>{g.fillStyle='#b9b0a1';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){const n=fbm(x/90+z0*40,y/70+3)*.7+fbm(x/14,y/14)*.3;g.fillStyle=`rgba(48,34,22,${clamp((n-.36)*1.1,0,.5)})`;g.fillRect(x,y,4,4)}
      for(let i=0;i<60;i++){const x=R()*w,G=g.createLinearGradient(0,0,0,RR(120,480));G.addColorStop(0,'#2a211a44');G.addColorStop(1,'#2a211a00');g.fillStyle=G;g.fillRect(x,0,RR(4,26),500)}
      g.fillStyle=zoc;g.fillRect(0,h-m*1.05,w,m*1.05);g.fillStyle='#00000030';g.fillRect(0,h-m*1.05,w,5);for(let i=0;i<400;i++){g.fillStyle='#cfc4b412';g.fillRect(R()*w,h-R()*m,RR(3,40),RR(2,12))}
      const vano=(x,y,W,A,luz,puerta)=>{g.fillStyle='#8d8474';g.fillRect(x-14,y-14,W+28,A+(puerta?14:30));g.fillStyle='#1b120b';g.fillRect(x,y,W,A);
        if(luz){const G=ge.createLinearGradient(0,y,0,y+A);G.addColorStop(0,'#ffb765');G.addColorStop(1,'#a4581f');ge.fillStyle=G;ge.fillRect(x+8,y+8,W-16,A-16);ge.fillStyle='#5a260ccc';ge.fillRect(x+8,y+8,W*.17,A-16);ge.fillRect(x+W-8-W*.17,y+8,W*.17,A-16)}
        if(puerta){for(let i=0;i<2;i++)for(let j=0;j<4;j++){g.fillStyle='#4a2c18';g.fillRect(x+8+i*W/2,y+8+j*A/4,W/2-14,A/4-14);g.fillStyle='#2d1a0e';g.fillRect(x+18+i*W/2,y+18+j*A/4,W/2-34,A/4-34)}}
        else for(const c of[g,ge]){c.fillStyle=c===g?'#3f2716':'#000';c.fillRect(x+W/2-4,y,8,A);c.fillRect(x,y+A*.3,W,7);c.fillStyle=c===g?'#0c0a09':'#000';for(let i=1;i<9;i++)c.fillRect(x+i*W/9,y+A*.45,3,A*.55)}};
      [1.2,5.1,9,12.9].forEach((x,i)=>{vano(x*m,h-m*6.9,m*1.15,m*2.2,(i+z0)%2==0,false);if((i+z0)%2)vano(x*m,h-m*2.55,m*1.25,m*2.5,false,true);else vano(x*m,h-m*2.7,m*1.1,m*1.45,i==0,false)});
      [16.2].forEach(x=>vano(x*m,h-m*2.55,m*1.2,m*2.5,false,true))});
    const bump=tex(al,false);return new THREE.MeshStandardMaterial({map:tex(al),bumpMap:bump,bumpScale:2.5,emissiveMap:tex(em),emissive:0xffffff,emissiveIntensity:.85,roughness:.95})}
  const liso=(c,r=.95)=>new THREE.MeshStandardMaterial({color:c,roughness:r}),caja=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.receiveShadow=true;scene.add(o);return o};
  const mVer=liso(0x4a4743),mTeja=liso(0x4a2618),mHier=liso(0x0b0a0a,.6);
  for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(18,9),fachada(s<0?0:1,s<0?'#2f4f78':'#8a5a26'));p.position.set(s*3.9,4.5,-7.2);p.rotation.y=-s*Math.PI/2;p.receiveShadow=true;scene.add(p);
    caja(1.05,.15,26,s*3.38,.075,-5,mVer);caja(.8,.12,18,s*3.6,7.6,-7.2,mTeja);
    for(const z of[-3.4,-11.2]){caja(.6,.07,1.9,s*3.62,3.62,z+(s>0?3.9:0),mHier);for(let i=0;i<13;i++)caja(.018,.8,.018,s*3.34,4.02,z+(s>0?3.9:0)-.9+i*.15,mHier);caja(.035,.035,1.9,s*3.34,4.43,z+(s>0?3.9:0),mHier)}}
  // poste y cables
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.085,.13,9,18),liso(0x55504a));post.position.set(-3.05,4.5,-5.6);scene.add(post);
  const cable=(a,b,c,r,m)=>{const A=new V(...a),B=new V(...b),k=A.clone().lerp(B,.5);k.y-=c;const q=new THREE.QuadraticBezierCurve3(A,k,B);scene.add(new THREE.Mesh(new THREE.TubeGeometry(q,40,r,5),m));return q};
  for(let i=0;i<5;i++)cable([-3.05,6.1+i*.13,-5.6],[3.9,5.6+i*.2,-8-i*.3],.5+i*.13,.012,mHier);
  // foquitos de navidad cruzando la calle
  const col=[0xffb04a,0xff3a22,0xffb04a,0x3f7dff,0xffb04a,0x37c46a],focos=[];
  [[-3.85,4.1,-3.2,3.85,3.75,-4.4,.75],[-3.85,4.4,-8,3.85,4.6,-7.4,.8],[-3.85,4.7,-12.5,3.85,4.4,-12,.7]].forEach((l,j)=>{const q=cable(l.slice(0,3),l.slice(3,6),l[6]*1.6,.008,mHier);for(let i=1;i<20;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.036,12,10),new THREE.MeshBasicMaterial({color:new THREE.Color(col[(i+j)%6]).multiplyScalar(2.1)}));f.position.copy(q.getPoint(i/20));f.position.y-=.05;scene.add(f);focos.push(f)}});

  // ---- ciudad en la ladera, fuera de foco ----
  const ciudad=lienzo(2048,1024,(g,w,h)=>{const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'#04060d');G.addColorStop(.38,'#0a0f1d');G.addColorStop(.56,'#2a2026');G.addColorStop(.7,'#3b2719');G.addColorStop(1,'#120c0a');g.fillStyle=G;g.fillRect(0,0,w,h);
    for(let i=0;i<220;i++){g.fillStyle=`rgba(210,220,255,${R()*.5})`;g.fillRect(R()*w,R()*h*.36,1.6,1.6)}
    const cr=x=>h*(.47-.12*Math.exp(-(((x-w*.4)/(w*.16))**2))-.05*Math.exp(-(((x-w*.53)/(w*.05))**2))-.06*fbm(x/170+3,2)),lo=x=>h*(.6-.05*fbm(x/240+9,5));
    g.fillStyle='#070a12';g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=6)g.lineTo(x,cr(x));g.lineTo(w,h);g.fill();
    const luz=(x,y,r,a)=>{const k=R(),c=k<.62?[255,168,82]:k<.86?[255,214,160]:k<.96?[215,228,255]:[255,96,60];g.fillStyle=`rgba(${c},${a})`;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle=`rgba(${c},${a*.5})`;g.lineWidth=.8;g.stroke()};
    g.globalCompositeOperation='lighter';
    for(let i=0;i<15000;i++){const x=R()*w,t=Math.pow(R(),.7),y0=cr(x)+h*.075,y=lerp(y0,h*.9,t);const d=fbm(x/70+t*3,y/42+7);if(d<.36)continue;luz(x,y+Math.sin(x/50)*5,lerp(1.1,4.4,t)*RR(.7,1.2),RR(.1,.6)*lerp(.55,.75,t))}
    for(let k=0;k<11;k++){let x=R()*w,y=h*.78;const dx=RR(-1.6,1.6);for(let i=0;i<70;i++){y-=4.4*(1-i/110);x+=dx*3+Math.sin(i/6)*2;if(y<cr(x)+h*.07)break;luz(x,y,lerp(3.8,1.3,i/70),.55)}}
    // Panecillo y su Virgen
    g.globalCompositeOperation='source-over';const px=w*.585,py=h*.475;g.fillStyle='#080a10';g.beginPath();g.moveTo(px-190,h*.66);g.bezierCurveTo(px-90,py+22,px-50,py+8,px,py+8);g.bezierCurveTo(px+50,py+8,px+90,py+22,px+190,h*.66);g.fill();
    g.globalCompositeOperation='lighter';for(let i=0;i<150;i++){const a=RR(-1,1);luz(px+a*170,py+50+Math.abs(a)*85+R()*60,RR(1.3,2.8),RR(.15,.5))}
    g.filter='blur(1.6px)';g.translate(px,py+10);g.scale(.62,.62);g.translate(-px,-py-10);g.fillStyle='#8f9096';g.beginPath();g.moveTo(px-5,py+10);g.quadraticCurveTo(px-6,py-16,px-1,py-28);g.lineTo(px+2,py-28);g.quadraticCurveTo(px+7,py-14,px+6,py+10);g.fill();g.beginPath();g.moveTo(px-2,py-18);g.lineTo(px-14,py-31);g.lineTo(px-9,py-12);g.lineTo(px+9,py-12);g.lineTo(px+15,py-29);g.fill();g.filter='none';g.setTransform(1,0,0,1,0,0);
    const s=g.createRadialGradient(px,py-10,0,px,py-10,70);s.addColorStop(0,'#c9d4ff1c');s.addColorStop(1,'#c9d4ff00');g.fillStyle=s;g.fillRect(px-80,py-90,160,160)});
  const cielo=new THREE.Mesh(new THREE.PlaneGeometry(92,46),new THREE.MeshBasicMaterial({map:tex(ciudad),color:new THREE.Color(1.9,1.9,1.9)}));cielo.position.set(0,2.6,-60);scene.add(cielo);
  // la calle baja: borde oscuro
  caja(9,.5,.3,0,-.1,-26.9,liso(0x080808));

  // ---- luces ----
  const cieloL=new THREE.HemisphereLight(0x3b4968,0x1f1610,.9);scene.add(cieloL);const frente=new THREE.PointLight(0xffc99a,7,7,2);frente.position.set(-1.1,1.25,2.6);scene.add(frente);
  const farol=new THREE.SpotLight(0xffc58a,70,16,.62,.75,2);farol.position.set(-2.5,4.6,3.4);farol.target.position.set(.05,.6,0);farol.castShadow=true;farol.shadow.mapSize.set(1024,1024);farol.shadow.bias=-.0006;farol.shadow.normalBias=.012;farol.shadow.radius=4;farol.shadow.camera.near=2;farol.shadow.camera.far=10;scene.add(farol,farol.target);
  const contra=new THREE.PointLight(0x7f9bd8,6,4.5,2);contra.position.set(1.7,2.7,-2.4);scene.add(contra);
  const lejos=new THREE.PointLight(0xffa35a,16,14,2);lejos.position.set(-2.4,4.6,-6.4);scene.add(lejos);
  const f1=new THREE.PointLight(0xff7a26,0,22,2),f2=new THREE.PointLight(0xff9440,0,24,2),f3=new THREE.PointLight(0xff6a1c,0,8,2);f1.position.set(.1,.75,.95);f2.position.set(0,2,.1);f3.position.set(-.35,.25,.9);scene.add(f1,f2,f3);
  return{scene,viejo,farol,contra,frente,cieloL,luces:[f1,f2,f3],letrero,escribir}
}
