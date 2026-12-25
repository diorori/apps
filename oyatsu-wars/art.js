"use strict";
/* ---------- characters drawn with canvas paths; feet at (0,0), about 80 wide and 90 tall, facing left ---------- */
const INK="#3a2a2a";
function path(g,pts){ g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); }
function circ(g,x,y,r){ g.beginPath(); g.arc(x,y,r,0,7); }
function oval(g,x,y,rx,ry){ g.beginPath(); g.ellipse(x,y,rx,ry,0,0,7); }
function box(g,x,y,w,h,r){ g.beginPath(); g.roundRect(x,y,w,h,r); }
function fs(g,c){ g.fillStyle=c; g.fill(); g.stroke(); }
/* each shape returns where the face goes and where the top of the head is */
const SHAPES={
 mochi(g,c){ g.beginPath(); g.moveTo(-36,-6); g.bezierCurveTo(-44,-70,44,-70,36,-6); g.quadraticCurveTo(0,2,-36,-6); fs(g,c); return [0,-30,-52]; },
 dango(g,c){ g.fillStyle="#a8743f"; g.fillRect(-3,-92,6,88); [[-18,c],[-44,"#fff6ea"],[-70,"#a9d977"]].forEach(([y,k])=>{ circ(g,0,y,17); fs(g,k); }); return [0,-46,-87]; },
 donut(g,c){ circ(g,0,-38,35); fs(g,"#d9a05a"); circ(g,0,-40,31); fs(g,c); circ(g,0,-58,8); fs(g,"#8a5a3c"); return [0,-28,-73]; },
 pudding(g,c){ path(g,[[-36,-4],[-24,-58],[24,-58],[36,-4]]); fs(g,c); path(g,[[-25,-52],[-23,-62],[23,-62],[25,-52],[14,-44],[4,-52],[-8,-42],[-15,-52]]); fs(g,"#8a4a24"); return [0,-28,-62]; },
 onigiri(g,c){ g.beginPath(); g.moveTo(0,-72); g.quadraticCurveTo(12,-72,38,-18); g.quadraticCurveTo(44,-4,26,-4); g.lineTo(-26,-4); g.quadraticCurveTo(-44,-4,-38,-18); g.quadraticCurveTo(-12,-72,0,-72); fs(g,c); box(g,-15,-22,30,18,3); fs(g,"#27352a"); return [0,-38,-70]; },
 cookie(g,c){ circ(g,0,-38,34); fs(g,c); g.fillStyle="#4b2a1a"; [[-20,-56],[18,-54],[22,-20],[-22,-18],[2,-64]].forEach(([x,y])=>{ circ(g,x,y,5); g.fill(); }); return [0,-36,-72]; },
 taiyaki(g,c){ path(g,[[16,-32],[42,-58],[38,-32],[42,-8]]); fs(g,c); oval(g,-8,-34,34,27); fs(g,c); g.beginPath(); g.arc(0,-34,14,-1,1); g.stroke(); g.beginPath(); g.arc(10,-34,14,-1,1); g.stroke(); return [-16,-36,-61]; },
 cake(g,c){ path(g,[[-34,-4],[-34,-48],[34,-58],[34,-4]]); fs(g,c); g.fillStyle="#ff8fa3"; g.fillRect(-33,-18,66,6); circ(g,4,-62,9); fs(g,"#e8343f"); return [-4,-32,-60]; },
 icecream(g,c){ path(g,[[-20,-34],[20,-34],[0,0]]); fs(g,"#e0a458"); circ(g,0,-50,26); fs(g,c); return [0,-50,-76]; },
 candy(g,c){ path(g,[[-24,-36],[-44,-54],[-42,-18]]); fs(g,c); path(g,[[24,-36],[44,-54],[42,-18]]); fs(g,c); circ(g,0,-36,27); fs(g,c); g.strokeStyle="#fff9"; g.beginPath(); g.arc(0,-36,19,3.6,5); g.stroke(); g.strokeStyle=INK; return [0,-34,-63]; },
 melonpan(g,c){ g.beginPath(); g.moveTo(-38,-10); g.bezierCurveTo(-40,-78,40,-78,38,-10); g.quadraticCurveTo(0,4,-38,-10); fs(g,c); g.save(); g.clip(); g.strokeStyle="#0003"; for(let i=-60;i<=60;i+=20){ g.beginPath(); g.moveTo(i-30,-70); g.lineTo(i+30,0); g.moveTo(i+30,-70); g.lineTo(i-30,0); g.stroke(); } g.restore(); return [0,-30,-58]; },
 croissant(g,c){ g.beginPath(); g.moveTo(-44,-4); g.quadraticCurveTo(-30,-66,0,-66); g.quadraticCurveTo(30,-66,44,-4); g.quadraticCurveTo(0,-24,-44,-4); fs(g,c); [-18,0,18].forEach(x=>{ g.beginPath(); g.moveTo(x-5,-62); g.quadraticCurveTo(x+4,-42,x*1.2,-18); g.stroke(); }); return [0,-40,-66]; },
 macaron(g,c){ box(g,-34,-30,68,24,14); fs(g,c); box(g,-30,-38,60,10,4); fs(g,"#fff6ea"); box(g,-34,-66,68,30,18); fs(g,c); return [0,-50,-66]; },
 popcorn(g,c){ [[-18,-52],[0,-60],[18,-52],[-8,-46],[10,-46]].forEach(([x,y])=>{ circ(g,x,y,14); fs(g,c); }); path(g,[[-26,-46],[26,-46],[19,-2],[-19,-2]]); fs(g,"#fff"); g.fillStyle="#e8413c"; [-18,-3,12].forEach(x=>g.fillRect(x,-44,7,40)); return [0,-28,-72]; },
 chocolate(g,c){ box(g,-28,-70,56,66,6); fs(g,c); g.strokeStyle="#ffffff33"; g.beginPath(); g.moveTo(0,-68); g.lineTo(0,-6); [-48,-26].forEach(y=>{ g.moveTo(-26,y); g.lineTo(26,y); }); g.stroke(); g.strokeStyle=INK; box(g,-30,-24,60,20,3); fs(g,"#d9d9e3"); return [0,-46,-70]; },
 cupcake(g,c){ [[-16,-42,17],[16,-42,17],[0,-56,20]].forEach(([x,y,r])=>{ circ(g,x,y,r); fs(g,c); }); path(g,[[-30,-36],[30,-36],[22,-2],[-22,-2]]); fs(g,"#e07a5f"); return [0,-49,-76]; },
 parfait(g,c){ g.fillStyle="#cfefff"; path(g,[[-24,-56],[24,-56],[8,-16],[-8,-16]]); fs(g,"#cfefffcc"); g.fillStyle=c; path(g,[[-18,-44],[18,-44],[9,-22],[-9,-22]]); g.fill(); box(g,-4,-16,8,12,1); fs(g,"#cfefff"); oval(g,0,-3,18,5); fs(g,"#cfefff"); circ(g,0,-62,19); fs(g,c); return [0,-60,-81]; },
 senbei(g,c){ circ(g,0,-37,33); fs(g,c); g.fillStyle="#00000033"; [[-18,-52],[14,-56],[20,-22],[-22,-24],[2,-16]].forEach(([x,y])=>g.fillRect(x,y,7,3)); box(g,-13,-24,26,20,2); fs(g,"#27352a"); return [0,-42,-70]; },
 daifuku(g,c){ oval(g,0,-30,37,28); fs(g,c); g.fillStyle="#ffffff88"; oval(g,-14,-46,9,5); g.fill(); return [0,-28,-58]; },
 takoyaki(g,c){ circ(g,0,-36,32); fs(g,c); g.beginPath(); g.moveTo(-31,-46); g.quadraticCurveTo(-10,-34,0,-48); g.quadraticCurveTo(14,-36,31,-46); g.arc(0,-36,32,-.33,3.47,true); fs(g,"#6b3a1f"); g.fillStyle="#4fa84f"; [[-8,-62],[10,-58],[0,-54]].forEach(([x,y])=>g.fillRect(x,y,5,4)); return [0,-28,-68]; },
 crepe(g,c){ path(g,[[-28,-46],[28,-46],[2,0]]); fs(g,c); [[-16,-52],[0,-60],[16,-52]].forEach(([x,y])=>{ circ(g,x,y,13); fs(g,"#fff"); }); circ(g,0,-70,8); fs(g,"#e8343f"); return [0,-32,-72]; },
 watermelon(g,c){ g.beginPath(); g.arc(0,-40,36,0,7); fs(g,c); g.strokeStyle="#14532d"; g.lineWidth=5; [-20,0,20].forEach(x=>{ g.beginPath(); g.moveTo(x*.6,-74); g.quadraticCurveTo(x*1.6,-40,x*.6,-6); g.stroke(); }); g.strokeStyle=INK; g.lineWidth=3; return [0,-38,-76]; },
 banana(g,c){ g.beginPath(); g.moveTo(8,-82); g.quadraticCurveTo(48,-40,14,-4); g.quadraticCurveTo(-4,4,-30,-10); g.quadraticCurveTo(8,-30,-4,-78); g.closePath(); fs(g,c); return [2,-42,-82]; },
 apple(g,c){ g.fillStyle="#b98a50"; g.fillRect(-3,-22,6,22); circ(g,0,-44,30); fs(g,c); g.fillStyle="#ffffff77"; oval(g,-14,-58,7,10); g.fill(); g.fillStyle="#3fa65a"; oval(g,9,-76,10,5); g.fill(); return [0,-42,-74]; },
 marshmallow(g,c){ box(g,-28,-64,56,60,22); fs(g,c); return [0,-36,-64]; },
 germ(g,c){ for(let i=0;i<7;i++){ const a=3.14+i*.52; path(g,[[Math.cos(a-.2)*26,-32+Math.sin(a-.2)*26],[Math.cos(a)*44,-32+Math.sin(a)*44],[Math.cos(a+.2)*26,-32+Math.sin(a+.2)*26]]); fs(g,c); } circ(g,0,-32,29); fs(g,c); return [0,-34,-62]; },
 mold(g,c){ [[-22,-22,18],[22,-22,18],[-14,-46,18],[14,-46,18],[0,-30,28]].forEach(([x,y,r])=>{ circ(g,x,y,r); fs(g,c); }); g.fillStyle="#ffffff55"; [[-18,-50],[16,-44],[24,-20]].forEach(([x,y])=>{ circ(g,x,y,4); g.fill(); }); return [0,-30,-64]; },
 bug(g,c){ [-20,0,20].forEach(x=>{ g.beginPath(); g.moveTo(x,-18); g.lineTo(x-7,0); g.stroke(); }); oval(g,10,-30,30,22); fs(g,c); circ(g,-20,-36,19); fs(g,c); g.beginPath(); g.moveTo(-28,-52); g.lineTo(-38,-70); g.moveTo(-16,-54); g.lineTo(-12,-72); g.stroke(); return [-21,-36,-55]; },
 virus(g,c){ for(let i=0;i<10;i++){ const a=i*.628, x=Math.cos(a)*40, y=-42+Math.sin(a)*40; g.beginPath(); g.moveTo(0,-42); g.lineTo(x,y); g.stroke(); circ(g,x,y,5); fs(g,c); } circ(g,0,-42,28); fs(g,c); return [0,-42,-84]; },
 blob(g,c){ g.beginPath(); g.moveTo(-44,-2); g.quadraticCurveTo(-30,-20,-30,-34); g.bezierCurveTo(-30,-72,30,-72,30,-34); g.quadraticCurveTo(30,-20,44,-2); g.closePath(); fs(g,c); return [0,-34,-62]; },
 boss(g,c){ path(g,[[-30,-60],[-42,-92],[-12,-70]]); fs(g,"#f4ead2"); path(g,[[30,-60],[42,-92],[12,-70]]); fs(g,"#f4ead2"); box(g,-38,-72,76,68,30); fs(g,c); path(g,[[-18,-70],[-20,-90],[-9,-78],[0,-94],[9,-78],[20,-90],[18,-70]]); fs(g,"#ffd34d"); return [0,-42,-90]; }
};
const ACC={
 helmet(g,t){ g.beginPath(); g.arc(0,t+12,22,3.14,6.28); g.closePath(); fs(g,"#8d99ae"); box(g,-25,t+10,50,6,2); fs(g,"#6b7690"); },
 sword(g){ g.save(); g.translate(-38,-30); g.rotate(-.6); box(g,-4,-40,8,38,2); fs(g,"#dfe6ee"); box(g,-10,-4,20,5,1); fs(g,"#8a5a3c"); box(g,-3,1,6,10,1); fs(g,"#8a5a3c"); g.restore(); },
 shield(g){ path(g,[[-48,-48],[-24,-48],[-26,-22],[-36,-12],[-46,-22]]); fs(g,"#4b79d8"); circ(g,-36,-34,5); fs(g,"#ffd34d"); },
 bow(g){ g.lineWidth=5; g.strokeStyle="#8a5a3c"; g.beginPath(); g.arc(-28,-34,24,1.9,4.4); g.stroke(); g.strokeStyle=INK; g.lineWidth=2; g.beginPath(); g.moveTo(-36,-57); g.lineTo(-36,-11); g.moveTo(-58,-34); g.lineTo(-20,-34); g.stroke(); g.lineWidth=3; },
 wizard(g,c,){ const t=c; path(g,[[-26,t+10],[6,t-30],[24,t+10]]); fs(g,"#5b3fa8"); box(g,-32,t+8,62,7,3); fs(g,"#5b3fa8"); circ(g,5,t-8,4); fs(g,"#ffd34d"); },
 crown(g,t){ path(g,[[-18,t+8],[-21,t-14],[-9,t-3],[0,t-19],[9,t-3],[21,t-14],[18,t+8]]); fs(g,"#ffd34d"); circ(g,0,t,4); fs(g,"#e8413c"); },
 wings(g){ [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(s*30,-44); g.quadraticCurveTo(s*66,-78,s*56,-40); g.quadraticCurveTo(s*62,-28,s*32,-28); g.closePath(); fs(g,"#fff"); }); },
 ribbon(g,t){ path(g,[[2,t+6],[-18,t-6],[-16,t+16]]); fs(g,"#ff5d8f"); path(g,[[2,t+6],[22,t-6],[20,t+16]]); fs(g,"#ff5d8f"); circ(g,2,t+6,5); fs(g,"#ff5d8f"); },
 cape(g){ path(g,[[20,-52],[50,-6],[34,-12],[28,-2],[18,-14]]); fs(g,"#d9453f"); },
 spear(g){ g.fillStyle="#8a5a3c"; g.fillRect(-58,-34,60,5); path(g,[[-56,-40],[-72,-31],[-56,-24]]); fs(g,"#dfe6ee"); },
 hammer(g){ g.fillStyle="#8a5a3c"; g.fillRect(-42,-52,6,42); box(g,-56,-66,34,20,4); fs(g,"#8d99ae"); },
 band(g,t){ box(g,-24,t+6,48,9,3); fs(g,"#e8413c"); path(g,[[22,t+9],[42,t+2],[36,t+16]]); fs(g,"#e8413c"); },
 ninja(g,t){ box(g,-26,t+4,52,12,4); fs(g,"#34405e"); path(g,[[24,t+8],[46,t],[40,t+18]]); fs(g,"#34405e"); box(g,-8,t+6,16,8,2); fs(g,"#cfd6e4"); },
 chef(g,t){ [[-12,t-12],[0,t-18],[12,t-12]].forEach(([x,y])=>{ circ(g,x,y,11); fs(g,"#fff"); }); box(g,-18,t-8,36,14,2); fs(g,"#fff"); },
 horns(g,t){ path(g,[[-20,t+12],[-32,t-16],[-6,t+2]]); fs(g,"#f4ead2"); path(g,[[20,t+12],[32,t-16],[6,t+2]]); fs(g,"#f4ead2"); },
 halo(g,t){ g.strokeStyle="#ffd34d"; g.lineWidth=5; oval(g,0,t-12,19,6); g.stroke(); g.strokeStyle=INK; g.lineWidth=3; },
 staff(g){ g.fillStyle="#8a5a3c"; g.fillRect(-42,-58,5,54); circ(g,-40,-64,10); fs(g,"#7fe3ff"); },
 drum(g){ box(g,-52,-30,26,24,5); fs(g,"#e8413c"); oval(g,-39,-30,13,5); fs(g,"#fff1d0"); }
};
function face(g,x,y,enemy){
  g.fillStyle=INK;
  [-11,11].forEach(dx=>{ circ(g,x+dx-3,y,4.5); g.fill(); });
  g.fillStyle="#fff"; [-11,11].forEach(dx=>{ circ(g,x+dx-4.5,y-1.5,1.6); g.fill(); });
  if(enemy){ g.lineWidth=3.5; g.beginPath(); g.moveTo(x-22,y-12); g.lineTo(x-9,y-6); g.moveTo(x+16,y-12); g.lineTo(x+3,y-6); g.stroke(); g.lineWidth=3; path(g,[[x-12,y+9],[x+6,y+9],[x+2,y+16],[x-1,y+10],[x-4,y+16],[x-7,y+10],[x-9,y+15]]); fs(g,"#fff"); }
  else { g.beginPath(); g.arc(x-3,y+7,6,.3,2.84); g.stroke(); }
}
function drawCreature(g,shape,color,acc,enemy){
  g.strokeStyle=INK; g.lineWidth=3; g.lineJoin="round";
  if(acc==="wings"||acc==="cape") ACC[acc](g);
  const [fx,fy,top]=SHAPES[shape](g,color);
  face(g,fx,fy,enemy);
  if(acc&&acc!=="wings"&&acc!=="cape") ACC[acc](g,top);
}
/* a picture of one character for cards */
const iconCache={};
function charIcon(i,size){
  const key=i+":"+size; let src=iconCache[key];
  if(!src){
    const c=CHARS[i], cv=document.createElement("canvas"); cv.width=cv.height=size*2;
    const g=cv.getContext("2d"); g.scale(size*2/130,size*2/130); g.translate(68,116); drawCreature(g,c[2],c[3],c[4],false);
    src=iconCache[key]=cv;
  }
  const out=document.createElement("canvas"); out.width=out.height=size*2; out.style.width=out.style.height=size+"px"; out.getContext("2d").drawImage(src,0,0);
  return out;
}
