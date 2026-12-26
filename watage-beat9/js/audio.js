// 音: 曲の再生と「いま耳に聞こえている位置」の計算、効果音
import { S } from './store.js';
import { clamp, sleep } from './util.js';
export let ctx = null; let g = {}, unlocked = false, bad = false; export const watch = { broken: null, keep: false };
export function init() {
  if (ctx && (bad || ctx.state === 'closed')) { try { if (ctx.state !== 'closed') ctx.close(); } catch { /* もう閉じている */ } ctx = null; unlocked = false; bad = false; dd = null; n = 0; pv = null; } // 音の機械がこわれたら作り直す
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext; ctx = new AC({ latencyHint: 'interactive' }); const me = ctx; me.addEventListener('error', () => { if (me === ctx) { bad = true; watch.broken?.(); } });
  const m = ctx.createGain(); m.connect(ctx.destination); g = { m };
  for (const k of ['song', 'tap', 'ui', 'bgm']) { g[k] = ctx.createGain(); g[k].connect(m); }
  vol(); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* 対応していない端末 */ }
  return ctx;
}
export function vol() { if (!ctx) return; const v = x => (x / 100) ** 1.6; g.song.gain.value = v(S.vsong); g.tap.gain.value = v(S.vtap); g.ui.gain.value = v(S.vui); g.bgm.gain.value = v(S.vbgm); }
export async function unlock() { try { init(); } catch { return false; } if (ctx.state !== 'running') { try { await Promise.race([ctx.resume(), sleep(600)]); } catch { /* 次の操作でもう一度 */ } } if (ctx.state === 'running' && !unlocked) { unlocked = true; const b = ctx.createBufferSource(); b.buffer = ctx.createBuffer(1, 64, ctx.sampleRate); b.connect(g.m); b.start(); build(); } return ctx.state === 'running'; }
export const ready = () => unlocked && !bad && ctx.state === 'running';

// ---- 耳に聞こえる時刻（秒）。performance.now() の時刻から求める
let dd = null, n = 0, off = 0;
export function tick() {
  if (!ctx || ctx.state !== 'running') return;
  let d; const ts = ctx.getOutputTimestamp ? ctx.getOutputTimestamp() : null, p = performance.now() / 1000;
  if (ts && ts.performanceTime > 0 && ts.contextTime > 0 && Math.abs(ts.performanceTime / 1000 - p) < 1) d = ts.contextTime - ts.performanceTime / 1000;
  else d = ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0) - p;
  if (dd === null || n < 1) { dd = d; n = 1; return; }
  if (Math.abs(d - dd) > .06) { if (++off > 12) { dd = d; off = 0; n = 1; } return; }
  off = 0; n++; dd += (d - dd) * Math.max(.012, 1 / n);
}
export const heard = (perf = performance.now()) => dd === null ? (ctx ? ctx.currentTime : 0) : perf / 1000 + dd;
export const lead = () => ctx ? Math.max(0, ctx.currentTime - heard()) : 0;

// ---- 読みこみ
const cache = new Map();
export async function fetchBuf(url, on) {
  const r = await fetch(url); if (!r.ok) throw new Error(`${url} が読めない（${r.status}）`);
  let b; const len = +r.headers.get('content-length') || 0;
  if (on && len && r.body && !r.headers.get('content-encoding')) { const rd = r.body.getReader(), parts = []; let got = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; on(Math.min(1, got / len)); } const u = new Uint8Array(got); let p = 0; for (const q of parts) { u.set(q, p); p += q.length; } b = u.buffer; } else b = await r.arrayBuffer();
  init(); return new Promise((ok, ng) => { const p = ctx.decodeAudioData(b, ok, ng); if (p?.then) p.then(ok, ng); });
}
export async function load(url, on, keep = 3) { if (cache.has(url)) { const b = cache.get(url); cache.delete(url); cache.set(url, b); return b; } const b = await fetchBuf(url, on); cache.set(url, b); while (cache.size > keep) cache.delete(cache.keys().next().value); return b; }
// 曲の頭には 0.05 秒の所に目印の音がある。機械ごとのずれをこれで消して、曲の始まり（目印の 0.2 秒あと）を返す
export function zeroOf(b) {
  const x = b.getChannelData(0), sr = b.sampleRate, N = Math.min(x.length, Math.floor(sr * .2)); let m = 0; for (let i = 0; i < N; i++) m = Math.max(m, Math.abs(x[i]));
  if (m < .02) return .25; for (let i = 0; i < N; i++) if (Math.abs(x[i]) > m * .5) return i / sr + .2; return .25;
}
// ---- 音の高さを変えずに、ゆっくり（速く）する（れんしゅう用）
export async function stretch(b, rate, on) {
  const sr = b.sampleRate, W = Math.round(sr * .06) & ~1, H = W >> 1, R = Math.round(sr * .012), nO = Math.floor(b.length / rate), C = b.numberOfChannels, x = [...Array(C)].map((_, i) => b.getChannelData(i)), out = ctx.createBuffer(C, nO + W, sr), y = [...Array(C)].map((_, i) => out.getChannelData(i));
  const w = new Float32Array(W); for (let i = 0; i < W; i++) w[i] = .5 - .5 * Math.cos(2 * Math.PI * i / W);
  const L = b.length - W - R * 2, D = 6, m = new Float32Array(Math.floor(b.length / D)); for (let i = 0; i < m.length; i++) { let s = 0; for (let c = 0; c < C; c++) s += x[c][i * D]; m[i] = s; }
  let prev = 0, t0 = performance.now(), r = Math.floor(R / D), q = Math.floor(H / D);
  for (let o = 0; o < nO; o += H) {
    const p = clamp(Math.round((o + H) * rate - H), 0, L); let best = p; // 窓のまん中どうしを合わせる
    if (o) { const e = Math.floor((prev + H) / D); let bs = -1e9; const a0 = Math.max(0, Math.floor(p / D) - r), a1 = Math.floor(p / D) + r; for (let a = a0; a <= a1; a += 2) { let s = 0; for (let i = 0; i < q; i += 3) s += m[a + i] * m[e + i]; if (s > bs) { bs = s; best = a * D; } } let bb = best; bs = -1e9; for (let a = Math.max(0, bb - 2 * D); a <= bb + 2 * D; a += 2) { let s = 0; const e2 = prev + H; for (let i = 0; i < H; i += 11) s += x[0][a + i] * x[0][e2 + i]; if (s > bs) { bs = s; best = a; } } }
    if (best + W >= b.length) break;
    for (let c = 0; c < C; c++) { const X = x[c], Y = y[c]; for (let i = 0; i < W; i++) Y[o + i] += X[best + i] * w[i]; }
    prev = best; if (performance.now() - t0 > 24) { on?.(o / nO); await sleep(0); t0 = performance.now(); }
  }
  return out;
}

// ---- 曲を鳴らす
export class Track {
  constructor(buf, zero, rate = 1) { this.b = buf; this.zero = zero; this.rate = rate; this.src = null; this.at = 0; this.from = 0; }
  // from: 曲の位置（秒）。delay: 鳴りはじめるまでの秒
  start(from, delay) {
    this.stop(0); const s = ctx.createBufferSource(); s.buffer = this.b; this.gain = ctx.createGain(); s.connect(this.gain).connect(g.song); this.src = s;
    // zero は元の速さでの頭。ひきのばした音では rate で割った場所になる
    const pos = this.zero / this.rate + from / this.rate, skip = Math.max(.12 / this.rate, pos); this.at = ctx.currentTime + delay; this.from = from;
    const t = this.at + (skip - pos); this.gain.gain.setValueAtTime(0, Math.max(0, t - .001)); this.gain.gain.linearRampToValueAtTime(1, t + (from > .1 ? .35 : .012)); s.start(Math.max(ctx.currentTime, t), skip);
  }
  // いま聞こえている曲の位置（ミリ秒）
  pos(perf) { return ((heard(perf) - this.at) * this.rate + this.from) * 1000; }
  stop(fade = .08) { if (!this.src) return; try { const t = ctx.currentTime; this.gain.gain.cancelScheduledValues(t); this.gain.gain.setValueAtTime(this.gain.gain.value, t); this.gain.gain.linearRampToValueAtTime(0, t + fade); this.src.stop(t + fade + .01); } catch { /* もう止まっている */ } this.src = null; }
}
// ---- 試し聞き・メニューの曲（くり返し）
let pv = null, want = 0;
export async function preview(url, kind = 'song') {
  const my = ++want; for (let i = 0; i < 25 && !ready(); i++) { await sleep(60); if (my !== want) return; } if (!ready()) return; if (pv && pv.url === url) return; fadeOut(); if (!url) return;
  try { await sleep(kind === 'song' ? 180 : 0); if (my !== want) return; const b = await load(url, null, 8); if (my !== want || !ready()) return; const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = b; s.loop = true; if (kind === 'bgm') { const z = zeroOf(b); s.loopStart = z; s.loopEnd = BGM_END ? z + BGM_END : b.duration; } s.connect(a).connect(g[kind === 'bgm' ? 'bgm' : 'song']); a.gain.setValueAtTime(0, ctx.currentTime); a.gain.linearRampToValueAtTime(.85, ctx.currentTime + .5); s.start(0, kind === 'bgm' ? s.loopStart : 0); pv = { s, a, url }; } catch { /* 試し聞きが読めなくても、遊べる */ }
}
let BGM_END = 0; export const bgmLen = s => { BGM_END = s; };
export function fadeOut(t = .35) { if (!pv) return; const { s, a } = pv; pv = null; const c = ctx.currentTime; a.gain.cancelScheduledValues(c); a.gain.setValueAtTime(a.gain.value, c); a.gain.linearRampToValueAtTime(0, c + t); s.stop(c + t + .02); }
export const quiet = () => { want++; fadeOut(); };

// ---- 効果音（その場で波形を計算して作る）
const FX = {};
function mkb(sec, fn, ch = 1) { const sr = ctx.sampleRate, N = Math.floor(sr * sec), b = ctx.createBuffer(ch, N, sr); for (let c = 0; c < ch; c++) { const x = b.getChannelData(c); fn(x, sr, c); let m = 0; for (let i = 0; i < N; i++) m = Math.max(m, Math.abs(x[i])); if (m > 0) for (let i = 0; i < N; i++) x[i] *= .8 / m; for (let i = 0, F = Math.min(N, 200); i < F; i++) x[N - 1 - i] *= i / F; } return b; }
const nz = () => Math.random() * 2 - 1, T = 2 * Math.PI;
function build() {
  let lp = 0;
  FX.pofu = mkb(.16, (x, sr) => { lp = 0; for (let i = 0; i < x.length; i++) { const t = i / sr; lp += (nz() - lp) * (.34 * Math.exp(-t * 26) + .03); x[i] = lp * Math.exp(-t * 34) * 1.5 + Math.sin(T * (210 * t + 26 * (1 - Math.exp(-t * 40)))) * Math.exp(-t * 38) * .8; } });
  FX.clap = mkb(.2, (x, sr) => { let a = 0, b = 0; for (let i = 0; i < x.length; i++) { const t = i / sr, e = (t < .009 ? Math.exp(-t * 300) : 0) + (t > .010 ? Math.exp(-(t - .010) * 34) : 0); const w = nz(); a += (w - a) * .5; b += (a - b) * .09; x[i] = (a - b) * e; } });
  FX.wood = mkb(.13, (x, sr) => { for (let i = 0; i < x.length; i++) { const t = i / sr; x[i] = (Math.sin(T * 820 * t) + .55 * Math.sin(T * 1530 * t) + .2 * nz() * Math.exp(-t * 400)) * Math.exp(-t * 52); } });
  FX.suzu = mkb(.4, (x, sr) => { for (let i = 0; i < x.length; i++) { const t = i / sr; let s = 0; [2093, 3140, 4186, 5230, 6640].forEach((f, k) => s += Math.sin(T * f * t) * Math.exp(-t * (11 + k * 5)) / (k + 1)); x[i] = s; } });
  FX.taiko = mkb(.3, (x, sr) => { let a = 0; for (let i = 0; i < x.length; i++) { const t = i / sr; a += (nz() - a) * .2; x[i] = Math.sin(T * (118 * t + 5 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 15) + a * Math.exp(-t * 90) * .9; } });
  const kal = (fs, gap, d = .9, br = 1) => mkb(gap * fs.length + d, (x, sr) => { fs.forEach((m, k) => { for (const q of [].concat(m)) { const f = 440 * 2 ** ((q - 69) / 12), s = Math.floor(k * gap * sr); for (let i = 0; i < d * sr && s + i < x.length; i++) { const t = i / sr; x[s + i] += (Math.sin(T * f * t) + .32 * br * Math.sin(T * f * 3.01 * t) * Math.exp(-t * 14) + .14 * br * Math.sin(T * f * 6.8 * t) * Math.exp(-t * 32)) * Math.exp(-t * 5.2) * Math.min(1, t * 900); } } }); });
  FX.move = kal([84], .01, .2); FX.ok = kal([79, 84, 88], .055, .5); FX.back = kal([79, 74], .06, .35); FX.open = kal([76, 83], .05, .4); FX.no = kal([64, 63], .08, .3); FX.start = kal([72, 76, 79, 84, [88, 91]], .07, .9); FX.count = kal([79], .01, .35); FX.go = kal([[84, 91]], .01, .6);
  FX.clear = kal([72, 76, 79, 84, 79, 84, [76, 84, 88], [79, 88, 91]], .11, 1.3); FX.fail = kal([72, 71, 69, [57, 64, 69]], .2, 1.2); FX.rank = kal([[84, 88, 91, 96]], .01, 1.3); FX.fc = kal([84, 88, 91, 96, 100, [91, 96, 103]], .06, 1.2); FX.stamp = kal([88, 91], .06, .4); FX.join = kal([76, 81, 88], .07, .6); FX.tick = kal([91], .01, .08, .4);
  FX.break = mkb(.35, (x, sr) => { let a = 0; for (let i = 0; i < x.length; i++) { const t = i / sr; a += (nz() - a) * .06; x[i] = Math.sin(T * (170 * t - 120 * t * t)) * Math.exp(-t * 10) * .7 + a * Math.exp(-t * 14); } });
  for (let i = 0; i < 9; i++) FX['do' + i] = kal([[72, 74, 76, 79, 81, 84, 86, 88, 91][i]], .01, .8);
  FX.roll = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96].map(m => kal([m], .01, .3));
}
export function sfx(name, v = 1, bus = 'ui', idx) { if (!ready()) return; let b = FX[name]; if (Array.isArray(b)) b = b[clamp(idx | 0, 0, b.length - 1)]; if (!b) return; try { const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = b; a.gain.value = v; s.connect(a).connect(g[bus]); s.start(); } catch { /* 音が出せなくても、画面は動くように */ } }
// 決めた時こく（音の時計の秒）に鳴らす
export function at(name, t, v = 1) { const b = FX[name]; if (!b || !ready()) return; const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = b; a.gain.value = v; s.connect(a).connect(g.ui); s.start(Math.max(ctx.currentTime, t)); }
export const tap = (v = 1) => { if (S.tap !== 'none') sfx(S.tap, v, 'tap'); };
export const rankSfx = r => sfx('rank', 1);
