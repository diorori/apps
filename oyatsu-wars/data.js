"use strict";
/* ---------- characters, enemies and stages (all original) ---------- */
const RARITY=[{n:"N",c:"#9aa7b8",m:1,cm:1},{n:"R",c:"#4fc3f7",m:1.25,cm:1.1},{n:"SR",c:"#ffca3a",m:1.6,cm:1.25},{n:"UR",c:"#ff6fd8",m:2.1,cm:1.4}];
const ROLES={
 tank:{n:"かべ役",cost:75,hp:420,atk:22,range:35,itv:1.6,spd:38,cd:3,kb:3},
 melee:{n:"近接",cost:150,hp:320,atk:75,range:40,itv:1.2,spd:46,cd:4,kb:3},
 fast:{n:"はやい",cost:220,hp:260,atk:52,range:35,itv:.6,spd:100,cd:5,kb:4},
 ranged:{n:"遠距離",cost:400,hp:240,atk:150,range:220,itv:2.2,spd:34,cd:8,kb:3},
 splash:{n:"範囲",cost:550,hp:560,atk:140,range:90,itv:2.4,spd:30,cd:11,kb:3,area:1},
 sniper:{n:"超遠距離",cost:900,hp:340,atk:480,range:390,itv:4,spd:22,cd:22,kb:2,area:1},
 giant:{n:"大型",cost:1200,hp:2800,atk:300,range:65,itv:2.2,spd:26,cd:30,kb:3,area:1},
 support:{n:"回復",cost:350,hp:300,atk:40,range:160,itv:1.6,spd:36,cd:10,kb:3,heal:1}
};
const ABIL={slow:"当てた敵をおそくする",freeze:"ときどき敵を止める",kb:"敵をふっとばす",base:"お城に3倍ダメージ",crit:"ときどき会心の一撃",money:"倒すとお金が多い",revive:"1回だけ復活する",boss:"ボスに2倍ダメージ",heal:"味方を回復する","":""};
/* name, rarity, body, colour, accessory, role, ability, filling */
const CHARS=[
 ["もちスラ", 0, "dome", "#f4f6ff", "", "tank", "", "bubbles"],
 ["さんしょくスラ", 0, "twin", "#ff9ec4", "", "melee", "", "flower"],
 ["かぶとスラ", 0, "dome", "#cfe4ff", "helmet", "melee", "", "bubbles"],
 ["クッキースラ剣士", 0, "drip", "#d99a52", "sword", "melee", "", "choco"],
 ["プリンスラ", 0, "wide", "#ffd95a", "", "tank", "", "bubbles"],
 ["いちごスラ", 0, "drop", "#ff5a6e", "", "fast", "", "seeds"],
 ["たてもちスラ", 0, "cube", "#c98b45", "shield", "tank", "", "choco"],
 ["しょうゆスラ砲", 0, "dome", "#c9772f", "", "ranged", "", "bubbles"],
 ["ももスラ", 0, "cloud", "#ff9fc0", "", "splash", "", "hearts"],
 ["メロンスラ", 0, "dome", "#a8e05a", "band", "melee", "", "seeds"],
 ["レモンスラ走者", 0, "drop", "#ffe14d", "band", "fast", "", "bubbles"],
 ["ましゅスラ", 0, "bunny", "#ffe3ee", "", "tank", "revive", "hearts"],
 ["ソーダスラ弾", 0, "drip", "#7fd8ff", "", "ranged", "", "bubbles"],
 ["ミルクスラ", 0, "drop", "#eef8ff", "", "support", "heal", "flower"],
 ["なーすスラ", 1, "dome", "#ffc4dc", "ribbon", "support", "heal", "hearts"],
 ["ひっさつスラ侍", 1, "cat", "#dd9a45", "sword", "melee", "crit", "leaf"],
 ["ショートスラ騎士", 1, "cube", "#ffdfe6", "helmet", "melee", "kb", "seeds"],
 ["チョコスラ将軍", 1, "cube", "#8a5434", "shield", "tank", "slow", "choco"],
 ["グレープスラ魔女", 1, "drop", "#a87cf0", "wizard", "ranged", "slow", "stars"],
 ["はちみつスラ弓手", 1, "dome", "#ffc44a", "bow", "ranged", "", "flower"],
 ["すいかスラ番長", 1, "wide", "#52c862", "band", "splash", "kb", "seeds"],
 ["あんずスラ忍者", 1, "cat", "#ff5a4a", "ninja", "fast", "crit", "leaf"],
 ["てんしスラ", 1, "cloud", "#9fe8da", "wings", "support", "heal", "stars"],
 ["にんじゃマントスラ", 1, "cat", "#f0a840", "cape", "fast", "money", "stars"],
 ["パフェスラ嬢", 1, "twin", "#ff8fc8", "ribbon", "ranged", "money", "hearts"],
 ["どすこいスラ力士", 1, "wide", "#c4e890", "band", "giant", "kb", "leaf"],
 ["きなこスラ槍兵", 1, "tall", "#d8a860", "spear", "melee", "base", "choco"],
 ["ツナスラ突撃隊", 1, "drop", "#ffb08a", "spear", "fast", "base", "bubbles"],
 ["ココアスラ盾", 1, "cube", "#7a5038", "shield", "tank", "", "choco"],
 ["クリスタルスラ弾", 1, "drop", "#4ab8ff", "", "ranged", "slow", "stars"],
 ["チーズスラ料理長", 1, "wide", "#ffe490", "chef", "splash", "", "bubbles"],
 ["まっちゃスラ槌", 1, "tall", "#9ab84a", "hammer", "melee", "boss", "leaf"],
 ["ドラムスラ楽団", 2, "twin", "#ffa53a", "drum", "splash", "freeze", "stars"],
 ["王様スラ", 2, "drip", "#ffd34d", "crown", "giant", "", "stars"],
 ["かみなりスラ", 2, "cat", "#ffb822", "hammer", "splash", "crit", "stars"],
 ["キャプテンスラ", 2, "tall", "#ffdb2a", "cape", "melee", "money", "bubbles"],
 ["雪見スラ賢者", 2, "cloud", "#cdeeff", "wizard", "sniper", "freeze", "stars"],
 ["はなびスラ師", 2, "bunny", "#ffb0e0", "band", "sniper", "", "flower"],
 ["トリプルスラ魔導", 2, "twin", "#ffa8c0", "staff", "ranged", "freeze", "hearts"],
 ["白玉スラ聖女", 2, "dome", "#ffffff", "halo", "support", "heal", "flower"],
 ["黄金スラ", 2, "drip", "#ffc814", "crown", "fast", "base", "stars"],
 ["花嫁スラ", 2, "twin", "#fff0f8", "ribbon", "giant", "revive", "flower"],
 ["カカオスラ魔人", 2, "tall", "#6a3a3e", "horns", "splash", "boss", "choco"],
 ["苺スラ勇者", 2, "dome", "#ff7088", "sword", "melee", "boss", "seeds"],
 ["覇王すいかスラ", 3, "drip", "#2fb050", "crown", "giant", "kb", "galaxy"],
 ["姫りんごスラ", 3, "bunny", "#ff4f86", "halo", "sniper", "slow", "galaxy"],
 ["虹色スラ", 3, "cat", "#b894ff", "wings", "fast", "crit", "galaxy"],
 ["三ツ星スラシェフ", 3, "cloud", "#f0fbff", "chef", "support", "heal", "galaxy"],
 ["伝説のスラ剣聖", 3, "tall", "#ff8a22", "sword", "melee", "revive", "galaxy"],
 ["天空スラ龍", 3, "drip", "#5fe0ff", "horns", "sniper", "freeze", "galaxy"]
];
const STARTERS=[0,1,2,3,7];
/* enemy monsters: name, kind, colour, hp, atk, range, itv, spd, money, size, ability, area */
const FOES=[
 ["どろぼうネズミ","rat","#9a8ab8",200,25,35,1.4,50,30,1,"",0],
 ["のろいのクマ人形","teddy","#b07a52",520,35,35,1.8,35,55,1.1,"",0],
 ["くいしん坊ギツネ","fox","#e8802e",260,45,40,1,94,45,1,"",0],
 ["いたずらカラス","crow","#4a4266",300,110,200,2.4,40,70,1,"",0],
 ["つぎはぎ人形","ragdoll","#5fa878",900,60,45,2,30,90,1.2,"slow",1],
 ["ぜんまい兵隊","soldier","#3a5ab0",1400,120,45,1.6,40,130,1.2,"",0],
 ["はやてコウモリ","bat","#7a3a88",420,80,35,.6,137,85,1,"",0],
 ["あやつりピエロ","clown","#8a3fbf",650,260,280,3.4,32,160,1.2,"",1],
 ["暴れイノシシ大将","boar","#9a5a48",5000,200,80,2,22,600,1.9,"kb",1],
 ["くるみ割り将軍","nutcracker","#c8343f",9000,280,100,2.4,20,800,1.85,"slow",1],
 ["鉄ツメのオオカミ","wolf","#6a7088",11000,200,60,.9,30,1000,2,"",1],
 ["氷の大グマ","polar","#dcecfa",7000,230,220,3,18,1200,2.1,"freeze",1],
 ["人形使いの魔王","puppeteer","#4a2a70",20000,420,150,2.6,18,2000,2.1,"kb",1]
];
const WORLDS=[
 {n:"台所の乱",bg:["#ffe8c2","#f4c58a"],pool:[0,1,2],boss:8,intro:"夜の台所に、おやつを狙う動物たちと呪いの人形が現れた。おやつスライムたちは、ぷるんと立ち上がった！",outro:"イノシシ大将は逃げていった。「冷蔵庫の仲間が黙っていないぞ！」"},
 {n:"冷蔵庫の奥",bg:["#d9f1ff","#8fc4ea"],pool:[0,1,3,4],boss:11,intro:"冷蔵庫の奥で、氷の大グマが眠りから覚めた。",outro:"冷蔵庫に平和が戻った。しかし、人形たちの足あとが食器棚へ続いている……。"},
 {n:"食器棚の森",bg:["#e3f5d0","#9bcb83"],pool:[1,2,4,5],boss:9,intro:"食器棚の森で、くるみ割り将軍が人形の軍隊を並べている。止めるのだ！",outro:"将軍は白旗をあげた。「魔王様は泡の谷の先だ」"},
 {n:"せっけん泡の谷",bg:["#ffdbe6","#d992b5"],pool:[2,3,5,6],boss:10,intro:"泡の谷の橋が壊された。鉄ツメのオオカミがうなっている。",outro:"橋が直った。いよいよ人形の城が見えてきた！"},
 {n:"人形の城",bg:["#8b6fb8","#3b2a58"],pool:[3,4,5,6,7],boss:12,intro:"黒い城の上で、人形使いの魔王が笑う。「おやつも動物も、みんなわしのあやつり人形じゃ！」",outro:"糸が切れて、人形も動物も正気に戻った。魔王も一緒におやつを食べて、仲直り。おしまい！"}
];
const STAGE_NAMES=["入り口","曲がり角","まんなか","深いところ","決戦前","親玉"];
const STAGES=[];
WORLDS.forEach((w,wi)=>STAGE_NAMES.forEach((sn,si)=>{
  const i=wi*6+si, waves=[];
  const pick=k=>w.pool[k%w.pool.length];
  waves.push({e:pick(0),at:1,every:Math.max(2.6,5.5-si*.45),n:999});
  waves.push({e:pick(1),at:8,every:Math.max(6,11-si),n:999});
  waves.push({e:pick(2),at:20,every:Math.max(8,14-si),n:999});
  /* a pack rushes in now and then */
  waves.push({e:pick(0),at:30,every:28,n:999,count:3+Math.floor(wi/2)});
  if(si>=1||wi>0) waves.push({e:pick(3),at:40,every:14,n:999});
  if(si>=3) waves.push({e:pick(4),at:60,every:17,n:999});
  STAGES.push({world:wi,name:w.n+" "+(si+1)+"「"+STAGE_NAMES[si]+"」",waves,mult:1.75*Math.pow(1.037,i),
    baseHp:Math.round(2500*Math.pow(1.085,i)),boss:si===5?w.boss:si===3&&wi>0?WORLDS[wi-1].boss:null,first:si===5?1000:300,coins:300+100*i});
}));
