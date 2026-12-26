// The devotional desk on the admin dashboard: a month calendar and an editor for the chosen day.
import { db, $, el, button, sure } from './sro.js';
import { tidyText, today, shift, longDay } from './words.js';

let all = new Map(), month = today().slice(0, 7), day = today(), pic = null, dirty = false;
const fields = ['title', 'verse', 'ref', 'by'];

const page = () => {
  $('p-devotional').innerHTML = `<p class="hint">Choose a day and write. Each devotional opens by itself at midnight, Nigerian time, so you can prepare a whole month ahead.</p>
<div class="cal"><div class="calh"><button type="button" class="pale" id="dprev">Earlier</button><h2 id="dmonth"></h2><button type="button" class="pale" id="dnext">Later</button></div><p id="dready"></p><div class="grid" id="dgrid"></div></div>
<form id="dform" novalidate><h2 id="dday"></h2><p class="hint" id="dstate"></p>
<div class="picbox"><img id="dpic" alt="The picture for this day" hidden><div class="row"><button type="button" class="pale" id="dadd">Add a picture</button><button type="button" class="pale" id="ddel" hidden>Remove picture</button></div><input type="file" id="dfile" accept="image/*" hidden></div>
<label><b>Title</b><input id="dtitle" maxlength="120"></label>
<label><b>Bible verse (optional)</b><textarea id="dverse" maxlength="600"></textarea></label>
<label><b>Where it is from</b><input id="dref" maxlength="60" placeholder="Isaiah 43:19"></label>
<div class="edit"><b id="dlabel">The devotional</b><div class="bar2" role="toolbar" aria-label="Formatting"></div><div id="dbody" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="dlabel"></div></div>
<label><b>Written by (optional)</b><input id="dby" maxlength="60"></label>
<div class="row"><button id="dsave">Save</button><button type="button" class="btn b2" id="dmore">Save and write the next day</button><button type="button" class="pale" id="dlook">See how it looks</button><button type="button" class="pale" id="dgone" hidden>Delete</button></div>
<p id="dsay" role="status"></p></form>
<dialog id="dview"><div class="words" id="dshow"></div><button type="button" id="dclose">Close</button></dialog>`;
  const tools = [['Bold', 'bold'], ['Italic', 'italic'], ['Heading', 'formatBlock', 'h3'], ['Normal', 'formatBlock', 'p'], ['Quote', 'formatBlock', 'blockquote'], ['List', 'insertUnorderedList'], ['Link', 'link'], ['Undo', 'undo']];
  document.querySelector('.bar2').append(...tools.map(([name, cmd, arg]) => { const b = button('', name, () => cmd == 'link' ? link() : run(cmd, arg)); b.onmousedown = e => e.preventDefault(); return b; }));
  $('dbody').addEventListener('paste', e => {
    e.preventDefault(); const c = e.clipboardData, html = c.getData('text/html');
    run('insertHTML', html ? tidyText(html) : c.getData('text/plain').split(/\n\s*\n/).map(t => { const p = el('p'); t.split('\n').forEach((l, i) => p.append(...(i ? [el('br')] : []), l)); return p.outerHTML; }).join(''));
  });
  $('dform').addEventListener('input', e => { if (e.target != $('dfile')) dirty = true; $('dsay').textContent = ''; });
  $('dprev').onclick = () => turn(-1); $('dnext').onclick = () => turn(1);
  $('dadd').onclick = () => $('dfile').click();
  $('dfile').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) await shrink(f); };
  $('ddel').onclick = () => { pic = { gone: true }; dirty = true; drawPic(); };
  $('dform').onsubmit = e => { e.preventDefault(); save(); };
  $('dmore').onclick = async () => { if (await save()) { const n = shift(day, 1); month = n.slice(0, 7); await pick(n, true); $('dday').scrollIntoView({ block: 'start' }); $('dtitle').focus({ preventScroll: true }); } };
  $('dlook').onclick = look; $('dclose').onclick = () => $('dview').close(); $('dgone').onclick = gone;
  addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });
};
const run = (cmd, arg) => { $('dbody').focus(); try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch {} document.execCommand(cmd, false, arg); dirty = true; };
const link = () => {
  const s = getSelection(), r = s.rangeCount && $('dbody').contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null;
  if (!r || r.collapsed) { note('First select the words you want to turn into a link.'); return; }
  const d = el('dialog'), i = el('input'), row = el('div'); i.type = 'url'; i.placeholder = 'https://'; i.setAttribute('aria-label', 'Link address');
  row.append(button('', 'Add link', () => { let u = i.value.trim(); if (u && !/^(https?:|mailto:)/i.test(u)) u = 'https://' + u; d.close(); if (!u) return; $('dbody').focus(); s.removeAllRanges(); s.addRange(r); run('createLink', u); }), button('pale', 'Cancel', () => d.close()));
  d.append(el('h2', '', 'Where should it go?'), i, row); d.onclose = () => d.remove(); document.body.append(d); d.showModal();
};
const note = t => { $('dsay').textContent = t; };

/* Calendar */
const drawCal = () => {
  const [y, m] = month.split('-').map(Number), n = new Date(Date.UTC(y, m, 0)).getUTCDate(), lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  $('dmonth').textContent = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const cells = Array.from({ length: n }, (_, i) => {
    const d = month + '-' + String(i + 1).padStart(2, '0'), x = all.get(d), b = button('', null, () => pick(d));
    b.className = (x ? 'full' : '') + (d == day ? ' on' : '') + (d == today() ? ' now' : '');
    b.append(el('b', '', i + 1), el('span', '', x ? x.title : '')); b.setAttribute('aria-label', longDay(d) + (x ? ', ' + x.title : ', empty')); if (d == day) b.setAttribute('aria-current', 'date');
    return b;
  });
  cells[0].style.gridColumnStart = lead + 1;
  $('dgrid').replaceChildren(...['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(t => el('i', '', t)), ...cells);
  const have = cells.filter(c => c.classList.contains('full')).length;
  $('dready').textContent = have + ' of ' + n + ' days are ready';
};
const turn = n => { const [y, m] = month.split('-').map(Number); month = new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7); drawCal(); };

/* Editor */
const pick = async (d, quiet) => {
  if (dirty && !quiet && d != day && !await sure('Leave without saving?', 'What you wrote for ' + longDay(day, false) + ' is not saved yet.', 'Leave it')) return;
  day = d; pic = null; const x = all.get(d) || {};
  $('dday').textContent = longDay(d); $('dstate').textContent = !x.id ? 'Nothing here yet.' : d <= today() ? 'People can read this now.' : 'Ready. It opens at midnight.';
  $('dtitle').value = x.title || ''; $('dverse').value = x.verse || ''; $('dref').value = x.ref || ''; $('dby').value = x.by ?? (localBy() || '');
  $('dbody').innerHTML = tidyText(x.body); $('dgone').hidden = !x.id; note(''); dirty = false; drawPic(); drawCal();
  if (!quiet) $('dform').scrollIntoView({ block: 'start' });
  if (x.shape) { const p = await db.get('pictures', d).catch(() => null); if (day == d && !pic && p) { pic = { data: p.data, shape: x.shape, saved: true }; drawPic(); } }
};
const localBy = () => { try { return localStorage.getItem('sro-by'); } catch { return ''; } };
const drawPic = () => { const on = !!pic?.data; $('dpic').hidden = !on; if (on) $('dpic').src = pic.data; $('ddel').hidden = !on; $('dadd').textContent = on ? 'Change picture' : 'Add a picture'; };
// Pictures are made small enough to load fast and to fit in the free database
const shrink = async file => {
  note('Getting the picture ready');
  const u = URL.createObjectURL(file), i = new Image(); i.src = u;
  try { await i.decode(); } catch { note('This picture could not be opened. Please choose a JPG or PNG.'); return; } finally { setTimeout(() => URL.revokeObjectURL(u), 1000); }
  for (let side = 1400, q = .82; ; q > .6 ? q -= .08 : side *= .8) {
    const k = Math.min(1, side / Math.max(i.naturalWidth, i.naturalHeight)), c = el('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
    const data = c.toDataURL('image/jpeg', q); if (data.length < 420000 || side < 500) { pic = { data, shape: c.width + 'x' + c.height }; break; }
  }
  dirty = true; drawPic(); note('');
};
const read = () => { const o = { body: tidyText($('dbody').innerHTML) }; for (const k of fields) o[k] = $('d' + k).value.trim(); return o; };
const save = async () => {
  const o = read(), d = day, old = all.get(d);
  if (!o.title) { note('Please write a title.'); $('dtitle').focus(); return false; }
  if (!o.body) { note('Please write the devotional.'); $('dbody').focus(); return false; }
  if (o.body.length > 40000) { note('This is too long. Please shorten it.'); return false; }
  const open = new Date(d + 'T00:00:00+01:00');
  $('dsave').disabled = $('dmore').disabled = true; note('Saving');
  try {
    if (pic?.data && !pic.saved) await db.put('pictures', d, { data: pic.data, open });
    if (pic?.data) o.shape = pic.shape; else if (!pic && old?.shape) o.shape = old.shape;
    const x = await db.put('devotionals', d, { ...o, open });
    if (pic?.gone && old?.shape) await db.drop('pictures', d).catch(() => {});
    if (pic?.data) pic.saved = true;
    try { localStorage.setItem('sro-by', o.by); } catch {}
    all.set(d, x); dirty = false; $('dgone').hidden = false; $('dstate').textContent = d <= today() ? 'People can read this now.' : 'Ready. It opens at midnight.'; drawCal(); note('Saved.'); return true;
  } catch { note('It did not save. Your words are still here. Please check your internet and try again.'); return false; } finally { $('dsave').disabled = $('dmore').disabled = false; }
};
const look = () => {
  const o = read(), s = $('dshow'); s.replaceChildren();
  if (pic?.data) { const i = el('img'); i.src = pic.data; i.alt = ''; s.append(i); }
  s.append(el('h2', '', o.title || 'No title yet')); if (o.verse) s.append(el('blockquote', '', '“' + o.verse + '” ' + o.ref));
  const b = el('div'); b.innerHTML = o.body; s.append(b); if (o.by) s.append(el('p', '', 'Written by ' + o.by)); $('dview').showModal(); $('dview').scrollTop = 0;
};
const gone = async () => {
  if (!await sure('Delete this devotional?', longDay(day) + ' will be empty again. You cannot bring it back.', 'Delete')) return;
  try { if (all.get(day)?.shape) await db.drop('pictures', day); await db.drop('devotionals', day); all.delete(day); await pick(day, true); note('Deleted.'); } catch { note('It did not delete. Please try again.'); }
};

export const devotionals = {
  async load() { if (!$('dgrid')) page(); all = new Map((await db.list('devotionals')).map(x => [x.id, x])); if (dirty) drawCal(); else await pick(day, true); },
  clear() { all = new Map(); dirty = false; $('p-devotional').replaceChildren(); }
};
