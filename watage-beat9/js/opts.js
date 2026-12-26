// 設定・ずれ調整・キー設定
import { h, clear, clamp, DIFF, DN, sleep, coarse } from './util.js';
import { btn, ibtn, seg, slider, check, row, dialog, ask, toast, head } from './ui.js';
import { go } from './app.js';
import { back } from './back.js';
import { S, db, save, KEYS0, PAD0, keysOf, padOf, resetSet, resetBest, storable } from './store.js';
import { keyName } from './input.js';
import { sky } from './title.js';
import * as A from './audio.js';
const sgn = v => (v > 0 ? '+' : '') + v;
export function opts(root, { from = 'title' } = {}) {
  back({ id: 'title' + sky(), ac: '#ffc93c' }); const out = () => go(from), box = h('div.op'); A.preview('song/menu.mp3', 'bgm');
  const sec = (t, ...k) => h('section.pn', null, h('h2', null, t), k), vs = (k, t, snd) => row(t, slider({ min: 0, max: 100, step: 5, val: S[k], label: t, on: v => { S[k] = v; save(); A.vol(); snd?.(); } }));
  const draw = () => clear(box,
    sec('あそびやすさ', ...DIFF.map(d => row(`玉の速さ（${DN[d]}）`, slider({ min: 1, max: 12, step: .5, val: S.speed[d], fmt: v => v.toFixed(1), label: '玉の速さ', on: v => { S.speed[d] = v; save(); } }))), row('レーンの傾き', seg([[0, 'なし'], [1, '少し'], [2, '大きく']], S.tilt, v => { S.tilt = v; save(); }, 'レーンの傾き')), check(S.mirror, v => { S.mirror = v; save(); }, '左右を逆にする'), check(S.fs, v => { S.fs = v; save(); }, '「はやい」「おそい」を出す'), check(S.lyr, v => { S.lyr = v; save(); }, '歌詞を出す')),
    sec('ずれ調整', h('p.nt', null, '音と、押す時こくのずれをなおすのだ。イヤホンやスピーカーを変えたときは、もう一度はかるのがおすすめなのだ。'), row('押すタイミング', h('div.cal', null, h('b', null, `${sgn(S.off)} ミリ秒`), btn('はかる', async () => { await calib(); draw(); }, 'leaf', 'target'), S.off ? btn('0 にもどす', () => { S.off = 0; save(); draw(); }, 'mini') : null)), row('絵のタイミング', slider({ min: -120, max: 120, step: 5, val: S.voff, fmt: sgn, label: '絵のタイミング', on: v => { S.voff = v; save(); } }), '玉が線に重なる時こくだけを動かすのだ')),
    sec('音', vs('vsong', '曲'), vs('vtap', '打つ音', () => A.tap()), vs('vui', '画面の音', () => A.sfx('ok')), vs('vbgm', 'メニューの曲'), row('打つ音の種類', seg([['pofu', 'ぽふ'], ['clap', '手拍子'], ['wood', '木'], ['suzu', '鈴'], ['taiko', '太鼓'], ['none', 'なし']], S.tap, v => { S.tap = v; save(); A.tap(); }, '打つ音'))),
    sec('見た目', row('演奏中の背景の暗さ', slider({ min: 0, max: 90, step: 5, val: S.dim, fmt: v => v + '%', label: '背景の暗さ', on: v => { S.dim = v; save(); } })), row('演出', seg([[3, '自動'], [0, '軽い'], [1, 'ふつう'], [2, 'きれい']], S.fx, v => { S.fx = v; save(); }, '演出'), '「自動」は、動きが重いときだけ軽くするのだ')),
    sec('ボタン', h('p.nt', null, 'タッチでは、レーンのどこを押してもよいのだ。キーボードとゲームパッドは、好きな場所に変えられるのだ。'), [5, 7, 9].map(n => row(`${n} ボタン`, h('div.ks', null, h('div.kl', null, keysOf(n).map(k => h('kbd', null, keyName(k)))), btn('変える', async () => { await keys(n); draw(); }, 'mini', 'key'), btn('パッド', async () => { await pads(n); draw(); }, 'mini')))), S.keys || S.pad ? btn('ボタンを最初の形にもどす', () => { S.keys = null; S.pad = null; save(); draw(); }, 'mini') : null),
    sec('記録', h('p.nt', null, storable() ? '記録と設定は、このブラウザの中だけに保存しているのだ。ほかの人には送られないのだ。' : 'このブラウザでは保存ができないので、閉じると記録が消えるのだ。'), h('div.go', null, btn('設定を最初にもどす', async () => { if (await ask('設定を全部、最初の状態にもどしてよいのだ？（記録は消えないのだ）')) { resetSet(); A.vol(); draw(); toast('設定をもどしたのだ'); } }, 'mini'), btn('記録を全部消す', async () => { if (await ask('点数の記録と、野原の花を全部消すのだ。元にはもどせないのだ。本当に消してよいのだ？', '消す', 'やめる', 'red')) { resetBest(); toast('記録を消したのだ'); } }, 'mini red'))));
  draw(); root.append(head('設定', out), box); const kd = e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) { A.sfx('back'); out(); } }; addEventListener('keydown', kd); return { off() { removeEventListener('keydown', kd); }, back: out };
}
// 一定の音に合わせて押してもらい、平均のずれを求める
export async function calib() {
  await A.unlock(); A.quiet(); const BPM = 100, T = 60 / BPM, N = 24, ctx = A.ctx; if (!A.ready()) { toast('音が出せないのだ。画面を一度さわってから、もう一度ためしてほしいのだ'); return; }
  const dot = h('div.cdot', null, h('i')), msg = h('p.big', null, '音に合わせて、ここか好きなキーを押すのだ'), cnt = h('p', null, '最初の 4 回は練習なのだ'), pad = h('button.cpad', { type: 'button' }, dot), L = []; let t0 = 0, on = true, okv = null; for (let i = 0; i < 6; i++) { A.tick(); await sleep(12); }
  const p = dialog('ずれをはかる', [msg, pad, cnt], [], { cls: 'small', on: d => { const hit = e => { if (e.type === 'keydown') { if (e.key === 'Escape' || e.repeat) return; } e.preventDefault(); const t = A.heard(e.timeStamp > 0 && performance.now() - e.timeStamp < 120 ? e.timeStamp : performance.now()) - t0, k = Math.round(t / T); pad.classList.add('hit'); setTimeout(() => pad.classList.remove('hit'), 70); if (k < 4) return; L.push((t - k * T) * 1000); cnt.textContent = `${L.length} / ${N - 4} 回`; if (L.length >= N - 4) fin(); }; pad.addEventListener('pointerdown', hit); d.addEventListener('keydown', hit); const fin = () => { if (!on) return; on = false; const s = [...L].sort((a, b) => a - b).slice(3, -3), m = s.reduce((a, b) => a + b, 0) / s.length, sd = Math.sqrt(s.reduce((a, b) => a + (b - m) ** 2, 0) / s.length); okv = Math.round(m); clear(msg, sd > 45 ? `少しばらつきが大きいけれど、ずれは ${sgn(okv)} ミリ秒だったのだ` : `ずれは ${sgn(okv)} ミリ秒だったのだ`); clear(cnt, h('span.go', null, btn('やめる', () => d.done(), ''), btn('これに合わせる', () => { S.off = clamp(okv, -250, 250); save(); toast('合わせたのだ'); d.done(true); }, 'main'))); pad.hidden = true; }; d.fin = fin; } });
  t0 = ctx.currentTime + .8; let n = 0; const m = setInterval(() => { if (!on) return; A.tick(); while (t0 + n * T < ctx.currentTime + .25) { A.at('tick', t0 + n * T, n % 4 ? .7 : 1); n++; } }, 60); const lp = () => { if (!on) return; const q = (A.heard() - t0) / T, f = q - Math.floor(q); dot.style.setProperty('--f', q < 0 ? 1 : f.toFixed(3)); requestAnimationFrame(lp); }; lp();
  await p; on = false; clearInterval(m); A.preview('song/menu.mp3', 'bgm');
}
async function keys(n) {
  const L = [...keysOf(n)]; let i = 0; const k = L.map((c, j) => h('kbd', { on: { click: () => { i = j; draw(); } } })), draw = () => k.forEach((e, j) => { e.textContent = keyName(L[j]); e.classList.toggle('on', j === i); e.classList.toggle('bad', L.indexOf(L[j]) !== j || L.lastIndexOf(L[j]) !== j); }); draw();
  const ok = await dialog(`${n} ボタンのキー`, [h('p', null, '左から順に、使いたいキーを押すのだ。'), h('div.kl.big', null, k)], [['やめる', false], ['決める', () => new Set(L).size === n || (toast('同じキーが重なっているのだ'), false), 'main']], { on: d => { d.addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Tab') return; e.preventDefault(); if (e.repeat) return; L[i] = e.code; A.sfx('tick'); i = (i + 1) % n; draw(); }); d.tabIndex = -1; setTimeout(() => d.focus(), 0); } }); if (ok === true) { S.keys = { ...(S.keys || {}), [n]: L }; save(); toast('キーを変えたのだ'); }
}
const PN = ['A / ×', 'B / ○', 'X / □', 'Y / △', 'L1', 'R1', 'L2', 'R2', 'SELECT', 'START', 'L3', 'R3', '上', '下', '左', '右', 'HOME'];
async function pads(n) {
  const L = [...padOf(n)]; let i = 0, on = true; const k = L.map((c, j) => h('kbd', { on: { click: () => { i = j; draw(); } } })), st = h('p.nt'), draw = () => k.forEach((e, j) => { e.textContent = PN[L[j]] || `ボタン${L[j]}`; e.classList.toggle('on', j === i); e.classList.toggle('bad', L.indexOf(L[j]) !== j || L.lastIndexOf(L[j]) !== j); }), pb = {}; draw();
  const lp = () => { if (!on) return; requestAnimationFrame(lp); const G = [...(navigator.getGamepads?.() || [])].filter(Boolean); st.textContent = G.length ? 'つながっているのだ。左から順に、使いたいボタンを押すのだ。' : 'ゲームパッドをつないで、どれかのボタンを押してほしいのだ。'; for (const g of G) g.buttons.forEach((b, x) => { const id = g.index + '.' + x; if (b.pressed && !pb[id]) { L[i] = x; A.sfx('tick'); i = (i + 1) % n; draw(); } pb[id] = b.pressed; }); }; lp();
  const ok = await dialog(`${n} ボタンのパッド`, [st, h('div.kl.big', null, k)], [['やめる', false], ['決める', () => new Set(L).size === n || (toast('同じボタンが重なっているのだ'), false), 'main']]); on = false; if (ok === true) { S.pad = { ...(S.pad || {}), [n]: L }; save(); toast('ボタンを変えたのだ'); }
}
