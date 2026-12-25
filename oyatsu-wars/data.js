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
/* name, rarity, shape, colour, accessory, role, ability */
const CHARS=[
 ["もちまる",0,"mochi","#fff6ea","","tank",""],
 ["だんご三兄弟",0,"dango","#ff9ec4","","melee",""],
 ["おにぎり兵",0,"onigiri","#ffffff","helmet","melee",""],
 ["クッキー剣士",0,"cookie","#d99a52","sword","melee",""],
 ["プリン",0,"pudding","#ffd95a","","tank",""],
 ["あめっこ",0,"candy","#ff6b6b","","fast",""],
 ["せんべい盾",0,"senbei","#c98b45","shield","tank",""],
 ["たこやき砲",0,"takoyaki","#c9772f","","ranged",""],
 ["ドーナツ",0,"donut","#f28fb0","","splash",""],
 ["メロンパン",0,"melonpan","#c9e06a","band","melee",""],
 ["バナナ走者",0,"banana","#ffe14d","band","fast",""],
 ["ましゅまろ",0,"marshmallow","#ffe3ee","","tank","revive"],
 ["ポップコーン",0,"popcorn","#fff0b0","","ranged",""],
 ["ソフトくん",0,"icecream","#f4fbff","","support","heal"],
 ["大福ナース",1,"daifuku","#f7d9e8","ribbon","support","heal"],
 ["たいやき侍",1,"taiyaki","#dd9a45","sword","melee","crit"],
 ["ショート騎士",1,"cake","#fff4f0","helmet","melee","kb"],
 ["チョコ板将軍",1,"chocolate","#7a4a2b","shield","tank","slow"],
 ["カップケーキ魔女",1,"cupcake","#b58cf0","wizard","ranged","slow"],
 ["クレープ弓手",1,"crepe","#ffd9a0","bow","ranged",""],
 ["すいか番長",1,"watermelon","#4fbf5a","band","splash","kb"],
 ["りんごあめ忍者",1,"apple","#e8343f","ninja","fast","crit"],
 ["マカロン天使",1,"macaron","#9fe3d6","wings","support","heal"],
 ["クロワッサン",1,"croissant","#e8a94f","cape","fast","money"],
 ["パフェ嬢",1,"parfait","#ff9ec4","ribbon","ranged","money"],
 ["かしわもち力士",1,"mochi","#cfe8a8","band","giant","kb"],
 ["焼きだんご槍兵",1,"dango","#c67a3a","spear","melee","base"],
 ["ツナおに突撃隊",1,"onigiri","#ffd9c2","spear","fast","base"],
 ["ココアクッキー盾",1,"cookie","#6e4630","shield","tank",""],
 ["ソーダあめ弾",1,"candy","#5ecbff","","ranged","slow"],
 ["チーズ蒸しパン",1,"pudding","#ffe9a8","chef","splash",""],
 ["のり塩せんべい",1,"senbei","#a8b85a","hammer","melee","boss"],
 ["ドラたこ楽団",2,"takoyaki","#e09a3a","drum","splash","freeze"],
 ["王様ドーナツ",2,"donut","#ffd34d","crown","giant",""],
 ["雷おこしメロン",2,"melonpan","#ffb03a","hammer","splash","crit"],
 ["バナナ船長",2,"banana","#ffd21f","cape","melee","money"],
 ["雪見ましゅまろ",2,"marshmallow","#dff4ff","wizard","sniper","freeze"],
 ["ポップ花火師",2,"popcorn","#ffc6dd","band","sniper",""],
 ["トリプルアイス",2,"icecream","#ffb6c8","staff","ranged","freeze"],
 ["白玉聖女",2,"daifuku","#ffffff","halo","support","heal"],
 ["黄金たいやき",2,"taiyaki","#ffcf2e","crown","fast","base"],
 ["ウェディングケーキ",2,"cake","#ffffff","ribbon","giant","revive"],
 ["カカオ魔人",2,"chocolate","#4b2a1a","horns","splash","boss"],
 ["苺クレープ勇者",2,"crepe","#ff8fa3","sword","melee","boss"],
 ["すいか大王",3,"watermelon","#2e9d48","crown","giant","kb"],
 ["りんご飴の姫",3,"apple","#ff4f7b","halo","sniper","slow"],
 ["虹色マカロン",3,"macaron","#c6a4ff","wings","fast","crit"],
 ["三ツ星パティシエ",3,"cupcake","#ffffff","chef","support","heal"],
 ["伝説の焼きたて",3,"croissant","#ff9a2e","sword","melee","revive"],
 ["天上パフェ龍",3,"parfait","#7fe7ff","horns","sniper","freeze"]
];
const STARTERS=[0,1,2,3,7];
/* enemy germs: name, shape, colour, hp, atk, range, itv, spd, money, size, ability, area */
const FOES=[
 ["ばいきん坊","germ","#9b6ad6",200,25,35,1.4,40,30,1,"",0],
 ["かびまる","mold","#6fae7a",520,35,35,1.8,28,55,1.1,"",0],
 ["むしば虫","bug","#8a5a3c",260,45,40,1,75,45,1,"",0],
 ["とげウイルス","virus","#e05a6a",300,110,200,2.4,32,70,1,"",0],
 ["ねばねば","blob","#8fd14f",900,60,45,2,24,90,1.2,"slow",1],
 ["黒かび兵","mold","#44505e",1400,120,45,1.6,32,130,1.3,"",0],
 ["高速むしば","bug","#c2413b",420,80,35,.6,110,85,1,"",0],
 ["毒ウイルス","virus","#7b3fbf",650,260,280,3.4,26,160,1.2,"",1],
 ["ばい菌大将","boss","#6b3fa0",5000,200,80,2,22,600,2,"kb",1],
 ["かび将軍","boss","#3f8f5a",9000,280,100,2.4,20,800,2.2,"slow",1],
 ["虫歯ドリル","boss","#a3562f",11000,200,60,.9,30,1000,2.3,"",1],
 ["氷室の主","boss","#4f8fd6",7000,230,220,3,18,1200,2.4,"freeze",1],
 ["虫歯大王","boss","#2b1d3f",20000,420,150,2.6,18,2000,2.8,"kb",1]
];
const WORLDS=[
 {n:"台所の乱",bg:["#ffe8c2","#f4c58a"],pool:[0,1,2],boss:8,intro:"夜の台所に、ばいきん軍団が現れた。おやつたちは、みんなの歯を守るために立ち上がった！",outro:"ばい菌大将は逃げていった。「冷蔵庫の仲間が黙っていないぞ！」"},
 {n:"冷蔵庫の奥",bg:["#d9f1ff","#8fc4ea"],pool:[0,1,3,4],boss:11,intro:"忘れられた食べ物の奥で、氷室の主が眠りから覚めた。",outro:"冷蔵庫に平和が戻った。しかし、かびの胞子が食器棚へ飛んでいく……。"},
 {n:"食器棚の森",bg:["#e3f5d0","#9bcb83"],pool:[1,2,4,5],boss:9,intro:"食器棚はかびの森になっていた。かび将軍を止めるのだ！",outro:"かび将軍は白旗をあげた。「大王は歯みがき谷を越えた先だ」"},
 {n:"歯みがき谷",bg:["#ffdbe6","#d992b5"],pool:[2,3,5,6],boss:10,intro:"歯ブラシの橋が壊された。谷では虫歯ドリルがうなっている。",outro:"橋が直った。いよいよ虫歯城が見えてきた！"},
 {n:"虫歯城",bg:["#8b6fb8","#3b2a58"],pool:[3,4,5,6,7],boss:12,intro:"黒い城の上で、虫歯大王が笑う。「甘いものは全部わしのものじゃ！」",outro:"虫歯大王は反省して、毎晩歯をみがくと約束した。おやつと歯は、仲直りしたのだった。おしまい！"}
];
const STAGE_NAMES=["入り口","曲がり角","まんなか","深いところ","決戦前","親玉"];
const STAGES=[];
WORLDS.forEach((w,wi)=>STAGE_NAMES.forEach((sn,si)=>{
  const i=wi*6+si, waves=[];
  const pick=k=>w.pool[k%w.pool.length];
  waves.push({e:pick(0),at:3,every:Math.max(3.2,7-si*.5),n:999});
  waves.push({e:pick(1),at:18,every:Math.max(7,15-si),n:999});
  if(si>=1) waves.push({e:pick(2),at:38,every:Math.max(9,18-si),n:999});
  if(si>=3) waves.push({e:pick(3),at:60,every:20,n:999});
  if(si>=4) waves.push({e:pick(4),at:80,every:24,n:999});
  STAGES.push({world:wi,name:w.n+" "+(si+1)+"「"+STAGE_NAMES[si]+"」",waves,mult:Math.pow(1.062,i),
    baseHp:Math.round(1500*Math.pow(1.085,i)),boss:si===5?w.boss:si===3&&wi>0?WORLDS[wi-1].boss:null,first:si===5?1000:300,coins:300+100*i});
}));
