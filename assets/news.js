// Finds out if any of a member's intentions has been prayed for, or has a note, since they last looked.
import { start, db } from './sro.js';
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
const mark = r => r.id + ':' + (r.done ? 1 : 0) + (r.note || '').length;
const seen = () => { try { return JSON.parse(get('sro-seen')) || []; } catch { return []; } };
export const fresh = list => { const old = seen(); return list.filter(r => (r.done || r.note) && !old.includes(mark(r))); };
export const saw = list => { set('sro-seen', JSON.stringify(list.filter(r => r.done || r.note).map(mark))); set('sro-news', null); set('sro-newkey', null); };
export const forget = () => ['sro-in', 'sro-face', 'sro-pic', 'sro-news', 'sro-newkey', 'sro-told', 'sro-asked', 'sro-pages'].forEach(k => set(k, null));
export const check = () => new Promise((done, no) => start(async u => {
  if (!u) { forget(); done(); return; }
  try { const n = fresh(await db.mine('intentions')); set('sro-asked', Date.now()); set('sro-news', n.length || null); set('sro-newkey', n.length ? n.map(mark).join() : null); done(); } catch (e) { no(e); }
}).catch(no));
