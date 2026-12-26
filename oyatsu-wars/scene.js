"use strict";
/* ---------- backgrounds and castles, in battle coordinates ----------
   v = {w: world 0-4 (5 = versus), cam, vw: visible width, top: ground line, h: visible height, now} */
const rnd=(i,k=0)=>{ const v=Math.sin(i*127.1+k*311.7)*43758.5453; return v-Math.floor(v); };
function poly(g,pts,c){ g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); g.fillStyle=c; g.fill(); }
function rr(g,x,y,w,h,r,c){ g.beginPath(); g.roundRect(x,y,w,h,r); g.fillStyle=c; g.fill(); }
function disc(g,x,y,r,c){ g.beginPath(); g.arc(x,y,r,0,7); g.fillStyle=c; g.fill(); }
function glow(g,x,y,r,c){ const gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,c); gr.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=gr; g.fillRect(x-r,y-r,r*2,r*2); }
/* call fn for every repeat of a parallax layer that can be seen (p: 0 = moves with the ground, 1 = fixed to the screen) */
function layer(v,p,step,fn){ const off=v.cam*p; for(let i=Math.floor((v.cam-off)/step)-1;i*step+off<v.cam+v.vw+step;i++) fn(i*step+off,i+1000); }
function cloud(g,x,y,s,c){ [[0,0,22],[24,-10,28],[52,0,22],[26,6,26]].forEach(([a,b,r])=>disc(g,x+a*s,y+b*s,r*s,c)); }
function hills(g,v,p,step,hy,c){ layer(v,p,step,(x,i)=>{ g.beginPath(); g.ellipse(x,v.top+6,step*.72,hy*(.7+rnd(i)*.6),0,Math.PI,0); g.fillStyle=c; g.fill(); }); }

const SCENES=[
 /* kitchen at night */
 (g,v)=>{ const t=v.top;
  layer(v,.55,62,x=>{ g.fillStyle="#ffffff40"; g.fillRect(x,0,2,t); }); for(let y=t-62;y>0;y-=62){ g.fillStyle="#ffffff40"; g.fillRect(v.cam,y,v.vw,2); }
  layer(v,.6,430,x=>{ rr(g,x-8,t-258,166,134,10,"#a8714a"); const sky=g.createLinearGradient(0,t-250,0,t-132); sky.addColorStop(0,"#1f2a5c"); sky.addColorStop(1,"#5a6bb0"); rr(g,x,t-250,150,118,6,sky);
    glow(g,x+108,t-214,40,"rgba(255,245,190,.6)"); disc(g,x+108,t-214,19,"#fff3b0"); disc(g,x+117,t-219,16,"#2a376e"); [[20,-236],[48,-200],[70,-232],[30,-168],[132,-170]].forEach(([a,b])=>disc(g,x+a,t+b,1.8,"#fff"));
    g.fillStyle="#a8714a"; g.fillRect(x+72,t-250,6,118); g.fillRect(x,t-194,150,6); poly(g,[[x-8,t-258],[x+34,t-258],[x-8,t-150]],"#ff9a8a"); poly(g,[[x+158,t-258],[x+116,t-258],[x+158,t-150]],"#ff9a8a"); });
  layer(v,.35,330,(x,i)=>{ rr(g,x,t-92,190,10,3,"#b98355"); [0,1,2].forEach(k=>{ const bx=x+14+k*62; if((i+k)%3===0){ rr(g,bx,t-134,34,42,7,"#e56b5d"); rr(g,bx+3,t-142,28,10,4,"#c24c42"); } else if((i+k)%3===1){ rr(g,bx,t-122,40,30,[4,4,16,16],"#6fa8c9"); g.fillStyle="#4d7f9c"; g.fillRect(bx+38,t-116,18,5); } else { rr(g,bx+4,t-140,26,48,9,"#f4d35e"); rr(g,bx+8,t-148,18,10,3,"#8a5a3c"); } g.fillStyle="#ffffff44"; g.fillRect(bx+8,t-118,5,18); }); }); },
 /* inside the fridge */
 (g,v)=>{ const t=v.top;
  [t-100,t-250,t-400].forEach(y=>{ if(y>20){ rr(g,v.cam,y,v.vw,9,0,"#ffffffb0"); g.fillStyle="#7fb6d860"; g.fillRect(v.cam,y+9,v.vw,6); } });
  layer(v,.5,210,(x,i)=>{ const k=i%4, y=t-100;
    if(k===0){ rr(g,x,y-86,50,86,4,"#fdfdfd"); poly(g,[[x,y-86],[x+25,y-112],[x+50,y-86]],"#dfe9f2"); rr(g,x+5,y-58,40,30,3,"#5aa6e0"); disc(g,x+25,y-43,8,"#fff"); }
    else if(k===1){ rr(g,x,y-24,100,24,6,"#c9b28a"); [14,38,62,86].forEach(a=>{ g.beginPath(); g.ellipse(x+a,y-34,11,15,0,0,7); g.fillStyle="#fff4dc"; g.fill(); }); }
    else if(k===2){ rr(g,x+8,y-78,34,78,12,"#7ec46a"); rr(g,x+18,y-102,14,28,3,"#7ec46a"); rr(g,x+16,y-108,18,9,3,"#e8413c"); rr(g,x+8,y-54,34,28,2,"#f2ffe8"); }
    else { rr(g,x,y-46,72,46,10,"#ffd166"); rr(g,x-4,y-54,80,12,5,"#e8a63a"); disc(g,x+20,y-24,7,"#e8a63a"); disc(g,x+50,y-14,5,"#e8a63a"); } });
  layer(v,.2,38,(x,i)=>poly(g,[[x,0],[x+26,0],[x+13,18+rnd(i)*54]],"#ffffffcc"));
  for(let i=0;i<46;i++){ const x=v.cam+((rnd(i)*v.vw+Math.sin(v.now/900+i)*14)%v.vw), y=(rnd(i,1)*t+v.now*(.012+rnd(i,2)*.016))%t; disc(g,x,y,1.4+rnd(i,3)*2,"#ffffffcc"); } },
 /* the mouldy cupboard forest */
 (g,v)=>{ const t=v.top;
  layer(v,.7,74,(x,i)=>{ g.fillStyle=i%2?"#8a6a3a14":"#8a6a3a24"; g.fillRect(x,0,74,t); g.fillStyle="#6a4a2a30"; g.fillRect(x,0,2,t); });
  layer(v,.55,250,(x,i)=>{ const y=t-190-rnd(i)*50; disc(g,x+60,y,48,"#ffffffd0"); disc(g,x+60,y,33,i%2?"#bfe0f4":"#ffd9c2"); disc(g,x+60,y,22,"#ffffffd0"); rr(g,x,y+48,124,9,3,"#a8743f"); });
  layer(v,.35,170,(x,i)=>{ const h=60+rnd(i)*90, c=["#c96a78","#8d79c4","#5f9c6a"][i%3]; rr(g,x-11,t-h,22,h,10,"#efe4c8"); g.beginPath(); g.ellipse(x,t-h,34+rnd(i,1)*22,30,0,Math.PI,0); g.fillStyle=c; g.fill(); disc(g,x-14,t-h-14,6,"#ffffff99"); disc(g,x+12,t-h-20,4,"#ffffff99"); disc(g,x+22,t-h-7,5,"#ffffff99"); });
  for(let i=0;i<26;i++){ const x=v.cam+((rnd(i)*v.vw+v.now*.008+Math.sin(v.now/700+i)*20)%v.vw), y=t-20-rnd(i,1)*260+Math.sin(v.now/800+i*2)*10; glow(g,x,y,7,"rgba(150,230,90,.75)"); } },
 /* toothbrush valley */
 (g,v)=>{ const t=v.top;
  layer(v,.85,300,(x,i)=>cloud(g,x+Math.sin(v.now/4000+i)*14,50+rnd(i)*90,.9+rnd(i,1)*.5,"#ffffffb0"));
  hills(g,v,.6,280,130,"#e9a8c4"); hills(g,v,.4,210,82,"#d98aae");
  layer(v,.3,340,(x,i)=>{ g.save(); g.translate(x,t-8); g.rotate((rnd(i)-.5)*.34); const c=["#5ecbff","#7ed957","#ffb03a"][i%3]; rr(g,-10,-190,20,190,9,c); rr(g,-6,-180,6,160,3,"#ffffff66"); rr(g,-13,-232,26,50,9,c); for(let k=0;k<5;k++){ rr(g,13,-229+k*9,30,6,3,"#ffffff"); } rr(g,32,-229,11,42,4,"#8fd3ff99"); g.restore(); });
  for(let i=0;i<20;i++){ const x=v.cam+((rnd(i)*v.vw+Math.sin(v.now/1100+i)*18)%v.vw), y=t-((rnd(i,1)*t+v.now*(.02+rnd(i,2)*.02))%t), r=4+rnd(i,3)*11; disc(g,x,y,r,"#ffffff38"); g.strokeStyle="#ffffffaa"; g.lineWidth=1.2; g.stroke(); disc(g,x-r*.35,y-r*.35,r*.22,"#fff"); } },
 /* the cavity castle */
 (g,v)=>{ const t=v.top;
  for(let i=0;i<70;i++) disc(g,v.cam+rnd(i)*v.vw,rnd(i,1)*t*.75,.8+rnd(i,2)*1.4,"rgba(255,255,255,"+(.45+.45*Math.sin(v.now/500+i*3))+")");
  const mx=v.cam+v.vw*.68; glow(g,mx,82,110,"rgba(255,200,230,.55)"); disc(g,mx,82,44,"#ffe9f2"); [[-14,-10,9],[12,8,12],[8,-20,6]].forEach(([a,b,r])=>disc(g,mx+a,82+b,r,"#f0c9dc"));
  hills(g,v,.65,330,120,"#35254f");
  layer(v,.55,520,x=>{ const c="#2a1a42"; g.fillStyle=c; g.fillRect(x,t-130,190,130); [[0,200],[70,250],[150,185]].forEach(([a,h],k)=>{ g.fillStyle=c; g.fillRect(x+a,t-h,42,h); poly(g,[[x+a-9,t-h],[x+a+21,t-h-56],[x+a+51,t-h]],c); [0,1].forEach(j=>rr(g,x+a+15,t-h+22+j*38,12,19,[6,6,0,0],(k+j)%2?"#ffd34d":"#ff7ab0")); }); });
  layer(v,.3,260,(x,i)=>{ const y=60+rnd(i)*140+Math.sin(v.now/600+i)*8, w=9+Math.sin(v.now/110+i)*5; poly(g,[[x,y],[x-18,y-w],[x-12,y+3],[x-5,y],[x,y+6],[x+5,y],[x+12,y+3],[x+18,y-w]],"#1c0f30"); }); },
 /* versus: candy meadow */
 (g,v)=>{ const t=v.top;
  glow(g,v.cam+v.vw*.2,70,90,"rgba(255,240,150,.9)"); disc(g,v.cam+v.vw*.2,70,28,"#fff1a0");
  layer(v,.8,260,(x,i)=>cloud(g,x+Math.sin(v.now/3500+i)*16,55+rnd(i)*110,.8+rnd(i,1)*.6,"#ffffffdd"));
  hills(g,v,.6,300,140,"#a9dca4"); hills(g,v,.4,220,88,"#86cc85");
  layer(v,.3,190,(x,i)=>{ rr(g,x-4,t-70-rnd(i)*40,8,70+rnd(i)*40,3,"#fff6ea"); const y=t-72-rnd(i)*40, c=["#ff8fb0","#ffd34d","#8fd3ff","#c6a4ff"][i%4]; disc(g,x,y,26,c); g.strokeStyle="#ffffffaa"; g.lineWidth=5; g.beginPath(); for(let a=0;a<11;a+=.3){ const r=a*2; g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r); } g.stroke(); }); }
];
/* ground: top lip and a patterned front face for each world */
const GROUNDS=[["#d99a5e","#a9713f","#f0bd80"],["#cdeeff","#8fbfe0","#ffffff"],["#7fae52","#7a5a34","#a8d070"],["#ff9fbe","#c9708e","#ffd0df"],["#6b5a8a","#3a2c55","#9a86c0"],["#7cbf4f","#a9713f","#a6de72"]];
function drawBackdrop(g,v){ SCENES[v.w](g,v); }
function drawGround(g,v){
  const [lip,soil,hi]=GROUNDS[v.w], t=v.top, gr=g.createLinearGradient(0,t,0,v.h);
  gr.addColorStop(0,soil); gr.addColorStop(1,"#2a1a22"); g.fillStyle=gr; g.fillRect(v.cam-10,t,v.vw+20,v.h-t+10);
  layer(v,0,46,(x,i)=>{ disc(g,x+rnd(i)*30,t+22+rnd(i,1)*18,3+rnd(i,2)*4,"#00000022"); disc(g,x+22+rnd(i,3)*20,t+40+rnd(i,4)*14,2+rnd(i,5)*3,"#ffffff1c"); });
  g.fillStyle=lip; g.fillRect(v.cam-10,t-2,v.vw+20,14); layer(v,0,30,(x,i)=>{ disc(g,x,t+11,7+rnd(i)*4,lip); g.fillStyle=hi; g.fillRect(x-8,t,14+rnd(i,1)*8,3); });
}
/* kind: "mine" (cake castle), "rival" (blue cake castle), "germ" (cavity fortress) */
function drawCastle(g,x,t,kind,ratio,now){
  const line=()=>{ g.strokeStyle="#3a2a2a"; g.lineWidth=3; g.lineJoin="round"; g.stroke(); };
  const block=(bx,by,w,h,r,c,shade)=>{ const gr=g.createLinearGradient(bx,0,bx+w,0); gr.addColorStop(0,c); gr.addColorStop(1,shade); rr(g,bx,by,w,h,r,gr); line(); };
  const flag=(fx,fy,c)=>{ g.strokeStyle="#3a2a2a"; g.lineWidth=3; g.beginPath(); g.moveTo(fx,fy); g.lineTo(fx,fy-30); g.stroke(); const w=Math.sin(now/220)*4; g.beginPath(); g.moveTo(fx,fy-30); g.quadraticCurveTo(fx+14,fy-32+w,fx+28,fy-24+w); g.quadraticCurveTo(fx+14,fy-18+w,fx,fy-16); g.closePath(); g.fillStyle=c; g.fill(); line(); };
  g.beginPath(); g.ellipse(x,t+2,70,11,0,0,7); g.fillStyle="#0000002e"; g.fill();
  if(kind==="germ"){
    [-52,28].forEach(a=>{ block(x+a,t-138,24,138,3,"#7a5aa8","#3f2a66"); poly(g,[[x+a-7,t-136],[x+a+12,t-176],[x+a+31,t-136]],"#2f1d4c"); line(); rr(g,x+a+7,t-112,10,18,[5,5,0,0],"#ffd34d"); });
    block(x-40,t-110,80,110,[14,14,0,0],"#8b68bc","#4a3278");
    [-30,-6,18].forEach(a=>{ poly(g,[[x+a-4,t-108],[x+a+6,t-134],[x+a+16,t-108]],"#f4ead2"); line(); });
    [-18,18].forEach(a=>{ poly(g,[[x+a-12,t-86],[x+a+12,t-86+(a<0?8:-8)],[x+a+9,t-68],[x+a-9,t-68]],"#ffe14d"); line(); disc(g,x+a,t-75,4,"#c0102d"); });
    g.beginPath(); g.roundRect(x-22,t-50,44,50,[22,22,0,0]); g.fillStyle="#1c0a24"; g.fill(); line(); [-16,-4,8].forEach(a=>poly(g,[[x+a,t-42],[x+a+8,t-42],[x+a+4,t-30]],"#fff"));
    flag(x,t-134,"#6fd04f");
  } else {
    const [a,b,cream]=kind==="mine"?["#ffd9a0","#e0a458","#ff9ec4"]:["#cfe3ff","#8fb2e8","#6f9cf0"];
    [-56,32].forEach(ax=>{ block(x+ax,t-112,24,112,4,a,b); poly(g,[[x+ax-5,t-110],[x+ax+12,t-148],[x+ax+29,t-110]],cream); line(); disc(g,x+ax+12,t-150,6,"#e8343f"); line(); rr(g,x+ax+7,t-90,10,18,[5,5,0,0],"#7a4a2b"); });
    const tier=(w,y,h)=>{ block(x-w/2,y,w,h,8,a,b); g.beginPath(); g.moveTo(x-w/2,y+9); g.lineTo(x-w/2,y+7); g.quadraticCurveTo(x-w/2,y,x-w/2+8,y); g.lineTo(x+w/2-8,y); g.quadraticCurveTo(x+w/2,y,x+w/2,y+7); const n=Math.round(w/16); for(let i=n;i>0;i--){ const x1=x-w/2+w*(i-1)/n, x2=x-w/2+w*i/n; g.quadraticCurveTo((x1+x2)/2,y+(i%2?26:17),x1,y+9); } g.closePath(); g.fillStyle=cream; g.fill(); line(); };
    tier(92,t-66,66); tier(70,t-106,42); tier(46,t-138,34);
    [-26,0,26].forEach(ax=>{ disc(g,x+ax,t-107,7,"#ee3b4b"); line(); disc(g,x+ax-2,t-110,2,"#fff8"); });
    g.beginPath(); g.roundRect(x-18,t-42,36,42,[18,18,0,0]); g.fillStyle="#7a4a2b"; g.fill(); line(); disc(g,x+9,t-20,3,"#ffd34d");
    flag(x,t-138,cream);
  }
  if(ratio<.6){ g.strokeStyle="#2a1520"; g.lineWidth=2.5; g.beginPath(); g.moveTo(x-30,t-100); g.lineTo(x-20,t-82); g.lineTo(x-28,t-70); g.lineTo(x-16,t-56); if(ratio<.3){ g.moveTo(x+34,t-80); g.lineTo(x+22,t-62); g.lineTo(x+32,t-48); g.lineTo(x+18,t-30); } g.stroke(); }
  if(ratio<.3) for(let i=0;i<5;i++){ const p=(now/1100+i/5)%1; disc(g,x-20+i*11+Math.sin(p*6+i)*8,t-120-p*90,6+p*14,"rgba(70,60,70,"+(.55*(1-p))+")"); }
}
/* the moving picture on the title screen */
function titleBanner(){
  const cv=document.createElement("canvas"), W=720, H=270, d=2; cv.width=W*d; cv.height=H*d; cv.className="banner";
  const g=cv.getContext("2d"); g.scale(d,d);
  const draw=now=>{
    const sky=g.createLinearGradient(0,0,0,H); sky.addColorStop(0,"#8fd0ff"); sky.addColorStop(1,"#ffe9c8"); g.fillStyle=sky; g.fillRect(0,0,W,H);
    const v={w:5,cam:0,vw:W,top:H-48,h:H,now};
    drawBackdrop(g,v); drawGround(g,v); drawCastle(g,W-70,v.top,"mine",1,now); drawCastle(g,70,v.top,"germ",1,now);
    const shadow=(x,y,s)=>{ g.fillStyle="#00000030"; g.beginPath(); g.ellipse(x,y+1,38*s,8*s,0,0,7); g.fill(); };
    [[150,0,.72,0],[212,9,.8,9],[268,-2,.92,2]].forEach(([x,dy,s,i],k)=>{ const y=v.top+8+dy, F=FOES[i]; shadow(x,y,s); g.save(); g.translate(x,y); g.scale(-s,s); drawFoe(g,F[1],F[2],{t:now+k*300}); g.restore(); });
    [[590,-6,.75,21],[548,10,.8,0],[500,-4,.85,4],[450,12,.95,48],[392,2,1.15,3]].forEach(([x,dy,s,i],k)=>{ const y=v.top+6+dy, c=CHARS[i], hop=Math.abs(Math.sin(now/260+k*1.3)); shadow(x,y,s); g.save(); g.translate(x,y-hop*9); g.scale(s*(1.08-hop*.14),s*(.92+hop*.14)); drawSlime(g,c[2],c[3],c[4],{inside:c[7],t:now+k*200}); g.restore(); });
    g.textAlign="center"; g.font="900 62px system-ui,sans-serif"; g.lineJoin="round";
    const y=82+Math.sin(now/500)*3;
    g.strokeStyle="#3a2a2a"; g.lineWidth=14; g.strokeText("おやつ大合戦",W/2,y); g.strokeStyle="#fff"; g.lineWidth=7; g.strokeText("おやつ大合戦",W/2,y);
    const t=g.createLinearGradient(0,y-52,0,y+10); t.addColorStop(0,"#ffd34d"); t.addColorStop(1,"#ff6a3d"); g.fillStyle=t; g.fillText("おやつ大合戦",W/2,y);
  };
  draw(1200);
  const tick=now=>{ if(!cv.isConnected) return; draw(now); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  return cv;
}
/* small picture of a world for the stage picker */
function worldThumb(w){
  const cv=document.createElement("canvas"), W=480, H=130; cv.width=W; cv.height=H; cv.className="thumb";
  const g=cv.getContext("2d"), bg=WORLDS[w].bg, gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,bg[0]); gr.addColorStop(1,bg[1]); g.fillStyle=gr; g.fillRect(0,0,W,H);
  g.save(); g.translate(0,H-22-260*.6); g.scale(.6,.6); const v={w,cam:0,vw:W/.6,top:260,h:300,now:1500}; drawBackdrop(g,v); drawGround(g,v); g.restore();
  const f=FOES[WORLDS[w].boss]; g.save(); g.translate(W-76,H-10); g.scale(-.74,.74); drawFoe(g,f[1],f[2],{t:0,moving:false}); g.restore();
  return cv;
}
