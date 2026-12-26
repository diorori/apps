// 遊び方・クレジット
import { h, coarse } from './util.js';
import { dialog, head, face, btn } from './ui.js';
import { go } from './app.js';
import { back } from './back.js';
import { LANE } from './wata.js';
import { SONGS } from './songs.js';
import { sky } from './title.js';
const card = (img, t, ...p) => h('div.hc', null, h('img', { src: `img/help/${img}.webp`, alt: '', width: 480, height: 270, loading: 'lazy' }), h('h3', null, t), p.map(q => h('p', null, q)));
export function howto() {
  const t = coarse(); return dialog('遊び方', [h('div.hg', null,
    card('tap', '線に重なったら、ぽふっ', t ? '玉が下の線に重なる瞬間に、そのレーンをさわるのだ。レーンのどこをさわってもよいのだ。' : 'ふつうは S D F スペース J K L、かんたんは D F スペース J K の 5 つなのだ。画面をさわっても遊べるのだ。'),
    card('hold', 'のびた玉は、押しつづける', '茎がのびた玉は、頭で押して、終わりまで押したままにするのだ。'),
    card('chord', '白い線は、いっしょに', '線でつながった玉は、同時に押すのだ。'),
    card('roll', 'わたげ連打！', '黄色い帯の間は、どのボタンを連打してもよいのだ。打った数だけ点が増えるのだ。'),
    card('gauge', 'わたげを 70% まで育てる', 'うまく打つとわたげが育つのだ。終わったときに 70% をこえていたらクリアで、タイトルの野原に花が 1 本咲くのだ。'),
    card('diff', '難しさは 4 つ', 'かんたんは 5 ボタン、ふつうは 7 ボタン、むずかしいとおには 9 ボタンなのだ。れんしゅうでは、ゆっくりにもできるのだ。')),
  h('p.nt', null, '音と玉がずれて感じるときは、「設定」の「ずれ調整」でなおせるのだ。')], [['わかったのだ', true, 'main']], { cls: 'wide' });
}
export function credit(root) {
  back({ id: 'title' + sky(), ac: '#ffc93c' }); const N = [...new Set(SONGS.flatMap(s => s.s))].filter(n => n), out = () => go('title'), sec = (t, ...k) => h('section.pn', null, h('h2', null, t), k), a = (t, u) => h('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, t);
  root.append(head('クレジット', out), h('div.op', null,
    sec('歌', h('p', null, '歌声は、音声合成ソフト ', a('VOICEVOX', 'https://voicevox.hiroshiba.jp/'), ' で作りました。'), h('ul.cr', null, ['ずんだもん', '四国めたん', '春日部つむぎ', '雨晴はう', '波音リツ', '冥鳴ひまり', '九州そら', 'WhiteCUL', '玄野武宏', '白上虎太郎', '青山龍星', '剣崎雌雄'].map(n => h('li', null, 'VOICEVOX:' + n))), h('p.nt', null, '画面に出てくる「わたげの子」は、このゲームのために描いたオリジナルのキャラクターです。歌い手の公式のイラストではありません。')),
    sec('曲・歌詞・譜面・絵・プログラム', h('p', null, `${SONGS.length} 曲の作詞・作曲・編曲、譜面、絵、プログラムは、AI の Claude（Anthropic）が、わたげビート9 のために新しく作りました。`)),
    sec('演奏に使った楽器の音', h('ul', null, h('li', null, 'GeneralUser GS ― S. Christian Collins'), h('li', null, 'MuseScore_General ― Frank Wen, Michael Cowgill, S. Christian Collins ほか（MIT License）'), h('li', null, 'Karoryfer Samples（CC0）'), h('li', null, 'jRhodes3c ― Learjeff Innis'))),
    sec('フォント', h('p', null, 'Zen Maru Gothic、Mochiy Pop One、Reggae One、Dela Gothic One、DotGothic16、Yuji Syuku、Kaisei Decol、Potta One、Rampart One、Train One、Shippori Mincho、Stick、Hachi Maru Pop、RocknRoll One（いずれも SIL Open Font License 1.1）'), h('p', null, a('利用条件の全文', 'licenses.txt'))),
    sec('対戦の通信', h('p', null, a('PeerJS', 'https://peerjs.com/'), '（MIT License）を使っています。'))));
  return { back: out };
}
