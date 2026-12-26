// 選曲
import { h, $, clear, fmt, mmss, DIFF, DN, DC, NL, clamp, add } from './util.js';
import { btn, ibtn, ic, seg, slider, dialog, toast, face, row, check } from './ui.js';
import { SONGS, GROUPS } from './songs.js';
import { SING } from './stage.js';
import { db, S, save, best } from './store.js';
import { back } from './back.js';
import { go, hide } from './app.js';
import { play, data } from './play.js';
import { rng } from './wata.js';
import * as A from './audio.js';

export const byId = id => SONGS.find(s => s.id === id) || SONGS[0];
const GN = Object.fromEntries(GROUPS), kana = s => s.toLowerCase().normalize('NFKC').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/\s+/g, '');
export function today() { const d = new Date(), R = rng(d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()), L = [...SONGS], o = []; while (o.length < 3 && L.length) o.push(L.splice(Math.floor(R() * L.length), 1)[0]); return o; }
export const TABS = () => [['all', 'すべて'], ['fav', 'お気に入り'], ['day', 'きょうの3曲'], ['yet', 'まだの曲'], ...GROUPS];
const SORT = [['def', 'おすすめ順'], ['name', '曲名順'], ['lv', 'レベル順'], ['bpm', 'テンポ順'], ['len', '短い順']];
export function filter(tab, q, sort, diff) {
  const di = DIFF.indexOf(diff), k = kana(q || ''); let L = tab === 'fav' ? SONGS.filter(s => db.fav.includes(s.id)) : tab === 'day' ? today() : tab === 'yet' ? SONGS.filter(s => !(best(s.id, diff)?.c & 1)) : tab === 'all' ? [...SONGS] : SONGS.filter(s => s.g === tab);
  if (k) L = L.filter(s => kana(s.t + '|' + s.y + '|' + s.s.join('|') + '|' + s.st + '|' + GN[s.g]).includes(k)); const f = { name: (a, b) => a.y.localeCompare(b.y, 'ja'), lv: (a, b) => a.lv[di] - b.lv[di], bpm: (a, b) => a.bpm - b.bpm, len: (a, b) => a.len - b.len }[sort]; return f ? L.sort(f) : L;
}
export const rankTag = b => b ? h('span.rt' + (b.c & 4 ? '.ap' : b.c & 2 ? '.fc' : b.c & 1 ? '.cl' : ''), { title: b.c & 4 ? '全部パーフェクト' : b.c & 2 ? 'フルコンボ' : b.c & 1 ? 'クリア' : 'まだクリアしていない' }, b.r) : h('span.rt.no', null, '');

// 曲の一覧（ひとり用・対戦の選曲で共通）
export class Browser {
  constructor({ onpick, ongo, diff }) {
    this.onpick = onpick; this.ongo = ongo; this.diff = diff; this.q = ''; this.rows = new Map(); this.list = h('div.ls', { role: 'listbox', 'aria-label': '曲の一覧' }); this.count = h('span.ct');
    this.tabs = h('div.tabs', { role: 'tablist' }, TABS().map(([k, t]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(db.tab === k), 'data-k': k, on: { click: e => { A.sfx('move'); db.tab = k; save(); this.fill(); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } } }, t)));
    this.box = h('input', { type: 'search', placeholder: '曲名・歌い手・ジャンル', 'aria-label': 'さがす', enterKeyHint: 'search', on: { input: () => { this.q = this.box.value; this.fill(); }, keydown: e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') this.box.blur(); } } });
    this.sort = h('select', { 'aria-label': '並べかた', on: { change: () => { db.sort = this.sort.value; save(); this.fill(); this.sort.blur(); } } }, SORT.map(([k, t]) => h('option', { value: k, selected: db.sort === k }, t)));
    this.el = h('section.br', null, this.tabs, h('div.fl', null, h('label.sr', null, ic('search'), this.box), this.sort, ibtn('dice', 'おまかせ', () => this.random(), '', 'start')), this.list);
  }
  mkRow(s) { const lv = h('b.lv'), rk = h('span.rk'), fv = h('i.fv'); const r = h('div.rw', { role: 'option', tabIndex: -1, style: { '--ac': s.ac }, on: { click: () => { if (this.cur === s) this.ongo?.(); else { A.sfx('move'); this.pick(s); } } } }, h('img', { src: `img/th/${s.id}.webp`, alt: '', loading: 'lazy', width: 56, height: 56 }), h('div.tx', null, h('b', null, s.t), h('span', null, s.s.length > 4 ? 'みんなで合唱' : s.s.join('・'))), fv, rk, lv); r.upd = () => { const d = this.diff; lv.textContent = s.lv[DIFF.indexOf(d)]; lv.style.background = DC[d]; clear(rk, rankTag(best(s.id, d))); fv.className = 'fv' + (db.fav.includes(s.id) ? ' on' : ''); }; this.rows.set(s.id, r); return r; }
  fill(keep) { const L = this.L = filter(db.tab, this.q, db.sort, this.diff); for (const b of this.tabs.children) b.setAttribute('aria-selected', String(b.dataset.k === db.tab)); clear(this.list); if (!L.length) this.list.append(h('p.none', null, this.q ? '見つからなかったのだ' : db.tab === 'fav' ? 'ハートを押すと、ここに並ぶのだ' : 'この難しさは、全部クリアしたのだ！')); for (const s of L) { const r = this.rows.get(s.id) || this.mkRow(s); r.upd(); this.list.append(r); } if (L.length && !L.includes(this.cur) && !keep) this.pick(L[0], true); else this.mark(true); }
  mark(jump) { for (const [id, r] of this.rows) { const on = id === this.cur?.id; r.classList.toggle('on', on); r.setAttribute('aria-selected', String(on)); if (on && r.isConnected) { const b = this.list, y = r.offsetTop - b.offsetTop - b.clientHeight / 2 + r.offsetHeight / 2; b.scrollTo({ top: y, behavior: jump ? 'auto' : 'smooth' }); } } }
  pick(s, jump) { this.cur = s; this.mark(jump); this.onpick(s); }
  move(d) { const i = this.L.indexOf(this.cur); if (!this.L.length) return; A.sfx('move', .7); this.pick(this.L[(i + d + this.L.length) % this.L.length]); }
  random() { const L = this.L.filter(s => s !== this.cur); if (L.length) this.pick(L[Math.floor(Math.random() * L.length)]); }
  setDiff(d) { this.diff = d; for (const r of this.rows.values()) r.upd(); if (db.tab === 'yet' || db.sort === 'lv') this.fill(true); }
}
export const singers = (s, px = 34) => h('span.sg', null, s.sk.slice(0, 9).map((k, i) => { const c = s.ch.find(q => q[2] === i); return face(SING[k], { ...(c?.[1] || {}), prop: undefined, seed: i * 5 + 3 }, px); }), h('span', null, s.s.join('・')));
export function diffBtns(s, d, fn) { return h('div.dfs', { role: 'radiogroup', 'aria-label': '難しさ' }, DIFF.map((k, i) => { const b = best(s.id, k); return h('button', { type: 'button', role: 'radio', 'aria-checked': String(k === d), 'data-d': k, style: { '--c': DC[k] }, on: { click: () => fn(k) } }, h('span', null, DN[k]), h('b', null, String(s.lv[i])), h('small', null, `${NL[k]}ボタン`), b ? h('i.' + (b.c & 4 ? 'ap' : b.c & 2 ? 'fc' : b.c & 1 ? 'cl' : 'tr')) : null); })); }

export function select(root, arg = {}) {
  let diff = DIFF.includes(db.diff) ? db.diff : 'easy', cur = null, busy = false; const det = h('section.det');
  const B = new Browser({ diff, onpick: s => { cur = s; db.last = s.id; save(); show(); back(s); A.preview(`song/${s.id}_p.mp3`); }, ongo: () => start() });
  const setD = d => { if (d === diff) return; diff = db.diff = d; save(); A.sfx('move'); B.setDiff(d); show(); };
  function show() {
    const s = cur, b = best(s.id, diff), fav = db.fav.includes(s.id); root.style.setProperty('--ac', s.ac);
    clear(det, h('div.jk', null, h('img', { src: `img/jk/${s.id}.webp`, alt: '', width: 640, height: 640 }), ibtn('heart', fav ? 'お気に入りから外す' : 'お気に入りに入れる', () => { db.fav = fav ? db.fav.filter(i => i !== s.id) : [...db.fav, s.id]; save(); B.rows.get(s.id)?.upd(); show(); }, 'hrt' + (fav ? ' on' : ''))),
      h('div.inf', null, h('h2', null, s.t), singers(s), h('p.mt', null, h('span', null, s.st), h('span', null, `テンポ ${s.bpm}`), h('span', null, mmss(s.len))), h('p.ds', null, s.d), h('p.bs', null, b ? [rankTag(b), h('b', null, fmt(b.s)), h('span', null, `最大 ${b.m} コンボ`), h('span', null, `${b.n} 回あそんだ`)] : h('span', null, 'この難しさは、まだ遊んでいないのだ'))),
      diffBtns(s, diff, setD), h('div.spd', null, h('span', null, '玉の速さ'), slider({ min: 1, max: 12, step: .5, val: S.speed[diff], fmt: v => v.toFixed(1), label: '玉の速さ', on: v => { S.speed[diff] = v; save(); } })),
      h('div.go', null, btn('はじめる', () => start(), 'main big', 'play', 'start'), btn('れんしゅう', () => practice(), '', 'target'), btn('おてほん', () => start({ auto: true }), '', 'eye', 'start')));
  }
  async function start(o = {}) { if (busy || !cur) return; busy = true; await run({ song: cur, diff, ...o }); }
  async function practice() {
    let d; try { d = await data(cur.id); } catch { return toast('譜面が読めなかったのだ。もう一度ためしてほしいのだ'); } let i0 = 0, i1 = d.secs.length - 1, rate = .8, auto = 0; const opt = (v, k) => d.secs.map(([n, t], i) => h('option', { value: i, selected: i === v }, `${n}（${mmss(t / 1000)}）`));
    const a = h('select', { on: { change: () => { i0 = +a.value; if (i1 < i0) { i1 = i0; z.value = i1; } } } }, opt(0)), z = h('select', { on: { change: () => { i1 = +z.value; if (i1 < i0) { i0 = i1; a.value = i0; } } } }, opt(i1));
    const ok = await dialog('れんしゅう', [h('p', null, '好きな所を、好きな速さで遊べるのだ。記録には残らないのだ。'), row('ここから', a), row('ここまで', z), row('曲の速さ', seg([[.5, '半分'], [.65, '65%'], [.8, '80%'], [.9, '90%'], [1, 'そのまま']], rate, v => { rate = v; }, '曲の速さ')), check(0, v => { auto = v; }, 'おてほんを見る')], [['やめる', false], ['はじめる', true, 'main']]); if (!ok) return;
    start({ rate, auto: !!auto, from: i0 ? d.secs[i0][1] - 30 : 0, to: i1 < d.secs.length - 1 ? d.secs[i1 + 1][1] - 30 : 0 });
  }
  const kd = e => { if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target.tagName; if (t === 'INPUT' && e.target.type !== 'range' || t === 'SELECT') return; const k = e.key; if (k === 'ArrowDown') B.move(1); else if (k === 'ArrowUp') B.move(-1); else if (k === 'ArrowLeft' && t !== 'INPUT') setD(DIFF[Math.max(0, DIFF.indexOf(diff) - 1)]); else if (k === 'ArrowRight' && t !== 'INPUT') setD(DIFF[Math.min(3, DIFF.indexOf(diff) + 1)]); else if (k === 'PageDown') B.move(6); else if (k === 'PageUp') B.move(-6); else if (k === 'Enter' && t !== 'BUTTON') { A.sfx('start'); start(); } else if (k === 'Escape') { A.sfx('back'); go('title'); } else return; e.preventDefault(); };
  addEventListener('keydown', kd); root.append(h('header.hd', null, ibtn('back', 'もどる', () => go('title'), 'bk', 'back'), h('h1', null, '曲をえらぶ'), h('div.hx', null, ibtn('gear', '設定', () => go('opts', { from: 'select' })))), h('div.sel', null, det, B.el)); B.cur = byId(arg.id || db.last); if (arg.id && db.tab !== 'all') db.tab = 'all'; B.fill(true); if (!B.L.includes(B.cur) && B.L.length) B.cur = B.L[0]; B.pick(B.cur, true);
  return { off() { removeEventListener('keydown', kd); }, back() { go('title'); } };
}
// 演奏して、結果の画面へ
export async function run(o) {
  hide(); for (;;) { let r; try { r = await play(o); } catch (e) { console.error(e); toast('曲を読みこめなかったのだ。通信をたしかめて、もう一度ためしてほしいのだ', 4200); return go('select', { id: o.song.id }); } if (r === 'retry') continue; if (!r || r.auto) return go('select', { id: o.song.id }); return go('result', { r, o }); }
}
