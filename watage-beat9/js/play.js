// 1 曲ぶんの進行（読みこみ → 演奏 → 結果）
import * as A from './audio.js';
import { Stage, PICK } from './stage.js';
import { Judge, rankOf } from './judge.js';
import { Input, keyName } from './input.js';
import { S, keysOf, save } from './store.js';
import { h, $, clear, fmt, NL, DN, DC, sleep, clamp, coarse, mk } from './util.js';
import { back } from './back.js';
import { hooks } from './app.js';
import { toast, slider } from './ui.js';

const cache = new Map();
export async function data(id) { if (!cache.has(id)) { const r = await fetch(`song/${id}.json`); if (!r.ok) throw new Error('譜面が読めない'); cache.set(id, await r.json()); if (cache.size > 6) cache.delete(cache.keys().next().value); } return cache.get(id); }
const img = u => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(); i.src = u; });
const TIPS = ['白い線でつながった玉は、いっしょに押すのだ', '茎がのびた玉は、終わりまで押しつづけるのだ', '「わたげ連打」では、どのボタンを連打してもよいのだ。はずしても減点なしなのだ', 'ずれて感じるときは、設定の「ずれ調整」でぴったりにできるのだ', '玉が速すぎる・遅すぎるときは、選曲画面で「玉の速さ」を変えられるのだ', 'れんしゅうでは、好きな所から、ゆっくりにして遊べるのだ', 'わたげが 70% まで育ったらクリアなのだ', 'むずかしいときは、まん中のボタンだけ押さえる所から始めるのだ', 'クリアした譜面の数だけ、タイトルの野原に花が咲くのだ'];
const el = () => $('#play');
let run = null; export const playing = () => !!run;

// o: {song, diff, auto, rate, from, to, vs}  →  結果（やめたときは null、もう一度は 'retry'）
let heavy = 0, cap30 = false; // 前の曲で重かったら、次の曲は最初から軽くする。cap30 は、画面のほうが毎秒 30 枚に制限されているとき
export async function play(o) {
  const { song, diff } = o, n = NL[diff], rate = o.rate || 1, vs = o.vs; A.quiet(); const root = el(); root.hidden = false; document.body.classList.add('playing');
  const bar = h('i'), note = h('p.tip', null, TIPS[Math.floor(Math.random() * TIPS.length)]), ld = h('div.load', { style: { '--ac': song.ac } }, h('img', { src: `img/jk/${song.id}.webp`, alt: '' }), h('div', null, h('b', null, song.t), h('span', null, song.s.join('・')), h('em', { style: { background: DC[diff] } }, `${DN[diff]}　レベル ${song.lv[['easy', 'normal', 'hard', 'oni'].indexOf(diff)]}`), h('div.bar', null, bar), note));
  clear($('#over'), ld); clear($('#hud')); const setp = p => { bar.style.width = Math.round(p * 100) + '%'; }; back(song, 'play');
  const quit = {}; let D, buf, zero;
  try {
    await A.unlock(); const t0 = performance.now(); let parts = [0, 0]; const up = () => setp(.1 + .8 * parts[0] + .1 * parts[1]);
    [D, buf] = await Promise.all([data(song.id), A.load(`song/${song.id}.mp3`, p => { parts[0] = p; up(); }, 2), img(`img/bg/${song.id}_a.webp`), img(`img/bg/${song.id}_b.webp`), document.fonts.load('20px mochiy', '0123PERFECTコンボ'), document.fonts.load('900 20px zenmaru', 'あ')]).then(r => (parts = [1, 1], up(), r));
    zero = A.zeroOf(buf); if (rate !== 1) { note.textContent = '速さを変えているのだ…'; const st = await A.stretch(buf, rate, p => { bar.style.width = Math.round(p * 100) + '%'; }); buf = st; }
    if (!vs) await sleep(Math.max(0, 900 - (performance.now() - t0)));
  } catch (e) { root.hidden = true; document.body.classList.remove('playing'); throw e; }
  const mirror = S.mirror && !o.auto ? [...Array(n)].map((_, i) => n - 1 - i) : null, from = o.from || 0, tr = new A.Track(buf, zero, rate);
  const st = new Stage($('#st')); st.low = S.fx === 2 ? 0 : heavy; const touch = coarse(); let ended = false, paused = false, done, at = 0, fin = new Promise(r => { done = r; }), lastT = performance.now(), shown = 0, slowN = 0, ad = .016, ad0 = 0, chk = 0, pausedPos = 0, vt = 0, sent = 0;
  const J = new Judge(D.ch[diff], n, diff, (k, e) => {
    if (k === 'judge') { st.hit(e); if (e.j < 3 && e.kind !== 'tail') A.tap(o.auto ? .6 : 1); hud.j(e); } else if (k === 'roll') { st.rollFx = 1; st.press(e.l); A.sfx('roll', .5, 'tap', Math.min(10, Math.floor(e.r.c / 3))); } else if (k === 'break') { A.sfx('break', .35); } else if (k === 'empty') { if (!o.auto) A.tap(.4); } else if (k === 'autodown') { st.press(e.l); held[e.l] = 1; } else if (k === 'autoup') held[e.l] = 0;
    vs?.ev?.(k, e, J);
  }, { auto: o.auto, from: o.from ? from - 1 : -1e9, to: o.to || 1e9, map: mirror });
  const held = Array(n).fill(0), jt = p => tr.pos(p) - S.off;
  const inp = new Input(n, { down: (l, t) => { if (paused || ended) return; if (o.auto) return; held[l] = 1; st.press(l); J.press(l, jt(t)); }, up: (l, t) => { if (o.auto) return; held[l] = 0; if (!paused && !ended) J.release(l, jt(t)); } }, $('#st'), (x, y) => st.laneAt(x, y));
  // 点数などの表示
  const hud = (() => { const sc = h('b.sc', null, '0'), rk = h('span.rk', null, ''), gb = h('i'), gt = h('span', null, '0%'), pr = h('i'), fc = h('span.fc', null, ''), sec = h('span.sec', null, ''), rank = h('div.vsr'), cnt = [0, 1, 2, 3].map(i => h('span.c' + i, null, '0'));
    clear($('#hud'), h('div.prog', null, pr), h('div.hl', null, h('img', { src: `img/th/${song.id}.webp`, alt: '' }), h('div', null, h('b', null, song.t), h('span', null, song.s.length > 4 ? 'みんな' : song.s.join('・')), h('em', { style: { background: DC[diff] } }, DN[diff] + (rate !== 1 ? ` ×${rate}` : '') + (o.auto ? ' おてほん' : '')), sec)), h('div.hr', null, h('div.scr', null, sc, fc), h('div.gb', null, gb, h('u'), gt), h('div.cnt', null, cnt)), vs ? rank : null, h('button.pz', { type: 'button', title: 'とめる', 'aria-label': 'とめる', on: { click: () => vs ? leave() : pause() } }, vs ? '✕' : 'Ⅱ'));
    return { rank, j: e => { cnt[e.j].textContent = J.cnt[e.j]; }, tick: (t, dt) => { shown += (J.score - shown) * Math.min(1, dt * 14); if (J.score - shown < 2) shown = J.score; sc.textContent = fmt(shown); gb.style.width = J.gauge.toFixed(1) + '%'; gb.parentNode.classList.toggle('ok', J.gauge >= 70); gt.textContent = Math.floor(J.gauge) + '%'; pr.style.width = clamp(t / D.end) * 100 + '%'; fc.textContent = J.cnt[3] ? '' : J.max > 20 ? (J.cnt[1] + J.cnt[2] ? 'ミスなし' : '全部パーフェクト') : ''; }, sec: s => { sec.textContent = s >= 0 ? D.secs[s][0] : ''; } }; })();
  st.onsec = s => hud.sec(s); st.setup({ song, data: D, n, diff, set: S, judge: J, touch, keys: touch ? null : keysOf(n).map(keyName), nof: !!vs }); vs?.mount?.(hud.rank, st);
  const rs = () => { st.resize(); $('#hud').style.setProperty('--side', Math.round((st.W - st.lw * n) / 2 / st.px) + 'px'); }; rs(); addEventListener('resize', rs); const vis = () => { if (document.hidden && !vs) pause(); }; document.addEventListener('visibilitychange', vis);
  const key = e => { if (e.code === 'Escape' || (e.code === 'KeyP' && !keysOf(n).includes('KeyP'))) { e.preventDefault(); if (vs) leave(); else paused ? resume() : pause(); } }; addEventListener('keydown', key);
  function pause() { if (paused || ended) return; paused = true; pausedPos = Math.max(0, tr.pos()); tr.stop(); inp.all(); held.fill(0); A.sfx('back'); const b = (t, f, c = '') => h('button.fb' + c, { type: 'button', on: { click: () => { A.sfx('ok'); f(); } } }, t); clear($('#over'), h('div.pause', null, h('h2', null, 'ひとやすみ'), h('p', null, song.t), h('div.spd', null, h('span', null, '玉の速さ'), slider({ min: 1, max: 12, step: .5, val: S.speed[diff], fmt: v => v.toFixed(1), label: '玉の速さ', on: v => { S.speed[diff] = v; save(); st.resize(); } })), b('つづける', resume, '.main'), b('はじめから', () => end('retry')), b('曲をえらぶ', () => end(null), '.sub'))); $('#over .main').focus(); }
  async function resume() { if (!paused || paused === 2) return; paused = 2; clear($('#over'), h('div.cd', null, '3')); await A.unlock(); const p = Math.max(from - 200, pausedPos - 1600); for (const k of ['3', '2', '1']) { if (ended) return; clear($('#over'), h('div.cd', null, k)); A.sfx('count', .6); await sleep(480); } if (ended) return; clear($('#over')); tr.start(p / 1000, .06); paused = false; lastT = performance.now(); awake(); }
  async function leave() { if ($('#over .pause')) return clear($('#over')); clear($('#over'), h('div.pause', null, h('h2', null, '対戦からぬける？'), h('button.fb.main', { type: 'button', on: { click: () => clear($('#over')) } }, 'つづける'), h('button.fb.sub', { type: 'button', on: { click: () => end(null) } }, 'ぬける'))); }
  let wl = null; const awake = () => { try { navigator.wakeLock?.request('screen').then(q => { if (ended) q.release(); else wl = q; }, () => {}); } catch { /* 対応していない端末 */ } }; awake(); // 演奏中は画面を暗くしない
  A.watch.keep = !!vs; hooks.play = () => { if (vs) leave(); else pause(); }; A.watch.broken = () => { if (!vs) { toast('音の出口が切りかわったので、ひとやすみにしたのだ', 3600); pause(); } };
  function end(r) { if (ended) return; ended = true; done(r); }
  run = { end, J, st, tr, pos: () => tr.pos() };
  // はじめる
  if (vs) { note.textContent = 'みんなを待っているのだ…'; bar.style.width = '100%'; at = await vs.ready(() => ended); if (at === null || ended) { cleanup(); return null; } }
  if (!at) at = performance.now() + (o.from ? 1300 : 1900);
  A.tick(); for (let i = 0; i < 5; i++) { await sleep(16); A.tick(); } ld.classList.add('bye'); setTimeout(() => ld.remove(), 420);
  const pre = o.from ? Math.min(from, 1200 * rate) : 0; tr.start((from - pre) / 1000, Math.max(.02, A.heard(at) - A.ctx.currentTime)); const stop = o.to ? o.to + 700 : D.end + 900; lastT = performance.now();
  const loop = now => {
    if (ended) return; requestAnimationFrame(loop); const dt = Math.min(.1, (now - lastT) / 1000); lastT = now; A.tick(); inp.poll(); if (!paused) speed(dt);
    if (paused) { st.frame(pausedPos - S.voff, 0, held); return; } const t = tr.pos(); vt = t; J.update(t - S.off); st.frame(t - S.voff, dt, held); hud.tick(t, dt); back.pulse?.(st.pulse, st.energy); if (vs && now - sent > 220) { sent = now; vs.score(J); }
    if (t > stop || (J.done && !o.to && t > Math.max(J.last + 1500, D.end - 400))) end(J.result());
  };
  // 重い機械では自動で軽くする。軽くしても毎秒 30 枚のままなら、画面の制限なので元にもどす
  function speed(dt) {
    ad += (dt - ad) * .05; if (S.fx === 2 || cap30) return; if (dt > (st.low ? .045 : .024)) { slowN += dt; if (slowN > 2.5 && st.low < 2) { slowN = 0; ad0 = ad; chk = 2; heavy = ++st.low; st.resize(); } } else if (slowN > 0) slowN -= dt * .5;
    if (chk > 0 && (chk -= dt) <= 0 && st.low === 1 && ad0 > .031 && ad0 < .036 && ad > ad0 * .92) { cap30 = true; heavy = st.low = 0; st.resize(); }
  }
  requestAnimationFrame(loop); const res = await fin; tr.stop(res && res.score !== undefined ? .5 : .15);
  if (res && res.score !== undefined && !o.auto) { const tx = res.ap ? '全部パーフェクト！' : res.fc ? 'フルコンボ！' : res.clear ? 'クリア！' : 'おしい！'; A.sfx(res.fc ? 'fc' : res.clear ? 'clear' : 'fail'); clear($('#over'), h('div.fin' + (res.fc ? '.gold' : ''), null, tx)); if (vs) vs.finish(res); await sleep(1500); }
  cleanup(); return res && res.score !== undefined ? { ...res, song, diff, auto: !!o.auto, practice: !!(o.from || o.to || rate !== 1) } : res;
  function cleanup() { ended = true; run = null; hooks.play = null; A.watch.broken = null; A.watch.keep = false; wl?.release?.().catch?.(() => {}); wl = null; inp.off(); removeEventListener('resize', rs); document.removeEventListener('visibilitychange', vis); removeEventListener('keydown', key); tr.stop(); st.on = false; clear($('#over')); clear($('#hud')); root.hidden = true; document.body.classList.remove('playing'); back.pulse?.(0, 0); }
}
export const debug = () => run;
