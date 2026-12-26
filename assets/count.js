// Counts what happens on the website, one more each time. Only numbers are kept: no names, no messages, nothing about the person or the phone.
const DOC = 'projects/soul-revival-outreach/databases/(default)/documents/counts/', LIVE = location.hostname.endsWith('github.io');
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
export const count = (...keys) => {
  // Admins' own phones are left out, except when they send an intention
  if (!keys.length || (get('sro-staff') && !/^(prayer|august|december)$/.test(keys[0]))) return;
  if (!LIVE) { (window.sroCounted ||= []).push(...keys); return; }
  if (navigator.webdriver) return;
  fetch('https://firestore.googleapis.com/v1/projects/soul-revival-outreach/databases/(default)/documents:commit', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ writes: [{ transform: { document: DOC + today(), fieldTransforms: keys.map(k => ({ fieldPath: k, increment: { integerValue: '1' } })) } }] }) }).catch(() => {});
};
// A visit is one phone or computer on one day, however many pages it opens
export const view = () => {
  const p = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).pop() || 'home', page = p == 'intentions' ? 'pray' : p;
  if (!['home', 'devotional', 'pray', 'share', 'cards', 'frames', 'give', 'vision', 'members'].includes(page)) return;
  const keys = [page == 'cards' && location.hash.length > 1 ? 'opened' : page], day = today();
  if (get('sro-day') != day) { keys.push('visit'); if (!get('sro-day')) keys.push('fresh'); set('sro-day', day); }
  count(...keys);
};
