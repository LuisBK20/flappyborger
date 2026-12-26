// Pólvora: petardos, camaretas, ristras, volcanes y voladores.
// segundos de fuego que adelanta cada cosa; un petardo da 2, una camareta 5, una ristra 8, un volcán 5
const COMBUSTIBLE={ropa:9,lena:7};
function crearPolvora(E,Fu,calma,alimentar){
  const {scene,viejos}=E,r=Math.random,az=(a,b)=>a+(b-a)*r();
  const N=1800,pos=new Float32Array(N*3).fill(-99),col=new Float32Array(N*3),ps=[...Array(N)].map(()=>({v:0}));let cur=0;
  const G=Fu.pts(pos,col,.034,Fu.punto([[0,'#fff'],[.3,'#fff'],[1,'#0000']]));
  const chispa=(x,y,z,a,b,c,v,k,g=5,fr=1.2)=>{Object.assign(ps[cur],{v,m:v,x,y,z,a,b,c,k,g,fr});cur=(cur+1)%N};
  // papel reventado
  const NP=260,im=new THREE.InstancedMesh(new THREE.PlaneGeometry(.022,.03),new THREE.MeshStandardMaterial({roughness:.9,side:THREE.DoubleSide}),NP),pp=[...Array(NP)].map((_,i)=>{im.setColorAt(i,new THREE.Color([0xb3201c,0xcfc2a4,0x8a5a2c,0xb3201c][i%4]));return{x:0,y:-9,z:0,a:0,b:0,c:0,q:r()*6,w:0,s:1}});let cp=0;im.frustumCulled=false;scene.add(im);const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Eu=new THREE.Euler(),S=V3(),O=V3();
  const papelito=(x,y,z,f)=>{const p=pp[cp];cp=(cp+1)%NP;const a=r()*6.28,v=f*az(.6,2.6);Object.assign(p,{x,y,z,a:Math.cos(a)*v,b:az(.6,2.8)*f,c:Math.sin(a)*v,w:az(-14,14),s:az(.5,1.3)})};
  const luz=new THREE.PointLight(0xffd9a0,0,26,2);scene.add(luz);let fl=0,oro=0;
  const brillo=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:Fu.punto([[0,'#fff'],[.12,'#fff8'],[.4,'#fff2'],[1,'#0000']]),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0}));brillo.renderOrder=7;scene.add(brillo);let bf=0,bs=1;
  const cosas=[],luego=[];let sacudon=0;
  const mk=(rad,h,c)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,h,14),new THREE.MeshStandardMaterial({color:c,roughness:.8}));m.castShadow=false;scene.add(m);return m};
  const cerca=p=>{let k=null,d=9;for(const v of viejos){const q=Math.abs(v.g.position.x-p.x);if(q<d){d=q;k=v}}return d<.62?k:null};

  function reventar(p,f){alimentar(f<.3?.4:f*5);const n=(f*150)|0;for(let i=0;i<n;i++){const a=r()*6.283,b=Math.acos(2*r()-1),v=az(1,6)*(.6+f*.6);chispa(p.x,p.y,p.z,Math.cos(a)*Math.sin(b)*v,Math.cos(b)*v+.8,Math.sin(a)*Math.sin(b)*v,az(.25,.95),[5,az(1.6,3.4),az(.3,1.3)],6,2.2)}
    for(let i=0;i<f*46;i++)papelito(p.x,p.y,p.z,.5+f*.7);
    luz.position.set(p.x,p.y+.15,p.z+.5);luz.color.set(0xffe2b8);fl=Math.max(fl,(calma?12:46)*f);brillo.position.set(p.x,p.y,p.z+.1);bf=calma?.6:3.2*f;bs=.7+f*1.5;
    sacudon=Math.max(sacudon,f);Fu.soplo(p.x,p.y,.16+f*.22,.55+f*.8,p.z);Sonido.trueno(f,clamp(p.x/2,-1,1));
    const v=cerca(p);if(v&&p.y<1.75){const l=v.g.worldToLocal(p.clone());l.z=Math.min(l.z,.35);v.U.uI.value[v.nI++%6].set(l.x,l.y,l.z,.035+f*.09);v.vel.x+=(l.x>0?-1:1)*f*1.1+az(-.3,.3);v.vel.y-=f*1.3;
      if(v.U.uP.value>1)for(let i=0;i<f*70;i++)chispa(p.x+az(-.3,.3),.08,p.z-az(0,.3),az(-1,1),az(1,3.6),az(-1,1),az(.8,2),[3,.55,.08],1.6,.8)}}

  function lanzar(tipo,q,cam){const n=viejos.length,v=viejos[(r()*n)|0];
    const p=q?q.clone():V3(v.g.position.x+az(-.24,.24),v.U.uK.value>.5?.12:az(.35,1.25),.3);p.y=clamp(p.y,.05,1.9);
    if(tipo=='volador'){const x=clamp(q?q.x*1.8:az(-2.2,2.2),-2.6,2.6),m=mk(.02,.3,0xb3201c);Sonido.silbo(1.15);cosas.push({t:0,k:'volador',m,x,y1:az(4.1,5.1),z:-7});return}
    if(tipo=='volcan'){p.y=.05;p.z=.95;const m=new THREE.Mesh(new THREE.ConeGeometry(.055,.14,18,1,true),new THREE.MeshStandardMaterial({color:0x24407c,roughness:.7,side:THREE.DoubleSide}));scene.add(m);m.position.set(p.x,.07,p.z);Sonido.fosforo();luego.push({t:.6,f(){Sonido.siseo(8)}});cosas.push({t:-.6,k:'volcan',m,p});return}
    if(tipo=='ropa'||tipo=='lena'){let m;if(tipo=='lena'){m=mk(.045,.42,0x8a6238);m.material.dispose();m.material=new THREE.MeshLambertMaterial({map:madera()});p.set(p.x+az(-.1,.1),.06,az(.5,.75))}
      else{const g=new THREE.IcosahedronGeometry(.13,4),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=.7+.7*vn(x*22+40,y*22+z*17+40);a.setXYZ(i,x*k*1.3,y*k*.75,z*k)}g.computeVertexNormals();m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:[jean(),cuadros(),tela(150,128,60,26)][(r()*3)|0]}));scene.add(m);if(v.U.uK.value>.4||p.y<.4)p.set(p.x,.12,.35);else p.set(p.x,.74,.36)}
      cosas.push({t:0,k:tipo,m,o:cam.localToWorld(V3(.35,-.42,-.9)),p,d:.8,gx:az(3,6),gz:tipo=='lena'?1.5:az(-5,5)});return}
    if(tipo=='ristra'){p.y=.03;p.z=.75}
    const m=tipo=='camareta'?mk(.032,.11,0xa8814f):mk(.012,.055,0xb3201c),o=cam.localToWorld(V3(.35,-.42,-.9));
    cosas.push({t:0,k:tipo,m,o,p,d:.62+o.distanceTo(p)*.03,gx:az(8,16),gz:az(-9,9)})}

  // brasas que escriben un nombre en el aire
  const NL=1500,lp=new Float32Array(NL*3).fill(-99),lc=new Float32Array(NL*3),lt=[];let lT=-1;
  const LG=Fu.pts(lp,lc,.03,Fu.punto([[0,'#fff'],[.35,'#fff'],[1,'#0000']]));
  function letras(txt,ancho){const c=document.createElement('canvas');c.width=900;c.height=260;const g=c.getContext('2d',{willReadFrequently:true});let s=230;do g.font=`700 ${s-=6}px Alegreya,Georgia,serif`;while(g.measureText(txt).width>860&&s>40);g.textAlign='center';g.fillText(txt,450,130+s*.33);
    const d=g.getImageData(0,0,900,260).data,q=[];for(let y=0;y<260;y+=2)for(let x=0;x<900;x+=2)if(d[(y*900+x)*4+3]>128)q.push([x,y]);const tw=g.measureText(txt).width,k=Math.min(ancho/tw,.62/s);lt.length=0;
    for(let i=0;i<NL;i++){const[x,y]=q[(r()*q.length)|0]||[450,130];lt.push({x:-(x-450)*k,y:1.42-(y-130)*k,z:az(-.03,.03),a:az(-.9,.9),b:az(-.2,.35),d:r()*1.3,f:r()*6.3,s:az(-.5,.5),v:az(.5,1.6)})}lT=0;Sonido.siseo(2.4,.05)}
  function moverLetras(dt,t){if(lT<0)return;lT+=dt;for(let i=0;i<NL;i++){const p=lt[i],u=ss(p.d,p.d+1.5,lT),w=Math.max(0,lT-5.2-p.d*.5),j=i*3,o=(1-u)*Math.sin(u*5+p.f)*.35;
      lp[j]=lerp(p.a,p.x,u)+o+w*(p.s+.3*Math.sin(t*2+p.f));lp[j+1]=lerp(.08,p.y,u)+w*p.v+.006*Math.sin(t*5+p.f);lp[j+2]=lerp(p.b,p.z,u)+w*p.s*.4;
      const b=ss(p.d,p.d+.3,lT)*Math.max(0,1-w/1.9)*(1.9+1.1*Math.sin(t*9+p.f*3));lc[j]=b;lc[j+1]=b*.36;lc[j+2]=b*.07}
    if(lT>8.2){lT=-1;lp.fill(-99)}LG.geometry.attributes.position.needsUpdate=LG.geometry.attributes.color.needsUpdate=true}

  function mover(dt,t,ritmo=1){oro=0;moverLetras(dt,t);
    for(let i=luego.length;i--;){const l=luego[i];if((l.t-=dt)<=0){luego.splice(i,1);l.f()}}
    for(let i=cosas.length;i--;){const c=cosas[i];c.t+=dt;const m=c.m;let fin=false;
      if(c.k=='volador'){const u=clamp(c.t/1.15),y=c.y1*(1-(1-u)**1.8);m.position.set(c.x+Math.sin(u*9)*.05,y+.1,c.z);for(let j=0;j<4;j++)chispa(m.position.x,y,c.z,az(-.25,.25),az(-1.6,-.3),az(-.25,.25),az(.3,.8),[4,2,.6],1);
        if(u>=1){fin=true;const k=[[5,3,1.1],[5,.9,.5],[1.3,2.2,5],[1.5,4.6,2],[5,4.2,3.4]][(r()*5)|0];for(let j=0;j<190;j++){const a=r()*6.283,b=Math.acos(2*r()-1),v=3.4*Math.pow(r(),.25);chispa(c.x,y,c.z,Math.cos(a)*Math.sin(b)*v,Math.cos(b)*v,Math.sin(a)*Math.sin(b)*v,az(1.2,2.4),k,1.1,1.1)}luz.position.set(c.x,y-.4,c.z+1);luz.color.setRGB(k[0]/5,k[1]/5,k[2]/5);fl=calma?30:95;Sonido.trueno(.6,c.x/3)}}
      else if(c.k=='volcan'){if(c.t>0){alimentar(dt*.6);const f=ss(0,1,c.t)*(1-ss(7.2,8.2,c.t));oro=Math.max(oro,f);luz.position.set(c.p.x,1,c.p.z+.7);luz.color.set(0xffc163);for(let j=0;j<dt*430*f;j++){const a=r()*6.283,w=r()*.55;chispa(c.p.x,.15,c.p.z,Math.cos(a)*w,az(2.6,4.6)*f,Math.sin(a)*w,az(.6,1.25),[5,az(2.4,3.6),az(.6,1.8)],5.4,.4)}}if(c.t>8.6)fin=true}
      else if(c.k=='ropa'||c.k=='lena'){const u=c.t/c.d,le=c.k=='lena',D=le?16:7;if(u<1){m.position.lerpVectors(c.o,c.p,u);m.position.y+=1.5*u*(1-u);m.rotation.set(c.t*c.gx,0,c.t*c.gz)}
        else{const e=c.t-c.d;if(!c.ya){c.ya=1;m.position.copy(c.p);if(le)m.rotation.set(0,az(-.7,.7),Math.PI/2);Sonido.pisada(.8);alimentar(COMBUSTIBLE[c.k]);for(let j=0;j<70;j++)chispa(c.p.x+az(-.2,.2),c.p.y,c.p.z+az(-.1,.2),az(-.9,.9),az(.8,3.2),az(-.6,.6),az(.7,1.8),[4,.9,.1],1.4,.8)}
          const q=ss(0,.9,e)*(1-ss(D*.55,D,e));if(q>.02)Fu.soplo(c.p.x+az(-.08,.08),c.p.y+.05,le?.12:.17,dt*(le?3:5)*q,c.p.z);m.material.color.setScalar(.6-.56*ss(.2,D*.35,e));m.material.emissive.setRGB(1,.2,.02).multiplyScalar(.22*q);m.scale.setScalar(1-(le?.55:.8)*ss(D*.4,D,e));m.position.y=c.p.y*(1-ss(D*.3,D*.7,e))+.03;if(e>D)fin=true}}
      else{const u=c.t/c.d;if(u<1){m.position.lerpVectors(c.o,c.p,u);m.position.y+=1.1*u*(1-u)*2;m.rotation.set(c.t*c.gx,0,c.t*c.gz);chispa(m.position.x,m.position.y,m.position.z,az(-.3,.3),az(-.2,.5),az(-.3,.3),az(.1,.3),[5,3,1.1],2)}
        else{const e=c.t-c.d,suelo=Math.max(.04,c.p.y-4.9*e*e);if(c.k!='petardo')m.position.y=suelo;chispa(m.position.x,m.position.y+.04,m.position.z,az(-.4,.4),az(0,.8),az(-.4,.4),az(.1,.3),[5,3,1.1],2);
          if(c.k=='petardo'&&e>.1){reventar(m.position.clone(),.42);fin=true}
          else if(c.k=='camareta'&&e>.3){reventar(m.position.clone(),1);fin=true}
          else if(c.k=='ristra'){fin=true;for(let j=0;j<20;j++)luego.push({t:.1+j*az(.06,.1),f(){reventar(V3(c.p.x+az(-.45,.45),az(.03,.12),c.p.z+az(-.2,.25)),az(.1,.24))}})}}}
      if(fin){scene.remove(m);m.geometry.dispose();m.material.dispose();cosas.splice(i,1)}}
    for(let i=0;i<N;i++){const s=ps[i];if(s.v>0){s.v-=dt;const f=1-Math.min(.9,s.fr*dt);s.a*=f;s.c*=f;s.b=s.b*f-s.g*dt;s.x+=s.a*dt;s.y+=s.b*dt;s.z+=s.c*dt;if(s.y<.02){s.y=.02;s.b*=-.35;s.a*=.6;s.c*=.6}const l=Math.max(0,s.v/s.m),b=l*l;pos[i*3]=s.x;pos[i*3+1]=s.v>0?s.y:-99;pos[i*3+2]=s.z;col[i*3]=s.k[0]*b;col[i*3+1]=s.k[1]*b*(.4+.6*l);col[i*3+2]=s.k[2]*b*l}}
    G.geometry.attributes.position.needsUpdate=G.geometry.attributes.color.needsUpdate=true;
    pp.forEach((p,i)=>{if(p.y>.012){p.a*=1-dt*2;p.c*=1-dt*2;p.b=Math.max(-1.1,p.b*(1-dt*1.5)-dt*3.4);p.x+=p.a*dt;p.y+=p.b*dt;p.z+=p.c*dt;p.q+=p.w*dt;if(p.y<=.012){p.y=.012}}
      Eu.set(p.y>.012?p.q:-1.57,p.q*.7,p.y>.012?p.q*.4:0);M.compose(O.set(p.x,p.y,p.z),Q.setFromEuler(Eu),S.setScalar(p.s));im.setMatrixAt(i,M)});im.instanceMatrix.needsUpdate=true;
    fl*=Math.exp(-dt*9);luz.intensity=fl+oro*(9+3*Math.sin(t*31)+2*Math.sin(t*47));bf*=Math.exp(-dt*14);brillo.scale.setScalar(bs);brillo.material.color.setRGB(bf,bf*.8,bf*.5);sacudon*=Math.exp(-dt*5);
    for(const v of viejos){const j=v.U.uJ.value;v.vel.x+=(-j.x*160-v.vel.x*7)*dt;v.vel.y+=(-j.y*160-v.vel.y*7)*dt;j.x+=v.vel.x*dt;j.y+=v.vel.y*dt;if(v.U.uP.value>-1)for(const q of v.U.uI.value)if(q.w>0)q.w=Math.min(.42,q.w+dt*.011*ritmo)}}
  function limpiar(){lT=-1;lp.fill(-99);LG.geometry.attributes.position.needsUpdate=true;cosas.forEach(c=>scene.remove(c.m));cosas.length=luego.length=0;ps.forEach((s,i)=>{s.v=0;pos[i*3+1]=-99});pp.forEach(p=>p.y=-9);fl=bf=sacudon=0}
  function estallido(x,z){for(let i=0;i<170;i++)chispa(x+az(-.6,.6),.08,z+az(-.4,.5),az(-.7,.7),az(1,3.8),az(-.9,.5),az(.9,2.2),[4,.8,.1],1.5,.7)}
  return{letras,lanzar,mover,limpiar,estallido,get sacudon(){return sacudon}}
}
