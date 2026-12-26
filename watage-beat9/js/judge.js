// 判定と点数
export const WIN = { easy: [62, 108, 155], normal: [52, 96, 142], hard: [45, 85, 126], oni: [40, 76, 112] };
export const JN = ['PERFECT', 'GREAT', 'GOOD', 'MISS'];
const PT = [1, .75, .4, 0];
export const RANKS = [[980000, 'SS', '満開'], [950000, 'S', '満開'], [900000, 'A', '八分咲き'], [800000, 'B', '五分咲き'], [700000, 'C', '三分咲き'], [0, 'D', 'つぼみ']];
export const rankOf = s => RANKS.find(r => s >= r[0]);
export class Judge {
  // chart: {notes:[[ms,ボタン,長さ?]], roll:[[ms,長さ]]} / ev: 出来事を知らせる関数 / auto: おてほん / from,to: れんしゅうの範囲（ms）
  constructor(chart, n, diff, ev, { auto = false, from = -1e9, to = 1e9, map = null } = {}) {
    this.w = WIN[diff]; this.ev = ev; this.auto = auto; this.n = n;
    this.notes = chart.notes.filter(q => q[0] >= from && q[0] < to).map(q => ({ t: q[0], l: map ? map[q[1]] : q[1], d: q[2] || 0, j: -1, h: 0, dt: 0 }));
    this.rolls = (chart.roll || []).filter(q => q[0] >= from && q[0] < to).map(q => ({ t: q[0], d: q[1], c: 0, done: false }));
    this.q = Array.from({ length: n }, () => []); this.notes.forEach(o => this.q[o.l].push(o)); this.i = Array(n).fill(0);
    this.total = this.notes.reduce((a, o) => a + (o.d ? 2 : 1), 0); this.cnt = [0, 0, 0, 0]; this.pt = 0; this.combo = 0; this.max = 0; this.gauge = 0; this.bonus = 0; this.dts = []; this.fast = 0; this.slow = 0; this.held = Array(n).fill(false); this.act = Array(n).fill(null); this.miss = 0; this.tapped = 0;
    this.gu = 100 / Math.max(1, this.total * .74); this.gm = { easy: -1, normal: -1.3, hard: -1.6, oni: -1.8 }[diff]; this.last = this.notes.length ? Math.max(...this.notes.map(o => o.t + o.d)) : 0;
  }
  get base() { return this.total ? Math.round(950000 * this.pt / this.total + 50000 * this.max / this.total) : 0; }
  get score() { return this.base + this.bonus; }
  add(j, l, dt, kind) {
    this.cnt[j]++; this.pt += PT[j]; if (j < 3) { this.combo++; if (this.combo > this.max) this.max = this.combo; } else { if (this.combo > 9) this.ev('break', { c: this.combo }); this.combo = 0; }
    this.gauge = Math.max(0, Math.min(100, this.gauge + this.gu * [1, .72, .2, this.gm][j]));
    if (kind === 'head' || kind === 'tap') { if (j < 3) { this.dts.push(dt); if (j > 0) dt < 0 ? this.fast++ : this.slow++; } }
    this.ev('judge', { j, l, dt, kind });
  }
  rollAt(t) { return this.rolls.find(r => t >= r.t - 60 && t <= r.t + r.d + 40); }
  press(l, t) {
    this.held[l] = true; const a = this.act[l];
    if (a && a.h === 2) { a.h = 1; a.off = 0; return 'hold'; } // 一瞬はなしただけなら続ける
    const q = this.q[l]; let i = this.i[l]; while (i < q.length && q[i].j >= 0) i++; this.i[l] = i; let o = q[i];
    if (o) { let dt = t - o.t; const nx = q[i + 1]; if (nx && dt > this.w[1] && Math.abs(t - nx.t) < dt && nx.t - t <= this.w[2]) { this.lose(o); o = nx; dt = t - o.t; }
      if (Math.abs(dt) <= this.w[2]) { const ad = Math.abs(dt), j = ad <= this.w[0] ? 0 : ad <= this.w[1] ? 1 : 2; o.j = j; o.dt = dt; if (o.d) { o.h = 1; this.act[l] = o; } this.add(j, l, dt, o.d ? 'head' : 'tap'); return j; } }
    const r = this.rollAt(t); if (r) { r.c++; this.tapped++; this.bonus += 100; this.ev('roll', { r, l }); return 'roll'; }
    this.ev('empty', { l }); return null;
  }
  release(l, t) {
    this.held[l] = false; const a = this.act[l]; if (!a || a.h !== 1) return; const left = a.t + a.d - t;
    if (left <= 90) this.tail(a, 0); else if (left <= 220) this.tail(a, 1); else { a.h = 2; a.off = t; }
  }
  tail(o, j) { o.h = j < 3 ? 3 : 4; o.end = true; this.act[o.l] = null; this.add(j, o.l, 0, 'tail'); }
  lose(o) { o.j = 3; this.miss++; this.add(3, o.l, 0, 'miss'); if (o.d) { o.h = 4; this.add(3, o.l, 0, 'tail'); } }
  // t: いまの曲の位置（ms、判定用）
  update(t) {
    if (this.auto) for (let l = 0; l < this.n; l++) { const a = this.act[l]; if (a && a.h === 1 && t >= a.t + a.d) { this.release(l, a.t + a.d); this.ev('autoup', { l }); } const q = this.q[l]; let i = this.i[l]; while (i < q.length && q[i].j >= 0) i++; this.i[l] = i; const o = q[i]; if (o && t >= o.t) { this.ev('autodown', { l }); this.press(l, o.t); if (!o.d) { this.held[l] = false; this.ev('autoup', { l }); } } }
    if (this.auto) for (const r of this.rolls) if (t >= r.t && t < r.t + r.d) { const k = Math.floor((t - r.t) / 78); if (k >= r.c) { const l = [0, 2, 4, 3, 1][r.c % 5] % this.n; r.c++; this.bonus += 100; this.tapped++; this.ev('autodown', { l }); this.ev('roll', { r, l }); this.ev('autoup', { l }); } }
    for (let l = 0; l < this.n; l++) {
      const q = this.q[l]; let i = this.i[l]; while (i < q.length) { const o = q[i]; if (o.j >= 0) { i++; continue; } if (t - o.t > this.w[2]) { this.lose(o); i++; } else break; } this.i[l] = i;
      const a = this.act[l]; if (a) { if (a.h === 1 && t >= a.t + a.d) this.tail(a, 0); else if (a.h === 2 && t - a.off > 140) this.tail(a, 3); }
    }
    for (const r of this.rolls) if (!r.done && t > r.t + r.d + 60) { r.done = true; this.ev('rollend', { r }); }
  }
  get done() { return this.cnt.reduce((a, b) => a + b, 0) >= this.total; }
  result() {
    const s = this.base, m = this.dts.length ? this.dts.reduce((a, b) => a + b, 0) / this.dts.length : 0, sd = this.dts.length ? Math.sqrt(this.dts.reduce((a, b) => a + (b - m) ** 2, 0) / this.dts.length) : 0, r = rankOf(s);
    return { score: this.score, base: s, bonus: this.bonus, taps: this.tapped, cnt: [...this.cnt], max: this.max, total: this.total, gauge: this.gauge, clear: this.gauge >= 70, fc: this.total > 0 && this.cnt[3] === 0, ap: this.total > 0 && this.cnt[0] === this.total, rank: r[1], bloom: r[2], avg: m, sd, fast: this.fast, slow: this.slow, dts: this.dts };
  }
}
