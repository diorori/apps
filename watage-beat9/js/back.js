// 背景（2 枚の絵を重ねる。曲が変わるときは、ゆっくり入れかわる）
import { $, h } from './util.js';
import { S } from './store.js';
let cur = null, key = '';
export function back(song, mode = 'menu') {
  const root = $('#back'); root.dataset.mode = mode; root.style.setProperty('--dim', mode === 'play' ? S.dim / 100 : .0); root.style.setProperty('--ac', song.ac); root.classList.toggle('lite', S.fx < 1);
  if (key === song.id) return; key = song.id; const u = k => `url("img/bg/${song.id}_${k}.webp")`, n = h('div.sl', null, h('div.la', { style: { backgroundImage: u('a') } }), h('div.lb', { style: { backgroundImage: u('b') } })), old = cur; const my = key;
  const im = new Image(); im.onload = im.onerror = () => { if (key !== my) return; root.append(n); cur = n; n.getBoundingClientRect(); n.classList.add('on'); if (old) setTimeout(() => old.remove(), 700); for (const o of root.querySelectorAll('.sl')) if (o !== n && o !== old) o.remove(); }; im.src = `img/bg/${song.id}_a.webp`;
}
let lp = -1;
back.pulse = (p, e) => { if (!cur || S.fx < 1) return; const v = Math.round((p * 10 + e * 6)) / 1000; if (v === lp) return; lp = v; cur.firstChild.style.transform = `scale(${(1.03 + v).toFixed(4)})`; cur.lastChild.style.transform = `scale(${(1.03 + v * 1.8).toFixed(4)})`; $('#back').style.setProperty('--ray', e.toFixed(2)); };
