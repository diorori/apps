"use strict";
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{ const e=document.createElement(tag); if(text!==undefined) e.textContent=text; if(cls) e.className=cls; return e; };
const btn=(text,fn,cls,off)=>{ const b=el("button",text,cls); b.disabled=!!off; b.onclick=()=>{ beep(620,.05); fn(); }; return b; };
const row=(...kids)=>{ const d=el("div",undefined,"row"); d.append(...kids); return d; };

/* ---------- save data ---------- */
const SAVE_KEY="oyatsu-wars-save-v1";
function freshSave(){ const owned={}; STARTERS.forEach(i=>owned[i]={lv:1,plus:0}); return {v:1,name:"",coins:300,candy:200,owned,deck:STARTERS.slice(),cleared:[]}; }
/* rebuild from untrusted input (storage or an imported file) */
function cleanSave(d){
  if(!d||d.v!==1||typeof d.owned!=="object") return null;
  const int=(v,lo,hi)=>Math.max(lo,Math.min(hi,Math.floor(+v)||0));
  const s=freshSave();
  s.name=String(d.name||"").slice(0,8); s.coins=int(d.coins,0,1e9); s.candy=int(d.candy,0,1e9);
  CHARS.forEach((_,i)=>{ const o=d.owned[i]; if(o) s.owned[i]={lv:int(o.lv,1,MAX_LV),plus:int(o.plus,0,MAX_PLUS)}; });
  s.deck=[...new Set((Array.isArray(d.deck)?d.deck:[]).filter(i=>Number.isInteger(i)&&s.owned[i]))].slice(0,8);
  if(!s.deck.length) s.deck=STARTERS.slice();
  s.cleared=[...new Set((Array.isArray(d.cleared)?d.cleared:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<STAGES.length))];
  return s;
}
let SV=(()=>{ try{ return cleanSave(JSON.parse(localStorage.getItem(SAVE_KEY))); }catch(e){ return null; } })()||freshSave();
function store(){ try{ localStorage.setItem(SAVE_KEY,JSON.stringify(SV)); }catch(e){} }
const myDeck=()=>SV.deck.map(i=>({i,lv:SV.owned[i].lv,plus:SV.owned[i].plus}));
const openStage=()=>Math.min(STAGES.length-1,SV.cleared.length?Math.max(...SV.cleared)+1:0);

/* ---------- sound ---------- */
let ac=null, soundOn=true, lastHit=0;
function beep(f,d=.08,type="triangle",vol=.08,delay=0){
  if(!soundOn) return;
  try{ ac=ac||new (window.AudioContext||window.webkitAudioContext)(); ac.resume();
    const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+delay; o.type=type; o.frequency.value=f;
    v.gain.setValueAtTime(vol,t); v.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(v).connect(ac.destination); o.start(t); o.stop(t+d);
  }catch(e){}
}

/* ---------- battle screen ---------- */
let view=null; /* {snap, me, side, cam, follow, effects, shown:Map, done} */
function statsOf(type){ return type>=0?CHARS[type]:FOES[-1-type]; }
function buildHud(){
  const box=$("cards"); box.textContent="";
  const deck=view.deck;
  view.cards=deck.map((d,k)=>{
    const s=charStats(d.i,d.lv,d.plus), b=el("button",undefined,"card");
    const shade=el("i"), cost=el("span",s.cost+"円");
    b.append(charIcon(d.i,46),cost,shade); b.title=s.name;
    b.onclick=()=>sendCommand({c:"spawn",k});
    box.append(b); return {b,shade,s};
  });
}
function applySnap(s){
  if(!view) return;
  view.snap=s;
  const now=performance.now();
  s.fx.forEach(([t,a,b])=>{
    if(t==="hit"){ view.effects.push({t,x:a,from:b,at:now}); if(now-lastHit>120){ lastHit=now; beep(140,.05,"square",.03); } }
    else if(t==="cannon"){ view.effects.push({t,side:a,at:now}); beep(70,.6,"sawtooth",.15); }
    else if(t==="boss"){ view.effects.push({t,at:now}); [200,150,100].forEach((f,i)=>beep(f,.3,"sawtooth",.1,i*.18)); }
    else if(t==="base") view.shake=now;
    else if(t!=="spawn") view.effects.push({t,x:a,at:now});
  });
  const me=s.players[view.me];
  view.cards.forEach((c,k)=>{
    const wait=me.cd[k]||0;
    c.b.disabled=me.money<c.s.cost||wait>0;
    c.shade.style.height=(wait/c.s.cd*100)+"%";
  });
  $("money").textContent=me.money+" / "+walletMax(me.wlv)+"円";
  $("wallet").textContent=me.wlv>=7?"お財布 最大":"お財布Lv"+(me.wlv+1)+"→ "+walletCost(me.wlv)+"円";
  $("wallet").disabled=me.wlv>=7||me.money<walletCost(me.wlv);
  $("cannon").textContent=me.cannon>=CANNON_TIME?"大砲 発射！":"大砲 "+Math.floor(me.cannon/CANNON_TIME*100)+"%";
  $("cannon").disabled=me.cannon<CANNON_TIME;
  $("who").textContent=(s.mode==="story"?STAGES[s.stage].name:"対戦")+"　"+s.players.map(p=>(s.mode==="versus"?(p.side===view.side?"味方 ":"敵 "):"")+p.name).join("・");
  if(s.over&&!view.done){ view.done=true; setTimeout(()=>showResult(s),900); }
}
const sx=x=>view.side===1?x:FIELD-x; /* my own castle is always on the right */
function renderBattle(){
  if(!view||$("battle").classList.contains("hide")) return;
  const cv=$("field"), W=cv.clientWidth, H=cv.clientHeight, d=window.devicePixelRatio||1;
  if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){ cv.width=Math.round(W*d); cv.height=Math.round(H*d); }
  const g=cv.getContext("2d"), s=view.snap, now=performance.now();
  const viewW=Math.max(560,Math.min(FIELD,W/H*380)), k=W/viewW;
  if(view.cam===null) view.cam=FIELD-viewW;
  if(view.follow){
    /* follow the middle between the two front lines */
    const front=side=>{ const xs=s.units.filter(u=>u[2]===side).map(u=>sx(u[3])); return xs.length?(side===view.side?Math.min(...xs):Math.max(...xs)):sx(BASE_X[side]); };
    const want=(front(0)+front(1))/2-viewW/2;
    view.cam+=(want-view.cam)*.05;
  }
  view.cam=Math.max(0,Math.min(FIELD-viewW,view.cam));
  const ground=H/k-60;
  g.setTransform(d,0,0,d,0,0);
  const bg=s.mode==="story"?WORLDS[STAGES[s.stage].world].bg:["#bfe9ff","#8fd19a"];
  const grad=g.createLinearGradient(0,0,0,H); grad.addColorStop(0,bg[0]); grad.addColorStop(1,bg[1]); g.fillStyle=grad; g.fillRect(0,0,W,H);
  const quake=view.shake&&now-view.shake<120?Math.random()*4-2:0;
  g.setTransform(d*k,0,0,d*k,(-view.cam*k+quake)*d,0);
  g.fillStyle="#00000018"; for(let x=60;x<FIELD;x+=190){ g.beginPath(); g.arc(x,ground+10,70+(x%3)*20,Math.PI,0); g.fill(); }
  g.fillStyle="#a9713f"; g.fillRect(0,ground,FIELD,H/k-ground); g.fillStyle="#7cbf4f"; g.fillRect(0,ground,FIELD,10);
  [0,1].forEach(side=>{
    const x=sx(BASE_X[side]), mine=side===view.side, germ=s.mode==="story"&&side===0, b=s.bases[side];
    g.strokeStyle=INK; g.lineWidth=3;
    g.fillStyle=germ?"#5b4380":mine?"#ffb3c7":"#9fc8ff"; box(g,x-48,ground-120,96,120,8); g.fill(); g.stroke();
    for(let i=-48;i<48;i+=34){ g.fillRect(x+i,ground-140,26,22); g.strokeRect(x+i,ground-140,26,22); }
    g.fillStyle="#3a2a2a"; box(g,x-18,ground-48,36,48,[18,18,0,0]); g.fill();
    g.fillStyle="#000a"; g.fillRect(x-52,ground+18,104,18); g.fillStyle="#ff6b6b"; g.fillRect(x-50,ground+20,100*Math.max(0,b.hp)/b.max,14);
    g.fillStyle="#fff"; g.font="bold 13px sans-serif"; g.textAlign="center"; g.fillText(Math.ceil(b.hp),x,ground+32);
  });
  const seen=new Set();
  s.units.forEach(([id,type,side,x,hp,flags,size])=>{
    seen.add(id);
    let at=view.shown.get(id); at=at===undefined?x:at+(x-at)*.3; view.shown.set(id,at);
    const c=statsOf(type), enemy=type<0, px=sx(at), lift=(id%5)*5-10;
    const moving=!(flags&11), bob=moving?Math.abs(Math.sin(now/130+id))*5:0;
    g.save(); g.translate(px,ground+lift-bob);
    const faceLeft=side===view.side; if(!faceLeft) g.scale(-1,1);
    if(flags&1) g.translate(-9,0);
    if(flags&8) g.rotate(.25);
    const z=.62*size; g.scale(z,z);
    drawCreature(g,enemy?c[1]:c[2],enemy?c[2]:c[3],enemy?"":c[4],enemy);
    g.restore();
    if(flags&2){ g.fillStyle="#7fdcff77"; box(g,px-28*size,ground+lift-60*size,56*size,60*size,8); g.fill(); }
    else if(flags&4){ g.font="14px sans-serif"; g.textAlign="center"; g.fillStyle="#245"; g.fillText("おそい",px,ground+lift+2); }
    if(hp<100){ g.fillStyle="#0008"; g.fillRect(px-18,ground+lift-64*size,36,5); g.fillStyle=side===view.side?"#6ee07a":"#ff7b7b"; g.fillRect(px-18,ground+lift-64*size,36*hp/100,5); }
  });
  [...view.shown.keys()].forEach(id=>{ if(!seen.has(id)) view.shown.delete(id); });
  view.effects=view.effects.filter(e=>now-e.at<(e.t==="boss"?1800:450));
  view.effects.forEach(e=>{
    const age=(now-e.at)/450;
    g.textAlign="center";
    if(e.t==="hit"){
      if(e.from){ g.strokeStyle="rgba(255,255,255,"+(1-age)+")"; g.lineWidth=4; g.beginPath(); g.moveTo(sx(e.from),ground-40); g.quadraticCurveTo(sx((e.from+e.x)/2),ground-120,sx(e.x),ground-30); g.stroke(); }
      g.fillStyle="rgba(255,240,120,"+(1-age)+")"; const px=sx(e.x); path(g,Array.from({length:12},(_,i)=>{ const r=(i%2?8:22)*(.5+age); return [px+Math.cos(i*.524)*r,ground-35+Math.sin(i*.524)*r]; })); g.fill();
    }
    else if(e.t==="dead"){ g.fillStyle="rgba(255,255,255,"+(1-age)+")"; circ(g,sx(e.x),ground-40-age*80,14); g.fill(); }
    else if(e.t==="heal"){ g.fillStyle="#1e9e52"; g.font="bold 24px sans-serif"; g.fillText("＋",sx(e.x),ground-70-age*30); }
    else if(e.t==="crit"){ g.fillStyle="#e8343f"; g.font="bold 24px sans-serif"; g.fillText("会心！",sx(e.x),ground-80-age*20); }
    else if(e.t==="cannon"){ const from=sx(BASE_X[e.side]), to=sx(BASE_X[1-e.side]); g.strokeStyle="rgba(255,220,80,"+(1-age)+")"; g.lineWidth=60*(1-age); g.beginPath(); g.moveTo(from,ground-70); g.lineTo(from+(to-from)*Math.min(1,age*2.5),ground-30); g.stroke(); }
    else if(e.t==="boss"){ g.fillStyle="#d01030"; g.font="bold 44px sans-serif"; g.fillText("ボス出現！",view.cam+viewW/2,ground-170); }
  });
}
function showResult(s){
  if(!view) return;
  const win=s.over.win===view.side, box_=$("overlay"); box_.textContent=""; box_.classList.remove("hide");
  const h=el("h1",win?"勝利！":"敗北…"), lines=el("div",undefined,"panel");
  (win?[523,659,784,1047]:[392,330,262]).forEach((f,i)=>beep(f,.25,"square",.1,i*.15));
  if(s.mode==="story"){
    const st=STAGES[s.stage];
    if(win){
      const first=!SV.cleared.includes(s.stage), candy=first?st.first:5, coins=first?st.coins:Math.round(st.coins*.6);
      SV.coins+=coins; SV.candy+=candy; if(first) SV.cleared.push(s.stage); store();
      lines.append(el("div","コイン +"+coins+"　星あめ +"+candy+(first?"（初クリア）":"")));
      if(s.stage%6===5) lines.append(el("p",WORLDS[st.world].outro));
    } else { const c=Math.round(st.coins*.15); SV.coins+=c; store(); lines.append(el("div","コイン +"+c+"（はげまし）。育成やガチャで強くして、また挑むのだ。")); }
  } else { const c=win?300:120, a=win?10:4; SV.coins+=c; SV.candy+=a; store(); lines.append(el("div","コイン +"+c+"　星あめ +"+a)); }
  const r=el("div",undefined,"row");
  if(net.role==="guest") r.append(el("div","部屋の主がもどるのを待つのだ"),btn("部屋を出る",()=>leaveRoom()));
  else r.append(btn(net.role==="host"?"部屋にもどる":"ホームへ",()=>endBattle(),"main"));
  box_.append(h,lines,r);
}
