// タイトル。9 ひきのわたげの子が並ぶ野原（クリアした譜面の数だけ花が咲く）
import { h, $, mk, clamp, coarse } from './util.js';
import { wata, seed, clock, LANE, NAMES9, rng, rgba, mix, TAU } from './wata.js';
import { btn, ibtn, toast, dialog } from './ui.js';
import { go } from './app.js';
import { back } from './back.js';
import { db, S, save, flowers, keysOf } from './store.js';
import { SONGS } from './songs.js';
import * as A from './audio.js';
import { howto } from './help.js';

const DI = { easy: 0, normal: 1, hard: 2, oni: 3 };
export const sky = () => { const t = new Date().getHours(); return t >= 5 && t < 16 ? 0 : t >= 16 && t < 19 ? 1 : 2; };
// 咲いた花の絵（難しさごとにちがう）
function bloom(c, x, y, s, d, R) {
  const H = s * (2.2 + R() * 1.6), lean = (R() - .5) * s; c.lineCap = 'round'; c.strokeStyle = '#4d9a4a'; c.lineWidth = Math.max(1, s * .16); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * .2, y - H * .6, x + lean, y - H); c.stroke(); const X = x + lean, Y = y - H;
  const pet = (n, l, w, k, a0 = 0) => { c.fillStyle = k; for (let i = 0; i < n; i++) { c.save(); c.translate(X, Y); c.rotate(a0 + i / n * TAU); c.beginPath(); c.ellipse(0, -l * .55, w, l * .55, 0, 0, TAU); c.fill(); c.restore(); } }, dot = (r, k) => { c.fillStyle = k; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.fill(); };
  if (d === 0) { pet(16, s * 1.05, s * .13, '#ffb21e'); pet(13, s * .8, s * .13, '#ffd53a', .2); pet(9, s * .5, s * .12, '#ffe680', .1); }
  else if (d === 1) { c.save(); clock(c, X, Y, s * 1.25, { n: 46, seed: R() * 99 | 0, line: 1.8 }); c.restore(); }
  else if (d === 2) { const k = ['#ff8fb6', '#7fb4ff', '#c79bff', '#ffa56a'][R() * 4 | 0]; pet(8, s * 1.15, s * .27, k); pet(8, s * .8, s * .16, mix(k, '#ffffff', .5), .39); dot(s * .3, '#ffd640'); }
  else { const g = c.createRadialGradient(X, Y, 0, X, Y, s * 2.3); g.addColorStop(0, 'rgba(255,225,110,.75)'); g.addColorStop(1, 'rgba(255,225,110,0)'); c.fillStyle = g; c.fillRect(X - s * 2.3, Y - s * 2.3, s * 4.6, s * 4.6); clock(c, X, Y, s * 1.4, { n: 60, seed: R() * 99 | 0, col: '#ffe37a', core: '#ff9a2e', line: 2 }); }
}
class Meadow {
  constructor(cv, onhit) { this.cv = cv; this.c = cv.getContext('2d'); this.onhit = onhit; this.hop = Array(9).fill(9); this.look = 0; this.seeds = []; this.t = 0; this.bl = Array.from({ length: 9 }, () => 1 + Math.random() * 4); this.wave = 2; this.resize(); }
  resize() {
    const r = this.cv.getBoundingClientRect(), px = this.px = Math.min(2, devicePixelRatio || 1), W = this.W = Math.round(r.width * px), H = this.H = Math.round(r.height * px); this.cv.width = W; this.cv.height = H; const land = W > H; this.r = Math.min(W * (land ? .036 : .046), H * .06); this.gap = Math.min(W / 9.4, this.r * (land ? 2.75 : 2.3)); this.y = H * (land ? .87 : .885);
    const s = this.r * 1.6, one = (l, o) => { const m = mk(s * 2, s * 2); wata(m.getContext('2d'), s, s * 1.08, this.r, { col: LANE[l], seed: l + 2, ...o }); return m; }; this.s = s; this.im = LANE.map((_, l) => ({ i: one(l, { face: 'idle' }), h: one(l, { face: 'happy' }), b: one(l, { face: 'idle', blink: 1 }), s: one(l, { face: 'sing', m: 'aoeaiaoea'[l] }) }));
    const F = this.fl = mk(W, H * .4), c = F.getContext('2d'), R = rng(4649), L = Object.entries(db.best).filter(([, b]) => b.c & 1).map(([k]) => k.split('/')).slice(0, 212); this.y0 = H * .6; const pts = L.map(([id, d]) => { const Q = rng([...id + d].reduce((a, q) => (a * 31 + q.charCodeAt(0)) >>> 0, 7)); return [Q() * W, H * .165 + Q() ** .8 * H * .2, DI[d] || 0, Q]; }).sort((a, b) => a[1] - b[1]); for (const [x, y, d, Q] of pts) bloom(c, x, y, Math.max(4, H * .009 * (.55 + (y / H - .15) * 4)), d, Q);
    this.sd = mk(40 * px, 52 * px); seed(this.sd.getContext('2d'), 20 * px, 24 * px, 18 * px);
  }
  x(l) { return this.W / 2 + (l - 4) * this.gap; }
  hit(l, quiet) { this.hop[l] = 0; const n = quiet ? 1 : 6; for (let i = 0; i < n && this.seeds.length < 90; i++) this.seeds.push({ x: this.x(l) + (Math.random() - .5) * this.r, y: this.y - this.r, vx: (Math.random() - .4) * 90 * this.px, vy: -(60 + Math.random() * 160) * this.px, a: Math.random() - .5, t: 0, s: .3 + Math.random() * .6 }); if (!quiet) this.wave = 6; }
  at(cx, cy) { const r = this.cv.getBoundingClientRect(), x = (cx - r.left) * this.px, y = (cy - r.top) * this.px; if (Math.abs(y - this.y) > this.r * 2) return -1; const l = Math.round((x - this.W / 2) / this.gap + 4); return l < 0 || l > 8 ? -1 : l; }
  draw(dt) {
    const { c, W, H, r, s, px } = this; this.t += dt; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.drawImage(this.fl, 0, this.y0);
    this.wave -= dt; if (this.wave < 0) { this.wave = 3.4 + Math.random() * 2; for (let l = 0; l < 9; l++) setTimeout(() => this.on !== false && this.hit(l, true), l * 95); }
    if (S.fx && this.seeds.length < 16 && Math.random() < dt * 1.2) this.seeds.push({ x: -30, y: H * (.2 + Math.random() * .6), vx: (30 + Math.random() * 60) * px, vy: -8 * px, a: 0, t: -3, s: .4 + Math.random() * .7 });
    for (let l = 0; l < 9; l++) { this.hop[l] += dt; this.bl[l] -= dt; if (this.bl[l] < -.13) this.bl[l] = 1.5 + Math.random() * 4; const p = this.hop[l] / .42, up = p < 1 ? Math.sin(p * Math.PI) * r * .95 : Math.abs(Math.sin(this.t * 2.6 + l * .7)) * r * .08, sq = p < .16 ? 1 - .16 * (1 - p / .16) : p > 1 && p < 1.4 ? 1 - .13 * Math.sin((p - 1) / .4 * Math.PI) : 1, im = this.im[l], m = p < 1.5 ? (p < 1 ? im.s : im.h) : this.bl[l] < 0 ? im.b : im.i, x = this.x(l), y = this.y + (l % 2 ? -r * .22 : 0);
      c.globalAlpha = 1; c.fillStyle = 'rgba(16,40,30,.25)'; c.beginPath(); c.ellipse(x, y + r * .96, r * (.86 - up / r * .3), r * .16, 0, 0, TAU); c.fill(); c.drawImage(m, x - s / Math.sqrt(sq), y + r - (s * 1.08 + r) * sq - up, s * 2 / Math.sqrt(sq), s * 2 * sq); }
    this.seeds = this.seeds.filter(o => (o.t += dt * .32) < 1 && o.x < W + 60); for (const o of this.seeds) { o.vx += (46 * px - o.vx) * dt * .7; o.vy += (-14 * px - o.vy) * dt * 1.6; o.x += o.vx * dt; o.y += (o.vy + Math.sin(this.t * 2 + o.s * 9) * 14 * px) * dt; c.globalAlpha = Math.min(1, (1 - Math.max(0, o.t)) * 2); c.setTransform(o.s, .1, -.1, o.s, o.x, o.y); c.drawImage(this.sd, -20 * px, -24 * px); } c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  }
}
export function title(root) {
  const m = sky(); back({ id: 'title' + m, ac: '#ffc93c' }); const cv = h('canvas.mw', { 'aria-hidden': 'true' }), n = flowers(), all = SONGS.length * 4, hint = h('p.hint', null, coarse() ? 'わたげの子をさわると、歌うのだ' : 'A S D F スペース J K L ; で、わたげの子が歌うのだ');
  root.append(cv, h('div.tt', null, h('img.logo', { src: 'img/logo.webp', alt: 'わたげビート9', width: 1400, height: 658 }), h('p.ld', null, `オリジナル曲 ${SONGS.length} 曲。わたげの玉を、曲に合わせてぽふっと打つのだ`), h('nav.tn', null, btn('ひとりで遊ぶ', () => first(() => go('select')), 'main big', 'play', 'start'), btn('みんなで対戦', () => go('room'), 'leaf big', 'people', 'start')), h('nav.tn.sub', null, btn('遊び方', () => howto(), '', 'help'), btn('設定', () => go('opts'), '', 'gear'), btn('クレジット', () => go('credit'), '', 'info'), document.documentElement.requestFullscreen ? ibtn('full', '全画面にする', () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => toast('このブラウザでは全画面にできないのだ')); }) : null)), h('div.tf', null, h('span', null, '咲いた花 ', h('b', null, String(n)), ` / ${all}`), hint));
  const first = f => { if (db.seen.howto) return f(); db.seen.howto = 1; save(); howto().then(f); };
  const md = new Meadow(cv), keys = new Map(keysOf(9).map((k, i) => [k, i])); let on = true, last = performance.now();
  const wake = async () => { if (await A.unlock()) A.preview('song/menu.mp3', 'bgm'); }, hit = async l => { md.hit(l); if (!A.ready()) await A.unlock(); A.sfx('do' + l, .8); };
  const kd = e => { if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return; const l = keys.get(e.code); if (l === undefined || (e.code === 'Space' && document.activeElement?.tagName === 'BUTTON')) return; e.preventDefault(); if (!e.repeat) { wake(); hit(l); } }, pd = e => { const l = md.at(e.clientX, e.clientY); if (l >= 0) hit(l); }, rs = () => md.resize();
  addEventListener('keydown', kd); cv.addEventListener('pointerdown', pd); addEventListener('resize', rs); addEventListener('pointerup', wake); if (A.ready()) wake();
  const loop = now => { if (!on) return; requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; md.draw(dt); }; requestAnimationFrame(loop);
  return { off() { on = false; md.on = false; removeEventListener('keydown', kd); removeEventListener('resize', rs); removeEventListener('pointerup', wake); }, md };
}
