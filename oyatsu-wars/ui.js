"use strict";
/* ---------- screens ---------- */
let screenName="home", worldTab=0, rarityTab=-1;
function show(name){
  screenName=name;
  $("menu").classList.toggle("hide",name==="battle"); $("battle").classList.toggle("hide",name!=="battle");
  $("overlay").classList.add("hide");
  if(name!=="battle") render();
}
function header(title){
  const h=el("div",undefined,"head");
  h.append(btn("◀ もどる",()=>show("home")),el("b",title),el("span","💰"+SV.coins+"　⭐"+SV.candy));
  return h;
}
function render(){
  const m=$("menu"); m.textContent="";
  ({home,story,deck,train,gacha,room,data}[screenName]||home)(m);
}
function home(m){
  const logo=el("div",undefined,"logo"); [33,0,44,2,5].forEach((i,k)=>logo.append(charIcon(i,k===2?84:60)));
  const list=el("div",undefined,"col");
  list.append(btn(net.role?"部屋にもどる":"ストーリー",()=>{ worldTab=STAGES[openStage()].world; show(net.role?"room":"story"); },"main big"),
    btn("みんなで遊ぶ（協力・対戦）",()=>show("room"),"big"),
    btn("編成（"+SV.deck.length+"/8）",()=>show("deck"),"big"),
    btn("育成",()=>show("train"),"big"),btn("ガチャ",()=>show("gacha"),"big"),btn("セーブデータ",()=>show("data"),"big"),
    btn("音："+(soundOn?"ON":"OFF"),()=>{ soundOn=!soundOn; render(); }));
  m.append(el("h1","おやつ大合戦"),logo,el("div","💰コイン "+SV.coins+"　⭐星あめ "+SV.candy+"　クリア "+SV.cleared.length+"/"+STAGES.length),list,
    el("p","おやつ軍団を出撃させて、ばいきん軍団のお城をこわすのだ！","note"));
}
/* stage picker used by both solo story and the host of a room */
function stagePicker(current,onPick){
  const box=el("div",undefined,"panel"), max=openStage();
  box.append(row(...WORLDS.map((w,i)=>btn(w.n,()=>{ worldTab=i; render(); },i===worldTab?"sel":"",i*6>max))));
  const grid=el("div",undefined,"stages");
  STAGES.forEach((s,i)=>{ if(s.world!==worldTab) return;
    grid.append(btn((SV.cleared.includes(i)?"✅ ":"")+(i%6+1)+" "+STAGE_NAMES[i%6]+(s.boss!=null?"（ボス）":""),()=>onPick(i),i===current?"sel":"",i>max));
  });
  box.append(el("p",WORLDS[worldTab].intro,"note"),grid); return box;
}
function story(m){
  m.append(header("ストーリー"),stagePicker(-1,i=>startSolo(i)),el("p","はじめての人は、まず「ガチャ」で仲間を増やすのがおすすめなのだ。","note"));
}
function charCard(i,size,extra,cls){
  const c=CHARS[i], b=el("button",undefined,"chara "+(cls||"")); b.style.borderColor=RARITY[c[1]].c;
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
      info.append(charIcon(i,96),el("h3",RARITY[c[1]].n+" "+c[0]+"　Lv"+o.lv+(o.plus?" ＋"+o.plus:"")),
        el("div",ROLES[c[5]].n+"　体力 "+s.hp+"　攻撃 "+s.atk+"　射程 "+s.range+"　出撃 "+s.cost+"円"),
        el("div",ABIL[s.abil]||"特殊能力なし"));
      const cost=upCost(i,o.lv);
      if(o.lv>=MAX_LV) info.append(el("div","レベル最大なのだ！"));
      else info.append(row(btn("レベルを上げる 💰"+cost,()=>{ SV.coins-=cost; o.lv++; store(); beep(880,.15); render(); },"main",SV.coins<cost),
        btn("上げられるだけ上げる",()=>{ while(o.lv<MAX_LV&&SV.coins>=upCost(i,o.lv)){ SV.coins-=upCost(i,o.lv); o.lv++; } store(); beep(990,.2); render(); },"",SV.coins<cost)));
    }
  } else info.append(el("div","下の仲間を押すと、強さを見たりレベルを上げたりできるのだ"));
  const grid=el("div",undefined,"grid");
  CHARS.forEach((c,i)=>{
    if(rarityTab>=0&&c[1]!==rarityTab) return;
    const o=SV.owned[i];
    const b=o?charCard(i,48,"Lv"+o.lv+(o.plus?"+"+o.plus:""),picked===i?"sel":""):el("button","？","chara locked");
    b.onclick=()=>{ picked=i; render(); $("menu").scrollTop=0; scrollTo(0,0); }; grid.append(b);
  });
  m.append(info,row(btn("全部",()=>{ rarityTab=-1; render(); },rarityTab<0?"sel":""),...RARITY.map((r,i)=>btn(r.n,()=>{ rarityTab=i; render(); },rarityTab===i?"sel":""))),grid);
}
const RATES=[40,38,17,5];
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
  const cost=n===10?450:50; if(SV.candy<cost) return;
  SV.candy-=cost; pulled=[];
  for(let k=0;k<n;k++) pulled.push(rollOne(n===10&&k===9?2:0));
  store(); render();
  const best=Math.max(...pulled.map(p=>CHARS[p.i][1]));
  [523,659,784,1047].slice(0,best+1).forEach((f,i)=>beep(f,.2,"square",.08,i*.1));
}
function gacha(m){
  m.append(header("おやつガチャ"),el("div","出る割合：N 40％　R 38％　SR 17％　UR 5％"),el("div","10連は最後の1回がSR以上確定。同じ仲間が出ると「＋」がついて強くなるのだ。","note"),
    row(btn("1回　⭐50",()=>pull(1),"main big",SV.candy<50),btn("10連　⭐450",()=>pull(10),"main big",SV.candy<450)));
  const grid=el("div",undefined,"grid");
  pulled.forEach((p,k)=>{ const b=charCard(p.i,64,RARITY[CHARS[p.i][1]].n+" "+p.tag,"pop"); b.style.animationDelay=k*.09+"s"; grid.append(b); });
  m.append(grid,el("p","星あめは、ストーリーのクリアや対戦でもらえるのだ。","note"));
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
      const a=el("a"); a.href=URL.createObjectURL(new Blob([JSON.stringify(SV)],{type:"application/json"})); a.download="oyatsu-wars-save.json"; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    },"main big"),btn("ファイルから読み込む",()=>file.click(),"big")),file,msg,
    row(btn("最初からやり直す",()=>{ if(confirm("セーブデータを消して最初からにします。元に戻せません。よいですか？")){ SV=freshSave(); store(); picked=null; pulled=[]; render(); } })));
}
