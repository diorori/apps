"use strict";
/* ---------- rooms (PeerJS, host runs the battle) and the game loop ---------- */
const PREFIX="purupuru-v1-";
const net={role:null,peer:null,code:"",conns:[],host:null,players:[],mode:"story",stage:0,myId:"me",msg:""};
let B=null; /* the running battle, on the host or in solo play */
let loop=null, lastT=0, acc=0, sinceSend=0;

function cleanName(n,k){ return String(n||"").slice(0,8)||"プレイヤー"+k; }
function cleanDeck(d){
  if(!Array.isArray(d)) return [];
  const int=(v,lo,hi)=>Math.max(lo,Math.min(hi,Math.floor(+v)||0));
  return d.slice(0,8).filter(x=>x&&Number.isInteger(x.i)&&CHARS[x.i]).map(x=>({i:x.i,lv:int(x.lv,1,MAX_LV),plus:int(x.plus,0,MAX_PLUS)}));
}
const broadcast=m=>net.conns.forEach(c=>{ if(c.open) c.send(m); });

/* ----- battle running ----- */
function begin(mode,stage,players){
  B=newBattle(mode,stage,players,SV.hard); lastT=performance.now(); acc=0; sinceSend=0;
  clearInterval(loop); loop=setInterval(tick,50);
}
function tick(){
  const now=performance.now(); acc+=Math.min(3,(now-lastT)/1000)*(!net.role&&OPTS.fast?2:1); lastT=now;
  let ran=false; while(B&&acc>=.05){ step(B,.05); acc-=.05; sinceSend+=.05; ran=true; }
  if(!B||!ran||(sinceSend<.1&&!B.over)) return;
  sinceSend=0;
  const s=snapshot(B);
  if(net.role==="host") broadcast({t:"snap",s});
  applySnap(s);
  if(B.over){ clearInterval(loop); }
}
let starting=false;
async function startSolo(stage){
  if(starting) return; starting=true; try{ audio(); await preload("story",stage,myDeck()); } finally { starting=false; } if(net.role||B) return;
  const me={name:SV.name||"あなた",side:1,deck:myDeck()};
  begin("story",stage,[me]);
  const s=snapshot(B); view=null;
  enterBattleWith(s,0,me.deck);
}
function enterBattleWith(s,me,deck){
  resetFx(); musicHurry=false; demoOn=false; document.querySelectorAll(".gstage").forEach(x=>x.remove()); /* a guest may be called to battle in the middle of a draw or a training demo */
  view={snap:s,me,deck,side:s.players[me].side,cam:null,follow:true,effects:[],shown:new Map(),baseAt:[],done:false,cards:[]};
  show("battle"); $("speed").classList.toggle("hide",!!net.role); speedLabel(); buildHud(); applySnap(s); $("follow").classList.add("sel");
}
function speedLabel(){ $("speed").textContent=OPTS.fast?"▶▶ 2倍":"▶ 1倍"; $("speed").classList.toggle("sel",OPTS.fast); }
function sendCommand(cmd){
  if(!view||view.done) return;
  if(net.role==="guest"){ if(net.host&&net.host.open) net.host.send({t:"cmd",cmd}); }
  else if(B){ if(command(B,view.me,cmd)) sfx(cmd.c==="spawn"?"boing":cmd.c==="wallet"?"coin":"tap"); }
}
function endBattle(){
  clearInterval(loop); B=null; view=null;
  if(net.role==="host"){ broadcast({t:"menu"}); sendLobby(); show("room"); }
  else show("home");
}
function giveUp(){
  if(net.role==="guest"){ if(confirm("部屋を出ますか？")) leaveRoom(); return; }
  if(confirm("この戦いをやめますか？")) endBattle();
}

/* ----- rooms ----- */
function sendLobby(){
  net.players.forEach((p,i)=>p.name=cleanName(p.own,i+1));
  broadcast({t:"lobby",players:net.players.map(({id,name,side,deck,busy})=>({id,name,side,deck,busy})),mode:net.mode,stage:net.stage,hard:SV.hard});
}
/* My name, party and levels as the room knows them. Every change of them ends in store(), every change of screen in show(), and both call this:
   the next battle is always fought with what each player sees on the own screen. "again" sends it even when nothing changed. */
let told="";
function tellRoom(again){
  if(!net.role) return;
  const me={name:SV.name,deck:myDeck(),busy:screenName!=="room"&&screenName!=="battle"}, now=JSON.stringify(me);
  if(now===told&&!again) return;
  if(net.role==="host"){ told=now; Object.assign(net.players[0],{own:me.name,deck:me.deck,busy:me.busy}); sendLobby(); }
  else if(net.host&&net.host.open){ told=now; net.host.send({t:"hello",...me}); }
}
/* When only the players changed, only their lines are drawn anew: the buttons stay in place while somebody is pressing them */
let roomKey="";
const roomState=()=>JSON.stringify([net.players.length>1,net.role,net.code,net.mode,net.stage,net.hard,net.msg,SV.hard]);
function refreshRoom(){
  if(screenName!=="room") return;
  const list=$("mates"); if(list&&roomKey===roomState()) fillMates(list); else render();
}
function fillMates(list){
  const me=net.players.find(p=>p.id===net.myId);
  net.players.forEach((p,i)=>{
    const secret=net.mode==="versus"&&!!me&&p.side!==me.side, key=JSON.stringify([p,net.mode,net.myId,secret]), old=list.children[i];
    if(old&&old.dataset.key===key) return;
    const line=mateLine(p,secret); line.dataset.key=key; if(old) old.replaceWith(line); else list.append(line);
  });
  while(list.children.length>net.players.length) list.lastChild.remove();
}
/* one player in the room, with the party that goes into the next battle. In versus the other side's party stays a secret */
function mateLine(p,secret){
  const line=el("div",undefined,"mate"), kids=[el("b",(p.name||"…")+(p.id===net.myId?"（自分）":"")+(p.left?"（切断）":""))], team=el("div",undefined,"team");
  if(p.busy&&!p.left) kids.push(el("small","準備中…","busy"));
  if(net.mode==="versus") kids.push(btn(p.side===1?"赤組":"青組",()=>{ p.side=1-p.side; sendLobby(); render(); },p.side===1?"red":"blue",net.role!=="host"));
  if(secret) team.append(el("small","出撃メンバー "+p.deck.length+"匹（だれが来るかは、戦ってからのお楽しみなのだ）"));
  else p.deck.forEach(d=>{ const c=el("span",undefined,"mini r"+CHARS[d.i][1]); c.title=CHARS[d.i][0]; c.append(charIcon(d.i,34),el("small","Lv"+d.lv+(d.plus?"+"+d.plus:""))); team.append(c); });
  line.append(row(...kids),team); return line;
}
function leaveRoom(msg){
  const p=net.peer; net.peer=null; net.role=null; net.conns=[]; net.host=null; net.players=[]; net.code=""; net.myId="me"; net.msg=msg||"";
  if(p) p.destroy();
  clearInterval(loop); B=null; view=null; show("room");
}
function noLibrary(){ if(typeof Peer!=="undefined") return false; net.msg="通信ライブラリを読み込めなかったのだ。ネット接続を確認してほしいのだ。"; render(); return true; }
function hostRoom(){
  if(noLibrary()) return;
  const abc="ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let code=""; for(let i=0;i<5;i++) code+=abc[Math.random()*abc.length|0];
  net.role="host"; net.code=code; net.myId="host"; net.msg="部屋を準備中なのだ…"; net.stage=openStage(); worldTab=STAGES[net.stage].world;
  net.players=[{id:"host",side:1,deck:[]}]; tellRoom(true);
  const p=net.peer=new Peer(PREFIX+code); render();
  p.on("open",()=>{ if(net.peer!==p) return; net.msg=""; refreshRoom(); });
  p.on("error",e=>{ if(net.peer===p&&e.type!=="peer-unavailable") leaveRoom("通信エラーなのだ（"+e.type+"）"); });
  p.on("disconnected",()=>{ if(net.peer===p&&!p.destroyed) p.reconnect(); });
  p.on("connection",c=>{
    c.on("data",m=>{
      if(net.peer!==p||!m) return;
      if(m.t==="hello"){
        let pl=net.players.find(x=>x.id===c.peer);
        if(!pl){
          if(net.players.length>=4||B){ c.send({t:"full",playing:!!B}); return; }
          const count=s=>net.players.filter(x=>x.side===s).length;
          pl={id:c.peer,side:count(0)<count(1)?0:count(1)<count(0)?1:0}; net.players.push(pl); net.conns.push(c); c.send({t:"you",id:c.peer});
        }
        pl.own=m.name; pl.deck=cleanDeck(m.deck); pl.busy=!!m.busy;
        sendLobby(); refreshRoom(); return;
      }
      const i=net.players.findIndex(x=>x.id===c.peer);
      if(m.t==="cmd"&&B&&i>=0&&m.cmd) command(B,i,m.cmd);
    });
    const gone=()=>{
      if(net.peer!==p||!net.conns.includes(c)) return;
      net.conns=net.conns.filter(x=>x!==c);
      /* during a battle the seat stays, so that the order of players does not change */
      if(B){ const i=net.players.findIndex(x=>x.id===c.peer); net.players[i].left=true; playerLeft(B,i); }
      else net.players=net.players.filter(x=>x.id!==c.peer);
      sendLobby(); refreshRoom();
    };
    c.on("close",gone); c.on("error",gone);
    c.on("iceStateChanged",st=>{ if(st==="failed"||st==="closed") gone(); });
  });
}
function joinRoom(code){
  if(noLibrary()) return;
  code=code.trim().toUpperCase();
  if(code.length!==5){ net.msg="5文字の部屋コードを入れるのだ。"; render(); return; }
  net.role="guest"; net.code=code; net.msg="つないでいるのだ…"; net.players=[];
  const p=net.peer=new Peer(); render();
  const timer=setTimeout(()=>{ if(net.peer===p&&net.myId==="me") leaveRoom("部屋につながらなかったのだ。コードを確認してほしいのだ。"); },15000);
  p.on("error",e=>{ if(net.peer===p){ clearTimeout(timer); leaveRoom(e.type==="peer-unavailable"?"その部屋は見つからないのだ。":"通信エラーなのだ（"+e.type+"）"); } });
  p.on("open",()=>{
    if(net.peer!==p) return;
    const c=p.connect(PREFIX+code,{reliable:true}); net.host=c;
    c.on("open",()=>{ if(net.peer===p) tellRoom(true); });
    c.on("data",m=>{
      if(net.peer!==p||!m) return;
      if(m.t==="full") leaveRoom(m.playing?"その部屋は戦いの最中なのだ。終わってから入ってほしいのだ。":"この部屋は4人で満員なのだ。");
      else if(m.t==="you"){ net.myId=m.id; net.msg=""; clearTimeout(timer); refreshRoom(); }
      else if(m.t==="lobby"){ net.players=m.players.map(q=>({...q,deck:cleanDeck(q.deck)})); net.mode=m.mode; net.stage=m.stage; net.hard=m.hard; refreshRoom(); }
      else if(m.t==="load"&&STAGES[m.stage]){ tellRoom(); loadPics(battlePics(m.mode==="versus"?"versus":"story",m.stage,myDeck())); }
      else if(m.t==="start"){ const me=m.ids.indexOf(net.myId); if(me>=0) enterBattleWith(m.s,me,m.decks[me]); }
      else if(m.t==="snap") applySnap(m.s);
      else if(m.t==="menu"){ view=null; show("room"); tellRoom(true); }
    });
    c.on("close",()=>{ if(net.peer===p) leaveRoom("部屋との接続が切れたのだ。"); });
  });
}
async function startRoomBattle(){
  if(starting) return;
  net.players=net.players.filter(p=>!p.left); tellRoom(true);
  if(net.mode==="versus"&&(!net.players.some(p=>p.side===0)||!net.players.some(p=>p.side===1))){ net.msg="対戦は、赤組と青組の両方に1人以上必要なのだ。"; render(); return; }
  const busy=net.players.filter(p=>p.busy).map(p=>p.name+"さん").join("、");
  if(busy&&!confirm(busy+"が、編成や育成などの準備中です。このままはじめますか？")) return;
  net.msg=""; const field=net.mode==="versus"?Math.random()*3|0:net.stage;
  broadcast({t:"load",mode:net.mode,stage:field}); starting=true; /* the short wait lets a change arrive that a guest made a moment ago */
  try{ audio(); await Promise.all([preload(net.mode,field,myDeck()),new Promise(r=>setTimeout(r,300))]); } finally { starting=false; } if(net.role!=="host"||B) return;
  begin(net.mode,field,net.players);
  const s=snapshot(B), ids=net.players.map(p=>p.id), decks=net.players.map(p=>p.deck);
  broadcast({t:"start",s,ids,decks});
  enterBattleWith(s,0,decks[0]);
}
function room(m){
  m.append(header("みんなで遊ぶ（1〜4人）"));
  const name=el("input"); name.maxLength=8; name.placeholder="なまえ"; name.value=SV.name; name.oninput=()=>{ SV.name=name.value.slice(0,8); store(); };
  if(!net.role){
    const code=el("input"); code.maxLength=5; code.placeholder="部屋コード"; code.value=/^#[A-Za-z0-9]{5}$/.test(location.hash)?location.hash.slice(1).toUpperCase():"";
    m.append(row(name),row(btn("部屋を作る",hostRoom,"main big")),row(code,btn("部屋に入る",()=>joinRoom(code.value),"big")),el("div",net.msg,"warn"),
      el("p","ストーリーを協力して進めたり、育てた仲間で対戦したりできるのだ。編成や育成は、部屋に入ったあとでも変えられるのだ。","note"));
    return;
  }
  const isHost=net.role==="host";
  m.append(el("div","部屋コード"),el("div",net.code,"code"),
    row(btn("招待リンクをコピー",()=>{ const url=location.href.split("#")[0]+"#"+net.code; const done=t=>{ net.msg=t; render(); }; if(navigator.clipboard) navigator.clipboard.writeText(url).then(()=>done("コピーしたのだ。"),()=>done(url)); else done(url); }),btn("部屋を出る",()=>leaveRoom())),
    el("div",net.msg,"warn"));
  const list=el("div",undefined,"panel"); list.id="mates"; fillMates(list); roomKey=roomState();
  m.append(list,row(btn("🛡️ 編成",()=>show("deck")),btn("📖 育成",()=>show("train")),btn("✨ ガチャ",()=>show("gacha"))),el("p",Object.keys(SV.owned).length<=STARTERS.length&&SV.candy>=COST[10]?"はじめての人は、まず「ガチャ」で仲間を増やすのがおすすめなのだ。":"ここで編成や育成を変えると、次の戦いからすぐ使えるのだ。","note"),
    row(btn("協力ストーリー",()=>{ net.mode="story"; sendLobby(); render(); },net.mode==="story"?"sel":"",!isHost),btn("対戦",()=>{ net.mode="versus"; sendLobby(); render(); },net.mode==="versus"?"sel":"",!isHost)));
  if(net.mode==="story"){
    if(isHost) m.append(stagePicker(net.stage,i=>{ net.stage=i; sendLobby(); render(); }),el("div","えらんだステージ："+STAGES[net.stage].name));
    else m.append(el("div","ステージ："+(net.hard?"👹鬼 ":"")+STAGES[net.stage].name+"（部屋の主が選ぶのだ）"));
    if(net.players.length>1) m.append(el("p","人数が多いほど、敵も手ごわくなるのだ。途中から、範囲攻撃をしてくる敵も来るのだ！","note"));
  } else m.append(el("p","組を分けて、相手のお城をこわしたら勝ちなのだ。人数が少ない組は、お金が早くたまるのだ。","note"));
  if(isHost) m.append(row(btn("はじめる",startRoomBattle,"main big")));
  else m.append(el("p","部屋の主がはじめるのを待つのだ…"));
}

/* ----- input on the battle screen ----- */
(()=>{
  const cv=$("field"); let drag=null;
  cv.addEventListener("pointerdown",e=>{ if(!view) return; drag={x:e.clientX,cam:view.cam||0}; view.follow=false; $("follow").classList.remove("sel"); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove",e=>{ if(drag&&view){ const viewW=Math.max(440,Math.min(FIELD,cv.clientWidth/cv.clientHeight*380)); view.cam=drag.cam-(e.clientX-drag.x)*viewW/cv.clientWidth; } });
  ["pointerup","pointercancel"].forEach(n=>cv.addEventListener(n,()=>drag=null));
  $("wallet").onclick=()=>sendCommand({c:"wallet"});
  $("cannon").onclick=()=>sendCommand({c:"cannon"});
  $("follow").onclick=()=>{ if(view){ view.follow=!view.follow; $("follow").classList.toggle("sel",view.follow); } };
  $("quit").onclick=giveUp;
  $("speed").onclick=()=>{ OPTS.fast=!OPTS.fast; storeOpts(); speedLabel(); sfx("tap"); };
  addEventListener("keydown",e=>{
    if(screenName!=="battle"||!view) return;
    const k="12345678".indexOf(e.key);
    if(k>=0) sendCommand({c:"spawn",k});
    else if(e.key==="q"||e.key==="Q") sendCommand({c:"wallet"});
    else if(e.key===" "){ e.preventDefault(); sendCommand({c:"cannon"}); }
  });
})();
(function frame(){ renderBattle(); requestAnimationFrame(frame); })();
addEventListener("storage",e=>{ if(e.key===SAVE_KEY) takeOver(); });
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) takeOver(); });
show(/^#[A-Za-z0-9]{5}$/.test(location.hash)?"room":"home");
