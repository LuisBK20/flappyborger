// Fuego: simulación de fluido (flotabilidad, vorticidad, presión) alimentada por las zonas que arden de verdad.
function crearFuego(renderer,escena){
  const {scene,viejo}=escena, DW=5,DH=4.4,DY=-.12;
  const rt=(w,h,t=THREE.HalfFloatType)=>new THREE.WebGLRenderTarget(w,h,{type:t,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});
  const VW=212,VH=186,TW=588,TH=518;
  let v0=rt(VW,VH),v1=rt(VW,VH),p0=rt(VW,VH),p1=rt(VW,VH),t0=rt(TW,TH),t1=rt(TW,TH);const cu=rt(VW,VH),dv=rt(VW,VH);
  const mask=new THREE.WebGLRenderTarget(294,259,{type:THREE.HalfFloatType});
  const oc=new THREE.OrthographicCamera(-DW/2,DW/2,DY+DH,DY,.1,12);oc.position.z=6;
  const fsS=new THREE.Scene(),fsC=new THREE.Camera(),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));quad.frustumCulled=false;fsS.add(quad);
  const mat=(f,u)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false});
  const pasa=(m,o)=>{quad.material=m;renderer.setRenderTarget(o);renderer.render(fsS,fsC)};
  const px=`const vec2 e=vec2(1./${VW}.,1./${VH}.);const vec2 D=vec2(${DW},${DH});`;
  const S=(...k)=>Object.fromEntries(k.map(n=>[n,{value:null}])),N=(o)=>Object.fromEntries(Object.entries(o).map(([k,x])=>[k,{value:x}]));
  const mCurl=mat(px+'uniform sampler2D V;void main(){float c=texture2D(V,v+vec2(e.x,0.)).y-texture2D(V,v-vec2(e.x,0.)).y-texture2D(V,v+vec2(0.,e.y)).x+texture2D(V,v-vec2(0.,e.y)).x;gl_FragColor=vec4(c);}',S('V'));
  const mVel=mat(px+NOISE+`uniform sampler2D V,T,C,M;uniform float dt,t,viento;uniform vec4 bo[6];void main(){
    vec2 a=v-texture2D(V,v).xy*dt/D;vec2 u=texture2D(V,a).xy;float h=texture2D(T,v).x;
    float l=abs(texture2D(C,v-vec2(e.x,0.)).x),r=abs(texture2D(C,v+vec2(e.x,0.)).x),b=abs(texture2D(C,v-vec2(0.,e.y)).x),q=abs(texture2D(C,v+vec2(0.,e.y)).x),c=texture2D(C,v).x;
    vec2 g=vec2(q-b,l-r);g/=length(g)+1e-3;u+=g*c*vec2(1.,1.)*dt*9.;
    u.y+=dt*h*9.5;vec2 w=v*D;
    u+=dt*min(h*2.,1.)*13.*vec2(n3(vec3(w*vec2(3.2,2.),t*1.9))-.5,n3(vec3(w*3.+20.,t*2.1))-.5);
    u.x+=dt*(viento*.8*v.y+(n3(vec3(w*6.,t*4.))-.5)*4.*min(h*2.,1.));
    for(int i=0;i<6;i++){vec2 q=w-bo[i].xy;float r=length(q)+.02;u+=q/r*bo[i].w*exp(-r*r/(bo[i].z*bo[i].z))*5.;}
    u*=1.-dt*.85;float bd=smoothstep(0.,.06,v.x)*smoothstep(1.,.94,v.x);u.x*=bd;if(v.y<.03)u.y=max(u.y,0.);
    gl_FragColor=vec4(clamp(u,-7.,7.),0.,1.);}`,{...S('V','T','C','M'),...N({dt:.016,t:0,viento:0}),bo:{value:null}});
  const mDiv=mat(px+'uniform sampler2D V,M;void main(){float d=(texture2D(V,v+vec2(e.x,0.)).x-texture2D(V,v-vec2(e.x,0.)).x+texture2D(V,v+vec2(0.,e.y)).y-texture2D(V,v-vec2(0.,e.y)).y)*.5;gl_FragColor=vec4(d-.035*texture2D(M,v).x);}',S('V','M'));
  const mPre=mat(px+'uniform sampler2D P,Q;void main(){float s=texture2D(P,v+vec2(e.x,0.)).x+texture2D(P,v-vec2(e.x,0.)).x+texture2D(P,v+vec2(0.,e.y)).x+texture2D(P,v-vec2(0.,e.y)).x;gl_FragColor=vec4((s-texture2D(Q,v).x)*.25)*step(v.y,.995);}',S('P','Q'));
  const mGra=mat(px+'uniform sampler2D P,V;void main(){vec2 u=texture2D(V,v).xy-.5*vec2(texture2D(P,v+vec2(e.x,0.)).x-texture2D(P,v-vec2(e.x,0.)).x,texture2D(P,v+vec2(0.,e.y)).x-texture2D(P,v-vec2(0.,e.y)).x);gl_FragColor=vec4(u,0.,1.);}',S('P','V'));
  const mCal=mat(px+NOISE+`uniform sampler2D V,T,M;uniform float dt,t;uniform vec3 pi[4];uniform vec4 bo[6];void main(){
    vec2 a=v-texture2D(V,v).xy*dt/D;a=v-texture2D(V,(v+a)*.5).xy*dt/D;vec4 c=texture2D(T,a);vec2 w=v*D;
    float n=n3(vec3(w.x*7.,w.y*4.-t*3.5,t*1.6))*.6+n3(vec3(w.x*17.,w.y*9.-t*6.,t*2.4))*.4;
    float h=c.x;h-=dt*(.2+.62*h*h+1.05*(1.-n)*smoothstep(.0,.6,h));h=max(h,0.);
    float f=texture2D(M,v).x*smoothstep(.4,.7,n);
    for(int i=0;i<4;i++){vec2 q=(w-pi[i].xy)*vec2(1.,.6);f=max(f,pi[i].z*exp(-dot(q,q)*1500.));}
    float bh=0.;for(int i=0;i<6;i++){vec2 q=w-bo[i].xy;bh+=bo[i].w*exp(-dot(q,q)/(bo[i].z*bo[i].z)*2.5)*(.4+n);}h+=bh*.9;
    h=min(h+dt*f*15.,1.3);
    float s=c.y*(1.-dt*.32)+dt*(smoothstep(.02,.25,c.x)*(1.-smoothstep(.3,.7,c.x))*1.1+f*.25)+bh*.9;
    float bd=smoothstep(0.,.05,v.x)*smoothstep(1.,.95,v.x)*smoothstep(1.,.86,v.y);
    gl_FragColor=vec4(h*bd,s*bd,0.,1.);}`,{...S('V','T','M'),...N({dt:.016,t:0}),pi:{value:[0,0,0,0].map(()=>new THREE.Vector3())},bo:{value:null}});

  // planos de llama: uno detrás/entre el cuerpo y otro delante
  const plano=(z,fuerza,esc,des)=>{const m=new THREE.ShaderMaterial({uniforms:{T:{value:null},t:U.uT,F:{value:fuerza},E:{value:esc},O:{value:des},L:{value:0}},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 v;uniform sampler2D T;uniform float t,F,E,O,L;'+NOISE+`void main(){
      vec2 u=vec2((v.x-.5)*E+.5+O,v.y);vec2 w=v*vec2(${DW},${DH});
      vec2 d=vec2(n3(vec3(w.x*13.,w.y*6.-t*5.,t*1.3))-.5,n3(vec3(w.x*11.+9.,w.y*6.-t*5.,t*1.1))-.5);u+=d*vec2(.012,.02)*smoothstep(.02,.3,v.y);
      vec4 c=texture2D(T,u);float h=c.x;
      float fi=n3(vec3(w.x*24.+d.x*5.,w.y*5.-t*7.,t*1.5));h*=.78+.44*fi;
      float k=F<.9?smoothstep(.3,1.15,h)*smoothstep(.25,.7,n3(vec3(w.x*5.,w.y*2.2-t*3.2,t*.9))):smoothstep(.03,.62,h);
      vec3 col=mix(vec3(.75,.085,.006),vec3(1.,.25,.028),smoothstep(.05,.5,h));col=mix(col,vec3(1.,.47,.12),smoothstep(.55,1.25,h));
      float I=k*k*(.16+.78*smoothstep(.3,1.25,h))*(.35+1.15*fi*fi+.35*n3(vec3(w.x*6.,w.y*2.4-t*4.,t)));
      float s=clamp(c.y*.42,0.,.62)*smoothstep(0.,.2,v.x)*smoothstep(1.,.8,v.x);if(F<.9)s*=.3;
      vec3 hu=vec3(.022,.02,.02)+vec3(.13,.06,.025)*L*exp(-v.y*2.6);
      gl_FragColor=vec4(col*I*F+hu*s*F,clamp(s*.62*F+k*.24*F,0.,.9));}`});
    const o=new THREE.Mesh(new THREE.PlaneGeometry(DW,DH),m);o.position.set(0,DY+DH/2,z);o.userData.z=z;o.renderOrder=z>0?5:3;o.frustumCulled=false;scene.add(o);return o};
  const llamas=[plano(-.12,1,1,0),plano(.62,.6,1.06,.006)];

  // chispas
  const NC=420,cp=new Float32Array(NC*3),cc=new Float32Array(NC*3),ch=[...Array(NC)].map(()=>({v:0,m:1,x:0,y:-9,z:0,a:0,b:0,c:0}));
  const punto=g=>{const c=lienzo(64,64,x=>{const G=x.createRadialGradient(32,32,0,32,32,32);g.forEach(([a,b])=>G.addColorStop(a,b));x.fillStyle=G;x.fillRect(0,0,64,64)});return new THREE.CanvasTexture(c)};
  const pts=(p,c,s,t)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));const o=new THREE.Points(g,new THREE.PointsMaterial({size:s,map:t,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));o.frustumCulled=false;o.renderOrder=6;scene.add(o);return o};
  const chG=pts(cp,cc,.022,punto([[0,'#fff'],[.25,'#fff'],[1,'#0000']]));let deuda=0;
  function chispas(dt,t,F,an=0){deuda+=dt*F*46*(1+an*.5);for(let i=0;i<NC;i++){const s=ch[i];if(s.v<=0){if(deuda>1){deuda--;s.v=s.m=1+Math.random()*3;s.x=(Math.random()-.5)*(.6+an);s.y=.15+Math.random()*(escena.viejos[0].U.uK.value>.5?.2:1);s.z=(Math.random()-.4)*.5;s.a=(Math.random()-.5)*.6;s.b=.9+Math.random()*1.7;s.c=(Math.random()-.5)*.5}else{s.y=-9}}
      else{s.v-=dt;const k=Math.sin(s.y*3+t*2+i),q=Math.cos(s.y*2.3-t*1.6+i*2);s.a+=k*dt*2.2;s.c+=q*dt*1.4;s.a*=1-dt*.7;s.c*=1-dt*.7;s.b*=1-dt*.2;s.x+=s.a*dt;s.y+=s.b*dt;s.z+=s.c*dt}
      const l=Math.max(0,s.v/s.m),b=l*(3+2*Math.sin(t*20+i*7));cp.set([s.x,s.y,s.z],i*3);cc.set([b,b*(.18+.3*l),b*.05*l],i*3)}
    chG.geometry.attributes.position.needsUpdate=chG.geometry.attributes.color.needsUpdate=true}

  // fuegos artificiales sobre la ciudad
  const NA=1500,ap=new Float32Array(NA*3).fill(-999),ac=new Float32Array(NA*3),af=[...Array(NA)].map(()=>({v:0}));let cur=0,prox=2;
  const aG=pts(ap,ac,.62,punto([[0,'#fff'],[.45,'#ccc'],[.62,'#777'],[1,'#0000']]));
  const pal=[[1,.72,.36],[1,.25,.16],[.35,.55,1],[1,.9,.7],[.4,.9,.5],[1,.4,.7]];
  function cohete(on){const x=RR2(-17,17),y=RR2(10,17),z=-52,c=pal[Math.random()*6|0],n=60+Math.random()*60|0,f=RR2(2.6,5.2);for(let i=0;i<n;i++){const a=Math.random()*6.283,b=Math.acos(2*Math.random()-1),v=f*Math.pow(Math.random(),.4);af[cur]={v:1,d:1/RR2(1.5,2.6),x,y,z,a:Math.cos(a)*Math.sin(b)*v,b:Math.cos(b)*v,c};cur=(cur+1)%NA}on&&on(x/17)}
  const RR2=(a,b)=>a+(b-a)*Math.random();
  function artificio(dt,ritmo,on){if(ritmo>0){prox-=dt*ritmo;if(prox<0){cohete(on);prox=Math.random()*1.7+.2}}
    for(let i=0;i<NA;i++){const s=af[i];if(s.v>0){s.v-=dt*s.d;s.a*=1-dt*1.1;s.b=s.b*(1-dt*1.1)-dt*1.1;s.x+=s.a*dt;s.y+=s.b*dt;const l=Math.max(0,s.v),k=l*l*1.5*(l<.4?.6+.4*Math.random():1);ap.set([s.x,s.y,s.z],i*3);ac.set([s.c[0]*k,s.c[1]*k,s.c[2]*k],i*3);if(s.v<=0)ap[i*3+1]=-999}}
    aG.geometry.attributes.position.needsUpdate=aG.geometry.attributes.color.needsUpdate=true}

  function reiniciar(){for(const r of[v0,v1,p0,p1,t0,t1]){renderer.setRenderTarget(r);renderer.setClearColor(0,0);renderer.clear()}renderer.setRenderTarget(null);ch.forEach(s=>s.v=0);af.forEach(s=>s.v=0);ap.fill(-999)}
  reiniciar();
  const ocultos=[];
  const golpes=[0,0,0,0,0,0].map(()=>new THREE.Vector4(0,0,1,0));let ig=0;
  let ang=0;
  // gira la simulación para que siempre mire a la cámara
  function giro(a){ang=a;oc.position.set(Math.sin(a)*6,0,Math.cos(a)*6);oc.rotation.y=a;oc.updateMatrixWorld();llamas.forEach(l=>{const z=l.userData.z;l.position.x=Math.sin(a)*z;l.position.z=Math.cos(a)*z;l.rotation.y=a})}
  function soplo(x,y,r,f,z=0){x=x*Math.cos(ang)-z*Math.sin(ang);golpes[ig=(ig+1)%6].set(x+DW/2,y-DY,r,f)}
  function paso(dt,t,{ign,luz}){
    // 1. qué arde ahora mismo
    U.uMask.value=1;ocultos.length=0;scene.children.forEach(o=>{if(o!==viejo&&!o.isLight&&o.visible){o.visible=false;ocultos.push(o)}});const bg=scene.background;scene.background=null;
    const sh=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(mask);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,oc);renderer.shadowMap.autoUpdate=sh;
    U.uMask.value=0;scene.background=bg;ocultos.forEach(o=>o.visible=true);
    mCal.uniforms.pi.value.forEach((p,i)=>ign[i]?p.set((ign[i].x-.2)*Math.cos(ang)+DW/2,.13-DY,ign[i].f):p.set(0,0,0));
    // 2. fluido
    const u=(m,o)=>{for(const k in o)m.uniforms[k].value=o[k];return m};
    pasa(u(mCurl,{V:v0.texture}),cu);
    pasa(u(mVel,{V:v0.texture,T:t0.texture,C:cu.texture,dt,t,bo:golpes,viento:Math.sin(t*.31)+.6*Math.sin(t*.83+1)}),v1);[v0,v1]=[v1,v0];
    pasa(u(mDiv,{V:v0.texture,M:mask.texture}),dv);
    for(let i=0;i<18;i++){pasa(u(mPre,{P:p0.texture,Q:dv.texture}),p1);[p0,p1]=[p1,p0]}
    pasa(u(mGra,{P:p0.texture,V:v0.texture}),v1);[v0,v1]=[v1,v0];
    pasa(u(mCal,{V:v0.texture,T:t0.texture,M:mask.texture,dt,t,bo:golpes}),t1);[t0,t1]=[t1,t0];
    golpes.forEach(q=>q.w=0);
    llamas.forEach(l=>{l.material.uniforms.T.value=t0.texture;l.material.uniforms.L.value=luz});renderer.setRenderTarget(null)}

  // ---- revelado: resplandor, calor, curva de película ----
  let hdr,niv=[];
  const mBaja=mat('uniform sampler2D A;uniform vec2 e;uniform float u0;void main(){vec3 c=texture2D(A,v).rgb*4.;c+=texture2D(A,v+e).rgb+texture2D(A,v-e).rgb+texture2D(A,v+vec2(e.x,-e.y)).rgb+texture2D(A,v+vec2(-e.x,e.y)).rgb;c/=8.;if(u0>0.){c=min(c,vec3(9.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(u0*.5,u0*2.,l);}gl_FragColor=vec4(c,1.);}',{A:{value:null},e:{value:new THREE.Vector2()},u0:{value:0}});
  const mSube=mat('uniform sampler2D A,B;uniform vec2 e;void main(){vec3 c=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.7854;c+=texture2D(A,v+vec2(cos(a),sin(a))*e*1.4).rgb;}c/=8.;gl_FragColor=vec4(texture2D(B,v).rgb+c*1.02,1.);}',{A:{value:null},B:{value:null},e:{value:new THREE.Vector2()}});
  const mFin=mat(NOISE+`uniform sampler2D A,B;uniform float t,L,X;uniform vec2 c,asp;
   vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
   void main(){vec2 q=(v-c)*asp;float ca=L*exp(-q.x*q.x*9.)*smoothstep(-.25,.15,q.y)*(1.-smoothstep(.45,.95,q.y));
    vec2 d=(vec2(n3(vec3(v*asp*34.-vec2(0.,t*3.4),t)),n3(vec3(v*asp*34.+9.-vec2(0.,t*3.4),t)))-.5)*.0042*ca;
    vec3 h=texture2D(A,v+d).rgb;h+=texture2D(B,v).rgb*.03;h*=X*(1.-.42*pow(length((v-.5)*1.25),2.2));
    h=aces(h);h=mix(h*12.92,1.055*pow(max(h,1e-5),vec3(1./2.4))-.055,step(.0031308,h));
    h+=(fract(sin(dot(gl_FragCoord.xy+fract(t)*91.,vec2(12.9898,78.233)))*43758.5453)-.5)*.026;gl_FragColor=vec4(h,1.);}`,{A:{value:null},B:{value:null},t:U.uT,L:{value:0},X:{value:1.15},c:{value:new THREE.Vector2(.5,.5)},asp:{value:new THREE.Vector2(1,1)}});
  function medir(w,h){hdr?.dispose();niv.forEach(n=>{n[0].dispose();n[1].dispose()});hdr=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:4});niv=[];for(let i=0;i<6;i++){w=Math.max(2,w>>1);h=Math.max(2,h>>1);niv.push([rt(w,h),rt(w,h)])}}
  function revelar(cam,L,c,asp){renderer.setRenderTarget(hdr);renderer.setClearColor(0,1);renderer.clear();renderer.render(scene,cam);
    let a=hdr;niv.forEach((n,i)=>{mBaja.uniforms.A.value=a.texture;mBaja.uniforms.e.value.set(1/a.width,1/a.height);mBaja.uniforms.u0.value=i?0:.9;pasa(mBaja,n[0]);a=n[0]});
    for(let i=niv.length-2;i>=0;i--){mSube.uniforms.A.value=a.texture;mSube.uniforms.B.value=niv[i][0].texture;mSube.uniforms.e.value.set(1/a.width,1/a.height);pasa(mSube,niv[i][1]);a=niv[i][1]}
    Object.assign(mFin.uniforms.A,{value:hdr.texture});mFin.uniforms.B.value=a.texture;mFin.uniforms.L.value=L;mFin.uniforms.c.value.copy(c);mFin.uniforms.asp.value.set(asp,1);pasa(mFin,null)}
  return{giro,llamas,punto,pts,soplo,paso,chispas,artificio,cohete,medir,revelar,reiniciar}
}
