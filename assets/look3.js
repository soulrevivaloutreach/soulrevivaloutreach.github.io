// Shared by every page.
const at = import.meta.url, box = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
// Lets the waves rest whenever they are off the screen, so phones have less to do.
const look = 'IntersectionObserver' in window && new IntersectionObserver(all => all.forEach(e => e.target.classList.toggle('rest', !e.isIntersecting)), { rootMargin: '80px' });
const waves = () => look && document.querySelectorAll('.wv').forEach(e => { if (!e.seen) { e.seen = 1; look.observe(e); } });
waves();
// In Firefox on phones the body does the scrolling (see look4.css), so "go to the top" must move the body.
if (getComputedStyle(document.documentElement).overflowY === 'hidden') window.scrollTo = (x, y) => document.body.scroll(x, y);

// "Me" in the menu, with the Google picture, is drawn by the few lines inside each page, before anything shows.
// Here a small copy of the picture is kept on the phone, so it is there at once next time.
const face = () => { const pic = box.get('sro-face') || ''; if (!/^https:\/\/[\w.-]+\.googleusercontent\.com\//.test(pic) || (box.get('sro-pic') || '').startsWith(pic + '|')) return;
  fetch(pic, { referrerPolicy: 'no-referrer' }).then(r => r.ok ? r.blob() : null).then(b => { if (!b || b.size > 60000 || !b.type.startsWith('image/')) return; const f = new FileReader(); f.onload = () => box.set('sro-pic', pic + '|' + f.result); f.readAsDataURL(b); }).catch(() => {}); };
window.sroMember?.();

// News for members: has one of their intentions been prayed for? Looked up at most every five minutes, and never on their own page, which shows it itself.
const calm = window.requestIdleCallback || (f => setTimeout(f, 1200));
const news = () => { if (box.get('sro-in') && document.querySelector('.shell') && !document.getElementById('mine') && !document.querySelector('.news')) calm(async () => {
  if (Date.now() - (+box.get('sro-asked') || 0) > 3e5) { const { check } = await import('./news.js'); await check().catch(() => {}); window.sroMember(); }
  const n = +box.get('sro-news') || 0; if (!n || document.getElementById('mine') || document.querySelector('.news') || box.get('sro-told') == box.get('sro-newkey')) return;
  const d = document.createElement('div'), up = new URL('../members/#mine', at); d.className = 'news'; d.setAttribute('role', 'status');
  d.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500c2.300 2.400 3.200 4 3.200 5.500a3.200 3.200 0 0 1-6.400 0c0-1.500.9-3.100 3.200-5.500ZM12 11.200v2.300M8.500 13.500h7V21h-7Z"/></svg><p><b>We have prayed for you</b>${n == 1 ? 'There is news on your intention.' : 'There is news on ' + n + ' of your intentions.'}</p><a class="btn" href="${up}">See it</a><button type="button" aria-label="Close">×</button>`;
  d.querySelector('button').onclick = () => { box.set('sro-told', box.get('sro-newkey')); d.remove(); };
  document.body.append(d);
}); };
news();

// Search opens over the page, and is only fetched when someone wants it.
const seek = document.querySelector('.find');
if (seek) {
  seek.setAttribute('aria-label', 'Search');
  const open = () => import('./search.js').then(s => s.open());
  seek.onclick = open;
  addEventListener('keydown', e => { if ((e.key == '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && !document.activeElement.isContentEditable) || (e.key == 'k' && (e.ctrlKey || e.metaKey))) { if (!document.querySelector('dialog[open]')) { e.preventDefault(); open(); } } });
}

// Counts visits and what people do, as numbers only. Nothing about the person is kept.
const tell = import('./count.js').catch(() => null);
window.sroCount = (...k) => tell.then(c => c?.count(...k));
if (!location.pathname.includes('/admin')) { const seen = () => calm(() => { tell.then(c => c?.view()); face(); }); seen(); addEventListener('sropage', () => { waves(); if (document.getElementById('mine')) document.querySelector('.news')?.remove(); seen(); news(); });
  if (document.querySelector('.view')) import('./move.js').catch(() => {}); }
document.addEventListener('click', e => { if (e.target.closest?.('a[href*="chat.whatsapp.com"]')) window.sroCount('whatsapp'); });
