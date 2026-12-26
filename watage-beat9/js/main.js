import { reg, go, initBack } from './app.js';
import { title } from './title.js';
import { select } from './select.js';
import { result } from './result.js';
import { opts } from './opts.js';
import { credit } from './help.js';
import { room } from './room.js';
import * as A from './audio.js';
reg({ title, select, result, opts, credit, room }); initBack(); A.bgmLen(38.4);
for (const e of ['pointerup', 'keydown', 'touchend']) addEventListener(e, () => { if (!A.ready()) A.unlock(); }, { passive: true });
// 画面を隠している間は音を止める（対戦中は止めない）
document.addEventListener('visibilitychange', () => { if (!A.ctx) return; if (document.hidden) { if (!A.watch.keep) A.ctx.suspend().catch(() => {}); } else if (A.ctx.state !== 'running') A.ctx.resume().catch(() => {}); });
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
const f = document.fonts; Promise.race([Promise.all([f.load('20px mochiy', 'わたげ'), f.load('700 20px zenmaru', 'わたげ')]), new Promise(r => setTimeout(r, 1800))]).finally(() => { const m = /^#r=([0-9A-Za-z]{4})$/.exec(location.hash); go(m ? 'room' : 'title', m ? { code: m[1].toUpperCase() } : undefined); document.documentElement.classList.add('ok'); });
