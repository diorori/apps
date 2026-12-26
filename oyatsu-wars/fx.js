"use strict";
/* ---------- battle effects. Particles live in screen-facing world coordinates: x along the field, y up from the ground (negative = up). ---------- */
const FXMAX=700;
let parts=[], shake=0, flash=null, combo={n:0,at:0};
function resetFx(){ parts=[]; shake=0; flash=null; combo={n:0,at:0}; }
function addPart(p){ if(parts.length>=FXMAX) parts.shift(); p.age=-(p.delay||0); p.vx=p.vx||0; p.vy=p.vy||0; p.grav=p.grav||0; parts.push(p); return p; }
const R=(a,b)=>a+Math.random()*(b-a);
function burst(x,y,color,n,speed=1,type="drop",delay=0){ for(let i=0;i<n;i++){ const a=R(3.3,6.1), v=R(60,230)*speed; addPart({t:type,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,grav:520,life:R(.35,.7),size:R(2.5,6)*Math.sqrt(speed),color,delay}); } }
function sparks(x,y,color,n,speed=1,delay=0){ for(let i=0;i<n;i++){ const a=R(0,6.283), v=R(140,420)*speed; addPart({t:"spark",x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:R(.14,.3),size:R(2,4),color,delay}); } }
function ring(x,y,color,r,life=.3,width=8,delay=0){ addPart({t:"ring",x,y,color,size:r,life,width,delay}); }
function words(x,y,text,color,size,life=.7,delay=0){ addPart({t:"text",x,y,vx:R(-26,26),vy:-95,grav:170,text,color,size,life,delay}); }
function impact(x,y,color,power=1,delay=0){
  addPart({t:"burst",x,y,color:"#ffffff",size:22*power,life:.13,delay,rot:R(0,6)});
  addPart({t:"burst",x,y,color,size:32*power,life:.18,delay,rot:R(0,6)});
  sparks(x,y,"#fff6b0",Math.round(6*power),.8+power*.2,delay); ring(x,y,"#ffffff",34*power,.22,6,delay);
}
function kick(s){ shake=Math.min(22,Math.max(shake,s)); }
/* how each attacker strikes */
const FOE_ATTACK={rat:"bite",teddy:"slam",fox:"claw",crow:"feather",ragdoll:"slam",soldier:"slash",bat:"bite",clown:"bomb",boar:"slam",nutcracker:"slam",wolf:"claw",polar:"frost",puppeteer:"hex"};
function attackOf(type){
  if(type<0) return {kind:FOE_ATTACK[FOES[-1-type][1]],color:FOES[-1-type][2],big:FOES[-1-type][9]};
  const c=CHARS[type], role=c[5], acc=c[4], color=c[3];
  let kind={tank:"bump",melee:"slash",fast:"rapid",ranged:"ball",splash:"slam",sniper:"beam",giant:"stomp",support:"cure"}[role];
  if(acc==="bow"&&role!=="sniper") kind="arrow"; else if(acc==="staff") kind="orb";
  return {kind,color,big:role==="giant"?1.8:1+c[1]*.12,rare:c[1]};
}
/* from: attacker x, to: target x (screen world), dir: +1 when attacking to the right */
function attackFx(type,from,to,lift){
  const a=attackOf(type), dir=to>=from?1:-1, y=-34+lift, c=a.color, p=a.big, mouth=from+dir*24;
  if(a.kind==="slash"){ addPart({t:"slash",x:to-dir*8,y,dir,color:c,size:40*p,life:.22}); impact(to,y,c,.8*p,.05); sfx("slash"); }
  else if(a.kind==="rapid"){ [0,.06,.12].forEach((d,i)=>{ addPart({t:"slash",x:to-dir*6+R(-8,8),y:y+(i-1)*13,dir:i%2?-dir:dir,color:c,size:24*p,life:.15,delay:d}); sparks(to,y,"#fff",3,.8,d); }); sfx("rapid"); }
  else if(a.kind==="bump"){ impact(to,y,c,.75*p,.04); burst(to,y,c,5,.7,"drop",.04); sfx("punch"); }
  else if(a.kind==="claw"){ addPart({t:"claw",x:to,y,dir,color:"#ff4060",size:30*Math.sqrt(p),life:.24}); impact(to,y,"#ff8090",.6,.05); sfx("slash"); }
  else if(a.kind==="bite"){ addPart({t:"bite",x:to,y,size:22*Math.sqrt(p),life:.22}); sfx("bite"); }
  else if(a.kind==="slam"||a.kind==="stomp"||a.kind==="frost"){
    const col=a.kind==="frost"?"#aee6ff":a.kind==="stomp"?c:c, big=a.kind==="stomp"?1.5:Math.min(1.7,p);
    ring(to,lift,"#ffffff",80*big,.35,11); ring(to,lift,col,110*big,.42,8,.05); impact(to,y,col,1.2*big); burst(to,lift-4,"#d8b890",10,1.1,"rock"); burst(to,y,col,8,1.1,a.kind==="frost"?"shard":"drop");
    kick(4+3*big); sfx("slam");
  }
  else if(a.kind==="ball"||a.kind==="bomb"){ const d=Math.min(.24,.1+Math.abs(to-from)/1600); addPart({t:"proj",x:mouth,y,x0:mouth,x1:to,y0:y,arc:a.kind==="bomb"?70:36,life:d,color:c,size:a.kind==="bomb"?12:9,face:a.kind}); impact(to,y,c,a.kind==="bomb"?1.3:.8,d); burst(to,y,c,a.kind==="bomb"?14:7,1,"drop",d); if(a.kind==="bomb"){ ring(to,y,c,70,.3,9,d); setTimeout(()=>sfx("boom"),d*1000); } else setTimeout(()=>sfx("squish"),d*1000); sfx("shot"); }
  else if(a.kind==="arrow"||a.kind==="feather"){ const d=Math.min(.2,.07+Math.abs(to-from)/2200); addPart({t:"proj",x:mouth,y,x0:mouth,x1:to,y0:y,arc:16,life:d,color:a.kind==="feather"?"#5a5080":c,size:8,face:a.kind}); impact(to,y,a.kind==="feather"?"#8a80b0":c,.7,d); setTimeout(()=>sfx("hit"),d*1000); sfx("arrow"); }
  else if(a.kind==="orb"){ const d=Math.min(.26,.12+Math.abs(to-from)/1500); addPart({t:"proj",x:from-dir*-10,y:y-30,x0:from+dir*20,x1:to,y0:y-30,arc:20,life:d,color:"#7fe3ff",size:13,face:"orb"}); impact(to,y,"#7fe3ff",1.1,d); ring(to,y,c,60,.3,8,d); burst(to,y,c,8,.9,"star",d); sfx("magic"); }
  else if(a.kind==="beam"){ addPart({t:"beam",x:mouth,x1:to,y:y-4,color:c,size:17*p,life:.3}); impact(to,y,c,1.6); burst(to,y,c,14,1.3,"star"); ring(to,y,c,90,.36,10); kick(5); sfx("beam"); }
  else if(a.kind==="hex"){ addPart({t:"beam",x:mouth,x1:to,y:y-20,color:"#c060ff",size:22,life:.4}); addPart({t:"pillar",x:to,y:lift,color:"#c060ff",size:44,life:.45}); impact(to,y,"#ff40c0",2); kick(9); sfx("beam"); sfx("boom"); }
  else if(a.kind==="cure"){ addPart({t:"proj",x:mouth,y,x0:mouth,x1:to,y0:y,arc:50,life:.2,color:"#8affb0",size:9,face:"ball"}); impact(to,y,"#8affb0",.6,.2); sfx("shot"); }
  if(a.rare>=2) burst(to,y-8,"#fff6a8",a.rare*3,.9,"star",.06);
}
function deathFx(x,color,big,isFoe,lift){
  const y=-30+lift;
  ring(x,y,"#ffffff",62*big,.3,9); burst(x,y,color,Math.round(14*big),1.2*Math.sqrt(big),isFoe?"rock":"drop"); sparks(x,y,"#fff6b0",8,1); 
  for(let i=0;i<5;i++) addPart({t:"smoke",x:x+R(-18,18),y:y+R(-12,14),vx:R(-30,30),vy:R(-50,-10),life:R(.35,.6),size:R(10,18)*Math.sqrt(big)});
  if(isFoe){ for(let i=0;i<Math.round(3*big);i++) addPart({t:"coin",x,y,vx:R(-90,90),vy:R(-260,-150),grav:560,life:R(.55,.8),size:6}); addPart({t:"star",x,y,vx:R(-60,60),vy:-240,grav:400,life:.6,size:11,color:"#ffe066"}); }
  else addPart({t:"ghost",x,y:y-10,vy:-70,life:.9,size:13,color});
  sfx("pop");
  if(big>1.6){ for(let i=0;i<7;i++){ const d=i*.11; impact(x+R(-60,60),y+R(-60,20),"#ffb040",1.6,d); setTimeout(()=>{ sfx("boom"); kick(12); },d*1000); } flash={c:"255,255,255",a:.8,life:.4,at:performance.now()}; words(x,y-70,"撃破！","#ffe066",52,1.4); }
  if(isFoe){ const now=performance.now(); combo.n=now-combo.at<2200?combo.n+1:1; combo.at=now; }
}
function updateFx(dt){
  shake=Math.max(0,shake-dt*40);
  parts=parts.filter(p=>{
    p.age+=dt; if(p.age<0) return true;
    p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=p.grav*dt;
    if((p.t==="drop"||p.t==="rock"||p.t==="coin")&&p.y>0&&p.vy>0){ p.y=0; p.vy*=-.35; p.vx*=.6; }
    return p.age<p.life;
  });
}
function drawFx(g,ground){
  for(const p of parts){
    if(p.age<0) continue;
    const k=p.age/p.life, f=1-k, x=p.x, y=ground+p.y;
    g.save(); g.globalAlpha=Math.min(1,f*1.8);
    if(p.t==="drop"){ g.fillStyle=p.color; oval(g,x,y,p.size*(1-k*.4),p.size*(1.15-k*.5),Math.atan2(p.vy,p.vx)+1.57); g.fill(); g.fillStyle="#ffffffcc"; circ(g,x-p.size*.3,y-p.size*.3,p.size*.25); g.fill(); }
    else if(p.t==="rock"||p.t==="shard"){ g.translate(x,y); g.rotate(p.age*11+p.size); g.fillStyle=p.color; if(p.t==="shard") path(g,[[0,-p.size*1.8],[p.size*.7,0],[0,p.size*1.8],[-p.size*.7,0]]); else path(g,[[-p.size,-p.size*.6],[p.size*.7,-p.size],[p.size,p.size*.7],[-p.size*.6,p.size]]); g.fill(); g.strokeStyle="#0005"; g.lineWidth=1.5; g.stroke(); }
    else if(p.t==="coin"){ g.translate(x,y); g.scale(Math.abs(Math.cos(p.age*12))+.15,1); circ(g,0,0,p.size); g.fillStyle="#ffd34d"; g.fill(); g.strokeStyle="#a86a10"; g.lineWidth=2; g.stroke(); }
    else if(p.t==="star"){ g.translate(x,y); g.rotate(p.age*9); star(g,0,0,p.size*(1-k*.4)*1.5,p.color); }
    else if(p.t==="spark"){ g.globalCompositeOperation="lighter"; g.strokeStyle=p.color; g.lineWidth=p.size*f+.5; g.lineCap="round"; g.beginPath(); g.moveTo(x,y); g.lineTo(x-p.vx*.045,y-p.vy*.045); g.stroke(); }
    else if(p.t==="burst"){ g.fillStyle=p.color; starPath(g,x,y,p.size*(.55+k*.9),9,.42,p.rot); g.fill(); }
    else if(p.t==="ring"){ const e=1-f*f; g.strokeStyle=p.color; g.lineWidth=p.width*f+1; oval(g,x,y,p.size*e+4,(p.size*e+4)*.55); g.stroke(); }
    else if(p.t==="smoke"){ g.globalAlpha=f*.75; g.fillStyle="#fff"; circ(g,x,y,p.size*(.6+k)); g.fill(); }
    else if(p.t==="slash"){ const r=p.size, sweep=Math.min(1,k*2.2); g.translate(x,y); g.scale(p.dir,1); g.globalCompositeOperation="source-over";
      [[1,p.color,1],[.72,"#ffffff",1]].forEach(([w,c])=>{ g.fillStyle=c; g.beginPath(); const a0=-1.9, a1=a0+3.6*sweep; g.arc(-r*.45,0,r*1.15,a0,a1); g.arc(-r*.45-r*.34*w,r*.06,r*(1.15-.06*w),a1,a0,true); g.closePath(); g.fill(); }); }
    else if(p.t==="claw"){ g.translate(x,y); g.scale(p.dir,1); g.lineCap="round"; const s=Math.min(1,k*2.6); [-1,0,1].forEach(i=>{ g.strokeStyle=p.color; g.lineWidth=7*f+1; g.beginPath(); g.moveTo(-p.size*.6+i*11,-p.size); g.quadraticCurveTo(p.size*.2+i*11,0,-p.size*.6+i*11+p.size*.5*s,-p.size+p.size*2*s); g.stroke(); g.strokeStyle="#fff"; g.lineWidth=2.5*f; g.stroke(); }); }
    else if(p.t==="bite"){ const close=Math.min(1,k*2.4), gap=p.size*(1-close)+2; g.translate(x,y); g.fillStyle="#fff"; g.strokeStyle="#c01040"; g.lineWidth=2.5; [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(-p.size,s*(gap+p.size*.5)); for(let i=0;i<4;i++){ g.lineTo(-p.size+p.size*.25+i*p.size*.5,s*(gap-1)); g.lineTo(-p.size+p.size*.5+i*p.size*.5,s*(gap+p.size*.5)); } g.closePath(); g.fill(); g.stroke(); }); }
    else if(p.t==="proj"){ const t=Math.min(1,k), px=p.x0+(p.x1-p.x0)*t, py=ground+p.y0-Math.sin(t*Math.PI)*p.arc, dir=p.x1>=p.x0?1:-1, slope=Math.atan2(-Math.cos(t*Math.PI)*p.arc*Math.PI,Math.abs(p.x1-p.x0)); g.globalAlpha=1; g.translate(px,py); g.scale(dir,1); g.rotate(slope);
      for(let i=3;i>0;i--){ g.globalAlpha=.18*(4-i); g.fillStyle=p.color; circ(g,-i*p.size*1.1,0,p.size*(1-i*.18)); g.fill(); } g.globalAlpha=1;
      if(p.face==="arrow"){ g.strokeStyle="#8a5a3c"; g.lineWidth=4; g.beginPath(); g.moveTo(-26,0); g.lineTo(6,0); g.stroke(); path(g,[[16,0],[3,-7],[3,7]]); g.fillStyle="#fff"; g.fill(); path(g,[[-30,-7],[-18,0],[-30,7]]); g.fillStyle=p.color; g.fill(); }
      else if(p.face==="feather"){ g.fillStyle=p.color; oval(g,0,0,15,5,.1); g.fill(); g.strokeStyle="#fff"; g.lineWidth=1.5; g.beginPath(); g.moveTo(-15,0); g.lineTo(14,0); g.stroke(); }
      else if(p.face==="bomb"){ g.rotate(p.age*14); circ(g,0,0,p.size); g.fillStyle="#35204a"; g.fill(); star(g,0,-p.size-3,7,"#ffd34d"); }
      else { if(p.face==="orb"){ g.globalCompositeOperation="lighter"; const gr=g.createRadialGradient(0,0,0,0,0,p.size*2.4); gr.addColorStop(0,"#ffffff"); gr.addColorStop(.35,p.color); gr.addColorStop(1,"rgba(0,0,0,0)"); g.fillStyle=gr; circ(g,0,0,p.size*2.4); g.fill(); } else { oval(g,0,0,p.size*1.25,p.size); g.fillStyle=p.color; g.fill(); g.strokeStyle="#fff"; g.lineWidth=2.5; g.stroke(); circ(g,p.size*.35,-p.size*.35,p.size*.28); g.fillStyle="#fff"; g.fill(); } } }
    else if(p.t==="beam"){ g.globalAlpha=1; g.lineCap="round"; const grow=Math.min(1,k*4), end=p.x+(p.x1-p.x)*grow; g.globalCompositeOperation="source-over";
      [[2.2,p.color,.4],[1.2,p.color,.95],[.45,"#ffffff",1]].forEach(([w,c,al])=>{ g.globalAlpha=al*f; g.strokeStyle=c; g.lineWidth=p.size*w*f+1.5; g.beginPath(); g.moveTo(p.x,y); g.lineTo(end,y); g.stroke(); });
      g.globalAlpha=f; for(let i=0;i<8;i++){ const t=(i*.13+p.age*3)%1; star(g,p.x+(end-p.x)*t,y+Math.sin(i*4+p.age*30)*p.size*1.3,5*f+2,"#fff"); } }
    else if(p.t==="pillar"){ g.globalCompositeOperation="lighter"; const w=p.size*(f*.8+.2), gr=g.createLinearGradient(x-w,0,x+w,0); gr.addColorStop(0,"rgba(0,0,0,0)"); gr.addColorStop(.5,p.color); gr.addColorStop(1,"rgba(0,0,0,0)"); g.fillStyle=gr; g.fillRect(x-w,0,w*2,y); }
    else if(p.t==="ghost"){ g.globalAlpha=f*.9; g.fillStyle="#fff"; circ(g,x+Math.sin(p.age*9)*6,y,p.size); g.fill(); g.fillStyle=p.color; circ(g,x-4+Math.sin(p.age*9)*6,y-1,2.4); g.fill(); circ(g,x+5+Math.sin(p.age*9)*6,y-1,2.4); g.fill(); g.strokeStyle="#ffd34d"; g.lineWidth=3; oval(g,x+Math.sin(p.age*9)*6,y-p.size-5,p.size*.8,4); g.stroke(); }
    else if(p.t==="text"){ const pop=p.age<.12?1.5-p.age*4:1; g.font="900 "+Math.round(p.size*pop)+"px system-ui,sans-serif"; g.textAlign="center"; g.lineJoin="round"; g.lineWidth=p.size*.24; g.strokeStyle="#2a1020"; g.strokeText(p.text,x,y); g.fillStyle=p.color; g.fillText(p.text,x,y); }
    g.restore();
  }
}
