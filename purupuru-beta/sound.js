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
  fire:[90,k=>{ noise("lowpass",500*k,2600,.12,.5,0,.8,.05); noise("lowpass",2600*k,240,.5,.5,.1); tone("sawtooth",90*k,42,.45,.12); }],
  thunder:[130,k=>{ noise("highpass",3000,900,.06,.7); noise("bandpass",5200*k,300,.32,.5,.02,1.2); tone("square",1900*k,60,.16,.12); tone("sine",85,26,.75,.7,.05); noise("lowpass",700,60,.9,.5,.08); }],
  ice:[110,k=>{ [2093,2794,3520,4186].forEach((f,i)=>tone("sine",f*k,f*k*.98,.26,.06,i*.022)); noise("highpass",7000,4000,.12,.3); noise("bandpass",3600*k,1500,.1,.3,.05,4); }],
  splash:[90,k=>{ noise("bandpass",900*k,2600,.1,.4,0,1.2); noise("lowpass",2400*k,420,.34,.42,.05); tone("sine",300*k,820*k,.1,.18); tone("sine",420*k,1100*k,.09,.12,.08); }],
  clang:[80,k=>{ [1240,1873,2911,4170].forEach((f,i)=>tone("triangle",f*k,f*k*.996,.34-i*.05,.12-i*.02)); noise("highpass",5000,8000,.04,.4); tone("sine",190*k,70,.1,.35); }],
  roar:[700,()=>{ noise("bandpass",240,520,.35,.8,0,3,.08); noise("bandpass",520,130,.8,.9,.3,2.4,.04); tone("sawtooth",92,54,1.05,.28,0,.1); tone("sawtooth",69,40,1.05,.22,.02,.1); tone("sine",60,30,1.1,.5,.05,.1); }],
  levelup:[150,()=>{ [523,659,784,1047,1319].forEach((f,i)=>{ tone("triangle",f,f,.2,.14,i*.055); tone("square",f*2,f*2,.12,.03,i*.055); }); noise("highpass",7000,11000,.4,.08,.22); }],
  reveal:[100,()=>{ [784,988,1175,1568].forEach((f,i)=>tone("square",f,f,.18,.07,i*.07)); noise("highpass",5000,10000,.5,.16); }]
};
const lastPlayed={};
function sfx(name){
  if(!soundOn||!SFX[name]) return;
  try{ audio(); const [gap,fn]=SFX[name], now=performance.now(); if(now-(lastPlayed[name]||0)<gap) return; lastPlayed[name]=now; fn(vary()); }catch(e){}
}
/* ---------- music: one recorded loop for every stage. The files carry a quarter second of their own wrap-around at both ends, so the loop has no gap ---------- */
const SONG_OF=["s13","s17","s04","s01","s22","s06", "s08","s07","s10","s11","s09","s12", "s16","s14","s03","s26","s21","s18", "s15","s02","s19","s23","s05","s24", "s25","s27","s28","s29","s20","s30"];
const LOOP_PAD=.25, songs={}; let musicHurry=false, musicWanted=()=>false, songNow=null, musicBus=null;
/* which song belongs to the screen: the battle's own, otherwise the title song */
const songFor=()=>musicWanted()?(view.snap.mode==="story"?SONG_OF[view.snap.stage]:"versus"):OPTS.music&&!(view&&!view.done)&&!starting?"title":null;
async function fetchSong(id){
  if(songs[id]) return songs[id]; songs[id]={buf:null}; const keep=Object.keys(songs).filter(k=>k!==id&&k!=="title"); if(keep.length>2) delete songs[keep[0]];
  try{ const r=await fetch("music/"+id+".mp3"+VER); if(!r.ok) throw 0; const data=await r.arrayBuffer(); songs[id].buf=await new Promise((ok,no)=>ac.decodeAudioData(data,ok,no)); }catch(e){ songs[id].failed=true; }
  return songs[id];
}
function stopSong(fade=.7){ if(!songNow) return; const {src,gain}=songNow, t=ac.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value,t); gain.gain.linearRampToValueAtTime(0,t+fade); src.stop(t+fade+.05); songNow=null; }
setInterval(()=>{
  if(!ac||ac.state!=="running") return;
  const id=document.hidden?null:songFor();
  if(songNow&&songNow.id!==id) stopSong(id?.9:.5);
  if(!id) return;
  if(!songNow){
    const s=songs[id]; if(!s){ fetchSong(id); return; } if(!s.buf) return;
    if(!musicBus){ musicBus=ac.createGain(); musicBus.gain.value=.62; musicBus.connect(ac.destination); }
    const src=ac.createBufferSource(), gain=ac.createGain(), t=ac.currentTime+.05; src.buffer=s.buf; src.loop=true; src.loopStart=LOOP_PAD+.03; src.loopEnd=LOOP_PAD+.03+(LOOPS[id]||s.buf.duration-2*LOOP_PAD-.05);
    gain.gain.setValueAtTime(.0001,t); gain.gain.linearRampToValueAtTime(1,t+(id==="title"?.8:.15)); src.connect(gain).connect(musicBus); src.start(t,LOOP_PAD+.03); songNow={id,src,gain};
  }
  /* a boss makes the band play a little faster */
  const want=musicHurry&&id!=="title"?1.06:1; if(songNow.rate!==want){ songNow.rate=want; songNow.src.playbackRate.setTargetAtTime(want,ac.currentTime,.4); }
},120);
/* exact loop lengths in seconds, filled in when the music is exported */
const LOOPS={"s01":71.11111,"s02":54.08451,"s03":58.18182,"s04":47.40741,"s05":51.2,"s06":53.33333,"s07":73.84615,"s08":36.92308,"s09":61.93548,"s10":91.42857,"s11":45.17647,"s12":48.60759,"s13":58.18182,"s14":98.46154,"s15":68.57143,"s16":41.73913,"s17":46.82927,"s18":57.31343,"s19":69.81818,"s20":64.0,"s21":73.84615,"s22":60.0,"s23":48.0,"s24":55.65217,"s25":43.63636,"s26":61.93548,"s27":66.2069,"s28":66.2069,"s29":54.08451,"s30":50.52632,"title":65.08475,"versus":43.63636};
addEventListener("pointerdown",()=>{ if(soundOn) try{ audio(); }catch(e){} });
