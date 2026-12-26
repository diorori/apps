"use strict";
/* ---------- screens ---------- */
let screenName="home", hub="home", worldTab=0, rarityTab=-1;
function show(name){
  screenName=name; if(name==="home"||name==="room") hub=name; /* the other screens lead back to where one came from */
  $("menu").classList.toggle("hide",name==="battle"); $("battle").classList.toggle("hide",name!=="battle");
  $("overlay").classList.add("hide"); tellRoom();
  if(name!=="battle") render();
}
function purse(){ const d=el("span",undefined,"purse"); d.append(el("span","💰 "+SV.coins.toLocaleString()),el("span","💎 "+SV.candy.toLocaleString())); return d; }
function header(title){
  const h=el("div",undefined,"head");
  h.append(btn("◀ もどる",()=>show(net.role&&screenName!=="room"?hub:"home")),el("b",title),purse());
  return h;
}
function render(){
  const m=$("menu"); m.textContent="";
  ({home,story,deck,train,gacha,room,data}[screenName]||home)(m);
}
function home(m){
  const next=STAGES[openStage()], list=el("div",undefined,"home");
  const big=(icon,text,sub,fn,cls)=>{ const b=btn("",fn,"tile "+(cls||"")); b.append(el("i",icon),el("b",text),el("small",sub)); return b; };
  list.append(big("⚔️",net.role?"部屋にもどる":"ストーリー",net.role?"部屋コード "+net.code:"次の戦い："+next.name,()=>{ worldTab=next.world; show(net.role?"room":"story"); },"main wide"),
    big("🌐","みんなで遊ぶ","協力・対戦（最大4人）",()=>show("room"),"sea"),big("✨","ガチャ","仲間を呼び出す",()=>show("gacha"),"pink"),
    big("🛡️","編成","出撃メンバー "+SV.deck.length+"/8",()=>show("deck")),big("📖","育成・図鑑","仲間 "+Object.keys(SV.owned).length+"/"+CHARS.length,()=>show("train")),
    big("💾","セーブデータ","書き出し・読み込み",()=>show("data")));
  const res=el("div",undefined,"row"); res.append(purse(),el("span","🏆 クリア "+SV.cleared.length+"/"+STAGES.length+(SV.oni.length?"　👹 "+SV.oni.length:""),"purse"));
  if(typeof BETA!=="undefined") m.append(el("p",BETA,"note"));
  /* on a wide screen the title stands left and the menu right, so that nothing hides below the edge */
  const box=el("div",undefined,"homebox"), left=el("div"), right=el("div"); left.append(titleBanner()); box.append(left,right); m.append(box);
  right.append(res,list,
    row(btn("効果音 "+(soundOn?"ON":"OFF"),()=>{ soundOn=!soundOn; storeOpts(); render(); },soundOn?"sel":""),
      btn("音楽 "+(OPTS.music?"ON":"OFF"),()=>{ OPTS.music=!OPTS.music; storeOpts(); render(); },OPTS.music?"sel":""),
      btn("ゆれと光 "+(OPTS.calm?"ひかえめ":"ド派手"),()=>{ OPTS.calm=!OPTS.calm; storeOpts(); render(); },OPTS.calm?"":"sel")),
    el("p","スライムを出撃させて、魔物軍団の城を打ちくだくのだ！","note"));
}
/* stage picker used by both solo story and the host of a room */
function stagePicker(current,onPick){
  const box=el("div",undefined,"panel"), max=openStage();
  box.append(row(...WORLDS.map((w,i)=>btn(w.n,()=>{ worldTab=i; render(); },i===worldTab?"sel":"",i*6>max))));
  const grid=el("div",undefined,"stages");
  STAGES.forEach((s,i)=>{ if(s.world!==worldTab) return;
    grid.append(btn((SV.oni.includes(i)?"👹 ":SV.cleared.includes(i)?"⭐ ":"")+(i%6+1)+" "+STAGE_NAMES[i%6]+(s.boss!=null?" 👑":""),()=>onPick(i),i===current?"sel":"",i>max));
  });
  const mode=on=>()=>{ SV.hard=on; store(); if(net.role==="host") sendLobby(); render(); };
  const two=el("div",undefined,"two"), left=el("div"), right=el("div"); left.append(worldThumb(worldTab),el("p",WORLDS[worldTab].intro,"note")); right.append(row(btn("ふつう",mode(false),SV.hard?"":"sel"),btn("👹 鬼モード（敵がかなり強い・ごほうび2倍）",mode(true),SV.hard?"sel red":"")),grid); two.append(left,right); box.append(two); return box;
}
function story(m){
  m.append(header("ストーリー"),stagePicker(-1,i=>startSolo(i)),el("p","はじめての人は、まず「ガチャ」で仲間を増やすのがおすすめなのだ。","note"));
}
function charCard(i,size,extra,cls){
  const c=CHARS[i], b=el("button",undefined,"chara r"+c[1]+" "+(cls||"")); 
  b.append(charIcon(i,size),el("small",c[0]),el("small",extra)); return b;
}
function deck(m){
  m.append(header("編成"),el("div","戦いに持っていく仲間を8匹まで選ぶのだ（出撃ボタンは左上から順に並ぶのだ）"));
  const chosen=el("div",undefined,"grid");
  SV.deck.forEach(i=>{ const b=charCard(i,56,charStats(i).cost+"円","sel"); b.onclick=()=>{ if(SV.deck.length>1){ SV.deck=SV.deck.filter(x=>x!==i); store(); render(); } }; chosen.append(b); });
  const all=el("div",undefined,"grid");
  Object.keys(SV.owned).map(Number).filter(i=>!SV.deck.includes(i)).sort((a,b)=>CHARS[b][1]-CHARS[a][1]||a-b).forEach(i=>{
    const s=charStats(i), b=charCard(i,56,ROLES[CHARS[i][5]].n+" "+s.cost+"円");
    b.onclick=()=>{ if(SV.deck.length<8){ SV.deck.push(i); store(); render(); } }; all.append(b);
  });
  m.append(el("h3","出撃メンバー "+SV.deck.length+"/8（押すと外す）"),chosen,el("h3","控え（押すと加える）"),all,row(btn("安い順に並べる",()=>{ SV.deck.sort((a,b)=>charStats(a).cost-charStats(b).cost); store(); render(); })));
}
function foeIcon(i,size){
  const f=FOES[i], cv=document.createElement("canvas"), d=2, big=!!HUGE[f[1]]; cv.width=cv.height=size*d; cv.style.width=cv.style.height=size+"px";
  const paint=()=>{ const g=cv.getContext("2d"), k=size*d/(big?206:142); g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,cv.width,cv.height); g.scale(k,k); g.translate(big?100:72,big?182:122); drawFoe(g,f[1],f[2],{t:300,moving:false}); };
  paint(); if(!pic("f/"+f[1]+"_w1")) loadPics(["f/"+f[1]+"_w1"]).then(paint);
  return cv;
}
function statBars(s){
  const box=el("div",undefined,"stats");
  [["体力",s.hp,"#6ee07a"],["攻撃",s.atk,"#ff7b7b"],["射程",s.range,"#7fc4ff"]].forEach(([n,v,c],i)=>{
    const bar=el("span"), fill=el("i"); fill.style.background=c; fill.style.width=Math.max(4,Math.min(100,i===2?v/400*100:Math.log10(v/10)/Math.log10(i?600:3000)*100))+"%"; bar.append(fill);
    box.append(el("b",n),bar,el("em",String(v)));
  });
  return box;
}
/* a small stage in the book: the slime shows its attack on a monster again and again. A tap makes it strike at once */
let demoOn=false;
function demoStage(i){
  const W=360, H=216, d=Math.min(2,Math.max(1.5,window.devicePixelRatio||1)), cv=document.createElement("canvas"); cv.width=W*d; cv.height=H*d; cv.className="demo";
  const g=cv.getContext("2d"), s=charStats(i), mv=MOVES[i], gap=Math.min(s.range-2,150), ax=W/2+gap/2+(gap>90?18:14), bx=ax-gap, foe=Object.assign([],[2,-1,0,bx,100,0,1,0,0]), ground=H-34, K=1.18;
  const fake={shown:new Map(),side:1,cam:0,vw:W}; loadPics(["c/"+i,"f/rat_w0","f/rat_w1","f/rat_w2"].concat(HOLD[CHARS[i][4]]?["w/"+CHARS[i][4]]:[]));
  let t0=performance.now()+500, struck=false, last=0; const windMs=s.itv*380, cycle=windMs+Math.max(1500,mv.ms+900); resetFx(); criedAt[i]=preAt[i]=-9999;
  const tick=now=>{
    if(!cv.isConnected){ demoOn=false; return; }
    if(view&&!view.done) return; demoOn=true; const dt=Math.min(.12,(now-(last||now))/1000); last=now;
    const t=now-t0, wind=t<0?0:t<windMs?t/windMs*100:0, sw=t>=windMs&&t<windMs+400?100-(t-windMs)/4:0;
    if(t>=windMs&&!struck){ struck=true; criedAt[i]=-9999; lastCry=0; fake.hitAt=now+90; const keep=panNow; panNow=0; strikeFx(i,ax,bx,0); panNow=keep; }
    if(t>cycle){ t0=now; struck=false; preAt[i]=-9999; }
    updateFx(dt); g.setTransform(d,0,0,d,0,0); const bg=g.createLinearGradient(0,0,0,H); bg.addColorStop(0,"#8fd0ff"); bg.addColorStop(.72,"#e4f7ff"); bg.addColorStop(.73,"#8fd67a"); bg.addColorStop(1,"#4fae5a"); g.fillStyle=bg; g.fillRect(0,0,W,H);
    g.fillStyle="#ffffffb0"; [[60,38,1],[250,26,.8],[330,60,.6]].forEach(([x,y,k])=>{ x=(x+now/90*k)%(W+80)-40; [[0,0,15],[16,3,12],[-16,4,11],[6,-8,11]].forEach(([a,b,r])=>{ circ(g,x+a*k,y+b*k,r*k); g.fill(); }); });
    g.save(); g.translate(W/2,ground); g.scale(K,K); g.translate(-W/2,0); const old=view; view=fake; fxSpan[0]=30; fxSpan[1]=W-30; g.save(); drawFx(g,0,true); g.restore();
    const v=fake.shown.get(2); if(v&&fake.hitAt&&now>fake.hitAt){ v.hurtAt=now; fake.hitAt=0; }
    drawUnit(g,foe,now,0,null); drawUnit(g,[1,i,1,ax,100,0,s.size,wind,sw],now,0,null); const me=fake.shown.get(1); if(me) me.reach=gap;
    drawFx(g,0); view=old; g.restore(); if(typeof flash!=="undefined") flash=null; shake=0; hitStop=0;
    requestAnimationFrame(tick);
  };
  cv.onclick=()=>{ audio(); t0=performance.now(); struck=false; preAt[i]=-9999; const v=fake.shown.get(1); if(v) v.drawn=false; };
  requestAnimationFrame(tick); return cv;
}
const ELEM_NAME={jelly:"ぷるぷる",steel:"⚔️はがね",wind:"🌪️かぜ",water:"💧みず",fire:"🔥ほのお",leaf:"🌿もり",thunder:"⚡かみなり",dark:"🌙やみ",light:"☀️ひかり",earth:"⛰️だいち",ice:"❄️こおり",gold:"✨おうごん",rainbow:"🌈にじ"};
const upCost=(i,lv)=>Math.round((60+55*lv)*[1,1.3,1.8,2.5][CHARS[i][1]]);
let picked=null;
function train(m){
  m.append(header("育成・図鑑"),el("div","集めた仲間 "+Object.keys(SV.owned).length+" / "+CHARS.length+" 種類"));
  const info=el("div",undefined,"panel");
  if(picked!==null){
    const i=picked, o=SV.owned[i], c=CHARS[i];
    if(!o) info.append(el("div",RARITY[c[1]].n+"　？？？（ガチャで仲間になるのだ）"));
    else {
      const s=charStats(i,o.lv,o.plus);
      info.classList.add("hero","r"+c[1]); info.append(demoStage(i),el("small","― "+c[2]+" ―"),el("h3",RARITY[c[1]].n+" "+c[0]+"　Lv"+o.lv+(o.plus?" ＋"+o.plus:"")),
        el("div",ROLES[c[5]].n+"　"+ELEM_NAME[c[7]]+"　出撃 "+s.cost+"円"),statBars(s),
        el("div","わざ「"+MOVES[i].cry+"」"+(ABIL[s.abil]?"　"+ABIL[s.abil]:"")),el("p",ABOUT[i],"about"));
      const cost=upCost(i,o.lv);
      if(o.lv>=MAX_LV) info.append(el("div","レベル最大なのだ！"));
      else info.append(row(btn("レベルを上げる 💰"+cost,()=>{ SV.coins-=cost; o.lv++; store(); sfx("levelup"); render(); },"main",SV.coins<cost),
        btn("上げられるだけ上げる",()=>{ while(o.lv<MAX_LV&&SV.coins>=upCost(i,o.lv)){ SV.coins-=upCost(i,o.lv); o.lv++; } store(); sfx("levelup"); render(); },"",SV.coins<cost)));
    }
  } else info.append(el("div","下の仲間を押すと、強さを見たりレベルを上げたりできるのだ"));
  const grid=el("div",undefined,"grid");
  CHARS.forEach((c,i)=>{
    if(rarityTab>=0&&c[1]!==rarityTab) return;
    const o=SV.owned[i];
    const b=o?charCard(i,48,"Lv"+o.lv+(o.plus?"+"+o.plus:""),picked===i?"sel":""):el("button","？","chara locked");
    b.onclick=()=>{ picked=i; render(); $("menu").scrollTop=0; scrollTo(0,0); }; grid.append(b);
  });
  const zoo=el("div",undefined,"grid");
  FOES.forEach((f,i)=>{
    /* a monster is listed once a stage where it appears has been reached */
    const seen=STAGES.some((st,n)=>n<=openStage()&&(st.boss===i||st.waves.some(w=>w.e===i)));
    const card=el("div",undefined,"chara foe");
    if(seen) card.append(foeIcon(i,64),el("small",f[0]),el("small",(HUGE[f[1]]?"👑ボス　":"")+(f[5]>150?"遠距離":f[11]?"範囲":f[7]>80?"はやい":"近接")));
    else card.append(el("b","？"),el("small","まだ会っていない"));
    zoo.append(card);
  });
  m.append(info,row(btn("全部",()=>{ rarityTab=-1; render(); },rarityTab<0?"sel":""),...RARITY.map((r,i)=>btn(r.n,()=>{ rarityTab=i; render(); },rarityTab===i?"sel":""))),grid,el("h3","敵図鑑"),zoo);
}
const RATES=[40,38,17,5];
const COST={1:30,10:270,100:2500};
function rollOne(min){
  const rates=RATES.map((r,i)=>i<min?0:r), total=rates.reduce((a,b)=>a+b,0);
  let v=Math.random()*total, rar=0; while(v>=rates[rar]){ v-=rates[rar]; rar++; }
  const pool=CHARS.map((c,i)=>i).filter(i=>CHARS[i][1]===rar), i=pool[Math.random()*pool.length|0];
  const o=SV.owned[i];
  if(!o){ SV.owned[i]={lv:1,plus:0}; if(SV.deck.length<8) SV.deck.push(i); return {i,tag:"NEW!"}; }
  if(o.plus<MAX_PLUS){ o.plus++; return {i,tag:"＋"+o.plus}; }
  SV.coins+=500; return {i,tag:"💰500"};
}
let pulled=[];
function pull(n){
  const cost=COST[n]; if(SV.candy<cost) return false;
  SV.candy-=cost; pulled=[];
  /* every tenth is SR or better, and the hundredth is a sure UR */
  for(let k=0;k<n;k++) pulled.push(rollOne(n===100&&k===99?3:k%10===9?2:0));
  store(); render(); return true;
}
/* the draw show: a capsule machine shakes, the capsule opens, cards flip in */
function summon(n){
  if(!pull(n)) return;
  const best=Math.max(...pulled.map(p=>CHARS[p.i][1]));
  const stage=el("div",undefined,"gstage"), cap=el("div",undefined,"capsule c"+best), skip=el("div","画面を押すと早送りなのだ","note");
  stage.append(cap,skip); document.body.append(stage);
  [0,180,360,540,720,900].forEach(t=>setTimeout(()=>sfx("roll"),t));
  let opened=false;
  const reveal=()=>{
    if(opened||!stage.isConnected) return; opened=true; stage.textContent=""; stage.classList.add("open","b"+best);
    sfx("reveal"); if(best===3) setTimeout(()=>sfx("win"),250);
    const grid=el("div",undefined,"gcards"+(n===1?" one":n===100?" many":""));
    const list=n===100?pulled.slice().sort((a,b)=>CHARS[b.i][1]-CHARS[a.i][1]||(b.tag==="NEW!")-(a.tag==="NEW!")):pulled;
    list.forEach((p,k)=>{ const r=CHARS[p.i][1], b=charCard(p.i,n===1?150:n===100?44:64,RARITY[r].n+" "+p.tag,"pop"+(p.tag==="NEW!"?" new":"")); b.style.animationDelay=Math.min(k*(n===100?.012:.1),1.4)+"s"; grid.append(b); });
    const counts=RARITY.map((r,i)=>r.n+" "+pulled.filter(p=>CHARS[p.i][1]===i).length).reverse().join("　");
    const title=el("h1",best===3?"✨ UR 登場！ ✨":best===2?"SR ゲット！":"仲間が来たのだ！");
    const r=row(btn("もう一回（💎"+COST[n]+"）",()=>{ stage.remove(); summon(n); },"main big",SV.candy<COST[n]),btn("とじる",()=>stage.remove(),"big"));
    if(n===1){ title.append(el("small","「"+ABOUT[pulled[0].i]+"」","about")); cryOf(pulled[0].i,.6); }
    stage.append(title,el("div",(n>1?counts+"　／　":"")+"残り 💎"+SV.candy,"gsum"),grid,r);
    for(let k=0;k<(best===3?90:best===2?40:12);k++){ const c=el("i",undefined,"confetti"); c.style.left=Math.random()*100+"%"; c.style.background=["#ff6b9a","#ffd34d","#5ecbff","#7ed957","#c6a4ff"][k%5]; c.style.animationDelay=Math.random()*.8+"s"; c.style.animationDuration=1.6+Math.random()*1.6+"s"; stage.append(c); }
  };
  stage.onclick=reveal; setTimeout(reveal,1100);
}
function gacha(m){
  const shelf=el("div",undefined,"logo"); shelf.classList.add("party"); (innerWidth<560?[62,72,75,92]:[62,75,72,78,92,45]).forEach((i,k)=>{ const c=charIcon(i,innerWidth<560?86:104); c.style.animationDelay=k*.13+"s"; shelf.append(c); });
  m.append(header("スライムガチャ"),shelf,el("div","出る割合：N 40％　R 38％　SR 17％　UR 5％"),el("div","10回ごとにSR以上が確定、100連の最後はUR確定。同じ仲間が出ると「＋」がついて強くなるのだ。","note"),
    row(btn("1回　💎30",()=>summon(1),"main big",SV.candy<30),btn("10連　💎270",()=>summon(10),"main big",SV.candy<270),btn("100連　💎2500",()=>summon(100),"main big rainbow",SV.candy<2500)));
  m.append(el("div","持っているジェム 💎"+SV.candy.toLocaleString()),el("p","ジェムは、ストーリー（勝っても負けても）や対戦でたくさんもらえるのだ。","note"));
}
function data(m){
  const file=el("input"); file.type="file"; file.accept=".json,application/json"; file.className="hide";
  const msg=el("div","","note");
  file.onchange=async()=>{
    const f=file.files[0]; if(!f) return;
    let s=null; try{ if(f.size<200000) s=cleanSave(JSON.parse(await f.text())); }catch(e){}
    if(!s){ msg.textContent="このファイルは読み込めなかったのだ。"; return; }
    if(!confirm("今のセーブデータを、ファイルの内容に置き換えます。よいですか？")) return;
    SV=s; store(); render(); alert("読み込みました");
  };
  m.append(header("セーブデータ"),el("p","進み具合はこのブラウザに自動で保存されるのだ。ファイルに書き出すと、別の端末に持っていけるのだ。"),
    row(btn("ファイルに書き出す",()=>{
      const a=el("a"); a.href=URL.createObjectURL(new Blob([JSON.stringify(SV)],{type:"application/json"})); a.download="purupuru-save.json"; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    },"main big"),btn("ファイルから読み込む",()=>file.click(),"big")),file,msg,
    row(btn("最初からやり直す",()=>{ if(confirm("セーブデータを消して最初からにします。元に戻せません。よいですか？")){ SV=freshSave(); store(); picked=null; pulled=[]; render(); } })),el("p",CREDITS,"note"));
}
const CREDITS="絵・音楽・効果音は、このゲームのために作ったオリジナルなのだ。音楽の音色には、MuseScore_General SoundFont（Frank Wen、Michael Cowgill、S. Christian Collins ほか／MIT License）などを使っているのだ。通信対戦には PeerJS（MIT License）を使っているのだ。";
