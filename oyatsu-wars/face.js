"use strict";
/* ---------- the faces of the slimes: drawn by hand on top of the 3D pictures so that they blink, shout and flinch ----------
   One row for each slime: x, y, size, eyes, eye colour, mouth, extras.
   eyes: big, star, heart, lash, dot, happy, sleepy, doze, cool, wink, glow, led, skull, patch.  mouth: w, smile, open, o, cat, fang, tongue, flat, pout, grin, none.
   extras: g half the distance of the eyes, d dark body, m mask drawn below or above, c colour of the cheeks (0: none) */
const FACE=[
 [-7,-29,1.02,"big","#19a868","smile"],[-7,-26,1,"big","#e0661a","fang"],[-7,-25,.96,"cool","#3f6fe8","smile"],[-7,-30,.98,"cool","#1278d8","open"],[-9,-25,1,"happy","#a86a00","w"],
 [-8,-25,.96,"star","#e8305a","open"],[-10,-28,1,"dot","#7a4414","smile"],[-7,-31,.96,"big","#0f6fd8","open"],[-7,-36,1.02,"big","#ff5a5a","grin",{d:1}],[-6,-26,.92,"dot","#a03a20","smile"],
 [-7,-24,.96,"star","#d89000","fang"],[-12,-51,1,"skull","#b46aff","none"],[-6,-30,1.02,"happy","#1590c8","open"],[-9,-26,1,"lash","#d8488a","smile"],[-8,-31,.96,"lash","#e0407a","smile"],
 [-8,-30,.86,"cool","#8a4a10","flat"],[-7,-28,.94,"cool","#3a5ad0","smile"],[-10,-30,1,"glow","#a8e83a","flat"],[-8,-29,.94,"lash","#8a3af0","cat"],[-8,-27,.94,"cool","#1f9a2a","smile"],
 [-10,-28,.92,"cool","#1f55d8","fang"],[-8,-30,.92,"cool","#e83050","none",{d:1}],[-6,-30,1.02,"big","#1fa8a0","smile"],[-7,-27,.96,"wink","#ff9a2a","fang",{d:1}],[-7,-27,.92,"lash","#c83a8a","open"],
 [-10,-27,.94,"dot","#8a4a20","flat"],[-6,-36,.88,"cool","#9a6400","smile"],[-8,-25,.94,"cool","#d0480a","fang"],[-9,-33,1.02,"led","#5af0ff","smile"],[-7,-27,.94,"cool","#1a90e0","smile"],
 [-6,-29,1,"cool","#e0480a","open"],[-7,-34,.88,"dot","#7a4a20","grin"],[-7,-52,.76,"star","#d06a00","open"],[-7,-31,1,"cool","#b05a00","fang",{m:"muzzle"}],[-7,-29,.96,"cool","#b88000","fang",{m:"muzzle"}],
 [-10,-32,.92,"patch","#0f48b8","grin"],[-6,-29,.96,"lash","#2a88e8","smile"],[-7,-28,.98,"star","#d01a78","open"],[-7,-34,.6,"trio","#c04060","w"],[-8,-34,.98,"lash","#c8902a","smile"],
 [-7,-31,1,"star","#a86a00","grin"],[-7,-29,1,"big","#e8481a","open"],[-9,-36,1.06,"glow","#ffd040","grin",{d:1}],[-7,-29,.98,"cool","#e02a4a","smile"],[-10,-34,1.1,"glow","#7dffa8","smile"],
 [-8,-29,1,"lash","#d84a98","w"],[-6,-29,1,"star","#7a3af0","cat",{d:1}],[-7,-32,1,"happy","#d88a10","smile"],[-7,-35,.94,"cool","#ff6a30","flat",{d:1}],[-7,-32,1.06,"big","#0a6ae0","fang"],
 /* 50 */
 [-12,-25,1,"big","#1a78e0","smile"],[-7,-26,.98,"dot","#8a1a20","pout"],[-8,-41,.94,"lash","#7a4af0","w"],[-9,-31,.92,"dot","#22365a","none"],[-10,-27,.94,"sleepy","#1a8a4a","smile"],
 [-7,-22,.98,"dot","#8a2010","open"],[-8,-24,1,"happy","#d84a80","w"],[-13,-50,.82,"big","#c86a00","none"],[-7,-28,.90,"big","#189a80","open"],[-9,-32,.96,"dot","#8a5a10","pout"],
 [-8,-33,.94,"lash","#e0509a","smile"],[-7,-27,.90,"big","#2a7ad8","fang"],[-8,-32,.96,"lash","#d84a1a","w",{m:"kitsune"}],[-8,-32,.98,"happy","#c07a00","cat"],[-8,-31,.94,"big","#e8406a","w"],
 [-8,-31,.96,"dot","#2a2438","w",{m:"panda"}],[-8,-28,.94,"dot","#5a2c10","smile",{m:"muzzle"}],[-9,-28,.92,"doze","#8a5ad0","w"],[-8,-26,.90,"dot","#5a2c14","smile",{m:"nose"}],[-9,-33,.94,"big","#c86a10","none",{m:"owl"}],
 [-9,-30,.92,"dot","#5a3010","none"],[-8,-31,.92,"big","#a84a10","w",{m:"nose"}],[-7,-32,1,"star","#b04af0","smile"],[-7,-27,.90,"big","#d8781a","open"],[-8,-28,.96,"big","#d88000","smile"],
 [-8,-33,.94,"lash","#8a4af0","smile"],[-9,-27,.96,"dot","#8a4a10","w"],[-9,-32,.92,"lash","#e83a6a","smile"],[-13,-26,1.02,"star","#1a4ae0","w"],[-7,-33,.92,"happy","#e0508a","open"],
 [-7,-60,.62,"trio","#c04060","w",{tri:[[1,-31,1],[0,1,1.1],[-1,37,1.2]]}],[-20,-32,.88,"dot","#5a2c10","o"],[-7,-36,.96,"star","#e0408a","open"],[-9,-31,.94,"big","#109a50","open"],[-7,-30,.92,"dot","#3a2a20","smile"],
 [-7,-40,.88,"dot","#1a5a30","o"],[-8,-28,.96,"happy","#c07a10","open"],[-8,-33,.94,"lash","#e0407a","smile"],[-8,-32,.98,"big","#5a5af0","w"],[-9,-47,.96,"dot","#4a3a60","smile"],
 [-9,-65,.80,"dot","#2a2a50","open"],[-7,-37,.88,"star","#e08a00","open"],[-8,-41,1,"star","#ff6ad0","smile",{d:1}],[-7,-43,.82,"cool","#1a80e0","open"],[-8,-35,.96,"big","#8a5af0","tongue"],
 [-8,-26,.96,"wink","#c0480a","fang"],[-8,-46,.80,"big","#109a68","tongue"],[-7,-49,.94,"lash","#2a88e0","smile"],[-9,-38,.90,"dot","#2a7a80","smile",{m:"stache"}],[-9,-35,.88,"big","#c02a10","flat",{m:"daruma"}]];
/* the room each slime takes in its picture: left, right, top, bottom */
const BOX=[[-42,41,-83,7],[-45,59,-68,6],[-47,78,-90,6],[-47,78,-88,6],[-62,62,-72,10],[-49,48,-97,6],[-42,42,-91,6],[-56,56,-96,6],[-42,41,-107,9],[-58,56,-90,10],[-46,69,-75,9],[-52,51,-84,8],[-58,53,-108,9],[-51,51,-81,9],[-45,45,-78,7],[-63,78,-83,6],[-55,60,-91,9],[-55,52,-91,8],[-46,46,-109,8],[-51,60,-86,7],[-57,56,-71,10],[-47,78,-80,9],[-64,75,-101,14],[-42,60,-95,9],[-57,58,-98,10],[-56,57,-73,12],[-40,57,-103,6],[-47,47,-103,9],[-45,45,-101,5],[-47,52,-101,10],[-47,47,-105,11],[-42,78,-85,5],[-57,71,-105,18],[-55,60,-95,6],[-68,76,-84,8],[-52,78,-110,7],[-50,60,-98,15],[-47,59,-90,9],[-55,55,-89,7],[-46,46,-101,7],[-58,64,-91,10],[-71,81,-103,6],[-53,52,-99,9],[-47,60,-86,6],[-68,61,-115,9],[-59,71,-125,10],[-71,82,-111,9],[-62,78,-118,18],[-51,55,-109,8],[-68,81,-102,6],[-56,90,-88,11],[-64,62,-68,7],[-49,49,-83,2],[-48,46,-99,9],[-43,65,-91,10],[-79,72,-85,7],[-66,73,-69,10],[-50,61,-99,7],[-47,47,-90,10],[-53,74,-94,5],[-59,87,-96,0],[-56,90,-97,6],[-56,80,-129,12],[-46,55,-75,10],[-47,58,-97,9],[-50,43,-83,10],[-54,49,-91,10],[-52,52,-105,9],[-57,57,-101,9],[-46,49,-80,9],[-46,45,-82,6],[-47,83,-100,6],[-54,72,-115,9],[-55,77,-89,11],[-47,64,-91,10],[-68,77,-102,11],[-67,66,-102,10],[-67,67,-101,11],[-90,90,-108,15],[-43,45,-94,13],[-53,53,-120,1],[-54,70,-78,5],[-70,70,-92,7],[-50,45,-114,15],[-48,48,-98,7],[-59,59,-99,5],[-74,65,-100,11],[-47,62,-90,11],[-67,65,-72,13],[-52,51,-105,8],[-65,61,-118,6],[-62,66,-89,4],[-76,76,-101,2],[-56,51,-126,8],[-59,61,-99,1],[-45,47,-105,11],[-65,59,-90,10],[-49,49,-117,18],[-46,55,-102,17],[-47,45,-78,6]];
const faceCache={}, FACE_W=108, FACE_H=92;
function faceSprite(i,mood){
  const key=i+mood; if(faceCache[key]) return faceCache[key];
  const cv=document.createElement("canvas"), q=4.4; cv.width=Math.round(FACE_W*q); cv.height=Math.round(FACE_H*q); const g=cv.getContext("2d"); g.scale(q,q); g.translate(FACE_W/2,FACE_H/2); paintFace(g,FACE[i],mood); return faceCache[key]=cv;
}
function putFace(g,i,mood,k=1){ const F=FACE[i], s=F[2]*k, o=F[6]||{}; if(F[3]==="trio"){ (o.tri||[[0,-27,.92],[-1,-1,1],[-2,26,1.08]]).forEach(([x,y,z],n)=>{ const m=s*z; g.drawImage(triSprite(n,mood),F[0]+x-FACE_W/2*m,F[1]+y-FACE_H/2*m,FACE_W*m,FACE_H*m); }); return; } g.drawImage(faceSprite(i,mood),F[0]-FACE_W/2*s,F[1]-FACE_H/2*s,FACE_W*s,FACE_H*s); }
const TRI=[["happy","#1a8ad8","w"],["big","#c88a00","smile"],["star","#d82a50","open"]];
function triSprite(n,mood){ const key="t"+n+mood; if(faceCache[key]) return faceCache[key]; const cv=document.createElement("canvas"), q=3.4; cv.width=Math.round(FACE_W*q); cv.height=Math.round(FACE_H*q); const g=cv.getContext("2d"); g.scale(q,q); g.translate(FACE_W/2,FACE_H/2); paintFace(g,[0,0,1,...TRI[n]],mood); return faceCache[key]=cv; }
const PLUM="#4a1a38";
function paintFace(g,F,mood){
  const [,,,kind,iris,mouth,o={}]=F, gap=o.g||16.5, M=o.m, my=M==="muzzle"||M==="kitsune"||M==="nose"||M==="panda"?12.6:9.2;
  g.lineCap=g.lineJoin="round"; if(M) MASKS[M]&&MASKS[M](g,gap,mood);
  if(o.c!==0&&kind!=="skull"&&kind!=="led"&&M!=="daruma") [-1,1].forEach(s=>{ const x=s*(gap+9.8), y=8, gr=g.createRadialGradient(x,y,.5,x,y,6.6); gr.addColorStop(0,(o.c||"#ff5f8a")+"d8"); gr.addColorStop(.55,(o.c||"#ff6f92")+"98"); gr.addColorStop(1,(o.c||"#ff7a9a")+"00"); g.save(); g.translate(0,y); g.scale(1,.64); g.translate(0,-y); g.fillStyle=gr; circ(g,x,y,6.8); g.fill(); g.restore(); g.strokeStyle="#ffffffc8"; g.lineWidth=1; [-2,1.2].forEach(q=>{ g.beginPath(); g.moveTo(x+q+1,y-1.7); g.lineTo(x+q-.4,y+1.5); g.stroke(); }); });
  [-1,1].forEach(s=>{ g.save(); g.translate(s*gap*(s<0?.98:1),0); g.scale(s<0?.92:1,1); eyeOf(g,s,kind,iris,mood,o); g.restore(); });
  mouthOf(g,mouth,mood,my,o); if(M==="stache") stache(g,my-3.6);
}
/* one eye at (0,0); s=-1 is the left one */
function eyeOf(g,s,kind,iris,mood,o){
  const keen=mood==="wind"||mood==="hit", line=o.d?"#ffffff":PLUM, arc=(up)=>{ g.strokeStyle=line; g.lineWidth=3; g.beginPath(); if(up) g.arc(0,3.4,6.2,3.6,5.82); else g.arc(0,-3.2,6.2,.46,2.68); g.stroke(); };
  if(kind==="patch"&&s<0) return;
  if(GAG_FACE[mood]){ GAG_FACE[mood].e(g,s,line,iris,o); return; }
  if(kind==="skull"){ const r=mood==="blink"?1.1:keen?5.6:4.6; g.shadowColor=iris; g.shadowBlur=30; g.fillStyle=light(iris,.25); oval(g,0,s*1.1-1,r,mood==="blink"?.9:r*1.05); g.fill(); g.fill(); g.shadowBlur=0; g.fillStyle="#fff"; starPath(g,-.6,s*1.1-1.6,r*.72,4,.34); g.fill(); return; }
  if(mood==="hurt"){ g.strokeStyle=line; g.lineWidth=3.1; g.beginPath(); g.moveTo(-s*-4.8,-5.4); g.lineTo(-s*4.2,0); g.lineTo(-s*-4.8,5.4); g.stroke(); return; }
  if(kind==="led"){ g.shadowColor=iris; g.shadowBlur=20; g.fillStyle=g.strokeStyle=iris; if(mood==="blink"){ g.beginPath(); g.roundRect(-5,-1,10,2,1); g.fill(); } else if(keen){ g.lineWidth=3.4; g.beginPath(); g.moveTo(-5.4,-1.6-s*2.8); g.lineTo(5.4,-1.6+s*-2.8*-1); g.stroke(); g.beginPath(); g.roundRect(-4,-1,8,7,3); g.fill(); } else { g.beginPath(); g.roundRect(-4,-7,8,14,4); g.fill(); g.fill(); } g.shadowBlur=0; if(mood!=="blink"&&!keen){ g.fillStyle="#ffffffe0"; g.beginPath(); g.roundRect(-2.4,-5,3,4.6,1.4); g.fill(); } return; }
  if(mood==="blink"){ arc(kind==="happy"); return; }
  if(kind==="doze"&&!keen){ arc(false); g.lineWidth=1.8; [0,1].forEach(n=>{ g.beginPath(); g.moveTo(s*(3.6+n*2.2),2.4-n*1.6); g.lineTo(s*(6+n*2.4),4.8-n*1.7); g.stroke(); }); return; }
  if((kind==="happy"&&!keen)||(kind==="wink"&&s>0&&mood!=="hit")){ arc(true); return; }
  if(kind==="glow"){ const h=keen?6.4:7.6; g.fillStyle="#1a1026b0"; oval(g,0,0,8.4,9.4); g.fill(); g.shadowColor=iris; g.shadowBlur=22; g.fillStyle=iris; oval(g,0,0,6.4,h); g.fill(); g.fill(); g.shadowBlur=0; const gr=g.createRadialGradient(0,1,.5,0,0,7.5); gr.addColorStop(0,"#ffffff"); gr.addColorStop(.5,light(iris,.55)); gr.addColorStop(1,iris); g.fillStyle=gr; oval(g,0,0,6.2,h-.2); g.fill(); g.fillStyle="#2a1838"; oval(g,-.8,.6,2.6,h*.56); g.fill(); g.fillStyle="#fff"; circ(g,-2.4,-2.6,1.7); g.fill(); if(keen){ g.strokeStyle="#2a1838"; g.lineWidth=3.4; g.beginPath(); g.moveTo(-7.4,-6.6-s*-2.6*-1); g.lineTo(7.4,-6.6+s*-2.6); g.stroke(); } return; }
  const small=kind==="dot", w=small?5.4:7.5, h=small?6.7:kind==="cool"||kind==="patch"?8.6:9.4, half=kind==="sleepy"&&!keen, sharp=kind==="cool"||kind==="patch"||keen, tilt=keen?.34:sharp?.17:0, lid=half?-h*.12:sharp?-h*(keen?.62:.72):-99;
  g.save();
  if(half||sharp){ g.beginPath(); g.moveTo(-14,lid+s*tilt*14); g.lineTo(-14,22); g.lineTo(14,22); g.lineTo(14,lid-s*tilt*14); g.closePath(); g.clip(); }
  if(o.d){ g.fillStyle="#fffffff4"; oval(g,0,.2,w+2,h+1.9); g.fill(); }
  const top=mix(iris,"#160a2c",.86), gr=g.createLinearGradient(0,-h,0,h); gr.addColorStop(0,"#1c0f2e"); gr.addColorStop(.45,top); gr.addColorStop(.8,small?top:mix(iris,"#1a0c30",.28)); gr.addColorStop(1,small?mix(iris,"#1a0c30",.5):iris); g.fillStyle=gr; oval(g,0,0,w,h,s*.05); g.fill();
  g.save(); g.clip(); if(!small){ const lo=g.createRadialGradient(0,h*.82,.4,0,h*.7,h*.95); lo.addColorStop(0,light(iris,.62,.95)); lo.addColorStop(.5,light(iris,.2,.55)); lo.addColorStop(1,light(iris,.2,0)); g.fillStyle=lo; g.fillRect(-12,-h*.3,24,h*1.5); g.fillStyle=light(iris,.78,.8); oval(g,2.2,h*.58,2.5,1.7,-.4); g.fill(); g.fillStyle="#ffffffa8"; [[-3.4,h*.42,.7],[.2,h*.76,.6],[4.2,h*.1,.6]].forEach(([x,y,r])=>{ circ(g,x,y,r); g.fill(); }); } g.restore();
  g.fillStyle="#ffffff"; const hy=sharp?-h*.18:half?h*.16:-h*.40;
  if(kind==="star"){ starPath(g,-2,hy,5,4,.36); g.fill(); circ(g,-2,hy,1.7); g.fill(); } else if(kind==="heart"){ g.save(); g.translate(-2,hy); g.scale(.36,.36); g.beginPath(); g.moveTo(0,9); g.bezierCurveTo(-16,-2,-8,-13,0,-5); g.bezierCurveTo(8,-13,16,-2,0,9); g.fill(); g.restore(); } else { oval(g,small?-1.6:-2.4,small?-h*.36:hy,small?1.9:3,small?2:sharp?2.4:2.9,.3); g.fill(); }
  circ(g,small?1.7:2.7,small?h*.26:h*.02,small?.9:1.25); g.fill(); g.restore();
  g.strokeStyle=o.d?"#1c0f2e":"#2a1230"; g.lineWidth=2.5;
  if(half||sharp){ g.beginPath(); g.moveTo(-w-1.2,lid-s*tilt*(-w-1.2)); g.quadraticCurveTo(0,lid-(half?1.4:.9),w+1.2,lid-s*tilt*(w+1.2)); g.stroke(); }
  if(kind==="lash"){ g.lineWidth=2.3; if(!keen){ g.beginPath(); g.arc(0,.6,h+.3,3.85,5.57); g.stroke(); } g.lineWidth=1.8; [[.52,-.72,1],[.80,-.46,1.05]].forEach(([a,b,k])=>{ g.beginPath(); g.moveTo(s*w*a,h*b); g.lineTo(s*(w*a+3.2*k),h*b-3.1); g.stroke(); }); }
  if(keen){ g.strokeStyle=line; g.lineWidth=2.9; g.beginPath(); g.moveTo(-s*-5.8,-h-4.8); g.lineTo(-s*4.6,-h-1.2); g.stroke(); }
}
function mouthOf(g,mouth,mood,y,o){
  const ink=o.d?"#ffffff":PLUM; if(mouth==="none") return;
  g.save(); g.translate(0,y); g.strokeStyle=ink; g.lineWidth=2.3;
  if(GAG_FACE[mood]){ GAG_FACE[mood].m(g,ink,o); g.restore(); return; }
  const open=(w,h,teeth)=>{ g.beginPath(); g.moveTo(-w,-1.6); g.quadraticCurveTo(0,.2,w,-1.6); g.bezierCurveTo(w*.98,h*1.06,-w*.98,h*1.06,-w,-1.6); g.closePath(); g.fillStyle="#8a1238"; g.fill(); g.save(); g.clip(); g.fillStyle="#ff7f9c"; oval(g,0,h*.86,w*.66,h*.42); g.fill(); if(teeth){ g.fillStyle="#fff"; g.fillRect(-w,-3,w*2,3.6); } g.restore(); g.strokeStyle=o.d?"#2a0c22":PLUM; g.lineWidth=1.9; g.stroke(); };
  if(mood==="hit") open(7.6,11.5);
  else if(mood==="wind"){ g.beginPath(); g.moveTo(-3.8,1.8); g.quadraticCurveTo(0,-1.8,3.8,1.8); g.stroke(); }
  else if(mood==="hurt"){ g.beginPath(); g.moveTo(-6,1.4); g.quadraticCurveTo(-3,-2.4,0,1.4); g.quadraticCurveTo(3,5,6,1.4); g.stroke(); }
  else if(mouth==="open") open(5.8,8.4);
  else if(mouth==="grin") open(7,8.6,1);
  else if(mouth==="w"||mouth==="cat"){ g.beginPath(); g.moveTo(-6.4,-1); g.quadraticCurveTo(-3.4,4.2,0,-.4); g.quadraticCurveTo(3.4,4.2,6.4,-1); g.stroke(); if(mouth==="cat"){ g.fillStyle="#ff7f9c"; oval(g,0,-2.6,2.4,1.7); g.fill(); g.strokeStyle=o.d?"#ffffffb0":"#4a1a3870"; g.lineWidth=1.3; [-1,1].forEach(s=>[-3,1,5].forEach(q=>{ g.beginPath(); g.moveTo(s*31,q-3); g.lineTo(s*39,q*1.5-4.4); g.stroke(); })); } }
  else if(mouth==="o"){ g.fillStyle="#8a1238"; oval(g,0,1,3,3.6); g.fill(); g.fillStyle="#ff7f9c"; oval(g,0,2.6,2,1.6); g.fill(); }
  else if(mouth==="pout"){ g.fillStyle="#ffb8b0"; circ(g,0,1.4,5); g.fill(); g.lineWidth=1.6; g.stroke(); g.fillStyle="#8a1238"; circ(g,0,1.4,2.2); g.fill(); }
  else if(mouth==="flat"){ g.beginPath(); g.moveTo(-4.2,.6); g.quadraticCurveTo(0,1.6,4.2,.4); g.stroke(); }
  else { if(mouth==="tongue"){ g.fillStyle="#ff6f92"; g.beginPath(); g.moveTo(-.6,1.6); g.lineTo(5.4,.6); g.quadraticCurveTo(6.6,7.6,3,8); g.quadraticCurveTo(-.4,7.6,-.6,1.6); g.fill(); g.strokeStyle="#d8406a"; g.lineWidth=1; g.beginPath(); g.moveTo(2.6,2.4); g.lineTo(3,5.4); g.stroke(); g.strokeStyle=ink; g.lineWidth=2.3; }
    g.beginPath(); g.moveTo(-5.2,-.8); g.quadraticCurveTo(0,4.6,5.2,-.8); g.stroke(); if(mouth==="fang"){ g.fillStyle="#fff"; g.lineWidth=1.1; path(g,[[1.2,1.5],[4.6,.3],[3.6,4.8]]); g.fill(); g.stroke(); } }
  g.restore();
}
const softOval=(g,x,y,a,b,c,edge)=>{ const r=Math.max(a,b), gr=g.createRadialGradient(x-a*.3,y-b*.45,r*.1,x,y,r); gr.addColorStop(0,"#ffffff"); gr.addColorStop(.62,c); gr.addColorStop(1,edge); g.save(); g.translate(x,y); g.scale(a/r,b/r); g.translate(-x,-y); circ(g,x,y,r); g.fillStyle=gr; g.fill(); g.restore(); };
const noseAt=(g,y,c="#4a2030",r=3)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(-r*1.2,y-r*.5); g.quadraticCurveTo(0,y-r*1.15,r*1.2,y-r*.5); g.quadraticCurveTo(r*.9,y+r*.75,0,y+r*.95); g.quadraticCurveTo(-r*.9,y+r*.75,-r*1.2,y-r*.5); g.fill(); g.fillStyle="#ffffffb0"; oval(g,-r*.4,y-r*.4,r*.36,r*.22); g.fill(); };
const MASKS={
  muzzle:g=>{ softOval(g,0,11.4,13.4,9.2,"#fff6e8","#f0d8b8"); noseAt(g,7); },
  nose:g=>noseAt(g,7.4,"#5a2a2a",2.7),
  kitsune:g=>{ softOval(g,0,11.4,12.6,8.4,"#ffffff","#f2e2d4"); noseAt(g,7.2); g.strokeStyle="#ff3a4a"; g.lineWidth=2.4; [-1,1].forEach(s=>{ [0,4.6].forEach(q=>{ g.beginPath(); g.moveTo(s*24,11+q); g.quadraticCurveTo(s*30,10+q,s*35,6.4+q); g.stroke(); }); }); g.fillStyle="#ff3a4a"; oval(g,0,-17,2.1,4.2); g.fill(); [-1,1].forEach(s=>{ oval(g,s*5.4,-15,1.5,2.8,s*.3); g.fill(); }); },
  panda:g=>{ [-1,1].forEach(s=>{ const x=s*17, gr=g.createRadialGradient(x-2,-3,1,x,0,14); gr.addColorStop(0,"#5a5070"); gr.addColorStop(1,"#2c2638"); g.fillStyle=gr; oval(g,x,.8,10,12.4,s*.5); g.fill(); g.fillStyle="#ffffff"; oval(g,s*16.5,0,7,8.2); g.fill(); }); noseAt(g,7.6,"#2c2638",2.8); },
  owl:g=>{ [-1,1].forEach(s=>softOval(g,s*15.6,0,14.6,15,"#fff4de","#e8cfa8")); [-1,1].forEach(s=>{ g.strokeStyle="#ffd040"; g.lineWidth=2.1; circ(g,s*16.2,0,12.6); g.stroke(); g.strokeStyle="#ffffff90"; g.lineWidth=1; g.beginPath(); g.arc(s*16.2,0,12.6,3.6,4.8); g.stroke(); }); g.strokeStyle="#ffd040"; g.lineWidth=2.1; g.beginPath(); g.moveTo(-3.8,-1.4); g.quadraticCurveTo(0,-4,3.8,-1.4); g.stroke(); g.fillStyle="#ff9a2a"; path(g,[[-4.4,4],[4.4,4],[0,12]]); g.fill(); g.fillStyle="#ffc070"; path(g,[[-4.4,4],[0,4],[0,12]]); g.fill(); },
  daruma:(g,gap,mood)=>{ g.strokeStyle=g.fillStyle="#2a1418"; const up=mood==="wind"||mood==="hit"?2:0; [-1,1].forEach(s=>{ g.lineWidth=4.6; g.beginPath(); g.moveTo(s*7,-12+up*1.6); g.quadraticCurveTo(s*15,-20,s*27,-13-up); g.stroke(); g.lineWidth=2.4; g.beginPath(); g.moveTo(s*27,-13-up); g.quadraticCurveTo(s*30,-10,s*27,-8); g.stroke(); g.lineWidth=3; g.beginPath(); g.moveTo(s*9,13); g.quadraticCurveTo(s*18,10,s*25,15); g.quadraticCurveTo(s*27,18,s*23,18.6); g.stroke(); }); }
};
function stache(g,y){ g.fillStyle="#4a3560"; [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(0,y); g.bezierCurveTo(s*5,y-5,s*9,y+1,s*15,y-2); g.bezierCurveTo(s*17,y-4,s*15,y-6,s*13,y-5); g.bezierCurveTo(s*19,y-8,s*20,y+2,s*13,y+3); g.bezierCurveTo(s*8,y+4,s*4,y+3,0,y+2); g.fill(); }); }
