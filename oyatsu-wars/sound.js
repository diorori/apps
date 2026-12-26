"use strict";
/* ---------- sound effects and music, all synthesized ---------- */
let ac=null, soundOn=true, master=null, noiseBuf=null;
function audio(){
  if(!ac){
    ac=new (window.AudioContext||window.webkitAudioContext)();
    const comp=ac.createDynamicsCompressor(); comp.threshold.value=-18; comp.ratio.value=6; master=ac.createGain(); master.gain.value=.9; master.connect(comp).connect(ac.destination);
    noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate); const d=noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  }
  if(ac.state==="suspended") ac.resume();
  return ac;
}
function envelope(src,t,dur,vol,attack,out){ const v=ac.createGain(); v.gain.setValueAtTime(.0001,t); v.gain.exponentialRampToValueAtTime(vol,t+attack); v.gain.exponentialRampToValueAtTime(.0001,t+dur); src.connect(v).connect(out||master); src.start(t); src.stop(t+dur+.02); }
/* a tone sliding from f0 to f1 */
function tone(type,f0,f1,dur,vol,delay=0,attack=.005){ const t=ac.currentTime+delay, o=ac.createOscillator(); o.type=type; o.frequency.setValueAtTime(f0,t); if(f1!==f0) o.frequency.exponentialRampToValueAtTime(f1,t+dur); envelope(o,t,dur,vol,attack); }
/* filtered noise sliding from f0 to f1 */
function noise(type,f0,f1,dur,vol,delay=0,q=1,attack=.003){ const t=ac.currentTime+delay, s=ac.createBufferSource(), f=ac.createBiquadFilter(); s.buffer=noiseBuf; s.loop=true; f.type=type; f.Q.value=q; f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(f1,t+dur); s.connect(f); envelope({connect:x=>f.connect(x),start:x=>s.start(x,Math.random()*.5),stop:x=>s.stop(x)},t,dur,vol,attack); }
function beep(f,d=.08,type="triangle",vol=.08,delay=0){ if(!soundOn) return; try{ audio(); tone(type,f,f,d,vol,delay); }catch(e){} }
const vary=()=>.9+Math.random()*.2;
const SFX={
  slash:[70,k=>{ noise("bandpass",6500*k,1400,.13,.5,0,2.5); tone("triangle",1500*k,500,.07,.1); }],
  rapid:[90,k=>{ [0,.05,.1].forEach((d,i)=>noise("highpass",3000+i*900,7000,.05,.22,d)); }],
  punch:[70,k=>{ tone("sine",210*k,55,.13,.5); noise("lowpass",1500,200,.09,.35); }],
  slam:[120,k=>{ tone("sine",120*k,32,.42,.75); noise("lowpass",900,80,.35,.55); noise("bandpass",2500,600,.08,.3); }],
  shot:[80,k=>{ tone("square",1100*k,260,.11,.09); tone("sine",700*k,1400,.07,.14); }],
  arrow:[80,k=>{ noise("bandpass",2000,8000*k,.13,.6,0,3); tone("triangle",300*k,160,.07,.3); }],
  magic:[140,k=>{ [0,1,2,3].forEach(i=>tone("sine",700*k*Math.pow(1.335,i),720*k*Math.pow(1.335,i),.16,.09,i*.035)); noise("highpass",5000,9000,.2,.08); }],
  beam:[160,k=>{ tone("sawtooth",1500*k,140,.32,.14); tone("square",750*k,70,.32,.07); noise("bandpass",4000,500,.3,.28,0,1.5); }],
  bite:[90,k=>{ noise("bandpass",2200*k,900,.04,.45,0,3); noise("bandpass",1800*k,700,.05,.45,.07,3); }],
  squish:[55,k=>{ tone("sine",520*k,140,.1,.22); noise("lowpass",2500,300,.07,.16); }],
  hit:[55,k=>{ tone("triangle",260*k,90,.08,.28); noise("bandpass",3000*k,800,.06,.3); }],
  crit:[120,k=>{ tone("sine",1760,1760,.35,.14); tone("sine",2637,2637,.3,.1,.02); tone("sine",160,40,.22,.55); noise("highpass",2500,6000,.14,.3); }],
  pop:[60,k=>{ tone("sine",260*k,1050*k,.09,.28); noise("bandpass",1800,3600,.08,.22,.02,2); }],
  boing:[60,k=>{ tone("sine",190*k,620*k,.09,.3); tone("sine",620*k,330*k,.13,.22,.09); tone("triangle",380*k,900*k,.1,.08); }],
  heal:[200,k=>{ [1047,1319,1568,2093].forEach((f,i)=>tone("sine",f,f,.22,.07,i*.06,.02)); }],
  coin:[80,()=>{ tone("square",988,988,.07,.08); tone("square",1319,1319,.2,.08,.07); }],
  tap:[60,()=>{ tone("triangle",760,760,.06,.12); }],
  cannon:[300,()=>{ tone("sawtooth",90,900,.35,.14,0,.2); tone("sine",110,24,1.3,.65,.3); noise("lowpass",5000,90,1.2,.55,.3); noise("highpass",3000,900,.5,.18,.3); }],
  boom:[140,k=>{ tone("sine",90*k,28,.7,.8); noise("lowpass",2200,70,.7,.7); }],
  boss:[500,()=>{ [0,.34,.68].forEach(d=>{ tone("sawtooth",220,110,.3,.16,d); tone("square",233,116,.3,.08,d); }); tone("sine",60,35,1.4,.5,0,.3); }],
  win:[500,()=>{ [523,659,784,1047,784,1047,1319].forEach((f,i)=>{ tone("square",f,f,i>4?.45:.16,.09,i*.12); tone("triangle",f/2,f/2,.2,.16,i*.12); }); noise("highpass",6000,9000,.7,.12,.72); }],
  lose:[500,()=>{ [392,370,330,262].forEach((f,i)=>tone("triangle",f,f*.97,.34,.18,i*.22)); }],
  roll:[60,k=>{ noise("lowpass",900*k,200,.08,.4); tone("sine",180*k,80,.08,.35); }],
  charge:[400,()=>{ tone("sawtooth",110,880,1.5,.1,0,.8); tone("square",116,930,1.5,.05,0,.8); [0,.4,.8,1.1,1.35].forEach(d=>tone("square",1200,1200,.07,.09,d)); }],
  cutin:[300,()=>{ noise("bandpass",600,9000,.28,.4,0,2); [1047,1397,1760,2093].forEach((f,i)=>tone("square",f,f,.3,.07,.18+i*.05)); tone("sine",90,40,.4,.5,.18); }],
  star:[60,k=>{ tone("sine",1319*k,1319*k,.25,.2); tone("sine",1976*k,1976*k,.3,.12,.03); noise("highpass",6000,9000,.12,.1); }],
  reveal:[100,()=>{ [784,988,1175,1568].forEach((f,i)=>tone("square",f,f,.18,.07,i*.07)); noise("highpass",5000,10000,.5,.16); }]
};
const lastPlayed={};
function sfx(name){
  if(!soundOn||!SFX[name]) return;
  try{ audio(); const [gap,fn]=SFX[name], now=performance.now(); if(now-(lastPlayed[name]||0)<gap) return; lastPlayed[name]=now; fn(vary()); }catch(e){}
}
/* an original battle tune: melody, bass, kick and hi-hat. Faster while a boss is out. */
const TUNE=[72,0,76,79,0,76,74,0,71,74,0,79,77,76,74,0,72,0,76,79,0,84,81,0,79,76,74,71,72,0,0,0,
  69,0,72,76,0,72,81,0,79,0,76,72,74,76,74,0,65,69,72,77,76,0,72,0,74,0,79,0,83,0,86,0],
  BASS=[48,43,45,43,48,45,41,43,45,45,48,43,41,48,43,43];
const hz=n=>440*Math.pow(2,(n-69+musicKey)/12);
/* per world (0-4, 5 = versus): key shift, seconds per step, melody voice */
const MOODS=[[0,.16,"square"],[5,.165,"triangle"],[-2,.155,"square"],[3,.145,"square"],[-5,.15,"sawtooth"],[2,.15,"square"]];
let musicStep=0, musicNext=0, musicHurry=false, musicKey=0, musicWorld=0, musicWanted=()=>false;
setInterval(()=>{
  if(!soundOn||!ac||ac.state!=="running"||document.hidden||!musicWanted()){ musicStep=0; musicNext=0; return; }
  const [key,tempo,voice]=MOODS[musicWorld]; musicKey=key+(musicHurry?1:0); const beat=musicHurry?tempo*.82:tempo; if(musicNext<ac.currentTime) musicNext=ac.currentTime+.05;
  while(musicNext<ac.currentTime+.2){
    const d=musicNext-ac.currentTime, n=TUNE[musicStep%TUNE.length];
    if(n){ tone(voice,hz(n),hz(n),.13,.028,d); tone("triangle",hz(n),hz(n),.18,.06,d); }
    if(musicHurry&&musicStep%2===1) noise("bandpass",3000,3000,.05,.08,d,3);
    const b=BASS[(musicStep>>2)%BASS.length];
    if(musicStep%2===0) tone("triangle",hz(musicStep%4?b+12:b),hz(musicStep%4?b+12:b),.15,.11,d);
    if(musicStep%4===0) tone("sine",150,45,.12,.3,d);
    if(musicHurry&&musicStep%4===3) tone("sine",120,45,.1,.22,d);
    if(musicStep%4===2) noise("highpass",1800,1800,.09,.09,d);
    noise("highpass",8000,8000,.03,.035,d);
    musicStep++; musicNext+=beat;
  }
},60);
addEventListener("pointerdown",()=>{ if(soundOn) try{ audio(); }catch(e){} });
