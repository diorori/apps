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
/* name, rarity, title, colour, thing in hand, role, ability, element */
const CHARS=[
 ["プルン", 0, "はじまりの盾", "#4fdc9c", "", "tank", "", "jelly"],
 ["ポコ", 0, "げんこつ見習い", "#ff9a5a", "", "melee", "", "jelly"],
 ["カブト", 0, "鉄かぶと兵", "#8fb0ff", "spear", "melee", "", "steel"],
 ["ソルド", 0, "見習い剣士", "#38b0f0", "sword", "melee", "", "steel"],
 ["モッチ", 0, "どっしり壁", "#ffd860", "", "tank", "", "jelly"],
 ["ピコット", 0, "早足スカウト", "#ff6a88", "", "fast", "", "wind"],
 ["タテロー", 0, "木の盾番", "#c08a50", "woodshield", "tank", "", "earth"],
 ["ポンプ", 0, "水でっぽう隊", "#3f96f0", "", "ranged", "", "water"],
 ["ボンバ", 0, "ばくだん小僧", "#34344e", "", "splash", "", "fire"],
 ["キノッピ", 0, "きのこ拳士", "#f4e4cc", "", "melee", "", "leaf"],
 ["ビリット", 0, "電光ランナー", "#ffe048", "", "fast", "", "thunder"],
 ["ホネマル", 0, "何度も起きる骨", "#a898ff", "", "tank", "revive", "dark"],
 ["シャボ", 0, "泡はなち", "#7fdcf8", "", "ranged", "", "water"],
 ["モモナ", 0, "いやしの花", "#ffa8d0", "", "support", "heal", "leaf"],
 ["ナースィ", 1, "戦場の看護師", "#ffb8d4", "", "support", "heal", "light"],
 ["ハヤテ", 1, "流れ者の侍", "#c88040", "katana", "melee", "crit", "wind"],
 ["ガレス", 1, "白銀の騎士", "#dfe8f8", "sword", "melee", "kb", "steel"],
 ["ロックス", 1, "岩石の将軍", "#8f8a80", "goldshield", "tank", "slow", "earth"],
 ["メルル", 1, "葡萄色の魔女", "#9a5cf0", "staff", "ranged", "slow", "dark"],
 ["ロビン", 1, "森の射手", "#5cc84a", "bow", "ranged", "", "leaf"],
 ["バンチョー", 1, "荒波の番長", "#4a8af0", "", "splash", "kb", "water"],
 ["カゲマル", 1, "影走りの忍", "#4a55a8", "shuriken", "fast", "crit", "dark"],
 ["セラフィ", 1, "白羽の使い", "#a8f0e4", "", "support", "heal", "light"],
 ["ジャック", 1, "月夜の怪盗", "#7a48e8", "", "fast", "money", "dark"],
 ["マネッタ", 1, "宝石商人", "#ff7ac0", "", "ranged", "money", "gold"],
 ["ゴウリキ", 1, "大地の力士", "#f0b080", "", "giant", "kb", "earth"],
 ["ランスロ", 1, "城くずしの槍兵", "#dcb060", "lance", "melee", "base", "steel"],
 ["トッシン", 1, "ドリル突撃兵", "#ff7a4a", "", "fast", "base", "steel"],
 ["バルク", 1, "鋼鉄の大盾", "#7a88a0", "greatshield", "tank", "", "steel"],
 ["フロスト", 1, "氷の射手", "#68b8f0", "", "ranged", "slow", "ice"],
 ["バーナ", 1, "灼熱の炎術士", "#ff7a58", "", "splash", "", "fire"],
 ["ゴンゾ", 1, "岩くだきの槌", "#b08868", "hammer", "melee", "boss", "earth"],
 ["ドンドラ", 2, "雷太鼓の楽士", "#ff9a40", "drum", "splash", "freeze", "thunder"],
 ["レオン", 2, "黄金の獅子王", "#ffb030", "", "giant", "", "gold"],
 ["ライガ", 2, "雷鳴の虎", "#f8d030", "thunderhammer", "splash", "crit", "thunder"],
 ["バイロン", 2, "大海賊の船長", "#3f70e0", "cutlass", "melee", "money", "water"],
 ["ユキヒメ", 2, "雪の賢者", "#cfe4fa", "icestaff", "sniper", "freeze", "ice"],
 ["ハナビ", 2, "夜空の花火師", "#f04898", "", "sniper", "", "fire"],
 ["トリニティ", 2, "三色の魔導師", "#ff7a90", "staff", "ranged", "freeze", "rainbow"],
 ["ルミナ", 2, "光の聖女", "#fff4dc", "sunstaff", "support", "heal", "light"],
 ["ゴルド", 2, "黄金の疾風", "#f0b828", "", "fast", "base", "gold"],
 ["フェニス", 2, "不死の火の鳥", "#ff7a50", "", "giant", "revive", "fire"],
 ["マグナス", 2, "溶岩の魔人", "#ff5a28", "", "splash", "boss", "fire"],
 ["アレス", 2, "紅蓮の勇者", "#f04058", "holysword", "melee", "boss", "light"],
 ["ガイア", 3, "大地の覇王", "#8a9a70", "", "giant", "kb", "earth"],
 ["ヴィーナ", 3, "月光の女神", "#ff90c8", "", "sniper", "slow", "light"],
 ["プリズマ", 3, "虹色の翼", "#b070ff", "", "fast", "crit", "rainbow"],
 ["ソラリス", 3, "太陽の聖王", "#ffe8a8", "sunstaff", "support", "heal", "light"],
 ["レイジン", 3, "無双の剣聖", "#ff4a38", "flamesword", "melee", "revive", "fire"],
 ["ゼルディア", 3, "天空の龍神", "#38b4f8", "", "sniper", "freeze", "thunder"]
];
const STARTERS=[0,1,2,3,7];
/* enemy monsters: name, kind, colour, hp, atk, range, itv, spd, money, size, ability, area */
const FOES=[
 ["ヤミネズミ","rat","#9a8ab8",200,25,35,1.4,50,30,1,"",0],
 ["呪いのテディ","teddy","#b07a52",520,35,35,1.8,35,55,1.1,"",0],
 ["ほむらギツネ","fox","#e8802e",260,45,40,1,94,45,1,"",0],
 ["ヤミガラス","crow","#4a4266",300,110,200,2.4,40,70,1,"",0],
 ["つぎはぎドール","ragdoll","#5fa878",900,60,45,2,30,90,1.2,"slow",1],
 ["ブリキ兵","soldier","#3a5ab0",1400,120,45,1.6,40,130,1.2,"",0],
 ["ヴァンプバット","bat","#7a3a88",420,80,35,.6,137,85,1,"",0],
 ["マッドピエロ","clown","#8a3fbf",650,260,280,3.4,32,160,1.2,"",1],
 ["大猛牙 ボルグ","boar","#9a5a48",5000,200,80,2,22,600,1.9,"kb",1],
 ["黄金人形 ファラオン","nutcracker","#c8343f",9000,280,100,2.4,20,800,1.85,"slow",1],
 ["鋼牙狼 ガルム","wolf","#6a7088",11000,200,60,.9,30,1000,2,"",1],
 ["氷獣王 グラシア","polar","#dcecfa",7000,230,220,3,18,1200,2.1,"freeze",1],
 ["人形魔王 マリオネス","puppeteer","#4a2a70",20000,420,150,2.6,18,2000,2.1,"kb",1]
];
const WORLDS=[
 {n:"はじまりの草原",bg:["#4a9cf0","#cfeeff"],pool:[0,1,2],boss:8,intro:"平和な草原に、魔物になった動物と呪いの人形が押しよせた。スライムたちよ、剣をとれ！",outro:"ボルグは正気に戻り、北の雪山を指した。「氷の王も、あやつられている……助けてやってくれ」"},
 {n:"白銀の雪山",bg:["#5a9ae0","#eaf6ff"],pool:[0,1,3,4],boss:11,intro:"吹雪の雪山で、氷獣王グラシアが怒りの声をあげている。寒さに負けず、頂上をめざせ！",outro:"吹雪がやんだ。グラシアの足あとの横に、砂漠へ続く人形の足あとが残っていた。"},
 {n:"灼熱の砂漠",bg:["#f0a850","#ffe8b8"],pool:[1,2,4,5],boss:9,intro:"砂にうもれた神殿で、黄金人形ファラオンが目を覚ました。人形の軍隊をけちらすのだ！",outro:"ファラオンは静かに眠りについた。「魔王の糸は、魔の森の奥から伸びている……」"},
 {n:"まよいの魔の森",bg:["#2a5a3a","#9ad08a"],pool:[2,3,5,6],boss:10,intro:"昼でも暗い魔の森。鋼の牙をもつ狼ガルムが、侵入者をまっている。",outro:"森に光が差しこんだ。木々の向こうに、いよいよ魔王の城が見えてきた！"},
 {n:"人形魔王の城",bg:["#5a2a78","#1c0c30"],pool:[3,4,5,6,7],boss:12,intro:"人形魔王マリオネスが高らかに笑う。「動物も、人形も、おまえたちスライムも、みんな我があやつり人形だ！」",outro:"魔王の糸がすべて切れ、魔物たちは元の姿に戻った。世界に平和が戻り、スライムたちは伝説になった。"}
];
const STAGE_NAMES=["はじまり","進軍","激突","猛攻","最後のとりで","大ボス決戦"];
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
