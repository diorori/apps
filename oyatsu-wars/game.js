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
const readSave=()=>{ try{ return localStorage.getItem(SAVE_KEY)||""; }catch(e){ return ""; } };
let savedText=readSave(); /* the save as this tab last read or wrote it */
function store(){ try{ localStorage.setItem(SAVE_KEY,JSON.stringify(SV)); }catch(e){} savedText=readSave(); tellRoom(); }
/* the game can stand open in two tabs, since an invitation link opens a new one. What the other tab saved is taken over,
   so that this one neither plays on with an old party nor writes over what was done there */
function takeOver(){
  const t=readSave(); if(!t||t===savedText) return; savedText=t;
  let s=null; try{ s=cleanSave(JSON.parse(t)); }catch(e){}
  if(s){ SV=s; tellRoom(); if(screenName!=="battle") render(); }
}
const myDeck=()=>SV.deck.map(i=>({i,lv:SV.owned[i].lv,plus:SV.owned[i].plus}));
const openStage=()=>Math.min(STAGES.length-1,SV.cleared.length?Math.max(...SV.cleared)+1:0);

/* screen options, kept apart from the save data */
const OPT_KEY="oyatsu-wars-opts-v1";
const OPTS=(()=>{ let o={}; try{ o=JSON.parse(localStorage.getItem(OPT_KEY))||{}; }catch(e){} return {sound:o.sound!==false,music:o.music!==false,calm:!!o.calm,fast:!!o.fast}; })();
soundOn=OPTS.sound;
function storeOpts(){ OPTS.sound=soundOn; try{ localStorage.setItem(OPT_KEY,JSON.stringify(OPTS)); }catch(e){} }

const SKILL_NAMES={boar:"猛牙大突進",nutcracker:"黄金王の裁き",wolf:"鋼牙乱舞",polar:"絶対氷河",puppeteer:"あやつり糸の檻"};

/* ---------- battle screen ---------- */
let view=null; /* {snap, me, side, cam, follow, effects, shown:Map, done} */
musicWanted=()=>view&&!view.done&&OPTS.music;
/* pictures of everybody who can appear, fetched before the fight begins */
function battlePics(mode,stage,deck){
  const key=stageKey({mode,stage}), w=mode==="story"?STAGES[stage].world:5, names=layersOf(key,w).concat(mode==="story"?["b/own","b/e"+w]:["b/red","b/blue"]);
  deck.forEach(d=>{ names.push("c/"+d.i); const h=CHARS[d.i][4]; if(HOLD[h]) names.push("w/"+h); });
  if(mode==="story"){ const st=STAGES[stage], ids=new Set(st.waves.map(x=>x.e)); WORLDS[w].pool.forEach(i=>ids.add(i)); if(st.boss!=null) ids.add(st.boss); ids.forEach(i=>FOE_FRAMES.forEach(f=>names.push("f/"+FOES[i][1]+"_"+f))); }
  return names;
}
async function preload(mode,stage,deck){
  const box_=$("overlay"); box_.textContent=""; box_.classList.remove("hide"); const ball=el("div",undefined,"loader"), text=el("h3","戦場へ向かっているのだ…"); box_.append(ball,text);
  const names=battlePics(mode,stage,deck); let n=0; names.forEach(x=>{ pic(x); pics[x].done.then(()=>{ n++; text.textContent="戦場へ向かっているのだ… "+Math.round(n/names.length*100)+"％"; }); });
  await Promise.race([Promise.all(names.map(x=>pics[x].done)),new Promise(r=>setTimeout(r,12000))]); warmItems(); box_.classList.add("hide");
}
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
  s.fx.forEach(([t,a,b,c,d,e])=>{ panNow=0;
    if(t==="atk"){ const [from,to,type,side]=[a,b,c,d], u=s.units.find(u=>u[2]===side&&u[1]===type&&Math.abs(u[3]-from)<14), lift=u?((u[0]%5)*9-20):0; if(u&&view.shown.has(u[0])) view.shown.get(u[0]).reach=Math.abs(to-from); const x0=sx(from), x1=sx(to), dd=x1>=x0?APART:-APART; panNow=((x1-(view.cam||0))/(view.vw||800)-.5)*1.1; (type<0?attackFx:strikeFx)(type,x0-dd,x1+dd,lift); }
    else if(t==="dmg"){ const [x,n,side,crit]=[a,b,c,d]; near(x,side,"hurtAt",now); if(numbers++<14) words(sx(x)+Math.random()*26-13,-66-Math.random()*28,String(n),crit?"#ff3a5a":side===view.side?"#ff8a8a":"#ffe9a0",crit?38:Math.min(34,16+Math.sqrt(n)/3.6),.68,.06); }
    else if(t==="dead"){ const [x,type,side]=[a,b,c], a_=attackOf(type); deathFx(sx(x),a_.color,type<0?Math.max(1,FOES[-1-type][9]):(a_.big>1.5?1.6:1),side!==view.side,0); }
    else if(t==="heal"){ const x=sx(a); ring(x,0,"#7dffa8",b||120,.55,10); addPart({t:"pillar",x,y:4,color:"#58ff98",size:46,life:.55}); glowAt(x,-20,"#58ff98",110,.4); for(let i=0;i<10;i++) addPart({t:"star",x:x+Math.random()*110-55,y:-4-Math.random()*30,vy:-70-Math.random()*40,color:"#8affb8",size:4+Math.random()*3,life:.8,delay:i*.035}); sfx("heal"); }
    else if(t==="crit"){ words(sx(a),-116,"会心！！","#ffd23a",40,.9); impact(sx(a),-28,"#ffd23a",1.8); flash={c:"255,240,180",a:.3,life:.18,at:now}; kick(9); stopFor(.07); punch=Math.max(punch,.6); sfx("crit"); }
    else if(t==="cannon"){ view.effects.push({t,side:a,at:now+420}); sfx("cannon"); const from=sx(BASE_X[a]); for(let i=0;i<40;i++){ const q=Math.random()*6.28, r=70+Math.random()*90; addPart({t:"star",x:from+Math.cos(q)*r,y:-110+Math.sin(q)*r,vx:-Math.cos(q)*r*2.5,vy:-Math.sin(q)*r*2.5,life:.36,size:5,color:"#8ff0ff",delay:Math.random()*.1}); } glowAt(from,-110,"#8ff0ff",190,.5);
      const push=sx(BASE_X[1-a])>from?1:-1; for(let i=0;i<9;i++){ const x=from+push*(120+i*120), d=.45+i*.035; impact(x,-20,i%2?"#ffb040":"#58d8ff",2.3,d); ring(x,0,"#ffe890",130,.42,12,d); burst(x,-4,"#8a6a4a",5,1.4,"rock",d); burst(x,-14,"#ff8a20",5,1.2,"fire",d); addPart({t:"pillar",x,y:6,color:"#ffb040",size:34,life:.42,delay:d}); crack(x,4,60,"#1a1010",d); }
      setTimeout(()=>{ if(view){ kick(22); punch=1; flash={c:"255,250,220",a:.9,life:.45,at:performance.now()}; } },420); }
    else if(t==="boss"){ view.effects.push({t,at:now}); sfx("boss"); setTimeout(()=>sfx("roar"),700); kick(12); punch=1; const x=sx(BASE_X[a]); for(let i=0;i<4;i++) ring(x,-30,"#ff3060",200+i*70,.7,14,i*.12); addPart({t:"pillar",x,y:6,color:"#ff3060",size:80,life:1.2}); dust(x,0,14,2.2); musicHurry=true; }
    else if(t==="rage"){ sfx("boss"); kick(12); words(sx(BASE_X[a]),-230,"敵の反撃だ！","#ff5d6e",38,1.6); ring(sx(BASE_X[a]),0,"#ff3060",280,.6,18); addPart({t:"pillar",x:sx(BASE_X[a]),y:6,color:"#ff3060",size:70,life:.8}); dust(sx(BASE_X[a]),0,10,2); punch=.8; }
    else if(t==="area"){ view.effects.push({t,at:now}); sfx("charge"); kick(5); ring(sx(BASE_X[a]),0,"#ff9a30",240,.6,14); addPart({t:"pillar",x:sx(BASE_X[a]),y:6,color:"#ff9a30",size:60,life:.9}); }
    else if(t==="tele"){ view.effects.push({t,from:a,to:b,at:now+0}); sfx("charge"); words(sx(a),-200,SKILL_NAMES[FOES[-1-c][1]]+"の構え！","#ff8a4a",26,1.3); }
    else if(t==="special"){ const x0=sx(a), x1=sx(b), F=FOES[-1-c], K=attackOf(c), col=K.color, dir=x1>x0?1:-1;
      for(let i=0;i<7;i++){ const x=x0+(x1-x0)*(i+.5)/7, wait=i*.055; impact(x,-20,col,2,wait); ring(x,0,ELEM[K.el].h,96,.4,11,wait); elementHit(K.el,col,x,-20,1.4,1,wait); burst(x,-4,"#7a5a40",6,1.6,"rock",wait); dust(x,0,3,1.5,wait); addPart({t:"pillar",x,y:6,color:col,size:40,life:.5,delay:wait}); crack(x,4,70,"#140c10",wait);
        if(F[1]==="wolf"||F[1]==="boar") addPart({t:"claw",x,y:-40,dir,color:"#ff3a58",size:62,life:.32,delay:wait}); if(F[1]==="polar") for(let j=0;j<3;j++) addPart({t:"spike",x:x+j*16-16,y:6,size:70+Math.random()*50,life:.9,delay:wait+j*.03,color:col,rot:(Math.random()-.5)*.4}); if(F[1]==="nutcracker") bolt(x,"#ffd040",1.3,wait); if(F[1]==="puppeteer") addPart({t:"swirl",x,y:-40,size:70,life:.6,color:"#ff50e0",delay:wait,rot:i}); }
      words((x0+x1)/2,-170,SKILL_NAMES[F[1]]+"！！","#ffd23a",46,1.3); kick(20); punch=1; stopFor(.09); flash={c:"255,220,200",a:.55,life:.28,at:now}; sfx("roar"); sfx("boom"); sfx("slam"); }
    else if(t==="base"){ const x=sx(BASE_X[a]); view.baseAt[a]=now; const by=-50-Math.random()*70; impact(x,by,"#ffb050",1.2); burst(x,by,a===view.side?"#d8d0c8":"#6a5a58",7,1.2,"rock"); dust(x,by,3,1.2); kick(a===view.side?7:4); sfx("slam"); }
    else if(t==="spawn"){ const x=sx(a), col=b>=0?attackOf(b).color:"#ff5070", rar=b>=0?CHARS[b][1]:0; ring(x,0,"#ffffff",60,.32,8); ring(x,0,col,84,.42,9,.05); glowAt(x,-20,col,90,.35); burst(x,-6,b>=0?CHARS[b][3]:col,8,.9,"drop"); if(rar>=2){ addPart({t:"pillar",x,y:6,color:RARITY[rar].c,size:36,life:.5}); burst(x,-20,"#fff6a8",10,1.2,"star"); } sfx("boing"); if(b>=0) cryOf(b,.36);
      /* a legendary slime gets an entrance */
      if(rar===3){ const met=view.met||(view.met=new Set()), first=!met.has(b); met.add(b); if(first){ view.cutin={i:b,at:now,mine:c===view.side}; sfx("cutin"); } else sfx("star"); flash={c:"255,220,255",a:.5,life:.3,at:now}; kick(10); punch=1; RAINBOW.forEach((q,i)=>ring(x,-20,q,130+i*26,.6,9,i*.04)); burst(x,-40,"#fff6a8",26,1.7,"star"); addPart({t:"pillar",x,y:6,color:"#ffe070",size:80,life:.9}); } }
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
  $("cannon").textContent=me.cannon>=CANNON_TIME?"必殺砲 発射！":"必殺砲 "+Math.floor(me.cannon/CANNON_TIME*100)+"%";
  $("cannon").disabled=me.cannon<CANNON_TIME;
  $("who").textContent=(s.mode==="story"?(s.oni?"👹鬼 ":"")+STAGES[s.stage].name:"対戦")+"　"+s.players.map(p=>(s.mode==="versus"?(p.side===view.side?"味方 ":"敵 "):"")+p.name).join("・");
  if(s.over&&!view.done){ view.done=true; const x=sx(BASE_X[s.over.win?0:1]); stopFor(.12); punch=1; for(let i=0;i<11;i++){ const d=i*.11, bx=x+Math.random()*120-60, by=-20-Math.random()*140; impact(bx,by,"#ffb040",2.2,d); burst(bx,by,"#ff7a18",7,1.4,"fire",d); dust(bx,by,3,1.8,d); burst(x,-60,"#a89888",5,1.8,"rock",d); setTimeout(()=>{ sfx("boom"); kick(14); },d*1000); } view.fallen=s.over.win?0:1; view.fallAt=performance.now(); setTimeout(()=>showResult(s),1700); }
}
const sx=x=>view.side===1?x:FIELD-x; /* my own castle is always on the right */
const APART=9; /* both sides are drawn a little further back than they stand, so that they do not hide each other */
let punch=0; /* a short push of the camera toward the action */
const softShadow=(g,x,y,rx,ry,a=.42)=>{ g.save(); g.translate(x,y); g.scale(1,ry/rx); const gr=g.createRadialGradient(0,0,0,0,0,rx); gr.addColorStop(0,"rgba(8,4,20,"+a+")"); gr.addColorStop(.6,"rgba(8,4,20,"+a*.6+")"); gr.addColorStop(1,"rgba(8,4,20,0)"); g.fillStyle=gr; g.fillRect(-rx,-rx,rx*2,rx*2); g.restore(); };
function gauge(g,x,y,w,h,q,c0,c1){ g.fillStyle="#0a0614d8"; g.beginPath(); g.roundRect(x-2,y-2,w+4,h+4,h/2+2); g.fill(); if(q<=0) return; const gr=g.createLinearGradient(0,y,0,y+h); gr.addColorStop(0,c0); gr.addColorStop(1,c1); g.fillStyle=gr; g.beginPath(); g.roundRect(x,y,Math.max(h*.6,w*Math.min(1,q)),h,h/2); g.fill(); g.fillStyle="#ffffff66"; g.beginPath(); g.roundRect(x+2,y+1,Math.max(1,w*Math.min(1,q)-4),h*.36,h*.18); g.fill(); }
function label(g,text,x,y,size,fill,line=4,edge="#0a0614"){ g.font="900 "+size+"px system-ui,sans-serif"; g.lineJoin="round"; g.lineWidth=line; g.strokeStyle=edge; g.strokeText(text,x,y); g.fillStyle=fill; g.fillText(text,x,y); }
function drawUnit(g,u,now,ground,s){
  const [id,type,side,x,hp,flags,size,wind,swing]=u; let v=view.shown.get(id);
  if(!v){ v={x,wind:0,swingAt:-999,swingWas:0,hurtAt:-999,born:now,hp:hp,trail:[]}; view.shown.set(id,v); if(Math.abs(x-BASE_X[side])>70) v.born=-9999; }
  v.x+=(x-v.x)*.3; v.hp+=(hp-v.hp)*.12;
  /* the strike animation runs on the screen's own clock */
  if(swing>v.swingWas+10) v.swingAt=now-(100-swing)*4;
  v.swingWas=swing; v.wind+=((wind||0)/100-v.wind)*.3;
  const enemy=type<0, px=sx(v.x)+(side===view.side?APART:-APART), lift=(id%5)*9-20, hit=Math.max(0,1-(now-v.swingAt)/400), stunned=flags&2, thrown=flags&8, charging=flags&16;
  const moving=!(flags&11)&&hit<=0&&v.wind<.05&&!stunned, faceLeft=side===view.side, hurtAge=now-v.hurtAt, hurt=hurtAge<170;
  const F=enemy?FOES[-1-type]:null, c=enemy?null:CHARS[type], kind=enemy?F[1]:null, boss=enemy&&!!HUGE[kind], flyer=enemy&&FLYERS[kind], rar=enemy?0:c[1], role=enemy?"":c[5];
  const step_=now/(boss?260:enemy?150:135)+id*1.7, hop=moving&&!enemy?Math.abs(Math.sin(step_)):0, float=flyer?20+Math.sin(now/230+id)*7:kind==="puppeteer"?6+Math.sin(now/400)*5:0;
  const age=(now-v.born)/1000, drop=age<.34?(1-age/.34):0, land=age>=.34&&age<.62?Math.sin((age-.34)/.28*Math.PI):0, z=.66*size*(boss?1.06:1), foot=ground+lift;
  /* a hit throws the body back for a moment */
  const kickBack=hurt?Math.sin(hurtAge/170*Math.PI)*5:0, w=v.wind, lunge=hit>0?(hit>.72?Math.sin((1-hit)/.28*1.5708):Math.pow(hit/.72,1.4)):0;
  /* a slime strikes with a motion of its own (moves.js), a monster with its pictures */
  const mv=enemy?null:MOVES[type], since=now-v.swingAt, part=mv&&since<mv.ms?since/mv.ms:-1; let trail=0;
  if(mv&&mv.pre){ if(!(wind>0)) v.drawn=false; else if(!v.drawn){ v.drawn=true; if(!thrown&&!stunned) windUp(type,px,faceLeft?-1:1,lift,v.reach||40); } }
  if(enemy) softShadow(g,px,foot+2,(boss?46:36)*size*(1-drop*.4)*(flyer?.8:1),(boss?10:8.5)*size*(1-drop*.4),flyer?.3:.46);
  else { const m=poseOf(mv,w,part,now,v.reach), small=(1-hop*.22-drop*.4)*Math.max(.3,1-m.y/190); trail=OPTS.calm||part<0&&m.after<=0?0:m.after; softShadow(g,px+(faceLeft?-m.x:m.x),foot+2,36*size*small,8.5*size*small,.46*Math.max(.25,m.a)); }
  if(rar===3){ const r=40*size+Math.sin(now/240+id)*3; g.save(); g.globalCompositeOperation="lighter"; g.globalAlpha=.55; g.translate(px,foot); g.scale(1,.28); add(g,glowTex(attackOf(type).color),0,0,r*1.6); g.strokeStyle=light(attackOf(type).color,.5); g.lineWidth=2.5; g.rotate(now/900); g.setLineDash([9,7]); circ(g,0,0,r); g.stroke(); g.setLineDash([]); g.restore(); }
  if(charging){ g.save(); g.globalCompositeOperation="lighter"; g.globalAlpha=.55+.3*Math.sin(now/45); add(g,glowTex(attackOf(type).color),px,foot-50*size,96*size); g.restore(); if(Math.random()<.4) addPart({t:"mote",x:px+R(-70,70),y:R(-10,10),vy:-150,vx:0,life:.5,size:5,color:attackOf(type).color}); }
  const body=(alpha,q)=>{ const m=poseOf(mv,w,q,now,v.reach);
    g.save(); g.globalAlpha=alpha*m.a; g.translate(px+(hurt?Math.sin(now/11+id)*2.4:0),foot-hop*15*size-(drop*drop)*110-(thrown?14*Math.abs(Math.sin(now/90)):0));
    if(!faceLeft) g.scale(-1,1);
    g.translate(kickBack-m.x,-m.y*size); if(thrown) g.rotate(.34+Math.sin(now/70)*.1); else if(m.r||hurt) g.rotate(-m.r+(hurt?.07:0));
    let sqx=m.sx, sqy=m.sy; if(moving){ const e=.87+hop*.24; sqy*=e; sqx*=2-e; } else if(q<0){ const b=stunned?0:Math.sin(now/280+id)*.034; sqx+=b; sqy-=b; }
    sqx+=land*.2-drop*.14; sqy+=-land*.2+drop*.18; if(m.sh) g.transform(1,0,m.sh,1,0,0);
    if(m.s){ g.translate(0,-30*z); g.rotate(-m.s); g.translate(0,30*z); } if(m.top){ g.translate(0,-70*z); g.rotate(m.top); g.translate(0,70*z); }
    if(m.sink){ g.beginPath(); g.rect(-160,-400,320,403); g.clip(); g.translate(0,m.sink); }
    g.scale(z*sqx*m.fl,z*sqy);
    const h=part>=0?1-part:0, whole=()=>drawSlime(g,type,{swing:w>.02||h>0?{wind:part>=0?0:w,hit}:null,t:now+id*50,hurt:hurt||thrown,mood:m.mood,back:m.back<0?false:m.fl<0||m.back,fist:m.fist?{a:m.fist,y:m.fy}:null});
    /* a body that comes apart is drawn slice by slice */
    const cut=m.cut, draw=cut?()=>cut.forEach(([a,b,dx,dy,rot])=>{ g.save(); const cy=(Math.max(a,-110)+Math.min(b,0))/2; g.translate(-dx/z,-dy/z+cy); if(rot) g.rotate(-rot); g.translate(0,-cy); g.beginPath(); g.rect(-120,a,240,b-a); g.clip(); whole(); g.restore(); }):whole;
    draw(); if(hurt&&alpha===1){ g.globalCompositeOperation="lighter"; g.globalAlpha=.6*(1-hurtAge/170)*m.a; draw(); }
    g.restore(); return m.after; };
  const pose=(alpha,ox)=>{
    g.save(); g.globalAlpha=alpha; g.translate(px+ox+(hurt?Math.sin(now/11+id)*2.4:0),foot-float-(drop*drop)*110-(thrown?14*Math.abs(Math.sin(now/90)):0));
    if(!faceLeft) g.scale(-1,1);
    /* from here on, forward is to the left */
    g.translate(w*11-lunge*(boss?34:28)*size+kickBack,-lunge*6*size);
    if(thrown) g.rotate(.34+Math.sin(now/70)*.1); else g.rotate(w*.17-lunge*(boss?.14:.22)+(hurt?.07:0));
    let sqx=1, sqy=1;
    if(moving){ sqy=1+Math.sin(step_*2)*.022; sqx=2-sqy; } else { const b=stunned?0:Math.sin(now/280+id)*.018; sqx=1+b; sqy=1-b; }
    sqx+=(w*.17+lunge*.2)*.6; sqy+=(-w*.17-lunge*.07)*.6; sqx+=land*.2-drop*.14; sqy+=-land*.2+drop*.18;
    if(charging){ const q=1+Math.sin(now/40)*.035; sqx*=1.06*q; sqy*=1.06*(2-q); }
    g.scale(z*sqx,z*sqy);
    const draw=()=>drawFoe(g,kind,F[2],{t:stunned?0:now+id*97,moving:moving||thrown,wind:charging?1:w,hit});
    draw(); if(hurt&&alpha===1){ g.globalCompositeOperation="lighter"; g.globalAlpha=.6*(1-hurtAge/170); draw(); }
    g.restore(); };
  if(enemy){ if(kind==="wolf"&&lunge>.25&&!OPTS.calm){ const back=faceLeft?1:-1; pose(.16,back*30*size); pose(.3,back*15*size); } pose(1,0); }
  else { /* the quick parts of a motion leave a trail */
    if(trail>.05&&part>=0){ const st=46/mv.ms; [3,2,1].forEach(n=>{ if(part-n*st>=0) body(trail*(.34-n*.08),part-n*st); }); }
    body(1,part); }
  if(boss&&moving&&Math.random()<.05){ dust(px,lift,2,1.2); }
  const top=foot-(boss?150:enemy?92:rar===3?104:84)*z-float-6;
  if(stunned){ g.save(); g.globalAlpha=.8; const r=36*size, gr=g.createLinearGradient(px-r,foot-r*2,px+r,foot); gr.addColorStop(0,"#f0fcffd0"); gr.addColorStop(.5,"#7fd4ff70"); gr.addColorStop(1,"#c8f2ffc0"); g.fillStyle=gr; path(g,[[px-r,foot+4],[px-r*1.06,foot-r*1.2],[px-r*.5,foot-r*2],[px+r*.6,foot-r*1.9],[px+r*1.08,foot-r],[px+r*.96,foot+4]]); g.fill(); g.strokeStyle="#ffffffe0"; g.lineWidth=1.6; g.stroke(); path(g,[[px-r*.7,foot-r*.4],[px-r*.55,foot-r*1.6],[px-r*.3,foot-r*1.5],[px-r*.42,foot-r*.5]]); g.fillStyle="#ffffff90"; g.fill(); g.restore(); }
  else if(flags&4){ for(let i=0;i<3;i++){ const q=(now/800+i/3)%1; g.save(); g.globalCompositeOperation="lighter"; g.globalAlpha=1-q; add(g,glowTex("#5a80ff"),px-20+i*20,foot-34*size+q*34*size,9); g.restore(); } }
  if(hp<100&&!boss) gauge(g,px-20,top,40,4.5,v.hp/100,side===view.side?"#a8ff9a":"#ffb0a0",side===view.side?"#2fb84a":"#e0304a");
}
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
  view.cam=Math.max(0,Math.min(FIELD-viewW,view.cam)); view.vw=viewW; fxSpan[0]=view.cam+6; fxSpan[1]=view.cam+viewW-6;
  const ground=H/k-60; view.ground=ground;
  if(hitStop>0){ hitStop-=dt; updateFx(dt*.12); } else updateFx(dt);
  punch=Math.max(0,punch-dt*2.6);
  const world=s.mode==="story"?STAGES[s.stage].world:5, quake=OPTS.calm?0:shake, qx=(Math.random()-.5)*quake, qy=(Math.random()-.5)*quake, zoom=1+(OPTS.calm?0:punch*punch*.045), ax=W/2*(1-zoom), ay=H*.72*(1-zoom);
  g.setTransform(d*k*zoom,0,0,d*k*zoom,(-view.cam*k*zoom+qx+ax)*d,(qy+ay)*d);
  const scene={key:stageKey(s),w:world,cam:view.cam,vw:viewW,top:ground,h:H/k,now};
  drawBackdrop(g,scene); drawGround(g,scene);
  [0,1].forEach(side=>{
    const x=sx(BASE_X[side]), mine=side===view.side, b=s.bases[side], key=s.mode==="story"?(side===0?"e"+world:"own"):side===1?"red":"blue", right=x>FIELD/2;
    const hit=now-(view.baseAt[side]||-999)<220, fall=view.fallen===side?Math.min(1,(now-view.fallAt)/1500):0;
    g.save(); if(fall){ g.beginPath(); g.rect(x-160,ground-400,320,408); g.clip(); } g.translate(x+(right?-12:12)+(hit?Math.sin(now/16)*4:0)+(fall?Math.sin(now/26)*6:0),ground-6+fall*fall*190); g.rotate(fall*(right?.16:-.16));
    drawCastle(g,0,0,key,b.hp/b.max,now,right); g.restore();
    gauge(g,x-52,ground+22,104,13,b.hp/b.max,mine?"#a8f0ff":"#ffb0a8",mine?"#1f8af0":"#e0203c"); g.textAlign="center"; label(g,String(Math.max(0,Math.ceil(b.hp))),x,ground+33.5,12.5,"#fff",3.5);
  });
  drawFx(g,ground,true);
  /* warning areas for boss specials */
  view.effects.forEach(e=>{ if(e.t!=="tele") return; const q=Math.min(1,(now-e.at)/1600), x0=sx(e.from), x1=sx(e.to), l=Math.min(x0,x1), w=Math.abs(x1-x0), on=.5+.5*Math.sin(now/70);
    g.save(); g.translate(l+w/2,ground+2); g.scale(1,.17); g.fillStyle="rgba(255,20,50,"+(.22+.16*on)+")"; oval(g,0,0,w/2+16,w/2+16); g.fill(); g.strokeStyle="rgba(255,90,90,.95)"; g.lineWidth=7; g.setLineDash([26,16]); g.lineDashOffset=-now/22; g.stroke(); g.setLineDash([]); g.fillStyle="rgba(255,150,40,.42)"; oval(g,0,0,(w/2+16)*q,(w/2+16)*q); g.fill(); g.restore();
    g.textAlign="center"; for(let i=1;i<4;i++){ const y=ground-22-Math.abs(Math.sin(now/130+i))*7; label(g,"!",l+w*i/4,y,34,"#ff2848",7,"#fff"); } });
  const seen=new Set(s.units.map(u=>u[0]));
  [...s.units].sort((a,b)=>(a[0]%5)-(b[0]%5)||(a[6]-b[6])).forEach(u=>drawUnit(g,u,now,ground,s));
  [...view.shown.keys()].forEach(id=>{ if(!seen.has(id)) view.shown.delete(id); });
  drawFx(g,ground);
  view.effects=view.effects.filter(e=>now-e.at<(e.t==="boss"?2200:e.t==="area"?3000:e.t==="tele"?1600:700));
  view.effects.forEach(e=>{
    const age=(now-e.at)/700; if(age<0||e.t!=="cannon") return;
    const from=sx(BASE_X[e.side]), to=sx(BASE_X[1-e.side]), end=from+(to-from)*Math.min(1,age*3.4), f=Math.max(0,1-age), y0=ground-112, y1=ground-30; g.save(); g.globalCompositeOperation="lighter"; g.lineCap="round";
    [[230,"40,120,255",.22],[150,"70,190,255",.5],[84,"170,240,255",.9],[40,"255,255,255",1]].forEach(([w,c,al])=>{ g.strokeStyle="rgba("+c+","+al*Math.min(1,f*1.6)+")"; g.lineWidth=w*Math.min(1,f*1.5)*(1+Math.sin(now/22)*.05)+2; g.beginPath(); g.moveTo(from,y0); g.lineTo(end,y0+(y1-y0)*Math.min(1,age*3.4)); g.stroke(); });
    add(g,glowTex("#80e0ff"),from,y0,170*f+20); add(g,glowTex("#ffffff"),end,y1,190*f+20); g.strokeStyle="rgba(255,255,255,"+f+")"; g.lineWidth=3; for(let n=0;n<3;n++){ g.beginPath(); for(let i=0;i<=30;i++){ const u=i/30, X=from+(end-from)*u, Y=y0+(y1-y0)*u+Math.sin(u*30-now/30+n*2.1)*62*f; i?g.lineTo(X,Y):g.moveTo(X,Y); } g.stroke(); } g.restore();
  });
  drawWeather(g,scene);
  /* things fixed to the screen */
  g.setTransform(d,0,0,d,0,0);
  const vg=g.createRadialGradient(W/2,H*.55,Math.min(W,H)*.5,W/2,H*.55,Math.max(W,H)*.78); vg.addColorStop(0,"rgba(6,2,20,0)"); vg.addColorStop(1,"rgba(6,2,20,.42)"); g.fillStyle=vg; g.fillRect(0,0,W,H);
  if(flash){ const a=flash.a*(1-(now-flash.at)/1000/flash.life); if(a>0){ g.fillStyle="rgba("+flash.c+","+(OPTS.calm?a*.15:a)+")"; g.fillRect(0,0,W,H); } else flash=null; }
  /* the boss has a long bar at the top of the screen */
  const bosses=s.units.filter(u=>u[1]<0&&HUGE[FOES[-1-u[1]][1]]).slice(0,2);
  bosses.forEach((u,i)=>{ const v=view.shown.get(u[0]), F=FOES[-1-u[1]], w=Math.min(460,W*.6), x=(W-w)/2, y=22+i*34; gauge(g,x,y,w,11,v?v.hp/100:u[4]/100,"#ff9a70","#d8103c"); g.textAlign="center"; label(g,"👑 "+F[0],W/2,y-3,14,"#ffe9a0",4.5); });
  if(combo.n>=2&&now-combo.at<2200){ const age=(now-combo.at)/1000, pop=1+Math.max(0,.45-age*2.6), hot=combo.n>=10?"#ff4a8a":combo.n>=5?"#ff9a1e":"#ffd93a"; g.save(); g.globalAlpha=Math.min(1,(2.2-age)*2); g.translate(16,46); g.rotate(-.05); g.scale(pop,pop); g.textAlign="left"; const sz=Math.min(50,28+combo.n); g.font="italic 900 "+sz+"px 'Arial Black',system-ui,sans-serif"; g.lineJoin="round"; g.lineWidth=9; g.strokeStyle="#1a0a28"; g.strokeText(combo.n,0,0); const wN=g.measureText(combo.n).width, gr=g.createLinearGradient(0,-sz*.8,0,4); gr.addColorStop(0,"#fff"); gr.addColorStop(.6,hot); g.fillStyle=gr; g.fillText(combo.n,0,0); g.font="italic 900 "+sz*.5+"px 'Arial Black',system-ui,sans-serif"; g.lineWidth=6; g.strokeText("COMBO",wN+6,0); g.fillStyle=hot; g.fillText("COMBO",wN+6,0); g.restore(); }
  if(view.cutin) drawCutin(g,W,H,now);
  /* co-op: monsters whose attacks hit everybody nearby have joined */
  view.effects.forEach(e=>{ if(e.t!=="area") return; const age=(now-e.at)/3000, open=Math.max(0,Math.min(1,age*9,(1-age)*9)), y=H*.24, h=Math.min(66,H*.2)*open, gr=g.createLinearGradient(0,0,W,0); ["#3a1a0000","#7a3408e8","#7a3408e8","#3a1a0000"].forEach((c,i)=>gr.addColorStop([0,.2,.8,1][i],c)); g.fillStyle=gr; g.fillRect(0,y-h/2,W,h);
    g.save(); g.beginPath(); g.rect(0,y-h/2,W,h); g.clip(); g.textAlign="center"; const sz=Math.min(25,W/16,h*.42); label(g,"💥 範囲攻撃の敵が来たのだ！",W/2,y-h*.02,sz,"#ffe06a",5,"#5a1c00"); label(g,"かべ役をふやして、遠くから倒すのだ",W/2,y+h*.34,Math.min(15,sz*.62),"#fff",3.5,"#5a1c00"); g.restore(); });
  view.effects.forEach(e=>{ if(e.t!=="boss") return; const age=(now-e.at)/2200, open=Math.min(1,age*7,(1-age)*7), y=H*.40, h=Math.min(92,H*.27)*Math.max(0,open), pulse=.5+.5*Math.sin(now/80);
    g.fillStyle="rgba(180,0,30,"+(.10+.14*pulse)*open+")"; g.fillRect(0,0,W,H); const gr=g.createLinearGradient(0,y-h/2,0,y+h/2); gr.addColorStop(0,"#2a0008f0"); gr.addColorStop(.5,"#7a0018f0"); gr.addColorStop(1,"#2a0008f0"); g.fillStyle=gr; g.fillRect(0,y-h/2,W,h);
    g.save(); g.beginPath(); g.rect(0,y-h/2,W,h); g.clip(); g.fillStyle="#ffc400"; for(let x=-40-(now*.09)%36;x<W+40;x+=36) [y-h/2,y+h/2-9].forEach(q=>{ path(g,[[x,q],[x+18,q],[x+9,q+9],[x-9,q+9]]); g.fill(); });
    const F=STAGES[s.stage]&&STAGES[s.stage].boss!=null?FOES[STAGES[s.stage].boss]:null; g.textAlign="center"; const sz=Math.min(40,W/11,h*.46); label(g,"WARNING",W/2,y-h*.02,sz,"#fff",6,"#e8002a"); if(F) label(g,F[0]+" 出現！",W/2,y+h*.30,Math.min(22,sz*.62),"#ffe06a",4); g.restore(); });
}
/* a legendary slime crosses the screen when it joins */
function drawCutin(g,W,H,now){
  const q=(now-view.cutin.at)/1500, c=CHARS[view.cutin.i], mine=view.cutin.mine, dir=mine?1:-1, col=attackOf(view.cutin.i).color; if(q>=1){ view.cutin=null; return; }
  const inn=Math.min(1,q/.13), out=q>.84?(q-.84)/.16:0, e=1-Math.pow(1-inn,3), h=Math.min(150,H*.44), y=Math.max(6,H*.10), slide=((1-e)*1.1-out*out*1.1)*dir*W;
  g.save(); g.fillStyle="rgba(4,0,20,"+.45*Math.min(e,1-out)+")"; g.fillRect(0,0,W,H); g.translate(slide,0);
  const band=[[-W*.1,y+h*.16],[W*1.1,y-h*.02],[W*1.1,y+h*.86],[-W*.1,y+h*1.04]]; path(g,band); const gr=g.createLinearGradient(0,y,W,y+h); gr.addColorStop(0,dark(col,.25)); gr.addColorStop(.5,col); gr.addColorStop(1,dark(col,.55)); g.fillStyle=gr; g.fill(); g.save(); g.clip();
  for(let i=0;i<34;i++){ const L=80+rnd(i)*220, x=((rnd(i,1)*W*1.6-now*(1.2+rnd(i,2)*1.6)*-dir)%(W*1.6)+W*1.6)%(W*1.6)-W*.3, yy=y+rnd(i,3)*h; g.globalAlpha=.12+rnd(i,4)*.35; g.fillStyle="#fff"; g.fillRect(x,yy,L,1+rnd(i,5)*2.4); } g.globalAlpha=1;
  const cx=W*(mine?.75:.25)-dir*q*34, S=h/92; g.globalCompositeOperation="lighter"; add(g,glowTex(light(col,.3)),cx,y+h*.5,h*1.05); g.globalCompositeOperation="source-over"; g.translate(cx,y+h*.98); g.scale(mine?S:-S,S); drawSlime(g,view.cutin.i,{t:1000,swing:{wind:0,hit:Math.max(0,.55-q*.2)}}); g.restore();
  g.strokeStyle="#ffffffd0"; g.lineWidth=3; g.beginPath(); g.moveTo(...band[0]); g.lineTo(...band[1]); g.moveTo(...band[3]); g.lineTo(...band[2]); g.stroke();
  g.textAlign="center"; const tx=W*(mine?.36:.64), sz=Math.min(54,W/9,h*.40); g.save(); g.translate(tx,y+h*.62); g.rotate(-.045); g.scale(1+.5*(1-e),1+.5*(1-e)); g.font="italic 900 "+sz+"px system-ui,sans-serif"; g.lineJoin="round"; g.lineWidth=sz*.24; g.strokeStyle="#12062c"; g.strokeText(c[0],0,0); const tg=g.createLinearGradient(0,-sz*.8,0,4); tg.addColorStop(0,"#ffffff"); tg.addColorStop(.6,"#ffe27a"); tg.addColorStop(1,"#ff9a2a"); g.fillStyle=tg; g.fillText(c[0],0,0); label(g,"― "+c[2]+" ―",0,-sz*.98,sz*.36,"#fff",5); label(g,"★ U R 参 戦 ★",0,sz*.52,sz*.32,"#ffe9a0",4.5); g.restore();
  g.restore();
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
      lines.append(el("div","💰コイン +"+coins+"　💎ジェム +"+candy+(first?"（初クリア）":"")));
      if(s.stage%6===5) lines.append(el("p",WORLDS[st.world].outro));
    } else { const c=Math.round(st.coins*.15); SV.coins+=c; SV.candy+=20; store(); lines.append(el("div","💰コイン +"+c+"　💎ジェム +20（はげまし）。育成やガチャで強くして、また挑むのだ。")); }
  } else { const c=win?300:120, a=win?150:80; SV.coins+=c; SV.candy+=a; store(); lines.append(el("div","💰コイン +"+c+"　💎ジェム +"+a)); }
  const r=el("div",undefined,"row");
  if(net.role==="guest") r.append(el("div","部屋の主がもどるのを待つのだ"),btn("部屋を出る",()=>leaveRoom()));
  else {
    const solo=!net.role&&s.mode==="story", go=n=>{ endBattle(); startSolo(n); };
    if(solo&&win&&s.stage+1<STAGES.length) r.append(btn("次の戦いへ ▶",()=>go(s.stage+1),"main big")); else if(solo&&!win) r.append(btn("もう一度いどむ",()=>go(s.stage),"main big"));
    r.append(btn(net.role==="host"?"部屋にもどる":"ホームへ",()=>endBattle(),solo?"big":"main"));
  }
  const party=el("div",undefined,"logo party"); view.deck.slice(0,5).forEach((d,i)=>{ const c=charIcon(d.i,64,win?null:["sob","sob","dizzy","sob","blank"][i]); c.style.animationDelay=i*.12+"s"; if(!win) c.style.filter="saturate(.7)"; party.append(c); });
  const stars=el("div",undefined,"stars"), fast=s.mode==="story"&&s.players.length>1?[190,270]:[110,180], rank=win?(s.t<fast[0]?3:s.t<fast[1]?2:1):0; /* co-op battles take longer */
  if(win) for(let i=0;i<3;i++){ const st_=el("span","★",i<rank?"on":""); st_.style.animationDelay=.25+i*.28+"s"; stars.append(st_); if(i<rank) setTimeout(()=>sfx("star"),300+i*280); }
  const stats=el("div",(s.kills?"たおした数 "+s.kills[view.side]+"　":"")+"タイム "+Math.floor(s.t/60)+"分"+String(Math.floor(s.t%60)).padStart(2,"0")+"秒","gsum");
  box_.append(h,stars,party,stats,lines,r);
  if(win) for(let i=0;i<60;i++){ const c=el("i",undefined,"confetti"); c.style.left=Math.random()*100+"%"; c.style.background=["#ff6b9a","#ffd34d","#5ecbff","#7ed957","#c6a4ff"][i%5]; c.style.animationDelay=Math.random()*1.2+"s"; c.style.animationDuration=1.8+Math.random()*1.8+"s"; box_.append(c); }
}
