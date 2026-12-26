// 結果を 1 枚の絵にして、送ったり保存したりする
import { mk, fmt, DN, DC, DIFF } from './util.js';
import { bloom } from './result.js';
import { db } from './store.js';
import { toast } from './ui.js';
const img = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; });
export async function card(r) {
  const s = r.song, W = 1200, H = 675, cv = mk(W, H), c = cv.getContext('2d'), [a, b, j, lg] = await Promise.all([img(`img/bg/${s.id}_a.webp`), img(`img/bg/${s.id}_b.webp`), img(`img/jk/${s.id}.webp`), img('img/logo.webp')]), M = (px, w) => `${px}px mochiy, zenmaru, sans-serif`, Z = px => `700 ${px}px zenmaru, sans-serif`;
  if (a) c.drawImage(a, 0, 0, W, H); if (b) c.drawImage(b, 0, 0, W, H); c.fillStyle = 'rgba(18,14,54,.46)'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,253,245,.95)'; c.beginPath(); c.roundRect(40, 40, W - 80, H - 80, 40); c.fill();
  c.save(); c.beginPath(); c.roundRect(76, 76, 330, 330, 26); c.clip(); if (j) c.drawImage(j, 76, 76, 330, 330); c.restore(); const T = (t, x, y, f, k, al = 'left', mx = 0) => { c.font = f; c.fillStyle = k; c.textAlign = al; c.textBaseline = 'alphabetic'; mx ? c.fillText(t, x, y, mx) : c.fillText(t, x, y); };
  T(s.t, 76, 462, M(38), '#2d2a55', 'left', 346); T(s.s.length > 4 ? 'みんなで合唱' : s.s.join('・'), 76, 500, Z(22), '#6a6590', 'left', 346); c.fillStyle = DC[r.diff]; c.beginPath(); c.roundRect(76, 520, 250, 46, 23); c.fill(); T(`${DN[r.diff]}　レベル ${s.lv[DIFF.indexOf(r.diff)]}`, 201, 551, Z(22), '#fff', 'center', 230); if (lg) c.drawImage(lg, 880, 500, 260, 122);
  const bl = bloom(r.rank, r.base, r.clear, 300); bl.draw(2); c.drawImage(bl.cv, 850, 70, 290, 290); T(r.fc ? (r.ap ? '全部パーフェクト！' : 'フルコンボ！') : r.clear ? 'クリア！' : r.bloom, 995, 392, M(34), r.fc ? '#d98200' : '#2f8a4e', 'center', 300);
  if (db.name) T(db.name, 450, 124, Z(28), '#6a6590', 'left', 380); T(fmt(r.score), 450, 212, M(78), '#2d2a55', 'left', 400); [['PERFECT', '#b8296a'], ['GREAT', '#1f7a3a'], ['GOOD', '#1f5a9a'], ['MISS', '#5a5478']].forEach(([t, k], i) => { T(t, 450, 268 + i * 44, M(24), k); T(String(r.cnt[i]), 720, 268 + i * 44, M(28), '#2d2a55', 'right'); }); T('最大コンボ', 450, 462, Z(24), '#6a6590'); T(String(r.max), 720, 464, M(32), '#2d2a55', 'right'); T('ずれ', 450, 506, Z(24), '#6a6590'); T(`${r.avg > 0 ? '+' : ''}${r.avg.toFixed(1)} ミリ秒`, 720, 506, Z(24), '#2d2a55', 'right');
  return cv;
}
export async function shareCard(r) {
  try { const cv = await card(r), b = await new Promise(k => cv.toBlob(k, 'image/png')), f = new File([b], 'watagebeat9.png', { type: 'image/png' }); if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `わたげビート9_${r.song.t}_${DN[r.diff]}.png`.replace(/[\\/:*?"<>|]/g, ''); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('結果の絵を保存したのだ'); } catch (e) { if (e.name !== 'AbortError') { console.error(e); toast('絵にできなかったのだ'); } }
}
