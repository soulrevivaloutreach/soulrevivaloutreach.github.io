// The search box. It knows every page and tool on the site, and looks inside the devotionals.
// To make something new findable, add one line to "things".
import { db, el } from './sro.js';
import { today, shift, longDay } from './words.js';
const home = new URL('../', import.meta.url), go = u => new URL(u, home).href;
const I = {
  book: 'M12 6.500C9.500 4.800 6.500 4.500 3.500 5v13.500c3-.5 6-.2 8.500 1.500 2.500-1.700 5.500-2 8.500-1.500V5c-3-.5-6-.2-8.500 1.500ZM12 6.500V20', pray: 'M12 2.500c2.300 2.400 3.200 4 3.200 5.500a3.200 3.200 0 0 1-6.400 0c0-1.500.9-3.100 3.200-5.500ZM12 11.200v2.300M8.500 13.500h7V21h-7Z',
  mail: 'M5 5.500h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM3.500 7l8.500 6.500L20.500 7', cam: 'M4 8.500A1.500 1.500 0 0 1 5.500 7H8l1.500-2.500h5L16 7h2.500A1.500 1.500 0 0 1 20 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500ZM15.400 13a3.400 3.400 0 1 1-6.800 0 3.400 3.400 0 0 1 6.800 0Z',
  team: 'M12.200 9a3.200 3.200 0 1 1-6.400 0 3.200 3.200 0 0 1 6.400 0ZM3 19a6 6 0 0 1 12 0M15.500 6.200a3 3 0 0 1 0 5.600M17.500 14.200A6 6 0 0 1 21 19', heart: 'M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200C20 15 12 20 12 20Z', me: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4.500 20.500a7.500 7.500 0 0 1 15 0',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400', chat: 'M4.500 19.500 5.700 15.600A8 8 0 1 1 8.600 18.400Z', page: 'M6 3.500h8l4 4V20.500H6ZM9 11h6M9 14.500h6', find: 'M17.500 11a6.500 6.500 0 1 1-13 0 6.500 6.500 0 0 1 13 0ZM16 16l4.500 4.500'
};
const on = () => document.documentElement.classList.contains('member');
// title, a short line, other words people may type, address, picture, and quick buttons that open it ready to use
const things = () => [
  ['Ask for prayer', on() ? 'Opens your prayer box' : 'Send us your intention', 'pray prayer request intention intentions intercession need help sick healing exam job family burn incense', on() ? 'members/?ask' : 'intentions/', 'pray', [['Prayer request', 'prayer'], ['August Camp', 'august'], ['December Camp', 'december']].map(([t, k]) => [t, (on() ? 'members/?ask=' : 'intentions/?for=') + k])],
  ['Send a surprise card', 'They open an envelope with music', 'card cards ecard greeting greetings wish wishes message birthday christmas xmas new year thank you thanks encourage encouragement gift friend envelope music link', 'cards/', 'mail', [['Birthday', 'b'], ['Thank you', 't'], ['New Year', 'n'], ['Christmas', 'c'], ['Encourage', 'e']].map(([t, k]) => [t, 'cards/?card=' + k])],
  ['Frame your photo', 'For your profile or your status', 'photo photos picture pictures frame frames image selfie profile status dp avatar proud member soul reviver camp picnic conference download', 'frames/', 'cam', [['Proud member', 'proud'], ['August Camp', 'camp'], ['Picnic', 'picnic'], ['Conference', 'conference']].map(([t, k]) => [t, 'frames/?frame=' + k])],
  ['Today’s devotional', 'A short word for every day', 'devotional devotionals daily reading word bible verse scripture reflection morning today', 'devotional/', 'book'],
  on() ? ['My page', 'Your intentions, details and messages', 'me my account profile sign in login log in sign out logout change details phone birthday email delete account notification', 'members/', 'me', [['My intentions', 'members/#mine'], ['Change my details', 'members/?change']]] : ['Join a team', 'Become a member, free', 'join member members membership team teams volunteer serve media teaching evangelism music singing choir sing film camera sign up register my account sign in login log in sign out logout', 'members/', 'team', [['Media', 'Media team'], ['Teaching and evangelism', 'Teaching and evangelism team'], ['Music and singing', 'Music and singing team']].map(([t, k]) => [t, 'members/?team=' + encodeURIComponent(k)])],
  ['Support the work', 'Give by bank transfer or offer an item', 'give giving donate donation donations money bank account number transfer offering tithe support pay sponsor', 'give/', 'heart', 'bank'],
  ['Equipment we need', 'Cameras, lights, sound and more', 'equipment needs camera lens tripod light lighting microphone laptop phone speaker projector power', 'give/#needs', 'heart'],
  ['Who we are', 'Our vision, evangelism, outreach and love', 'about vision mission who are we aim purpose founded history ministry leaders evangelism outreach love soul revival sro', 'vision/', 'sun'],
  ['What we are working towards', 'Spiritual growth, leaders, community, intimacy with Christ', 'goals goal spiritual growth raising leaders christian community intimacy', 'vision/#goals', 'sun'],
  ['We are fishers of men', 'How we go out to people', 'fishers men evangelise evangelize souls matthew mission go out', 'vision/#fish', 'sun'],
  ['Time, treasure and talent', 'Everyone has something to give', 'time treasure talent gifts gift serve', 'vision/#offer', 'sun'],
  ['Meetings, all nights, camps and picnics', 'What we do together', 'meeting meetings event events all night vigil camp camps picnic recreation fellowship when gather', '#meet', 'team'],
  ['Join us on WhatsApp', 'Know when we next meet', 'whatsapp group chat contact talk phone message us', 'https://chat.whatsapp.com/CqRxQoHBaj9FOpSdefeyh7', 'chat'],
  ['Write to us', 'soulrevivalsministry@gmail.com', 'contact email mail write reach question help complaint support', 'mailto:soulrevivalsministry@gmail.com', 'mail'],
  ['Facebook, YouTube and Telegram', 'Find us online', 'facebook youtube telegram twitter x social media video videos watch follow page channel', 'https://www.facebook.com/soulrevivaloutreach', 'chat', [['Facebook', 'https://www.facebook.com/soulrevivaloutreach'], ['YouTube', 'https://www.youtube.com/channel/UClNKVDB2SZu8RLSF257xCcw'], ['Telegram', 'https://t.me/soulrevivaloutreach'], ['X', 'https://twitter.com/SROUTREACH']]],
  ['How we look after your details', 'Privacy', 'privacy data details safe secure policy delete remove information guardian under 18', 'privacy/', 'page']
].map(([title, line, more, url, icon, chips]) => ({ title, line, more, url, icon, chips }));

/* Devotionals. Kept on the phone after the first search, so each day only asks for the newest ones. */
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const plain = h => new DOMParser().parseFromString((h || '').replace(/<\/(p|h3|li|blockquote)>/g, ' '), 'text/html').body.textContent.replace(/\s+/g, ' ').trim();
let words = null, asking = null;
const START = '2026-12-26', DAYS = 120;
const devotionals = () => asking ||= (async () => {
  const was = read('sro-words') || {}, now = today(), floor = [shift(now, -DAYS), START].sort()[1];
  const whole = !was.upto || Date.now() - (was.full || 0) > 7 * 864e5, old = whole ? [] : was.list, from = whole ? floor : [shift(was.upto, -2), floor].sort()[1], ids = [];
  for (let d = now; d >= from; d = shift(d, -1)) ids.push(d);
  const got = (await db.some('devotionals', ids)).map(x => ({ id: x.id, title: x.title, ref: x.ref || '', verse: x.verse || '', by: x.by || '', text: plain(x.body).slice(0, 3000) }));
  const list = [...got, ...old.filter(x => !ids.includes(x.id) && x.id >= floor)].sort((a, b) => a.id < b.id ? 1 : -1);
  keep('sro-words', { upto: now, full: whole ? Date.now() : was.full, list }); return words = list;
})().catch(() => { asking = null; words = read('sro-words')?.list || []; return words; });

/* Matching: every word typed must be found. Small spelling mistakes are forgiven. */
const flat = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '');
const split = t => flat(t).split(/[^a-z0-9]+/).filter(Boolean);
const near = (a, b) => { // one letter wrong, missing, extra or swapped
  if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] == b[i]) i++;
  return a.slice(i + 1) == b.slice(i + 1) || a.slice(i) == b.slice(i + 1) || a.slice(i + 1) == b.slice(i) || (a[i] == b[i + 1] && a[i + 1] == b[i] && a.slice(i + 2) == b.slice(i + 2));
};
const small = new Set('a an the to of for i my me we us is are in on and can how do want where what'.split(' '));
const score = (q, parts, guess) => { // parts: [[words, worth], ...]
  let sum = 0;
  for (const w of q) { let best = 0; for (const [list, worth] of parts) for (const x of list) { const s = x == w ? worth : x.startsWith(w) ? worth * .8   : guess && w.length > 3 && near(w, x.slice(0, Math.max(w.length, x.length > w.length + 2 ? w.length : x.length))) ? worth * .45 : 0; if (s > best) best = s; } if (!best) return 0; sum += best; }
  return sum;
};
const lit = (node, text, q) => { // marks the words that matched
  const re = q.length ? new RegExp('(^|[^\\p{L}])(' + q.map(w => w.replace(/[^a-z0-9]/g, '')).filter(Boolean).join('|') + ')', 'giu') : null; let at = 0, m;
  if (re) while ((m = re.exec(text))) { const s = m.index + m[1].length; node.append(text.slice(at, s), el('mark', '', m[2])); at = s + m[2].length; if (re.lastIndex == m.index) re.lastIndex++; }
  node.append(text.slice(at)); return node;
};
const bit = (text, q) => { const f = text.toLowerCase(), i = Math.min(...q.map(w => f.search(new RegExp('\\b' + w))).filter(i => i >= 0), 1e9); if (i > 1e8) return text.slice(0, 130); const s = Math.max(0, i - 50); return (s ? '…' : '') + text.slice(s, s + 140) + (s + 140 < text.length ? '…' : ''); };

let box, input, res, now = -1;
const svg = k => { const i = el('i'); i.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`; return i; };
const link = (u, t) => { const a = el('a', '', t); a.href = go(u); return a; };
const row = (o, q) => {
  const r = el('div', 'r'), a = link(o.url, ''), t = el('div'); t.append(lit(el('b'), o.title, q), lit(el('small'), o.line, q)); a.append(svg(o.icon), t); r.append(a);
  if (Array.isArray(o.chips)) { const c = el('div', 'chips'); c.append(...o.chips.map(([n, u]) => link(u, n))); r.append(c); }
  if (o.chips == 'bank') bank().then(b => { if (!b) return; const c = el('div', 'chips'), k = el('button', '', 'Copy account number'); k.type = 'button'; k.onclick = async () => { try { await navigator.clipboard.writeText(b.number); k.textContent = 'Copied: ' + b.name; } catch { k.textContent = b.number + ', ' + b.bank; } }; c.append(k); r.append(c); });
  return r;
};
let bk; const bank = () => bk ||= db.get('site', 'bank').catch(() => null);
const part = (name, list, q) => list.length ? [el('h2', '', name), ...list.map(o => row(o, q))] : [];
const draw = () => {
  const all = split(input.value), q = all.filter(w => !small.has(w)).length ? all.filter(w => !small.has(w)) : all, T = things(); now = -1;
  if (!q.length) { res.replaceChildren(...part('Quick ways in', T.slice(0, 6), [])); return; }
  let guess = false; const best = (list, f) => list.map(o => [score(q, f(o), guess), o]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  const find = () => {
  const a = best(T, o => [[split(o.title), 10], [split(o.more), 7], [split(o.line), 4]]).slice(0, 5);
  const d = best(words || [], o => [[split(o.title), 10], [split(o.ref + ' ' + longDay(o.id)), 8], [split(o.verse + ' ' + o.by), 5], [split(o.text), 3]]).slice(0, 8).map(o => ({ title: o.title, line: longDay(o.id) + (o.ref ? ', ' + o.ref : '') + '. ' + bit(o.text || o.verse, q), url: 'devotional/#' + o.id, icon: 'book' }));
  const p = on() ? best(read('sro-pages') || [], o => [[split(o.title), 10], [split(o.text), 3]]).slice(0, 4).map(o => ({ title: o.title, line: bit(o.text, q), url: 'members/?read=' + o.id, icon: 'page' })) : [];
  return [...part('On the website', a, q), ...part('Devotionals', d, q), ...part('For members', p, q)]; };
  let out = find(); if (!out.length) { guess = true; out = find(); } // guesses at spelling only when nothing matches as typed
  if (!out.length) { const n = el('p', 'no', words ? 'Nothing matches “' + input.value.trim() + '”. Try another word, or one of these.' : 'Looking'); out.push(n, ...(words ? part('Quick ways in', T.slice(0, 4), []) : [])); }
  res.replaceChildren(...out); res.scrollTop = 0;
};
const move = n => { const r = [...res.querySelectorAll('.r')]; if (!r.length) return; r[now]?.classList.remove('on'); now = (now + n + r.length) % r.length; r[now].classList.add('on'); r[now].scrollIntoView({ block: 'nearest' }); };
export const open = () => {
  if (!box) {
    box = el('dialog', 'seek'); box.setAttribute('aria-label', 'Search'); const f = el('form'), x = el('button', '', 'Close'); x.type = 'button';
    input = el('input'); Object.assign(input, { type: 'search', placeholder: 'Search the website', autocomplete: 'off', enterKeyHint: 'search' }); input.setAttribute('aria-label', 'Search the website'); res = el('div', 'res'); res.setAttribute('aria-live', 'polite');
    const g = svg('find').firstChild; f.append(g, input, x); box.append(f, res); document.body.append(box);
    x.onclick = () => box.close(); input.oninput = draw;
    f.onsubmit = e => { e.preventDefault(); const r = res.querySelectorAll('.r'); (r[Math.max(0, now)]?.querySelector('a'))?.click(); };
    input.onkeydown = e => { if (e.key == 'ArrowDown') { e.preventDefault(); move(1); } if (e.key == 'ArrowUp') { e.preventDefault(); move(-1); } };
    box.onclick = e => { if (e.target == box || e.target.closest('a')) box.close(); };
  }
  input.value = ''; draw(); box.showModal(); input.focus(); if (!words) devotionals().then(() => { if (box.open && input.value.trim()) draw(); });
};
