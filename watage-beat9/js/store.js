// 設定と記録。このブラウザの中だけに保存する
const KEY = 'watagebeat9v2';
export const KEYS0 = { 5: ['KeyD', 'KeyF', 'Space', 'KeyJ', 'KeyK'], 7: ['KeyS', 'KeyD', 'KeyF', 'Space', 'KeyJ', 'KeyK', 'KeyL'], 9: ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'Space', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'] };
export const PAD0 = { 5: [14, 12, 5, 3, 1], 7: [14, 12, 4, 0, 5, 3, 1], 9: [14, 13, 12, 4, 8, 5, 2, 3, 1] };
const DEF = {
  name: '', diff: 'easy', last: 'watage', tab: 'all', sort: 'def', fav: [], best: {}, seen: {}, plays: 0,
  set: { speed: { easy: 5, normal: 6, hard: 7, oni: 8 }, off: 0, voff: 0, vsong: 90, vtap: 45, vui: 60, vbgm: 55, tap: 'pofu', tilt: 1, dim: 30, fx: 3, mirror: 0, lyr: 1, fs: 1, line: 1, keys: null, pad: null, prank: 1 },
};
const own = o => JSON.parse(JSON.stringify(o));
function merge(d, s) { if (!s || typeof s !== 'object') return d; for (const k of Object.keys(s)) if (k !== '__proto__') { if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && s[k] && typeof s[k] === 'object') merge(d[k], s[k]); else if (s[k] !== undefined && (d[k] === undefined || d[k] === null || typeof d[k] === typeof s[k])) d[k] = s[k]; } return d; }
let ok = true, raw = null;
try { raw = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { ok = false; }
export const db = merge(own(DEF), raw);
if (!raw) try { const o = JSON.parse(localStorage.getItem('watagebeat9') || 'null'); if (o && typeof o.name === 'string') db.name = o.name.slice(0, 10); } catch { /* 前の版の名前がなければ何もしない */ }
let timer = 0;
export function save() { clearTimeout(timer); timer = setTimeout(flush, 250); }
export function flush() { clearTimeout(timer); try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { ok = false; } }
addEventListener('pagehide', flush);
export const storable = () => ok;
export const S = db.set;
export const keysOf = n => (S.keys && S.keys[n]) || KEYS0[n];
export const padOf = n => (S.pad && S.pad[n]) || PAD0[n];
export const best = (id, d) => db.best[id + '/' + d];
export function record(id, d, r) {
  const k = id + '/' + d, b = db.best[k], up = !b || r.score > b.s;
  db.best[k] = { s: Math.max(r.score, b?.s || 0), r: up ? r.rank : b.r, c: (b?.c || 0) | (r.clear ? 1 : 0) | (r.fc ? 2 : 0) | (r.ap ? 4 : 0), n: (b?.n || 0) + 1, m: Math.max(r.max, b?.m || 0) };
  db.plays++; save(); return { up, old: b?.s || 0 };
}
export const flowers = () => Object.values(db.best).filter(b => b.c & 1).length;
export function resetSet() { const s = own(DEF).set; for (const k of Object.keys(s)) S[k] = s[k]; save(); }
export function resetBest() { db.best = {}; db.plays = 0; save(); }
