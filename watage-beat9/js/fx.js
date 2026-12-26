// 背景で舞うもの（曲ごとにちがう）。小さな絵を先に作っておき、毎フレームならべて描く
import { TAU, rng, rgba, mix, seed, heart, star, LANE } from './wata.js';
import { mk } from './util.js';
const spr = (s, fn, n = 1) => Array.from({ length: n }, (_, i) => { const m = mk(s * 2, s * 2), c = m.getContext('2d'); c.translate(s, s); fn(c, s, i, rng(i * 31 + 7)); return m; });
const dot = (k, a = 1) => (c, s) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, s * .95); g.addColorStop(0, rgba('#ffffff', a)); g.addColorStop(.25, rgba(k, a * .9)); g.addColorStop(1, rgba(k, 0)); c.fillStyle = g; c.fillRect(-s, -s, s * 2, s * 2); };
const petal = ks => [(c, s, i) => { c.fillStyle = ks[i % ks.length]; c.beginPath(); c.moveTo(0, -s * .7); c.quadraticCurveTo(s * .85, -s * .6, s * .1, s * .8); c.quadraticCurveTo(-s * .85, -s * .4, 0, -s * .7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-s * .1, -s * .1, s * .12, s * .4, .3, 0, TAU); c.fill(); }, ks.length];
const tw = k => (c, s) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, s * .8); g.addColorStop(0, rgba(k, .8)); g.addColorStop(1, rgba(k, 0)); c.fillStyle = g; c.fillRect(-s, -s, s * 2, s * 2); c.fillStyle = '#fff'; for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(i ? 0 : s, i ? s : 0); c.quadraticCurveTo(0, 0, i ? s * .1 : 0, i ? 0 : -s * .1); c.quadraticCurveTo(0, 0, i ? 0 : -s, i ? -s : 0); c.quadraticCurveTo(0, 0, i ? -s * .1 : 0, i ? 0 : s * .1); c.closePath(); c.fill(); } };
// n 数 / s 大きさ / v 速さ [vx0,vx1,vy0,vy1] / w ゆれ / r 回る速さ / add 光る重ね方 / m 動き方
const K = {
  fluff: { n: 26, s: [9, 24], v: [8, 40, -16, 8], w: 24, r: .25, d: [(c, s) => { c.translate(0, -s * .1); seed(c, 0, 0, s * .8); }, 1] },
  bubble: { n: 24, s: [6, 26], v: [-6, 6, -70, -24], w: 14, r: 0, d: [(c, s) => { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = s * .07; c.fillStyle = 'rgba(200,245,255,.14)'; c.beginPath(); c.arc(0, 0, s * .85, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-s * .35, -s * .4, s * .2, s * .11, -.7, 0, TAU); c.fill(); }, 1] },
  dust: { n: 30, s: [4, 13], v: [-8, 14, -10, 4], w: 16, r: 0, add: 1, a: .55, d: [dot('#ffe9b8', .8), 1] },
  wind: { n: 15, s: [40, 110], v: [-900, -480, -20, 30], w: 0, r: 0, a: .5, d: [(c, s) => { const g = c.createLinearGradient(-s, 0, s, 0); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.strokeStyle = g; c.lineWidth = s * .03; c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * .08, s, s * .04); c.stroke(); }, 1] },
  glint: { n: 24, s: [8, 26], m: 'tw', add: 1, d: [tw('#fff6d0'), 1] },
  star: { n: 30, s: [6, 20], m: 'tw', add: 1, d: [tw('#cfe0ff'), 1], shoot: 1 },
  sparkle: { n: 36, s: [7, 22], v: [-12, 12, 14, 50], w: 18, r: .8, add: 1, d: [(c, s, i) => i % 2 ? tw('#ffb0e0')(c, s) : star(c, 0, 0, s * .7, ['#ffe680', '#ffd0f0', '#b8f0ff'][i % 3], 5, .5), 6] },
  petal: { n: 34, s: [6, 15], v: [-60, -14, 24, 70], w: 30, r: 1.4, flip: 1, d: petal(['#ffc4da', '#ff9fc2', '#ffe6ef']) },
  petalblue: { n: 22, s: [6, 14], v: [-36, -6, 14, 44], w: 30, r: 1.1, flip: 1, d: petal(['#dfe9ff', '#a8c6f0', '#ffffff']) },
  rose: { n: 26, s: [7, 16], v: [-40, 30, 24, 70], w: 34, r: 1.4, flip: 1, d: petal(['#c81f3a', '#ff4a5e', '#8a0f22']) },
  snowpetal: { n: 40, s: [5, 14], v: [-30, 6, 20, 60], w: 28, r: 1.1, flip: 1, d: [(c, s, i) => i % 2 ? petal(['#ffb0cc', '#ffd0e0'])[0](c, s, i >> 1) : dot('#ffffff')(c, s), 4] },
  leaf: { n: 22, s: [7, 16], v: [-60, -16, 14, 46], w: 26, r: 1.5, flip: 1, d: [(c, s, i) => { c.fillStyle = ['#ffb84a', '#ff7a3a', '#ffe07a'][i % 3]; c.beginPath(); c.moveTo(0, -s * .9); c.quadraticCurveTo(s * .7, -s * .1, 0, s * .8); c.quadraticCurveTo(-s * .7, -s * .1, 0, -s * .9); c.fill(); c.strokeStyle = 'rgba(120,40,20,.5)'; c.lineWidth = s * .06; c.beginPath(); c.moveTo(0, -s * .7); c.lineTo(0, s * .9); c.stroke(); }, 3] },
  rain: { n: 60, s: [16, 44], v: [-70, -50, 900, 1300], w: 0, r: 0, a: .5, d: [(c, s) => { const g = c.createLinearGradient(0, -s, 0, s); g.addColorStop(0, 'rgba(230,240,255,0)'); g.addColorStop(1, 'rgba(230,240,255,.95)'); c.strokeStyle = g; c.lineWidth = s * .05; c.beginPath(); c.moveTo(s * .06, -s); c.lineTo(-s * .06, s); c.stroke(); }, 1] },
  speed: { n: 40, s: [30, 90], m: 'rad', add: 1, a: .7, d: [(c, s, i) => { const g = c.createLinearGradient(-s, 0, s, 0), k = ['#5dffb0', '#ff6fd8', '#ffffff', '#6fd8ff'][i % 4]; g.addColorStop(0, rgba(k, 0)); g.addColorStop(1, rgba(k, .95)); c.strokeStyle = g; c.lineWidth = s * .035; c.lineCap = 'round'; c.beginPath(); c.moveTo(-s, 0); c.lineTo(s * .95, 0); c.stroke(); }, 4] },
  ember: { n: 44, s: [3, 11], v: [-24, 34, -130, -40], w: 22, r: 0, add: 1, d: [(c, s, i) => dot(['#ff7a2a', '#ffc04a', '#ff4a1a'][i % 3])(c, s), 3] },
  spark: { n: 34, s: [5, 18], m: 'rad', add: 1, d: [(c, s, i) => { dot(['#ffe94a', '#8fb0ff', '#ffb36a'][i % 3])(c, s * .5); }, 3] },
  confetti: { n: 46, s: [5, 11], v: [-26, 26, 46, 120], w: 30, r: 3, flip: 1, d: [(c, s, i) => { c.fillStyle = LANE[i]; c.fillRect(-s * .8, -s * .45, s * 1.6, s * .9); }, 9] },
  coin: { n: 20, s: [8, 18], v: [-12, 12, 60, 150], w: 8, r: 0, flip: 2, d: [(c, s) => { c.fillStyle = '#c8821a'; c.beginPath(); c.arc(0, 0, s * .9, 0, TAU); c.fill(); c.fillStyle = '#ffd95a'; c.beginPath(); c.arc(-s * .06, -s * .06, s * .78, 0, TAU); c.fill(); star(c, -s * .04, -s * .04, s * .45, '#c8821a'); }, 1] },
  pixel: { n: 40, s: [4, 10], v: [-10, 10, -70, -20], w: 0, r: 0, d: [(c, s, i) => { c.fillStyle = ['#7cff6b', '#ff8fd8', '#ffe27a', '#8fb0ff'][i]; c.fillRect(-s * .7, -s * .7, s * 1.4, s * 1.4); }, 4] },
  heart: { n: 28, s: [8, 22], v: [-12, 12, -80, -30], w: 22, r: .3, d: [(c, s, i) => heart(c, 0, 0, s * .75, ['#ff3f8a', '#ffffff', '#ff9fd0', '#5df2ff'][i]), 4] },
  gear: { n: 14, s: [12, 32], v: [-10, 16, -20, 12], w: 10, r: .7, a: .8, d: [(c, s, i) => { c.fillStyle = ['#c98a3a', '#4ac0c0', '#e0764a'][i]; c.beginPath(); for (let k = 0; k < 40; k++) { const q = k % 4 < 2 ? s * .95 : s * .74, a = k / 40 * TAU; c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.moveTo(s * .3, 0); c.arc(0, 0, s * .3, 0, TAU, true); c.fill(); }, 3] },
  feather: { n: 20, s: [12, 26], v: [-16, 16, 18, 46], w: 40, r: .7, d: [(c, s) => { c.rotate(.6); c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.moveTo(0, -s * .95); c.quadraticCurveTo(s * .5, -s * .3, s * .08, s * .6); c.quadraticCurveTo(-s * .4, -s * .1, 0, -s * .95); c.fill(); c.strokeStyle = '#c8b070'; c.lineWidth = s * .04; c.beginPath(); c.moveTo(0, -s * .7); c.lineTo(s * .04, s * .95); c.stroke(); }, 1] },
  bat: { n: 11, s: [12, 30], v: [40, 130, -20, 14], w: 26, r: 0, wing: 1, d: [(c, s, i) => { const u = i ? .5 : -.35; c.fillStyle = '#1a0c30'; c.beginPath(); c.moveTo(0, -s * .1); c.quadraticCurveTo(-s * .45, -s * .7 * (i ? 1 : -.1), -s * .95, s * u * -.4); c.quadraticCurveTo(-s * .5, -s * .05, 0, s * .35); c.quadraticCurveTo(s * .5, -s * .05, s * .95, s * u * -.4); c.quadraticCurveTo(s * .45, -s * .7 * (i ? 1 : -.1), 0, -s * .1); c.fill(); }, 2] },
  pampas: { n: 34, s: [4, 12], v: [40, 150, -16, 20], w: 18, r: 0, a: .7, d: [dot('#f4e7b5', .9), 1] },
  letter: { n: 16, s: [11, 24], v: [-150, -50, -40, 16], w: 26, r: .9, flip: 1, d: [(c, s) => { c.fillStyle = '#fffaf0'; c.fillRect(-s * .8, -s * .52, s * 1.6, s * 1.04); c.strokeStyle = '#e6332a'; c.lineWidth = s * .07; c.strokeRect(-s * .76, -s * .48, s * 1.52, s * .96); c.beginPath(); c.moveTo(-s * .76, -s * .48); c.lineTo(0, s * .12); c.lineTo(s * .76, -s * .48); c.stroke(); }, 1] },
  hanabi: { n: 24, s: [4, 10], v: [-10, 10, 14, 40], w: 14, r: 0, add: 1, boom: 1, d: [(c, s, i) => dot(['#ffb04a', '#ff5a7a', '#5fd8ff'][i])(c, s), 3] },
  sand: { n: 50, s: [2, 7], v: [120, 330, -14, 14], w: 8, r: 0, a: .7, d: [dot('#ffe2a0', .9), 1] },
  snow: { n: 60, s: [3, 11], v: [-34, 6, 34, 92], w: 24, r: 0, d: [dot('#ffffff'), 1] },
  veg: { n: 15, s: [13, 30], v: [-14, 14, -16, 12], w: 12, r: .5, d: [(c, s, i) => { if (i === 0) { c.fillStyle = '#e0483e'; c.beginPath(); c.arc(0, 0, s * .75, 0, TAU); c.fill(); c.fillStyle = '#4f9a3f'; star(c, 0, -s * .6, s * .4, '#4f9a3f'); } else if (i === 1) { c.fillStyle = '#ff8a3a'; c.beginPath(); c.moveTo(-s * .35, -s * .5); c.quadraticCurveTo(0, -s * .75, s * .35, -s * .5); c.lineTo(0, s * .95); c.fill(); c.strokeStyle = '#4f9a3f'; c.lineWidth = s * .12; c.beginPath(); c.moveTo(0, -s * .6); c.lineTo(-s * .2, -s * .95); c.moveTo(0, -s * .6); c.lineTo(s * .2, -s * .95); c.stroke(); } else if (i === 2) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 0, s * .8, s * .62, .3, 0, TAU); c.fill(); c.fillStyle = '#ffc02e'; c.beginPath(); c.arc(s * .05, 0, s * .28, 0, TAU); c.fill(); } else pods(c, s * .9); }, 4] },
  pod: { n: 22, s: [14, 32], v: [-60, 60, -50, 50], w: 10, r: 2.4, d: [(c, s) => pods(c, s * .95), 1] },
};
function pods(c, s) { c.rotate(.5); c.fillStyle = '#5fb844'; c.beginPath(); c.ellipse(0, 0, s, s * .38, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(20,70,30,.45)'; c.lineWidth = s * .05; c.stroke(); for (const p of [-.5, 0, .5]) { c.fillStyle = '#c8f08a'; c.beginPath(); c.arc(p * s, 0, s * .21, 0, TAU); c.fill(); } }

export class Field {
  constructor(kind, W, H, q, px) { // q: 0 なし 1 ふつう 2 多め / px 画面の細かさ
    this.k = K[kind] || K.fluff; this.kind = kind; this.W = W; this.H = H; this.px = px; const k = this.k, u = Math.sqrt(W * H) / 1000 / px, z = Math.max(.6, Math.min(1.35, u)) * px; this.z = z;
    this.n = q ? Math.round(k.n * Math.min(1.5, W * H / px / px / 1.1e6 + .35) * (q > 1 ? 1 : .5)) : 0; this.im = spr(k.s[1] * z, k.d[0], k.d[1]); this.p = Array.from({ length: this.n }, () => this.spawn({}, true)); this.sh = []; this.bm = []; this.q = q; this.t = 0;
  }
  spawn(o, first) {
    const { k, W, H, z } = this, r = Math.random, [vx0, vx1, vy0, vy1] = k.v || [0, 0, 0, 0]; o.s = (k.s[0] + (k.s[1] - k.s[0]) * r() ** 1.6) / k.s[1]; o.vx = (vx0 + (vx1 - vx0) * r()) * z; o.vy = (vy0 + (vy1 - vy0) * r()) * z; o.a = r() * TAU; o.va = (r() - .5) * 2 * (k.r || 0); o.w = r() * TAU; o.i = Math.floor(r() * this.im.length); o.f = r() * TAU; o.l = r() * 3;
    const m = k.s[1] * z; if (k.m === 'tw') { o.x = r() * W; o.y = r() * H * .9; o.l = 1.2 + r() * 2.4; o.t = first ? r() * o.l : 0; } else if (k.m === 'rad') { o.an = r() * TAU; o.d = first ? r() : r() * .12; o.sp = .5 + r() * .9; } else if (first) { o.x = r() * W; o.y = r() * H; } else if (Math.abs(vx0 + vx1) > Math.abs(vy0 + vy1) * 1.6) { o.x = o.vx > 0 ? -m : W + m; o.y = r() * H; } else { o.x = r() * (W + 200) - 100; o.y = o.vy > 0 ? -m : H + m; }
    return o;
  }
  // dt 秒 / e いまの盛り上がり 0〜1
  draw(c, dt, e, beat) {
    if (!this.n) return; const { k, W, H, z } = this, S0 = k.s[1] * z; this.t += dt; const sp = 1 + e * .8; c.save(); if (k.add) c.globalCompositeOperation = 'lighter'; const al = k.a || .95;
    for (const o of this.p) {
      let x, y, a = al, sc = o.s, ro = o.a, sy = 1;
      if (k.m === 'tw') { o.t += dt * sp; if (o.t > o.l) this.spawn(o); x = o.x; y = o.y; const q = Math.sin(Math.min(1, o.t / o.l) * Math.PI); a *= q; sc *= .5 + q * .6; ro = 0; }
      else if (k.m === 'rad') { o.d += dt * o.sp * (.22 + o.d * 1.5) * sp; if (o.d > 1.15) this.spawn(o); const R = Math.hypot(W, H) * .55; x = W / 2 + Math.cos(o.an) * R * o.d; y = H * .42 + Math.sin(o.an) * R * o.d; a *= Math.min(1, o.d * 2.2); sc *= .25 + o.d; ro = o.an; }
      else { o.x += o.vx * dt * sp; o.y += o.vy * dt * sp; o.a += o.va * dt; const m = S0 + 60; if (o.x < -m || o.x > W + m || o.y < -m || o.y > H + m) this.spawn(o); x = o.x + Math.sin(this.t * 1.1 + o.w) * (k.w || 0) * z * .6; y = o.y; if (k.flip) sy = k.flip > 1 ? 1 : .35 + .65 * Math.abs(Math.sin(this.t * 1.7 + o.f)); if (k.r === 0) ro = 0; }
      const im = this.im[k.wing ? (Math.sin(this.t * 11 + o.f) > 0 ? 1 : 0) : o.i], q = S0 * sc, cs = Math.cos(ro) * q / S0, sn = Math.sin(ro) * q / S0, fx = k.flip > 1 ? Math.cos(this.t * 4 + o.f) : 1;
      c.globalAlpha = a; c.setTransform(cs * fx, sn * fx, -sn * sy, cs * sy, x, y); c.drawImage(im, -S0, -S0);
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (k.shoot && this.q && Math.random() < dt * (.25 + e * 1.2)) this.sh.push({ x: Math.random() * W, y: Math.random() * H * .4, t: 0 });
    if (this.sh.length) { c.globalCompositeOperation = 'lighter'; this.sh = this.sh.filter(o => (o.t += dt * 1.5) < 1); for (const o of this.sh) { const l = 200 * z, x = o.x - o.t * l * 2, y = o.y + o.t * l, g = c.createLinearGradient(x, y, x + l, y - l * .5); g.addColorStop(0, `rgba(255,255,255,${1 - o.t})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.globalAlpha = 1; c.strokeStyle = g; c.lineWidth = 3 * z; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y - l * .5); c.stroke(); } }
    if (this.bm.length) { c.globalCompositeOperation = 'lighter'; this.bm = this.bm.filter(o => (o.t += dt * .75) < 1); for (const o of this.bm) { const q = 1 - (1 - o.t) ** 3, a = 1 - o.t; c.fillStyle = o.k; for (let i = 0; i < o.n; i++) { const an = i / o.n * TAU + o.o, r = o.r * q * (i % 2 ? 1 : .66); c.globalAlpha = a * (.5 + .5 * Math.sin(o.t * 30 + i)); c.beginPath(); c.arc(o.x + Math.cos(an) * r, o.y + Math.sin(an) * r + o.t * o.t * 60 * z, 3.2 * z * (1.2 - o.t * .6), 0, TAU); c.fill(); } } }
    c.restore();
  }
  // 盛り上がった所で花火やきらめき
  boom(x, y, k, r) { if (this.q && this.bm.length < 7) this.bm.push({ x, y, k, r: r || 150 * this.z, t: 0, n: this.q > 1 ? 44 : 24, o: Math.random() }); }
}
