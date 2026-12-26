// 対戦の通信（PeerJS）。部屋を作った人の画面に全員がつながり、そこからみんなへ配る
const PRE = 'wtb9v2-', ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', VER = 1, MAX = 8;
export const newCode = () => { const u = new Uint32Array(4); crypto.getRandomValues(u); return [...u].map(v => ABC[v % ABC.length]).join(''); };
let lib = null; const load = () => lib || (lib = new Promise((ok, ng) => { if (window.Peer) return ok(window.Peer); const s = document.createElement('script'); s.src = 'lib/peerjs.min.js'; s.onload = () => window.Peer ? ok(window.Peer) : ng(new Error('通信の部品が動かない')); s.onerror = () => { lib = null; s.remove(); ng(new Error('通信の部品が読めない')); }; document.head.append(s); }));
const OPT = { debug: 0, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }] } };
const str = (v, n) => typeof v === 'string' ? [...v.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '')].slice(0, n).join('') : '', num = (v, a, b) => Math.min(b, Math.max(a, +v || 0));
export const cleanName = v => str(v, 10).trim() || 'ななし';
// 部屋。on(種類, 中身) で知らせる: open state pick load go score fin stamp prank left err
export class Room {
  constructor(me, on) { this.me = me; this.on = on; this.host = false; this.code = ''; this.id = 0; this.off = 0; this.rtt = 0; this.cs = new Map(); this.P = []; this.st = { ph: 'lobby', song: null, prank: 1, seq: 0 }; this.dead = false; this.tm = []; }
  now() { return performance.now() + this.off; } // 部屋を作った人の時計
  toLocal(t) { return t - this.off; }
  // ---- 作る
  async create() {
    const Peer = await load(); for (let i = 0; i < 5; i++) { this.code = newCode(); try { await this.openPeer(Peer, PRE + this.code); break; } catch (e) { if (e.type !== 'unavailable-id' || i > 3) throw e; } }
    this.host = true; this.id = 1; this.P = [{ id: 1, ...this.pub(this.me), host: 1, on: 1, win: 0 }]; this.next = 2; this.peer.on('connection', c => this.accept(c)); this.peer.on('disconnected', () => { if (!this.dead) setTimeout(() => { try { this.peer.reconnect(); } catch { /* 新しく入れないだけで、いまの人とは続けられる */ } }, 1500); }); this.tm.push(setInterval(() => this.sweep(), 2500)); this.push(); this.on('open');
  }
  openPeer(Peer, id) { return new Promise((ok, ng) => { const p = id ? new Peer(id, OPT) : new Peer(OPT); let done = false; const t = setTimeout(() => { if (!done) { done = true; p.destroy(); ng(Object.assign(new Error('サーバーにつながらない'), { type: 'timeout' })); } }, 15000); p.on('open', () => { if (done) return; done = true; clearTimeout(t); this.peer = p; ok(p); }); p.on('error', e => { if (!done) { done = true; clearTimeout(t); p.destroy(); ng(e); } else if (e.type === 'peer-unavailable') this.fail?.(e); }); }); }
  pub(m) { return { name: cleanName(m.name), col: num(m.col, 0, 8) | 0, diff: ['easy', 'normal', 'hard', 'oni'].includes(m.diff) ? m.diff : 'easy', rdy: m.rdy ? 1 : 0 }; }
  accept(c) {
    let p = null; const bye = why => { try { c.send({ k: 'no', why }); setTimeout(() => c.close(), 400); } catch { /* もう切れている */ } }, t = setTimeout(() => { if (!p) c.close(); }, 9000);
    c.on('data', d => { if (!d || typeof d !== 'object') return; if (!p) { if (d.k !== 'hi') return; clearTimeout(t); if (d.v !== VER) return bye('ver'); if (this.P.filter(q => q.on).length >= MAX) return bye('full'); p = { id: this.next++, ...this.pub(d.me || {}), rdy: 0, host: 0, on: 1, win: 0 }; let n = p.name, i = 2; while (this.P.some(q => q.on && q.name === p.name)) p.name = [...n].slice(0, 9).join('') + i++; this.P.push(p); this.cs.set(p.id, c); p.seen = performance.now(); c.send({ k: 'you', id: p.id, name: p.name }); this.push(); this.on('join', p); return; } p.seen = performance.now(); this.fromGuest(p, d, c); });
    c.on('close', () => { if (p) this.drop(p); }); c.on('error', () => { if (p) this.drop(p); });
  }
  drop(p) { if (!p.on) return; p.on = 0; this.cs.get(p.id)?.close?.(); this.cs.delete(p.id); this.P = this.st.ph === 'play' ? this.P : this.P.filter(q => q.on); this.push(); this.on('left', p); this.check(); }
  sweep() { const n = performance.now(); for (const p of this.P) if (!p.host && p.on && n - p.seen > 14000) this.drop(p); }
  fromGuest(p, d, c) {
    if (d.k === 'pi') return c.send({ k: 'po', t: d.t, h: performance.now() });
    if (d.k === 'me') { const q = this.pub({ ...p, ...(d.me && typeof d.me === 'object' ? d.me : {}) }); p.diff = q.diff; p.col = q.col; p.rdy = q.rdy; this.push(); } else if (d.k === 'stamp') this.stampOut(p.id, num(d.s, 0, 11) | 0); else if (d.k === 'ld' && d.seq === this.st.seq) { p.ld = 1; this.check(); }
    else if (d.k === 'sc') this.scoreIn(p, d); else if (d.k === 'fin' && d.seq === this.st.seq) this.finIn(p, d); else if (d.k === 'prank') this.prankOut(p.id); else if (d.k === 'bye') this.drop(p);
  }
  all(m) { for (const c of this.cs.values()) try { c.send(m); } catch { /* 切れた人は sweep で外す */ } }
  view() { return { ...this.st, P: this.P.map(({ id, name, col, diff, rdy, host, on, win, s, c, f }) => ({ id, name, col, diff, rdy, host, on, win, s: s || 0, c: c || 0, f: f || 0 })) }; }
  push() { if (!this.host) return; const v = this.view(); this.all({ k: 'st', v }); this.on('state', v); }
  // ---- 入る
  async join(code) {
    const Peer = await load(); this.code = code; await this.openPeer(Peer); const c = this.c = this.peer.connect(PRE + code, { reliable: true, serialization: 'json' });
    await new Promise((ok, ng) => { let done = false; const no = (type, m) => { if (!done) { done = true; clearTimeout(t); ng(Object.assign(new Error(m || type), { type })); } }, t = setTimeout(() => no('timeout'), 20000); this.fail = () => no('none'); c.on('open', () => c.send({ k: 'hi', v: VER, me: this.pub(this.me) })); c.on('error', () => no('conn')); c.on('close', () => { no('conn'); if (!this.dead && this.id) { this.dead = true; this.on('left', { host: 1 }); } });
      c.on('data', d => { if (!d || typeof d !== 'object') return; if (d.k === 'no') return no(d.why === 'full' ? 'full' : 'ver'); if (d.k === 'you') { this.id = d.id; this.me.name = cleanName(d.name); done = true; clearTimeout(t); ok(); this.sync(); return; } this.fromHost(d); }); });
    this.lastIn = performance.now(); this.tm.push(setInterval(() => { if (performance.now() - this.lastIn > 16000 && !this.dead) { this.dead = true; this.on('left', { host: 1 }); } }, 3000)); this.on('open');
  }
  sync() { let n = 0; const L = []; this.pings = L; const f = () => { if (this.dead) return; try { this.c.send({ k: 'pi', t: performance.now() }); } catch { /* close で気づく */ } setTimeout(f, ++n < 9 ? 160 : 3500); }; f(); }
  fromHost(d) {
    this.lastIn = performance.now(); if (d.k === 'po') { const n = performance.now(), r = n - d.t; const L = this.pings; L.push([r, d.h + r / 2 - n]); if (L.length > 24) L.shift(); const b = [...L].sort((a, z) => a[0] - z[0])[0]; this.rtt = b[0]; this.off = b[1]; return; }
    if (d.k === 'st') { const v = d.v; if (!v || !Array.isArray(v.P)) return; this.st = { ph: str(v.ph, 8), song: str(v.song, 16) || null, prank: v.prank ? 1 : 0, seq: +v.seq || 0 }; this.P = v.P.slice(0, 16).map(p => ({ ...this.pub(p), id: +p.id, host: p.host ? 1 : 0, on: p.on ? 1 : 0, win: num(p.win, 0, 999) | 0, s: num(p.s, 0, 9e6), c: num(p.c, 0, 9999), f: p.f ? 1 : 0 })); this.on('state', this.view()); }
    else if (d.k === 'load') { this.st.seq = +d.seq || 0; this.on('load', { song: str(d.song, 16) }); } else if (d.k === 'go') this.goAt(this.toLocal(+d.at)); else if (d.k === 'cancel') this.on('cancel');
    else if (d.k === 'sc') this.on('score', (Array.isArray(d.L) ? d.L : []).slice(0, 16).map(q => ({ id: +q[0], s: num(q[1], 0, 9e6), c: num(q[2], 0, 9999), f: q[3] ? 1 : 0 }))); else if (d.k === 'end') this.on('end', (Array.isArray(d.L) ? d.L : []).slice(0, 16).map(q => this.cleanFin(q))); else if (d.k === 'stamp') this.on('stamp', { id: +d.id, s: num(d.s, 0, 11) | 0 }); else if (d.k === 'prank') this.on('prank', { id: +d.id });
  }
  cleanFin(q) { return { id: +q.id, name: cleanName(q.name), col: num(q.col, 0, 8) | 0, diff: this.pub(q).diff, s: num(q.s, 0, 9e6), r: str(q.r, 2), m: num(q.m, 0, 9999) | 0, cl: q.cl ? 1 : 0, fc: q.fc ? 1 : 0, out: q.out ? 1 : 0 }; }
  // ---- ロビーの操作
  setMe(o) { Object.assign(this.me, o); if (this.host) { const p = this.P[0]; Object.assign(p, this.pub({ ...p, ...o })); this.push(); } else this.c?.send({ k: 'me', me: this.pub(this.me) }); }
  pick(song) { this.st.song = song; for (const p of this.P) p.rdy = 0; this.me.rdy = 0; this.push(); } setPrank(v) { this.st.prank = v; this.push(); }
  stamp(s) { if (this.host) this.stampOut(this.id, s); else this.c?.send({ k: 'stamp', s }); } stampOut(id, s) { const p = this.P.find(q => q.id === id), n = performance.now(); if (!p || n - (p.ts || 0) < 350) return; p.ts = n; this.all({ k: 'stamp', id, s }); this.on('stamp', { id, s }); }
  prank() { if (this.host) this.prankOut(this.id); else this.c?.send({ k: 'prank' }); } prankOut(id) { const p = this.P.find(q => q.id === id), n = performance.now(); if (!p || !this.st.prank || this.st.ph !== 'play' || n - (p.tp || -1e9) < 5000) return; p.tp = n; this.all({ k: 'prank', id }); this.on('prank', { id }); }
  // ---- 演奏
  start() { const s = this.st; s.seq++; s.ph = 'load'; this.P = this.P.filter(p => p.on); for (const p of this.P) { p.ld = 0; p.s = p.c = p.f = 0; p.fin = null; } this.push(); this.all({ k: 'load', song: s.song, seq: s.seq }); this.on('load', { song: s.song }); const q = s.seq; this.tm.push(setTimeout(() => { if (this.st.seq === q && this.st.ph === 'load') this.launch(); }, 40000)); }
  loaded() { if (this.host) { this.P[0].ld = 1; this.check(); } else this.c?.send({ k: 'ld', seq: this.st.seq }); return new Promise(r => { this.go = r; if (this.at) { r(this.at); this.at = 0; } }); }
  check() { if (!this.host) return; const L = this.P.filter(p => p.on); if (this.st.ph === 'load' && L.every(p => p.ld)) this.launch(); if (this.st.ph === 'play' && L.every(p => p.fin)) this.finish(); }
  launch() { this.st.ph = 'play'; for (const p of this.P) if (!p.ld && p.on) p.fin = { s: 0, out: 1 }; const at = performance.now() + 2600; this.all({ k: 'go', at }); this.push(); this.goAt(at); this.sc = setInterval(() => { const L = this.P.map(p => [p.id, p.s || 0, p.c || 0, p.f || 0]); this.all({ k: 'sc', L }); this.on('score', L.map(q => ({ id: q[0], s: q[1], c: q[2], f: q[3] }))); }, 260); }
  goAt(t) { if (this.go) { const g = this.go; this.go = null; g(t); } else this.at = t; }
  score(s, c) { if (this.host) this.scoreIn(this.P[0], { s, c }); else this.c?.send({ k: 'sc', s, c }); } scoreIn(p, d) { p.s = num(d.s, 0, 9e6); p.c = num(d.c, 0, 9999); }
  fin(r) { if (this.host) this.finIn(this.P[0], r); else this.c?.send({ k: 'fin', seq: this.st.seq, ...r }); } finIn(p, d) { p.fin = { s: num(d.s, 0, 9e6), r: str(d.r, 2), m: num(d.m, 0, 9999) | 0, cl: d.cl ? 1 : 0, fc: d.fc ? 1 : 0, out: d.out ? 1 : 0 }; p.s = p.fin.s; p.f = 1; this.check(); if (this.host && this.st.ph === 'play' && !this.ft) { this.ft = setTimeout(() => { this.ft = 0; if (this.st.ph === 'play') this.finish(); }, 25000); } }
  finish() { clearInterval(this.sc); clearTimeout(this.ft); this.ft = 0; const L = this.P.filter(p => p.fin || p.s).map(p => ({ id: p.id, name: p.name, col: p.col, diff: p.diff, ...(p.fin || { s: p.s, out: 1 }) })).sort((a, b) => (a.out || 0) - (b.out || 0) || b.s - a.s); if (L.length > 1 && !L[0].out) for (const q of L) if (q.s === L[0].s && !q.out) { const p = this.P.find(z => z.id === q.id); if (p) p.win++; } this.st.ph = 'lobby'; this.P = this.P.filter(p => p.on); for (const p of this.P) { p.rdy = 0; p.fin = null; } this.me.rdy = 0; this.all({ k: 'end', L }); this.on('end', L.map(q => this.cleanFin(q))); this.push(); }
  close() { if (this.dead === 2) return; this.dead = 2; try { this.c?.send({ k: 'bye' }); } catch { /* 切れている */ } clearInterval(this.sc); clearTimeout(this.ft); for (const t of this.tm) { clearInterval(t); clearTimeout(t); } this.go?.(null); setTimeout(() => { try { this.peer?.destroy(); } catch { /* 終わっている */ } }, 250); }
}
