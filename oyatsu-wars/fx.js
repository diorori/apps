"use strict";
/* ---------- battle effects. Particles live in screen-facing world coordinates: x along the field, y up from the ground (negative = up). ---------- */
const FXMAX=900;
let parts=[], shake=0, flash=null, combo={n:0,at:0}, hitStop=0;
function resetFx(){ parts=[]; shake=0; flash=null; combo={n:0,at:0}; hitStop=0; }
function addPart(p){ if(parts.length>=FXMAX) parts.shift(); p.age=-(p.delay||0); p.vx=p.vx||0; p.vy=p.vy||0; p.grav=p.grav||0; parts.push(p); return p; }
const R=(a,b)=>a+Math.random()*(b-a), pickOf=a=>a[Math.random()*a.length|0];
/* soft round light, painted once per colour */
const glows={};
/* the same colour, but deeper: pale lights keep a coloured edge instead of turning white */
function rich(c,t=.62){ const [r,g,b]=rgbOf(c), m=Math.min(r,g,b)*t, k=255/Math.max(1,Math.max(r,g,b)-m); return "rgba("+[r,g,b].map(v=>Math.round((v-m)*k)).join(",")+",1)"; }
function glowTex(c){
  if(glows[c]) return glows[c];
  const cv=document.createElement("canvas"); cv.width=cv.height=96; const g=cv.getContext("2d"), gr=g.createRadialGradient(48,48,0,48,48,48);
  const q=rich(c); gr.addColorStop(0,light(c,.8,1)); gr.addColorStop(.14,light(q,.38,.82)); gr.addColorStop(.42,mix(q,q,0,.34)); gr.addColorStop(1,mix(q,q,0,0)); g.fillStyle=gr; g.fillRect(0,0,96,96); return glows[c]=cv;
}
const smokes={};
function smokeTex(c){
  if(smokes[c]) return smokes[c];
  const cv=document.createElement("canvas"); cv.width=cv.height=96; const g=cv.getContext("2d");
  for(let i=0;i<22;i++){ const a=i*2.4, r=26*Math.sqrt(i/22), x=48+Math.cos(a)*r, y=48+Math.sin(a)*r, q=15+(i*7%9), gr=g.createRadialGradient(x-3,y-5,0,x,y,q); gr.addColorStop(0,light(c,.35,.42)); gr.addColorStop(1,mix(c,c,0,0)); g.fillStyle=gr; g.fillRect(0,0,96,96); } return smokes[c]=cv;
}
/* main and bright colour of each element, and what flies off */
const ELEM={
 jelly:{c:null,h:"#ffffff",bit:"drop"},steel:{c:"#bcd4ff",h:"#ffffff",bit:"spark"},wind:{c:"#7dffcf",h:"#f4fff8",bit:"leaf"},water:{c:"#38a8ff",h:"#d4f4ff",bit:"drop"},fire:{c:"#ff6a14",h:"#ffe070",bit:"fire"},
 leaf:{c:"#66d63c",h:"#eaffb0",bit:"leaf"},thunder:{c:"#ffe23a",h:"#c8faff",bit:"spark"},dark:{c:"#a34dff",h:"#ff9af0",bit:"mote"},light:{c:"#ffdf70",h:"#ffffff",bit:"star"},earth:{c:"#c8924e",h:"#ffe2a8",bit:"rock"},
 ice:{c:"#7fdcff",h:"#ffffff",bit:"shard"},gold:{c:"#ffc824",h:"#fff8c0",bit:"star"},rainbow:{c:"#ff6fd8",h:"#a8f6ff",bit:"star"}
};
const RAINBOW=["#ff5d7a","#ffb02e","#ffe94a","#5cf08a","#4ac8ff","#b07aff"];
function burst(x,y,color,n,speed=1,type="drop",delay=0){ for(let i=0;i<n;i++){ const a=R(3.3,6.1), v=R(60,250)*speed, up=type==="fire"||type==="mote"; addPart({t:type,x:x+R(-6,6),y:y+R(-6,6),vx:Math.cos(a)*v*(up?.7:1),vy:Math.sin(a)*v*(up?.75:1),grav:up?-90:type==="leaf"?160:560,life:R(.35,.75),size:R(2.5,6)*Math.sqrt(speed)*(up?2:1),color,delay,rot:R(0,6),spin:R(-9,9)}); } }
function sparks(x,y,color,n,speed=1,delay=0){ for(let i=0;i<n;i++){ const a=R(0,6.283), v=R(160,520)*speed; addPart({t:"spark",x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,grav:300,life:R(.14,.34),size:R(1.8,4),color,delay}); } }
function ring(x,y,color,r,life=.3,width=8,delay=0){ addPart({t:"ring",x,y,color,size:r,life,width,delay}); }
function glowAt(x,y,color,size,life=.25,delay=0){ addPart({t:"glow",x,y,color,size,life,delay}); }
function words(x,y,text,color,size,life=.7,delay=0){ addPart({t:"text",x,y,vx:R(-26,26),vy:-105,grav:190,text,color,size,life,delay}); }
function dust(x,y,n,power=1,delay=0){ for(let i=0;i<n;i++) addPart({t:"smoke",x:x+R(-14,14)*power,y:y-R(0,8),vx:R(-90,90)*power,vy:R(-46,-8),life:R(.4,.8),size:R(12,24)*Math.sqrt(power),color:"#c8b090",delay,rot:R(0,6)}); }
function bolt(x,color="#ffe94a",size=1,delay=0){ const pts=[[x+R(-50,50),-330]]; for(let i=1;i<9;i++) pts.push([x+R(-26,26)*(1-i/9)*size+(pts[0][0]-x)*(1-i/9),-330+i*(330/9)]); pts.push([x,-8]); addPart({t:"bolt",x,y:0,pts,color,size:7*size,life:.26,delay}); glowAt(x,-16,color,100*size,.24,delay); }
function crack(x,y,size,color,delay=0){ addPart({t:"crack",x,y,size,color,life:1.1,delay,seed:Math.random()*99}); }
function impact(x,y,color,power=1,delay=0){
  const q=Math.pow(power,.62); /* big blows grow in colour and sparks rather than in white */
  glowAt(x,y,color,56*q,.2,delay); addPart({t:"flare",x,y,color:"#ffffff",size:36*q,life:.11,delay,rot:R(-.5,.5)}); addPart({t:"flare",x,y,color,size:60*q,life:.2,delay,rot:R(-.5,.5)});
  sparks(x,y,light(color,.55),Math.round(6*power),.7+power*.22,delay); ring(x,y,light(color,.35),38*power,.26,6,delay);
}
function kick(s){ shake=Math.min(22,Math.max(shake,s)); }
/* the whole picture holds its breath for a moment on heavy hits */
function stopFor(s){ if(!OPTS.calm) hitStop=Math.max(hitStop,s); }
/* how each attacker strikes */
const FOE_ATTACK={rat:["bite","dark"],teddy:["slam","dark"],fox:["claw","fire"],crow:["feather","dark"],ragdoll:["slam","dark"],soldier:["thrust","steel"],bat:["bite","dark"],clown:["bomb","fire"],boar:["slam","earth"],nutcracker:["slam","gold"],wolf:["claw","steel"],polar:["frost","ice"],puppeteer:["hex","dark"]};
function attackOf(type){
  if(type<0){ const F=FOES[-1-type], [kind,el]=FOE_ATTACK[F[1]]; return {kind,el,color:ELEM[el].c||F[2],body:F[2],big:F[9],rare:0}; }
  const c=CHARS[type], role=c[5], w=c[4], el=c[7]||"jelly", color=ELEM[el].c||c[3], rare=c[1], out=(kind,big=1)=>({kind,el,color,body:c[3],big,rare});
  if(/sword|katana|cutlass/.test(w)) return out("slash",rare>1?1.35:1);
  if(/hammer/.test(w)) return out("slam",1.25);
  if(/spear|lance/.test(w)) return out("thrust",1.1);
  if(w==="bow") return out("arrow"); if(w==="shuriken") return out("star3");
  if(w==="drum") return out("wave",1.3); if(/shield/.test(w)) return out("bump",1.1);
  return out({tank:"bump",melee:"punch",fast:"rapid",ranged:/staff/.test(w)?"orb":"ball",splash:"blast",sniper:"beam",giant:"stomp",support:"cure"}[role],role==="giant"?1.6:role==="splash"?1.3:1);
}
/* the extra that each element adds where a blow lands */
function elementHit(el,c,x,y,p,rare,delay=0){
  const h=ELEM[el].h, n=Math.round((3+rare*2)*p);
  if(el==="fire"){ burst(x,y,c,n+4,1.1*p,"fire",delay); burst(x,y,"#ffd040",n,.8*p,"fire",delay); if(rare>0) sfx("fire"); }
  else if(el==="thunder"){ if(rare>0){ bolt(x,"#ffe94a",.7+.2*rare,delay); sfx("thunder"); } sparks(x,y,"#c8faff",n+5,1.2*p,delay); }
  else if(el==="ice"){ burst(x,y,h,n+5,1.2*p,"shard",delay); glowAt(x,y,c,70*p,.35,delay); for(let i=0;i<3+rare;i++) addPart({t:"spike",x:x+R(-26,26)*p,y:4,size:R(24,44)*p,life:.5,delay:delay+i*.03,color:c,rot:R(-.35,.35)}); sfx("ice"); }
  else if(el==="water"){ burst(x,y,c,n+7,1.25*p,"drop",delay); ring(x,0,"#c8f0ff",60*p,.4,6,delay); sfx("splash"); }
  else if(el==="leaf"||el==="wind"){ burst(x,y,el==="leaf"?"#7ee050":"#a8ffd8",n+5,1.1*p,"leaf",delay); addPart({t:"swirl",x,y,size:42*p,life:.32,color:c,delay,rot:R(0,6)}); }
  else if(el==="earth"){ burst(x,-4,"#a07850",n+5,1.3*p,"rock",delay); dust(x,0,4,p,delay); if(rare>0) crack(x,3,60*p,"#2a1a10",delay); }
  else if(el==="dark"){ burst(x,y,c,n+4,1*p,"mote",delay); addPart({t:"swirl",x,y,size:40*p,life:.36,color:"#d070ff",delay,rot:R(0,6)}); }
  else if(el==="light"||el==="gold"){ burst(x,y,h,n+4,1.05*p,"star",delay); if(rare>1) addPart({t:"pillar",x,y:4,color:c,size:26*p,life:.42,delay}); }
  else if(el==="rainbow") RAINBOW.forEach((q,i)=>burst(x,y,q,2+(rare>2?1:0),1.2*p,"star",delay+i*.012));
  else if(el==="steel") sparks(x,y,"#ffe8b0",n+5,1.1*p,delay);
  else burst(x,y,c,n+4,1.05*p,"drop",delay);
}
function attackFx(type,from,to,lift){
  const a=attackOf(type), c=a.color, dir=to>=from?1:-1, y=-24+lift, p=Math.sqrt(a.big), mouth=from+dir*30*p, dist=Math.abs(to-from), hit=(q=1,d=0)=>elementHit(a.el,c,to,y,q*p,a.rare,d), later=(fn,d)=>d?setTimeout(fn,d*1000):fn();
  if(a.kind==="slash"){ addPart({t:"slash",x:to-dir*12,y:y-6,dir,color:c,h:ELEM[a.el].h,size:46*p,life:.26}); if(a.rare>1) addPart({t:"slash",x:to-dir*8,y:y-8,dir,flip:1,color:c,h:ELEM[a.el].h,size:52*p,life:.26,delay:.09}); impact(to,y,c,.8*p,.04); hit(.9,.04); if(a.rare>1){ kick(4); } sfx("slash"); }
  else if(a.kind==="rapid"){ for(let i=0;i<4;i++){ const d=i*.045; addPart({t:"streak",x:to+R(-16,16),y:y+R(-20,14),dir,color:c,size:46,life:.13,delay:d}); } impact(to,y,c,.6,.08); hit(.6,.08); sfx("rapid"); }
  else if(a.kind==="punch"){ addPart({t:"streak",x:to-dir*10,y,dir,color:"#ffffff",size:58,life:.14}); impact(to,y,c,.95); hit(.8); sfx("punch"); }
  else if(a.kind==="thrust"){ addPart({t:"lance",x:to-dir*66,x1:to+dir*26,y:y-2,color:c,size:13*p,life:.2}); impact(to,y,c,.95,.04); hit(.8,.04); sfx("slash"); }
  else if(a.kind==="bump"){ impact(to,y,c,.8); hit(.6); ring(to,y,"#ffffff",44,.22,7); sfx(a.el==="steel"?"clang":"squish"); }
  else if(a.kind==="claw"){ addPart({t:"claw",x:to,y,dir,color:a.el==="fire"?"#ff7a20":"#ff3a58",size:36*p,life:.28}); if(a.big>1.6){ addPart({t:"claw",x:to-dir*20,y:y-14,dir,color:"#ff3a58",size:44*p,life:.28,delay:.1}); kick(5); } impact(to,y,c,.7*p,.05); hit(.7,.05); sfx("slash"); }
  else if(a.kind==="bite"){ addPart({t:"bite",x:to,y,size:25*p,life:.24}); burst(to,y,"#ff4a70",5,.8,"drop",.09); glowAt(to,y,"#ff3060",50*p,.2,.09); sfx("bite"); }
  else if(a.kind==="slam"||a.kind==="stomp"||a.kind==="frost"){
    const big=a.kind==="stomp"?1.5:Math.min(1.8,p);
    ring(to,2,"#ffffff",96*big,.36,12); ring(to,2,c,130*big,.46,9,.05); impact(to,y,c,1.25*big); dust(to,0,Math.round(5*big),big); burst(to,-4,"#8a6a4a",Math.round(6*big),1.25,"rock"); crack(to,4,58*big,"#1a1010"); hit(1.1*big/p);
    kick(4+4*big); if(big>1.4) stopFor(.04); sfx(a.kind==="frost"?"ice":"slam"); if(a.kind!=="frost"&&big>1.3) sfx("boom");
  }
  else if(a.kind==="blast"){ ring(to,0,c,110*p,.4,10); glowAt(to,y,c,150*p,.32); impact(to,y,c,1.35*p); hit(1.35); for(let i=0;i<3;i++) glowAt(to+R(-40,40),y+R(-24,10),c,70,.22,.05+i*.05); dust(to,0,4,1.2); kick(6); sfx("boom"); }
  else if(a.kind==="wave"){ for(let i=0;i<3;i++) ring(from+dir*20,y-6,i%2?ELEM[a.el].h:c,150+i*40,.45,9,i*.07); impact(to,y,c,1.1,.1); hit(1.1,.1); kick(4); sfx("slam"); sfx("magic"); }
  else if(a.kind==="ball"||a.kind==="bomb"||a.kind==="star3"||a.kind==="arrow"||a.kind==="feather"||a.kind==="orb"){
    const slow=a.kind==="bomb"||a.kind==="ball", d=Math.min(slow?.3:.22,.09+dist/(slow?1500:2100)), arc=a.kind==="bomb"?84:slow?40:a.kind==="orb"?18:14, y0=a.kind==="orb"?y-34:y-6;
    addPart({t:"proj",x:mouth,y:y0,x0:mouth,x1:to,y0,y1:y,arc,life:d,color:a.kind==="feather"?"#6a5aa0":c,h:ELEM[a.el].h,size:a.kind==="bomb"?13:a.kind==="orb"?13:10,face:a.kind,el:a.el});
    glowAt(mouth,y0,c,46,.16); impact(to,y,c,a.kind==="bomb"?1.7:a.kind==="orb"?1.15:.85,d); hit(a.kind==="bomb"?1.3:.95,d);
    if(a.kind==="bomb"){ ring(to,0,c,100,.36,11,d); dust(to,0,5,1.2,d); crack(to,4,60,"#1a1010",d); later(()=>{ sfx("boom"); kick(5); },d); } else later(()=>sfx(a.el==="water"?"splash":a.el==="jelly"?"squish":"hit"),d);
    sfx(a.kind==="orb"?"magic":a.kind==="arrow"||a.kind==="feather"||a.kind==="star3"?"arrow":a.el==="fire"?"fire":"shot");
  }
  else if(a.kind==="beam"){ const col=a.el==="rainbow"?"#ff8ae8":c; glowAt(mouth,y-6,col,120,.4); addPart({t:"beam",x:mouth,x1:to,y:y-6,y1:y,color:col,h:ELEM[a.el].h,size:20*p,life:.42}); impact(to,y,col,1.9,.05); impact(to+dir*24,y-10,ELEM[a.el].h,1.2,.12); hit(1.5,.06); ring(to,0,col,120,.42,12,.05); crack(to,4,66,"#1a1020",.05); kick(8); stopFor(.03); sfx("beam"); }
  else if(a.kind==="hex"){ addPart({t:"beam",x:mouth,x1:to,y:y-30,y1:y,color:"#b040ff",h:"#ff90f0",size:26,life:.45}); [-34,0,34].forEach((q,i)=>addPart({t:"pillar",x:to+q,y:4,color:"#b040ff",size:30,life:.5,delay:i*.06})); impact(to,y,"#ff40c8",2.1); hit(1.6); ring(to,0,"#d060ff",140,.5,12); kick(10); stopFor(.04); sfx("beam"); sfx("boom"); }
  else if(a.kind==="cure"){ addPart({t:"proj",x:mouth,y,x0:mouth,x1:to,y0:y,y1:y,arc:50,life:.22,color:c,h:"#ffffff",size:9,face:"orb",el:a.el}); impact(to,y,c,.6,.22); hit(.5,.22); sfx("shot"); }
  if(a.rare===3){ burst(to,y-8,"#fff6a8",10,1.1,"star",.06); glowAt(to,y,c,170,.35,.04); kick(5); }
}
function deathFx(x,color,big,isFoe,lift){
  const y=-30+lift, s=Math.sqrt(big);
  glowAt(x,y,isFoe?"#c07aff":"#ffffff",120*s,.28); ring(x,y,"#ffffff",70*big,.32,9); burst(x,y,color,Math.round(12*big),1.2*s,isFoe?"mote":"drop"); sparks(x,y,"#fff6b0",8,1.1);
  for(let i=0;i<6;i++) addPart({t:"smoke",x:x+R(-18,18),y:y+R(-12,14),vx:R(-50,50),vy:R(-70,-10),life:R(.4,.8),size:R(16,30)*s,color:isFoe?"#5a3a78":"#e8f4ff",rot:R(0,6)});
  if(isFoe){ for(let i=0;i<Math.round(3*big);i++) addPart({t:"coin",x,y,vx:R(-110,110),vy:R(-300,-160),grav:620,life:R(.6,.95),size:6.5,rot:R(0,6)}); }
  else addPart({t:"ghost",x,y:y-10,vy:-70,life:1,size:13,color});
  sfx("pop");
  if(big>1.6){ for(let i=0;i<9;i++){ const d=i*.11, bx=x+R(-70,70), by=y+R(-90,20); impact(bx,by,"#ffb040",1.9,d); burst(bx,by,"#ff8020",7,1.2,"fire",d); dust(bx,by,2,1.4,d); setTimeout(()=>{ if(view){ sfx("boom"); kick(13); } },d*1000); } addPart({t:"pillar",x,y:6,color:"#ffe890",size:90,life:1.1,delay:.3}); stopFor(.16); flash={c:"255,255,255",a:.85,life:.45,at:performance.now()}; words(x,y-90,"撃破！","#ffe066",58,1.6); }
  if(isFoe){ const now=performance.now(); combo.n=now-combo.at<2200?combo.n+1:1; combo.at=now; }
}
function updateFx(dt){
  shake=Math.max(0,shake-dt*42);
  parts=parts.filter(p=>{
    p.age+=dt; if(p.age<0) return true;
    p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=p.grav*dt; if(p.spin) p.rot+=p.spin*dt; if(p.t==="smoke"||p.t==="fire"||p.t==="mote"){ p.vx*=.955; p.vy*=.965; }
    if((p.t==="drop"||p.t==="rock"||p.t==="coin"||p.t==="shard")&&p.y>4&&p.vy>0){ p.y=4; p.vy*=-.38; p.vx*=.6; if(p.spin) p.spin*=.5; }
    return p.age<p.life;
  });
}
/* small 3D things that fly about; the snowflake is drawn here */
const ITEMS="acorn banana berry bone bow bubble candy card cherry clock cloudlet coin cream dango drop feather fishbone flake flame flower foxfire gear gem heart honey ice koban leaf log mochi moon mush needle note pearl petal pie planet pumpkin rice rock rose seed sheep shell snow spoon star sun syringe tub wavelet".split(" ");
let itemsAsked=false; function warmItems(){ if(!itemsAsked){ itemsAsked=true; ITEMS.forEach(n=>pic("p/"+n)); } } /* all of them together are only 300 KB */
let flakeCv=null; const fxSpan=[0,9999];
function flakeTex(){ if(flakeCv) return flakeCv; const cv=document.createElement("canvas"); cv.width=cv.height=96; const g=cv.getContext("2d"); g.translate(48,48); g.lineCap="round"; [["#5ab8f0",9],["#ffffff",5]].forEach(([c,w])=>{ g.strokeStyle=c; g.lineWidth=w; for(let i=0;i<6;i++){ g.save(); g.rotate(i*Math.PI/3); g.beginPath(); g.moveTo(0,0); g.lineTo(0,-36); [[-16,10],[-27,7]].forEach(([y,d])=>{ g.moveTo(-d,y-d*.8); g.lineTo(0,y); g.lineTo(d,y-d*.8); }); g.stroke(); g.restore(); } }); return flakeCv=cv; }
const itemPic=(g,name,s)=>name==="flake"?flakeTex():sized("p/"+name,s*2*scaleOf(g));
const add=(g,tex,x,y,r)=>g.drawImage(tex,x-r,y-r,r*2,r*2);
function drawPart(g,p,ground){
  const k=p.age/p.life, f=1-k, x=p.x, y=ground+p.y, lit=()=>{ g.globalCompositeOperation="lighter"; };
  g.globalAlpha=Math.min(1,f*1.8);
  switch(p.t){
  case "glow": lit(); g.globalAlpha=f*glare; add(g,glowTex(p.color),x,y,p.size*(.6+k*.5)); break;
  case "flare": lit(); g.globalAlpha=f*(.35+.65*glare); g.translate(x,y); g.rotate(p.rot); { const r=p.size*(.55+k*.8); g.fillStyle=p.color; for(let i=0;i<4;i++){ g.rotate(Math.PI/4); const q=i%2?r*.6:r*1.15; path(g,[[-q,0],[0,-r*.075],[q,0],[0,r*.075]]); g.fill(); } g.globalAlpha=f*glare; add(g,glowTex(p.color),0,0,r*.7); } break;
  case "drop": { const a=Math.atan2(p.vy,p.vx), s=p.size*(1-k*.45), st=1+Math.min(.7,Math.hypot(p.vx,p.vy)/500); g.translate(x,y); g.rotate(a); g.fillStyle=p.color; oval(g,0,0,s*st,s/Math.sqrt(st)); g.fill(); g.fillStyle="#ffffffd0"; oval(g,-s*.2,-s*.3,s*.38,s*.22); g.fill(); } break;
  case "fire": lit(); { const r=p.size*(1.7-k*.9); g.globalAlpha=f; add(g,glowTex(k<.28?"#ffe070":k<.6?p.color:"#c02808"),x,y,r*1.35); } break;
  case "mote": lit(); g.globalAlpha=f; add(g,glowTex(p.color),x,y,p.size*(1.5-k)); break;
  case "leaf": g.translate(x,y); g.rotate(p.rot); g.scale(1,Math.cos(p.age*13+p.size)); g.fillStyle=p.color; g.beginPath(); g.moveTo(-p.size*1.7,0); g.quadraticCurveTo(0,-p.size*1.1,p.size*1.7,0); g.quadraticCurveTo(0,p.size*1.1,-p.size*1.7,0); g.fill(); g.strokeStyle="#ffffff90"; g.lineWidth=.8; g.beginPath(); g.moveTo(-p.size*1.4,0); g.lineTo(p.size*1.4,0); g.stroke(); break;
  case "rock": g.translate(x,y); g.rotate(p.rot); g.fillStyle=p.color; path(g,[[-p.size,-p.size*.6],[p.size*.5,-p.size],[p.size,p.size*.5],[-p.size*.5,p.size]]); g.fill(); g.fillStyle="#ffffff45"; path(g,[[-p.size,-p.size*.6],[p.size*.5,-p.size],[p.size*.1,-p.size*.1]]); g.fill(); g.fillStyle="#0000003a"; path(g,[[p.size,p.size*.5],[-p.size*.5,p.size],[p.size*.1,-p.size*.1]]); g.fill(); break;
  case "shard": g.translate(x,y); g.rotate(p.rot); { const s=p.size; g.fillStyle="#9fe6ff"; path(g,[[0,-s*2],[s*.8,0],[0,s*2],[-s*.8,0]]); g.fill(); g.fillStyle="#ffffffd8"; path(g,[[0,-s*2],[s*.8,0],[0,0]]); g.fill(); g.fillStyle="#3aa0e880"; path(g,[[0,s*2],[-s*.8,0],[0,0]]); g.fill(); } break;
  case "coin": g.translate(x,y); g.scale(Math.abs(Math.cos(p.age*13+p.rot))*.9+.1,1); { const s=p.size, gr=g.createLinearGradient(-s,-s,s,s); gr.addColorStop(0,"#fff6b0"); gr.addColorStop(.5,"#ffc824"); gr.addColorStop(1,"#c07a08"); circ(g,0,0,s); g.fillStyle=gr; g.fill(); g.strokeStyle="#8a5206"; g.lineWidth=1.3; g.stroke(); circ(g,0,0,s*.6); g.strokeStyle="#fff2a0"; g.lineWidth=1; g.stroke(); } break;
  case "star": lit(); g.translate(x,y); g.rotate(p.rot||p.age*6); { const s=p.size*(1-k*.4)*1.5; add(g,glowTex(p.color),0,0,s*2.1); g.fillStyle="#ffffff"; starPath(g,0,0,s*1.25,4,.3); g.fill(); } break;
  case "spark": lit(); g.strokeStyle=p.color; g.lineWidth=p.size*f+.5; g.lineCap="round"; g.beginPath(); g.moveTo(x,y); g.lineTo(x-p.vx*.05,y-p.vy*.05); g.stroke(); break;
  case "ring": { const e=1-f*f*f, r=p.size*e+4, ry=r*(Math.abs(p.y)<8?.26:.6); lit(); g.globalAlpha=f; g.strokeStyle=p.color; g.lineWidth=p.width*f*1.9+1; g.globalAlpha=f*.35; oval(g,x,y,r,ry); g.stroke(); g.globalAlpha=f; g.lineWidth=p.width*f*.7+.8; oval(g,x,y,r,ry); g.stroke(); } break;
  case "smoke": g.globalAlpha=Math.min(.62,f*.9); g.translate(x,y); g.rotate(p.rot||0); add(g,smokeTex(p.color||"#e8e4f0"),0,0,p.size*(.7+k*1.1)); break;
  case "slash": { const r=p.size, sweep=Math.min(1,k*2.6), a0=-2.05, a1=a0+3.7*sweep, tail=a0+3.7*Math.max(0,(k-.34)*1.5); g.translate(x,y); g.scale(p.dir,p.flip?-1:1); g.rotate((p.rot||0)-.12);
      const crescent=(R1,cut,dx)=>{ g.beginPath(); g.arc(-r*.4,0,R1,tail,a1); g.arc(-r*.4-dx,0,R1*cut,a1,tail,true); g.closePath(); g.fill(); };
      lit(); g.globalAlpha=f*.55; g.fillStyle=p.color; crescent(r*1.42,.76,r*.24); g.globalAlpha=Math.min(1,f*1.9); g.fillStyle=p.color; crescent(r*1.28,.84,r*.2); g.fillStyle=p.h||"#fff"; crescent(r*1.24,.93,r*.1); g.globalAlpha=f; add(g,glowTex(p.color),-r*.4+Math.cos(a1)*r*1.2,Math.sin(a1)*r*1.2,r*.55); } break;
  case "streak": lit(); { const L=p.size*(.7+k*.8), cx=x+p.dir*k*18; g.fillStyle=p.color; path(g,[[cx-p.dir*L,y],[cx,y-3.4*f],[cx+p.dir*L*.4,y],[cx,y+3.4*f]]); g.fill(); g.fillStyle="#fff"; path(g,[[cx-p.dir*L*.6,y],[cx,y-1.5*f],[cx+p.dir*L*.3,y],[cx,y+1.5*f]]); g.fill(); } break;
  case "lance": lit(); { const q=Math.min(1,k*3.2), x1=x+(p.x1-x)*q, x0=x+(p.x1-x)*Math.max(0,(k-.3)*1.3); [[1.7,p.color,.3],[1,p.color,.7],[.36,"#ffffff",.9]].forEach(([w,c,al])=>{ g.globalAlpha=al*Math.min(1,f*2); g.fillStyle=c; path(g,[[x0,y],[x1-(x1-x0)*.16,y-p.size*w],[x1,y],[x1-(x1-x0)*.16,y+p.size*w]]); g.fill(); }); } break;
  case "claw": { const s=Math.min(1,k*2.8), S=p.size; g.translate(x,y); g.scale(p.dir,1); g.lineCap="round"; lit(); [-1,0,1].forEach(i=>{ const X=i*S*.42; [[11,p.color,.4],[6,p.color,1],[2.4,"#ffffff",1]].forEach(([w,c,al])=>{ g.globalAlpha=al*Math.min(1,f*1.8); g.strokeStyle=c; g.lineWidth=w*f+.8; g.beginPath(); g.moveTo(-S*.6+X,-S); g.quadraticCurveTo(S*.35+X,-S*.1,-S*.6+X+S*.5*s,-S+S*2*s); g.stroke(); }); }); } break;
  case "bite": { const c=Math.min(1,k*2.6), gap=p.size*(1-c)+1.5, S=p.size; g.translate(x,y); g.shadowColor="#ff1848"; g.shadowBlur=10; [-1,1].forEach(s=>{ const gr=g.createLinearGradient(0,s*gap,0,s*(gap+S*.8)); gr.addColorStop(0,"#ffffff"); gr.addColorStop(1,"#ffb8c8"); g.fillStyle=gr; g.beginPath(); g.moveTo(-S,s*(gap+S*.62)); for(let i=0;i<5;i++){ const w=S*2/5, long=i===1||i===3?1.35:.9; g.lineTo(-S+w*(i+.5),s*(gap+S*.36-S*.4*long)); g.lineTo(-S+w*(i+1),s*(gap+S*.5)); } g.lineTo(S,s*(gap+S*.62)); g.closePath(); g.fill(); }); } break;
  case "proj": { const t=Math.min(1,k), q=u=>[p.x0+(p.x1-p.x0)*u,ground+p.y0+((p.y1===undefined?p.y0:p.y1)-p.y0)*u-Math.sin(u*Math.PI)*p.arc], [px,py]=q(t), dir=p.x1>=p.x0?1:-1, [bx,by]=q(Math.max(0,t-.08)), ang=Math.atan2(py-by,(px-bx)*dir||.001);
      lit(); for(let i=6;i>0;i--){ const [tx,ty]=q(Math.max(0,t-i*.055)); g.globalAlpha=.5*(1-i/7); add(g,glowTex(p.color),tx,ty,p.size*(2.1-i*.2)); }
      g.globalAlpha=1; add(g,glowTex(p.color),px,py,p.size*2.6); g.globalCompositeOperation="source-over"; g.translate(px,py); g.scale(dir,1); g.rotate(ang);
      if(p.face==="arrow"){ g.strokeStyle="#6a4022"; g.lineWidth=3; g.beginPath(); g.moveTo(-30,0); g.lineTo(6,0); g.stroke(); path(g,[[18,0],[2,-6.5],[6,0],[2,6.5]]); g.fillStyle="#f4faff"; g.fill(); path(g,[[-34,-6],[-20,0],[-34,6],[-29,0]]); g.fillStyle=p.color; g.fill(); }
      else if(p.face==="feather"){ g.fillStyle="#1c1c38"; oval(g,0,0,17,5,.1); g.fill(); g.strokeStyle="#8a9ae0"; g.lineWidth=1.4; g.beginPath(); g.moveTo(-17,0); g.lineTo(16,0); g.stroke(); }
      else if(p.face==="star3"){ g.rotate(p.age*42); blit(g,"w/shuriken",1); }
      else if(p.face==="bomb"){ g.rotate(p.age*13); const s=p.size, gr=g.createRadialGradient(-s*.35,-s*.35,1,0,0,s); gr.addColorStop(0,"#8a8aa8"); gr.addColorStop(.4,"#2c2c40"); gr.addColorStop(1,"#0c0c18"); circ(g,0,0,s); g.fillStyle=gr; g.fill(); lit(); add(g,glowTex("#ffb030"),0,-s-3,9); }
      else if(p.el==="fire"||p.el==="light"||p.el==="gold"||p.face==="orb"){ lit(); add(g,glowTex(p.h||"#fff"),0,0,p.size*1.7); g.fillStyle="#fff"; circ(g,0,0,p.size*.5); g.fill(); }
      else if(p.el==="ice"){ const s=p.size; g.fillStyle="#bff0ff"; path(g,[[s*2.1,0],[0,-s*.75],[-s*1.4,0],[0,s*.75]]); g.fill(); g.fillStyle="#fff"; path(g,[[s*2.1,0],[0,-s*.75],[0,0]]); g.fill(); }
      else { const s=p.size, gr=g.createRadialGradient(s*.3,-s*.35,.5,0,0,s*1.2); gr.addColorStop(0,"#ffffff"); gr.addColorStop(.3,light(p.color,.4)); gr.addColorStop(1,p.color); oval(g,0,0,s*1.3,s); g.fillStyle=gr; g.fill(); } } break;
  case "beam": { const grow=Math.min(1,k*5), end=p.x+(p.x1-p.x)*grow, y1=ground+(p.y1===undefined?p.y:p.y1), ye=y+(y1-y)*grow, w=p.size*Math.min(1,f*1.7)*(1+Math.sin(p.age*90)*.08); lit(); g.lineCap="round"; [[3.2,p.color,.14],[2,p.color,.3],[1.15,p.color,.8],[.5,p.h||"#fff",.85],[.22,"#ffffff",1]].forEach(([q,c,al])=>{ g.globalAlpha=al*Math.min(1,f*1.8); g.strokeStyle=c; g.lineWidth=w*q+1; g.beginPath(); g.moveTo(p.x,y); g.lineTo(end,ye); g.stroke(); });
      g.globalAlpha=f*.7; add(g,glowTex(p.color),p.x,y,p.size*2.3); add(g,glowTex(p.color),end,ye,p.size*2.7); g.strokeStyle=p.h||"#fff"; g.lineWidth=1.6; for(let n=0;n<2;n++){ g.beginPath(); for(let i=0;i<=22;i++){ const u=i/22, X=p.x+(end-p.x)*u, Y=y+(ye-y)*u+Math.sin(u*21+p.age*46+n*3.1)*w*1.25; i?g.lineTo(X,Y):g.moveTo(X,Y); } g.stroke(); } } break;
  case "bolt": lit(); { const on=Math.sin(p.age*150)>-.5?1:.35; [[3.2,p.color,.3],[1.4,p.color,.9],[.6,"#ffffff",1]].forEach(([w,c,al])=>{ g.globalAlpha=al*on*Math.min(1,f*2); g.strokeStyle=c; g.lineWidth=p.size*w; g.lineJoin="miter"; g.beginPath(); p.pts.forEach(([a,b],i)=>i?g.lineTo(a,ground+b):g.moveTo(a,ground+b)); g.stroke(); }); [3,5].forEach(i=>{ const [a,b]=p.pts[i]; g.lineWidth=1.8; g.beginPath(); g.moveTo(a,ground+b); g.lineTo(a+(i%4?26:-26),ground+b+30); g.lineTo(a+(i%4?22:-24),ground+b+44); g.stroke(); }); } break;
  case "spike": { const e=Math.min(1,k*6), h=p.size*e, w=p.size*.2; g.globalAlpha=Math.min(1,f*3); g.translate(x,y); g.rotate(p.rot); const gr=g.createLinearGradient(0,0,0,-h); gr.addColorStop(0,"#4ab4f0"); gr.addColorStop(1,"#f4fdff"); g.fillStyle=gr; path(g,[[-w,0],[-w*.5,-h*.7],[0,-h],[w*.6,-h*.66],[w,0]]); g.fill(); g.fillStyle="#ffffff9a"; path(g,[[-w,0],[-w*.5,-h*.7],[0,-h],[0,0]]); g.fill(); } break;
  case "swirl": lit(); g.translate(x,y); g.rotate(p.rot+p.age*11); g.lineCap="round"; for(let n=0;n<3;n++){ g.rotate(2.094); g.globalAlpha=f; g.strokeStyle=n?p.color:"#ffffff"; g.lineWidth=5*f+.6; g.beginPath(); g.arc(0,0,p.size*(.35+k*.75),0,1.5); g.stroke(); } break;
  case "crack": { g.globalAlpha=Math.min(.75,f*1.5); g.translate(x,y); g.scale(1,.3); g.strokeStyle=p.color; g.lineCap="round"; const e=Math.min(1,k*9); for(let i=0;i<8;i++){ const a=i*.785+Math.sin(p.seed+i)*.35, L=p.size*(.6+.4*Math.abs(Math.sin(p.seed*3+i)))*e; g.lineWidth=5; g.beginPath(); g.moveTo(Math.cos(a)*6,Math.sin(a)*6); g.lineTo(Math.cos(a+.2)*L*.5,Math.sin(a+.2)*L*.5); g.stroke(); g.lineWidth=2.4; g.beginPath(); g.moveTo(Math.cos(a+.2)*L*.5,Math.sin(a+.2)*L*.5); g.lineTo(Math.cos(a-.05)*L,Math.sin(a-.05)*L); g.stroke(); } } break;
  case "pillar": lit(); { const w=p.size*(f*.85+.15)*(k<.12?k/.12:1), gr=g.createLinearGradient(x-w,0,x+w,0); gr.addColorStop(0,mix(p.color,p.color,0,0)); gr.addColorStop(.3,mix(p.color,p.color,0,.55)); gr.addColorStop(.5,"#ffffff"); gr.addColorStop(.7,mix(p.color,p.color,0,.55)); gr.addColorStop(1,mix(p.color,p.color,0,0)); g.fillStyle=gr; g.globalAlpha=f; g.fillRect(x-w,0,w*2,y); g.globalAlpha=f; g.save(); g.translate(x,y); g.scale(1,.3); add(g,glowTex(p.color),0,0,w*2.4); g.restore(); } break;
  case "ghost": { const X=x+Math.sin(p.age*8)*6; g.globalAlpha=f*.9; add(g,glowTex("#d8f0ff"),X,y,p.size*2.4); const s=p.size, gr=g.createLinearGradient(0,y-s,0,y+s*1.4); gr.addColorStop(0,"#ffffff"); gr.addColorStop(1,"#ffffff00"); g.fillStyle=gr; g.beginPath(); g.arc(X,y,s,3.14,6.29); g.quadraticCurveTo(X+s,y+s*1.2,X+s*.3,y+s*1.5); g.quadraticCurveTo(X-s,y+s*1.2,X-s,y); g.fill(); g.fillStyle="#2a2050"; oval(g,X-4,y-1,1.8,2.6); g.fill(); oval(g,X+4,y-1,1.8,2.6); g.fill(); g.strokeStyle="#ffe58a"; g.lineWidth=2.4; oval(g,X,y-s-5,s*.8,3.4); g.stroke(); } break;
  /* ---- things and shapes for the slimes' own attacks ---- */
  case "item": { const im=itemPic(g,p.name,p.size); if(!im) break; const s=p.size*Math.min(1,.45+p.age*9); g.globalAlpha=Math.min(1,f*3.2); g.translate(x,y); if(p.face===1) g.scale(-1,1); g.rotate(p.rot); if(p.flat) g.scale(Math.cos(p.age*p.flat+p.size),1); g.drawImage(im,-s,-s,s*2,s*2); } break;
  case "fly": { const q=u=>[p.x0+(p.x1-p.x0)*u,ground+p.y0+(p.y1-p.y0)*u-Math.sin(u*Math.PI)*p.arc], [px,py]=q(k), im=itemPic(g,p.name,p.size), dir=p.x1>=p.x0?1:-1; if(p.glow){ lit(); for(let i=5;i>0;i--){ const [tx,ty]=q(Math.max(0,k-i*.06)); g.globalAlpha=.5*(1-i/6); add(g,glowTex(p.glow),tx,ty,p.size*(1.9-i*.18)); } g.globalAlpha=1; add(g,glowTex(p.glow),px,py,p.size*2.1); g.globalCompositeOperation="source-over"; }
      if(!im) break; g.globalAlpha=1; g.translate(px,py); if(p.point){ const [bx,by]=q(Math.max(0,k-.06)); g.rotate(Math.atan2(py-by,(px-bx)||.001)+(p.name==="drop"?-1:1)*Math.PI/2); } else g.rotate((p.spin||0)*p.age*dir); const s=p.size*Math.min(1,.5+k*4); g.drawImage(im,-s,-s,s*2,s*2); } break;
  case "orbit": { const im=itemPic(g,p.name,p.size); if(!im) break; const q=p.out?ou(k):1-io(k), a=p.a0+p.turn*k; g.globalAlpha=Math.min(1,k*7,f*5); g.translate(x+Math.cos(a)*p.r*q,y+Math.sin(a)*p.r*q*.6); g.rotate(a+p.age*4); g.drawImage(im,-p.size,-p.size,p.size*2,p.size*2); } break;
  case "hopper": { const im=itemPic(g,p.name,p.size); if(!im) break; const h=Math.abs(Math.sin(k*Math.PI*p.hops)); g.globalAlpha=Math.min(1,k*9,f*7); g.translate(p.x0+(p.x1-p.x0)*k,ground-p.size*.7-h*p.h); if(p.face>0) g.scale(-1,1); g.rotate(Math.cos(k*Math.PI*p.hops*2)*.16); g.drawImage(im,-p.size,-p.size*(1+.12*(h-.5)),p.size*2,p.size*2*(1+.12*(h-.5))); } break;
  case "say": { const pop=p.age<.1?.4+p.age*7.4:p.age<.2?1.14-(p.age-.1)*1.4:1, s=p.size; g.font="900 "+s+"px 'M PLUS Rounded 1c','Hiragino Maru Gothic ProN','Yu Gothic UI','Meiryo',system-ui,sans-serif"; const half=g.measureText(p.text).width/2+8, X=fxSpan[1]-fxSpan[0]>half*2?Math.max(fxSpan[0]+half,Math.min(fxSpan[1]-half,x)):x; g.globalAlpha=Math.min(1,f*4); g.translate(X,y); g.scale(pop,pop); g.rotate(-.045); g.textAlign="center"; g.lineJoin="round"; g.lineWidth=s*.46; g.strokeStyle=dark(p.color,.62,.92); g.strokeText(p.text,0,0); const gr=g.createLinearGradient(0,-s*.8,0,s*.15); gr.addColorStop(0,"#ffffff"); gr.addColorStop(1,light(p.color,.72)); g.fillStyle=gr; g.fillText(p.text,0,0); } break;
  case "pow": { const r=p.size*(.35+.65*ou(Math.min(1,k*3.4)))*(1-.3*Math.max(0,k-.5)); g.globalAlpha=Math.min(1,f*2.6); g.translate(x,y); g.rotate(p.rot); g.fillStyle=dark(p.color,.12); starPath(g,0,0,r*1.06,10,.6); g.fill(); g.fillStyle=p.color; starPath(g,0,0,r*.96,10,.6); g.fill(); g.fillStyle="#fff4b8"; starPath(g,0,0,r*.68,10,.62,-1.4); g.fill(); g.fillStyle="#ffffff"; starPath(g,0,0,r*.42,10,.64); g.fill(); } break;
  case "cut": lit(); { const q=ou(Math.min(1,k*3.6)), L=p.size, w=6.5*f; g.translate(x,y); g.rotate((p.rot===undefined?-.24:p.rot)*p.dir); g.globalAlpha=f; g.fillStyle=p.color; path(g,[[-L*q,0],[0,-w*1.8],[L*q,0],[0,w*1.8]]); g.fill(); g.globalAlpha=Math.min(1,f*1.8); g.fillStyle="#ffffff"; path(g,[[-L*q*.94,0],[0,-w*.8],[L*q*.94,0],[0,w*.8]]); g.fill(); add(g,glowTex(p.color),0,0,L*.42*f); } break;
  case "sonic": lit(); { const X=x+(p.x1-x)*ou(k), r=p.size*(.35+.85*k); g.translate(X,y); g.scale(p.dir,1); g.lineCap="round"; g.strokeStyle=p.color; [[11,.35],[5,1],[2,1]].forEach(([w,al],i)=>{ if(i===2) g.strokeStyle="#ffffff"; g.globalAlpha=al*f; g.lineWidth=w*f+.8; g.beginPath(); g.ellipse(-r*.5,0,r*.62,r,0,-1.05,1.05); g.stroke(); }); } break;
  case "geyser": { const h=p.size*(k<.28?ou(k/.28):1-io((k-.28)/.72)*.95), w=p.w*(1-.2*k), wv=Math.sin(p.age*26)*w*.1; g.globalAlpha=Math.min(1,f*2.4)*.92; const gr=g.createLinearGradient(x-w,0,x+w,0); gr.addColorStop(0,light(p.color,.1,.75)); gr.addColorStop(.3,light(p.color,.75)); gr.addColorStop(.55,p.color); gr.addColorStop(1,dark(p.color,.16,.8)); g.fillStyle=gr; g.beginPath(); g.moveTo(x-w*.86,y); g.bezierCurveTo(x-w*.3+wv,y-h*.4,x-w*.5-wv,y-h*.7,x-w*.95,y-h); g.quadraticCurveTo(x,y-h*1.16,x+w*.95,y-h); g.bezierCurveTo(x+w*.5+wv,y-h*.7,x+w*.3-wv,y-h*.4,x+w*.86,y); g.closePath(); g.fill();
      g.strokeStyle="#ffffffb0"; g.lineWidth=2; [-.25,.2].forEach(q=>{ g.beginPath(); g.moveTo(x+q*w,y-3); g.quadraticCurveTo(x+q*w*.5+wv,y-h*.5,x+q*w*2,y-h*.94); g.stroke(); }); g.fillStyle="#ffffffe8"; for(let i=0;i<6;i++){ circ(g,x+Math.sin(i*2.1+p.age*17)*w*.95,y-h+Math.cos(i*1.7+p.age*21)*6,w*(.24+.08*(i%3))); g.fill(); } for(let i=0;i<4;i++){ circ(g,x+(i-1.5)*w*.6,y-2,w*.24); g.fill(); } } break;
  case "twister": { const H=p.size, e=ou(Math.min(1,k*4)); g.lineCap="round"; for(let i=0;i<11;i++){ const u=i/10, r=p.w*(.24+.76*u)*(.86+.14*Math.sin(p.age*9+i)), a=p.age*17+i*1.15; g.globalAlpha=Math.min(1,f*2.2)*(i%2?.8:.62); g.strokeStyle=i%2?"#ffffff":p.color; g.lineWidth=(7-3*u)*Math.min(1,f*2); g.beginPath(); g.ellipse(x+Math.sin(p.age*12+i*.7)*6,y-u*H*e,r,r*.26,0,a,a+4.1); g.stroke(); } } break;
  case "arch": { const cx=(x+p.x1)/2, r0=Math.max(46,Math.abs(p.x1-x)/2+22), q=ou(Math.min(1,k*2.8)), fw=p.x1>=x; g.lineCap="butt"; RAINBOW.forEach((c,i)=>{ const r=r0-i*4.4; g.globalAlpha=Math.min(1,f*1.9)*.85; g.strokeStyle=c; g.lineWidth=4.8; g.beginPath(); if(fw) g.ellipse(cx,y,r,r,0,Math.PI,Math.PI*(1+q)); else g.ellipse(cx,y,r,r,0,0,-Math.PI*q,true); g.stroke(); }); } break;
  case "bloom": lit(); { const q=1-f*f*f, r=p.size*q; for(let n=0;n<2;n++) for(let i=0;i<16;i++){ const a=i/16*6.283+n*.2, m=r*(n?.56:1), X=x+Math.cos(a)*m, Y=y+Math.sin(a)*m+34*k*k; g.globalAlpha=Math.min(1,f*1.5); g.strokeStyle=n?"#fff8d0":p.color; g.lineWidth=2.8*f+.4; g.beginPath(); g.moveTo(x+Math.cos(a)*m*.7,y+Math.sin(a)*m*.7+24*k*k); g.lineTo(X,Y); g.stroke(); add(g,glowTex(n?"#ffe9a0":p.color),X,Y,10*f+3); } if(k<.35){ g.globalAlpha=(1-k/.35)*.8; add(g,glowTex(p.color),x,y,p.size*1.1); } } break;
  case "scissor": { const c=Math.min(1,k*2.6), a=(1-c)*.85, S=p.size; g.translate(x+p.dir*S*.35,y); g.scale(p.dir,1); g.globalAlpha=Math.min(1,f*3); [-1,1].forEach(s=>{ g.save(); g.translate(-S*1.1,0); g.rotate(s*a); g.beginPath(); g.moveTo(0,0); g.bezierCurveTo(S*.4,s*S*.78,S*1.3,s*S*.62,S*1.7,s*S*.04); g.quadraticCurveTo(S*.9,s*S*.12,0,0); g.closePath(); const gr=g.createLinearGradient(0,0,0,s*S*.7); gr.addColorStop(0,"#fff0d8"); gr.addColorStop(.35,p.color); gr.addColorStop(1,dark(p.color,.3)); g.fillStyle=gr; g.fill(); g.strokeStyle=dark(p.color,.6); g.lineWidth=1.6; g.stroke(); g.restore(); }); } break;
  case "hole": { const q=k<.2?ou(k/.2):k>.62?Math.max(0,1-io((k-.62)/.3)):1, r=p.size*q; if(r<1) break; g.translate(x,y); g.scale(1,.72); const gr=g.createRadialGradient(0,0,0,0,0,r); gr.addColorStop(0,"#04010c"); gr.addColorStop(.38,"#12062c"); gr.addColorStop(.62,mix(p.color,p.color,0,.75)); gr.addColorStop(1,mix(p.color,p.color,0,0)); g.globalAlpha=1; g.fillStyle=gr; circ(g,0,0,r); g.fill(); lit(); g.lineCap="round"; for(let i=0;i<7;i++){ const a=p.age*(9-i*.6)+i*.9, m=r*(.42+i*.085); g.globalAlpha=.85-i*.08; g.strokeStyle=i%3===0?"#ffffff":i%3===1?p.color:"#ff9af0"; g.lineWidth=3.4-i*.3; g.beginPath(); g.arc(0,0,m,a,a+1.7); g.stroke(); } } break;
  case "clockface": { const q=ou(Math.min(1,k*4)), r=p.size*q; g.translate(x,y); g.globalAlpha=Math.min(1,f*2)*.95; g.fillStyle="rgba(255,250,225,.34)"; circ(g,0,0,r); g.fill(); g.strokeStyle=p.color; g.lineWidth=5; circ(g,0,0,r); g.stroke(); g.strokeStyle="#ffffff"; g.lineWidth=1.8; circ(g,0,0,r*.9); g.stroke(); g.lineCap="round"; for(let i=0;i<12;i++){ const a=i*Math.PI/6; g.lineWidth=i%3?2:4; g.beginPath(); g.moveTo(Math.cos(a)*r*.76,Math.sin(a)*r*.76); g.lineTo(Math.cos(a)*r*.86,Math.sin(a)*r*.86); g.stroke(); } const s=1-Math.pow(1-Math.min(1,k*1.8),3); [[s*19,.66,3.4],[s*3.1+.8,.44,5]].forEach(([a,l,w])=>{ g.strokeStyle="#ff5a8a"; g.lineWidth=w; g.beginPath(); g.moveTo(0,0); g.lineTo(Math.cos(a-1.57)*r*l,Math.sin(a-1.57)*r*l); g.stroke(); }); g.fillStyle="#ffffff"; circ(g,0,0,4); g.fill(); } break;
  case "spike2": { const e=ou(Math.min(1,k*5)), h=p.size*e*(k>.7?1-(k-.7)*2:1), w=p.size*.28; g.globalAlpha=Math.min(1,f*3); g.translate(x,y); g.rotate(p.rot); const gr=g.createLinearGradient(-w,0,w,0); gr.addColorStop(0,light(p.color,.35)); gr.addColorStop(.5,p.color); gr.addColorStop(1,dark(p.color,.45)); g.fillStyle=gr; path(g,[[-w,0],[-w*.62,-h*.6],[-w*.1,-h],[w*.34,-h*.72],[w,0]]); g.fill(); g.fillStyle="#6cc850"; path(g,[[-w*.42,-h*.78],[-w*.1,-h*1.04],[w*.3,-h*.76],[0,-h*.84]]); g.fill(); } break;
  case "text": { const pop=p.age<.13?1.65-p.age*5:1; g.translate(x,y); g.scale(pop,pop); g.font="italic 900 "+Math.round(p.size)+"px 'Arial Black',system-ui,sans-serif"; g.textAlign="center"; g.lineJoin="round"; g.lineWidth=p.size*.26; g.strokeStyle="#1a0a28"; g.strokeText(p.text,0,0); const gr=g.createLinearGradient(0,-p.size*.8,0,p.size*.1); gr.addColorStop(0,"#ffffff"); gr.addColorStop(.55,p.color); gr.addColorStop(1,dark(p.color,.15)); g.fillStyle=gr; g.fillText(p.text,0,0); } break;
  default: if(GAG_PART[p.t]) GAG_PART[p.t](g,p,ground,k,f,x,y);
  }
}
/* decals lie under the fighters, everything else is drawn over them */
/* many flashes at once share the light, so that a big fight never turns into a white blot */
let glare=1;
function drawFx(g,ground,under){ if(!under){ let sum=0; for(const p of parts) if(p.age>=0&&(p.t==="glow"||p.t==="flare")) sum+=p.size*p.size*(1-Math.min(1,p.age/p.life)); glare=Math.min(1,Math.pow(30000/Math.max(1,sum),.8)); } for(const p of parts){ if(p.age<0||(p.t==="crack"||p.t==="pit")!==!!under) continue; g.save(); drawPart(g,p,ground); g.restore(); } }
