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
const VER="?v=6", pics={};
/* a loaded picture, or null while it is still on its way */
function pic(name){
  let p=pics[name];
  if(!p){ p=pics[name]={im:new Image(),ok:false,lv:[]}; const url="img/"+name+".webp"+VER; let tries=0; p.done=new Promise(res=>{ p.im.onload=()=>{ p.ok=true; res(true); }; /* a lost picture is asked for again, three times */ p.im.onerror=()=>{ if(++tries>3) res(false); else setTimeout(()=>{ p.im.src=url+"&again="+tries; },400*tries); }; }); p.im.decoding="async"; p.im.src=url; }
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

/* ---------- things held in the hand: grip on the body, resting angle, way of moving, glowing point ---------- */
const HOLD={
 sword:{at:[-37,-17],rest:-.42,move:"swing",k:1},katana:{at:[-37,-17],rest:-.62,move:"swing",k:1.02},cutlass:{at:[-37,-17],rest:-.4,move:"swing",k:1.1},
 holysword:{at:[-37,-17],rest:-.42,move:"swing",k:1.12,glow:"#fff0a0"},flamesword:{at:[-37,-17],rest:-.45,move:"swing",k:1.12,glow:"#ff9030"},
 spear:{at:[-30,-20],rest:0,move:"thrust",k:1.05},lance:{at:[-30,-20],rest:0,move:"thrust",k:1.15},hammer:{at:[-37,-15],rest:-.3,move:"smash",k:1},thunderhammer:{at:[-37,-15],rest:-.32,move:"smash",k:1.08,glow:"#8ff0ff"},
 staff:{at:[-39,-19],rest:-.1,move:"cast",k:1,glow:"#c08aff",tip:-62},icestaff:{at:[-39,-19],rest:-.1,move:"cast",k:1,glow:"#9fe8ff",tip:-62},sunstaff:{at:[-39,-19],rest:-.1,move:"cast",k:1,glow:"#ffd060",tip:-62},
 bow:{at:[-37,-24],rest:0,move:"shoot",k:1.05},woodshield:{at:[-45,-17],rest:0,move:"bash",k:.84},goldshield:{at:[-49,-17],rest:0,move:"bash",k:.92},greatshield:{at:[-49,-17],rest:0,move:"bash",k:.9},
 kine:{at:[-37,-15],rest:-.3,move:"smash",k:1.02},wand:{at:[-39,-19],rest:-.15,move:"cast",k:.95,glow:"#ffb0f0",tip:-56},parasol:{at:[-38,-18],rest:-.32,move:"cast",k:1.05},dipper:{at:[-38,-15],rest:-.35,move:"swing",k:1.1},fork:{at:[-34,-20],rest:-.1,move:"thrust",k:1},bamboo:{at:[-37,-16],rest:-.45,move:"swing",k:1},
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
/* opt: swing, t (ms), hurt, back (seen from behind: no face), fist {a: 0..1, y} */
function drawSlime(g,i,opt={}){
  const c=CHARS[i], color=c[3], t=opt.t||0, sw=opt.swing;
  g.imageSmoothingQuality="high";
  if(!blit(g,"c/"+i)) plainSlime(g,color);
  if(!opt.back) putFace(g,i,opt.hurt?"hurt":opt.mood?opt.mood:sw&&sw.hit>.25?"hit":sw&&sw.wind>.3?"wind":(t+i*977)%4300<130?"blink":"idle",!opt.mood&&sw&&sw.hit>.25?1.06:1);
  if(HOLD[c[4]]) drawWeapon(g,c[4],color,sw,t);
  else if(opt.fist&&opt.fist.a>.02) jellyFist(g,color,opt.fist.a,opt.fist.y);
}
/* a fist stretched out of the jelly */
function jellyFist(g,color,a,dy){
  const reach=a*54, fx=-30-reach, y=-21+dy*a, gr=g.createLinearGradient(0,-34+dy,0,-8+dy); gr.addColorStop(0,light(color,.5)); gr.addColorStop(.5,color); gr.addColorStop(1,dark(color,.35));
  g.beginPath(); g.moveTo(-22,-32); g.quadraticCurveTo(-30-reach*.5,-21+dy*.5,fx,y-10); g.lineTo(fx,y+10); g.quadraticCurveTo(-30-reach*.5,-19+dy*.5,-22,-9); g.closePath(); g.fillStyle=gr; g.fill();
  jellyHand(g,fx,y,14,color); g.fillStyle="#fffc"; oval(g,fx-5,y-6,3.6,2.4,-.5); g.fill();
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
function charIcon(i,size,mood){
  const d=Math.max(2,Math.ceil(window.devicePixelRatio||1)), out=document.createElement("canvas"); out.width=out.height=size*d; out.style.width=out.style.height=size+"px";
  const paint=()=>{ const g=out.getContext("2d"); g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,out.width,out.height); const [l0,r,t0,b]=BOX[i], W=HOLD[CHARS[i][4]], l=W?Math.min(l0,-80):l0, t=t0-(W?10:0), span=Math.max(112,r-l+6,b-t+8), k=size*d/span; g.scale(k,k); g.translate(span/2-(l+r)/2,span-Math.max(b,8)-5); g.fillStyle="#1a103026"; oval(g,(l0+r)/2,Math.min(b,6)-1,(r-l0)*.44,8); g.fill(); drawSlime(g,i,{t:1000,mood}); };
  paint(); if(!pic("c/"+i)||(HOLD[CHARS[i][4]]&&!pic("w/"+CHARS[i][4]))) loadPics(["c/"+i].concat(HOLD[CHARS[i][4]]?["w/"+CHARS[i][4]]:[])).then(paint);
  return out;
}
