"use strict";
/* ---------- drawing helpers, picture loading, the slime heroes with their faces and weapons, and the enemies ----------
   Characters are 3D renders. Feet at (0,0), facing left; a sprite covers x -90..90 and y -140..18. */
const INK="#1d1230";
/* colour helpers ("#rrggbb" with optional alpha) */
function rgbOf(c){ if(c[0]==="r"){ const n=c.match(/[\d.]+/g).map(Number); return [n[0],n[1],n[2],n.length>3?n[3]:1]; } let h=c.slice(1); if(h.length<6) h=[...h].map(x=>x+x).join(""); return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)).concat(h.length>6?parseInt(h.slice(6,8),16)/255:1); }
function mix(c,to,t,alpha){ const a=rgbOf(c), b=rgbOf(to); return "rgba("+[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*t)).join(",")+","+(alpha===undefined?a[3]:alpha)+")"; }
const light=(c,t,a)=>mix(c,"#ffffff",t,a), dark=(c,t,a)=>mix(c,"#160a30",t,a);
function path(g,pts){ g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); }
function circ(g,x,y,r){ g.beginPath(); g.arc(x,y,Math.max(0,r),0,7); }
function oval(g,x,y,rx,ry,a=0){ g.beginPath(); g.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),a,0,7); }
function starPath(g,x,y,r,n=5,inner=.45,rot=-1.5708){ path(g,Array.from({length:n*2},(_,i)=>{ const q=i%2?r*inner:r, a=rot+i*Math.PI/n; return [x+Math.cos(a)*q,y+Math.sin(a)*q]; })); }
function star(g,x,y,r,c){ starPath(g,x,y,r); g.fillStyle=c; g.fill(); }

/* ---------- pictures: loaded when first needed ---------- */
const VER="?v=b1", pics={};
/* a loaded picture, or null while it is still on its way */
function pic(name){
  let p=pics[name];
  if(!p){ p=pics[name]={im:new Image(),ok:false,lv:[]}; p.done=new Promise(res=>{ p.im.onload=()=>{ p.ok=true; res(true); }; p.im.onerror=()=>res(false); }); p.im.decoding="async"; p.im.src="img/"+name+".webp"+VER; }
  return p.ok?p.im:null;
}
const loadPics=names=>Promise.all(names.map(n=>{ pic(n); return pics[n].done; }));
/* a smaller copy for small sizes: it looks smoother and draws faster than shrinking the big one each time */
function sized(name,px){
  const im=pic(name); if(!im) return null;
  let lv=0, w=im.naturalWidth; while(w/2>=px&&lv<3){ w/=2; lv++; }
  if(!lv) return im;
  const p=pics[name];
  if(!p.lv[lv]){ let src=im, cw=im.naturalWidth, ch=im.naturalHeight; for(let i=0;i<lv;i++){ cw=Math.max(1,Math.round(cw/2)); ch=Math.max(1,Math.round(ch/2)); const cv=document.createElement("canvas"); cv.width=cw; cv.height=ch; const c=cv.getContext("2d"); c.imageSmoothingQuality="high"; c.drawImage(src,0,0,cw,ch); src=cv; p.lv[i+1]=p.lv[i+1]||cv; } }
  return p.lv[lv];
}
const SPR={x:90,y:140,w:180,h:158};
/* how many real pixels one unit takes on this canvas now */
function scaleOf(g){ const m=g.getTransform(); return Math.hypot(m.a,m.b)||1; }
function blit(g,name,k=1){ const im=sized(name,SPR.w*k*scaleOf(g)*.8); if(!im) return false; g.drawImage(im,-SPR.x*k,-SPR.y*k,SPR.w*k,SPR.h*k); return true; }

/* ---------- faces: drawn by hand so that they can blink, shout and flinch ----------
   per character: [x, y (between the eyes), size, eyes, iris, mouth, spacing]
   eyes: cute, cool, fierce, gentle, happy, gem (glowing slits), skull. mouth: w, smile, grin, fang, flat, none */
const FACE=[
 [-7,-30,1.05,"cute","#1fae6a","smile"],[-7,-26,1,"fierce","#c04a10","fang"],[-7,-22,.95,"cute","#3f5fd8","flat"],[-7,-40,.95,"cool","#1068d0","fang"],[-9,-34,.95,"happy","#a86a00","w"],
 [-8,-25,.95,"cool","#d0204a","grin"],[-10,-30,1,"cute","#7a4414","flat"],[-7,-32,1,"cute","#0f5fc8","grin"],[-7,-44,1.05,"fierce","#ff3b3b","fang",13,1],[-6,-23,.92,"fierce","#c02a20","smile"],
 [-7,-22,.92,"cool","#b88a00","fang"],[-12,-52,1,"skull","#b46aff","none",13],[-6,-32,1.02,"cute","#1590c8","w"],[-9,-26,.98,"gentle","#d8488a","smile"],[-8,-37,.95,"gentle","#d8407a","smile"],
 [-8,-27,.82,"cool","#8a4a10","none"],[-7,-21,.95,"cool","#3a5ad0","flat"],[-10,-34,1.05,"gem","#c8ff50","none",14],[-8,-28,.92,"gentle","#8a3af0","smile"],[-8,-24,.92,"cool","#1f8a2a","smile"],
 [-10,-21,.98,"fierce","#1f55d8","fang"],[-8,-32,.92,"cool","#e83050","none",13,1],[-6,-33,1.02,"gentle","#1fa890","smile"],[-7,-27,.95,"cool","#ffca3a","grin",13,1],[-7,-22,.95,"happy","#c83a8a","grin"],
 [-10,-34,.95,"fierce","#8a4a20","flat"],[-6,-35,.88,"cool","#9a6400","flat"],[-8,-28,.95,"fierce","#c83a10","fang"],[-10,-44,.95,"gem","#58e8ff","none",14],[-7,-32,.95,"gem","#e8fcff","none",12],
 [-6,-29,1,"fierce","#d83a10","grin"],[-7,-35,.86,"fierce","#7a4a20","flat"],[-7,-52,.78,"cute","#c05a00","grin"],[-7,-34,1,"fierce","#b05a00","fang"],[-7,-26,.98,"fierce","#a87800","fang"],
 [-10,-32,.92,"patch","#0f48b8","grin"],[-6,-26,.95,"gentle","#2a78d8","smile"],[-7,-26,.98,"happy","#c01a78","grin"],[-7,-34,.6,"trio","#c04060","w"],[-8,-38,1,"gentle","#b88a30","smile"],
 [-7,-34,1,"cool","#9a6a00","grin"],[-7,-30,1,"cool","#d83a18","smile"],[-9,-40,1.1,"gem","#ffe060","jag",15],[-7,-25,1,"cool","#d01a3a","smile"],[-10,-38,1.15,"gem","#7dffa8","none",16],
 [-8,-33,.98,"gentle","#d84a98","smile"],[-6,-30,1,"cool","#7a3af0","smile",13,1],[-7,-33,1,"cool","#d88a10","smile"],[-7,-33,.95,"fierce","#ffd040","flat",13,1],[-7,-36,1.08,"cool","#0a5ac0","fang"]];
const faceCache={};
function faceSprite(i,mood){
  const key=i+mood; if(faceCache[key]) return faceCache[key];
  const cv=document.createElement("canvas"), q=5; cv.width=80*q; cv.height=70*q; const g=cv.getContext("2d"); g.scale(q,q); g.translate(40,32); paintFace(g,FACE[i],mood); return faceCache[key]=cv;
}
function paintFace(g,F,mood){
  const [,,,kind,iris,mouth,gap=13,onDark]=F, angry=mood==="wind"||mood==="hit", hurt=mood==="hurt", blink=mood==="blink";
  g.lineCap="round"; g.lineJoin="round";
  const glowEye=(x,w,h,slant)=>{ g.save(); g.translate(x,0); g.shadowColor=iris; g.shadowBlur=22; g.fillStyle=iris; for(let k=0;k<2;k++){ if(blink) { g.beginPath(); g.roundRect(-w,-.8,w*2,1.6,.8); } else path(g,[[-w,slant*w-h*.5],[w,-slant*w-h*.5],[w*.8,h],[-w*.8,h]]); g.fill(); } g.shadowBlur=0; g.fillStyle="#ffffffd8"; if(!blink) oval(g,0,h*.18,w*.5,h*.42); g.fill(); g.restore(); };
  if(kind==="gem"){ const w=hurt?5:7, h=hurt?1.6:angry?5.4:4.2; glowEye(-gap,w*.92,h,angry||!hurt?-.32:.2); glowEye(gap,w,h,angry||!hurt?.32:-.2); if(mouth==="jag"){ g.shadowColor=iris; g.shadowBlur=14; g.fillStyle=iris; const o=angry?7:3; path(g,[[-13,13],[-7,16],[-3,13],[2,16],[7,13],[13,15],[7,15+o],[2,17+o*.7],[-3,15+o],[-8,16+o*.7]]); g.fill(); g.shadowBlur=0; } return; }
  if(kind==="skull"){ [-1,1].forEach(s=>{ const x=s*gap, r=blink?1.2:angry?5.4:4; g.shadowColor=iris; g.shadowBlur=26; g.fillStyle=iris; circ(g,x,s*1.1-1,r); g.fill(); g.fill(); g.shadowBlur=0; g.fillStyle="#fff"; circ(g,x,s*1.1-1,r*.45); g.fill(); }); return; }
  if(kind==="trio"){ [[0,-27,.92],[-1,-1,1],[-2,26,1.08]].forEach(([x,y,s],k)=>{ g.save(); g.translate(x,y+(hurt?1:0)); g.scale(s,s); eyes(g,"cute",["#1a8ad8","#c88a00","#d82a50"][k],8.6,mood,.78,0); mouthOf(g,"w",mood,.7); g.restore(); }); return; }
  eyes(g,kind,iris,gap,mood,1,onDark); mouthOf(g,mouth,mood,1,onDark);
}
function eyes(g,kind,iris,gap,mood,k,onDark){
  const angry=mood==="wind"||mood==="hit", ink=onDark?"#120818":INK;
  [-1,1].forEach(s=>{
    const x=s*gap, near=s>0?1:.9; g.save(); g.translate(x,0); g.scale(near*k,k);
    if(kind==="patch"&&s<0){ g.restore(); return; }
    const line=onDark?"#ffffff":ink;
    if(mood==="hurt"){ g.strokeStyle=line; g.lineWidth=3.6; g.beginPath(); g.moveTo(-s*-5,-6); g.lineTo(-s*4.5,0); g.lineTo(-s*-5,6); g.stroke(); g.restore(); return; }
    if(mood==="blink"||(kind==="happy"&&!angry)){ g.strokeStyle=line; g.lineWidth=3.6; g.beginPath(); if(kind==="happy") g.arc(0,3,6.4,3.5,5.93); else { g.moveTo(-6.4,1); g.quadraticCurveTo(0,5,6.4,1); } g.stroke(); g.restore(); return; }
    const sharp=kind==="cool"||kind==="fierce"||angry||kind==="patch", h=sharp?8.6:9.6, w=sharp?7:6.9, tilt=angry||kind==="fierce"?.42:kind==="cool"||kind==="patch"?.24:0;
    g.save();
    /* the upper lid cuts sharp eyes on a slant, lower toward the nose */
    if(tilt){ g.beginPath(); g.moveTo(-14,-h*.62+s*tilt*14); g.lineTo(-14,20); g.lineTo(14,20); g.lineTo(14,-h*.62-s*tilt*14); g.closePath(); g.clip(); }
    oval(g,0,0,w+1.5,h+1.3); g.fillStyle="#ffffff"; g.fill();
    oval(g,0,.3,w,h); g.fillStyle=ink; g.fill(); g.clip();
    const gr=g.createRadialGradient(0,h*.75,.5,0,h*.4,h*1.15); gr.addColorStop(0,light(iris,.62)); gr.addColorStop(.42,iris); gr.addColorStop(1,dark(iris,.94,0)); g.fillStyle=gr; g.fillRect(-12,-h*.45,24,h*1.7);
    oval(g,0,.6,w*.42,h*.46); g.fillStyle=ink; g.fill();
    g.restore();
    g.fillStyle="#fff"; oval(g,-2.3,sharp?-1.9:-3.8,2.7,sharp?2.5:3.3,.3); g.fill(); g.fillStyle="#ffffffd0"; circ(g,2.6,h*.42,1.5); g.fill();
    g.strokeStyle=ink; g.lineWidth=3;
    if(tilt){ g.beginPath(); g.moveTo(-w-2.4,-h*.62-s*tilt*(-w-2.4)); g.lineTo(w+2.4,-h*.62-s*tilt*(w+2.4)); g.stroke(); }
    else { g.beginPath(); g.arc(0,1.2,h+.4,3.7,5.72); g.stroke(); }
    if(kind==="gentle"){ g.lineWidth=2; [0,1].forEach(n=>{ g.beginPath(); g.moveTo(s*(5.4+n*1.4),-6.2+n*2.8); g.lineTo(s*(9+n*1.4),-8.8+n*3); g.stroke(); }); }
    if(angry||kind==="fierce"){ g.strokeStyle=onDark?"#ffffff":ink; g.lineWidth=angry?4:3.4; g.beginPath(); g.moveTo(-7.5,-h-2.6+s*3.4); g.lineTo(7.5,-h-2.6-s*3.4); g.stroke(); }
    g.restore();
  });
}
function mouthOf(g,mouth,mood,k,onDark){
  const ink=onDark?"#ffffff":INK; if(mouth==="none") return;
  g.save(); g.translate(0,11.5*k); g.scale(k,k); g.strokeStyle=ink; g.lineWidth=2.9;
  const open=(w,h)=>{ g.beginPath(); g.moveTo(-w,-1); g.quadraticCurveTo(0,-3.4,w,-1); g.quadraticCurveTo(w*.75,h,0,h); g.quadraticCurveTo(-w*.75,h,-w,-1); g.closePath(); g.fillStyle="#7a0c2c"; g.fill(); g.save(); g.clip(); g.fillStyle="#ff6d8a"; oval(g,0,h,w*.62,h*.45); g.fill(); g.fillStyle="#fff"; path(g,[[-w*.72,-3],[-w*.3,-3],[-w*.5,3.4]]); g.fill(); path(g,[[w*.3,-3],[w*.72,-3],[w*.5,3.4]]); g.fill(); g.restore(); g.stroke(); };
  if(mood==="hit") open(8.5,11);
  else if(mood==="wind"){ g.beginPath(); g.moveTo(-6,2.6); g.quadraticCurveTo(0,-1,6,2.6); g.stroke(); }
  else if(mood==="hurt"){ g.beginPath(); g.moveTo(-7,2); g.quadraticCurveTo(-3.5,-2.4,0,2); g.quadraticCurveTo(3.5,6,7,2); g.stroke(); }
  else if(mouth==="grin") open(7.4,7.6);
  else if(mouth==="w"){ g.beginPath(); g.moveTo(-7,-.5); g.quadraticCurveTo(-3.6,5,0,.4); g.quadraticCurveTo(3.6,5,7,-.5); g.stroke(); }
  else if(mouth==="flat"){ g.beginPath(); g.moveTo(-5,1.4); g.lineTo(5,1.2); g.stroke(); }
  else { g.beginPath(); g.moveTo(-6.6,-.4); g.quadraticCurveTo(0,5.4,6.6,-.6); g.stroke(); if(mouth==="fang"){ g.fillStyle="#fff"; g.lineWidth=1.4; path(g,[[1.6,2],[5.2,.8],[4,5.6]]); g.fill(); g.stroke(); } }
  g.restore();
}

/* ---------- things held in the hand: grip on the body, resting angle, way of moving, glowing point ---------- */
const HOLD={
 sword:{at:[-37,-17],rest:-.42,move:"swing",k:1},katana:{at:[-37,-17],rest:-.62,move:"swing",k:1.02},cutlass:{at:[-37,-17],rest:-.4,move:"swing",k:1.1},
 holysword:{at:[-37,-17],rest:-.42,move:"swing",k:1.12,glow:"#fff0a0"},flamesword:{at:[-37,-17],rest:-.45,move:"swing",k:1.12,glow:"#ff9030"},
 spear:{at:[-30,-20],rest:0,move:"thrust",k:1.05},lance:{at:[-30,-20],rest:0,move:"thrust",k:1.15},hammer:{at:[-37,-15],rest:-.3,move:"smash",k:1},thunderhammer:{at:[-37,-15],rest:-.32,move:"smash",k:1.08,glow:"#8ff0ff"},
 staff:{at:[-39,-19],rest:-.1,move:"cast",k:1,glow:"#c08aff",tip:-62},icestaff:{at:[-39,-19],rest:-.1,move:"cast",k:1,glow:"#9fe8ff",tip:-62},sunstaff:{at:[-39,-19],rest:-.1,move:"cast",k:1,glow:"#ffd060",tip:-62},
 bow:{at:[-37,-24],rest:0,move:"shoot",k:1.05},woodshield:{at:[-35,-23],rest:0,move:"bash",k:.95},goldshield:{at:[-36,-23],rest:0,move:"bash",k:1.1},greatshield:{at:[-36,-24],rest:0,move:"bash",k:1.05},
 drum:{at:[-40,-12],rest:0,move:"beat",k:1.05},shuriken:{at:[-42,-26],rest:0,move:"throw",k:1.05}
};
function jellyHand(g,x,y,r,color){ const gr=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r); gr.addColorStop(0,light(color,.75)); gr.addColorStop(.45,color); gr.addColorStop(1,dark(color,.38)); circ(g,x,y,r); g.fillStyle=gr; g.fill(); g.lineWidth=1.5; g.strokeStyle=dark(color,.62,.75); g.stroke(); }
/* swing: null at rest, else {wind:0..1, hit:1..0 (just after the strike)} */
function drawWeapon(g,name,color,swing,t){
  const W=HOLD[name], wind=swing?swing.wind:0, hit=swing?swing.hit:0, s=hit>0?Math.sin(Math.min(1,(1-hit)*1.9)*1.5708):0;
  let [x,y]=W.at, a=W.rest, sc=W.k;
  if(W.move==="swing"){ a+=wind*1.9; x+=wind*8; y-=wind*6; if(hit>0){ a=1.35-s*3.5; x-=s*15; } }
  else if(W.move==="smash"){ a+=wind*2.1; y-=wind*13; x+=wind*6; if(hit>0){ a=1.7-s*3.35; x-=s*12; y+=s*7; sc*=1+.35*hit; } }
  else if(W.move==="thrust"){ x+=wind*22; if(hit>0) x-=Math.sin(Math.min(1,hit*1.15)*3.14)*40; }
  else if(W.move==="cast"){ a+=wind*.8; y-=wind*18; if(hit>0){ a=-1; x-=7*hit; y-=8*hit; sc*=1+.2*hit; } }
  else if(W.move==="shoot"){ x+=wind*8; if(hit>0){ x-=6*hit; a=-.14*hit; } }
  else if(W.move==="bash"){ x+=wind*14; if(hit>0){ x-=s*28*hit+4; a=-.25*hit; sc*=1+.3*hit; } }
  else if(W.move==="beat"){ if(wind>0||hit>0) sc*=1+Math.sin((wind+hit)*9)*.12+hit*.2; }
  else if(W.move==="throw"){ a=t/260+wind*9; if(hit>0){ x-=20*hit; a+=hit*12; } }
  if(!swing&&W.move!=="throw") y+=Math.sin(t/300)*1.6;
  g.save(); g.translate(x,y); g.rotate(a);
  if(W.glow){ const ty=W.tip||-38, r=(W.tip?15:30)+wind*16+hit*22+Math.sin(t/160)*2, gr=g.createRadialGradient(0,ty*sc,0,0,ty*sc,r); gr.addColorStop(0,light(W.glow,.4,.75)); gr.addColorStop(.35,mix(W.glow,W.glow,0,.38)); gr.addColorStop(1,mix(W.glow,W.glow,0,0)); g.save(); g.globalCompositeOperation="lighter"; g.fillStyle=gr; g.fillRect(-r,ty*sc-r,r*2,r*2); g.restore(); }
  if(W.move==="shoot"&&hit>0) g.scale(1-.15*hit,1+.1*hit);
  blit(g,"w/"+name,sc);
  g.restore();
  if(W.move!=="bash"&&W.move!=="throw"&&W.move!=="beat") jellyHand(g,x+1,y+1,6.4,color);
}
/* a jelly body for the moment before the picture has arrived */
function plainSlime(g,color){ const gr=g.createLinearGradient(0,-66,0,4); gr.addColorStop(0,light(color,.4)); gr.addColorStop(.5,color); gr.addColorStop(1,dark(color,.25)); g.beginPath(); g.moveTo(-38,-7); g.bezierCurveTo(-44,-50,-22,-67,0,-67); g.bezierCurveTo(22,-67,44,-50,38,-7); g.bezierCurveTo(32,3,-32,3,-38,-7); g.closePath(); g.fillStyle=gr; g.fill(); g.fillStyle="#ffffffcc"; oval(g,-19,-50,4.6,10,.75); g.fill(); }
/* opt: swing, t (ms), hurt */
function drawSlime(g,i,opt={}){
  const c=CHARS[i], color=c[3], F=FACE[i], t=opt.t||0, sw=opt.swing;
  g.imageSmoothingQuality="high";
  if(!blit(g,"c/"+i)) plainSlime(g,color);
  const mood=opt.hurt?"hurt":sw&&sw.hit>.25?"hit":sw&&sw.wind>.3?"wind":(t+i*977)%4300<130?"blink":"idle";
  const s=F[2]*(1+(mood==="hit"?.06:0)); g.drawImage(faceSprite(i,mood),F[0]-40*s,F[1]-32*s,80*s,70*s);
  if(HOLD[c[4]]) drawWeapon(g,c[4],color,sw,t);
  /* without a weapon the slime stretches out a jelly fist */
  else if(sw&&sw.hit>0&&c[5]!=="support"&&c[5]!=="ranged"&&c[5]!=="sniper"){
    const h=sw.hit, reach=Math.sin(Math.min(1,(1-h)*2.4)*1.5708)*(h>.3?1:h/.3)*54, fx=-30-reach;
    const gr=g.createLinearGradient(0,-34,0,-8); gr.addColorStop(0,light(color,.5)); gr.addColorStop(.5,color); gr.addColorStop(1,dark(color,.35));
    g.beginPath(); g.moveTo(-22,-32); g.quadraticCurveTo(-30-reach*.5,-21,fx,-31); g.lineTo(fx,-11); g.quadraticCurveTo(-30-reach*.5,-19,-22,-9); g.closePath(); g.fillStyle=gr; g.fill();
    jellyHand(g,fx,-21,14,color); g.fillStyle="#fffc"; oval(g,fx-5,-27,3.6,2.4,-.5); g.fill();
  }
}
/* ---------- the enemies: 3 walking pictures, one drawing back, one striking ---------- */
const FLYERS={bat:1,crow:1}, HUGE={boar:1,nutcracker:1,wolf:1,polar:1,puppeteer:1};
const FOE_FRAMES=["w0","w1","w2","a0","a1"];
/* opt: t, moving, wind, hit */
function drawFoe(g,kind,color,opt={}){
  const t=opt.t||0, walk=["w0","w1","w2","w1"][Math.floor(t/(FLYERS[kind]?75:HUGE[kind]?190:125))%4];
  let f=opt.hit>.12?"a1":opt.wind>.22?"a0":opt.moving||FLYERS[kind]||kind==="puppeteer"?walk:"w1";
  g.imageSmoothingQuality="high"; const k=HUGE[kind]?1.2:1;
  if(!blit(g,"f/"+kind+"_"+f,k)&&!blit(g,"f/"+kind+"_w1",k)&&!blit(g,"f/"+kind+"_w0",k)){ g.fillStyle=dark(color,.35); oval(g,0,-30,34,30); g.fill(); g.fillStyle="#ff3040"; oval(g,-16,-36,5,3,.3); g.fill(); oval(g,2,-36,5,3,-.3); g.fill(); }
}
/* a picture of one character for cards; redrawn when the render has arrived */
function charIcon(i,size){
  const d=Math.max(2,Math.ceil(window.devicePixelRatio||1)), out=document.createElement("canvas"); out.width=out.height=size*d; out.style.width=out.style.height=size+"px";
  const paint=()=>{ const g=out.getContext("2d"); g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,out.width,out.height); const k=size*d/134; g.scale(k,k); g.translate(70,112); g.fillStyle="#1a103026"; oval(g,0,3,42,8); g.fill(); drawSlime(g,i,{t:1000}); };
  paint(); if(!pic("c/"+i)||(HOLD[CHARS[i][4]]&&!pic("w/"+CHARS[i][4]))) loadPics(["c/"+i].concat(HOLD[CHARS[i][4]]?["w/"+CHARS[i][4]]:[])).then(paint);
  return out;
}
