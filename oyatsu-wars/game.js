"use strict";
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{ const e=document.createElement(tag); if(text!==undefined) e.textContent=text; if(cls) e.className=cls; return e; };
const btn=(text,fn,cls,off)=>{ const b=el("button",text,cls); b.disabled=!!off; b.onclick=()=>{ beep(620,.05); fn(); }; return b; };
const row=(...kids)=>{ const d=el("div",undefined,"row"); d.append(...kids); return d; };

/* ---------- save data ---------- */
const SAVE_KEY="oyatsu-wars-save-v1";
function freshSave(){ const owned={}; STARTERS.forEach(i=>owned[i]={lv:1,plus:0}); return {v:1,gift:1,hard:false,oni:[],name:"",coins:600,candy:3000,owned,deck:STARTERS.slice(),cleared:[]}; }
/* rebuild from untrusted input (storage or an imported file) */
function cleanSave(d){
  if(!d||d.v!==1||typeof d.owned!=="object") return null;
  const int=(v,lo,hi)=>Math.max(lo,Math.min(hi,Math.floor(+v)||0));
  const s=freshSave();
  s.name=String(d.name||"").slice(0,8); s.coins=int(d.coins,0,1e9); s.candy=int(d.candy,0,1e9);
  if(!d.gift) s.candy+=3000; /* one-time present for saves from the first version */
  CHARS.forEach((_,i)=>{ const o=d.owned[i]; if(o) s.owned[i]={lv:int(o.lv,1,MAX_LV),plus:int(o.plus,0,MAX_PLUS)}; });
  s.deck=[...new Set((Array.isArray(d.deck)?d.deck:[]).filter(i=>Number.isInteger(i)&&s.owned[i]))].slice(0,8);
  if(!s.deck.length) s.deck=STARTERS.slice();
  s.hard=!!d.hard;
  s.oni=[...new Set((Array.isArray(d.oni)?d.oni:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<STAGES.length))];
  s.cleared=[...new Set((Array.isArray(d.cleared)?d.cleared:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<STAGES.length))];
  return s;
}
let SV=(()=>{ try{ return cleanSave(JSON.parse(localStorage.getItem(SAVE_KEY))); }catch(e){ return null; } })()||freshSave();
function store(){ try{ localStorage.setItem(SAVE_KEY,JSON.stringify(SV)); }catch(e){} }
const myDeck=()=>SV.deck.map(i=>({i,lv:SV.owned[i].lv,plus:SV.owned[i].plus}));
const openStage=()=>Math.min(STAGES.length-1,SV.cleared.length?Math.max(...SV.cleared)+1:0);

/* screen options, kept apart from the save data */
const OPT_KEY="oyatsu-wars-opts-v1";
const OPTS=(()=>{ let o={}; try{ o=JSON.parse(localStorage.getItem(OPT_KEY))||{}; }catch(e){} return {sound:o.sound!==false,music:o.music!==false,calm:!!o.calm,fast:!!o.fast}; })();
soundOn=OPTS.sound;
function storeOpts(){ OPTS.sound=soundOn; try{ localStorage.setItem(OPT_KEY,JSON.stringify(OPTS)); }catch(e){} }

const SKILL_NAMES={boar:"猪突猛進",nutcracker:"大かみくだき",wolf:"鉄ツメ乱舞",polar:"大氷河",puppeteer:"糸地獄"};

/* ---------- battle screen ---------- */
let view=null; /* {snap, me, side, cam, follow, effects, shown:Map, done} */
musicWanted=()=>view&&!view.done&&OPTS.music;
function statsOf(type){ return type>=0?CHARS[type]:FOES[-1-type]; }
function buildHud(){
  const box=$("cards"); box.textContent="";
  const deck=view.deck;
  view.cards=deck.map((d,k)=>{
    const s=charStats(d.i,d.lv,d.plus), b=el("button",undefined,"card r"+CHARS[d.i][1]);
    const shade=el("i"), cost=el("span",s.cost+"円");
    b.append(charIcon(d.i,46),cost,shade); b.title=s.name;
    b.onclick=()=>sendCommand({c:"spawn",k});
    box.append(b); return {b,shade,s};
  });
}
function applySnap(s){
  if(!view) return;
  view.snap=s;
  const now=performance.now(), ground=view.ground||0;
  view.flips=view.flips||0;
  /* who is where, to give each hit and strike to a unit on screen */
  const near=(x,side,key,val)=>s.units.forEach(u=>{ if(u[2]===side&&Math.abs(u[3]-x)<16){ const v=view.shown.get(u[0]); if(v) v[key]=val; } });
  let numbers=0;
  s.fx.forEach(([t,a,b,c,d,e])=>{
    if(t==="atk"){ const [from,to,type,side]=[a,b,c,d], u=s.units.find(u=>u[2]===side&&u[1]===type&&Math.abs(u[3]-from)<14), lift=u?((u[0]%5)*9-20):0; attackFx(type,sx(from),sx(to),lift); }
    else if(t==="dmg"){ const [x,n,side,crit]=[a,b,c,d]; near(x,side,"hurtAt",now); if(numbers++<14) words(sx(x)+Math.random()*24-12,-62-Math.random()*26,String(n),crit?"#ff4060":side===view.side?"#ff9a9a":"#ffffff",crit?34:Math.min(30,15+Math.sqrt(n)/4),.65,.08); }
    else if(t==="dead"){ const [x,type,side]=[a,b,c], a_=attackOf(type); deathFx(sx(x),a_.color,type<0?Math.max(1,FOES[-1-type][9]):(a_.big>1.5?1.6:1),side!==view.side,0); }
    else if(t==="heal"){ const x=sx(a); ring(x,-6,"#7dffa8",b||120,.45,7); for(let i=0;i<9;i++) addPart({t:"text",x:x+Math.random()*90-45,y:-10-Math.random()*40,vy:-60,text:"＋",color:"#5cff90",size:17,life:.8,delay:i*.04}); sfx("heal"); }
    else if(t==="crit"){ words(sx(a),-110,"会心！！","#ffe066",32,.8); flash={c:"255,240,180",a:.25,life:.18,at:now}; kick(7); sfx("crit"); }
    else if(t==="cannon"){ view.effects.push({t,side:a,at:now+420}); sfx("cannon"); const from=sx(BASE_X[a]); for(let i=0;i<26;i++) addPart({t:"star",x:from+Math.random()*120-60,y:-200+Math.random()*180,vx:(from-sx(BASE_X[1-a]))*-.04,vy:0,life:.4,size:5,color:"#ffe066",delay:Math.random()*.25});
      const push=sx(BASE_X[1-a])>from?1:-1; for(let i=0;i<9;i++){ const x=from+push*(120+i*120), d=.45+i*.035; impact(x,-20,"#ffb040",2.2,d); ring(x,0,"#ffe066",110,.4,10,d); burst(x,-4,"#d8b890",6,1.3,"rock",d); }
      setTimeout(()=>{ if(view){ kick(20); flash={c:"255,250,220",a:.9,life:.45,at:performance.now()}; } },420); }
    else if(t==="boss"){ view.effects.push({t,at:now}); sfx("boss"); kick(10); musicHurry=true; }
    else if(t==="rage"){ sfx("boss"); kick(12); words(sx(BASE_X[a]),-230,"敵の反撃だ！","#ff5d6e",38,1.6); ring(sx(BASE_X[a]),-40,"#ff5d6e",240,.6,16); }
    else if(t==="tele"){ view.effects.push({t,from:a,to:b,at:now+0}); sfx("charge"); words(sx(a),-200,SKILL_NAMES[FOES[-1-c][1]]+"の構え！","#ff8a4a",26,1.3); }
    else if(t==="special"){ const x0=sx(a), x1=sx(b), col=FOES[-1-c][2]; for(let i=0;i<6;i++){ const x=x0+(x1-x0)*(i+.5)/6, wait=i*.05; impact(x,-20,"#ff7040",1.8,wait); ring(x,0,col,80,.35,9,wait); burst(x,-4,"#d8b890",7,1.4,"rock",wait); addPart({t:"pillar",x,y:0,color:col,size:34,life:.45,delay:wait}); }
      words((x0+x1)/2,-160,SKILL_NAMES[FOES[-1-c][1]]+"！！","#ffe066",40,1.2); kick(18); flash={c:"255,200,180",a:.5,life:.25,at:now}; sfx("boom"); sfx("slam"); }
    else if(t==="base"){ const x=sx(BASE_X[a]); view.baseAt[a]=now; burst(x,-70,a===view.side?"#ff9ec4":"#8a7ab0",6,1.1,"rock"); kick(a===view.side?7:4); sfx("slam"); }
    else if(t==="spawn"){ const x=sx(a); ring(x,0,"#ffffff",55,.3,8); burst(x,-6,"#fff6c0",9,.8,"star"); sfx("boing");
      /* a legendary slime gets an entrance */
      if(b>=0&&CHARS[b][1]===3){ view.cutin={i:b,at:now,mine:c===view.side}; sfx("cutin"); flash={c:"255,200,255",a:.45,life:.3,at:now}; kick(9); ring(x,-30,"#ff8ae0",150,.55,14); burst(x,-40,"#fff6a8",24,1.6,"star"); addPart({t:"pillar",x,y:0,color:"#ffd34d",size:50,life:.6}); } }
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
  $("who").textContent=(s.mode==="story"?(s.oni?"👹鬼 ":"")+STAGES[s.stage].name:"対戦")+"　"+s.players.map(p=>(s.mode==="versus"?(p.side===view.side?"味方 ":"敵 "):"")+p.name).join("・");
  if(s.over&&!view.done){ view.done=true; const x=sx(BASE_X[s.over.win?0:1]); for(let i=0;i<8;i++){ const d=i*.12; impact(x+Math.random()*90-45,-30-Math.random()*110,"#ffb040",2,d); burst(x,-60,"#c8b0a0",5,1.6,"rock",d); setTimeout(()=>{ sfx("boom"); kick(14); },d*1000); } view.fallen=s.over.win?0:1; view.fallAt=performance.now(); setTimeout(()=>showResult(s),1700); }
}
const sx=x=>view.side===1?x:FIELD-x; /* my own castle is always on the right */
function renderBattle(){
  if(!view||$("battle").classList.contains("hide")) return;
  const cv=$("field"), W=cv.clientWidth, H=cv.clientHeight, d=Math.min(2,window.devicePixelRatio||1);
  if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){ cv.width=Math.round(W*d); cv.height=Math.round(H*d); }
  const g=cv.getContext("2d"), s=view.snap, now=performance.now(), dt=Math.min(.05,(now-(view.last||now))/1000); view.last=now;
  const viewW=Math.max(440,Math.min(FIELD,W/H*380)), k=W/viewW;
  if(view.cam===null) view.cam=FIELD-viewW;
  if(view.follow){
    /* follow the middle between the two front lines */
    const front=side=>{ const xs=s.units.filter(u=>u[2]===side).map(u=>sx(u[3])); return xs.length?(side===view.side?Math.min(...xs):Math.max(...xs)):sx(BASE_X[side]); };
    const want=(front(0)+front(1))/2-viewW/2;
    view.cam+=(want-view.cam)*.05;
  }
  view.cam=Math.max(0,Math.min(FIELD-viewW,view.cam));
  const ground=H/k-60; view.ground=ground;
  updateFx(dt);
  g.setTransform(d,0,0,d,0,0);
  const world=s.mode==="story"?STAGES[s.stage].world:5, bg=s.mode==="story"?WORLDS[world].bg:["#8fd0ff","#ffeccd"];
  const grad=g.createLinearGradient(0,0,0,H); grad.addColorStop(0,bg[0]); grad.addColorStop(1,bg[1]); g.fillStyle=grad; g.fillRect(0,0,W,H);
  const quake=OPTS.calm?0:shake, qx=(Math.random()-.5)*quake, qy=(Math.random()-.5)*quake;
  g.setTransform(d*k,0,0,d*k,(-view.cam*k+qx)*d,qy*d);
  const scene={w:world,cam:view.cam,vw:viewW,top:ground,h:H/k,now};
  drawBackdrop(g,scene); drawGround(g,scene);
  [0,1].forEach(side=>{
    const x=sx(BASE_X[side]), mine=side===view.side, germ=s.mode==="story"&&side===0, b=s.bases[side];
    const hit=now-(view.baseAt[side]||-999)<220, fall=view.fallen===side?Math.min(1,(now-view.fallAt)/1400):0;
    g.save(); g.translate(x+(hit?Math.sin(now/18)*4:0)+(fall?Math.sin(now/30)*7:0),ground+fall*110); g.rotate(fall*.22); g.translate(-x,-ground);
    drawCastle(g,x,ground,germ?"germ":mine?"mine":"rival",b.hp/b.max,now); g.restore();
    g.fillStyle="#000b"; g.beginPath(); g.roundRect(x-54,ground+17,108,22,11); g.fill();
    const hg=g.createLinearGradient(0,ground+20,0,ground+36); hg.addColorStop(0,"#ffb0a0"); hg.addColorStop(1,"#e8343f"); g.fillStyle=hg; g.beginPath(); g.roundRect(x-51,ground+20,102*Math.max(0,b.hp)/b.max,16,8); g.fill();
    g.font="bold 13px sans-serif"; g.textAlign="center"; g.lineWidth=3; g.strokeStyle="#000"; g.strokeText(Math.ceil(b.hp),x,ground+33); g.fillStyle="#fff"; g.fillText(Math.ceil(b.hp),x,ground+33);
  });
  /* warning areas for boss specials */
  view.effects.forEach(e=>{ if(e.t!=="tele") return; const q=Math.min(1,(now-e.at)/1600), x0=sx(e.from), x1=sx(e.to), l=Math.min(x0,x1), w=Math.abs(x1-x0), blink=.25+.2*Math.abs(Math.sin(now/90));
    g.fillStyle="rgba(255,40,60,"+blink+")"; g.beginPath(); g.roundRect(l,ground-4,w,26,13); g.fill(); g.fillStyle="#ffdc4a"; g.fillRect(x0<x1?l:l+w*(1-q),ground+16,w*q,6);
    g.font="900 24px system-ui,sans-serif"; g.textAlign="center"; g.fillStyle="#ff2040"; g.strokeStyle="#fff"; g.lineWidth=5; for(let i=1;i<4;i++){ g.strokeText("！",l+w*i/4,ground-14); g.fillText("！",l+w*i/4,ground-14); } });
  const seen=new Set();
  [...s.units].sort((a,b)=>(a[0]%5)-(b[0]%5)).forEach(([id,type,side,x,hp,flags,size,wind,swing])=>{
    seen.add(id);
    let v=view.shown.get(id);
    if(!v){ v={x,wind:0,swingAt:-999,swingWas:0,hurtAt:-999,born:now}; view.shown.set(id,v); }
    v.x+=(x-v.x)*.3;
    /* the strike animation runs on the screen's own clock */
    if(swing>v.swingWas+10) v.swingAt=now-(100-swing)*4;
    v.swingWas=swing;
    v.wind+=((wind||0)/100-v.wind)*.3;
    const enemy=type<0, px=sx(v.x), lift=(id%5)*9-20, hit=Math.max(0,1-(now-v.swingAt)/380), stunned=flags&2;
    const moving=!(flags&11)&&hit<=0&&v.wind<.05&&!stunned, faceLeft=side===view.side, hurt=now-v.hurtAt<150;
    const F=enemy?FOES[-1-type]:null, c=enemy?null:CHARS[type], kind=enemy?KINDS[F[1]]:null;
    const step_=now/150+id*1.7, hop=moving&&!enemy?Math.abs(Math.sin(step_)):0, float=kind&&kind.float?16+Math.sin(now/230+id)*6:0;
    const born=Math.min(1,(now-v.born)/280), grow=born<1?born*(1.6-.6*born):1;
    const z=.66*size*grow;
    g.fillStyle="#00000035"; oval(g,px,ground+lift+1,30*size*(1-hop*.25),7*size*(1-hop*.25)); g.fill();
    g.save(); g.translate(px+(hurt?Math.sin(now/12+id)*3:0),ground+lift-hop*13*size-float);
    if(!faceLeft) g.scale(-1,1);
    /* from here on, forward is to the left */
    const w=v.wind, lunge=hit>0?Math.sin(hit*Math.PI):0;
    g.translate(w*9-lunge*24*size,-lunge*7);
    if(flags&8) g.rotate(.3);
    else g.rotate(w*.16-lunge*.2);
    let sqx=1, sqy=1;
    if(moving){ if(!enemy){ sqy=.9+hop*.2; sqx=2-sqy; } else { sqy=1+Math.sin(step_*2)*.025; sqx=2-sqy; } }
    else { const breathe=stunned?0:Math.sin(now/280+id)*.03; sqx=1+breathe; sqy=1-breathe; }
    sqx+=w*.18+lunge*.2; sqy+=-w*.18-lunge*.08;
    if(flags&16){ const q=1+Math.sin(now/55)*.05; sqx*=1.1*q; sqy*=1.1*(2-q); }
    g.scale(z*sqx,z*sqy);
    const draw=()=>{ if(enemy) drawFoe(g,F[1],F[2],{t:stunned?0:now+id*97,moving:moving||!!(kind&&kind.float)}); else drawSlime(g,c[2],c[3],c[4],{inside:c[7],swing:w>.02||hit>0?{wind:w,hit}:null,t:now+id*50}); };
    draw();
    if(hurt){ g.globalCompositeOperation="lighter"; g.globalAlpha=.55; draw(); g.globalCompositeOperation="source-over"; g.globalAlpha=1; }
    g.restore();
    const top=ground+lift-(enemy?84:66)*z-float-8;
    if(stunned){ g.fillStyle="#9fe4ff88"; g.beginPath(); g.roundRect(px-34*size,ground+lift-66*size,68*size,68*size,10); g.fill(); g.strokeStyle="#fff"; g.lineWidth=2; g.stroke(); }
    else if(flags&4){ for(let i=0;i<3;i++){ const q=(now/700+i/3)%1; g.fillStyle="rgba(70,110,230,"+(1-q)+")"; circ(g,px-18+i*18,ground+lift-30*size+q*30*size,4); g.fill(); } }
    if(enemy&&F[1]&&size>1.6){ const bw=110; g.fillStyle="#000b"; g.beginPath(); g.roundRect(px-bw/2-2,top-26,bw+4,14,7); g.fill(); g.fillStyle="#ff4d6a"; g.beginPath(); g.roundRect(px-bw/2,top-24,bw*hp/100,10,5); g.fill(); g.font="bold 13px sans-serif"; g.textAlign="center"; g.lineWidth=3; g.strokeStyle="#000"; g.strokeText(F[0],px,top-31); g.fillStyle="#ffe066"; g.fillText(F[0],px,top-31); }
    else if(hp<100){ g.fillStyle="#0009"; g.fillRect(px-20,top,40,6); g.fillStyle=side===view.side?"#6ee07a":"#ff7b7b"; g.fillRect(px-19,top+1,38*hp/100,4); }
  });
  [...view.shown.keys()].forEach(id=>{ if(!seen.has(id)) view.shown.delete(id); });
  drawFx(g,ground);
  view.effects=view.effects.filter(e=>now-e.at<(e.t==="boss"?2000:e.t==="tele"?1600:600));
  view.effects.forEach(e=>{
    const age=(now-e.at)/600; if(age<0) return;
    if(e.t==="cannon"){ const from=sx(BASE_X[e.side]), to=sx(BASE_X[1-e.side]), end=from+(to-from)*Math.min(1,age*3), f=Math.max(0,1-age); g.lineCap="round"; g.save(); g.globalCompositeOperation="lighter";
      [[170,"255,90,60",.35],[110,"255,190,60",.7],[48,"255,255,230",1]].forEach(([w,c,al])=>{ g.strokeStyle="rgba("+c+","+al*f+")"; g.lineWidth=w*f+2; g.beginPath(); g.moveTo(from,ground-60); g.lineTo(end,ground-42); g.stroke(); });
      for(let i=0;i<26;i++){ const t=(i*.039+age*1.5)%1; star(g,from+(end-from)*t,ground-55+Math.sin(i*5+age*19)*70*f,11*f+2,"rgba(255,250,190,"+f+")"); } g.restore(); }
  });
  /* things fixed to the screen */
  g.setTransform(d,0,0,d,0,0);
  if(flash){ const a=flash.a*(1-(now-flash.at)/1000/flash.life); if(a>0){ g.fillStyle="rgba("+flash.c+","+(OPTS.calm?a*.15:a)+")"; g.fillRect(0,0,W,H); } else flash=null; }
  if(combo.n>=2&&now-combo.at<2200){ const age=(now-combo.at)/1000, pop=1+Math.max(0,.3-age*2); g.save(); g.globalAlpha=Math.min(1,(2.2-age)*2); g.translate(16,44); g.scale(pop,pop); g.font="900 "+Math.min(40,24+combo.n)+"px system-ui,sans-serif"; g.textAlign="left"; g.lineWidth=7; g.lineJoin="round"; g.strokeStyle="#2a1020"; g.strokeText(combo.n+" COMBO!",0,0); g.fillStyle=combo.n>=10?"#ff5d8f":combo.n>=5?"#ffb02e":"#ffe066"; g.fillText(combo.n+" COMBO!",0,0); g.restore(); }
  if(view.cutin){ const q=(now-view.cutin.at)/1300;
    if(q>=1) view.cutin=null;
    else { const slide=q<.14?(1-q/.14):q>.82?(q-.82)/.18:0, dir=view.cutin.mine?1:-1, c=CHARS[view.cutin.i], y=Math.max(8,H*.1), h=Math.min(96,H*.24);
      g.save(); g.translate(slide*dir*W,0);
      const gr=g.createLinearGradient(0,y,W,y+h); gr.addColorStop(0,"#ff4fb0e8"); gr.addColorStop(.5,"#8a4fe8e8"); gr.addColorStop(1,"#2fb8ffe8"); g.fillStyle=gr; path(g,[[0,y+10],[W,y-4],[W,y+h-10],[0,y+h+4]]); g.fill();
      g.strokeStyle="#ffffffaa"; g.lineWidth=3; for(let i=0;i<9;i++){ const x=((i*137+now*1.6*dir)%(W+120)+W+120)%(W+120)-60; g.beginPath(); g.moveTo(x,y+14+(i%4)*(h/5)); g.lineTo(x+60,y+13+(i%4)*(h/5)); g.stroke(); }
      const ic=charIcon(view.cutin.i,110); g.drawImage(ic,W*(view.cutin.mine?.74:.04)-slide*40,y-h*.22,h*1.3,h*1.3);
      g.textAlign="center"; g.lineJoin="round"; g.font="900 "+Math.min(34,W/15)+"px system-ui,sans-serif"; g.lineWidth=7; g.strokeStyle="#2a0a3a"; const tx=W*(view.cutin.mine?.4:.6);
      g.strokeText(c[0]+" 参上！",tx,y+h*.68); g.fillStyle="#fff6a8"; g.fillText(c[0]+" 参上！",tx,y+h*.68); g.font="bold 15px system-ui,sans-serif"; g.lineWidth=4; g.strokeText("★ U R ★",tx,y+h*.32); g.fillStyle="#fff"; g.fillText("★ U R ★",tx,y+h*.32);
      g.restore(); } }
  view.effects.forEach(e=>{ if(e.t!=="boss") return; const age=(now-e.at)/2000, slide=age<.15?(1-age/.15)*W:age>.85?-(age-.85)/.15*W:0;
    g.fillStyle=Math.sin(now/90)>0?"rgba(200,0,40,.18)":"rgba(200,0,40,.06)"; g.fillRect(0,0,W,H); g.fillStyle="#1a0614e0"; g.fillRect(slide,H*.3,W,66); g.fillStyle="#ffd34d"; g.fillRect(slide,H*.3,W,4); g.fillRect(slide,H*.3+62,W,4);
    g.font="900 "+Math.min(46,W/9)+"px system-ui,sans-serif"; g.textAlign="center"; g.lineWidth=7; g.strokeStyle="#fff"; g.strokeText("⚠ ボス出現 ⚠",W/2+slide,H*.3+48); g.fillStyle="#e8103f"; g.fillText("⚠ ボス出現 ⚠",W/2+slide,H*.3+48); });
}
function showResult(s){
  if(!view) return;
  const win=s.over.win===view.side, box_=$("overlay"); box_.textContent=""; box_.classList.remove("hide");
  const h=el("h1",win?"勝利！":"敗北…"), lines=el("div",undefined,"panel");
  sfx(win?"win":"lose");
  if(s.mode==="story"){
    const st=STAGES[s.stage];
    if(win){
      const first=!(s.oni?SV.oni:SV.cleared).includes(s.stage), bonus=s.oni?2:1, candy=(first?st.first:60)*bonus, coins=(first?st.coins:Math.round(st.coins*.6))*bonus;
      SV.coins+=coins; SV.candy+=candy; if(first) (s.oni?SV.oni:SV.cleared).push(s.stage); if(s.oni&&!SV.cleared.includes(s.stage)) SV.cleared.push(s.stage); store();
      lines.append(el("div","コイン +"+coins+"　星あめ +"+candy+(first?"（初クリア）":"")));
      if(s.stage%6===5) lines.append(el("p",WORLDS[st.world].outro));
    } else { const c=Math.round(st.coins*.15); SV.coins+=c; SV.candy+=20; store(); lines.append(el("div","コイン +"+c+"　星あめ +20（はげまし）。育成やガチャで強くして、また挑むのだ。")); }
  } else { const c=win?300:120, a=win?150:80; SV.coins+=c; SV.candy+=a; store(); lines.append(el("div","コイン +"+c+"　星あめ +"+a)); }
  const r=el("div",undefined,"row");
  if(net.role==="guest") r.append(el("div","部屋の主がもどるのを待つのだ"),btn("部屋を出る",()=>leaveRoom()));
  else r.append(btn(net.role==="host"?"部屋にもどる":"ホームへ",()=>endBattle(),"main"));
  const party=el("div",undefined,"logo party"); view.deck.slice(0,5).forEach((d,i)=>{ const c=charIcon(d.i,64); c.style.animationDelay=i*.12+"s"; if(!win) c.style.filter="grayscale(.8)"; party.append(c); });
  const stars=el("div",undefined,"stars"), rank=win?(s.t<110?3:s.t<180?2:1):0;
  if(win) for(let i=0;i<3;i++){ const st_=el("span","★",i<rank?"on":""); st_.style.animationDelay=.25+i*.28+"s"; stars.append(st_); if(i<rank) setTimeout(()=>sfx("star"),300+i*280); }
  const stats=el("div",(s.kills?"たおした数 "+s.kills[view.side]+"　":"")+"タイム "+Math.floor(s.t/60)+"分"+String(Math.floor(s.t%60)).padStart(2,"0")+"秒","gsum");
  box_.append(h,stars,party,stats,lines,r);
  if(win) for(let i=0;i<60;i++){ const c=el("i",undefined,"confetti"); c.style.left=Math.random()*100+"%"; c.style.background=["#ff6b9a","#ffd34d","#5ecbff","#7ed957","#c6a4ff"][i%5]; c.style.animationDelay=Math.random()*1.2+"s"; c.style.animationDuration=1.8+Math.random()*1.8+"s"; box_.append(c); }
}
