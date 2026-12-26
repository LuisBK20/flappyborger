// Sonido sintetizado: leña, petardos lejanos, campanas y una cumbia apagada en la casa de al lado.
const Sonido=(()=>{
  let x,out,rev,ruido,roar,cal,musG,on=true,nPop=0,nPas=0,paso=0;
  const r=Math.random;
  function iniciar(){if(x){x.resume();return}
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;x=new AC();x.resume();
    const comp=x.createDynamicsCompressor();comp.connect(x.destination);out=x.createGain();out.gain.value=on?.9:0;out.connect(comp);
    const n=x.sampleRate*3.6,ir=x.createBuffer(2,n,x.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(r()*2-1)*Math.pow(1-i/n,3.2)}
    rev=x.createConvolver();rev.buffer=ir;const rg=x.createGain();rg.gain.value=.5;rev.connect(rg).connect(out);
    const m=x.sampleRate*4;ruido=x.createBuffer(1,m,x.sampleRate);const d=ruido.getChannelData(0);let b=0;for(let i=0;i<m;i++){b=(b+.02*(r()*2-1))/1.02;d[i]=b*3.5}
    const capa=(f,q,t,g)=>{const s=x.createBufferSource();s.buffer=ruido;s.loop=true;s.playbackRate.value=t;const k=x.createBiquadFilter();k.type=q;k.frequency.value=f;const a=x.createGain();a.gain.value=g;s.connect(k).connect(a).connect(out);s.start();return a};
    capa(260,'lowpass',.7,.1);roar=capa(420,'lowpass',1,0);cal=capa(1500,'highpass',1.6,0);
    musG=x.createGain();musG.gain.value=0;const lp=x.createBiquadFilter();lp.type='lowpass';lp.frequency.value=620;lp.Q.value=.6;musG.connect(lp);lp.connect(rev);const s=x.createGain();s.gain.value=.55;lp.connect(s).connect(out);musG.gain.linearRampToValueAtTime(.16,x.currentTime+5);
    nPas=x.currentTime+.6}
  function golpe(t,dur,f,g,tipo,dest,pan=0){const s=x.createBufferSource();const l=Math.ceil(x.sampleRate*dur),bf=x.createBuffer(1,l,x.sampleRate),d=bf.getChannelData(0);for(let i=0;i<l;i++)d[i]=(r()*2-1)*Math.pow(1-i/l,5);s.buffer=bf;const k=x.createBiquadFilter();k.type=tipo;k.frequency.value=f;k.Q.value=1.1;const a=x.createGain();a.gain.value=g;let e=s.connect(k).connect(a);if(x.createStereoPanner){const p=x.createStereoPanner();p.pan.value=pan;e=e.connect(p)}e.connect(dest);s.start(t)}
  function nota(t,f,d,g,tipo){for(const de of tipo=='sawtooth'?[-6,6]:[0]){const o=x.createOscillator(),a=x.createGain();o.type=tipo;o.frequency.value=f;o.detune.value=de;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.02);a.gain.setValueAtTime(g*.8,t+d*.7);a.gain.linearRampToValueAtTime(0,t+d);o.connect(a).connect(musG);o.start(t);o.stop(t+d+.05)}}
  // melodía original en la menor pentatónica; corcheas, 4 compases por acorde
  const mel=[69,0,72,69,76,0,74,72, 74,0,72,69,67,0,69,0, 69,0,72,74,76,0,79,76, 74,72,69,0,69,0,0,0, 72,0,76,72,79,0,76,0, 74,0,76,74,72,0,69,0, 67,0,69,72,74,0,72,69, 67,64,69,0,69,0,0,0];
  const baj=[45,45,48,45,48,43,43,45],hz=m=>440*Math.pow(2,(m-69)/12);
  function cuadro(F){if(!x||x.state!='running')return;const t=x.currentTime;
    roar.gain.setTargetAtTime(F*(.75+.25*Math.sin(t*2.7)*Math.sin(t*1.1)),t,.2);cal.gain.setTargetAtTime(F*.1,t,.2);
    if(F>.02&&t>nPop){const n=r()<.2?4:1;for(let i=0;i<n;i++)golpe(t+r()*.12,.006+r()*.035,900+r()*4200,(.1+r()*r()*.7)*(.35+F*.6),'bandpass',out,r()*1.2-.6);nPop=t+(.02+r()*r()*.42)/(.3+F)}
    const c=60/92/2;while(nPas<t+.25){const i=paso%64,co=Math.floor(i/8),b=i%8,T=nPas;if(paso>=16&&mel[i]&&(paso>>6)%3<2)nota(T,hz(mel[i]),c*(mel[(i+1)%64]?.9:1.7),.11,'sawtooth');
      if(b==0||b==4)nota(T,hz(baj[co]-(b==0?0:5)),c*1.5,.5,'triangle');if(b==3||b==7)nota(T,hz(baj[co]+(b==3?7:12)),c*.8,.32,'triangle');
      if(b%4==2)for(const k of[0,3,7])nota(T,hz(baj[co]+12+k),c*.5,.07,'sawtooth');
      golpe(T,b%4==0?.13:.045,1500,.5,'bandpass',musG);if(b%4==2||b%4==3)golpe(T,.09,240,.9,'bandpass',musG);nPas+=c;paso++}}
  function petardo(p=0,cerca=.4){if(!x)return;const t=x.currentTime+.35+r()*.8;golpe(t,.5+r()*.5,130+r()*160,1.9*cerca,'lowpass',rev,p);golpe(t,.14,500,.8*cerca,'lowpass',out,p);if(r()<.45)for(let i=0;i<16;i++)golpe(t+.35+r()*.8,.012,2300,.09,'bandpass',rev,p)}
  function campana(){if(!x)return;const t=x.currentTime+.05;[[.5,.5,9],[1,.42,7],[1.19,.3,5],[1.5,.2,4],[2,.32,3.4],[2.74,.14,2],[3.0,.12,1.6],[4.1,.07,1]].forEach(([m,g,d])=>{const o=x.createOscillator(),a=x.createGain();o.frequency.value=311*m*(1+(r()-.5)*.002);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g*.12,t+.006);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(rev);a.connect(out);o.start(t);o.stop(t+d+.1)});golpe(t,.05,1400,.12,'bandpass',rev)}
  function fosforo(){if(!x)return;const t=x.currentTime;for(let i=0;i<9;i++)golpe(t+i*.022,.05,3600+r()*1500,.2,'bandpass',out);golpe(t+.2,1.1,2400,.5,'bandpass',out)}
  function sub(t,f0,f1,d,g){const o=x.createOscillator(),a=x.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(out);o.start(t);o.stop(t+d+.02)}
  function trueno(f,p=0){if(!x)return;const t=x.currentTime;golpe(t,.05+f*.05,1800,1.1*f,'highpass',out,p);golpe(t,.35+f*.5,300,1.8*f,'lowpass',out,p);golpe(t,.5,700,1.5*f,'lowpass',rev,p);if(f>.5)sub(t,120,32,.5,.9*f)}
  function silbo(d){if(!x)return;const t=x.currentTime,o=x.createOscillator(),a=x.createGain();o.type='triangle';o.frequency.setValueAtTime(900,t);o.frequency.exponentialRampToValueAtTime(2600,t+d);a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(.05,t+.1);a.gain.linearRampToValueAtTime(0,t+d);o.connect(a).connect(rev);o.start(t);o.stop(t+d);golpe(t,d*1.2,2600,.4,'highpass',out)}
  function siseo(d,g=.16){if(!x)return;const t=x.currentTime,s=x.createBufferSource(),k=x.createBiquadFilter(),a=x.createGain();s.buffer=ruido;s.loop=true;s.playbackRate.value=2;k.type='highpass';k.frequency.value=2400;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g*4,t+.2);a.gain.setValueAtTime(g*4,t+d*.8);a.gain.linearRampToValueAtTime(0,t+d);s.connect(k).connect(a).connect(out);s.start(t);s.stop(t+d)}
  function pisada(f=.5){if(!x)return;const t=x.currentTime;golpe(t,.09,170,2*f,'lowpass',out);golpe(t+.01,.05,1300,.25*f,'bandpass',out)}
  function musica(g,s=4){if(x)musG.gain.setTargetAtTime(g,x.currentTime,s/3)}
  function activar(v){on=v;if(x)out.gain.setTargetAtTime(v?.9:0,x.currentTime,.15)}
  return{iniciar,cuadro,petardo,campana,fosforo,trueno,silbo,siseo,pisada,musica,activar}
})();
