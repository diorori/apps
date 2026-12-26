"use strict";
/* ---------- the battle fields: layers of rendered pictures (sky, clouds, far land, near ground), weather and castles ----------
   v = {key, w (world), cam, vw, top (y of the ground), h, now}. One picture covers the whole field of 1200 units. */
const INDOOR={3:1,4:1}, FAR_LOW=[62,62,58,4,4,62];
const stageKey=s=>s.mode==="story"?String(s.stage):"v"+(s.stage%3);
const layersOf=(key,w)=>(INDOOR[w]?[]:["s/"+key+"_sky","s/"+key+"_cloud"]).concat("s/"+key+"_far","s/"+key+"_near");
/* [kind, amount, colour] */
const WEATHER={0:["fluff",16,"#ffffff"],1:["petal",22,"#ffd0e4"],2:["fluff",24,"#ffe0a0"],3:["leaf",26,"#a8e060"],4:["fly",30,"#d8ff70"],5:["ember",44,"#ff7030"],
 6:["snow",40,"#ffffff"],7:["snow",80,"#ffffff"],8:["glint",36,"#ffe4f4"],9:["blizzard",130,"#ffffff"],10:["snow",60,"#d8f0ff"],11:["blizzard",120,"#e0d0ff"],
 12:["dust",14,"#fff0c8"],13:["dust",20,"#ffe0b0"],14:["sand",90,"#ffd890"],15:["dust",26,"#ffb070"],16:["glint",40,"#bfe0ff"],17:["ember",50,"#ff5a28"],
 18:["leaf",16,"#b8f070"],19:["fly",26,"#e8ffd8"],20:["leaf",40,"#ffa030"],21:["rain",120,"#c8e4ff"],22:["fly",46,"#70e8ff"],23:["mote",50,"#d060ff"],
 24:["mote",22,"#c8a0ff"],25:["ember",26,"#ffb040"],26:["mote",34,"#80b8ff"],27:["mote",44,"#80ff90"],28:["ember",44,"#ff5030"],29:["ember",70,"#ff40a0"],
 v0:["petal",22,"#ffe0f0"],v1:["ember",30,"#ffc060"],v2:["fly",40,"#ffe8a0"]};
function drawBackdrop(g,v){
  const bg=v.w<5?WORLDS[v.w].bg:["#3f8ee8","#d8f0ff"], x0=v.cam-12, W=v.vw+24, key=v.key;
  const gr=g.createLinearGradient(0,0,0,v.top); gr.addColorStop(0,bg[0]); gr.addColorStop(1,bg[1]); g.fillStyle=gr; g.fillRect(x0,-20,W,v.h+40);
  g.imageSmoothingQuality="high";
  if(!INDOOR[v.w]){
    /* the whole sky picture (1500x450) fits between the top of the screen and the horizon */
    const sky=pic("s/"+key+"_sky"), cl=pic("s/"+key+"_cloud"), need=Math.max(120,v.top-142), wide=v.vw+(1200-v.vw)*.07+24, sw=Math.max(wide,need/.3), sh=Math.max(need,sw*.216);
    if(sky) g.drawImage(sky,v.cam*.93-12-(sw-wide)*.5,-4,sw,sh);
    if(cl){ const ch=Math.max(190,Math.min(380,need*1.2)), cw=ch*4.6545, off=v.cam*.86+(v.now*.0065)%cw; for(let x=off-cw;x<v.cam+v.vw+12;x+=cw) if(x+cw>v.cam-12) g.drawImage(cl,x,-.16*ch,cw,ch); }
  }
  /* the far land moves at half speed and is drawn just large enough for the view; on low screens it sinks a little, so that the sky stays in view */
  const far=pic("s/"+key+"_far"); if(far){ const low=FAR_LOW[v.w]*Math.max(0,Math.min(1,(600-v.top)/200)), fs=Math.max((612+v.vw*.5)/1212,INDOOR[v.w]?(v.top+low+8)/710:.7); g.drawImage(far,v.cam*.5-6,v.top+low-710*fs,1212*fs,780*fs); }
}
function drawGround(g,v){
  const near=pic("s/"+v.key+"_near");
  if(near){ g.drawImage(near,0,v.top-410,1200,480); if(v.h>v.top+69){ g.fillStyle="#0c0810"; g.fillRect(v.cam-12,v.top+69,v.vw+24,v.h-v.top); } return; }
  const c=[["#6ab04a","#3a2a18"],["#e8f4ff","#7a9ac0"],["#e8c080","#8a5a2a"],["#4a7a3a","#22180f"],["#5a4a78","#1a1028"],["#d8ccb8","#6a5a48"]][v.w], gr=g.createLinearGradient(0,v.top,0,v.h); gr.addColorStop(0,c[0]); gr.addColorStop(1,c[1]); g.fillStyle=gr; g.fillRect(v.cam-12,v.top-3,v.vw+24,v.h-v.top+20);
}
const frac=x=>x-Math.floor(x), rnd=(i,k=0)=>frac(Math.sin(i*127.1+k*311.7+7.3)*43758.5453);
/* falling and floating things in front of the fight; positions follow from the clock, nothing to store */
function drawWeather(g,v){
  const set=WEATHER[v.key]; if(!set) return;
  const [kind,n0,c]=set, n=Math.round(n0*(OPTS.calm?.35:1)*Math.min(1,.45+v.vw/1500)), t=v.now/1000, W=v.vw+80, H=v.h+40;
  g.save();
  for(let i=0;i<n;i++){
    const a=rnd(i), b=rnd(i,1), z=.45+rnd(i,2)*.9, c2=rnd(i,3), wrap=(x,m)=>((x%m)+m)%m, put=(vx,vy,sway=0)=>[v.cam-40+wrap(a*W+t*vx*z-v.cam*(z-.4)*.6+Math.sin(t*(.6+c2)+i)*sway,W),-20+wrap(b*H+t*vy*z,H)];
    if(kind==="snow"||kind==="blizzard"){ const [x,y]=kind==="snow"?put(-22,46,16):put(-430,150,8), r=(kind==="snow"?2.1:2.4)*z; g.globalAlpha=.35+.5*c2; if(kind==="blizzard"){ g.strokeStyle=c; g.lineWidth=r; g.lineCap="round"; g.beginPath(); g.moveTo(x,y); g.lineTo(x+13*z,y-4.6*z); g.stroke(); } else add(g,glowTex(c),x,y,r*2.2); }
    else if(kind==="petal"||kind==="leaf"){ const [x,y]=put(-46,34,26); g.save(); g.globalAlpha=.9; g.translate(x,y); g.rotate(t*(1+c2)+i); g.scale(1,Math.cos(t*(2+c2*2)+i)); g.fillStyle=c2>.5?c:light(c,.25); const s=(kind==="leaf"?5.6:4.2)*z; g.beginPath(); g.moveTo(-s,0); g.quadraticCurveTo(0,-s*.85,s,0); g.quadraticCurveTo(0,s*.85,-s,0); g.fill(); if(kind==="leaf"){ g.strokeStyle="#0003"; g.lineWidth=.7; g.beginPath(); g.moveTo(-s,0); g.lineTo(s,0); g.stroke(); } g.restore(); }
    else if(kind==="fluff"||kind==="dust"){ const [x,y]=put(kind==="dust"?-60:-18,kind==="dust"?-3:-7,22); g.globalAlpha=(kind==="dust"?.28:.6)*(.5+c2*.5); add(g,glowTex(c),x,y,(kind==="dust"?9:3.4)*z); }
    else if(kind==="fly"||kind==="mote"||kind==="glint"){ const [x,y]=put(-8,kind==="mote"?-16:-4,34), k=Math.max(0,Math.sin(t*(1.1+c2*1.6)+i*2.1)); g.globalCompositeOperation="lighter"; g.globalAlpha=(.2+.8*k)*(kind==="glint"?k:1); add(g,glowTex(c),x,y,(kind==="fly"?7:kind==="mote"?6:4.4)*z); if(kind==="glint"&&k>.7){ g.fillStyle="#fff"; starPath(g,x,y,5.4*z*k,4,.16); g.fill(); } }
    else if(kind==="ember"){ const [x,y]=put(-34,-62,24), k=.55+.45*Math.sin(t*9+i); g.globalCompositeOperation="lighter"; g.globalAlpha=.85*k; add(g,glowTex(c),x,y,4.6*z); }
    else if(kind==="sand"){ const [x,y]=put(-520,16,4); g.globalAlpha=.16+.3*c2; g.strokeStyle=c; g.lineWidth=1.5*z; g.beginPath(); g.moveTo(x,y); g.lineTo(x+34*z,y-1.5); g.stroke(); }
    else if(kind==="rain"){ const [x,y]=put(-90,820); g.globalAlpha=.24+.3*c2; g.strokeStyle=c; g.lineWidth=1.2*z; g.beginPath(); g.moveTo(x,y); g.lineTo(x+2.6*z,y-24*z); g.stroke(); }
  }
  if(kind==="sand"||kind==="blizzard"){ g.globalAlpha=.10+.05*Math.sin(t*.7); g.fillStyle=c; g.fillRect(v.cam-12,-20,v.vw+24,v.h+40); }
  g.restore();
}
/* key: own, red, blue, e0-e4. The pictures face right; the castle on the right side is mirrored */
const CASTLE=.82;
function drawCastle(g,x,t,key,ratio,now,flip){
  g.save(); g.translate(x,t);
  g.fillStyle="#0000003c"; oval(g,0,4,84,11); g.fill();
  const im=sized("b/"+key,216*CASTLE*scaleOf(g)*.85); g.save(); if(flip) g.scale(-1,1); g.scale(CASTLE,CASTLE); g.imageSmoothingQuality="high";
  if(im) g.drawImage(im,-108,-226+9,216,240); else { g.fillStyle="#6a6478"; g.fillRect(-70,-130,140,134); path(g,[[-80,-126],[0,-190],[80,-126]]); g.fillStyle="#3a3448"; g.fill(); }
  g.restore();
  if(ratio<.65){ g.strokeStyle="#0e0810d0"; g.lineCap="round"; g.lineJoin="bevel"; const crackAt=(X,Y,s)=>{ g.lineWidth=3; g.beginPath(); g.moveTo(X,Y); g.lineTo(X+9*s,Y+15); g.lineTo(X+1*s,Y+25); g.lineTo(X+12*s,Y+42); g.stroke(); g.lineWidth=1.6; g.beginPath(); g.moveTo(X+9*s,Y+15); g.lineTo(X+22*s,Y+21); g.moveTo(X+1*s,Y+25); g.lineTo(X-10*s,Y+34); g.stroke(); }; crackAt(-34,-84,1); if(ratio<.4) crackAt(38,-96,-1); if(ratio<.2) crackAt(2,-128,1); }
  if(ratio<.4){ g.save(); g.globalCompositeOperation="lighter"; [[-44,-92,1],[34,-116,.85],[4,-64,.7]].forEach(([X,Y,s],i)=>{ if(i===2&&ratio>.2) return; for(let k=0;k<5;k++){ const p=frac(now/620+k*.2+i*.37); g.globalAlpha=(1-p)*.8; add(g,glowTex(p<.35?"#ffd850":p<.7?"#ff7a18":"#c02808"),X+Math.sin(p*7+k*2+i)*7*s,Y-p*44*s,(15-8*p)*s); } }); g.restore(); }
  if(ratio<.65){ const n=ratio<.3?8:4; for(let i=0;i<n;i++){ const p=frac(now/2400+i/n); g.globalAlpha=.5*(1-p)*Math.min(1,p*6); add(g,smokeTex("#4a4450"),-30+i*47%84-8+Math.sin(p*5+i)*12,-120-p*130,14+p*34); } g.globalAlpha=1; }
  g.restore();
}

/* ---------- the title: jelly letters, painted once ---------- */
let logoCv=null;
function logoLetters(){
  if(logoCv) return logoCv;
  return logoCv=[..."ぷるぷる大進撃！"].map((ch,i)=>{
    const cv=document.createElement("canvas"); cv.width=cv.height=300; const g=cv.getContext("2d"), hot=i>3, f=(w,c)=>{ g.strokeStyle=c; g.lineWidth=w; g.strokeText(ch,150,206); };
    g.textAlign="center"; g.lineJoin="round"; g.font="900 "+(hot?170:158)+"px 'Hiragino Maru Gothic ProN','Yu Gothic UI','Yu Gothic',Meiryo,system-ui,sans-serif";
    g.shadowColor="#0008"; g.shadowBlur=14; g.shadowOffsetY=10; f(48,"#160a38"); g.shadowColor="transparent"; f(34,hot?"#ffd23a":"#ffffff"); f(20,hot?"#8a1408":"#0a3a9a");
    const face=document.createElement("canvas"); face.width=face.height=300; const q=face.getContext("2d"); q.textAlign="center"; q.lineJoin="round"; q.font=g.font; const gr=q.createLinearGradient(0,60,0,226); (hot?[[0,"#fff2a0"],[.38,"#ffb01e"],[.62,"#ff5a1e"],[1,"#d8143c"]]:[[0,"#c8fbff"],[.4,"#3fd0ff"],[.7,"#1a8cf4"],[1,"#2a50e0"]]).forEach(s=>gr.addColorStop(...s)); q.fillStyle=gr; q.strokeStyle=gr; q.lineWidth=9; q.strokeText(ch,150,206); q.fillText(ch,150,206);
    q.globalCompositeOperation="source-atop"; q.fillStyle="#ffffff70"; q.beginPath(); q.ellipse(136,96,104,38,-.12,0,7); q.fill(); q.fillStyle="#ffffffd8"; q.beginPath(); q.ellipse(108,90,18,8,-.5,0,7); q.fill(); q.fillStyle=hot?"#fff0a050":"#a0ffff50"; q.beginPath(); q.ellipse(160,214,86,20,0,0,7); q.fill();
    g.drawImage(face,0,0); return cv;
  });
}
const SUBTITLE="スライム王国と人形魔王";
function drawLogo(g,cx,y,size,now){
  /* the exclamation mark takes less room than the letters */
  const L=logoLetters(), n=L.length, step=size*.93, w=step*(n-1)-step*.22, x0=cx-w/2;
  L.forEach((cv,i)=>{ const x=x0+i*step-(i===n-1?step*.22:0), u=(x-cx)/(w/2), hop=Math.sin(now/420+i*.75), sq=1+hop*.035, s=size*1.86*(i>3?1.05:1); g.save(); g.translate(x,y+u*u*size*.10-hop*size*.045); g.rotate(u*.055+(i===n-1?.10:0)); g.scale(2-sq,sq); g.drawImage(cv,-s/2,-s*.62,s,s); g.restore(); });
  /* the ribbon with the second line */
  const rw=size*4.5, rh=size*.40, ry=y+size*.66; g.save(); g.translate(cx,ry);
  [-1,1].forEach(k=>{ g.fillStyle="#7a0c3a"; path(g,[[k*rw*.47,-rh*.28],[k*(rw*.47+rh*1.15),-rh*.28],[k*(rw*.47+rh*.8),rh*.24],[k*(rw*.47+rh*1.15),rh*.76],[k*rw*.47,rh*.76]]); g.fill(); g.strokeStyle="#2a0620"; g.lineWidth=2; g.stroke(); });
  const gr=g.createLinearGradient(0,-rh/2,0,rh/2); gr.addColorStop(0,"#ff6a9c"); gr.addColorStop(.5,"#e8265e"); gr.addColorStop(1,"#b01048"); g.fillStyle=gr; g.strokeStyle="#2a0620"; g.lineWidth=5; g.beginPath(); g.roundRect(-rw/2,-rh/2,rw,rh,rh*.3); g.stroke(); g.fill(); g.strokeStyle="#ffd86a"; g.lineWidth=1.6; g.beginPath(); g.roundRect(-rw/2+3,-rh/2+3,rw-6,rh-6,rh*.22); g.stroke();
  g.textAlign="center"; g.textBaseline="middle"; g.font="900 "+rh*.62+"px 'Hiragino Maru Gothic ProN','Yu Gothic UI','Yu Gothic',Meiryo,system-ui,sans-serif"; g.lineJoin="round"; g.lineWidth=4; g.strokeStyle="#5a0828"; g.strokeText(SUBTITLE,0,rh*.04); g.fillStyle="#fff"; g.fillText(SUBTITLE,0,rh*.04); g.restore();
}
/* the moving picture on the title screen */
const TITLE_HEROES=[[572,-2,.80,72],[522,12,.84,67],[474,-1,.86,62],[430,16,.98,50],[376,8,1.18,0]], TITLE_FOES=[[128,2,.72,2],[186,12,.74,4],[232,2,.86,1]];
function titleBanner(){
  const cv=document.createElement("canvas"), W=720, H=330, d=Math.min(2,Math.max(1.5,window.devicePixelRatio||1)); cv.width=W*d; cv.height=H*d; cv.className="banner";
  const g=cv.getContext("2d"); loadPics(layersOf("0",0).concat("b/own","b/e0"));
  const draw=now=>{
    g.setTransform(d,0,0,d,0,0); g.clearRect(0,0,W,H);
    const v={key:"0",w:0,cam:240+Math.sin(now/9000)*60,vw:W,top:H-44,h:H,now}; g.save(); g.translate(-v.cam,0); drawBackdrop(g,v); drawGround(g,v); g.restore();
    drawCastle(g,W-62,v.top-2,"own",1,now,true); drawCastle(g,62,v.top-2,"e0",1,now);
    const shadow=(x,y,s)=>{ g.fillStyle="#0000003c"; oval(g,x,y+1,40*s,8*s); g.fill(); };
    TITLE_FOES.forEach(([x,dy,s,i],k)=>{ const y=v.top+6+dy, F=FOES[i]; shadow(x,y,s); g.save(); g.translate(x,y); g.scale(-s,s); drawFoe(g,F[1],F[2],{t:now+k*300,moving:true}); g.restore(); });
    const hit=((now+900)%3200)/3200; if(hit>.02&&hit<.09){ g.save(); g.globalCompositeOperation="lighter"; add(g,glowTex("#ffd060"),300,v.top-22,90*(1-Math.abs(hit-.05)*22)); g.restore(); }
    TITLE_HEROES.forEach(([x,dy,s,i],k)=>{ const y=v.top+6+dy, hop=Math.abs(Math.sin(now/250+k*1.3)), a=((now+k*640)%3200)/3200, sw=a<.16?{wind:a/.16,hit:0}:a<.32?{wind:0,hit:1-(a-.16)/.16}:null; shadow(x,y,s); g.save(); g.translate(x-(sw&&sw.hit?Math.sin(sw.hit*3.14)*16:0),y-hop*10); g.scale(s*(1.08-hop*.14),s*(.92+hop*.14)); drawSlime(g,i,{t:now+k*200,swing:sw}); g.restore(); });
    g.save(); g.translate(0,0); drawWeather(g,{key:"0",w:0,cam:0,vw:W,top:v.top,h:H,now}); g.restore();
    drawLogo(g,W/2,84,84,now);
  };
  let last=0;
  const tick=now=>{ if(!cv.isConnected) return; if(now-last>28){ last=now; draw(now); } requestAnimationFrame(tick); };
  draw(1200); requestAnimationFrame(tick);
  return cv;
}
/* small picture of a world for the stage picker */
function worldThumb(w){
  const cv=document.createElement("canvas"), W=960, H=300; cv.width=W; cv.height=H; cv.className="thumb";
  const g=cv.getContext("2d"), key=String(w*6), F=FOES[WORLDS[w].boss];
  const paint=()=>{ g.setTransform(1,0,0,1,0,0); const k=1.02, v={key,w,cam:120,vw:W/k,top:H/k-34,h:H/k,now:1500}; g.scale(k,k); g.translate(-v.cam,0); drawBackdrop(g,v); drawGround(g,v); g.setTransform(1,0,0,1,0,0); g.fillStyle="#0005"; oval(g,W-190,H-22,120,16); g.fill(); g.save(); g.translate(W-190,H-24); g.scale(-1.55,1.55); drawFoe(g,F[1],F[2],{t:0,moving:false}); g.restore(); };
  paint(); loadPics(layersOf(key,w).concat("f/"+F[1]+"_w1")).then(paint);
  return cv;
}
