"use strict";
/* ---------- drawing helpers, weapons and the slime heroes (canvas paths only) ----------
   Feet at (0,0), about 80 wide and 70 tall, facing left. Looks are painted once into a high resolution sprite and reused. */
const INK="#3a2a2a";
/* colour helpers ("#rrggbb" with optional alpha) */
function rgbOf(c){ let h=c.slice(1); if(h.length<6) h=[...h].map(x=>x+x).join(""); return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)).concat(h.length>6?parseInt(h.slice(6,8),16)/255:1); }
function mix(c,to,t,alpha){ const a=rgbOf(c), b=rgbOf(to); return "rgba("+[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*t)).join(",")+","+(alpha===undefined?a[3]:alpha)+")"; }
const lum=c=>{ const [r,g,b]=rgbOf(c); return (r*.3+g*.59+b*.11)/255; };
const light=(c,t,a)=>mix(c,"#fffaf0",t,a), dark=(c,t,a)=>mix(c,"#2a1650",t,a);

/* remember the bounds of the current path so that every part gets its own shading */
function track(g){
  let b=null;
  const add=(x,y)=>{ if(!b) b=[x,y,x,y]; else { b[0]=Math.min(b[0],x); b[1]=Math.min(b[1],y); b[2]=Math.max(b[2],x); b[3]=Math.max(b[3],y); } };
  const wrap=(name,pts)=>{ const f=g[name]; g[name]=function(...a){ pts(a); return f.apply(g,a); }; };
  wrap("beginPath",()=>{ b=null; });
  wrap("moveTo",a=>add(a[0],a[1])); wrap("lineTo",a=>add(a[0],a[1]));
  wrap("quadraticCurveTo",a=>{ add((a[0]+a[2])/2,(a[1]+a[3])/2); add(a[2],a[3]); });
  wrap("bezierCurveTo",a=>{ add((a[0]+a[2])/2,a[1]*.75+a[5]*.25); add(a[4],a[5]); });
  wrap("arc",a=>{ add(a[0]-a[2],a[1]-a[2]); add(a[0]+a[2],a[1]+a[2]); });
  wrap("ellipse",a=>{ add(a[0]-a[2],a[1]-a[3]); add(a[0]+a[2],a[1]+a[3]); });
  wrap("roundRect",a=>{ add(a[0],a[1]); add(a[0]+a[2],a[1]+a[3]); });
  g.bounds=()=>b;
}
function path(g,pts){ g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); }
function circ(g,x,y,r){ g.beginPath(); g.arc(x,y,r,0,7); }
function oval(g,x,y,rx,ry,a=0){ g.beginPath(); g.ellipse(x,y,rx,ry,a,0,7); }
function box(g,x,y,w,h,r){ g.beginPath(); g.roundRect(x,y,w,h,r); }
/* fill with soft volume (when the context tracks bounds), then outline */
function fs(g,c){
  const b=g.bounds&&g.bounds();
  if(b&&c[0]==="#"){
    const w=b[2]-b[0], h=b[3]-b[1], x=b[0]+w*.32, y=b[1]+h*.28, gr=g.createRadialGradient(x,y,1,x+w*.08,y+h*.1,Math.max(w,h)*.88);
    gr.addColorStop(0,light(c,.55)); gr.addColorStop(.38,c); gr.addColorStop(1,dark(c,.34)); g.fillStyle=gr; g.fill();
    /* gloss: a second fill, so that the path stays the part itself for the outline and any clipping */
    if(w>30&&h>24){ const gx=b[0]+w*.27, gy=b[1]+h*.2, gl=g.createRadialGradient(gx,gy,0,gx,gy,Math.min(w,h)*.19); gl.addColorStop(0,"#ffffffa0"); gl.addColorStop(.6,"#ffffff55"); gl.addColorStop(1,"#ffffff00"); g.fillStyle=gl; g.fill(); }
  } else { g.fillStyle=c; g.fill(); }
  g.stroke();
}
function dots(g,list,r,c){ g.fillStyle=c; list.forEach(([x,y])=>{ circ(g,x,y,r); g.fill(); }); }
function starPath(g,x,y,r,n=5,inner=.45,rot=-1.5708){ path(g,Array.from({length:n*2},(_,i)=>{ const q=i%2?r*inner:r, a=rot+i*Math.PI/n; return [x+Math.cos(a)*q,y+Math.sin(a)*q]; })); }
function star(g,x,y,r,c){ starPath(g,x,y,r); g.fillStyle=c; g.fill(); }
function curve(g,c,w,pts){ g.save(); g.strokeStyle=c; g.lineWidth=w; g.lineCap="round"; g.beginPath(); g.moveTo(pts[0],pts[1]); g.quadraticCurveTo(pts[2],pts[3],pts[4],pts[5]); g.stroke(); g.restore(); }
function heart(g,x,y,s,c){ g.beginPath(); g.moveTo(x,y+5*s); g.bezierCurveTo(x-9*s,y-1*s,x-5*s,y-8*s,x,y-3*s); g.bezierCurveTo(x+5*s,y-8*s,x+9*s,y-1*s,x,y+5*s); g.fillStyle=c; g.fill(); }

/* ---------- slime bodies: outline path, then [face x, face y, top of head, half width] ---------- */
const SLIMES={
 dome:{p(g){ g.beginPath(); g.moveTo(-38,-7); g.bezierCurveTo(-44,-50,-22,-67,0,-67); g.bezierCurveTo(22,-67,44,-50,38,-7); g.bezierCurveTo(32,3,-32,3,-38,-7); },f:[-3,-30,-66,38]},
 drip:{p(g){ g.beginPath(); g.moveTo(-48,-3); g.bezierCurveTo(-34,-8,-36,-20,-34,-32); g.bezierCurveTo(-31,-60,-16,-68,2,-68); g.bezierCurveTo(24,-68,35,-52,34,-32); g.bezierCurveTo(34,-18,36,-9,49,-5); g.bezierCurveTo(54,2,40,4,30,0); g.bezierCurveTo(20,6,6,1,-4,3); g.bezierCurveTo(-18,6,-22,-2,-32,2); g.bezierCurveTo(-44,6,-56,0,-48,-3); },f:[-3,-33,-67,34]},
 drop:{p(g){ g.beginPath(); g.moveTo(-36,-10); g.bezierCurveTo(-42,-40,-14,-52,-4,-66); g.bezierCurveTo(0,-76,6,-84,14,-82); g.bezierCurveTo(8,-74,8,-68,14,-62); g.bezierCurveTo(32,-48,42,-34,36,-10); g.bezierCurveTo(30,4,-30,4,-36,-10); },f:[-3,-28,-72,36]},
 cube:{p(g){ g.beginPath(); g.moveTo(-35,-52); g.quadraticCurveTo(-35,-64,-20,-64); g.lineTo(24,-66); g.quadraticCurveTo(37,-66,37,-53); g.lineTo(36,-13); g.quadraticCurveTo(36,0,22,0); g.lineTo(-24,0); g.quadraticCurveTo(-37,0,-37,-13); g.closePath(); },f:[-6,-28,-65,36]},
 wide:{p(g){ g.beginPath(); g.moveTo(-46,-8); g.bezierCurveTo(-48,-36,-26,-52,0,-52); g.bezierCurveTo(26,-52,48,-36,46,-8); g.bezierCurveTo(38,4,-38,4,-46,-8); },f:[-3,-24,-51,46]},
 tall:{p(g){ g.beginPath(); g.moveTo(-29,-7); g.bezierCurveTo(-36,-36,-30,-78,0,-78); g.bezierCurveTo(30,-78,36,-36,29,-7); g.bezierCurveTo(22,4,-22,4,-29,-7); },f:[-2,-40,-77,31]},
 cat:{p(g){ g.beginPath(); g.moveTo(-38,-7); g.bezierCurveTo(-42,-36,-34,-50,-31,-58); g.lineTo(-28,-78); g.quadraticCurveTo(-18,-72,-11,-63); g.quadraticCurveTo(0,-66,11,-63); g.quadraticCurveTo(18,-72,28,-78); g.lineTo(31,-58); g.bezierCurveTo(34,-50,42,-36,38,-7); g.bezierCurveTo(30,3,-30,3,-38,-7); },f:[-3,-30,-65,38]},
 bunny:{p(g){ g.beginPath(); g.moveTo(-36,-7); g.bezierCurveTo(-42,-34,-30,-50,-20,-55); g.bezierCurveTo(-32,-76,-28,-96,-17,-92); g.bezierCurveTo(-8,-88,-6,-70,-6,-60); g.quadraticCurveTo(0,-62,6,-60); g.bezierCurveTo(6,-70,8,-88,17,-92); g.bezierCurveTo(28,-96,32,-76,20,-55); g.bezierCurveTo(30,-50,42,-34,36,-7); g.bezierCurveTo(28,3,-28,3,-36,-7); },f:[-3,-29,-60,36]},
 cloud:{p(g){ g.beginPath(); g.moveTo(-40,-6); g.bezierCurveTo(-52,-24,-40,-38,-30,-36); g.bezierCurveTo(-36,-58,-14,-68,-3,-56); g.bezierCurveTo(6,-72,32,-64,29,-44); g.bezierCurveTo(48,-46,54,-18,40,-6); g.bezierCurveTo(30,4,-30,4,-40,-6); },f:[-4,-27,-61,42]},
 twin:{p(g){ g.beginPath(); g.moveTo(-38,-7); g.bezierCurveTo(-42,-28,-32,-38,-20,-40); g.bezierCurveTo(-30,-58,-18,-76,0,-76); g.bezierCurveTo(18,-76,30,-58,20,-40); g.bezierCurveTo(32,-38,42,-28,38,-7); g.bezierCurveTo(30,3,-30,3,-38,-7); },f:[-3,-23,-74,38]}
};
/* gel body: translucent looking volume, inner glow at the bottom and wet highlights */
function gel(g,shape,c){
  const S=SLIMES[shape], pale=lum(c)>.86, edge=pale?mix(c,"#5a78b8",.55):dark(c,.5);
  const trace=()=>{ S.p(g); g.closePath(); };
  trace();
  const gr=g.createLinearGradient(0,S.f[2],0,4); gr.addColorStop(0,light(c,pale?.6:.38)); gr.addColorStop(.45,c); gr.addColorStop(1,pale?mix(c,"#7f9ad8",.3):dark(c,.2)); g.fillStyle=gr; g.fill();
  g.save(); g.clip();
  /* light passing through the jelly */
  const glow=g.createRadialGradient(4,-6,2,4,-6,44); glow.addColorStop(0,light(c,.65,.95)); glow.addColorStop(1,light(c,.65,0)); g.fillStyle=glow; g.fillRect(-60,-100,120,110);
  g.strokeStyle=pale?"#ffffff":light(c,.45,.85); g.lineWidth=13; trace(); g.stroke();
  g.fillStyle=dark(c,pale?.08:.16,.5); oval(g,26,-24,9,22,-.45); g.fill();
  g.restore();
  trace(); g.strokeStyle=edge; g.lineWidth=3.2; g.stroke();
  /* highlights */
  const w=S.f[3], top=S.f[2], bunny=shape==="bunny"?22:0;
  g.fillStyle="#ffffffee"; oval(g,-w*.5,top+17+bunny,4.6,11,.75); g.fill(); oval(g,-w*.68,top+32+bunny,3,4.4,.4); g.fill();
  g.fillStyle="#ffffffb0"; circ(g,w*.5,-13,3.6); g.fill(); circ(g,w*.66,-23,1.8); g.fill(); circ(g,w*.28,top+13+bunny,1.6); g.fill();
}
/* what is mixed into each flavour */
const INSIDE={
 bubbles:g=>{ [[20,-44,4],[28,-30,2.5],[-24,-12,3],[10,-10,2]].forEach(([x,y,r])=>{ circ(g,x,y,r); g.strokeStyle="#ffffffaa"; g.lineWidth=1.4; g.stroke(); }); },
 seeds:g=>{ [[18,-46],[27,-28],[-27,-22],[14,-10],[-14,-52]].forEach(([x,y])=>{ g.fillStyle="#fff3b0"; oval(g,x,y,1.8,2.8,.4); g.fill(); }); },
 choco:g=>{ [[19,-46,4],[27,-26,3],[-26,-18,3.5],[12,-10,2.5]].forEach(([x,y,r])=>{ circ(g,x,y,r); g.fillStyle="#5a3018cc"; g.fill(); }); },
 stars:g=>{ [[19,-46,6],[28,-25,3.5],[-25,-15,4],[10,-9,3]].forEach(([x,y,r])=>star(g,x,y,r,"#fff6a8")); },
 hearts:g=>{ heart(g,19,-45,1,"#ff6f9ecc"); heart(g,27,-22,.6,"#ff6f9ecc"); heart(g,-25,-13,.7,"#ff6f9ecc"); },
 leaf:g=>{ [[18,-46,.5],[26,-22,-.6],[-24,-14,.9]].forEach(([x,y,a])=>{ oval(g,x,y,6,3,a); g.fillStyle="#3f9a50cc"; g.fill(); }); },
 flower:g=>{ [[20,-45],[-25,-14]].forEach(([x,y])=>{ for(let i=0;i<5;i++){ circ(g,x+Math.cos(i*1.257)*4,y+Math.sin(i*1.257)*4,3); g.fillStyle="#ffffffdd"; g.fill(); } circ(g,x,y,2.4); g.fillStyle="#ffd34d"; g.fill(); }); },
 galaxy:g=>{ const gr=g.createLinearGradient(-30,-60,30,0); gr.addColorStop(0,"#ff8ad866"); gr.addColorStop(.5,"#8fd3ff55"); gr.addColorStop(1,"#b58cf066"); g.fillStyle=gr; oval(g,4,-26,32,24,-.3); g.fill(); [[20,-46,4],[-24,-16,3],[28,-20,2.4],[6,-8,2]].forEach(([x,y,r])=>{ starPath(g,x,y,r*1.6,4,.28); g.fillStyle="#fff"; g.fill(); }); }
};
/* faces vary a little by look */
function slimeFace(g,x,y,body,style){
  const ink=lum(body)<.3?"#140a1e":"#35163a", night=lum(body)<.38;
  g.lineCap="round"; g.lineJoin="round";
  const eye=ex=>{
    if(night){ oval(g,ex,y,8,9); g.fillStyle="#fff"; g.fill(); }
    oval(g,ex,y,night?5.6:6,night?6.6:7.4); g.fillStyle=ink; g.fill();
    g.fillStyle="#8a5ac0"; oval(g,ex,y+3.6,3.8,2.4); g.fill();
    g.fillStyle="#fff"; circ(g,ex-2,y-2.8,2.7); g.fill(); circ(g,ex+2.2,y+2.4,1.2); g.fill();
  };
  const smile=ex=>{ g.strokeStyle=night?"#fff":ink; g.lineWidth=3.2; g.beginPath(); g.arc(ex,y+2,5.6,3.45,5.97); g.stroke(); };
  if(style===1){ smile(x-13); smile(x+13); }
  else if(style===3){ eye(x-13); smile(x+13); }
  else { eye(x-13); eye(x+13); }
  if(style===5){ g.strokeStyle=night?"#fff":ink; g.lineWidth=3; g.beginPath(); g.moveTo(x-21,y-13); g.lineTo(x-8,y-9); g.moveTo(x+21,y-13); g.lineTo(x+8,y-9); g.stroke(); }
  g.fillStyle="#ff5d8a70"; [x-22,x+22].forEach(cx=>{ oval(g,cx,y+9,6.4,3.8); g.fill(); });
  g.strokeStyle=night?"#fff":ink; g.lineWidth=2.4;
  if(style===2||style===3){ g.beginPath(); g.moveTo(x-5,y+7); g.quadraticCurveTo(x,y+19,x+5,y+7); g.closePath(); g.fillStyle="#8a1f4a"; g.fill(); g.stroke(); g.fillStyle="#ff8aa8"; oval(g,x,y+11.6,2.6,1.8); g.fill(); }
  else if(style===5){ g.beginPath(); g.moveTo(x-6,y+8); g.quadraticCurveTo(x,y+14,x+6,y+8); g.stroke(); }
  else { g.beginPath(); g.moveTo(x-7,y+7); g.quadraticCurveTo(x-3.5,y+13,x,y+8); g.quadraticCurveTo(x+3.5,y+13,x+7,y+7); g.stroke(); }
}

const ACC={
 helmet(g,t){ g.beginPath(); g.arc(0,t+12,23,3.14,6.28); g.closePath(); fs(g,"#9aa9c2"); box(g,-27,t+10,54,7,3); fs(g,"#6b7690"); box(g,-4,t-17,8,9,2); fs(g,"#d9453f"); dots(g,[[-18,t+13.5],[0,t+13.5],[18,t+13.5]],1.6,"#ffe9a8"); },
 wizard(g,t){ path(g,[[-26,t+10],[-4,t-22],[14,t-31],[12,t-22],[25,t+10]]); fs(g,"#6a48c0"); oval(g,0,t+11,35,7); fs(g,"#5b3fa8"); box(g,-22,t+2,44,7,3); fs(g,"#ffd34d"); star(g,1,t-10,7,"#fff3a8"); },
 crown(g,t){ path(g,[[-19,t+8],[-23,t-15],[-10,t-4],[0,t-21],[10,t-4],[23,t-15],[19,t+8]]); fs(g,"#ffd34d"); box(g,-20,t+3,40,7,2); fs(g,"#f0b429"); circ(g,0,t-2,4.5); fs(g,"#e8413c"); dots(g,[[-12,t+6.5],[12,t+6.5]],2.4,"#5ecbff"); dots(g,[[-23,t-15],[0,t-21],[23,t-15]],3,"#fff3a8"); },
 wings(g){ [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(s*28,-42); g.bezierCurveTo(s*48,-80,s*76,-64,s*60,-48); g.quadraticCurveTo(s*72,-40,s*56,-34); g.quadraticCurveTo(s*62,-22,s*44,-26); g.quadraticCurveTo(s*38,-18,s*28,-26); g.closePath(); fs(g,"#f4f8ff"); curve(g,"#9ab4e0",2,[s*34,-42,s*48,-54,s*58,-50]); curve(g,"#9ab4e0",2,[s*34,-34,s*46,-38,s*54,-35]); }); },
 ribbon(g,t){ [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(2,t+5); g.bezierCurveTo(2+s*14,t-16,2+s*30,t-4,2+s*22,t+12); g.quadraticCurveTo(2+s*10,t+16,2,t+7); fs(g,"#ff5d8f"); curve(g,"#b8285a",1.8,[2+s*5,t+5,2+s*11,t+3,2+s*16,t+4]); }); circ(g,2,t+5,5.5); fs(g,"#ff7aa8"); },
 cape(g){ g.beginPath(); g.moveTo(10,-56); g.quadraticCurveTo(48,-46,62,-2); g.quadraticCurveTo(50,-12,44,-2); g.quadraticCurveTo(34,-14,22,-2); g.closePath(); fs(g,"#d9453f"); curve(g,"#8a1f2a",2,[30,-44,42,-28,48,-10]); },
 band(g,t){ box(g,-25,t+6,50,10,4); fs(g,"#e8413c"); path(g,[[22,t+9],[44,t],[40,t+10]]); fs(g,"#e8413c"); path(g,[[22,t+12],[40,t+22],[34,t+10]]); fs(g,"#e8413c"); circ(g,0,t+11,3.5); g.fillStyle="#fff"; g.fill(); },
 ninja(g,t){ box(g,-27,t+4,54,13,4); fs(g,"#3b4a70"); path(g,[[24,t+8],[48,t-2],[40,t+9]]); fs(g,"#3b4a70"); path(g,[[24,t+13],[46,t+22],[36,t+10]]); fs(g,"#3b4a70"); box(g,-10,t+6,20,9,2); fs(g,"#dfe6ee"); curve(g,"#6b7690",1.6,[-5,t+11,0,t+7,5,t+11]); },
 chef(g,t){ [[-12,t-12],[0,t-19],[12,t-12]].forEach(([x,y])=>{ circ(g,x,y,12); fs(g,"#fffdf6"); }); box(g,-18,t-9,36,16,3); fs(g,"#fffdf6"); [-9,0,9].forEach(x=>curve(g,"#00000033",1.6,[x,t-6,x,t,x,t+4])); },
 horns(g,t){ [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(s*21,t+12); g.quadraticCurveTo(s*38,t,s*31,t-19); g.quadraticCurveTo(s*22,t-2,s*6,t+3); g.closePath(); fs(g,"#f4ead2"); curve(g,"#b8a070",1.8,[s*20,t-1,s*26,t+1,s*29,t-4]); }); },
 halo(g,t){ g.strokeStyle=INK; g.lineWidth=9; oval(g,0,t-13,20,6.5); g.stroke(); g.strokeStyle="#ffd34d"; g.lineWidth=5; g.stroke(); g.strokeStyle=INK; g.lineWidth=3; star(g,23,t-22,5,"#fff3a8"); }
};
/* hand-held things are separate sprites so that they can be swung. Drawn around their own grip at (0,0), pointing up / left. */
const WEAPONS={
 sword:{grip:[-36,-20],rest:-.5,move:"swing",draw(g){ path(g,[[-5,-8],[-5,-42],[0,-52],[5,-42],[5,-8]]); fs(g,"#e4ecf6"); curve(g,"#8d99ae",1.6,[0,-45,0,-22,0,-11]); box(g,-12,-9,24,6,2); fs(g,"#e8b63a"); box(g,-3,-3,6,12,2); fs(g,"#8a5a3c"); circ(g,0,11,4); fs(g,"#e8b63a"); }},
 spear:{grip:[-30,-22],rest:0,move:"thrust",draw(g){ box(g,-34,-3,66,6,2); fs(g,"#a8743f"); path(g,[[-30,-11],[-52,0],[-30,11],[-34,0]]); fs(g,"#e4ecf6"); path(g,[[-28,2],[-22,15],[-18,2]]); fs(g,"#e8413c"); }},
 hammer:{grip:[-32,-18],rest:-.35,move:"smash",draw(g){ box(g,-3.5,-34,7,44,2); fs(g,"#a8743f"); box(g,-20,-52,40,24,6); fs(g,"#9aa9c2"); box(g,-23,-49,8,18,3); fs(g,"#6b7690"); box(g,15,-49,8,18,3); fs(g,"#6b7690"); }},
 staff:{grip:[-38,-22],rest:-.12,move:"cast",draw(g){ box(g,-3,-36,6,56,2); fs(g,"#a8743f"); path(g,[[-12,-36],[0,-28],[12,-36],[0,-32]]); fs(g,"#e8b63a"); circ(g,0,-44,11); fs(g,"#5ecbff"); star(g,-3,-47,4,"#ffffff"); }},
 bow:{grip:[-36,-28],rest:0,move:"shoot",draw(g){ curve(g,INK,9,[2,-24,-30,0,2,24]); curve(g,"#b0743f",5,[2,-24,-30,0,2,24]); g.lineWidth=1.6; g.beginPath(); g.moveTo(2,-24); g.lineTo(10,0); g.lineTo(2,24); g.stroke(); g.lineWidth=3; box(g,-24,-2,36,4,2); fs(g,"#d9a866"); path(g,[[-34,0],[-22,-6],[-22,6]]); fs(g,"#dfe6ee"); }},
 shield:{grip:[-32,-24],rest:0,move:"bash",draw(g){ g.beginPath(); g.moveTo(-15,-20); g.quadraticCurveTo(0,-13,15,-20); g.quadraticCurveTo(17,10,0,23); g.quadraticCurveTo(-17,10,-15,-20); fs(g,"#e8b63a"); g.beginPath(); g.moveTo(-10,-13); g.quadraticCurveTo(0,-9,10,-13); g.quadraticCurveTo(11,6,0,15); g.quadraticCurveTo(-11,6,-10,-13); fs(g,"#4b79d8"); star(g,0,-1,7,"#fff3a8"); }},
 drum:{grip:[-40,-16],rest:0,move:"beat",draw(g){ box(g,-15,-12,30,26,5); fs(g,"#e8413c"); [-9,-1,7].forEach(x=>curve(g,"#ffd34d",2,[x,-9,x+4,1,x+8,11])); oval(g,-.5,-12,15,5.5); fs(g,"#fff1d0"); }}
};
/* ---------- sprite cache ---------- */
const SPR={x:90,y:140,w:180,h:158,s:3}, sprites={};
function cached(key,paint,edge,outline){
  if(sprites[key]) return sprites[key];
  const mk=()=>{ const cv=document.createElement("canvas"); cv.width=SPR.w*SPR.s; cv.height=SPR.h*SPR.s; return cv; };
  const body=mk(), bg=body.getContext("2d"); bg.setTransform(SPR.s,0,0,SPR.s,SPR.x*SPR.s,SPR.y*SPR.s); track(bg);
  bg.strokeStyle=INK; bg.lineWidth=3; bg.lineJoin="round"; bg.lineCap="round"; paint(bg);
  /* sticker-like outline: the silhouette, drawn a little way out in every direction */
  const sil=mk(), sg=sil.getContext("2d"); sg.drawImage(body,0,0); sg.globalCompositeOperation="source-in"; sg.fillStyle=edge; sg.fillRect(0,0,sil.width,sil.height);
  const out=mk(), og=out.getContext("2d");
  for(let i=0;i<12;i++){ const a=i*.5236; og.drawImage(sil,Math.cos(a)*outline*SPR.s,Math.sin(a)*outline*SPR.s); }
  og.drawImage(body,0,0);
  return sprites[key]=out;
}
function blit(g,cv){ g.drawImage(cv,-SPR.x,-SPR.y,SPR.w,SPR.h); }
const styleOf=s=>[...s].reduce((n,ch)=>n*31+ch.charCodeAt(0)>>>0,7);
function slimeSprite(shape,color,acc,inside){
  return cached(["s",shape,color,acc,inside].join(),g=>{
    if(acc==="wings"||acc==="cape") ACC[acc](g);
    g.strokeStyle=INK; g.lineWidth=3;
    gel(g,shape,color);
    const [fx,fy,top]=SLIMES[shape].f;
    g.save(); SLIMES[shape].p(g); g.clip(); (INSIDE[inside]||INSIDE.bubbles)(g); g.restore();
    slimeFace(g,fx,fy,color,styleOf(shape+color+acc)%6);
    g.strokeStyle=INK; g.lineWidth=3;
    if(acc&&ACC[acc]&&acc!=="wings"&&acc!=="cape") ACC[acc](g,shape==="bunny"?top+2:top);
  },"#ffffff",2);
}
function weaponSprite(name){ return cached("w"+name,g=>WEAPONS[name].draw(g),"#3a2238",1.4); }
/* swing: null at rest, else {wind:0..1, hit:1..0 (just after the strike)} */
function drawWeapon(g,name,swing,t){
  const W=WEAPONS[name], wind=swing?swing.wind:0, hit=swing?swing.hit:0, s=hit>0?Math.sin(Math.min(1,(1-hit)*1.7)*1.5708):0;
  let [x,y]=W.grip, a=W.rest, sc=1;
  if(W.move==="swing"){ a+=wind*1.7; if(hit>0){ a=1.2-s*3.4; x-=s*12; } }
  else if(W.move==="smash"){ a+=wind*2; y-=wind*10; if(hit>0){ a=1.6-s*3.3; x-=s*10; y+=s*6; sc=1+.3*hit; } }
  else if(W.move==="thrust"){ x+=wind*18; if(hit>0){ x-=Math.sin(hit*3.14)*32; } }
  else if(W.move==="cast"){ a+=wind*.9; y-=wind*16; if(hit>0){ a=-.9; y-=8*hit; sc=1+.2*hit; } }
  else if(W.move==="shoot"){ x+=wind*7; if(hit>0){ x-=4*hit; a=-.12*hit; } }
  else if(W.move==="bash"){ x+=wind*12; if(hit>0){ x-=s*24*hit+4; a=-.25*hit; sc=1+.35*hit; } }
  else if(W.move==="beat"){ if(wind>0||hit>0) sc=1+Math.sin((wind+hit)*9)*.12+hit*.2; }
  if(!swing) y+=Math.sin(t/300)*1.5;
  g.save(); g.translate(x,y); g.rotate(a); g.scale(sc,sc);
  if(W.move==="shoot"&&hit>0) g.scale(1-.15*hit,1+.1*hit);
  blit(g,weaponSprite(name));
  if(W.move==="cast"&&(wind>.2||hit>0)){ const r=6+wind*12+hit*18, gr=g.createRadialGradient(0,-44,0,0,-44,r); gr.addColorStop(0,"rgba(255,255,255,.95)"); gr.addColorStop(.4,"rgba(120,220,255,.7)"); gr.addColorStop(1,"rgba(120,220,255,0)"); g.fillStyle=gr; circ(g,0,-44,r); g.fill(); }
  g.restore();
}
function drawSlime(g,shape,color,acc,opt={}){
  g.imageSmoothingQuality="high";
  blit(g,slimeSprite(shape,color,WEAPONS[acc]?"":acc,opt.inside||"bubbles"));
  if(WEAPONS[acc]) drawWeapon(g,acc,opt.swing,opt.t||0);
  /* without a weapon the slime stretches out a jelly fist */
  else if(opt.swing&&opt.swing.hit>0){
    const h=opt.swing.hit, reach=Math.sin(Math.min(1,(1-h)*2.2)*1.5708)*(h>.3?1:h/.3)*48, fx=-30-reach;
    g.beginPath(); g.moveTo(-24,-30); g.quadraticCurveTo(-30-reach*.5,-22,fx,-31); g.lineTo(fx,-12); g.quadraticCurveTo(-30-reach*.5,-18,-24,-10); g.closePath(); g.fillStyle=color; g.fill(); g.strokeStyle="#fff"; g.lineWidth=2.5; g.stroke();
    circ(g,fx,-21,12); g.fillStyle=color; g.fill(); g.stroke(); circ(g,fx-4,-25,3.4); g.fillStyle="#fff"; g.fill();
  }
}
/* a picture of one character for cards */
const iconCache={};
function charIcon(i,size){
  const d=Math.max(2,Math.ceil(window.devicePixelRatio||1)), key=i+":"+size; let src=iconCache[key];
  if(!src){
    const c=CHARS[i], cv=document.createElement("canvas"); cv.width=cv.height=size*d;
    const g=cv.getContext("2d"); g.scale(size*d/136,size*d/136); g.translate(70,120);
    g.fillStyle="#3a2a2a22"; oval(g,0,2,40,8); g.fill(); drawSlime(g,c[2],c[3],c[4],{inside:c[7]});
    src=iconCache[key]=cv;
  }
  const out=document.createElement("canvas"); out.width=out.height=size*d; out.style.width=out.style.height=size+"px"; out.getContext("2d").drawImage(src,0,0);
  return out;
}
