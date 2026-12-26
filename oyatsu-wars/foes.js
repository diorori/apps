"use strict";
/* ---------- the enemies: wild animals and cursed dolls. Facing left, feet at (0,0). ----------
   body(): the whole creature. legs(): drawn every frame so that they can step. */
/* mean eyes, shared */
function meanEyes(g,x,y,gap,s=1,iris="#d01030"){
  [-1,1].forEach(k=>{ const ex=x+k*gap; oval(g,ex,y,6.5*s,5.5*s); g.fillStyle="#fff6c0"; g.fill(); g.lineWidth=2; g.strokeStyle=INK; g.stroke(); circ(g,ex-1.6*s,y+1*s,3.2*s); g.fillStyle=iris; g.fill(); circ(g,ex-2.6*s,y,1.1*s); g.fillStyle="#fff"; g.fill(); });
  g.lineWidth=3.6*s; g.lineCap="round"; g.beginPath(); g.moveTo(x-gap-9*s,y-11*s); g.lineTo(x-gap+6*s,y-5*s); g.moveTo(x+gap+9*s,y-11*s); g.lineTo(x+gap-6*s,y-5*s); g.stroke(); g.lineWidth=3;
}
function fangs(g,x,y,w,h=7){ path(g,[[x-w,y],[x+w,y],[x+w*.55,y+h*1.4],[x-w*.55,y+h*1.4]]); g.fillStyle="#5a0f2a"; g.fill(); g.lineWidth=2; g.stroke(); g.fillStyle="#fff"; [[-.95,-.4],[-.2,.35],[.55,1]].forEach(([a,b])=>{ path(g,[[x+w*a,y],[x+w*b,y],[x+w*(a+b)/2,y+h*.75]]); g.fill(); }); g.lineWidth=3; }
function buttonEye(g,x,y,r,c="#2a1a30"){ circ(g,x,y,r); fs(g,c); dots(g,[[x-r*.35,y-r*.2],[x+r*.35,y+r*.2]],r*.16,"#fff"); }
function stitch(g,x1,y1,x2,y2){ g.save(); g.strokeStyle="#3a2a2a"; g.lineWidth=1.8; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); const n=Math.max(2,Math.round(Math.hypot(x2-x1,y2-y1)/7)), a=Math.atan2(y2-y1,x2-x1)+1.5708; for(let i=1;i<n;i++){ const x=x1+(x2-x1)*i/n, y=y1+(y2-y1)*i/n; g.moveTo(x-Math.cos(a)*3.5,y-Math.sin(a)*3.5); g.lineTo(x+Math.cos(a)*3.5,y+Math.sin(a)*3.5); } g.stroke(); g.restore(); }
/* stepping legs: list of [x, phase] */
function legs(g,list,c,t,w=8,len=14,hoof){
  list.forEach(([x,p])=>{ const s=Math.sin(t+p), lift=Math.max(0,s)*5, dx=Math.cos(t+p)*6; g.save(); g.lineCap="round"; g.strokeStyle=INK; g.lineWidth=w+4.5; g.beginPath(); g.moveTo(x,-len-4); g.lineTo(x+dx,-3-lift); g.stroke(); g.strokeStyle=c; g.lineWidth=w; g.stroke(); if(hoof){ circ(g,x+dx,-3-lift,w*.55); g.fillStyle=hoof; g.fill(); } g.restore(); });
}
const KINDS={
 rat:{legs:(g,c,t)=>legs(g,[[-18,0],[-6,3.14],[10,1.6],[20,4.7]],c,t,7,10,"#ffb6c0"),
  body(g,c){ curve(g,INK,8,[26,-18,56,-6,50,-40]); curve(g,"#ff9fb0",4.5,[26,-18,56,-6,50,-40]);
   oval(g,8,-27,30,21); fs(g,c); [[-24,-54,13],[2,-56,13]].forEach(([x,y,r])=>{ circ(g,x,y,r); fs(g,c); circ(g,x,y,r*.6); fs(g,"#ffb6c0"); });
   g.beginPath(); g.moveTo(-44,-24); g.quadraticCurveTo(-28,-54,2,-44); g.quadraticCurveTo(12,-20,-8,-14); g.quadraticCurveTo(-30,-12,-44,-24); fs(g,c); circ(g,-44,-25,4.5); fs(g,"#ff7a90");
   meanEyes(g,-20,-35,9,.9); [[-4],[2]].forEach(([d])=>curve(g,INK,1.5,[-34,-22+d,-46,-18+d,-54,-16+d*2])); path(g,[[-31,-19],[-27,-9],[-23,-18]]); g.fillStyle="#fff"; g.fill(); g.stroke(); }},
 teddy:{legs:(g,c,t)=>legs(g,[[-15,0],[15,3.14]],c,t,17,12),
  body(g,c){ [[-27,-70,11],[25,-70,11]].forEach(([x,y,r])=>{ circ(g,x,y,r); fs(g,c); circ(g,x,y,5.5); fs(g,"#f0d8b0"); }); oval(g,2,-26,27,23); fs(g,c); oval(g,0,-22,15,13); fs(g,"#f0d8b0"); stitch(g,-2,-34,4,-9);
   circ(g,-1,-55,27); fs(g,c); oval(g,-7,-45,13,9); fs(g,"#f0d8b0"); oval(g,-10,-50,5,3.5); fs(g,"#3a2030"); buttonEye(g,-15,-61,6.5); g.lineWidth=3; g.beginPath(); g.moveTo(6,-66); g.lineTo(16,-56); g.moveTo(16,-66); g.lineTo(6,-56); g.stroke(); stitch(g,-14,-40,0,-38); stitch(g,8,-80,18,-66);
   [[-27,-28],[29,-28]].forEach(([x,y])=>{ oval(g,x,y,8,13,x<0?.6:-.6); fs(g,c); }); path(g,[[16,-24],[26,-20],[23,-10],[13,-14]]); fs(g,"#c96a78"); }},
 fox:{legs:(g,c,t)=>legs(g,[[-18,0],[-4,3.14],[14,1.6],[26,4.7]],c,t,8,16,"#4a2a1a"),
  body(g,c){ g.beginPath(); g.moveTo(22,-32); g.bezierCurveTo(50,-72,74,-48,60,-24); g.bezierCurveTo(52,-10,34,-18,24,-24); fs(g,c); g.beginPath(); g.moveTo(58,-53); g.bezierCurveTo(70,-45,68,-34,60,-24); g.quadraticCurveTo(56,-38,48,-42); g.closePath(); fs(g,"#fff6e8");
   oval(g,8,-30,28,18); fs(g,c); [[-34,-1],[-6,1]].forEach(([x,s])=>{ path(g,[[x-9,-52],[x+s*5,-78],[x+12,-54]]); fs(g,c); path(g,[[x-3,-57],[x+s*4,-70],[x+6,-58]]); g.fillStyle="#3a1a20"; g.fill(); });
   g.beginPath(); g.moveTo(-50,-30); g.quadraticCurveTo(-36,-40,-36,-52); g.quadraticCurveTo(-18,-70,2,-52); g.quadraticCurveTo(12,-34,-6,-24); g.quadraticCurveTo(-30,-16,-50,-30); fs(g,c); g.beginPath(); g.moveTo(-50,-30); g.quadraticCurveTo(-30,-34,-20,-40); g.quadraticCurveTo(-12,-28,-6,-24); g.quadraticCurveTo(-30,-16,-50,-30); g.fillStyle="#fff6e8"; g.fill(); g.stroke(); circ(g,-50,-31,4.5); fs(g,"#3a1a20");
   meanEyes(g,-19,-47,9,.85,"#b86000"); fangs(g,-32,-27,8,6); }},
 crow:{float:true,
  body(g,c){ path(g,[[24,-34],[58,-22],[50,-34],[62,-42],[26,-48]]); fs(g,c); oval(g,6,-42,27,21,-.2); fs(g,c);
   circ(g,-13,-58,21); fs(g,c); path(g,[[-28,-62],[-56,-52],[-28,-46]]); fs(g,"#ffb020"); curve(g,"#8a5a00",2,[-30,-54,-40,-52,-52,-52]); path(g,[[-12,-77],[-2,-92],[0,-76],[14,-84],[6,-68]]); fs(g,c);
   meanEyes(g,-15,-62,8,.8); curve(g,"#ffffff55",3,[0,-52,14,-56,24,-46]); [[-6,0],[10,0]].forEach(([x])=>{ curve(g,INK,3.5,[x,-23,x-2,-16,x-7,-13]); curve(g,INK,3.5,[x,-22,x+1,-15,x+4,-12]); }); },
  wings(g,c,t){ const f=Math.sin(t*1.6); g.save(); g.translate(8,-46); g.rotate(-.35+f*.75); g.beginPath(); g.moveTo(-6,4); g.quadraticCurveTo(8,-34,44,-34); g.lineTo(34,-24); g.lineTo(44,-18); g.lineTo(30,-12); g.lineTo(36,-4); g.quadraticCurveTo(16,8,-6,4); g.closePath(); g.fillStyle=c; g.fill(); g.strokeStyle=INK; g.lineWidth=3; g.stroke(); curve(g,"#ffffff44",2.5,[2,-6,14,-24,36,-30]); g.restore(); }},
 ragdoll:{legs:(g,c,t)=>legs(g,[[-12,0],[13,3.14]],"#f0d0b8",t,10,14,"#5a3a8a"),
  body(g,c){ [-1,1].forEach(s=>{ curve(g,INK,11,[s*14,-34,s*30,-30,s*36,-14]); curve(g,"#f0d0b8",7,[s*14,-34,s*30,-30,s*36,-14]); });
   path(g,[[-15,-42],[15,-42],[30,-10],[-30,-10]]); fs(g,c); path(g,[[6,-26],[20,-24],[18,-12],[6,-14]]); fs(g,"#e8b63a"); stitch(g,-14,-22,-6,-12);
   [-1,1].forEach(s=>{ for(let i=0;i<4;i++){ circ(g,s*(25+i*5),-62+i*11,9-i); fs(g,"#d9453f"); } });
   circ(g,0,-61,26); fs(g,"#f6dcc4"); g.beginPath(); g.moveTo(-26,-62); g.bezierCurveTo(-30,-98,30,-98,26,-62); g.quadraticCurveTo(14,-78,6,-72); g.quadraticCurveTo(-2,-84,-10,-72); g.quadraticCurveTo(-18,-76,-26,-62); fs(g,"#d9453f");
   buttonEye(g,-12,-60,6); g.lineWidth=2.6; g.beginPath(); for(let a=0;a<12.5;a+=.4){ const r=a*.55; g.lineTo(11+Math.cos(a)*r,-60+Math.sin(a)*r); } g.stroke(); g.lineWidth=3; stitch(g,-16,-46,10,-45); }},
 soldier:{legs:(g,c,t)=>legs(g,[[-10,0],[11,3.14]],"#2a2a48",t,11,17,"#1a1a2a"),
  body(g,c){ box(g,26,-34,7,10,2); fs(g,"#e8b63a"); oval(g,37,-37,7,5); fs(g,"#e8b63a"); oval(g,37,-21,7,5); fs(g,"#e8b63a");
   box(g,-20,-48,40,32,7); fs(g,c); path(g,[[-18,-46],[18,-20],[18,-28],[-10,-48]]); g.fillStyle="#f4ead2"; g.fill(); dots(g,[[-6,-38],[-6,-29],[-6,-20]],2.8,"#ffd34d"); box(g,-21,-20,42,6,2); fs(g,"#2a2a48");
   box(g,-38,-66,5,54,2); fs(g,"#8a5a3c"); path(g,[[-41,-64],[-35.5,-86],[-30,-64]]); fs(g,"#dfe6ee"); oval(g,-26,-34,10,7,.4); fs(g,c);
   box(g,-18,-72,36,27,9); fs(g,"#f0c8a0"); box(g,-20,-102,40,32,[12,12,3,3]); fs(g,"#2a2a48"); box(g,-22,-75,44,7,3); fs(g,"#e8b63a"); star(g,0,-88,7,"#ffd34d"); circ(g,0,-106,6); fs(g,c);
   meanEyes(g,-3,-61,8,.75); circ(g,-12,-52,4); g.fillStyle="#ff6a6a99"; g.fill(); circ(g,8,-52,4); g.fill(); path(g,[[-9,-52],[5,-52],[3,-47],[-7,-47]]); g.fillStyle="#fff"; g.fill(); g.lineWidth=1.6; g.stroke(); g.beginPath(); g.moveTo(-4,-52); g.lineTo(-4,-47); g.moveTo(0,-52); g.lineTo(0,-47); g.stroke(); g.lineWidth=3; }},
 bat:{float:true,
  body(g,c){ [[-16,-1],[12,1]].forEach(([x,s])=>{ path(g,[[x-9,-56],[x+s*5,-82],[x+11,-58]]); fs(g,c); path(g,[[x-3,-60],[x+s*3,-73],[x+5,-61]]); g.fillStyle="#ff8aa0"; g.fill(); });
   circ(g,-1,-44,23); fs(g,c); meanEyes(g,-6,-47,9,.9,"#ff2050"); fangs(g,-6,-36,9,6); [-9,7].forEach(x=>curve(g,INK,3.5,[x,-22,x-2,-16,x-5,-14])); },
  wings(g,c,t){ const f=Math.sin(t*2.4); [-1,1].forEach(s=>{ g.save(); g.translate(s*18,-46); g.scale(s,1); g.rotate(f*.55-.2); g.beginPath(); g.moveTo(0,-4); g.quadraticCurveTo(20,-32,48,-24); g.quadraticCurveTo(40,-14,44,-4); g.quadraticCurveTo(34,-10,28,2); g.quadraticCurveTo(20,-6,12,8); g.quadraticCurveTo(8,2,0,6); g.closePath(); g.fillStyle=c; g.fill(); g.strokeStyle=INK; g.lineWidth=3; g.stroke(); curve(g,"#ffffff44",2,[4,-2,18,-22,42,-22]); g.restore(); }); }},
 clown:{legs:(g,c,t)=>legs(g,[[-12,0],[13,3.14]],"#f4ead2",t,10,14,"#d9453f"),
  body(g,c){ [[-30,-118],[30,-118]].forEach(([x,y],i)=>curve(g,"#ffffffaa",1.5,[i?22:-22,-28,x*1.1,-70,x,y])); box(g,-36,-125,72,7,3); fs(g,"#a8743f");
   path(g,[[-17,-44],[17,-44],[24,-12],[-24,-12]]); fs(g,c); path(g,[[0,-44],[17,-44],[24,-12],[0,-12]]); g.fillStyle="#ffd34dcc"; g.fill(); g.stroke(); dots(g,[[0,-34],[0,-23]],4,"#fff");
   [-1,1].forEach(s=>{ circ(g,s*24,-28,7); fs(g,"#fff"); });
   for(let i=-2;i<=2;i++){ circ(g,i*9,-45,6.5); fs(g,"#fff"); } circ(g,0,-66,21); fs(g,"#fff6f0"); g.beginPath(); g.moveTo(-20,-74); g.quadraticCurveTo(-42,-96,-44,-70); g.quadraticCurveTo(-30,-86,-8,-86); fs(g,"#d9453f"); g.beginPath(); g.moveTo(20,-74); g.quadraticCurveTo(42,-96,44,-70); g.quadraticCurveTo(30,-86,8,-86); fs(g,"#4b79d8"); g.beginPath(); g.moveTo(-18,-79); g.quadraticCurveTo(0,-108,18,-79); g.closePath(); fs(g,c); dots(g,[[-44,-70],[44,-70],[0,-95]],4.5,"#ffd34d");
   [-9,7].forEach(x=>{ path(g,[[x-1,-78],[x+4,-68],[x-1,-58],[x-6,-68]]); g.fillStyle="#4b79d8aa"; g.fill(); }); meanEyes(g,-2,-68,8,.75,"#7a20c0"); circ(g,-4,-59,4.5); fs(g,"#e8343f"); g.beginPath(); g.moveTo(-15,-55); g.quadraticCurveTo(-2,-40,13,-55); g.quadraticCurveTo(-2,-50,-15,-55); fs(g,"#c01040"); }},
 boar:{legs:(g,c,t)=>legs(g,[[-20,0],[-6,3.14],[16,1.6],[28,4.7]],c,t,11,15,"#2a1a20"),
  body(g,c){ curve(g,INK,7,[38,-40,54,-48,46,-58]); curve(g,c,3.5,[38,-40,54,-48,46,-58]); oval(g,8,-38,36,27); fs(g,c); for(let i=0;i<6;i++){ path(g,[[-14+i*9,-60],[-8+i*9,-77+Math.abs(i-2)*2],[-1+i*9,-61]]); fs(g,"#3a2030"); }
   g.beginPath(); g.moveTo(-46,-42); g.quadraticCurveTo(-36,-68,-10,-64); g.quadraticCurveTo(14,-48,4,-24); g.quadraticCurveTo(-18,-8,-44,-22); g.closePath(); fs(g,c); [[-24,-64,-.5],[2,-62,.5]].forEach(([x,y,a])=>{ g.save(); g.translate(x,y); g.rotate(a); path(g,[[-8,4],[0,-16],[8,4]]); fs(g,c); g.restore(); });
   oval(g,-45,-32,10,13,.15); fs(g,"#e0a0a0"); dots(g,[[-47,-36],[-46,-27]],2.6,"#5a2a30"); [[-36,-19,-48,-18,-48,-36],[-22,-17,-34,-14,-36,-30]].forEach(p=>{ curve(g,INK,9,p); curve(g,"#fff6dc",5,p); });
   meanEyes(g,-21,-46,10,.9); circ(g,14,-44,8); g.fillStyle="#ffd34d"; g.fill(); g.stroke(); star(g,14,-44,5,"#d9453f"); }},
 nutcracker:{legs:(g,c,t)=>legs(g,[[-12,0],[13,3.14]],"#f4ead2",t,13,18,"#2a1a20"),
  body(g,c){ box(g,-24,-52,48,36,8); fs(g,c); [-1,1].forEach(s=>{ oval(g,s*27,-48,10,7); fs(g,"#ffd34d"); }); [-40,-30,-20].forEach(y=>{ curve(g,"#ffd34d",3,[-13,y,0,y+3,13,y]); }); box(g,-25,-21,50,7,2); fs(g,"#2a1a20"); box(g,-5,-22,10,9,2); fs(g,"#ffd34d");
   box(g,-46,-78,7,64,3); fs(g,"#ffd34d"); path(g,[[-52,-76],[-42.5,-104],[-33,-76],[-42.5,-82]]); fs(g,"#dfe6ee"); oval(g,-32,-36,11,8,.4); fs(g,c);
   box(g,-25,-84,50,36,8); fs(g,"#f0c8a0"); box(g,-24,-116,48,34,[10,10,3,3]); fs(g,c); box(g,-27,-87,54,8,3); fs(g,"#ffd34d"); star(g,0,-101,9,"#ffd34d"); curve(g,"#fff",5,[14,-114,34,-134,42,-108]);
   meanEyes(g,-4,-70,10,.95); g.beginPath(); g.moveTo(-26,-62); g.quadraticCurveTo(-12,-72,-4,-63); g.quadraticCurveTo(6,-72,20,-62); g.quadraticCurveTo(4,-58,-4,-61); g.quadraticCurveTo(-12,-57,-26,-62); fs(g,"#f4f4f4");
   box(g,-18,-59,30,14,3); g.fillStyle="#5a0f2a"; g.fill(); g.stroke(); g.fillStyle="#fff"; for(let i=0;i<4;i++){ g.fillRect(-16+i*7,-58,5,5); g.fillRect(-16+i*7,-51,5,5); } box(g,-20,-46,34,8,3); fs(g,"#f0c8a0"); }},
 wolf:{legs:(g,c,t)=>{ legs(g,[[-22,0],[-7,3.14],[16,1.6],[30,4.7]],c,t,11,20); [[-22,0],[-7,3.14]].forEach(([x,p])=>{ const lx=x+Math.cos(t+p)*6, ly=-3-Math.max(0,Math.sin(t+p))*5; [-7,-1,5].forEach(d=>{ path(g,[[lx+d,ly-1],[lx+d-9,ly+5],[lx+d+2,ly+4]]); g.fillStyle="#dfe6ee"; g.fill(); g.lineWidth=1.4; g.strokeStyle=INK; g.stroke(); }); }); },
  body(g,c){ g.beginPath(); g.moveTo(30,-42); g.bezierCurveTo(52,-76,70,-70,66,-46); g.lineTo(58,-52); g.lineTo(62,-36); g.lineTo(50,-42); g.lineTo(48,-28); g.lineTo(34,-30); g.closePath(); fs(g,c);
   oval(g,9,-40,34,23); fs(g,c); g.beginPath(); g.moveTo(-14,-60); g.lineTo(-2,-74); g.lineTo(0,-62); g.lineTo(14,-72); g.lineTo(12,-60); g.lineTo(28,-64); g.lineTo(22,-52); g.closePath(); fs(g,c);
   [[-36,-1],[-6,1]].forEach(([x,s])=>{ path(g,[[x-10,-66],[x+s*6,-96],[x+13,-68]]); fs(g,c); path(g,[[x-3,-70],[x+s*4,-85],[x+6,-71]]); g.fillStyle="#3a1020"; g.fill(); });
   g.beginPath(); g.moveTo(-60,-42); g.lineTo(-40,-56); g.quadraticCurveTo(-30,-80,-6,-70); g.quadraticCurveTo(14,-56,6,-38); g.lineTo(14,-32); g.lineTo(0,-30); g.lineTo(2,-20); g.quadraticCurveTo(-26,-20,-30,-30); g.closePath(); fs(g,c); circ(g,-59,-43,5); fs(g,"#1a1018");
   path(g,[[-58,-37],[-26,-38],[-30,-22],[-50,-28]]); g.fillStyle="#6a0f2a"; g.fill(); g.stroke(); g.fillStyle="#fff"; [-54,-46,-38].forEach(x=>{ path(g,[[x,-37],[x+6,-37],[x+3,-29]]); g.fill(); }); path(g,[[-46,-27],[-42,-33],[-39,-25]]); g.fill();
   meanEyes(g,-24,-58,10,1,"#ffb000"); curve(g,"#d01030",3,[-24,-76,-14,-66,-12,-52]); }},
 polar:{legs:(g,c,t)=>legs(g,[[-22,0],[-6,3.14],[16,1.6],[30,4.7]],c,t,15,15),
  body(g,c){ circ(g,45,-46,7); fs(g,c); oval(g,10,-42,38,29); fs(g,c); [[-42,-76],[-6,-76]].forEach(([x,y])=>{ circ(g,x,y,10); fs(g,c); circ(g,x,y,5); fs(g,"#a8c8ea"); });
   circ(g,-23,-55,26); fs(g,c); oval(g,-37,-45,16,12); fs(g,"#f4fbff"); oval(g,-46,-50,6,4.5); fs(g,"#2a3050"); meanEyes(g,-24,-62,10,.95,"#2060e0"); fangs(g,-37,-40,9,6);
   [[2,-66,-.2],[18,-70,.1],[34,-62,.45]].forEach(([x,y,a])=>{ g.save(); g.translate(x,y); g.rotate(a); path(g,[[-8,4],[0,-26],[8,4]]); fs(g,"#9fd8ff"); curve(g,"#fff",2,[-2,0,-1,-10,0,-18]); g.restore(); }); }},
 puppeteer:{float:true,
  body(g,c){ g.beginPath(); g.moveTo(-18,-72); g.bezierCurveTo(-52,-60,-56,-30,-54,-8); g.lineTo(-38,-18); g.lineTo(-24,-4); g.lineTo(-8,-18); g.lineTo(8,-4); g.lineTo(24,-18); g.lineTo(38,-4); g.lineTo(54,-12); g.bezierCurveTo(56,-40,46,-64,18,-72); g.closePath(); fs(g,c);
   path(g,[[-14,-66],[14,-66],[6,-24],[-6,-24]]); fs(g,"#b8283f"); dots(g,[[0,-54],[0,-40]],3.5,"#ffd34d"); path(g,[[-34,-66],[-12,-60],[-18,-76]]); fs(g,"#b8283f"); path(g,[[34,-66],[12,-60],[18,-76]]); fs(g,"#b8283f");
   oval(g,-1,-84,25,23); fs(g,"#f4eefc"); path(g,[[-25,-92],[-1,-106],[23,-92],[18,-102],[-20,-102]]); fs(g,"#2a1a3a");
   path(g,[[-22,-102],[-30,-130],[-12,-112],[-1,-136],[10,-112],[28,-130],[20,-102]]); fs(g,"#ffd34d"); dots(g,[[-1,-110]],4.5,"#e8343f");
   meanEyes(g,-4,-86,10,1,"#ff20a0"); g.beginPath(); g.moveTo(-18,-72); g.quadraticCurveTo(-3,-58,12,-72); g.quadraticCurveTo(-3,-68,-18,-72); fs(g,"#8a1040"); stitch(g,9,-78,18,-90);
   [-1,1].forEach(s=>{ circ(g,s*52,-52,10); fs(g,"#f4eefc"); for(let i=0;i<3;i++) curve(g,"#d0b0ff",1.4,[s*(46+i*6),-44,s*(50+i*8),-24,s*(44+i*9),-2]); }); }}
};
function foeSprite(kind,color){ return cached("f"+kind+color,g=>KINDS[kind].body(g,color),"#1e0c28",2); }
function drawFoe(g,kind,color,opt={}){
  const K=KINDS[kind], t=(opt.t||0)/95, moving=opt.moving!==false;
  g.imageSmoothingQuality="high";
  if(K.wings) K.wings(g,color,opt.t/95||0);
  if(K.legs) K.legs(g,color,moving?t:1.2);
  blit(g,foeSprite(kind,color));
}
