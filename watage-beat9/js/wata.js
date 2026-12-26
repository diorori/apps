// わたげの子（この作品のためのキャラクター）と、わたげの絵。ゲーム中の部品と、ジャケット・背景の絵の両方で使う。
export const TAU = Math.PI * 2;
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function hash(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; }
export function hex(c) { const n = parseInt(c.slice(1), 16); return c.length === 4 ? [(n >> 8 & 15) * 17, (n >> 4 & 15) * 17, (n & 15) * 17] : [n >> 16, n >> 8 & 255, n & 255]; }
export function rgba(c, a = 1) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }
export function mix(a, b, t) { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); }

// 9 つのボタンの色（左から）
export const LANE = ['#ff7fa6', '#ffa052', '#ffd640', '#7fdc7a', '#fffdf4', '#5fd8e6', '#6c9dff', '#b18aff', '#ff86e0'];
export const NAMES9 = ['モモ', 'ミカン', 'タンポ', 'ワカバ', 'ワタ', 'ソーダ', 'ソラ', 'スミレ', 'コスモ'];

// ---------------------------------------------------------------- たんぽぽの綿毛の玉（種がならんだ、本物に近い絵）
export function clock(c, x, y, r, o = {}) {
  const { col = '#ffffff', n = 110, seed = 1, alpha = 1, core = '#a98f5a', gone = 0, line = 1 } = o, R = rng(seed);
  c.save(); c.translate(x, y); c.lineCap = 'round';
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.02);
  g.addColorStop(0, rgba(col, .30 * alpha)); g.addColorStop(.7, rgba(col, .20 * alpha)); g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 1.02, 0, TAU); c.fill();
  const pts = [];
  for (let i = 0; i < n; i++) {
    const z = Math.max(-1, Math.min(1, 1 - 2 * (i + .5) / n + (R() - .5) * .16)), q = Math.sqrt(1 - z * z), a = i * 2.399963 + seed + (R() - .5) * .35;
    pts.push([Math.cos(a) * q, Math.sin(a) * q, z, R()]);
  }
  pts.sort((a, b) => a[2] - b[2]);
  for (const [px, py, z, k] of pts) {
    if (k < gone) continue;
    const d = .45 + .55 * (z + 1) / 2, X = px * r * .8, Y = py * r * .8, A = Math.atan2(py, px), len = Math.hypot(px, py);
    c.strokeStyle = rgba(col, .34 * d * alpha); c.lineWidth = Math.max(.4, r * .006 * line);
    c.beginPath(); c.moveTo(px * r * .13, py * r * .13); c.lineTo(X, Y); c.stroke();
    c.strokeStyle = rgba(col, (.42 + .5 * d) * alpha); c.lineWidth = Math.max(.4, r * .0085 * line);
    c.beginPath();
    for (let j = 0; j < 9; j++) {
      const s = (j / 8 - .5) * (len > .35 ? 2.3 : 5.8), l = r * (.15 + .07 * ((j * 7 + i7(k)) % 3) / 2) * (.6 + .4 * len + .1);
      c.moveTo(X, Y); c.lineTo(X + Math.cos(A + s) * l, Y + Math.sin(A + s) * l);
    }
    c.stroke();
  }
  c.fillStyle = core; c.globalAlpha = alpha; c.beginPath(); c.arc(0, 0, r * .12, 0, TAU); c.fill();
  c.restore();
}
const i7 = k => (k * 7) | 0;

// 1 つぶの種（ふわふわ飛ぶ）
export function seed(c, x, y, s, a = 0, col = '#ffffff', alpha = 1) {
  c.save(); c.translate(x, y); c.rotate(a); c.lineCap = 'round'; c.globalAlpha *= alpha;
  c.strokeStyle = col; c.lineWidth = Math.max(.6, s * .045);
  c.beginPath(); c.moveTo(0, s * .9); c.lineTo(0, 0);
  for (let i = 0; i < 11; i++) { const q = -Math.PI / 2 + (i / 10 - .5) * 2.5, l = s * (.78 + .12 * (i % 2)); c.moveTo(0, 0); c.lineTo(Math.cos(q) * l, Math.sin(q) * l); }
  c.stroke();
  c.fillStyle = '#8a6a3c'; c.beginPath(); c.ellipse(0, s * 1.02, s * .06, s * .17, 0, 0, TAU); c.fill();
  c.restore();
}

// ---------------------------------------------------------------- わたげの子
// o: col 体の色 / face 顔（idle happy sing sad wow wink sleep cool angry love） / m 口の形（a i u e o n） / hat / prop / hand 手の角度 / t 揺れ / look 目線
export function wata(c, x, y, r, o = {}) {
  const { col = '#fffdf4', seed: sd = 3, face = 'idle', m = '', hat = '', prop = '', prop2 = '', tilt = 0, look = [0, 0], blink = 0, squash = 0, shade = .5, line = '#4a3728', hands = 1, wave = 0, fur = 1, glow = 0 } = o;
  const R = rng(sd * 97 + 5);
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(1 + squash * .5, 1 - squash);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const lite = mix(col, '#ffffff', .72), deep = mix(col, mix(col, '#7a5a86', .5), shade), rim = mix(col, '#ffffff', .35);
  if (glow) { const g = c.createRadialGradient(0, 0, r * .6, 0, 0, r * 1.9); g.addColorStop(0, rgba(rim, .55 * glow)); g.addColorStop(1, rgba(rim, 0)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 1.9, 0, TAU); c.fill(); }
  if (hat === 'cape') cape(c, r, o.hatcol || '#d8433b');
  // 手（葉っぱ）。持ち物があるほうは上げる
  const leaf = (sx, a, w = 1) => {
    c.save(); c.translate(sx * r * .74, r * .3); c.rotate(a);
    const g = c.createLinearGradient(0, 0, r * .55, 0); g.addColorStop(0, '#3f9a4c'); g.addColorStop(1, '#86cf5f');
    c.fillStyle = g; c.strokeStyle = 'rgba(40,90,50,.55)'; c.lineWidth = r * .025;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * .22, -r * .2 * w, r * .54, -r * .02); c.quadraticCurveTo(r * .24, r * .17 * w, 0, 0); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(r * .06, 0); c.lineTo(r * .4, -r * .01); c.strokeStyle = 'rgba(255,255,255,.4)'; c.stroke(); c.restore();
  };
  const ha = o.handA ?? [prop2 ? -.75 : .55, prop ? -.75 : .55];
  if (hands) { leaf(-1, Math.PI - ha[0] + wave * .5); }
  // 毛（外がわ）: ぼかした輪 + 細い毛をたくさん
  let g = c.createRadialGradient(0, 0, r * .74, 0, 0, r * 1.17);
  g.addColorStop(0, rgba(col, .95)); g.addColorStop(.38, rgba(mix(col, '#ffffff', .3), .66)); g.addColorStop(.7, rgba(rim, .26)); g.addColorStop(1, rgba(rim, 0));
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 1.17, 0, TAU); c.fill();
  const N = Math.round((r < 26 ? 70 : r < 60 ? 130 : r < 110 ? 230 : 400) * fur);
  for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) {
    const a = (i + R()) / N * TAU, l = r * (.93 + .19 * R() * R() + .05 * R() - k * .05), b = r * .7, bend = (R() - .5) * .3, ex = Math.cos(a + bend * .5) * l, ey = Math.sin(a + bend * .5) * l;
    c.strokeStyle = rgba(k ? lite : mix(rim, deep, Math.max(0, Math.sin(a)) * .45), k ? .5 : .62); c.lineWidth = Math.max(.5, r * .0135);
    c.beginPath(); c.moveTo(Math.cos(a) * b, Math.sin(a) * b); c.quadraticCurveTo(Math.cos(a + bend) * l * .86, Math.sin(a + bend) * l * .86, ex, ey); c.stroke();
    if (!k && i % 3 === 0 && r > 22) { c.lineWidth = Math.max(.4, r * .009); c.strokeStyle = rgba(lite, .7); c.beginPath(); for (let j = -2; j <= 2; j++) { c.moveTo(ex, ey); c.lineTo(ex + Math.cos(a + j * .42) * r * .075, ey + Math.sin(a + j * .42) * r * .075); } c.stroke(); }
  }
  // 体
  g = c.createRadialGradient(-r * .25, -r * .34, r * .05, 0, 0, r * .92);
  g.addColorStop(0, '#ffffff'); g.addColorStop(.42, lite); g.addColorStop(.78, col); g.addColorStop(.94, mix(col, deep, .55)); g.addColorStop(1, rgba(mix(col, deep, .5), 0));
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * .92, 0, TAU); c.fill();
  // 体の毛なみ
  c.lineWidth = Math.max(.5, r * .018);
  for (let i = 0; i < N * .7; i++) {
    const a = R() * TAU, d = Math.sqrt(R()) * r * .8, px = Math.cos(a) * d, py = Math.sin(a) * d;
    if (Math.abs(px) < r * .5 && py > -r * .22 && py < r * .42) continue;
    c.strokeStyle = rgba(R() < .6 ? '#ffffff' : deep, .35); c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px * 1.08, py * 1.05, px * 1.16 + r * .02, py * 1.14 + r * .02); c.stroke();
  }
  // 頭の芽
  if (!hat || o.sprout) sprout(c, r);
  drawFace(c, r, face, m, look, blink, line);
  if (hat && HATS[hat]) { c.save(); HATS[hat](c, r, o); c.restore(); }
  if (o.crown) { c.save(); HATS.crown(c, r); c.restore(); }
  if (hands) {
    leaf(1, ha[1] - wave * .5);
    if (prop && PROPS[prop]) { c.save(); c.translate(r * .74 + Math.cos(ha[1]) * r * .46, r * .3 + Math.sin(ha[1]) * r * .46); PROPS[prop](c, r, o); c.restore(); }
    if (prop2 && PROPS[prop2]) { c.save(); c.translate(-r * .74 - Math.cos(ha[0]) * r * .46, r * .3 + Math.sin(ha[0]) * r * .46); c.scale(-1, 1); PROPS[prop2](c, r, o); c.restore(); }
  }
  c.restore();
}
function sprout(c, r) {
  c.save(); c.translate(0, -r * .84); c.strokeStyle = '#4fa657'; c.lineWidth = r * .055; c.beginPath(); c.moveTo(0, r * .08); c.quadraticCurveTo(r * .02, -r * .08, 0, -r * .16); c.stroke();
  for (const s of [-1, 1]) { c.save(); c.translate(0, -r * .15); c.scale(s, 1); c.rotate(-.35); c.fillStyle = s < 0 ? '#6cc25f' : '#8ad76f'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * .12, -r * .2, r * .34, -r * .1); c.quadraticCurveTo(r * .2, r * .08, 0, 0); c.fill(); c.restore(); }
  c.restore();
}
function drawFace(c, r, face, m, look, blink, line) {
  const ex = r * .30, ey = -r * .02, lx = look[0] * r * .05, ly = look[1] * r * .05;
  // ほお
  for (const s of [-1, 1]) { const g = c.createRadialGradient(s * r * .47, r * .16, 0, s * r * .47, r * .16, r * .17); const p = face === 'love' || face === 'happy' ? .75 : .5; g.addColorStop(0, `rgba(255,120,130,${p})`); g.addColorStop(1, 'rgba(255,120,130,0)'); c.fillStyle = g; c.beginPath(); c.arc(s * r * .47, r * .16, r * .17, 0, TAU); c.fill(); }
  c.strokeStyle = line; c.fillStyle = line; c.lineWidth = r * .055;
  const open = (s, w = .1, h = .145, hi = 1) => {
    c.fillStyle = line; c.beginPath(); c.ellipse(s * ex + lx, ey + ly, r * w, r * h * (1 - blink * .92), 0, 0, TAU); c.fill();
    if (blink < .5 && hi) { c.fillStyle = '#fff'; c.beginPath(); c.arc(s * ex + lx + r * .03, ey + ly - r * .055, r * .038, 0, TAU); c.fill(); c.globalAlpha *= .7; c.beginPath(); c.arc(s * ex + lx - r * .035, ey + ly + r * .055, r * .02, 0, TAU); c.fill(); c.globalAlpha /= .7; }
  };
  const arc = (s, up) => { c.beginPath(); if (up) c.arc(s * ex, ey + r * .06, r * .105, Math.PI * 1.08, TAU - .08 * Math.PI); else c.arc(s * ex, ey - r * .05, r * .105, .1 * Math.PI, .9 * Math.PI); c.stroke(); };
  const brow = (s, a, y = -.2) => { c.save(); c.translate(s * ex, ey + r * y); c.rotate(-s * a); c.lineWidth = r * .045; c.beginPath(); c.moveTo(-r * .1, 0); c.lineTo(r * .1, 0); c.stroke(); c.restore(); };
  if (face === 'happy' || (face === 'sing' && blink > .5)) { arc(-1, 1); arc(1, 1); }
  else if (face === 'sleep') { arc(-1, 0); arc(1, 0); }
  else if (face === 'wink') { open(-1); arc(1, 1); }
  else if (face === 'cool') { open(-1, .095, .1); open(1, .095, .1); c.lineWidth = r * .05; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * ex - r * .13, ey - r * .1); c.lineTo(s * ex + r * .13, ey - r * .1); c.stroke(); } brow(-1, .12); brow(1, .12); }
  else if (face === 'angry') { open(-1); open(1); brow(-1, .42); brow(1, .42); }
  else if (face === 'sad') { open(-1, .09, .12); open(1, .09, .12); brow(-1, -.4); brow(1, -.4); }
  else if (face === 'wow') { for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.strokeStyle = line; c.lineWidth = r * .04; c.beginPath(); c.arc(s * ex, ey, r * .14, 0, TAU); c.fill(); c.stroke(); c.fillStyle = line; c.beginPath(); c.arc(s * ex + lx, ey + ly, r * .06, 0, TAU); c.fill(); } }
  else if (face === 'love') { for (const s of [-1, 1]) heart(c, s * ex, ey + r * .02, r * .15, '#f0446a'); }
  else { open(-1); open(1); }
  // 口
  c.strokeStyle = line; c.fillStyle = '#b3343f'; c.lineWidth = r * .045;
  const my = r * .2, mouth = (w, h, tongue = 1) => {
    const q = new Path2D(); q.moveTo(-r * w, my - r * h * .35); q.quadraticCurveTo(0, my - r * h * .6, r * w, my - r * h * .35); q.quadraticCurveTo(r * w * .9, my + r * h, 0, my + r * h); q.quadraticCurveTo(-r * w * .9, my + r * h, -r * w, my - r * h * .35);
    c.fillStyle = '#9c2b3a'; c.fill(q);
    if (tongue && h > .08) { c.save(); c.clip(q); c.fillStyle = '#ff8f98'; c.beginPath(); c.ellipse(0, my + r * h * .95, r * w * .7, r * h * .55, 0, 0, TAU); c.fill(); c.restore(); }
    c.stroke(q);
  };
  if (m) ({ a: () => mouth(.15, .2), i: () => mouth(.17, .07, 0), u: () => { c.beginPath(); c.ellipse(0, my + r * .02, r * .055, r * .07, 0, 0, TAU); c.fillStyle = '#9c2b3a'; c.fill(); c.stroke(); }, e: () => mouth(.17, .13), o: () => { c.beginPath(); c.ellipse(0, my + r * .04, r * .095, r * .13, 0, 0, TAU); c.fillStyle = '#9c2b3a'; c.fill(); c.stroke(); }, n: () => { c.beginPath(); c.moveTo(-r * .07, my); c.quadraticCurveTo(0, my + r * .05, r * .07, my); c.stroke(); } })[m]?.();
  else if (face === 'happy' || face === 'love') mouth(.16, .17);
  else if (face === 'wow') { c.beginPath(); c.ellipse(0, my + r * .06, r * .07, r * .1, 0, 0, TAU); c.fillStyle = '#9c2b3a'; c.fill(); c.stroke(); }
  else if (face === 'sad') { c.beginPath(); c.arc(0, my + r * .13, r * .09, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
  else if (face === 'cool') { c.beginPath(); c.moveTo(-r * .06, my + r * .03); c.quadraticCurveTo(r * .04, my + r * .05, r * .12, my - r * .02); c.stroke(); }
  else if (face === 'angry') { c.beginPath(); c.moveTo(-r * .1, my + r * .06); c.lineTo(r * .1, my + r * .06); c.stroke(); }
  else { c.beginPath(); c.moveTo(-r * .09, my); c.quadraticCurveTo(-r * .045, my + r * .06, 0, my + r * .005); c.quadraticCurveTo(r * .045, my + r * .06, r * .09, my); c.stroke(); }
}
export function heart(c, x, y, s, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + s * .8); c.bezierCurveTo(x - s * 1.5, y - s * .2, x - s * .7, y - s * 1.2, x, y - s * .35); c.bezierCurveTo(x + s * .7, y - s * 1.2, x + s * 1.5, y - s * .2, x, y + s * .8); c.fill(); }
export function star(c, x, y, s, col, n = 5, q = .45, a = -Math.PI / 2) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const l = i % 2 ? s * q : s, b = a + i * Math.PI / n; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(b) * l, y + Math.sin(b) * l); } c.closePath(); c.fill(); }
function cape(c, r, col) { c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = r * .03; c.beginPath(); c.moveTo(-r * .55, -r * .1); c.quadraticCurveTo(-r * 1.25, r * .7, -r * 1.02, r * 1.25); c.quadraticCurveTo(-r * .5, r * 1.02, 0, r * 1.2); c.quadraticCurveTo(r * .5, r * 1.02, r * .98, r * 1.25); c.quadraticCurveTo(r * 1.2, r * .7, r * .55, -r * .1); c.fill(); c.stroke(); }
const O = (c, r, w = .03) => { c.strokeStyle = 'rgba(60,40,50,.45)'; c.lineWidth = r * w; c.stroke(); };

// ---------------------------------------------------------------- かぶりもの（原点は体の中心）
export const HATS = {
  crown(c, r) { c.translate(0, -r * .8); c.fillStyle = '#ffcf3a'; c.beginPath(); c.moveTo(-r * .4, 0); c.lineTo(-r * .46, -r * .42); c.lineTo(-r * .2, -r * .2); c.lineTo(0, -r * .52); c.lineTo(r * .2, -r * .2); c.lineTo(r * .46, -r * .42); c.lineTo(r * .4, 0); c.quadraticCurveTo(0, r * .1, -r * .4, 0); c.fill(); O(c, r); for (const [x, y, k] of [[-.46, -.44, '#ff6b7f'], [0, -.54, '#5fd8e6'], [.46, -.44, '#ff6b7f'], [0, -.1, '#ff6b7f']]) { c.fillStyle = k; c.beginPath(); c.arc(x * r, y * r, r * .06, 0, TAU); c.fill(); } },
  cape() {},
  straw(c, r) { c.translate(0, -r * .68); c.fillStyle = '#e9c678'; c.beginPath(); c.ellipse(0, 0, r * .92, r * .2, 0, 0, TAU); c.fill(); O(c, r); c.beginPath(); c.moveTo(-r * .45, -r * .02); c.quadraticCurveTo(-r * .4, -r * .5, 0, -r * .5); c.quadraticCurveTo(r * .4, -r * .5, r * .45, -r * .02); c.fill(); O(c, r); c.strokeStyle = '#d9574f'; c.lineWidth = r * .1; c.beginPath(); c.moveTo(-r * .45, -r * .09); c.quadraticCurveTo(0, r * .0, r * .45, -r * .09); c.stroke(); },
  kasa(c, r) { c.translate(0, -r * .55); const g = c.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, '#a87f45'); g.addColorStop(.5, '#dcb874'); g.addColorStop(1, '#8b6535'); c.fillStyle = g; c.beginPath(); c.moveTo(-r * 1.1, r * .12); c.quadraticCurveTo(-r * .3, -r * .35, 0, -r * .62); c.quadraticCurveTo(r * .3, -r * .35, r * 1.1, r * .12); c.quadraticCurveTo(0, r * .3, -r * 1.1, r * .12); c.fill(); O(c, r); c.strokeStyle = 'rgba(90,60,30,.4)'; c.lineWidth = r * .02; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(0, -r * .6); c.lineTo(i * r * .25, r * .17); c.stroke(); } },
  witch(c, r, o) { const k = o.hatcol || '#4a3a7a'; c.translate(0, -r * .66); c.rotate(-.08); c.fillStyle = k; c.beginPath(); c.ellipse(0, 0, r * .86, r * .19, 0, 0, TAU); c.fill(); O(c, r); c.beginPath(); c.moveTo(-r * .46, -r * .03); c.quadraticCurveTo(-r * .12, -r * .55, r * .26, -r * .95); c.quadraticCurveTo(r * .3, -r * .45, r * .46, -r * .03); c.quadraticCurveTo(0, r * .08, -r * .46, -r * .03); c.fill(); O(c, r); c.strokeStyle = '#ffd24a'; c.lineWidth = r * .09; c.beginPath(); c.moveTo(-r * .43, -r * .09); c.quadraticCurveTo(0, r * .02, r * .44, -r * .09); c.stroke(); star(c, r * .27, -r * .95, r * .12, '#ffe680'); },
  chef(c, r) { c.translate(0, -r * .74); c.fillStyle = '#fff'; c.beginPath(); c.arc(-r * .28, -r * .4, r * .25, 0, TAU); c.arc(r * .28, -r * .4, r * .25, 0, TAU); c.arc(0, -r * .5, r * .3, 0, TAU); c.rect(-r * .38, -r * .38, r * .76, r * .4); c.fill(); c.strokeStyle = 'rgba(120,120,150,.5)'; c.lineWidth = r * .025; c.strokeRect(-r * .38, -r * .16, r * .76, r * .18); },
  phones(c, r, o) { const k = o.hatcol || '#ff6fb1'; c.strokeStyle = '#3a3550'; c.lineWidth = r * .1; c.beginPath(); c.arc(0, -r * .02, r * .92, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); for (const s of [-1, 1]) { c.fillStyle = k; c.beginPath(); c.ellipse(s * r * .9, r * .02, r * .15, r * .26, 0, 0, TAU); c.fill(); O(c, r); } },
  shades(c, r) { c.fillStyle = '#1d1a2b'; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(s * r * .3 - r * .2, -r * .16, r * .4, r * .25, r * .09); c.fill(); } c.strokeStyle = '#1d1a2b'; c.lineWidth = r * .05; c.beginPath(); c.moveTo(-r * .12, -r * .07); c.lineTo(r * .12, -r * .07); c.stroke(); c.fillStyle = 'rgba(255,255,255,.5)'; for (const s of [-1, 1]) { c.save(); c.translate(s * r * .3 - r * .08, -r * .1); c.rotate(.5); c.fillRect(0, 0, r * .05, r * .16); c.restore(); } sprout(c, r); },
  band(c, r, o) { const k = o.hatcol || '#e4433b'; c.fillStyle = k; c.beginPath(); c.moveTo(-r * .82, -r * .32); c.quadraticCurveTo(0, -r * .58, r * .82, -r * .32); c.lineTo(r * .78, -r * .5); c.quadraticCurveTo(0, -r * .76, -r * .78, -r * .5); c.fill(); O(c, r, .02); c.beginPath(); c.moveTo(r * .78, -r * .42); c.quadraticCurveTo(r * 1.15, -r * .5, r * 1.3, -r * .25); c.lineTo(r * 1.18, -r * .2); c.quadraticCurveTo(r * 1.1, -r * .35, r * .78, -r * .36); c.fill(); c.beginPath(); c.moveTo(r * .78, -r * .42); c.quadraticCurveTo(r * 1.1, -r * .75, r * 1.35, -r * .62); c.lineTo(r * 1.27, -r * .52); c.quadraticCurveTo(r * 1.08, -r * .6, r * .78, -r * .36); c.fill(); },
  ribbon(c, r, o) { const k = o.hatcol || '#ff5f8f'; c.translate(r * .42, -r * .7); c.rotate(.35); for (const s of [-1, 1]) { c.fillStyle = s < 0 ? k : mix(k, '#ffffff', .15); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * r * .2, -r * .34, s * r * .42, -r * .2); c.quadraticCurveTo(s * r * .34, 0, s * r * .42, r * .18); c.quadraticCurveTo(s * r * .18, r * .22, 0, 0); c.fill(); O(c, r, .02); } c.fillStyle = mix(k, '#000000', .15); c.beginPath(); c.arc(0, 0, r * .09, 0, TAU); c.fill(); },
  flower(c, r, o) { const k = o.hatcol || '#ffd23f'; c.translate(r * .46, -r * .66); for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * TAU); c.fillStyle = i % 2 ? k : mix(k, '#ffffff', .25); c.beginPath(); c.ellipse(r * .2, 0, r * .15, r * .065, 0, 0, TAU); c.fill(); c.restore(); } c.fillStyle = mix(k, '#c05a10', .5); c.beginPath(); c.arc(0, 0, r * .11, 0, TAU); c.fill(); },
  helmet(c, r) { c.strokeStyle = '#dfe8f5'; c.lineWidth = r * .09; c.beginPath(); c.arc(0, 0, r * 1.12, 0, TAU); c.stroke(); const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, 'rgba(255,255,255,.42)'); g.addColorStop(.4, 'rgba(180,220,255,.08)'); g.addColorStop(1, 'rgba(120,160,255,.22)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 1.1, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = r * .06; c.beginPath(); c.arc(0, 0, r * .95, Math.PI * 1.1, Math.PI * 1.32); c.stroke(); },
  robo(c, r) { c.translate(0, -r * .7); c.strokeStyle = '#7d8aa5'; c.lineWidth = r * .07; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r * .35); c.stroke(); c.fillStyle = '#ff5d5d'; c.beginPath(); c.arc(0, -r * .42, r * .11, 0, TAU); c.fill(); O(c, r); c.fillStyle = '#b9c6de'; c.beginPath(); c.roundRect(-r * .34, -r * .1, r * .68, r * .16, r * .06); c.fill(); O(c, r); for (const s of [-1, 1]) { c.fillStyle = '#b9c6de'; c.beginPath(); c.roundRect(s * r * .88 - r * .09, r * .56, r * .18, r * .3, r * .05); c.fill(); O(c, r); } },
  fez(c, r) { c.translate(0, -r * .74); c.fillStyle = '#b7322f'; c.beginPath(); c.moveTo(-r * .36, 0); c.lineTo(-r * .27, -r * .42); c.lineTo(r * .27, -r * .42); c.lineTo(r * .36, 0); c.quadraticCurveTo(0, r * .1, -r * .36, 0); c.fill(); O(c, r); c.strokeStyle = '#ffd24a'; c.lineWidth = r * .035; c.beginPath(); c.moveTo(0, -r * .42); c.quadraticCurveTo(r * .35, -r * .45, r * .4, -r * .12); c.stroke(); },
  turban(c, r) { c.translate(0, -r * .66); for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#fff3dc' : '#f1dcb4'; c.beginPath(); c.ellipse(0, -r * .08 - i * r * .11, r * (.62 - i * .09), r * .15, i % 2 ? .1 : -.1, 0, TAU); c.fill(); O(c, r, .018); } c.fillStyle = '#28b0a6'; c.beginPath(); c.arc(0, -r * .1, r * .1, 0, TAU); c.fill(); O(c, r); },
  cap(c, r, o) { const k = o.hatcol || '#d9372e'; c.translate(0, -r * .62); c.fillStyle = k; c.beginPath(); c.moveTo(-r * .5, 0); c.quadraticCurveTo(-r * .48, -r * .46, 0, -r * .46); c.quadraticCurveTo(r * .48, -r * .46, r * .5, 0); c.closePath(); c.fill(); O(c, r); c.beginPath(); c.ellipse(r * .1, r * .02, r * .72, r * .12, 0, 0, TAU); c.fillStyle = mix(k, '#000000', .22); c.fill(); O(c, r); star(c, 0, -r * .22, r * .12, '#ffe27a'); },
  tengai(c, r) { HATS.band(c, r, { hatcol: '#f6f1e6' }); },
  santa(c, r) { c.translate(0, -r * .62); c.fillStyle = '#d8433b'; c.beginPath(); c.moveTo(-r * .52, 0); c.quadraticCurveTo(-r * .1, -r * .75, r * .62, -r * .42); c.quadraticCurveTo(r * .4, -r * .3, r * .5, 0); c.fill(); O(c, r); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-r * .6, -r * .08, r * 1.2, r * .2, r * .1); c.fill(); c.beginPath(); c.arc(r * .66, -r * .42, r * .13, 0, TAU); c.fill(); },
  muffler(c, r, o) { const k = o.hatcol || '#e4574f'; sprout(c, r); c.fillStyle = k; c.beginPath(); c.moveTo(-r * .76, r * .36); c.quadraticCurveTo(0, r * .86, r * .76, r * .36); c.lineTo(r * .68, r * .66); c.quadraticCurveTo(0, r * 1.12, -r * .68, r * .66); c.fill(); O(c, r); c.save(); c.translate(r * .4, r * .68); c.rotate(.25); c.beginPath(); c.roundRect(-r * .13, 0, r * .28, r * .55, r * .05); c.fill(); O(c, r); c.restore(); },
  tie(c, r) { sprout(c, r); c.translate(0, r * .62); c.fillStyle = '#c42b3a'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(s * r * .3, -r * .17); c.lineTo(s * r * .3, r * .17); c.closePath(); c.fill(); O(c, r, .02); } c.beginPath(); c.arc(0, 0, r * .07, 0, TAU); c.fill(); },
  tophat(c, r) { c.translate(0, -r * .7); c.rotate(.08); c.fillStyle = '#231d2e'; c.beginPath(); c.ellipse(0, 0, r * .66, r * .13, 0, 0, TAU); c.fill(); c.beginPath(); c.roundRect(-r * .4, -r * .66, r * .8, r * .68, r * .05); c.fill(); O(c, r); c.fillStyle = '#c42b3a'; c.fillRect(-r * .4, -r * .16, r * .8, r * .12); },
  halo(c, r) { sprout(c, r); c.strokeStyle = 'rgba(255,226,130,.95)'; c.lineWidth = r * .07; c.beginPath(); c.ellipse(0, -r * 1.24, r * .42, r * .12, 0, 0, TAU); c.stroke(); },
  horns(c, r) { for (const s of [-1, 1]) { c.fillStyle = '#e9dfca'; c.beginPath(); c.moveTo(s * r * .3, -r * .78); c.quadraticCurveTo(s * r * .42, -r * 1.25, s * r * .86, -r * 1.2); c.quadraticCurveTo(s * r * .62, -r * .98, s * r * .62, -r * .6); c.fill(); O(c, r); } },
  icecrown(c, r) { c.translate(0, -r * .76); for (let i = -2; i <= 2; i++) { const h = r * (.56 - Math.abs(i) * .11); c.fillStyle = i % 2 ? 'rgba(190,232,255,.95)' : 'rgba(225,246,255,.95)'; c.beginPath(); c.moveTo(i * r * .17 - r * .1, r * .03); c.lineTo(i * r * .2, -h); c.lineTo(i * r * .17 + r * .1, r * .03); c.fill(); c.strokeStyle = 'rgba(90,140,200,.6)'; c.lineWidth = r * .02; c.stroke(); } },
  glasses(c, r) { sprout(c, r); c.strokeStyle = '#3a3040'; c.lineWidth = r * .04; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * .3, -r * .01, r * .2, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(-r * .1, -r * .01); c.lineTo(r * .1, -r * .01); c.stroke(); },
  rider(c, r) { c.translate(0, -r * .5); c.fillStyle = '#5a4a3a'; c.beginPath(); c.moveTo(-r * .72, 0); c.quadraticCurveTo(-r * .6, -r * .58, 0, -r * .58); c.quadraticCurveTo(r * .6, -r * .58, r * .72, 0); c.quadraticCurveTo(0, -r * .16, -r * .72, 0); c.fill(); O(c, r); for (const s of [-1, 1]) { c.fillStyle = '#9fe3ff'; c.strokeStyle = '#d9b15a'; c.lineWidth = r * .06; c.beginPath(); c.ellipse(s * r * .26, -r * .26, r * .2, r * .15, 0, 0, TAU); c.fill(); c.stroke(); } },
  hachi(c, r) { HATS.band(c, r, { hatcol: '#ffffff' }); c.translate(0, -r * .56); c.fillStyle = '#d8433b'; c.beginPath(); c.arc(0, 0, r * .08, 0, TAU); c.fill(); },
};

// ---------------------------------------------------------------- 持ち物（原点は手の先）
export const PROPS = {
  mic(c, r) { c.rotate(-.5); c.fillStyle = '#3b3550'; c.beginPath(); c.roundRect(-r * .06, -r * .08, r * .12, r * .5, r * .05); c.fill(); c.fillStyle = '#c9d2e6'; c.beginPath(); c.arc(0, -r * .16, r * .15, 0, TAU); c.fill(); O(c, r); },
  sword(c, r, o) { const k = o.blade || '#e6f0ff'; c.rotate(.42); c.fillStyle = k; c.beginPath(); c.moveTo(-r * .09, -r * .1); c.lineTo(-r * .09, -r * 1.25); c.lineTo(0, -r * 1.45); c.lineTo(r * .09, -r * 1.25); c.lineTo(r * .09, -r * .1); c.fill(); O(c, r); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-r * .05, -r * 1.2, r * .035, r * 1.05); c.fillStyle = '#ffcf3a'; c.beginPath(); c.roundRect(-r * .28, -r * .14, r * .56, r * .11, r * .05); c.fill(); O(c, r); c.fillStyle = '#7a4b2a'; c.fillRect(-r * .05, -r * .03, r * .1, r * .26); },
  katana(c, r) { c.rotate(.55); c.strokeStyle = '#eef4ff'; c.lineWidth = r * .085; c.beginPath(); c.moveTo(0, -r * .1); c.quadraticCurveTo(r * .1, -r * .8, -r * .06, -r * 1.55); c.stroke(); c.strokeStyle = 'rgba(120,140,180,.8)'; c.lineWidth = r * .02; c.beginPath(); c.moveTo(r * .04, -r * .1); c.quadraticCurveTo(r * .14, -r * .8, -r * .03, -r * 1.5); c.stroke(); c.fillStyle = '#d9b15a'; c.beginPath(); c.ellipse(0, -r * .08, r * .15, r * .045, 0, 0, TAU); c.fill(); c.fillStyle = '#2b2440'; c.fillRect(-r * .05, -r * .05, r * .1, r * .34); },
  lemon(c, r) { c.fillStyle = '#ffe14d'; c.beginPath(); c.arc(0, -r * .12, r * .3, 0, TAU); c.fill(); O(c, r); c.fillStyle = '#fff9d0'; c.beginPath(); c.arc(0, -r * .12, r * .24, 0, TAU); c.fill(); c.fillStyle = '#ffe97a'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(Math.cos(a + .1) * r * .03, -r * .12 + Math.sin(a + .1) * r * .03); c.arc(0, -r * .12, r * .21, a + .07, a + TAU / 8 - .07); c.closePath(); c.fill(); } },
  soda(c, r) { c.rotate(.12); c.fillStyle = 'rgba(120,225,235,.75)'; c.beginPath(); c.moveTo(-r * .2, -r * .5); c.lineTo(-r * .15, r * .22); c.lineTo(r * .15, r * .22); c.lineTo(r * .2, -r * .5); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = r * .03; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-r * .05, -r * .54, r * .15, 0, TAU); c.fill(); c.fillStyle = '#e4433b'; c.beginPath(); c.arc(r * .06, -r * .68, r * .07, 0, TAU); c.fill(); c.strokeStyle = '#ff7fae'; c.lineWidth = r * .045; c.beginPath(); c.moveTo(r * .06, -r * .2); c.lineTo(r * .2, -r * .85); c.stroke(); },
  umbrella(c, r, o) { const k = o.umb || '#ff8a5c'; c.rotate(.16); c.strokeStyle = '#7a5a3c'; c.lineWidth = r * .05; c.beginPath(); c.moveTo(0, r * .3); c.lineTo(0, -r * 1.05); c.stroke(); c.fillStyle = k; c.beginPath(); c.moveTo(-r * .95, -r * .8); c.quadraticCurveTo(-r * .7, -r * 1.55, 0, -r * 1.6); c.quadraticCurveTo(r * .7, -r * 1.55, r * .95, -r * .8); for (let i = 3; i >= 0; i--) { const a = -r * .95 + i * r * .475; c.quadraticCurveTo(a + r * .24, -r * .98, a, -r * .8); } c.fill(); O(c, r); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = r * .02; for (const s of [-.475, 0, .475]) { c.beginPath(); c.moveTo(0, -r * 1.6); c.quadraticCurveTo(s * r * .9, -r * 1.3, s * r, -r * .82); c.stroke(); } },
  letter(c, r) { c.rotate(-.2); c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(-r * .34, -r * .42, r * .68, r * .46, r * .03); c.fill(); O(c, r); c.beginPath(); c.moveTo(-r * .32, -r * .4); c.lineTo(0, -r * .14); c.lineTo(r * .32, -r * .4); O(c, r, .025); heart(c, 0, -r * .15, r * .08, '#ff5f7f'); },
  guitar(c, r, o) { const k = o.gt || '#ff5a4a'; c.rotate(-.9); c.strokeStyle = '#8a5a34'; c.lineWidth = r * .1; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r * 1.1); c.stroke(); c.fillStyle = '#4a2f1c'; c.fillRect(-r * .09, -r * 1.3, r * .18, r * .24); c.fillStyle = k; c.beginPath(); c.ellipse(0, r * .3, r * .36, r * .32, 0, 0, TAU); c.ellipse(0, -r * .06, r * .26, r * .22, 0, 0, TAU); c.fill(); O(c, r); c.fillStyle = '#2a2030'; c.beginPath(); c.arc(0, r * .12, r * .1, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = r * .012; for (const s of [-.03, 0, .03]) { c.beginPath(); c.moveTo(s * r, r * .36); c.lineTo(s * r, -r * 1.1); c.stroke(); } },
  wand(c, r) { c.rotate(.35); c.strokeStyle = '#fff'; c.lineWidth = r * .08; c.beginPath(); c.moveTo(0, r * .3); c.lineTo(0, -r * .7); c.stroke(); c.strokeStyle = '#ff8fc4'; c.lineWidth = r * .035; c.beginPath(); c.moveTo(0, r * .3); c.lineTo(0, -r * .7); c.stroke(); star(c, 0, -r * .92, r * .34, '#ffd84a'); star(c, 0, -r * .92, r * .18, '#fff6c9'); },
  maraca(c, r) { c.rotate(.5); c.strokeStyle = '#8a5a34'; c.lineWidth = r * .08; c.beginPath(); c.moveTo(0, r * .2); c.lineTo(0, -r * .4); c.stroke(); c.fillStyle = '#ff5a4a'; c.beginPath(); c.ellipse(0, -r * .62, r * .22, r * .3, 0, 0, TAU); c.fill(); O(c, r); c.strokeStyle = '#ffe14d'; c.lineWidth = r * .05; c.beginPath(); c.moveTo(-r * .2, -r * .62); c.lineTo(r * .2, -r * .62); c.stroke(); },
  mame(c, r) { c.rotate(.5); c.fillStyle = '#6fc24a'; c.beginPath(); c.moveTo(0, r * .3); c.bezierCurveTo(-r * .32, r * .1, -r * .2, -r * .3, -r * .22, -r * .6); c.bezierCurveTo(-r * .1, -r * 1.02, r * .15, -r * 1.02, r * .2, -r * .62); c.bezierCurveTo(r * .24, -r * .3, r * .3, r * .1, 0, r * .3); c.fill(); O(c, r); for (const y of [-.68, -.34, 0]) { const g = c.createRadialGradient(-r * .05, y * r - r * .05, 0, 0, y * r, r * .17); g.addColorStop(0, '#d9f7a4'); g.addColorStop(1, '#8ed45a'); c.fillStyle = g; c.beginPath(); c.arc(0, y * r, r * .15, 0, TAU); c.fill(); } },
  lantern(c, r) { c.strokeStyle = '#6a4326'; c.lineWidth = r * .05; c.beginPath(); c.moveTo(-r * .1, 0); c.lineTo(r * .3, -r * .5); c.stroke(); c.translate(r * .3, -r * .12); const g = c.createRadialGradient(0, 0, 0, 0, 0, r * .6); g.addColorStop(0, 'rgba(255,210,120,.7)'); g.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * .6, 0, TAU); c.fill(); c.fillStyle = '#ff5a3a'; c.beginPath(); c.ellipse(0, 0, r * .24, r * .3, 0, 0, TAU); c.fill(); O(c, r); c.strokeStyle = 'rgba(120,20,10,.5)'; c.lineWidth = r * .015; for (const y of [-.15, 0, .15]) { c.beginPath(); c.moveTo(-r * .22, y * r); c.quadraticCurveTo(0, y * r + r * .05, r * .22, y * r); c.stroke(); } c.fillStyle = '#2b2030'; c.fillRect(-r * .12, -r * .34, r * .24, r * .07); c.fillRect(-r * .12, r * .27, r * .24, r * .07); },
  fan(c, r) { c.rotate(.3); c.strokeStyle = '#a87f45'; c.lineWidth = r * .06; c.beginPath(); c.moveTo(0, r * .15); c.lineTo(0, -r * .3); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -r * .55, r * .34, 0, TAU); c.fill(); O(c, r); c.fillStyle = '#ff5a5a'; c.beginPath(); c.arc(0, -r * .55, r * .17, 0, TAU); c.fill(); },
  pan(c, r) { c.rotate(-.35); c.strokeStyle = '#2b2838'; c.lineWidth = r * .1; c.beginPath(); c.moveTo(0, 0); c.lineTo(r * .45, -r * .12); c.stroke(); c.fillStyle = '#3a3648'; c.beginPath(); c.ellipse(r * .78, -r * .18, r * .42, r * .15, 0, 0, TAU); c.fill(); O(c, r); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(r * .78, -r * .24, r * .27, r * .09, 0, 0, TAU); c.fill(); c.fillStyle = '#ffc02e'; c.beginPath(); c.ellipse(r * .78, -r * .27, r * .11, r * .06, 0, 0, TAU); c.fill(); },
  hammer(c, r) { c.rotate(.5); c.fillStyle = '#8a5a34'; c.fillRect(-r * .05, -r * .8, r * .1, r * 1.1); c.fillStyle = '#8b95a8'; c.beginPath(); c.roundRect(-r * .34, -r * 1.05, r * .68, r * .34, r * .05); c.fill(); O(c, r); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-r * .3, -r * 1.0, r * .6, r * .07); },
  book(c, r) { c.rotate(-.15); c.fillStyle = '#5a2f6e'; c.beginPath(); c.roundRect(-r * .3, -r * .5, r * .6, r * .66, r * .04); c.fill(); O(c, r); c.fillStyle = '#fff3dc'; c.fillRect(-r * .25, r * .1, r * .52, r * .04); star(c, 0, -r * .18, r * .15, '#ffd24a'); },
  cup(c, r) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-r * .24, -r * .3); c.quadraticCurveTo(-r * .2, r * .1, 0, r * .1); c.quadraticCurveTo(r * .2, r * .1, r * .24, -r * .3); c.closePath(); c.fill(); O(c, r); c.fillStyle = '#7a4a2a'; c.beginPath(); c.ellipse(0, -r * .3, r * .23, r * .06, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = r * .03; for (const s of [-.08, .08]) { c.beginPath(); c.moveTo(s * r, -r * .42); c.quadraticCurveTo(s * r + r * .08, -r * .55, s * r, -r * .7); c.stroke(); } },
  pick(c, r) { c.rotate(.4); c.fillStyle = '#ffd24a'; c.beginPath(); c.moveTo(0, r * .12); c.quadraticCurveTo(-r * .28, -r * .3, -r * .2, -r * .42); c.quadraticCurveTo(0, -r * .5, r * .2, -r * .42); c.quadraticCurveTo(r * .28, -r * .3, 0, r * .12); c.fill(); O(c, r); },
  rose(c, r) { c.strokeStyle = '#3f8a4a'; c.lineWidth = r * .05; c.beginPath(); c.moveTo(0, r * .25); c.quadraticCurveTo(r * .1, -r * .2, 0, -r * .5); c.stroke(); for (let i = 5; i > 0; i--) { c.fillStyle = i % 2 ? '#d8213b' : '#f04a5e'; c.beginPath(); c.ellipse(Math.cos(i * 2) * r * .05, -r * .6 + Math.sin(i * 2) * r * .05, r * .055 * i, r * .05 * i, i, 0, TAU); c.fill(); } },
  cane(c, r) { c.strokeStyle = '#2b2030'; c.lineWidth = r * .06; c.beginPath(); c.moveTo(r * .05, r * .7); c.lineTo(0, -r * .3); c.quadraticCurveTo(-r * .02, -r * .5, -r * .18, -r * .45); c.stroke(); },
  staff(c, r) { c.rotate(.15); c.strokeStyle = '#6a4326'; c.lineWidth = r * .08; c.beginPath(); c.moveTo(0, r * .6); c.lineTo(0, -r * 1.0); c.stroke(); const g = c.createRadialGradient(0, -r * 1.15, 0, 0, -r * 1.15, r * .4); g.addColorStop(0, '#eaffd0'); g.addColorStop(.4, 'rgba(180,240,120,.8)'); g.addColorStop(1, 'rgba(150,240,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, -r * 1.15, r * .4, 0, TAU); c.fill(); },
  scales(c, r) { c.translate(0, -r * .5); c.strokeStyle = '#ffdf8a'; c.lineWidth = r * .045; c.beginPath(); c.moveTo(0, r * .5); c.lineTo(0, -r * .5); c.moveTo(-r * .5, -r * .4); c.lineTo(r * .5, -r * .4); c.stroke(); for (const s of [-1, 1]) { c.lineWidth = r * .02; c.beginPath(); c.moveTo(s * r * .5, -r * .4); c.lineTo(s * r * .5 - r * .18, r * .02); c.moveTo(s * r * .5, -r * .4); c.lineTo(s * r * .5 + r * .18, r * .02); c.stroke(); c.fillStyle = '#ffdf8a'; c.beginPath(); c.arc(s * r * .5, r * .02, r * .2, 0, Math.PI); c.fill(); } },
  bag(c, r) { c.rotate(.1); c.fillStyle = '#a8562a'; c.beginPath(); c.roundRect(-r * .32, -r * .12, r * .64, r * .46, r * .08); c.fill(); O(c, r); c.fillStyle = '#c46a36'; c.beginPath(); c.roundRect(-r * .32, -r * .12, r * .64, r * .22, r * .08); c.fill(); O(c, r); c.fillStyle = '#fff'; c.save(); c.translate(-r * .05, -r * .2); c.rotate(-.2); c.fillRect(-r * .16, -r * .12, r * .32, r * .2); c.restore(); },
  shell(c, r) { c.fillStyle = '#ffc9a8'; c.beginPath(); c.moveTo(0, r * .12); for (let i = 0; i <= 6; i++) { const a = Math.PI + i / 6 * Math.PI; c.lineTo(Math.cos(a) * r * .28, -r * .05 + Math.sin(a) * r * .3); } c.closePath(); c.fill(); O(c, r); },
  sparkler(c, r) { c.strokeStyle = '#c9b38a'; c.lineWidth = r * .03; c.beginPath(); c.moveTo(0, 0); c.lineTo(r * .4, -r * .5); c.stroke(); const R = rng(7); for (let i = 0; i < 26; i++) { const a = R() * TAU, l = r * (.12 + .26 * R()); c.strokeStyle = i % 2 ? '#ffe27a' : '#ffb04a'; c.beginPath(); c.moveTo(r * .4, -r * .5); c.lineTo(r * .4 + Math.cos(a) * l, -r * .5 + Math.sin(a) * l); c.stroke(); } },
  flag(c, r, o) { c.rotate(.12); c.strokeStyle = '#7a4b2a'; c.lineWidth = r * .06; c.beginPath(); c.moveTo(0, r * .5); c.lineTo(0, -r * 1.3); c.stroke(); c.fillStyle = o.flag || '#ffcf33'; c.beginPath(); c.moveTo(0, -r * 1.3); c.quadraticCurveTo(r * .35, -r * 1.45, r * .7, -r * 1.22); c.quadraticCurveTo(r * .95, -r * 1.1, r * 1.1, -r * 1.2); c.lineTo(r * 1.05, -r * .72); c.quadraticCurveTo(r * .7, -r * .66, r * .5, -r * .8); c.quadraticCurveTo(r * .25, -r * .92, 0, -r * .8); c.fill(); O(c, r); },
  heartp(c, r) { heart(c, 0, -r * .25, r * .3, '#ff4f7a'); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-r * .13, -r * .42, r * .07, r * .04, -.6, 0, TAU); c.fill(); },
  watage(c, r) { c.rotate(.18); c.strokeStyle = '#5a9a4a'; c.lineWidth = r * .06; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, r * .4); c.quadraticCurveTo(r * .06, -r * .2, 0, -r * .75); c.stroke(); clock(c, 0, -r * 1.02, r * .44, { n: 80, seed: 5 }); },
  bell(c, r) { c.fillStyle = '#ffd24a'; c.beginPath(); c.moveTo(-r * .24, 0); c.quadraticCurveTo(-r * .18, -r * .5, 0, -r * .5); c.quadraticCurveTo(r * .18, -r * .5, r * .24, 0); c.closePath(); c.fill(); O(c, r); c.beginPath(); c.arc(0, r * .04, r * .07, 0, TAU); c.fill(); O(c, r); },
  balloon(c, r) { c.strokeStyle = 'rgba(80,80,100,.7)'; c.lineWidth = r * .02; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * .2, -r * .5, r * .1, -r * .95); c.stroke(); c.fillStyle = '#ff5f7f'; c.beginPath(); c.ellipse(r * .1, -r * 1.25, r * .28, r * .33, 0, 0, TAU); c.fill(); O(c, r); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(0, -r * 1.36, r * .06, r * .09, .5, 0, TAU); c.fill(); },
};
