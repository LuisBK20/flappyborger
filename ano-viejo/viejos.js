// Los monigotes: un cuerpo común de ropa rellena y un vestuario por personaje.
const PERSONAJES={
  clasico:{n:'El viejo de siempre',l:'AÑO VIEJO'},
  evaristo:{n:'Don Evaristo',l:'DON EVARISTO'},
  hincha:{n:'El hincha de la Tri',l:'¡SÍ SE PUEDE!'},
  diablo:{n:'Diablo de Píllaro',l:'EL DIABLO'},
  viuda:{n:'La viuda',l:'POBRE VIUDITA'},
  candidato:{n:'El candidato',l:'VOTE POR MÍ'},
  tintin:{n:'El Tin Tin',l:'EL TIN TIN'},
  cobrador:{n:'El cobrador del bus',l:'¡SIGA, SIGA!'}};

const guardado={};const una=(k,f)=>guardado[k]??(guardado[k]=f());
const V3=(...a)=>new THREE.Vector3(...a);
function junta(gs){if(gs.length==1)return gs[0];const P=[],N=[],T=[],I=[];let o=0;for(const g of gs){const p=g.attributes.position,n=g.attributes.normal,t=g.attributes.uv;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));T.push(t.getX(i),t.getY(i))}const x=g.index;for(let i=0;i<x.count;i++)I.push(x.getX(i)+o);o+=p.count}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);return g}

// ---- telas ----
const nTela=k=>una('nt'+k,()=>{const W=256,H=una('ht',()=>{const h=new Float32Array(W*W);for(let y=0;y<W;y++)for(let x=0;x<W;x++)h[y*W+x]=(((x>>1)+(y>>1))%2?.5+.5*Math.sin(x*Math.PI/2):.5+.5*Math.sin(y*Math.PI/2))*.5+vn(x/9,y/9,28)*.6;return h});const t=tex(una('ntc',()=>normalDe(H,W,W,1.1)),false,true);t.repeat.set(k,k);return t});
const tela=(r,g,b,am=30)=>una('t'+[r,g,b,am],()=>tex(pixeles(256,256,(x,y)=>{const n=(fbm(x/16,y/16,16)-.45)*am*2+(hash(x,y)-.5)*am*.7+(((x+y)>>1)%2?am*.12:-am*.12);return[r+n,g+n,b+n]}),true,true));
const cuadros=()=>una('cuadros',()=>tex(pixeles(512,512,(x,y)=>{const u=x/512,v=y/512,ban=(q,a,b)=>q>a&&q<b?1:0,n=(fbm(x/24,y/24,512)-.5)*34+(hash(x,y)-.5)*22;
  const a=ban(u,.08,.42),b=ban(v,.08,.42),c=ban(u,.68,.72)+ban(u,.78,.8),d=ban(v,.68,.72)+ban(v,.78,.8),tw=((x+y)>>1)%2?1:.86;
  let r=176,g=160,bl=134;const m=(k,R1,G1,B1)=>{r=lerp(r,R1,k);g=lerp(g,G1,k);bl=lerp(bl,B1,k)};m(a*.6,122,26,22);m(b*.6,122,26,22);m(c*.6,28,34,52);m(d*.6,28,34,52);return[r*tw+n,g*tw+n,bl*tw+n]}),true,true));
const jean=()=>una('jean',()=>tex(pixeles(512,512,(x,y)=>{const tw=((x+y)%4<2)?14:-10,f=fbm(x/60,y/90,512),w=(f-.42)*120+(hash(x>>1,y)-.5)*30+tw;return[62+w,80+w,112+w*.9]}),true,true));
const yute=()=>una('yute',()=>tex(pixeles(256,256,(x,y)=>{const k=((x>>2)+(y>>2))%2?16:-14,n=(hash(x,y)-.5)*40+k;return[150+n,122+n,82+n]}),true,true));
const cuero=()=>una('cuero',()=>tex(pixeles(256,256,(x,y)=>{const n=(fbm(x/20,y/20,64)-.4)*60+(hash(x,y)-.5)*10;return[62+n,42+n*.8,28+n*.6]}),true,true));
const madera=()=>una('madera',()=>tex(pixeles(256,512,(x,y)=>{const v=fbm(x/9+vn(x/40,y/90)*3,y/130)*1.2,n=(v-.5)*80+(hash(x,y>>3)-.5)*18;return[92+n,60+n*.75,36+n*.55]}),true,true));
const pajaT=()=>una('paja',()=>{const t=tex(pixeles(512,512,(x,y)=>{const k=((x>>3)+(y>>3))%2,s=k?Math.sin((x%8)/8*Math.PI):Math.sin((y%8)/8*Math.PI),n=s*34-20+(fbm(x/40,y/40,512)-.5)*50;return[204+n,176+n,124+n*.8]}),true,true);t.repeat.set(6,4);return t});
const franjas=(cs,k=1)=>una('fr'+cs+k,()=>tex(lienzo(64,256,(g,w,h)=>{let y=0;const s=cs.reduce((a,c)=>a+c[1],0);for(const[c,p]of cs){g.fillStyle=c;g.fillRect(0,y/s*h,w,p/s*h+1);y+=p}for(let i=0;i<900;i++){g.fillStyle=R()>.5?'#ffffff12':'#00000020';g.fillRect(R()*w,R()*h,3,2)}}),true,true));
const TRI=[['#d9a916',2],['#1d3a86',1],['#b3201c',1]];

// Torso pintado: centro del pecho en x=768, 850 px por metro
const pecho=(k,base,f)=>una('p'+k,()=>{const t=tex(lienzo(1024,1024,(g,w,h)=>{g.translate(w,0);g.scale(-1,1);g.fillStyle=base;g.fillRect(0,0,w,h);f(g,768);for(let i=0;i<9000;i++){g.fillStyle=R()>.5?'#ffffff0b':'#00000018';g.fillRect(R()*w,R()*h,RR(1,9),RR(1,4))}}),true,true);t.repeat.set(1/5,1/4);return t});
const poli=(g,c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
const traje=(k,base,sol,corbata,banda)=>pecho(k,base,(g,c)=>{poli(g,'#cfc8ba',[c-120,0],[c+120,0],[c,610]);if(corbata){poli(g,corbata,[c-22,170],[c+22,170],[c+34,500],[c,560],[c-34,500])}
  for(const s of[-1,1])poli(g,sol,[c+s*120,0],[c+s*205,0],[c+s*190,250],[c+s*135,290],[c+s*150,330],[c+s*2,640],[c,600]);
  g.strokeStyle='#0008';g.lineWidth=4;g.beginPath();g.moveTo(c,610);g.lineTo(c,1024);g.stroke();for(const y of[690,820]){g.fillStyle='#0b0a0a';g.beginPath();g.arc(c+22,y,13,0,7);g.fill()}
  if(banda){[['#d9a916',0,58],['#1d3a86',58,30],['#b3201c',88,30]].forEach(([q,a,b])=>poli(g,q,[c-330+a*1.4,0],[c-330+(a+b)*1.4,0],[c+260+(a+b)*1.4,1024],[c+260+a*1.4,1024]))}});

// ---- caretas ----
function careta(o){return una('c'+o.k,()=>tex(lienzo(1024,1024,(g,w,h)=>{const X=x=>w*(.5+x/.36),Y=y=>h*(.5-y/.42);
  g.fillStyle=o.piel||'#b98058';g.fillRect(0,0,w,h);const som=o.sombra||'#6b3c26',ray=o.raya||'#6b3a24';
  const bl=(x,y,r,c)=>{const G=g.createRadialGradient(X(x),Y(y),0,X(x),Y(y),r*w/.36);G.addColorStop(0,c);G.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=G;g.fillRect(0,0,w,h)};
  const me=o.mejilla||'#b8452f';bl(-.065,-.025,.05,me+'cc');bl(.065,-.025,.05,me+'cc');bl(0,-.012,.034,(o.nariz||'#b54a33')+'bb');bl(0,.11,.09,(o.luz||'#cf9b70')+'88');for(const s of[-1,1])bl(s*.045,.03,.036,som+'aa');
  g.lineCap='round';g.strokeStyle=ray+'aa';
  const L=(a,l,c)=>{if(c)g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(X(a[0]),Y(a[1]));g.quadraticCurveTo(X(a[2]),Y(a[3]),X(a[4]),Y(a[5]));g.stroke()};
  if(!o.joven)for(const y of[.082,.099,.114])L([-.055,y,0,y+.012,.055,y-.002],5);
  for(const s of[-1,1]){L([s*.028,-.018,s*.062,-.035,s*.064,-.075],o.joven?4:7,ray+'aa');if(!o.joven)for(const d of[.012,0,-.012])L([s*.078,.03+d*.3,s*.09,.03+d,s*.1,.03+d*2],4);
    g.fillStyle=o.blanco||'#e8dfcf';g.beginPath();g.ellipse(X(s*.046),Y(.03),54,29,0,0,7);g.fill();
    g.fillStyle=o.iris||'#3a2112';g.beginPath();g.arc(X(s*.046),Y(.029),24,0,7);g.fill();g.fillStyle='#0a0605';g.beginPath();g.arc(X(s*.046),Y(.029),13,0,7);g.fill();
    g.fillStyle='#fff';g.beginPath();g.arc(X(s*.046)-8,Y(.034),5,0,7);g.fill();
    g.strokeStyle='#2a160e';g.lineWidth=o.k=='viuda'?15:8;g.beginPath();g.ellipse(X(s*.046),Y(.03),56,31,0,Math.PI*1.03,Math.PI*1.97);g.stroke();
    g.fillStyle=o.parpado||'#a87149';g.beginPath();g.ellipse(X(s*.046),Y(.044),58,20,0,0,7);g.fill()}
  if(o.risa){g.fillStyle='#4a1512';g.beginPath();g.ellipse(X(0),Y(-.082),112,38,0,0,7);g.fill();g.fillStyle='#eee7d6';g.fillRect(X(-.034),Y(-.074),194,40);g.strokeStyle='#8a7f6c';g.lineWidth=2.5;for(let i=1;i<8;i++){g.beginPath();g.moveTo(X(-.034)+i*24,Y(-.074));g.lineTo(X(-.034)+i*24,Y(-.074)+40);g.stroke()}}
  else{const q=o.k=='viuda';g.fillStyle=o.labio||'#7c2a22';g.beginPath();g.ellipse(X(0),Y(-.088),q?78:68,q?26:17,0,0,7);g.fill();g.fillStyle='#3a100d';g.fillRect(X(-.022),Y(-.0865),125,5)}
  const pelo=(x,y,a,l,c)=>{g.strokeStyle=c;g.lineWidth=RR(2,4.5);g.beginPath();g.moveTo(X(x),Y(y));g.quadraticCurveTo(X(x+Math.cos(a)*l*.5),Y(y+Math.sin(a)*l*.5+.004),X(x+Math.cos(a)*l),Y(y+Math.sin(a)*l));g.stroke()};
  const tono=()=>{if(o.cana){const v=RR(150,232)|0;return`rgb(${v},${v-4},${v-14})`}const v=RR(12,46)|0;return`rgb(${v+8},${v},${v-6<0?0:v-6})`};
  for(const s of[-1,1]){for(let i=0;i<150;i++){const u=R();pelo(s*(.02+u*.055),.058+Math.sin(u*2.6)*.012+RR(-.006,.006)*(o.k=='viuda'?.4:1),s>0?RR(-.4,.5):Math.PI-RR(-.4,.5),RR(.012,.024)*(o.k=='viuda'?.6:1),tono())}
    if(o.bigote)for(let i=0;i<420;i++){const u=R(),f=o.bigote=='fino'?.45:1;pelo(s*u*.062*(f<1?.8:1),-.05-u*u*.02*f+RR(-.009,.007)*f,s>0?RR(-.75,-.35):Math.PI+RR(.35,.75),RR(.014,.032)*f,tono())}
    if(o.barba)for(let i=0;i<1100;i++){const u=RR(-.02,.1);pelo(s*u,-.105-RR(0,.06)+u*u*5,-Math.PI/2+RR(-.35,.35),RR(.015,.04),tono())}
    if(o.sombraBarba)for(let i=0;i<1300;i++){g.fillStyle='#1c141066';g.fillRect(X(s*RR(0,.09)),Y(RR(-.15,-.045)),3,4)}
    for(let i=0;i<700;i++)pelo(s*RR(.108,.18),RR(o.k=='viuda'?-.2:-.05,.16),-Math.PI/2+RR(-.3,.3),RR(.01,.03),tono())}
  o.extra&&o.extra(g,X,Y,L);
  for(let i=0;i<4200;i++){g.fillStyle=R()>.5?'#ffffff0d':'#1a0a0416';g.fillRect(R()*w,R()*h,RR(1,5),RR(1,4))}
  g.strokeStyle='#2d190e55';g.lineWidth=1.5;for(let i=0;i<26;i++){let x=R()*w,y=R()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++)g.lineTo(x+=RR(-24,24),y+=RR(-24,24));g.stroke()}
})))}
function cabeza(ra,big){return una('cab'+ra+big,()=>{const g=new THREE.SphereGeometry(1,120,96),cp=g.attributes.position,cu=g.attributes.uv,G2=(x,y,a,b,sx,sy)=>Math.exp(-(((x-a)/sx)**2)-(((y-b)/sy)**2));
  for(let i=0;i<cp.count;i++){let x=cp.getX(i)*.123,y=cp.getY(i)*.163,z=cp.getZ(i)*.122;const X=Math.abs(x),f=z>0?ss(0,.05,z):0;x*=1-.18*ss(0,-.16,y);
    const d=G2(X,y,0,-.004,.0165,.027)*.05+G2(X,y,0,-.013,.027,.014)*.02+G2(X,y,.02,-.017,.011,.01)*.01+G2(X,y,.042,.056,.036,.011)*.016-G2(X,y,.045,.03,.026,.017)*.014+G2(X,y,.046,.03,.017,.011)*.009+G2(X,y,.064,-.022,.026,.024)*.014
     +big*G2(X,y,.026,-.055,.036,.013)*.02+G2(X,y,.02,-.09,.03,.007)*.007+G2(X,y,0,-.128,.036,.02)*.016-big*G2(X,y,.05,-.058,.012,.03)*.002;
    z+=d*f*ra+(vn(x*90+50,y*90+50)-.5)*.0022*f;const ear=G2(y,z,.012,-.008,.034,.02);if(X>.09)x+=Math.sign(x)*ear*.024*ra*ra;
    cu.setXY(i,.5+x/.36,.5+y/.42);const ro=.09,yy=y*Math.cos(ro)-z*Math.sin(ro),zz=y*Math.sin(ro)+z*Math.cos(ro);cp.setXYZ(i,x*Math.cos(.06)-yy*Math.sin(.06)-.012,1.375+yy*Math.cos(.06)+x*Math.sin(.06),-.01+zz)}
  g.computeVertexNormals();return g})}
// asienta un sombrero sobre la cabeza
function coloca(g,{pinza=0,ala=0,esc=1,t=-.13,dy=0}={}){const p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const r=Math.hypot(x,z),a=Math.atan2(z,x);z*=1.12;
  if(pinza){if(r<.105&&y>.05)y-=.026*Math.exp(-((x/.022)**2))*ss(.03,.1,y);if(r<.1&&y>.05&&z>.03)x*=1-.16*ss(.03,.1,z)}
  if(r>.12){const k=ss(.12,.22,r);y+=k*ala*(Math.cos(a*2)*.02+Math.sin(a*3+1)*.007-.004);x*=lerp(1,esc,k);z*=lerp(1,esc,k)}
  y+=dy;const Y=y*Math.cos(t)-z*Math.sin(t),Z=y*Math.sin(t)+z*Math.cos(t),l=.1;p.setXYZ(i,x*Math.cos(l)-Y*Math.sin(l)-.016,1.458+Y*Math.cos(l)+x*Math.sin(l),-.022+Z)}g.computeVertexNormals();return g}
const torno=(p,n=90,...f)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),n,...f);
const curva=(p,n=60)=>new THREE.SplineCurve(p.map(q=>new THREE.Vector2(...q))).getPoints(n).map(q=>[Math.max(0,q.x),q.y]);
const ALA=[[0,.106],[.03,.108],[.066,.114],[.088,.106],[.098,.082],[.106,.035],[.112,.002],[.125,-.004],[.16,-.006],[.2,-.002],[.218,.004],[.219,.001],[.2,-.006],[.13,-.009]];
const DOMO=[[0,.108],[.045,.102],[.085,.078],[.112,.035],[.121,-.005]];

function hebras(sitio,n,l0,l1,gr=.0014){const P=[],I=[],UV=[];for(let i=0;i<n;i++){const s=sitio[i%sitio.length],a=R()*6.283,r=s[3],o=V3(s[0]+Math.cos(a)*r,s[1]+(s[4]||!s[6]?Math.sin(a)*r:RR(-.02,.02)),s[2]+Math.sin(a)*r*.9);
  const d=V3(s[4]+Math.cos(a)*.9+RR(-.4,.4),s[5]+RR(-.5,.3),s[6]+Math.sin(a)*.9+RR(-.4,.4)).normalize().multiplyScalar(RR(l0,l1)),b=o.clone().add(d),e=V3().crossVectors(d,V3(RR(-1,1),RR(-1,1),RR(-1,1))).normalize().multiplyScalar(gr),k=P.length/3;
  for(const p of[o.clone().add(e),o.clone().sub(e),b.clone().add(e),b.clone().sub(e)]){P.push(p.x,Math.max(.006,p.y),p.z);UV.push(R(),R())}I.push(k,k+1,k+2,k+2,k+1,k+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();return g}

// ---- cuerpo compartido ----
const CUERPO=()=>una('cuerpo',()=>{const c={};
  c.torso=tubo([[0,.47,.0],[.005,.62,-.06],[.012,.85,-.1],[.0,1.05,-.085],[-.01,1.16,-.06],[-.01,1.235,-.035]],[[.13,.11],[.2,.165],[.212,.16],[.205,.13],[.125,.085],[.062,.058]],96,116,(a,t)=>{
    const w=vn(Math.cos(a)*1.4+4,Math.sin(a)*1.4+t*5+4),f=Math.sin(t*46+w*17+Math.cos(a*2)*1.9)*vn(Math.cos(a)*2+50,t*11+50),z=Math.sin(a),bot=Math.exp(-Math.pow((a-Math.PI/2)/.045,2));
    return(w-.5)*.045+f*Math.abs(f)*.011*(1.3-t)+bot*.005+Math.max(0,z)*.012*Math.sin(t*9)+(vn(a*5,t*30,31)-.5)*.007},[5,4]);
  const br=[],pi=[],gu=[],za=[],zr=[];
  for(const s of[-1,1]){const m=s<0?0:1;
    br.push(tubo([[s*.13,1.125,-.075],[s*.225,1.08,-.07],[s*.3,.93,-.05],[s*.325,.83,.0+m*.02],[s*.27,.745,.13],[s*.185,.7,.235]],[[.06,.06],[.082,.085],[.07,.075],[.07,.068],[.06,.062],[.058,.058]],56,108,arrugas(s+2,.52),[2,4]),
      tubo([[s*.18,.695,.24],[s*.165,.684,.262]],[[.06,.06],[.055,.055]],40,6,null,[2,.3]));
    pi.push(tubo([[s*.06,.53,-.07],[s*.1,.55,.08],[s*.145,.565,.3],[s*.165,.54,.42],[s*.172,.4,.475],[s*.17,.24,.47],[s*.175,.1,.475]],[[.095,.09],[.115,.1],[.098,.09],[.095,.092],[.085,.088],[.082,.088],[.094,.1]],60,136,arrugas(s+5,.55,1.25),[2,5],V3(0,1,0)));
    gu.push(tubo([[s*.18,.695,.24],[s*.155,.683,.285],[s*.125,.675,.325],[s*.118,.672,.338]],[[.036,.03],[.044,.03],[.042,.028],[.012,.01]],30,24,(a,t)=>(vn(a*2,t*8)-.5)*.008,[2,1]));
    for(let k=0;k<4;k++){const o=(k-1.5)*.021;gu.push(tubo([[s*(.128+o*.75),.676,.318+o*.35],[s*(.103+o*.7),.687,.345+o*.4],[s*(.078+o*.6),.682,.36+o*.4],[s*(.07+o*.6),.676,.361+o*.4]],[[.0125,.0125],[.0135,.0135],[.012,.012],[.003,.003]],12,14))}
    gu.push(tubo([[s*.15,.695,.285],[s*.118,.713,.305],[s*.095,.717,.322],[s*.088,.716,.326]],[[.014,.014],[.0145,.0145],[.012,.012],[.003,.003]],12,14));
    const q=s*.17,Z=[tubo([[q,.075,.4],[q,.075,.425],[q+s*.004,.078,.49],[q+s*.02,.062,.58],[q+s*.036,.052,.66],[q+s*.044,.048,.705],[q+s*.045,.046,.712]],[[.006,.01],[.044,.05],[.05,.062],[.052,.046],[.056,.036],[.034,.026],[.002,.002]],40,48,(a,t)=>-.006*Math.max(0,Math.sin(t*60))*ss(.4,.55,t)*(1-ss(.6,.72,t))*Math.max(0,Math.sin(a)),[1,2],V3(0,1,0)),
      tubo([[q,.014,.39],[q+s*.004,.014,.5],[q+s*.036,.014,.66],[q+s*.046,.016,.722]],[[.03,.014],[.05,.014],[.06,.014],[.012,.01]],28,24,null,[1,1],V3(0,1,0))];
    za.push(...Z);zr.push(...Z.map(g=>g.clone().translate(-q,0,-.49).rotateY(Math.PI).translate(q,0,.47)))}
  c.brazos=junta(br);c.piernas=junta(pi);c.guantes=junta(gu);c.zapatos=junta(za);c.reves=junta(zr);
  {const p=[];for(let i=0;i<=24;i++){const a=i/24*Math.PI*2;p.push([.002+Math.cos(a)*.222,.625+Math.sin(a*2)*.006,-.06+Math.sin(a)*.187])}c.cinto=tubo(p,[[.009,.009],[.009,.009]],10,120,(a,t)=>Math.sin(t*500+a*2)*.0018,[1,30],V3(0,1,0))}
  c.soga=junta([tubo([[-.15,1.06,.075],[-.1,1.14,.03],[-.06,1.2,.01]],[[.0035,.0035],[.0035,.0035]],6,20),tubo([[.15,1.045,.075],[.1,1.13,.03],[.05,1.2,.01]],[[.0035,.0035],[.0035,.0035]],6,20)]);
  c.paja=hebras([[0,1.23,-.03,.055,0,1,.25],[-.19,.69,.27,.04,.5,0,1],[.19,.69,.27,.04,-.5,0,1],[-.175,.09,.47,.08,0,-.6,.2],[.175,.09,.47,.08,0,-.6,.2],[0,.6,.1,.16,0,.35,1]],520,.03,.085);
  const pal=[],palo=(a,b,w,h)=>{const A=V3(...a),B=V3(...b),l=A.distanceTo(B),g=new THREE.BoxGeometry(w,l,h,3,24,3),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+(vn(p.getY(i)*9+a[0]*30+40,3)-.5)*.007);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),B.clone().sub(A).normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);g.computeVertexNormals();pal.push(g)};
  for(const s of[-1,1]){palo([s*.235,0,.2],[s*.225,.44,.18],.042,.042);palo([s*.23,0,-.3],[s*.225,.45,-.25],.042,.042);palo([s*.225,.45,-.25],[s*.22,1.2,-.33],.042,.036);palo([s*.23,.2,-.28],[s*.23,.2,.19],.024,.03)}
  palo([-.23,.24,.19],[.23,.24,.19],.024,.03);for(const y of[.72,.92,1.13])palo([-.22,y,-.27-(y-.45)*.085],[.22,y,-.27-(y-.45)*.085],.07,.02);for(let i=0;i<5;i++)palo([-.25,.45,-.22+i*.1],[.25,.45,-.22+i*.1],.088,.022);
  c.silla=junta(pal);
  {const g=new THREE.PlaneGeometry(2,2,130,130),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),r=Math.hypot(x,y),n=fbm(x*3+20,y*3+20),m=vn(x*17+60,y*17+60),b=ss(1,.0,r+(n-.5)*.7);p.setXYZ(i,x*.78,b*.17*(.55+n*.9)+(m-.5)*.035*ss(0,.3,b)-.012,-y*.62+.16)}g.computeVertexNormals();c.ceniza=g}
  return c});
const hoja=(w,h,cv,rot,pos)=>{const g=new THREE.PlaneGeometry(w,h,20,20),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,-cv*x*x*6+(vn(x*14+9,y*14+9)-.5)*.009)}g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)));g.translate(...pos);g.computeVertexNormals();return g};
// dónde va cada carta: manos, canillas, brazos y al pie de la silla
const SITIOS=[[[-.62,0,.03],[0,.742,.345]],[[-.2,0,.07],[.17,.42,.588]],[[-.2,0,-.09],[-.17,.42,.588]],[[-.12,.5,-.1],[.31,.93,.052]],[[-.12,-.5,.1],[-.31,.93,.052]],[[-.55,0,.04],[0,.13,.6]]];
const MAXC=SITIOS.length;

function crearViejo(tipo){
  const c=CUERPO(),g=new THREE.Group();
  const Uv={uP:{value:-1},uK:{value:0},uKs:{value:0},uJ:{value:new THREE.Vector2()},uI:{value:[...Array(6)].map(()=>new THREE.Vector4(0,0,0,-9))}};
  const M=(o,b)=>arde(new THREE.MeshStandardMaterial({roughness:.95,...o}),b,Uv),T=(t,o)=>M({map:t,normalMap:nTela(5),...o}),pon=(ge,m)=>malla(ge,m,g);
  const liso=(col,o)=>M({color:col,...o});
  let camisa,manga,pantalon,cara,zap=cuero(),ra=1,big=1,guante=yute(),extra=()=>{},pajaCol=0xc9a560,cinto=true;
  const sombrero=(o,mat,cinta)=>{pon(coloca(torno(curva(ALA,70),100),{pinza:1,ala:1,...o}),mat);if(cinta!=null)pon(coloca(torno([[.1125,.004],[.1135,.018],[.108,.036]]),{t:o.t}),liso(cinta,{roughness:.8}))};
  const P={
    clasico(){camisa=manga=cuadros();pantalon=jean();cara={k:'clasico',cana:1,bigote:1};extra=()=>sombrero({},T(pajaT()),0x14100f)},
    evaristo(){camisa=traje('eva','#24211f','#2f2b28','#0000');manga=tela(37,34,32,14);pantalon=tela(70,66,62,16);zap=tela(22,18,16,12);cinto=false;cara={k:'evaristo',bigote:1};guante=tela(196,188,172,20);
      extra=()=>{pon(coloca(torno(curva([[0,.128],[.04,.124],[.078,.104],[.1,.066],[.109,.02],[.113,.002],[.13,-.003],[.158,.006],[.168,.016],[.166,.01],[.13,-.008]],70)),{t:-.1}),liso(0x15120f,{roughness:.7}));pon(coloca(torno([[.1135,.003],[.1145,.018],[.1095,.032]]),{t:-.1}),liso(0x3a3632,{roughness:.6}));
        const l=liso(0x7a1714,{roughness:.6});for(const s of[-1,1])pon(tubo([[s*.004,1.165,.062],[s*.03,1.168,.068],[s*.062,1.172,.058],[s*.066,1.172,.057]],[[.007,.009],[.012,.02],[.012,.03],[.002,.024]],20,14,null,[1,1],V3(0,1,0)),l);pon(new THREE.SphereGeometry(.013,14,10).translate(0,1.165,.066),l)}},
    hincha(){camisa=pecho('tri','#d6a81c',(q,x)=>{poli(q,'#1d3a86',[x-130,0],[x+130,0],[x,150]);poli(q,'#d6a81c',[x-95,0],[x+95,0],[x,110]);for(const a of[0,1024]){}q.fillStyle='#1d3a86';q.fillRect(0,960,1024,30);q.fillStyle='#b3201c';q.fillRect(0,990,1024,34)});manga=tela(206,162,28,26);pantalon=tela(30,52,122,22);zap=tela(190,188,182,24);cinto=false;
      cara={k:'hincha',joven:1,risa:1,extra(q,X,Y){for(const s of[-1,1])[['#e0b01c',0],['#23439a',1],['#c02823',2]].forEach(([f,i])=>{q.fillStyle=f;q.save();q.translate(X(s*.072),Y(-.018));q.rotate(s*.18);q.fillRect(-44,-34+i*23,88,23);q.restore()})}};
      extra=()=>{const m=T(franjas([['#1d3a86',1],['#b3201c',1],['#d9a916',2]]));pon(coloca(torno(curva([[0,.135],[.05,.126],[.095,.09],[.122,.035],[.127,-.012]])),{t:-.2,dy:.006}),m);pon(coloca(torno(curva([[.125,-.02],[.137,-.012],[.138,.012],[.124,.02]],16)),{t:-.2,dy:.004}),liso(0xd0a01a));pon(hebras([[-.03,1.6,-.045,.004,0,.4,0]],420,.02,.042,.002),liso(0xb3201c));
        const b=T(franjas([['#d9a916',2],['#1d3a86',1],['#b3201c',1],['#d9a916',2],['#1d3a86',1],['#b3201c',1]]));const p=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI*2+1.2;p.push([-.008+Math.cos(a)*.092,1.195-.02*Math.sin(a),-.03+Math.sin(a)*.095])}pon(tubo(p,[[.036,.024],[.036,.024]],24,80,(a,t)=>(vn(a*2,t*30)-.5)*.012,[1,4],V3(0,1,0)),b);
        pon(tubo([[.06,1.19,.06],[.14,1.08,.075],[.205,.9,.075],[.215,.72,.11]],[[.03,.014],[.036,.012],[.04,.011],[.042,.01]],24,60,(a,t)=>(vn(a*2,t*12)-.5)*.01,[1,2]),b)}},
    diablo(){camisa=pecho('dia','#8a1410',(q,x)=>{q.strokeStyle='#d0a02c';q.lineWidth=16;for(let y=60;y<1024;y+=120){q.beginPath();for(let i=0;i<=16;i++)q.lineTo(i*64,y+(i%2?44:0));q.stroke()}q.fillStyle='#d0a02c';for(let i=0;i<90;i++){q.beginPath();q.arc(R()*1024,R()*1024,7,0,7);q.fill()}});manga=tela(140,22,18,26);pantalon=tela(150,26,20,26);zap=tela(24,18,16,12);guante=tela(150,128,60,26);pajaCol=0xc9a02c;ra=1.55;
      cara={k:'diablo',piel:'#96150f',mejilla:'#c22a12',nariz:'#3a0504',luz:'#c43018',sombra:'#160303',raya:'#1a0202',blanco:'#e2c22c',iris:'#a01208',parpado:'#5d0a06',risa:1,barba:1,extra(q,X,Y,L){for(const s of[-1,1]){L([s*.02,.052,s*.05,.066,s*.09,.095],20,'#0c0302');L([s*.02,.066,s*.05,.082,s*.092,.112],9,'#d8aa2a');L([s*.055,-.02,s*.085,-.01,s*.09,.02],9,'#d8aa2a');L([s*.062,-.034,s*.095,-.026,s*.1,.004],7,'#e6dfd0')}L([-.012,.125,0,.09,0,.05],10,'#d8aa2a');L([.012,.125,0,.09,0,.05],10,'#d8aa2a')}};
      extra=()=>{const h=T(franjas([['#d9cdb0',2],['#6f5c40',1],['#d9cdb0',2],['#5a4630',1]]),{roughness:.5}),cu=[];for(const s of[-1,1]){cu.push(tubo([[s*.055,1.49,.05],[s*.105,1.575,.07],[s*.17,1.67,.05],[s*.175,1.79,.01],[s*.115,1.87,-.01]],[[.032,.032],[.029,.029],[.022,.022],[.013,.013],[.001,.001]],22,60,(a,t)=>Math.sin(t*90)*.0016,[1,5]),tubo([[s*.095,1.44,.03],[s*.165,1.465,.05],[s*.225,1.53,.05],[s*.23,1.6,.04]],[[.022,.022],[.019,.019],[.012,.012],[.001,.001]],18,40,(a,t)=>Math.sin(t*70)*.0013,[1,3]))}pon(junta(cu),h);
        const d=[];for(const s of[-1,1])d.push(tubo([[s*.03-.01,1.295,.125],[s*.034-.01,1.315,.142],[s*.036-.01,1.34,.146]],[[.007,.007],[.005,.005],[.0005,.0005]],12,12));pon(junta(d),liso(0xe8dfc8,{roughness:.4}));
        pon(hebras([[-.02,1.5,-.03,.09,0,.3,-.4],[-.1,1.42,-.06,.05,-.6,-.4,-.3],[.09,1.42,-.06,.05,.6,-.4,-.3],[-.01,1.4,-.11,.08,0,-.6,-1]],2600,.07,.19,.0016),liso(0x0d0908))}},
    viuda(){camisa=pecho('viu','#121013',(q,x)=>{q.strokeStyle='#3b363d';q.lineWidth=5;for(let y=0;y<420;y+=34)for(let i=-6;i<7;i++){q.beginPath();q.arc(x+i*34+(y/34%2)*17,y,17,0,3.2);q.stroke()}});manga=tela(24,22,26,12);pantalon=tela(26,23,28,12);guante=tela(22,20,23,12);zap=tela(20,17,18,10);cinto=false;ra=.92;big=0;
      cara={k:'viuda',joven:1,labio:'#a30f1c',mejilla:'#c4405a',parpado:'#4d5f94',sombraBarba:1,extra(q,X,Y,L){q.fillStyle='#1a0c0a';q.beginPath();q.arc(X(.05),Y(-.06),8,0,7);q.fill();for(const s of[-1,1])for(let i=0;i<6;i++)L([s*(.03+i*.007),.047,s*(.032+i*.009),.055,s*(.034+i*.011),.06],4,'#0a0505')}};
      extra=()=>{const f=T(tela(20,18,22,12));pon(tubo([[0,.5,-.12],[0,.555,.1],[0,.575,.36],[0,.47,.53],[0,.24,.545],[0,.13,.55]],[[.2,.11],[.265,.12],[.275,.115],[.285,.1],[.3,.1],[.315,.11]],90,90,(a,t)=>Math.sin(a*13+vn(a*2,t*3)*4)*.014*ss(.35,.9,t)+(vn(a*2+9,t*6)-.5)*.03,[4,4],V3(0,1,0)),f);
        sombrero({esc:.92},liso(0x100e11,{roughness:.8}),0x5a1020);pon(hebras([[-.105,1.4,-.03,.03,-.35,-1,0],[.085,1.4,-.03,.03,.35,-1,0],[-.01,1.38,-.1,.07,0,-1,-.4]],2600,.13,.26,.0016),liso(0x17100d));
        const red=una('red',()=>{const t=tex(lienzo(128,128,q=>{q.clearRect(0,0,128,128);q.strokeStyle='#0c0a0d';q.lineWidth=5;q.beginPath();q.moveTo(0,0);q.lineTo(128,128);q.moveTo(128,0);q.lineTo(0,128);q.stroke();q.fillStyle='#0c0a0d';q.beginPath();q.arc(64,64,14,0,7);q.fill()}),true,true);t.repeat.set(30,9);return t});
        pon(coloca(torno([[.205,-.002],[.2,-.06],[.195,-.13],[.2,-.2]],80),{t:-.06}),M({map:red,alphaTest:.45}));
        const pe=[];for(let i=0;i<19;i++){const a=(i/18-.5)*2.5;pe.push(new THREE.SphereGeometry(.0095,10,8).translate(Math.sin(a)*.115,1.135-.055*Math.cos(a)+.03,Math.cos(a)*.06+.012+.012*Math.cos(a)))}pon(junta(pe),liso(0xe6ddcf,{roughness:.25}))}},
    candidato(){camisa=traje('can','#1b2440','#222d4e','#a51a1c',true);manga=tela(28,37,66,16);pantalon=tela(28,37,64,16);zap=tela(20,16,15,10);cinto=false;guante=tela(176,132,98,20);big=0;
      cara={k:'candidato',joven:1,risa:1,mejilla:'#c25a3c'};extra=()=>{const p=torno(curva([[0,.092],[.05,.087],[.095,.06],[.123,.015],[.13,-.03],[.124,-.05]]),110),q=p.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),a=Math.atan2(z,x);const s=Math.sin(x*420+vn(x*30+9,z*9+9)*5)*.0022;q.setXYZ(i,x*(1+s*4),y+s+(z>0?ss(0,.1,z)*.042*(y<.03?1:.55):0)+(x<0?.006:0),z)}pon(coloca(p,{t:-.2,dy:-.004}),M({map:tela(30,22,18,16),roughness:.38}))}},
    tintin(){camisa=pecho('tin','#b9b09c',(q,x)=>{q.strokeStyle='#7d7565';q.lineWidth=5;q.beginPath();q.moveTo(x,0);q.lineTo(x,1024);q.stroke();for(let y=60;y<1024;y+=130){q.fillStyle='#5a4a35';q.beginPath();q.arc(x+16,y,11,0,7);q.fill()}});manga=tela(184,175,156,30);pantalon=tela(128,104,74,34);zap=tela(120,78,50,26);ra=1.3;
      cara={k:'tintin',piel:'#8d5a38',parpado:'#7a4a2c',luz:'#a8714a',barba:1,bigote:1,iris:'#6e1d0c'};extra=()=>sombrero({esc:1.75,ala:1},T(pajaT()),0x5a1512);g.scale.setScalar(.84)},
    cobrador(){camisa=pecho('cob','#c4bca9',(q,x)=>{for(const s of[-1,1])poli(q,'#24405e',[x+s*70,0],[x+s*520,0],[x+s*520,1024],[x+s*30,1024],[x+s*45,400]);q.strokeStyle='#d7a51e';q.lineWidth=12;for(const s of[-1,1]){q.beginPath();q.moveTo(x+s*76,0);q.lineTo(x+s*52,400);q.lineTo(x+s*38,1024);q.stroke()}});manga=tela(190,181,164,30);pantalon=tela(44,42,44,20);zap=tela(170,166,158,30);big=.6;
      cara={k:'cobrador',joven:1,bigote:'fino',extra(q,X,Y,L){q.fillStyle='#0b0b0f';for(const s of[-1,1]){q.beginPath();q.ellipse(X(s*.05),Y(.024),112,78,s*.08,0,7);q.fill()}L([-.03,.036,0,.042,.03,.036],11,'#0b0b0f');for(const s of[-1,1]){L([s*.07,.036,s*.1,.036,s*.13,.03],10,'#0b0b0f');L([s*.046-.018,.042,s*.046-.008,.05,s*.046+.006,.047],7,'#8fa3b8')}}};
      extra=()=>{const m=T(tela(168,28,24,22));pon(coloca(torno(curva(DOMO)),{t:-.16,dy:.01}),m);pon(coloca(torno([[.108,.004],[.16,.004],[.2,-.006],[.222,-.02],[.2,-.012],[.16,-.004],[.108,-.004]],50,-.95,1.9),{t:-.12,dy:.004}),T(tela(52,84,140,18)));
        pon(tubo([[.13,1.15,-.03],[.02,.98,.062],[-.12,.78,.085],[-.19,.66,.06]],[[.012,.004],[.012,.004]],10,50),liso(0x2a1a10,{roughness:.6}));pon(new THREE.BoxGeometry(.15,.11,.05,8,8,4).rotateY(-.5).translate(-.2,.63,.11),M({map:cuero(),roughness:.6}))}}};
  (P[tipo]||P.clasico)();
  pon(c.torso,T(camisa));pon(c.brazos,T(manga));pon(c.piernas,T(pantalon));pon(c.guantes,T(guante));
  pon(tipo=='tintin'?c.reves:c.zapatos,M({map:zap,roughness:.55},{off:.06,hole:.35}));if(cinto)pon(c.cinto,M({map:yute()}));pon(c.soga,M({map:yute()}));
  pon(cabeza(ra,big),M({map:careta(cara),roughness:.52},{off:-.02}));extra();
  pon(c.paja,M({color:pajaCol},{off:-.05,hole:.02}));pon(c.silla,M({map:madera(),roughness:.75},{off:.26,hole:.75,silla:true}));
  const mCart=M({roughness:.9});pon(una('gl',()=>hoja(.35,.22,.22,[-.09,.02,-.05],[0,.955,.098])),mCart);

  const mCen=new THREE.MeshStandardMaterial({color:0x26231f,roughness:1});
  mCen.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{uP:Uv.uP});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vR;uniform float uP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;float sube=smoothstep(.7,1.5,uP);transformed.y=mix(-.03,position.y,sube);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR;uniform float uP,uT,uMask;'+NOISE).replace('#include <map_fragment>',`#include <map_fragment>
    float a1=fb(vR*vec3(9.,14.,9.)),a2=n3(vR*75.);diffuseColor.rgb=mix(vec3(.012),vec3(.17,.165,.16),smoothstep(.42,.72,a1*.5+a2*.55));if(vR.y<.004)discard;`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float v1=n3(vR*22.+vec3(uT*.05)),v2=pow(1.-abs(v1*2.-1.),4.),pu=.6+.4*sin(uT*(.7+a1)+a1*40.);float vivo=smoothstep(.7,1.2,uP)*(1.-.62*smoothstep(1.7,2.3,uP));
    float foco=exp(-dot((vR.xz-vec2(0.,.16))*vec2(2.1,2.6),(vR.xz-vec2(0.,.16))*vec2(2.1,2.6)));
    totalEmissiveRadiance+=vec3(1.,.21,.03)*(v2*1.5*pu+smoothstep(.7,.85,a2)*.9*pu)*vivo*foco*smoothstep(.42,.66,a1+foco*.1);`)
    .replace('#include <dithering_fragment>',`#include <dithering_fragment>
    if(uMask>.5)gl_FragColor=vec4(vivo*foco*smoothstep(.5,.62,a1)*.55*(1.-smoothstep(1.55,2.,uP)));`)};
  mCen.customProgramCacheKey=()=>'ceniza';pon(c.ceniza,mCen).castShadow=false;

  function letrero(txt,anio){mCart.map?.dispose();mCart.map=tex(lienzo(1024,640,(q,w,h)=>{q.fillStyle='#a07a4e';q.fillRect(0,0,w,h);for(let x=0;x<w;x+=9){q.fillStyle=`rgba(60,35,12,${.05+.05*R()})`;q.fillRect(x,0,3,h)}for(let i=0;i<3000;i++){q.fillStyle=R()>.5?'#ffe6b812':'#2a140714';q.fillRect(R()*w,R()*h,RR(2,22),1.5)}
    q.fillStyle='#17100bee';q.textAlign='center';q.translate(w/2,0);q.rotate(-.015);let s=160;do{q.font=`${s-=6}px "Permanent Marker",cursive`}while(q.measureText(txt).width>w*.88&&s>50);q.fillText(txt,0,190+s*.32);q.font='290px "Permanent Marker",cursive';q.fillText(anio,0,540,w*.86)}));mCart.needsUpdate=true}
  let hojas=[];
  function cartas(l){hojas.forEach(m=>{g.remove(m);m.material.map.dispose();m.material.dispose()});hojas=l.slice(0,MAXC).map((x,i)=>{const m=M({roughness:.85,map:papel(x)});return pon(una('hj'+i,()=>hoja(.185,.25,.12,...SITIOS[i])),m)})}
  function soltar(){hojas.forEach(m=>m.material.map.dispose());mCart.map?.dispose();g.traverse(o=>{if(o.isMesh){o.material.dispose();o.customDepthMaterial?.dispose()}});g.removeFromParent()}
  return{g,U:Uv,tipo,letrero,cartas,soltar,vel:new THREE.Vector2(),nI:0}
}
function papel({de,texto}){return tex(lienzo(560,756,(g,w,h)=>{g.fillStyle='#e6dcc4';g.fillRect(0,0,w,h);for(let i=0;i<2000;i++){g.fillStyle=R()>.5?'#ffffff14':'#6a4a2010';g.fillRect(R()*w,R()*h,RR(1,9),RR(1,3))}
  g.strokeStyle='#5a6a9040';g.lineWidth=2;let s=112,ls;const parte=()=>{g.font=`500 ${s}px Caveat,cursive`;ls=[];for(const par of texto.split('\n')){let l='';for(const p of par.split(/\s+/)){if(l&&g.measureText(l+' '+p).width>w-90){ls.push(l);l=p}else l=l?l+' '+p:p}ls.push(l)}if(de)ls.push('— '+de)};
  parte();while((ls.length*s*1.05>h-80||ls.some(l=>g.measureText(l).width>w-70))&&s>22){s-=4;parte()}
  for(let y=80+s*.2;y<h-20;y+=s*1.05){g.beginPath();g.moveTo(30,y);g.lineTo(w-30,y);g.stroke()}g.fillStyle='#1b2750';ls.forEach((l,i)=>g.fillText(l,42,75+s*.2+i*s*1.05))}))}
