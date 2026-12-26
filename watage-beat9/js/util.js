// 少し古いブラウザに無い「角の丸い四角」をおぎなう
for (const P of [CanvasRenderingContext2D.prototype, Path2D.prototype]) if (!P.roundRect) P.roundRect = function (x, y, w, h, r = 0) { r = Math.min(Array.isArray(r) ? r[0] : r, Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// 画面の部品を作る。文字はすべて textContent で入れる（ほかの人の名前が混ざっても安全なように）
export function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split('.'), e = document.createElement(name || 'div');
  if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'on') for (const [n, f] of Object.entries(v)) e.addEventListener(n, f);
    else if (k === 'style') for (const [n, s] of Object.entries(v)) n.startsWith('--') ? e.style.setProperty(n, s) : e.style[n] = s;
    else if (k === 'class') e.className += ' ' + v;
    else if (k in e && k !== 'list' && k !== 'form') e[k] = v; else e.setAttribute(k, v === true ? '' : v);
  }
  add(e, kids); return e;
}
export function add(e, kids) { for (const k of kids.flat(9)) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k)); return e; }
export const clear = (e, ...kids) => { e.textContent = ''; return add(e, kids); };
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const fmt = n => Math.round(n).toLocaleString('ja-JP');
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const ease = { out: t => 1 - (1 - t) ** 3, back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, inout: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2 };
export const coarse = () => matchMedia('(pointer: coarse)').matches;
export const mk = (w, hh) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(hh)); return c; };
export const DIFF = ['easy', 'normal', 'hard', 'oni'];
export const DN = { easy: 'かんたん', normal: 'ふつう', hard: 'むずかしい', oni: 'おに' };
export const DC = { easy: '#4fb85f', normal: '#3f95e0', hard: '#f0742e', oni: '#b04ad8' };
export const NL = { easy: 5, normal: 7, hard: 9, oni: 9 };
export const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
