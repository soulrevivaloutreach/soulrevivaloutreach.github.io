// The Statistics tab. Counts come from counts/{day}; members and intentions from the lists the dashboard has already loaded.
import { db, $, el, kinds, talents, months } from './sro.js';
import { today, shift } from './words.js';
import { country } from './places.js';
let counts = null, get, out, range = 30;
const wants = { daily: 'Daily devotional', monthly: 'Monthly message', greet: 'Birthday and goodwill wishes', events: 'Camps, meetings and events' };
const pages = { home: 'Home', devotional: 'Devotional', pray: 'Ask for prayer', cards: 'Send a card', frames: 'Frame a photo', share: 'Share', members: 'Join and members', give: 'Give', vision: 'Who we are' };
const acts = { card: 'Cards created', opened: 'Cards opened', frame: 'Photo frames saved', copied: 'Account number copied', whatsapp: 'WhatsApp group opened' };
const num = n => n.toLocaleString('en-GB'), one = (n, a, b) => num(n) + ' ' + (n == 1 ? a : b);
const dayOf = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(d), short = k => +k.slice(8) + ' ' + months[+k.slice(5, 7) - 1].slice(0, 3);
const list = (from, to) => { const a = []; for (let d = from; d <= to; d = shift(d, 1)) a.push(d); return a; };
const tally = (rows, f) => { const m = {}; for (const r of rows) for (const k of [].concat(f(r))) m[k] = (m[k] || 0) + 1; return m; };

// One day's numbers. Intentions are deleted after we pray, so the counter remembers them; before it began, the list itself is used.
const daily = () => {
  const { people, rows } = get(), by = new Map(counts.map(c => [c.id, c])), got = tally(rows, r => dayOf(r.at) + r.kind), joined = tally(people, p => dayOf(p.at));
  return d => { const c = by.get(d) || {}, n = k => +c[k] || 0, o = { visit: n('visit'), fresh: n('fresh'), prayed: n('prayed'), joined: joined[d] || 0, views: 0 };
    for (const k in kinds) o[k] = Math.max(n(k), got[d + k] || 0); o.asked = o.prayer + o.august + o.december;
    for (const k in pages) { o['p_' + k] = n(k); o.views += n(k); } for (const k in acts) o[k] = n(k); return o; };
};
const span = () => { const t = today(); if (range == 365) { const y = +t.slice(0, 4), m = +t.slice(5, 7); return [m == 12 ? `${y}-01-01` : `${y - 1}-${String(m + 1).padStart(2, '0')}-01`, t]; } return [shift(t, 1 - range), t]; };
const sum = (days, of) => { const s = {}; for (const d of days) { const o = of(d); for (const k in o) s[k] = (s[k] || 0) + o[k]; } return s; };
const buckets = days => { if (range <= 30) return days.map(d => [short(d), [d]]);
  if (range == 365) { const m = new Map(); for (const d of days) { const k = d.slice(0, 7); m.set(k, [...(m.get(k) || []), d]); } return [...m].map(([k, v]) => [months[+k.slice(5) - 1].slice(0, 3), v]); }
  const a = []; for (let i = days.length; i > 0; i -= 7) a.unshift(days.slice(Math.max(0, i - 7), i)); return a.map(v => [short(v[0]), v]); };

/* Charts */
let tip; const show = (e, big, small) => { tip ||= document.body.appendChild(el('div', 'tip')); tip.replaceChildren(el('b', '', big), el('span', '', small)); tip.hidden = false; const w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, e.clientX - w / 2)) + 'px'; tip.style.top = Math.max(8, e.clientY - tip.offsetHeight - 14) + 'px'; }, hide = () => { if (tip) tip.hidden = true; };
const hover = (e, big, small) => { e.onpointermove = e.onpointerdown = x => show(x, big, small); e.onpointerleave = e.onpointercancel = hide; };
const card = (title, note, body, data, wide) => { const f = el('figure', 'chart' + (wide ? ' wide' : '')), c = el('figcaption'); c.append(el('h3', '', title)); if (note) c.append(el('p', '', note)); f.append(c, body);
  if (data) { const d = el('details'), t = el('table'); d.append(el('summary', '', 'See the figures')); for (const [a, b] of data) { const r = el('tr'), h = el('th', '', a); h.scope = 'row'; r.append(h, el('td', '', num(b))); t.append(r); } d.append(t); f.append(d); } return f; };
const nothing = t => el('p', 'empty', t);
const top = n => { if (n <= 4) return n <= 2 ? 2 : 4; const p = 10 ** Math.floor(Math.log10(n)); for (const k of [1, 2, 4, 6, 8, 10]) if (k * p >= n && k * p % 2 == 0) return k * p; return 20 * p; };
const columns = (title, note, points, unit, none, wide) => {
  if (!points.some(p => p[1])) return card(title, note, nothing(none), null, wide);
  const max = top(Math.max(...points.map(p => p[1]))), plot = el('div', 'plot'), bars = el('div', 'cols'), x = el('div', 'xs'), peak = points.reduce((a, p, i) => p[1] > points[a][1] ? i : a, 0), step = Math.ceil(points.length / 5);
  for (const v of [max, max / 2, 0]) { const g = el('i', 'g'); g.style.bottom = v / max * 100 + '%'; g.append(el('span', '', num(v))); plot.append(g); }
  points.forEach(([label, v, long], i) => { const c = el('div', 'c'), b = el('b'); b.style.height = v / max * 100 + '%'; if (i == peak) b.append(el('span', '', num(v))); if (v) c.append(b); hover(c, one(v, ...unit), long || label); bars.append(c); const s = el('span', '', (points.length - 1 - i) % step ? '' : label); x.append(s); });
  plot.append(bars); plot.setAttribute('role', 'img'); plot.setAttribute('aria-label', title + '. Highest: ' + one(points[peak][1], ...unit) + ', ' + (points[peak][2] || points[peak][0]) + '.'); const w = el('div'); w.append(plot, x); return card(title, note, w, points.map(p => [p[2] || p[0], p[1]]), wide);
};
const bars = (title, note, data, unit, none) => {
  if (!data.some(d => d[1])) return card(title, note, nothing(none));
  const max = Math.max(...data.map(d => d[1])), l = el('ul', 'hb'), all = data.reduce((a, d) => a + d[1], 0);
  for (const [k, v] of data) { const li = el('li'), t = el('div', 't'), b = el('i'); b.style.width = v / max * 100 + '%'; if (v) t.append(b); t.append(el('b', '', num(v))); li.append(el('span', '', k), t); hover(li, one(v, ...unit), k); l.append(li); }
  return card(title, note, l);
};
const ranked = o => Object.entries(o).sort((a, b) => b[1] - a[1]);
const few = (a, n) => a.length <= n ? a : [...a.slice(0, n - 1), ['Others', a.slice(n - 1).reduce((s, x) => s + x[1], 0)]];

const names = { 7: 'last 7 days', 30: 'last 30 days', 90: 'last 90 days', 365: 'last 12 months' };
const draw = () => {
  const { people, rows } = get(), of = daily(), [from, to] = span(), days = list(from, to), now = sum(days, of), n = days.length, old = list(shift(from, -n), shift(from, -1)), before = sum(old, of), began = counts.length ? counts.map(c => c.id).sort()[0] : '', b = buckets(days);
  const series = k => b.map(([l, d]) => [l, sum(d, of)[k], d.length > 1 ? short(d[0]) + ' to ' + short(d.at(-1)) : l]);
  // Compared only when the counter was already running for the whole time before
  const tile = (k, a, z, counted) => { const t = el('div', 'st'), d = now[k] - before[k]; t.append(el('span', '', now[k] == 1 ? a : z), el('b', '', num(now[k]))); if (!counted || (began && began <= old[0])) t.append(el('small', '', d ? num(Math.abs(d)) + (d > 0 ? ' more' : ' fewer') + ' than the ' + names[range].slice(5) + ' before' : 'Same as the ' + names[range].slice(5) + ' before')); return t; };
  const tiles = el('div', 'sts'); tiles.append(tile('visit', 'Visit', 'Visits', 1), tile('fresh', 'New visitor', 'New visitors', 1), tile('views', 'Page opened', 'Pages opened', 1), tile('joined', 'New member', 'New members'), tile('asked', 'Intention received', 'Intentions received', 1), tile('prayed', 'Intention prayed for', 'Intentions prayed for', 1));
  const grid = (...a) => { const g = el('div', 'charts'); g.append(...a); return g; }, soon = 'The website counts this from the day the counter is switched on. It will fill up as people come.', per = range <= 30 ? 'each day' : range == 90 ? 'each week' : 'each month';
  const under = people.filter(p => p.adult === false).length, waiting = rows.filter(r => !r.done).length;
  out.replaceChildren(tiles,
    el('h2', '', 'The website'), ...(began ? [el('p', 'hint', 'Counted since ' + short(began) + ' ' + began.slice(0, 4) + '. A visit is one phone or computer on one day. Phones that open this dashboard are not counted.')] : []),
    grid(columns('Visits', 'Phones and computers, ' + per, series('visit'), ['visit', 'visits'], soon, 1), bars('Pages people open', 'In the ' + names[range], ranked(Object.fromEntries(Object.entries(pages).map(([k, v]) => [v, now['p_' + k]]))), ['time', 'times'], soon), bars('What people do', 'In the ' + names[range], Object.entries(acts).map(([k, v]) => [v, now[k]]), ['time', 'times'], soon)),
    el('h2', '', 'Intentions'), el('p', 'hint', waiting ? one(waiting, 'intention is', 'intentions are') + ' waiting for prayer today.' : 'Every intention has been prayed for.'),
    grid(columns('Intentions received', per[0].toUpperCase() + per.slice(1), series('asked'), ['intention', 'intentions'], 'No intentions in this time.'), bars('What they are for', 'In the ' + names[range], Object.entries(kinds).map(([k, v]) => [v, now[k]]), ['intention', 'intentions'], 'No intentions in this time.')),
    el('h2', '', 'Members'), el('p', 'hint', one(people.length, 'member', 'members') + ' today' + (under ? ', ' + num(under) + ' under 18' : '') + '. Except for new members, these charts show everyone, not only the ' + names[range] + '.'),
    grid(columns('New members', per[0].toUpperCase() + per.slice(1), series('joined'), ['new member', 'new members'], 'Nobody joined in this time.'), bars('Teams', 'Someone can be in more than one', [...talents, 'No team yet'].map(t => [t, people.filter(p => t == 'No team yet' ? !p.gifts : (p.gifts || '').split(', ').includes(t)).length]), ['member', 'members'], 'No members yet.'),
      bars('Where members live', 'By country', few(ranked(tally(people, p => country(p.country))), 8), ['member', 'members'], 'No members yet.'), bars('What members want to receive', '', Object.entries(wants).map(([k, v]) => [v, people.filter(p => p[k]).length]), ['member', 'members'], 'No members yet.'),
      columns('Birthdays', 'By month', months.map((m, i) => [m.slice(0, 3), people.filter(p => +(p.birthday || '').slice(0, 2) == i + 1).length, m]), ['birthday', 'birthdays'], 'No members yet.', 1)));
};
// Everything on the page, ready for Excel
export const book = () => { const of = daily(), [from, to] = span(), cols = [['visit', 'Visits'], ['fresh', 'New visitors'], ['views', 'Pages opened'], ['joined', 'New members'], ['asked', 'Intentions received'], ...Object.entries(kinds), ['prayed', 'Intentions prayed for'], ...Object.entries(acts), ...Object.entries(pages).map(([k, v]) => ['p_' + k, 'Page: ' + v])], days = list(from, to), s = sum(days, of);
  return [['Totals', [['What', names[range][0].toUpperCase() + names[range].slice(1)], ...cols.map(([k, t]) => [t, s[k]]), ['Members today', get().people.length]]], ['Each day', [['Date', ...cols.map(c => c[1])], ...days.map(d => { const o = of(d); return [new Date(d + 'T00:00'), ...cols.map(c => o[c[0]])]; })]]]; };
export const open = async (source, again) => { get = source; out = $('stats'); if (!counts || again) { if (!counts) out.replaceChildren(nothing('Loading')); try { counts = await db.list('counts'); } catch { counts = counts || []; } } draw(); };
export const clear = () => { counts = null; hide(); $('stats').replaceChildren(); };
$('range').onchange = () => { range = +$('range').value; draw(); };
