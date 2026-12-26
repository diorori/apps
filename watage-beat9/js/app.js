// 画面の切りかえ
import { $, clear } from './util.js';
const R = {}; let cur = null; export let where = '';
export const reg = o => Object.assign(R, o);
export function go(name, arg) {
  const root = $('#scr'); try { cur?.off?.(); } catch (e) { console.error(e); }
  document.querySelectorAll('dialog').forEach(d => d.close()); clear(root); root.className = 's-' + name; root.hidden = false; where = name; cur = R[name](root, arg) || {}; root.scrollTop = 0;
  if (name !== 'title' && history.state?.wt !== 1) history.pushState({ wt: 1 }, ''); return cur;
}
export const hide = () => { try { cur?.off?.(); } catch (e) { console.error(e); } cur = null; clear($('#scr')); $('#scr').hidden = true; where = 'play'; };
export const hooks = { play: null }; // 演奏中に「戻る」を押したときの動き
export const stepBack = () => { if (where === 'play' && hooks.play) { hooks.play(); return true; } const d = document.querySelector('dialog[open]'); if (d) { d.close(); return true; } if (cur?.back) { cur.back(); return true; } return false; };
export function initBack() { history.replaceState({ wt: 0 }, ''); addEventListener('popstate', () => { if (where === 'title') return; const s = stepBack() || where === 'play'; if (s && where !== 'title') history.pushState({ wt: 1 }, ''); }); }
