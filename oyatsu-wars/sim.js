"use strict";
/* ---------- battle rules. Only the host (or the solo player) runs this. ----------
   side 1 starts at the right end and walks left; side 0 starts at the left. In the story, side 0 is the monsters. */
const FIELD=1200, BASE_X=[70,FIELD-70], MAX_LV=30, MAX_PLUS=20, CANNON_TIME=45, UNIT_CAP=40;
const levelMult=(lv,plus)=>1+.12*(lv-1)+.06*plus;
function charStats(i,lv=1,plus=0){
  const c=CHARS[i], rar=RARITY[c[1]], r=ROLES[c[5]], m=rar.m*levelMult(lv,plus);
  return {type:i,name:c[0],hp:Math.round(r.hp*m),atk:Math.round(r.atk*m),range:r.range,itv:r.itv,spd:r.spd,kb:r.kb,area:r.area||0,
    cost:Math.round(r.cost*rar.cm/5)*5,cd:r.cd,abil:c[6]||(r.heal?"heal":""),size:r===ROLES.giant?1.5:r===ROLES.tank?1:1.05};
}
const FIRST_BOSS=8;
function foeStats(i,mult,hit=mult){
  const f=FOES[i];
  return {type:-1-i,name:f[0],hp:Math.round(f[3]*mult),atk:Math.round(f[4]*hit),range:f[5],itv:f[6],spd:f[7],money:f[8],size:f[9],abil:f[10],area:f[11],kb:i>=FIRST_BOSS?5:3,boss:i>=FIRST_BOSS};
}
const walletMax=w=>600+450*w, walletRate=w=>45+17*w, walletCost=w=>160+170*w;
/* Co-op: what teams of one, two, three and four equally strong players have to face. castle: life of the enemy castle, often: how often monsters come, boss: life of a boss on top of "life",
   life: of each monster, for every world; the strength of its blows is life to the power "hit". Measured with simulated players (coop.py in the tools): a team that has just reached a stage should win, but not easily */
const COOP={castle:[1,2,3,3.9],often:[1,1.5,1.9,2.2],boss:[1,1.25,1.6,2],life:[[1,2.8,4,6.2],[1,3.4,5.2,7.4],[1,2.05,3.2,4.3],[1,1.8,2.75,4],[1,1.8,2.85,3.6]],hit:.62};
/* Co-op: monsters with area attacks join later on, since many players stand close together. For each world: [kind, first second, seconds between, life, strength] */
const LATE=[[[4,50,20,.8,.8]],[[4,45,18,.9,.9],[7,80,28,.6,.3]],[[4,45,18,1,1],[7,70,26,.8,.35]],[[4,40,18,1,1],[7,60,24,.9,.4]],[[4,40,16,1,1],[7,55,20,1,.45]]];
const powerOf=deck=>deck.reduce((a,d)=>a+RARITY[CHARS[d.i][1]].m*levelMult(d.lv,d.plus),0)/Math.max(1,deck.length);
function coopOf(stage,decks){
  /* a friend who is much weaker than the strongest player counts for less than one (but at least for half), so that nobody is a burden */
  const power=decks.map(powerOf), top=Math.max(1,...power), world=STAGES[stage].world;
  /* the first world is kinder to teams that have nothing but their very first slimes */
  const q=world?1:Math.min(1,(top-1)/.9), size=1+(Math.min(4,power.reduce((a,p)=>a+Math.max(.5,Math.pow(p/top,1.5)),0))-1)*(.65+.35*q);
  const at=list=>{ const k=Math.max(0,size-1), i=Math.min(list.length-2,Math.floor(k)); return list[i]+(list[i+1]-list[i])*(k-i); };
  const life=1+(at(COOP.life[world])-1)*(world?1:Math.min(1,(.1+.07*stage)*(1-q)+(.7+.06*stage)*q));
  return {castle:at(COOP.castle),often:at(COOP.often),boss:at(COOP.boss),life,hit:Math.pow(life,COOP.hit)};
}
const coopFoe=(B,i,life=1,hit=1)=>foeStats(i,B.mult*B.co.life*life,B.mult*B.co.hit*hit);
/* somebody left in the middle of a co-op battle: from now on the monsters are as strong as for those who are still there */
function playerLeft(B,i){
  const p=B.players[i]; if(!p||p.gone) return; p.gone=true; const rest=B.players.filter(q=>!q.gone); if(B.mode!=="story"||B.over||!rest.length) return;
  const old=B.co.castle, b=B.bases[0]; B.co=coopOf(B.stage,rest.map(q=>q.deck)); const k=B.co.castle/old; b.hp=Math.round(b.hp*k); b.max=Math.round(b.max*k); if(rest.length<2) B.waves=B.waves.filter(w=>!w.late);
}
/* players: [{name,side,deck:[{i,lv,plus}]}] */
function newBattle(mode,stage,players,oni){
  const st=STAGES[stage], n=players.length;
  oni=!!oni&&mode==="story";
  const B={mode,stage,oni,kills:[0,0],t:0,units:[],nextId:1,fx:[],over:null,bossOut:false,rage:0,
    players:players.map(p=>({name:p.name,side:mode==="story"?1:p.side,deck:p.deck,money:150,wlv:0,cd:p.deck.map(()=>0),cannon:CANNON_TIME*.4}))};
  if(mode==="story"){
    B.co=coopOf(stage,players.map(p=>p.deck));
    const hp=Math.round(st.baseHp*B.co.castle*(oni?1.5:1));
    B.bases=[{hp,max:hp},{hp:Math.round((4000+220*stage)*(oni?1.8:1)),max:Math.round((4000+220*stage)*(oni?1.8:1))}];
    const late=n>1?LATE[st.world].map(([e,at,every,life,hit])=>({e,at,every,life,hit,n:999,late:true})):[];
    B.waves=st.waves.concat(late).map(w=>({...w,next:w.at}));
    B.mult=st.mult*(oni?1.45-Math.max(0,stage-23)*.02:1);
  } else {
    /* versus: a side with fewer players earns faster */
    const count=s=>B.players.filter(p=>p.side===s).length, most=Math.max(count(0),count(1));
    B.players.forEach(p=>p.boost=most/count(p.side));
    B.bases=[{hp:12000,max:12000},{hp:12000,max:12000}];
  }
  return B;
}
function addUnit(B,side,s,owner){
  const u={id:B.nextId++,side,owner,s,x:BASE_X[side]+(side?-20:20)+(Math.random()*16-8),hp:s.hp,max:s.hp,at:s.itv*.6,skill:7,cast:0,kbT:0,stun:0,slow:0,swing:0,revived:false};
  B.units.push(u); return u;
}
function command(B,pi,cmd){
  const p=B.players[pi]; if(!p||B.over) return false;
  if(cmd.c==="spawn"){
    const d=p.deck[cmd.k]; if(!d) return false;
    const s=charStats(d.i,d.lv,d.plus);
    if(p.money<s.cost||p.cd[cmd.k]>0||B.units.filter(u=>u.owner===pi).length>=UNIT_CAP/Math.max(1,B.players.filter(q=>q.side===p.side&&!q.gone).length)) return false;
    p.money-=s.cost; p.cd[cmd.k]=s.cd; addUnit(B,p.side,s,pi); B.fx.push(["spawn",BASE_X[p.side],s.type,p.side]); return true;
  }
  if(cmd.c==="wallet"){ if(p.wlv>=7||p.money<walletCost(p.wlv)) return false; p.money-=walletCost(p.wlv); p.wlv++; return true; }
  if(cmd.c==="cannon"){
    if(p.cannon<CANNON_TIME) return false;
    p.cannon=0; const dmg=120+(B.mode==="story"?B.stage*45:500);
    B.units.filter(u=>u.side!==p.side).forEach(u=>{ hurt(B,u,dmg,null); u.kbT=u.s.boss?.2:.6; });
    B.fx.push(["cannon",p.side]); return true;
  }
  return false;
}
function hurt(B,u,dmg,from,crit){
  if(u.hp<=0) return;
  B.fx.push(["dmg",Math.round(u.x),Math.round(dmg),u.side,crit?1:0]);
  const seg=v=>Math.ceil(v/u.max*u.s.kb), before=seg(u.hp);
  u.hp-=dmg;
  if(u.hp>0){ if(seg(u.hp)<before){ u.kbT=.35; u.at=0; } return; }
  if(u.s.abil==="revive"&&!u.revived){ u.revived=true; u.hp=u.max*.5; u.kbT=.6; return; }
  B.fx.push(["dead",Math.round(u.x),u.s.type,u.side]); B.kills[1-u.side]++;
  if(u.s.money){ const bonus=from&&from.s.abil==="money"?1.6:1; B.players.forEach(p=>{ if(p.side!==u.side) p.money=Math.min(walletMax(p.wlv),p.money+u.s.money*bonus); }); }
  else if(from&&from.s.abil==="money"&&from.owner>=0){ const p=B.players[from.owner]; p.money=Math.min(walletMax(p.wlv),p.money+60); }
}
function strike(B,u,dir){
  const s=u.s, foe=1-u.side, reach=s.range+25;
  u.swing=.4;
  if(s.abil==="heal"){
    let healed=false;
    B.units.forEach(a=>{ if(a.side===u.side&&a!==u&&a.hp<a.max&&Math.abs(a.x-u.x)<=s.range){ a.hp=Math.min(a.max,a.hp+s.atk*2.2); healed=true; } });
    if(healed) B.fx.push(["heal",Math.round(u.x),Math.round(s.range)]);
  }
  let targets=B.units.filter(v=>v.side===foe&&v.hp>0&&(v.x-u.x)*dir>=-30&&(v.x-u.x)*dir<=reach);
  const baseD=(BASE_X[foe]-u.x)*dir;
  let base=baseD<=reach;
  if(!s.area){
    targets.sort((a,b)=>(a.x-u.x)*dir-(b.x-u.x)*dir);
    if(targets.length&&(!base||(targets[0].x-u.x)*dir<=baseD)){ targets=targets.slice(0,1); base=false; } else targets=[];
  }
  let dmg=s.atk, crit=false; if(s.abil==="crit"&&Math.random()<.25){ dmg*=2.5; crit=true; B.fx.push(["crit",Math.round(u.x+dir*s.range)]); }
  if(targets.length||base) B.fx.push(["atk",Math.round(u.x),Math.round(targets.length?targets[0].x:BASE_X[foe]),s.type,u.side]);
  targets.forEach(v=>{
    hurt(B,v,dmg*(s.abil==="boss"&&v.s.boss?2:1),u,crit);
    const resist=v.s.boss?.35:1;
    if(s.abil==="slow") v.slow=2.5*resist;
    if(s.abil==="freeze"&&Math.random()<.3*resist) v.stun=1.6*resist;
    if(s.abil==="kb"&&Math.random()<.4*resist) v.kbT=.35;
  });
  if(base){ B.bases[foe].hp=Math.max(0,B.bases[foe].hp-dmg*(s.abil==="base"?3:1)); B.fx.push(["base",foe]); }
  if(targets.length||base) B.fx.push(["hit",Math.round(targets.length?targets[0].x:BASE_X[foe]),s.range>150?Math.round(u.x):0]);
}
const SKILL_REACH=240;
function special(B,u,dir){
  B.fx.push(["special",Math.round(u.x),Math.round(u.x+dir*SKILL_REACH),u.s.type,u.side]);
  B.units.filter(v=>v.side!==u.side&&v.hp>0&&(v.x-u.x)*dir>=-60&&(v.x-u.x)*dir<=SKILL_REACH).forEach(v=>{ hurt(B,v,u.s.atk*1.8,u); v.kbT=.6; if(u.s.abil==="freeze") v.stun=1.4; if(u.s.abil==="slow") v.slow=3; });
}
function step(B,dt){
  if(B.over) return;
  B.t+=dt;
  B.players.forEach(p=>{
    p.money=Math.min(walletMax(p.wlv),p.money+walletRate(p.wlv)*dt*(p.boost||1));
    p.cd=p.cd.map(c=>Math.max(0,c-dt)); p.cannon=Math.min(CANNON_TIME,p.cannon+dt);
  });
  if(B.mode==="story"){
    const st=STAGES[B.stage], hit=B.bases[0].hp<B.bases[0].max;
    B.waves.forEach(w=>{ if(B.t>=w.next&&w.n>0&&B.units.filter(u=>u.side===0).length<UNIT_CAP){ w.next=B.t+w.every/B.co.often*(hit?.75:1); w.n--; for(let i=0;i<(w.count||1)&&B.units.filter(u=>u.side===0).length<UNIT_CAP;i++) addUnit(B,0,coopFoe(B,w.e,w.life,w.hit),-1).x-=i*14; if(w.late&&!B.warned){ B.warned=true; B.fx.push(["area",0]); } } });
    /* counterattacks: when the enemy castle drops to 70% and 35%, a crowd pours out */
    const left=B.bases[0].hp/B.bases[0].max;
    if(B.rage<2&&left<[.7,.35][B.rage]){ B.rage++; const pool=WORLDS[st.world].pool, many=3+Math.floor(B.stage/5)+B.rage;
      B.units.forEach(u=>{ if(u.side===1&&u.x<BASE_X[0]+300) u.kbT=.9; });
      for(let i=0;i<many;i++) addUnit(B,0,coopFoe(B,pool[i%Math.min(pool.length,2+B.rage)]),-1).x+=(i%5)*18;
      B.fx.push(["rage",0]); }
    if(st.boss!=null&&!B.bossOut&&(hit||B.t>100)){
      const k=st.boss===st.waves.boss?1:.55+(st.boss===12?.15:0); B.bossOut=true; addUnit(B,0,coopFoe(B,st.boss,k*B.co.boss,k),-1);
      B.units.forEach(u=>{ if(u.side===1&&u.x<BASE_X[0]+300) u.kbT=1.2; }); B.fx.push(["boss",0]);
    }
  }
  for(const u of B.units){
    if(u.hp<=0) continue;
    const dir=u.side?-1:1;
    u.swing=Math.max(0,u.swing-dt); u.slow=Math.max(0,u.slow-dt);
    if(u.kbT>0){ u.kbT-=dt; u.x=Math.max(BASE_X[0],Math.min(BASE_X[1],u.x-dir*110*dt)); continue; }
    if(u.stun>0){ u.stun-=dt; continue; }
    let near=(BASE_X[1-u.side]-u.x)*dir;
    for(const v of B.units) if(v.side!==u.side&&v.hp>0){ const d=(v.x-u.x)*dir; if(d>=-30&&d<near) near=d; }
    /* bosses stop, gather power for a moment (shown as a warning on the ground), then strike a wide area */
    if(u.s.boss){
      if(u.cast>0){ u.cast-=dt; if(u.cast<=0) special(B,u,dir); continue; }
      u.skill-=dt;
      if(u.skill<=0&&near<=SKILL_REACH-60){ u.skill=13; u.cast=1.6; B.fx.push(["tele",Math.round(u.x),Math.round(u.x+dir*SKILL_REACH),u.s.type]); continue; }
    }
    const k=u.slow>0?.5:1;
    if(near<=u.s.range){ u.at+=dt*k; if(u.at>=u.s.itv){ u.at=0; strike(B,u,dir); } }
    else { u.at=Math.min(u.s.itv*.6,u.at+dt); u.x+=dir*u.s.spd*k*dt; }
  }
  B.units=B.units.filter(u=>u.hp>0);
  if(B.bases[0].hp<=0) B.over={win:1}; else if(B.bases[1].hp<=0) B.over={win:0};
}
/* compact picture of the battle, sent to the other players and used by the screen */
function snapshot(B){
  return {mode:B.mode,stage:B.stage,oni:B.oni,kills:B.kills,t:B.t,over:B.over,bases:B.bases,
    units:B.units.map(u=>[u.id,u.s.type,u.side,Math.round(u.x),Math.round(u.hp/u.max*100),(u.swing>0?1:0)+(u.stun>0?2:0)+(u.slow>0?4:0)+(u.kbT>0?8:0)+(u.cast>0?16:0),u.s.size,
      Math.round(Math.max(0,(u.at/u.s.itv-.62)/.38)*100),Math.round(u.swing/.4*100)]),
    players:B.players.map(p=>({name:p.name,side:p.side,money:Math.floor(p.money),wlv:p.wlv,cd:p.cd.map(c=>Math.round(c*10)/10),cannon:Math.floor(p.cannon)})),
    fx:B.fx.splice(0).slice(-90)};
}
