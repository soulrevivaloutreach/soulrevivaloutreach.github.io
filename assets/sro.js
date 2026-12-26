// Sign in and saving, shared by the members page and the admin page.
// Who may read or change what is decided by the Firestore rules, never by this file.
export const LIVE = location.hostname.endsWith('github.io');
const PROJECT = 'soul-revival-outreach';
const DOCS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
let user = null, auth, fb;

const call = async (url, method = 'GET', body) => {
  const headers = { 'Content-Type': 'application/json' };
  if (user) headers.Authorization = 'Bearer ' + await user.getIdToken();
  const q = await fetch(url, { method, headers, body: body && JSON.stringify(body) });
  if (!q.ok) throw Object.assign(new Error('Firestore ' + q.status), { code: q.status });
  return q.json();
};
const wrap = v => typeof v == 'boolean' ? { booleanValue: v } : v instanceof Date ? { timestampValue: v.toISOString() } : { stringValue: String(v) };
const pack = o => ({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, wrap(v)])) });
const open = d => ({ ...Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, v.booleanValue ?? v.stringValue ?? (v.integerValue && +v.integerValue) ?? v.timestampValue ?? ''])), id: d.name.split('/').pop(), at: new Date(d.createTime) });

const at = (coll, id) => `${DOCS}/${coll}/${encodeURIComponent(id)}`;

const live = {
  async list(coll) {
    const all = []; let next = '';
    do {
      const j = await call(`${DOCS}/${coll}?pageSize=300${next && '&pageToken=' + encodeURIComponent(next)}`);
      all.push(...(j.documents || []).map(open)); next = j.nextPageToken || '';
    } while (next);
    return all;
  },
  async mine(coll) {
    const j = await call(`${DOCS}:runQuery`, 'POST', { structuredQuery: { from: [{ collectionId: coll }], where: { fieldFilter: { field: { fieldPath: 'uid' }, op: 'EQUAL', value: { stringValue: user.uid } } } } });
    return j.filter(x => x.document).map(x => open(x.document));
  },
  get: (coll, id) => call(at(coll, id)).then(open, e => { if (e.code == 404) return null; throw e; }),
  put: (coll, id, o) => call(at(coll, id), 'PATCH', pack(o)).then(open),
  edit: (coll, id, o) => call(`${at(coll, id)}?${Object.keys(o).map(k => 'updateMask.fieldPaths=' + k).join('&')}`, 'PATCH', pack(o)).then(open),
  add: (coll, o) => call(`${DOCS}/${coll}`, 'POST', pack(o)).then(open),
  drop: (coll, id) => call(at(coll, id), 'DELETE'),
  // Adds to the numbers kept for one day. Only admins may add more than one at a time.
  tally: (day, o) => call(`${DOCS}:commit`, 'POST', { writes: [{ transform: { document: `projects/${PROJECT}/databases/(default)/documents/counts/${day}`, fieldTransforms: Object.entries(o).map(([k, n]) => ({ fieldPath: k, increment: { integerValue: String(n) } })) } }] }),
  // Several at once by their ids. The ones that do not exist are left out.
  some: async (coll, ids) => (await call(`${DOCS}:batchGet`, 'POST', { documents: ids.map(i => `projects/${PROJECT}/databases/(default)/documents/${coll}/${i}`) })).filter(x => x.found).map(x => open(x.found))
};
export const db = LIVE ? live : (await import('./demo.js')).db;

// What this person may do: 'main', 'admin', 'writer' or nothing. The Firestore rules enforce it.
export const access = async email => {
  if (await db.get('owners', 'check').then(() => true, () => false)) return 'main';
  const a = await db.get('admins', email.toLowerCase()).catch(() => null);
  return a ? a.role || 'admin' : '';
};

// Calls back with the signed in person, or null, each time that changes
export const start = async change => {
  if (!LIVE) { change({ uid: 'me', email: 'you@example.com', displayName: 'Ada Obi' }); return; }
  await import('./key.js');
  const V = 'https://www.gstatic.com/firebasejs/11.10.0/';
  const [app, a] = await Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-auth.js')]);
  fb = a;
  auth = fb.getAuth(app.initializeApp({ apiKey: window.SRO_KEY, authDomain: PROJECT + '.firebaseapp.com', projectId: PROJECT }));
  fb.onAuthStateChanged(auth, u => { user = u; change(u); });
};
const google = () => { const g = new fb.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' }); return g; };
// Returns nothing when it worked or the person closed the window, or words to show them
export const signIn = async () => {
  try { await fb.signInWithPopup(auth, google()); } catch (e) {
    if (/closed-by-user|cancelled/.test(e.code)) return '';
    if (e.code == 'auth/popup-blocked') return 'Your browser blocked the sign in window. Allow pop ups and try again.';
    return 'Sign in did not work. If you opened this page inside WhatsApp or Facebook, open it in Chrome or Safari and try again.';
  }
};
export const signOut = () => LIVE ? fb.signOut(auth) : location.reload();
export const removeUser = async () => {
  if (!LIVE) return;
  try { await fb.deleteUser(user); } catch (e) {
    if (e.code != 'auth/requires-recent-login') throw e;
    await fb.reauthenticateWithPopup(user, google()); await fb.deleteUser(user);
  }
};

export const $ = i => document.getElementById(i);
export const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
export const button = (cls, text, run) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = run; return b; };
export const day = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export const kinds = { prayer: 'Prayer request', august: 'August Camp', december: 'December Camp' };
export const talents = ['Media team', 'Teaching and evangelism team', 'Music and singing team'];
export const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// A yes or no box. Resolves to true only when the person presses the yes button.
export const sure = (title, words, yes) => new Promise(done => {
  const d = el('dialog'), row = el('div'); let ok = false;
  const no = button('pale', 'Cancel', () => d.close());
  row.append(button('red', yes, () => { ok = true; d.close(); }), no);
  d.append(el('h2', '', title), el('p', '', words), row);
  d.onclose = () => { d.remove(); done(ok); };
  document.body.append(d); d.showModal(); no.focus();
});
