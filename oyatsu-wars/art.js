"use strict";
/* ---------- characters drawn with canvas paths; feet at (0,0), about 80 wide and 90 tall, facing left ----------
   Each look is painted once into a high resolution sprite (volume shading, textures, outline) and then reused. */
const INK="#3a2a2a";
/* colour helpers ("#rrggbb" with optional alpha) */
function rgbOf(c){ let h=c.slice(1); if(h.length<6) h=[...h].map(x=>x+x).join(""); return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)).concat(h.length>6?parseInt(h.slice(6,8),16)/255:1); }
function mix(c,to,t){ const a=rgbOf(c), b=rgbOf(to); return "rgba("+[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*t)).join(",")+","+a[3]+")"; }
const lum=c=>{ const [r,g,b]=rgbOf(c); return (r*.3+g*.59+b*.11)/255; };
const light=(c,t)=>mix(c,"#fffaf0",t), dark=(c,t)=>mix(c,"#4a1d3a",t);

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
function oval(g,x,y,rx,ry){ g.beginPath(); g.ellipse(x,y,rx,ry,0,0,7); }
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
function star(g,x,y,r,c){ path(g,Array.from({length:10},(_,i)=>{ const q=i%2?r*.45:r, a=-1.5708+i*.6283; return [x+Math.cos(a)*q,y+Math.sin(a)*q]; })); g.fillStyle=c; g.fill(); }
function curve(g,c,w,pts){ g.save(); g.strokeStyle=c; g.lineWidth=w; g.lineCap="round"; g.beginPath(); g.moveTo(pts[0],pts[1]); g.quadraticCurveTo(pts[2],pts[3],pts[4],pts[5]); g.stroke(); g.restore(); }
function strawberry(g,x,y,s){ g.beginPath(); g.moveTo(x,y+9*s); g.bezierCurveTo(x-13*s,y,x-9*s,y-10*s,x,y-7*s); g.bezierCurveTo(x+9*s,y-10*s,x+13*s,y,x,y+9*s); fs(g,"#ee3b4b"); dots(g,[[x-4*s,y-2*s],[x+4*s,y-1*s],[x,y+3*s]],1*s,"#ffe9a8"); path(g,[[x-7*s,y-8*s],[x,y-13*s],[x+7*s,y-8*s],[x,y-6*s]]); fs(g,"#4cb85c"); }

/* each shape returns where the face goes and where the top of the head is */
const SHAPES={
 mochi(g,c){ g.beginPath(); g.moveTo(-36,-6); g.bezierCurveTo(-44,-70,44,-70,36,-6); g.quadraticCurveTo(0,2,-36,-6); fs(g,c);
   dots(g,[[-24,-34],[-16,-48],[20,-40],[26,-22],[8,-50],[-28,-18]],1.8,"#ffffffcc"); curve(g,"#00000022",3,[-30,-9,0,-1,30,-9]); return [0,-30,-52]; },
 dango(g,c){ box(g,-3,-94,6,92,3); fs(g,"#c89458"); [[-18,c],[-44,"#fff3e2"],[-70,"#a9d977"]].forEach(([y,k])=>{ circ(g,0,y,17); fs(g,k); curve(g,"#ffffffaa",2.5,[-11,y-7,-8,y-13,0,y-14]); }); return [0,-46,-87]; },
 donut(g,c){ circ(g,0,-38,35); fs(g,"#e0a55c"); g.beginPath(); g.moveTo(-31,-40); g.bezierCurveTo(-31,-82,31,-82,31,-40); g.bezierCurveTo(30,-26,22,-34,20,-22); g.bezierCurveTo(18,-12,10,-14,8,-20); g.bezierCurveTo(4,-4,-14,-4,-14,-18); g.bezierCurveTo(-18,-10,-30,-18,-31,-40); g.closePath(); fs(g,c);
   [["#fff",-22,-52,.6],["#5ecbff",18,-58,-.7],["#ffe14d",-12,-66,-.2],["#7ed957",24,-42,1.2],["#fff",10,-68,.9],["#ffe14d",-25,-38,1.6]].forEach(([k,x,y,a])=>{ g.save(); g.translate(x,y); g.rotate(a); g.fillStyle=k; g.beginPath(); g.roundRect(-4,-1.5,8,3,1.5); g.fill(); g.restore(); });
   circ(g,0,-56,8); fs(g,"#9a6540"); curve(g,"#00000055",2.5,[-6,-57,0,-64,6,-57]); return [0,-30,-73]; },
 pudding(g,c){ oval(g,0,-4,44,8); fs(g,"#eef4fb"); path(g,[[-36,-5],[-24,-58],[24,-58],[36,-5]]); fs(g,c);
   g.beginPath(); g.moveTo(-25,-52); g.quadraticCurveTo(-27,-65,-18,-65); g.lineTo(18,-65); g.quadraticCurveTo(27,-65,25,-52); g.bezierCurveTo(24,-40,15,-38,14,-46); g.bezierCurveTo(10,-54,4,-48,3,-44); g.bezierCurveTo(0,-32,-10,-36,-9,-46); g.bezierCurveTo(-13,-54,-18,-42,-25,-52); fs(g,"#9a5226");
   curve(g,"#ffffff88",3,[-18,-59,-6,-62,6,-61]); return [0,-27,-63]; },
 onigiri(g,c){ g.beginPath(); g.moveTo(0,-72); g.quadraticCurveTo(12,-72,38,-18); g.quadraticCurveTo(44,-4,26,-4); g.lineTo(-26,-4); g.quadraticCurveTo(-44,-4,-38,-18); g.quadraticCurveTo(-12,-72,0,-72); fs(g,c);
   g.strokeStyle="#00000018"; g.lineWidth=2; [[-22,-30],[-14,-50],[6,-60],[20,-40],[28,-18],[-28,-16],[2,-52]].forEach(([x,y])=>{ oval(g,x,y,4,2); g.stroke(); }); g.strokeStyle=INK; g.lineWidth=3;
   box(g,-15,-22,30,18,3); fs(g,"#2c3d30"); curve(g,"#ffffff33",2,[-10,-17,-2,-19,9,-17]); return [0,-38,-70]; },
 cookie(g,c){ g.beginPath(); for(let i=0;i<=24;i++){ const a=i*.2618, r=i%2?33:35.5, x=Math.cos(a)*r, y=-38+Math.sin(a)*r; i?g.quadraticCurveTo(Math.cos(a-.13)*37,-38+Math.sin(a-.13)*37,x,y):g.moveTo(x,y); } g.closePath(); fs(g,c);
   [[-20,-56,6],[18,-54,5],[23,-21,6],[-23,-17,5],[2,-64,4],[10,-12,4]].forEach(([x,y,r])=>{ oval(g,x,y,r,r*.85); g.fillStyle="#4b2a1a"; g.fill(); g.fillStyle="#ffffff55"; circ(g,x-r*.3,y-r*.3,r*.28); g.fill(); }); dots(g,[[-27,-36],[12,-44],[-6,-14],[26,-40]],1.4,"#00000033"); return [0,-36,-72]; },
 taiyaki(g,c){ path(g,[[16,-32],[44,-60],[38,-32],[44,-6]]); fs(g,c); curve(g,"#00000033",2,[24,-34,34,-42,40,-52]); curve(g,"#00000033",2,[24,-30,34,-22,40,-14]);
   oval(g,-8,-34,35,28); fs(g,c); path(g,[[-18,-60],[-2,-72],[12,-58]]); fs(g,c); [[-2,-44],[10,-44],[4,-32],[16,-32],[-2,-20],[10,-20]].forEach(([x,y])=>curve(g,"#8a4a1888",2.5,[x-5,y-5,x+6,y,x-5,y+6])); return [-18,-36,-62]; },
 cake(g,c){ path(g,[[-34,-4],[-34,-48],[34,-58],[34,-4]]); fs(g,"#ffdc8a"); path(g,[[-34,-24],[34,-27],[34,-18],[-34,-15]]); g.fillStyle="#ff8fa3"; g.fill(); dots(g,[[-24,-19],[0,-21],[22,-22]],3,"#e8343f");
   g.beginPath(); g.moveTo(-35,-48); g.lineTo(34,-59); g.lineTo(34,-38); g.bezierCurveTo(28,-32,24,-36,22,-40); g.bezierCurveTo(18,-30,10,-32,8,-38); g.bezierCurveTo(2,-28,-6,-30,-8,-36); g.bezierCurveTo(-14,-24,-20,-28,-22,-34); g.bezierCurveTo(-26,-28,-33,-28,-35,-34); g.closePath(); fs(g,c);
   circ(g,-22,-52,6); fs(g,c); circ(g,26,-60,6); fs(g,c); strawberry(g,4,-64,1.1); return [-4,-27,-62]; },
 icecream(g,c){ path(g,[[-21,-36],[21,-36],[0,1]]); fs(g,"#e8ae5e"); g.save(); g.clip(); g.strokeStyle="#9a601f88"; g.lineWidth=1.8; for(let i=-60;i<=60;i+=11){ g.beginPath(); g.moveTo(i-30,-40); g.lineTo(i+15,5); g.moveTo(i+30,-40); g.lineTo(i-15,5); g.stroke(); } g.restore();
   g.beginPath(); g.moveTo(-25,-40); g.bezierCurveTo(-34,-84,34,-84,25,-40); g.bezierCurveTo(30,-30,18,-28,13,-35); g.bezierCurveTo(8,-26,-2,-28,-5,-34); g.bezierCurveTo(-10,-24,-18,-28,-17,-34); g.bezierCurveTo(-24,-28,-31,-32,-25,-40); fs(g,c); return [0,-51,-76]; },
 candy(g,c){ [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(s*24,-36); g.lineTo(s*46,-57); g.quadraticCurveTo(s*38,-46,s*45,-36); g.quadraticCurveTo(s*38,-26,s*46,-15); g.closePath(); fs(g,c); curve(g,"#ffffff99",2,[s*29,-37,s*36,-44,s*41,-50]); curve(g,"#00000033",2,[s*29,-35,s*36,-28,s*41,-22]); });
   circ(g,0,-36,28); fs(g,c); g.save(); g.clip(); g.strokeStyle="#ffffff55"; g.lineWidth=7; [-26,0,26].forEach(x=>{ g.beginPath(); g.moveTo(x-20,-66); g.quadraticCurveTo(x+14,-36,x-20,-6); g.stroke(); }); g.restore(); circ(g,0,-36,28); g.stroke(); return [0,-34,-64]; },
 melonpan(g,c){ oval(g,0,-12,40,11); fs(g,"#e8b965"); g.beginPath(); g.moveTo(-38,-12); g.bezierCurveTo(-40,-79,40,-79,38,-12); g.quadraticCurveTo(0,-2,-38,-12); fs(g,c);
   g.save(); g.clip(); for(let i=-60;i<=60;i+=20){ g.strokeStyle="#7a5a1055"; g.lineWidth=2.4; g.beginPath(); g.moveTo(i-30,-70); g.lineTo(i+30,0); g.moveTo(i+30,-70); g.lineTo(i-30,0); g.stroke(); g.strokeStyle="#ffffff55"; g.lineWidth=1.4; g.beginPath(); g.moveTo(i-27,-70); g.lineTo(i+33,0); g.moveTo(i+33,-70); g.lineTo(i-27,0); g.stroke(); } g.restore(); dots(g,[[-18,-50],[10,-58],[24,-36],[-28,-28],[-2,-46]],1.3,"#ffffff"); return [0,-30,-59]; },
 croissant(g,c){ g.beginPath(); g.moveTo(-44,-4); g.quadraticCurveTo(-30,-66,0,-66); g.quadraticCurveTo(30,-66,44,-4); g.quadraticCurveTo(0,-24,-44,-4); fs(g,c);
   [-22,0,22].forEach(x=>{ curve(g,"#8a4a1899",3.5,[x*.8-4,-62+Math.abs(x)*.3,x+6,-44,x*1.25,-19]); curve(g,"#fff3c0aa",2,[x*.8,-61+Math.abs(x)*.3,x+10,-44,x*1.25+4,-19]); }); return [0,-40,-66]; },
 macaron(g,c){ box(g,-34,-30,68,24,14); fs(g,c); box(g,-31,-39,62,11,5); fs(g,"#fff6ea"); box(g,-34,-66,68,30,18); fs(g,c);
   dots(g,[[-28,-38],[-18,-37],[-8,-38],[2,-37],[12,-38],[22,-37],[29,-38]],3.2,light(c,.1)); dots(g,[[-26,-28],[-14,-29],[-2,-28],[10,-29],[22,-28]],2.4,light(c,.2)); return [0,-51,-66]; },
 popcorn(g,c){ [[-19,-52],[0,-61],[19,-52],[-9,-46],[10,-46],[-26,-44],[26,-44]].forEach(([x,y],i)=>{ circ(g,x,y,i>4?9:14); fs(g,c); curve(g,"#c9902a77",2,[x-5,y+1,x,y+6,x+5,y]); });
   path(g,[[-27,-46],[27,-46],[19,-2],[-19,-2]]); fs(g,"#fff8ee"); g.save(); g.clip(); [-19,-4,11].forEach(x=>{ path(g,[[x,-47],[x+8,-47],[x+6,0],[x+1,0]]); g.fillStyle="#e8413c"; g.fill(); }); g.restore(); path(g,[[-27,-46],[27,-46],[19,-2],[-19,-2]]); g.stroke(); box(g,-30,-50,60,8,3); fs(g,"#e8413c"); return [0,-25,-72]; },
 chocolate(g,c){ box(g,-28,-70,56,66,6); fs(g,c); [-17,9].forEach(y=>[-23,3].forEach(x=>{ const yy=y-48+9; g.fillStyle="#ffffff22"; g.beginPath(); g.roundRect(x,yy,20,21,3); g.fill(); curve(g,"#ffffff66",1.8,[x+2,yy+19,x+2,yy+2,x+18,yy+2]); curve(g,"#00000055",1.8,[x+19,yy+3,x+19,yy+19,x+3,yy+20]); }));
   box(g,-30,-24,60,21,3); fs(g,"#dfe2ee"); path(g,[[-30,-24],[-20,-30],[-8,-24],[6,-31],[18,-24],[30,-29],[30,-24]]); fs(g,"#dfe2ee"); box(g,-20,-18,40,9,3); fs(g,"#d9453f"); return [0,-47,-70]; },
 cupcake(g,c){ [[-17,-41,17],[17,-41,17],[-8,-54,17],[9,-55,16],[0,-64,13]].forEach(([x,y,r])=>{ circ(g,x,y,r); fs(g,c); }); curve(g,"#00000033",2.5,[-20,-48,0,-38,20,-49]); dots(g,[[-27,-44],[14,-66],[27,-42],[-6,-70]],2.2,"#ff5d8f"); dots(g,[[6,-70],[-16,-65],[24,-55]],2.2,"#5ecbff");
   path(g,[[-30,-35],[30,-35],[22,-2],[-22,-2]]); fs(g,"#e07a5f"); [-18,-6,6,18].forEach(x=>curve(g,"#00000044",2,[x,-33,x*.9,-18,x*.78,-4])); return [0,-49,-76]; },
 parfait(g,c){ oval(g,0,-3,19,5); fs(g,"#dff4ff"); box(g,-4,-17,8,13,2); fs(g,"#dff4ff"); path(g,[[-25,-57],[25,-57],[9,-15],[-9,-15]]); fs(g,"#dff4ffd0");
   g.save(); g.clip(); [["#fff3d6",-57,11],[c,-46,14],["#ff8fa3",-32,8],["#a8743f",-24,10]].forEach(([k,y,h])=>{ g.fillStyle=k; g.fillRect(-30,y,60,h); }); g.fillStyle="#ffffff66"; path(g,[[-17,-56],[-11,-56],[-3,-16],[-7,-16]]); g.fill(); g.restore();
   circ(g,0,-63,19); fs(g,c); box(g,13,-90,5,26,2); g.save(); g.fillStyle="#d9a05a"; g.fill(); g.stroke(); g.restore(); strawberry(g,-13,-77,.7); return [0,-60,-81]; },
 senbei(g,c){ circ(g,0,-37,34); fs(g,c); circ(g,0,-37,27); g.strokeStyle="#00000022"; g.lineWidth=2; g.stroke(); g.strokeStyle=INK; g.lineWidth=3;
   [[-18,-53],[15,-57],[22,-23],[-23,-24],[3,-13],[-2,-64],[26,-42]].forEach(([x,y],i)=>{ g.save(); g.translate(x,y); g.rotate(i); g.fillStyle="#6a3a1088"; g.beginPath(); g.ellipse(0,0,4.5,2.2,0,0,7); g.fill(); g.restore(); }); box(g,-13,-24,26,21,3); fs(g,"#2c3d30"); return [0,-42,-71]; },
 daifuku(g,c){ oval(g,0,-30,38,29); fs(g,c); dots(g,[[-24,-28],[18,-48],[28,-30],[-6,-54],[12,-8]],1.6,"#ffffff"); curve(g,"#00000022",3,[-28,-12,0,-2,28,-12]); return [0,-28,-59]; },
 takoyaki(g,c){ circ(g,0,-36,32); fs(g,c); g.beginPath(); g.moveTo(-31,-44); g.bezierCurveTo(-24,-34,-14,-34,-10,-42); g.bezierCurveTo(-4,-52,2,-50,3,-40); g.bezierCurveTo(6,-30,16,-34,16,-44); g.bezierCurveTo(20,-50,26,-36,31,-44); g.arc(0,-36,32,-.25,3.4,true); fs(g,"#7a3f1c");
   curve(g,"#fff3d0",3,[-22,-54,-10,-42,0,-56]); curve(g,"#fff3d0",3,[0,-56,10,-44,22,-54]); [[-9,-62],[10,-61],[1,-55],[-18,-48],[20,-46]].forEach(([x,y],i)=>{ g.save(); g.translate(x,y); g.rotate(i*1.3); g.fillStyle="#4fbf4f"; g.fillRect(-3,-2,6,4); g.restore(); }); return [0,-26,-68]; },
 crepe(g,c){ [[-16,-52],[0,-61],[16,-52]].forEach(([x,y])=>{ circ(g,x,y,13); fs(g,"#fffdf6"); }); strawberry(g,-10,-66,.85); strawberry(g,12,-68,.8); path(g,[[-29,-48],[29,-48],[2,1]]); fs(g,c);
   dots(g,[[-16,-42],[14,-40],[4,-16],[-6,-22]],2,"#a8641f66"); path(g,[[-18,-28],[20,-32],[2,1]]); fs(g,"#ff9ec4"); return [0,-39,-73]; },
 watermelon(g,c){ circ(g,0,-40,36); fs(g,c); g.save(); g.clip(); [-22,0,22].forEach(x=>{ g.strokeStyle="#0f4a26"; g.lineWidth=7; g.beginPath(); g.moveTo(x*.6,-78); for(let k=1;k<=7;k++){ const t=k/7; g.lineTo(x*(.6+Math.sin(t*3.14)*.75)+(k%2?3:-3),-78+t*76); } g.stroke(); }); g.fillStyle="#ffffff33"; g.beginPath(); g.ellipse(-16,-62,10,6,-.6,0,7); g.fill(); g.restore(); circ(g,0,-40,36); g.stroke();
   curve(g,"#4a7a2a",4,[0,-76,2,-86,10,-84]); return [0,-38,-76]; },
 banana(g,c){ g.beginPath(); g.moveTo(8,-82); g.quadraticCurveTo(48,-40,14,-4); g.quadraticCurveTo(-4,4,-30,-10); g.quadraticCurveTo(8,-30,-4,-78); g.closePath(); fs(g,c); curve(g,"#b8860b66",2.5,[16,-72,40,-40,16,-9]); box(g,3,-88,9,9,2); fs(g,"#8a7a3a"); dots(g,[[-24,-10]],4,"#6a4a1a"); dots(g,[[18,-22],[10,-64]],1.6,"#7a5a1a88"); return [10,-42,-86]; },
 apple(g,c){ box(g,-3,-20,6,22,2); fs(g,"#d9a866"); g.beginPath(); g.moveTo(0,-68); g.bezierCurveTo(30,-84,42,-48,26,-26); g.bezierCurveTo(16,-10,6,-14,0,-18); g.bezierCurveTo(-6,-14,-16,-10,-26,-26); g.bezierCurveTo(-42,-48,-30,-84,0,-68); fs(g,c);
   g.fillStyle="#ffffffaa"; g.beginPath(); g.ellipse(-18,-56,4,10,.5,0,7); g.fill(); curve(g,"#6a4a1a",3.5,[0,-68,0,-76,4,-80]); g.beginPath(); g.ellipse(12,-77,10,5,-.4,0,7); fs(g,"#4cb85c"); return [0,-42,-76]; },
 marshmallow(g,c){ box(g,-29,-65,58,61,23); fs(g,c); curve(g,"#00000018",4,[-24,-16,0,-4,24,-16]); dots(g,[[-18,-52],[18,-20],[14,-56]],1.8,"#ffffff"); return [0,-36,-65]; },
 germ(g,c){ for(let i=0;i<9;i++){ const a=i*.698+.2; path(g,[[Math.cos(a-.24)*27,-32+Math.sin(a-.24)*27],[Math.cos(a)*43,-32+Math.sin(a)*43],[Math.cos(a+.24)*27,-32+Math.sin(a+.24)*27]]); fs(g,c); } circ(g,0,-32,29); fs(g,c);
   dots(g,[[14,-48],[20,-22],[-18,-14]],4,"#00000033"); return [0,-34,-62]; },
 mold(g,c){ [[-24,-22,17],[24,-22,17],[-16,-47,18],[16,-47,18],[0,-58,13],[0,-30,29]].forEach(([x,y,r])=>{ circ(g,x,y,r); fs(g,c); }); dots(g,[[-19,-52],[17,-46],[26,-20],[-28,-24],[2,-62]],3.5,"#ffffff55"); dots(g,[[10,-58],[-10,-12],[22,-36]],2.5,"#00000044");
   [[-12,-70,-18,-82],[6,-72,8,-86],[24,-60,34,-70]].forEach(([x,y,x2,y2])=>{ curve(g,INK,2,[x,y,x,y2,x2,y2]); circ(g,x2,y2,3.5); fs(g,c); }); return [0,-30,-66]; },
 bug(g,c){ [-20,0,20].forEach(x=>{ curve(g,INK,4,[x+8,-18,x-4,-14,x-6,0]); }); oval(g,11,-30,31,23); fs(g,c); curve(g,"#00000044",2.5,[10,-52,4,-30,10,-9]); curve(g,"#00000044",2.5,[24,-49,20,-30,24,-12]); dots(g,[[22,-40],[32,-26]],3,"#00000044"); circ(g,-20,-36,20); fs(g,c);
   curve(g,INK,3,[-28,-52,-40,-62,-38,-72]); curve(g,INK,3,[-16,-55,-18,-68,-10,-74]); dots(g,[[-38,-72],[-10,-74]],3.5,INK); return [-21,-36,-56]; },
 virus(g,c){ for(let i=0;i<10;i++){ const a=i*.628, x=Math.cos(a)*40, y=-42+Math.sin(a)*40; g.lineWidth=6; g.beginPath(); g.moveTo(Math.cos(a)*24,-42+Math.sin(a)*24); g.lineTo(x,y); g.stroke(); g.lineWidth=3; circ(g,x,y,6); fs(g,c); } circ(g,0,-42,29); fs(g,c); dots(g,[[-16,-58],[18,-54],[14,-22],[-20,-28]],3.5,"#ffffff44"); return [0,-42,-86]; },
 blob(g,c){ g.beginPath(); g.moveTo(-46,-2); g.quadraticCurveTo(-30,-18,-30,-34); g.bezierCurveTo(-30,-74,30,-74,30,-34); g.quadraticCurveTo(30,-18,46,-2); g.quadraticCurveTo(30,4,18,-2); g.quadraticCurveTo(8,6,-4,-1); g.quadraticCurveTo(-24,5,-46,-2); g.closePath(); fs(g,c);
   [[16,-52,6],[22,-20,4],[-20,-14,5]].forEach(([x,y,r])=>{ circ(g,x,y,r); g.fillStyle="#ffffff55"; g.fill(); }); return [0,-34,-62]; },
 boss(g,c){ [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(s*30,-60); g.quadraticCurveTo(s*52,-70,s*46,-96); g.quadraticCurveTo(s*30,-76,s*12,-70); g.closePath(); fs(g,"#f4ead2"); curve(g,"#8a7a5a",2,[s*34,-74,s*40,-70,s*44,-76]); });
   box(g,-39,-72,78,68,30); fs(g,c); oval(g,4,-18,22,13); g.fillStyle="#ffffff22"; g.fill(); path(g,[[-19,-70],[-22,-91],[-10,-79],[0,-95],[10,-79],[22,-91],[19,-70]]); fs(g,"#ffd34d"); dots(g,[[-12,-75],[12,-75]],2.6,"#5ecbff"); dots(g,[[0,-78]],3.4,"#e8343f"); return [0,-42,-92]; }
};
const ACC={
 helmet(g,t){ g.beginPath(); g.arc(0,t+12,23,3.14,6.28); g.closePath(); fs(g,"#9aa9c2"); box(g,-27,t+10,54,7,3); fs(g,"#6b7690"); box(g,-4,t-17,8,9,2); fs(g,"#d9453f"); dots(g,[[-18,t+13.5],[0,t+13.5],[18,t+13.5]],1.6,"#ffe9a8"); },
 sword(g){ g.save(); g.translate(-38,-30); g.rotate(-.6); path(g,[[-4,-4],[-4,-38],[0,-46],[4,-38],[4,-4]]); fs(g,"#e4ecf6"); curve(g,"#8d99ae",1.6,[0,-40,0,-20,0,-7]); box(g,-11,-5,22,6,2); fs(g,"#e8b63a"); box(g,-3,1,6,11,2); fs(g,"#8a5a3c"); circ(g,0,14,3.5); fs(g,"#e8b63a"); g.restore(); },
 shield(g){ g.beginPath(); g.moveTo(-50,-50); g.quadraticCurveTo(-36,-44,-22,-50); g.quadraticCurveTo(-20,-22,-36,-10); g.quadraticCurveTo(-52,-22,-50,-50); fs(g,"#e8b63a"); g.beginPath(); g.moveTo(-45,-44); g.quadraticCurveTo(-36,-40,-27,-44); g.quadraticCurveTo(-26,-25,-36,-17); g.quadraticCurveTo(-46,-25,-45,-44); fs(g,"#4b79d8"); star(g,-36,-32,7,"#fff3a8"); },
 bow(g){ curve(g,INK,9,[-35,-57,-70,-34,-35,-11]); curve(g,"#b0743f",5,[-35,-57,-70,-34,-35,-11]); g.lineWidth=1.6; g.beginPath(); g.moveTo(-35,-57); g.lineTo(-22,-34); g.lineTo(-35,-11); g.stroke(); g.lineWidth=3; box(g,-60,-36,40,4,2); fs(g,"#d9a866"); path(g,[[-70,-34],[-58,-40],[-58,-28]]); fs(g,"#dfe6ee"); path(g,[[-24,-34],[-16,-40],[-18,-34],[-16,-28]]); fs(g,"#ff6b6b"); },
 wizard(g,t){ path(g,[[-26,t+10],[-4,t-22],[14,t-31],[12,t-22],[25,t+10]]); fs(g,"#6a48c0"); oval(g,0,t+11,35,7); fs(g,"#5b3fa8"); box(g,-22,t+2,44,7,3); fs(g,"#ffd34d"); star(g,1,t-10,7,"#fff3a8"); },
 crown(g,t){ path(g,[[-19,t+8],[-23,t-15],[-10,t-4],[0,t-21],[10,t-4],[23,t-15],[19,t+8]]); fs(g,"#ffd34d"); box(g,-20,t+3,40,7,2); fs(g,"#f0b429"); circ(g,0,t-2,4.5); fs(g,"#e8413c"); dots(g,[[-12,t+6.5],[12,t+6.5]],2.4,"#5ecbff"); dots(g,[[-23,t-15],[0,t-21],[23,t-15]],3,"#fff3a8"); },
 wings(g){ [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(s*28,-46); g.bezierCurveTo(s*48,-84,s*76,-68,s*60,-52); g.quadraticCurveTo(s*72,-44,s*56,-38); g.quadraticCurveTo(s*62,-26,s*44,-30); g.quadraticCurveTo(s*38,-22,s*28,-30); g.closePath(); fs(g,"#f4f8ff"); curve(g,"#9ab4e0",2,[s*34,-46,s*48,-58,s*58,-54]); curve(g,"#9ab4e0",2,[s*34,-38,s*46,-42,s*54,-39]); }); },
 ribbon(g,t){ [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(2,t+5); g.bezierCurveTo(2+s*14,t-16,2+s*30,t-4,2+s*22,t+12); g.quadraticCurveTo(2+s*10,t+16,2,t+7); fs(g,"#ff5d8f"); curve(g,"#b8285a",1.8,[2+s*5,t+5,2+s*11,t+3,2+s*16,t+4]); }); circ(g,2,t+5,5.5); fs(g,"#ff7aa8"); },
 cape(g){ g.beginPath(); g.moveTo(14,-58); g.quadraticCurveTo(46,-44,54,-4); g.quadraticCurveTo(44,-14,38,-4); g.quadraticCurveTo(30,-16,20,-4); g.closePath(); fs(g,"#d9453f"); curve(g,"#8a1f2a",2,[28,-46,38,-30,42,-12]); },
 spear(g){ box(g,-60,-34,64,5,2); fs(g,"#a8743f"); path(g,[[-56,-42],[-76,-31.5],[-56,-21],[-60,-31.5]]); fs(g,"#e4ecf6"); path(g,[[-54,-30],[-48,-18],[-44,-30]]); fs(g,"#e8413c"); },
 hammer(g){ g.save(); g.translate(-40,-28); g.rotate(-.25); box(g,-3,-30,7,46,2); fs(g,"#a8743f"); box(g,-18,-44,36,21,5); fs(g,"#9aa9c2"); box(g,-20,-42,7,17,3); fs(g,"#6b7690"); box(g,13,-42,7,17,3); fs(g,"#6b7690"); g.restore(); },
 band(g,t){ box(g,-25,t+6,50,10,4); fs(g,"#e8413c"); path(g,[[22,t+9],[44,t],[40,t+10]]); fs(g,"#e8413c"); path(g,[[22,t+12],[40,t+22],[34,t+10]]); fs(g,"#e8413c"); circ(g,0,t+11,3.5); g.fillStyle="#fff"; g.fill(); },
 ninja(g,t){ box(g,-27,t+4,54,13,4); fs(g,"#3b4a70"); path(g,[[24,t+8],[48,t-2],[40,t+9]]); fs(g,"#3b4a70"); path(g,[[24,t+13],[46,t+22],[36,t+10]]); fs(g,"#3b4a70"); box(g,-10,t+6,20,9,2); fs(g,"#dfe6ee"); curve(g,"#6b7690",1.6,[-5,t+11,0,t+7,5,t+11]); },
 chef(g,t){ [[-12,t-12],[0,t-19],[12,t-12]].forEach(([x,y])=>{ circ(g,x,y,12); fs(g,"#fffdf6"); }); box(g,-18,t-9,36,16,3); fs(g,"#fffdf6"); [-9,0,9].forEach(x=>curve(g,"#00000033",1.6,[x,t-6,x,t,x,t+4])); },
 horns(g,t){ [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(s*21,t+12); g.quadraticCurveTo(s*38,t,s*31,t-19); g.quadraticCurveTo(s*22,t-2,s*6,t+3); g.closePath(); fs(g,"#f4ead2"); curve(g,"#b8a070",1.8,[s*20,t-1,s*26,t+1,s*29,t-4]); }); },
 halo(g,t){ g.strokeStyle=INK; g.lineWidth=9; oval(g,0,t-13,20,6.5); g.stroke(); g.strokeStyle="#ffd34d"; g.lineWidth=5; g.stroke(); g.strokeStyle=INK; g.lineWidth=3; star(g,23,t-22,5,"#fff3a8"); },
 staff(g){ box(g,-43,-60,6,58,2); fs(g,"#a8743f"); path(g,[[-52,-60],[-40,-52],[-28,-60],[-40,-56]]); fs(g,"#e8b63a"); circ(g,-40,-66,11); fs(g,"#5ecbff"); star(g,-43,-69,4,"#ffffff"); },
 drum(g){ box(g,-54,-31,29,26,5); fs(g,"#e8413c"); [-48,-40,-32].forEach(x=>curve(g,"#ffd34d",2,[x,-28,x+4,-18,x+8,-8])); oval(g,-39.5,-31,14.5,5.5); fs(g,"#fff1d0"); curve(g,"#a8743f",3.5,[-52,-46,-46,-40,-40,-33]); dots(g,[[-52,-46]],4,"#fff1d0"); }
};
/* what makes each boss its own character */
const BOSSFX={
 "#3f8f5a":g=>{ dots(g,[[-28,-60],[30,-52],[26,-18],[-30,-24]],6,"#9fdc7a99"); [-1,1].forEach(s=>{ oval(g,s*36,-38,13,8); fs(g,"#ffd34d"); }); },
 "#a3562f":g=>{ path(g,[[-38,-44],[-76,-30],[-38,-18]]); fs(g,"#c7cfdc"); [-66,-56,-46].forEach(x=>curve(g,"#5a6478",2.5,[x,-35,x+5,-31,x+7,-24])); },
 "#4f8fd6":g=>{ [[-42,-20,-58,-44],[40,-24,56,-52],[30,-64,42,-84]].forEach(([x,y,x2,y2])=>{ path(g,[[x-7,y],[x2,y2],[x+7,y+3]]); fs(g,"#cfefff"); }); },
 "#2b1d3f":g=>{ star(g,-30,-56,6,"#ff5d8f"); star(g,32,-20,5,"#ffd34d"); curve(g,"#ffd34d",4,[-34,-14,0,0,34,-14]); dots(g,[[0,-8]],5.5,"#e8343f"); }
};
const BOSSBACK={ "#2b1d3f":g=>{ g.beginPath(); g.moveTo(-30,-66); g.quadraticCurveTo(-60,-40,-60,-2); g.lineTo(60,-2); g.quadraticCurveTo(60,-40,30,-66); g.closePath(); fs(g,"#b8283f"); } };
/* faces: hero faces vary a little by look, enemies scowl */
function face(g,x,y,enemy,body,style){
  const night=lum(body)<.38;
  if(enemy){
    [-11,11].forEach(dx=>{ oval(g,x+dx-3,y,7,6); g.fillStyle=night?"#ffe14d":"#fff8d0"; g.fill(); g.lineWidth=2; g.stroke(); circ(g,x+dx-4.5,y+1,3.2); g.fillStyle=night?"#d01030":INK; g.fill(); circ(g,x+dx-5.5,y,1); g.fillStyle="#fff"; g.fill(); });
    g.lineWidth=4; g.lineCap="round"; g.beginPath(); g.moveTo(x-23,y-13); g.lineTo(x-9,y-6); g.moveTo(x+17,y-13); g.lineTo(x+3,y-6); g.stroke(); g.lineWidth=2.4;
    path(g,[[x-15,y+9],[x+9,y+9],[x+4,y+18],[x-10,y+18]]); g.fillStyle="#5a0f2a"; g.fill(); g.stroke(); g.fillStyle="#fff"; [[-13,-8],[-6,-1],[1,6]].forEach(([a,b])=>{ path(g,[[x+a,y+9],[x+b,y+9],[x+(a+b)/2,y+14]]); g.fill(); });
    g.lineWidth=3; return;
  }
  const eye=(ex,ey)=>{
    if(night){ oval(g,ex,ey,7,7.5); g.fillStyle="#fff"; g.fill(); g.lineWidth=2; g.stroke(); g.lineWidth=3; }
    oval(g,ex-(night?1:0),ey,4.6,night?5:6); g.fillStyle="#2a1a22"; g.fill();
    g.fillStyle="#8a5a7a"; g.beginPath(); g.ellipse(ex-(night?1:0),ey+2.6,3,2,0,0,7); g.fill();
    g.fillStyle="#fff"; circ(g,ex-2,ey-2.4,2.1); g.fill(); circ(g,ex+1.6,ey+2,1); g.fill();
  };
  const arc=(ex,ey,up)=>{ g.lineWidth=5.5; g.strokeStyle=night?"#fff":"#fff9"; const draw=()=>{ g.beginPath(); up?g.arc(ex,ey+3,5.5,3.5,5.9):g.arc(ex,ey-3,5.5,.35,2.8); g.stroke(); }; draw(); g.lineWidth=3; g.strokeStyle=INK; draw(); };
  if(style===1){ arc(x-14,y,true); arc(x+8,y,true); }
  else if(style===2){ eye(x-14,y); arc(x+8,y,true); }
  else { eye(x-14,y); eye(x+8,y); }
  if(style===3){ g.lineWidth=3; g.strokeStyle=night?"#fff":INK; g.beginPath(); g.moveTo(x-21,y-11); g.lineTo(x-9,y-8); g.moveTo(x+15,y-11); g.lineTo(x+3,y-8); g.stroke(); g.strokeStyle=INK; }
  g.fillStyle="#ff5d7a66"; [x-23,x+17].forEach(cx=>{ g.beginPath(); g.ellipse(cx,y+8,6,3.6,0,0,7); g.fill(); });
  g.lineWidth=2.6; g.strokeStyle=night?"#fff":INK;
  if(style===4){ g.beginPath(); g.moveTo(x-9,y+8); g.quadraticCurveTo(x-6,y+13,x-3,y+8); g.quadraticCurveTo(x,y+13,x+3,y+8); g.stroke(); }
  else if(style===0||style===2){ g.beginPath(); g.moveTo(x-10,y+7); g.quadraticCurveTo(x-3,y+21,x+4,y+7); g.closePath(); g.fillStyle="#8a1f3a"; g.fill(); g.strokeStyle=INK; g.stroke(); g.fillStyle="#ff8a9a"; g.beginPath(); g.ellipse(x-3,y+12,3.4,2,0,0,7); g.fill(); }
  else { g.beginPath(); g.arc(x-3,y+7,5.5,.3,2.84); g.stroke(); }
  g.strokeStyle=INK; g.lineWidth=3;
}
const NOFEET=["bug","blob","virus","pudding","dango","apple","parfait"];
const NOARMS=["sword","shield","bow","spear","hammer","staff","drum","wings"];
function paintCreature(g,shape,color,acc,enemy){
  g.strokeStyle=INK; g.lineWidth=3; g.lineJoin="round"; g.lineCap="round";
  if(BOSSBACK[color]&&shape==="boss") BOSSBACK[color](g);
  if(acc==="wings"||acc==="cape") ACC[acc](g);
  const paw=enemy?color:(lum(color)>.82?"#ffe0b8":color);
  if(!NOFEET.includes(shape)) [-14,14].forEach(x=>{ g.beginPath(); g.ellipse(x-2,0,10,6.5,0,0,7); fs(g,paw); });
  const [fx,fy,top]=SHAPES[shape](g,color);
  if(shape==="boss"&&BOSSFX[color]) BOSSFX[color](g);
  /* little hands */
  if(!enemy&&!NOARMS.includes(acc)&&!["candy","banana","dango","croissant","bug"].includes(shape)){ const w=["icecream","crepe","parfait","apple"].includes(shape)?22:34;
    [[-w,-.7],[w,.7]].forEach(([x,a])=>{ g.beginPath(); g.ellipse(x,-20,6,9,a,0,7); fs(g,paw); }); }
  const style=enemy?0:[...shape+color+acc].reduce((n,ch)=>n+ch.charCodeAt(0),0)%6;
  g.save(); g.translate(fx,fy); const fz={banana:.66,dango:.62,parfait:.72,icecream:.85,crepe:.85}[shape]||1; g.scale(fz,fz);
  face(g,0,0,enemy,["onigiri","senbei","cake"].includes(shape)?"#ffffff":color,style); g.restore();
  if(acc&&acc!=="wings"&&acc!=="cape") ACC[acc](g,top);
}
/* ---------- sprite cache ---------- */
const SPR={x:90,y:130,w:180,h:148,s:3}, sprites={};
function sprite(shape,color,acc,enemy){
  const key=[shape,color,acc,enemy?1:0].join();
  if(sprites[key]) return sprites[key];
  const mk=()=>{ const cv=document.createElement("canvas"); cv.width=SPR.w*SPR.s; cv.height=SPR.h*SPR.s; return cv; };
  const body=mk(), bg=body.getContext("2d"); bg.setTransform(SPR.s,0,0,SPR.s,SPR.x*SPR.s,SPR.y*SPR.s); track(bg); paintCreature(bg,shape,color,acc,enemy);
  /* sticker-like outline: the silhouette, drawn a little way out in every direction */
  const sil=mk(), sg=sil.getContext("2d"); sg.drawImage(body,0,0); sg.globalCompositeOperation="source-in"; sg.fillStyle=enemy?"#24102e":"#4a2a28"; sg.fillRect(0,0,sil.width,sil.height);
  const out=mk(), og=out.getContext("2d");
  for(let i=0;i<12;i++){ const a=i*.5236; og.drawImage(sil,Math.cos(a)*1.7*SPR.s,Math.sin(a)*1.7*SPR.s); }
  og.drawImage(body,0,0);
  return sprites[key]=out;
}
function drawCreature(g,shape,color,acc,enemy){
  g.imageSmoothingQuality="high";
  g.drawImage(sprite(shape,color,acc,enemy),-SPR.x,-SPR.y,SPR.w,SPR.h);
}
/* a picture of one character for cards */
const iconCache={};
function charIcon(i,size){
  const d=Math.max(2,Math.ceil(window.devicePixelRatio||1)), key=i+":"+size; let src=iconCache[key];
  if(!src){
    const c=CHARS[i], cv=document.createElement("canvas"); cv.width=cv.height=size*d;
    const g=cv.getContext("2d"); g.scale(size*d/132,size*d/132); g.translate(67,116);
    g.fillStyle="#3a2a2a22"; oval(g,0,2,38,8); g.fill(); drawCreature(g,c[2],c[3],c[4],false);
    src=iconCache[key]=cv;
  }
  const out=document.createElement("canvas"); out.width=out.height=size*d; out.style.width=out.style.height=size+"px"; out.getContext("2d").drawImage(src,0,0);
  return out;
}
