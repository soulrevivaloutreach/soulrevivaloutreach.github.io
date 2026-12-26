// The giving desk on the admin dashboard: the bank details and the equipment list.
import { db, $, el, button, sure } from './sro.js';
import { loadNeeds } from './needs.js';
let groups = [], bank = {};
const parts = { bank: 'Bank', name: 'Account name', number: 'Account number', abroad: 'How to give from outside Nigeria (optional)' };
const page = main => {
  $('p-giving').innerHTML = `<form id="bform" ${main ? '' : 'hidden'}><h2>Where gifts go</h2><p class="hint">This shows on the Give page for everyone. Use an account in the outreach’s name. Only the two main admins can change it.</p>
<label><b>${parts.bank}</b><input id="bbank" maxlength="60" autocomplete="off"></label><label><b>${parts.name}</b><input id="bname" maxlength="100" autocomplete="off"></label><label><b>${parts.number}</b><input id="bnumber" inputmode="numeric" maxlength="20" autocomplete="off"></label><label><b>${parts.abroad}</b><textarea id="babroad" maxlength="600"></textarea></label>
<div class="row"><button id="bsave">Save bank details</button></div><p class="told" id="bsay" role="status"></p></form>
${main ? '' : '<p class="hint">Only the two main admins can change the bank details.</p>'}
<form id="nform"><h2>What we need</h2><p class="hint">Tick what you now have. It shows as received, so people see that their gifts are at work.</p><div id="ngroups"></div><div class="row"><button type="button" class="pale" id="nadd">Add a group</button><button id="nsave">Save the list</button></div><p class="told" id="nsay" role="status"></p></form>`;
  $('nform').oninput = () => { $('nsay').textContent = ''; }; $('bform').oninput = () => { $('bsay').textContent = ''; };
  $('nadd').onclick = () => { groups.push({ title: '', items: [{ name: '', got: false }] }); draw(); $('ngroups').lastElementChild.querySelector('input').focus(); };
  $('nform').onsubmit = async e => {
    e.preventDefault(); const list = groups.map(g => ({ title: g.title.trim(), items: g.items.map(i => ({ name: i.name.trim(), got: i.got })).filter(i => i.name) })).filter(g => g.title && g.items.length);
    try { await db.put('site', 'needs', { list: JSON.stringify(list) }); groups = list; draw(); $('nsay').textContent = 'Saved. The Give page shows it now.'; } catch { $('nsay').textContent = 'It did not save. Please try again.'; }
  };
  $('bform').onsubmit = async e => {
    e.preventDefault(); const o = {}; for (const k in parts) o[k] = $('b' + k).value.trim(); o.number = o.number.replace(/\s/g, '');
    if (!o.bank || !o.name || !/^\d{6,20}$/.test(o.number)) { $('bsay').textContent = 'Please write the bank, the account name and a correct account number.'; return; }
    if (!await sure('Is this exactly right?', o.bank + ', ' + o.name + ', ' + o.number.replace(/^(\d{3})(\d{3})(\d{4})$/,'$1 $2 $3') + '. People will send money here, so check every digit.', 'Yes, save it')) return;
    try { await db.put('site', 'bank', o); bank = o; $('bsay').textContent = 'Saved. The Give page shows it now.'; } catch { $('bsay').textContent = 'It did not save. Please try again.'; }
  };
};
const draw = () => $('ngroups').replaceChildren(...groups.map((g, gi) => {
  const f = el('fieldset'), t = el('input'); t.value = g.title; t.maxLength = 60; t.placeholder = 'Name of the group'; t.className = 'gt'; t.setAttribute('aria-label', 'Name of the group'); t.oninput = () => { g.title = t.value; };
  const row = i => { const r = el('div', 'need'), c = el('input'), n = el('input'); c.type = 'checkbox'; c.checked = i.got; c.setAttribute('aria-label', 'We have it: ' + i.name); c.onchange = () => { i.got = c.checked; }; n.value = i.name; n.maxLength = 100; n.setAttribute('aria-label', 'Item'); n.oninput = () => { i.name = n.value; }; r.append(c, n, button('pale', 'Remove', () => { g.items = g.items.filter(x => x != i); r.remove(); })); return r; };
  const more = button('pale', 'Add an item', () => { const i = { name: '', got: false }; g.items.push(i); more.before(row(i)); more.previousElementSibling.children[1].focus(); });
  f.append(t, ...g.items.map(row), more); return f;
}));
export const giving = {
  async load(main) { page(main); [groups, bank] = await Promise.all([loadNeeds(), db.get('site', 'bank').catch(() => null)]); for (const k in parts) $('b' + k).value = bank?.[k] || ''; draw(); },
  clear() { groups = []; $('p-giving').replaceChildren(); }
};
