// Escena: calle de Quito, monigote y materiales que se queman.
const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.5+n3(p*2.1+3.)*.27+n3(p*4.3+7.)*.15+n3(p*8.7+1.)*.08;}`;

// uMask: 1 = solo combustible. uV: por cada viejo, x, z y avance del fuego.
// Cada viejo trae además uP (avance), uK (derrumbe), uKs (silla), uJ (sacudón) y uI (impactos).
const U = { uMask:{value:0}, uT:{value:0}, uV:{value:[0,0,0,0].map(()=>new THREE.Vector4(0,0,-1,0))} };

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
function arde(mat,{off=0,hole=.16,silla=false}={},Uv){
  const loc={uOff:{value:off},uHole:{value:hole}};
  const vd=`varying vec3 vR;varying float vB;uniform float uP,uK,uKs,uOff;uniform vec2 uJ;${NOISE}`;
  const vb=`
  vR=position; vB=distance(position*vec3(1.,1.,.8),vec3(-.12,.1,.4))*.56+uOff;
  float nk=n3(position*7.);
  ${silla?`float k=uKs; transformed.y=mix(transformed.y,.035+.09*nk*transformed.y,k); transformed.x+=k*(nk-.5)*.5*position.y; transformed.z+=k*(n3(position*5.+9.)-.35)*.6*position.y;`
  :`float k=uK, a=k*1.05*smoothstep(.5,.75,position.y); float ca=cos(a),sa=sin(a); vec2 q=transformed.yz-vec2(.55,-.05);
  transformed.yz=vec2(.55,-.05)+vec2(q.x*ca-q.y*sa,q.x*sa+q.y*ca);
  transformed.x+=k*.16*max(position.y-.5,0.);
  float down=smoothstep(.25,1.,k); transformed.y=mix(transformed.y,.03+.16*nk*min(transformed.y,1.),down); transformed.xz*=1.+.2*down*(nk-.3);`}
  transformed.xz+=uJ*position.y*position.y;`;
  const fd=`varying vec3 vR;varying float vB;uniform float uP,uHole,uMask,uT;uniform vec4 uI[6];${NOISE}`;
  const quema=`
  float q1=fb(vR*9.), q2=fb(vR*31.+4.); float b=uP-vB-(q1-.5)*.34-(q2-.5)*.1;
  for(int i=0;i<6;i++) b=max(b,(uI[i].w-distance(vR,uI[i].xyz)+(q1-.5)*.16+(q2-.5)*.05)*3.2);
  if(b>uHole+q2*.62) discard;`;
  const mk=(m,depth)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,Uv,loc);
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

  // ---- calle de adoquín hexagonal ----
  const N=1024,cols=6,filas=6,sx=N/cols,sy=N/filas,H=new Float32Array(N*N),tono=new Float32Array(N*N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x/sx*Math.sqrt(3),Y=y/sy*1.5;let d1=9,d2=9,ci=0,cj=0;const r=Math.floor(Y/1.5);
    for(let j=r-1;j<=r+2;j++){const o=(j&1)?.5:0,c=Math.round(X/Math.sqrt(3)-o);for(let i=c-1;i<=c+1;i++){const d=Math.hypot(X-(i+o)*Math.sqrt(3),Y-j*1.5);if(d<d1){d2=d1;d1=d;ci=i;cj=j}else if(d<d2)d2=d}}
    const e=(d2-d1)*.5,id=hash(((ci%cols)+cols)%cols+3,((cj%filas)+filas)%filas+11),n=fbm(x/32,y/32,32),g=hash(x,y);
    H[y*N+x]=ss(.0,.13,e+(n-.5)*.05)*.75+id*.12+n*.32+g*.05;tono[y*N+x]=ss(.01,.09,e)*(.62+id*.38)*(.65+n*.7)*(.9+g*.2)}
  const suT=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(16/(cols*.2252),46/(filas*.195));t.anisotropy=12;return t};
  const sueloMat=new THREE.MeshStandardMaterial({map:suT(tex(pixeles(N,N,(x,y)=>{const t=tono[y*N+x]*104+10;return[t*1.02,t*.99,t*.95]}))),normalMap:suT(tex(normalDe(H,N,N,5),false)),roughnessMap:suT(tex(pixeles(N,N,(x,y)=>{const t=tono[y*N+x],v=(.93-t*.42)*255;return[v,v,v]}),false)),roughness:1});
  sueloMat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR;uniform vec4 uV[4];uniform float uT;'+NOISE).replace('#include <map_fragment>',`#include <map_fragment>
    float man=fb(vec3(vR.xz*.7,1.));diffuseColor.rgb*=.55+.8*man;
    float rn=(fb(vec3(vR.xz*3.,2.))-.5)*.9,rr=9.,uP=-1.;
    for(int i=0;i<4;i++){float r=length((vR.xz-uV[i].xy-vec2(0.,.2))*vec2(1.,1.1))+rn+uV[i].w;if(r<rr){rr=r;uP=uV[i].z;}}
    float qz=smoothstep(.1,1.3,uP);diffuseColor.rgb*=1.-.9*qz*(1.-smoothstep(.35,1.15,rr));
    float cz=smoothstep(.56,.75,n3(vec3(vR.xz*70.,3.)))*(1.-smoothstep(.4,1.7,rr))*smoothstep(.8,1.7,uP);diffuseColor.rgb+=vec3(.16,.155,.15)*cz;
    float as=smoothstep(.66,.8,n3(vec3(vR.xz*160.,3.))*.7+n3(vec3(vR.xz*7.,8.))*.45)*(1.-smoothstep(.5,1.3,rr))*(1.-qz);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.27,.13),as*.8);`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float br=smoothstep(.8,.9,n3(vec3(vR.xz*78.,5.)))*(1.-smoothstep(.45,1.2,rr))*smoothstep(.6,1.4,uP);totalEmissiveRadiance+=vec3(1.,.24,.04)*br*(1.2+sin(uT*1.7+vR.x*50.+vR.z*31.))*.45;`)};
  const suelo=new THREE.Mesh(new THREE.PlaneGeometry(16,46),sueloMat);suelo.rotation.x=-Math.PI/2;suelo.position.z=-4;suelo.receiveShadow=true;scene.add(suelo);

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
  for(const s of[-1,1]){const mf=fachada(s<0?0:1,s<0?'#2f4f78':'#8a5a26');
    // la otra mitad de la calle, la que se ve al darse la vuelta
    const p2=new THREE.Mesh(new THREE.PlaneGeometry(18,9),mf);p2.position.set(s*3.9,4.5,10.8);p2.rotation.y=-s*Math.PI/2;scene.add(p2);caja(.8,.12,18,s*3.6,7.6,10.8,mTeja);if(s>0){const p3=new THREE.Mesh(new THREE.PlaneGeometry(18,9),mf);p3.position.set(1.5,4.5,18.9);p3.rotation.y=Math.PI;scene.add(p3)}
    const p=new THREE.Mesh(new THREE.PlaneGeometry(18,9),mf);p.position.set(s*3.9,4.5,-7.2);p.rotation.y=-s*Math.PI/2;p.receiveShadow=true;scene.add(p);
    caja(1.05,.15,45,s*3.38,.075,-4,mVer);caja(.8,.12,18,s*3.6,7.6,-7.2,mTeja);
    for(const z of[-3.4,-11.2]){caja(.6,.07,1.9,s*3.62,3.62,z+(s>0?3.9:0),mHier);for(let i=0;i<13;i++)caja(.018,.8,.018,s*3.34,4.02,z+(s>0?3.9:0)-.9+i*.15,mHier);caja(.035,.035,1.9,s*3.34,4.43,z+(s>0?3.9:0),mHier)}}
  // poste y cables
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.085,.13,9,18),liso(0x55504a));post.position.set(-3.05,4.5,-5.6);scene.add(post);
  const cable=(a,b,c,r,m)=>{const A=new V(...a),B=new V(...b),k=A.clone().lerp(B,.5);k.y-=c;const q=new THREE.QuadraticBezierCurve3(A,k,B);scene.add(new THREE.Mesh(new THREE.TubeGeometry(q,40,r,5),m));return q};
  for(let i=0;i<5;i++)cable([-3.05,6.1+i*.13,-5.6],[3.9,5.6+i*.2,-8-i*.3],.5+i*.13,.012,mHier);
  // foquitos de navidad cruzando la calle
  const col=[0xffb04a,0xff3a22,0xffb04a,0x3f7dff,0xffb04a,0x37c46a],focos=[];
  [[-3.85,4.1,-3.2,3.85,3.75,-4.4,.75],[-3.85,4.4,-8,3.85,4.6,-7.4,.8],[-3.85,4.7,-12.5,3.85,4.4,-12,.7],[-3.85,4.1,5.6,3.85,4.3,6.4,.7],[-3.85,4.5,11,3.85,4.2,10.4,.8]].forEach((l,j)=>{const q=cable(l.slice(0,3),l.slice(3,6),l[6]*1.6,.008,mHier);for(let i=1;i<20;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.036,12,10),new THREE.MeshBasicMaterial({color:new THREE.Color(col[(i+j)%6]).multiplyScalar(2.1)}));f.position.copy(q.getPoint(i/20));f.position.y-=.05;scene.add(f);focos.push(f)}});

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
  const cielo=new THREE.Mesh(new THREE.PlaneGeometry(92,46),new THREE.MeshBasicMaterial({map:tex(ciudad),color:new THREE.Color(1.9,1.9,1.9)}));cielo.position.set(0,2.6,-60);scene.add(cielo);const cielo2=cielo.clone();cielo2.position.set(0,12,60);cielo2.rotation.y=Math.PI;scene.add(cielo2);
  // la calle baja: borde oscuro
  caja(9,.5,.3,0,-.1,-26.9,liso(0x080808));

  // ---- luces ----
  const cieloL=new THREE.HemisphereLight(0x3b4968,0x1f1610,.9);scene.add(cieloL);const frente=new THREE.PointLight(0xffc99a,7,7,2);frente.position.set(-1.1,1.25,2.6);scene.add(frente);
  const farol=new THREE.SpotLight(0xffc58a,70,16,.62,.75,2);farol.position.set(-2.5,4.6,3.4);farol.target.position.set(.05,.6,0);farol.castShadow=true;farol.shadow.mapSize.set(1024,1024);farol.shadow.bias=-.0006;farol.shadow.normalBias=.012;farol.shadow.radius=4;farol.shadow.camera.near=2;farol.shadow.camera.far=10;scene.add(farol,farol.target);
  const contra=new THREE.PointLight(0x7f9bd8,6,4.5,2);contra.position.set(1.7,2.7,-2.4);scene.add(contra);
  const lejos=new THREE.PointLight(0xffa35a,16,14,2);lejos.position.set(-2.4,4.6,-6.4);scene.add(lejos);
  const f1=new THREE.PointLight(0xff7a26,0,22,2),f2=new THREE.PointLight(0xff9440,0,24,2),f3=new THREE.PointLight(0xff6a1c,0,8,2);f1.position.set(.1,.75,.95);f2.position.set(0,2,.1);f3.position.set(-.35,.25,.9);scene.add(f1,f2,f3);
  // ---- la fila de viejos ----
  const viejos=[];
  function acomodar(){const n=viejos.length;viejos.forEach((v,i)=>{const x=(i-(n-1)/2)*.92;v.g.position.set(x,0,n>2&&i%2?-.12:0);v.g.rotation.y=n==1?-.16:-x*.2-.04});U.uV.value.forEach((u,i)=>{const v=viejos[i];v?u.set(v.g.position.x,v.g.position.z,-1,0):u.set(0,0,-1,99)})}
  function poner(i,tipo){const n=crearViejo(tipo);viejos[i]?.soltar();viejos[i]=n;viejo.add(n.g);acomodar();return n}
  function quitar(i){viejos[i].soltar();viejos.splice(i,1);acomodar()}
  return{scene,viejo,viejos,poner,quitar,farol,contra,frente,cieloL,lejos,luces:[f1,f2,f3]}
}
