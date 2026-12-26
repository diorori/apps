// 画面の共通部品（ボタン・つまみ・小さな窓・お知らせ）
import { h, $, clear, add, clamp, mk } from './util.js';
import { wata } from './wata.js';
import * as A from './audio.js';
const P = {
  back: '<path d="M15 4l-8 8 8 8"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', heart: '<path class="f" d="M12 20C4 14 3 10.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500c0 2-1 5.500-9 11.500z"/>', search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>',
  gear: '<circle cx="12" cy="12" r="3.200"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/>', dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><path class="d" d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01"/>',
  play: '<path class="f" d="M7 4.500v15l12.500-7.500z"/>', help: '<path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.100-1.500 2.300"/><path class="d" d="M12 18.500h.01"/>', info: '<path d="M12 11v7"/><path class="d" d="M12 6.500h.01"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', people: '<circle cx="8.500" cy="8" r="3.500"/><circle cx="16.500" cy="9.500" r="2.700"/><path d="M2.500 20c0-4 2.500-6 6-6s6 2 6 6M16.500 14.500c3 0 5 1.800 5 5"/>',
  repeat: '<path d="M5 11a7 7 0 0 1 12-4l2.500 2.500M19.500 4v5.500H14M19 13a7 7 0 0 1-12 4l-2.500-2.500M4.500 20v-5.500H10"/>', eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>', target: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4"/><path class="d" d="M12 12h.01"/>', share: '<path d="M12 15V3.500M7.500 7.500L12 3.500l4.500 4M5 12v8h14v-8"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2.500"/><path d="M16 8V5.500A1.500 1.500 0 0 0 14.500 4h-9A1.500 1.500 0 0 0 4 5.500v9A1.500 1.500 0 0 0 5.500 16H8"/>', list: '<path d="M8 6h12M8 12h12M8 18h12"/><path class="d" d="M4 6h.01M4 12h.01M4 18h.01"/>', note: '<path d="M9 18V5.500l10-2V16"/><circle class="f" cx="6.500" cy="18" r="2.500"/><circle class="f" cx="16.500" cy="16" r="2.500"/>', key: '<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M7 14.500h10"/><path class="d" d="M7.500 10.500h.01M12 10.500h.01M16.500 10.500h.01"/>', check: '<path d="M4.500 12.500l5 5L20 6.500"/>', crown: '<path class="f" d="M3 18.500h18l1-10.500-5.500 4L12 5l-4.500 7L2 8z"/>',
};
// 絵文字のかわりの線の絵（決まった文字列だけを使う）
export function ic(n) { const e = document.createElement('i'); e.className = 'ic ic-' + n; e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`; return e; }
export function btn(label, fn, cls = '', icon, snd = 'ok') { return h('button.b' + (cls ? '.' + cls.split(' ').join('.') : ''), { type: 'button', on: { click: e => { if (snd) A.sfx(snd, .8); fn?.(e); } } }, icon ? ic(icon) : null, label ? h('span', null, label) : null); }
export function ibtn(icon, label, fn, cls = '', snd = 'ok') { const b = btn('', fn, 'i ' + cls, icon, snd); b.title = label; b.setAttribute('aria-label', label); return b; }
let tt = 0;
export function toast(t, ms = 2600) { const e = $('#toast'); clear(e, h('span', null, t)); e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), ms); }
// 小さな窓。押したボタンの値を返す（閉じたときは undefined）
export function dialog(title, body, buttons = [['とじる', undefined, 'main']], { cls = '', on } = {}) {
  return new Promise(res => {
    let val; const d = h('dialog.dlg' + (cls ? '.' + cls.split(' ').join('.') : ''), null, h('div.dh', null, h('h2', null, title), ibtn('close', 'とじる', () => done(), 'q', 'back')), h('div.db', null, body), buttons.length ? h('div.df', null, buttons.map(([t, v, c]) => btn(t, () => done(typeof v === 'function' ? v() : v), c || ''))) : null);
    const done = v => { val = v; d.close(); }; d.done = done; d.addEventListener('close', () => { d.remove(); res(val); }); d.addEventListener('click', e => { if (e.target === d) done(); }); d.addEventListener('keydown', e => e.stopPropagation());
    document.body.append(d); d.showModal(); (d.querySelector('.df .main') || d.querySelector('.df .b') || d).focus({ preventScroll: true }); on?.(d); A.sfx('open', .7);
  });
}
export const ask = (t, yes = 'はい', no = 'やめる', cls = 'main') => dialog('かくにん', h('p.ask', null, t), [[no, false, ''], [yes, true, cls]], { cls: 'small' });
// えらぶ（よこ並び）
export function seg(opts, val, fn, label) { const bs = opts.map(([v, t]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(v === val), on: { click: () => { A.sfx('move'); bs.forEach((b, i) => b.setAttribute('aria-checked', String(opts[i][0] === v))); fn(v); } } }, t)); return h('div.seg', { role: 'radiogroup', 'aria-label': label || '' }, bs); }
// つまみ（− と ＋ つき）
export function slider({ min, max, step = 1, val, fmt = String, on, label = '' }) {
  const out = h('output', null, fmt(val)), r = h('input', { type: 'range', min, max, step, value: val, 'aria-label': label }), set = (v, s) => { v = clamp(Math.round(v / step) * step, min, max); val = v; r.value = v; r.style.setProperty('--p', (v - min) / (max - min) * 100 + '%'); out.textContent = fmt(v); if (s !== 0) on(v); };
  r.addEventListener('input', () => set(+r.value)); set(val, 0); const e = h('div.sld', null, h('button.pm', { type: 'button', 'aria-label': label + 'を下げる', on: { click: () => { A.sfx('move'); set(val - step); } } }, '−'), r, h('button.pm', { type: 'button', 'aria-label': label + 'を上げる', on: { click: () => { A.sfx('move'); set(val + step); } } }, '＋'), out); e.set = v => set(v, 0); return e;
}
export function check(val, fn, label) { const i = h('input', { type: 'checkbox', checked: !!val, on: { change: () => { A.sfx('move'); fn(i.checked ? 1 : 0); } } }); return h('label.chk', null, i, h('u'), h('span', null, label)); }
export const row = (t, ctl, note) => h('div.row', null, h('div.rwt', null, h('b', null, t), note ? h('small', null, note) : null), ctl);
// わたげの子の絵
export function face(col, o = {}, px = 44) { const r = Math.min(2, devicePixelRatio || 1), c = mk(px * r, px * r); c.style.width = c.style.height = px + 'px'; c.className = 'face'; wata(c.getContext('2d'), px * r / 2, px * r * .56, px * r * .33, { col, ...o }); return c; }
export const head = (title, onback, ...right) => h('header.hd', null, ibtn('back', 'もどる', onback, 'bk', 'back'), h('h1', null, title), h('div.hx', null, right));
