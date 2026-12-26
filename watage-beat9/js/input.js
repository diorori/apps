// 入力: キーボード・タッチ・ゲームパッド → 「ボタン番号を押した／離した」に直す
import { keysOf, padOf } from './store.js';
export class Input {
  // on.down(lane, 時刻ms, 種類) / on.up(lane, 時刻ms) / laneAt(x, y) → ボタン番号か -1
  constructor(n, on, el, laneAt) {
    this.n = n; this.on = on; this.el = el; this.laneAt = laneAt; this.keys = new Map(keysOf(n).map((k, i) => [k, i])); this.pad = padOf(n); this.held = Array(n).fill(0); this.src = new Map(); this.pb = {}; this.dead = false;
    this.L = [[window, 'keydown', this.kd], [window, 'keyup', this.ku], [window, 'blur', this.all], [el, 'pointerdown', this.pd], [window, 'pointerup', this.pu], [window, 'pointercancel', this.pu], [el, 'contextmenu', e => e.preventDefault()], [el, 'touchstart', e => e.preventDefault()], [el, 'touchmove', e => e.preventDefault()]].map(([t, k, f]) => { f = f.bind(this); t.addEventListener(k, f, { passive: false }); return [t, k, f]; });
  }
  stamp(e) { const now = performance.now(), t = e?.timeStamp; return t > 0 && t <= now + 1 && now - t < 120 ? t : now; }
  down(id, l, t, kind) { if (this.dead || l < 0 || l >= this.n || this.src.has(id)) return; this.src.set(id, l); this.held[l]++; this.on.down(l, t, kind); }
  up(id, t) { const l = this.src.get(id); if (l === undefined) return; this.src.delete(id); this.held[l] = Math.max(0, this.held[l] - 1); if (!this.held[l] && !this.dead) this.on.up(l, t); }
  kd(e) { const l = this.keys.get(e.code); if (l === undefined || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (!e.repeat) this.down('k' + e.code, l, this.stamp(e), 'key'); }
  ku(e) { this.up('k' + e.code, this.stamp(e)); }
  pd(e) { if (e.pointerType === 'mouse' && e.button) return; const l = this.laneAt(e.clientX, e.clientY); if (l < 0) return; e.preventDefault(); this.down('p' + e.pointerId, l, this.stamp(e), e.pointerType); }
  pu(e) { this.up('p' + e.pointerId, this.stamp(e)); }
  all() { const t = performance.now(); for (const id of [...this.src.keys()]) this.up(id, t); }
  poll() { // ゲームパッドは毎フレーム見に行く
    if (!navigator.getGamepads) return; for (const p of navigator.getGamepads()) { if (!p || !p.connected) continue; for (let i = 0; i < p.buttons.length; i++) { const id = `g${p.index}.${i}`, on = p.buttons[i].pressed; if (on === !!this.pb[id]) continue; this.pb[id] = on; if (on) { const l = this.pad.indexOf(i); if (l >= 0) this.down(id, l, performance.now(), 'pad'); } else this.up(id, performance.now()); } }
  }
  off() { this.dead = true; for (const [t, k, f] of this.L) t.removeEventListener(k, f); this.src.clear(); }
}
const NM = { Space: 'Space', Semicolon: ';', Comma: ',', Period: '.', Slash: '/', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '\\', Minus: '-', Equal: '=', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Enter: '⏎', ShiftLeft: 'Shift', ShiftRight: 'Shift', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', IntlRo: 'ろ', IntlYen: '¥', Backspace: '⌫', Tab: 'Tab' };
export const keyName = c => NM[c] || c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'テンキー');
