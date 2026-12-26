// Shared by every page.
const at = import.meta.url, box = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
// Lets the waves rest whenever they are off the screen, so phones have less to do.
if ('IntersectionObserver' in window) {
  const look = new IntersectionObserver(all => all.forEach(e => e.target.classList.toggle('rest', !e.isIntersecting)), { rootMargin: '80px' });
  document.querySelectorAll('.wv').forEach(e => look.observe(e));
}
// In Firefox on phones the body does the scrolling (see look4.css), so "go to the top" must move the body.
if (getComputedStyle(document.documentElement).overflowY === 'hidden') window.scrollTo = (x, y) => document.body.scroll(x, y);

// Once someone has signed in on this phone, "Join" in the menu becomes "Me", with their Google picture.
// Only small marks are kept on the phone itself. They are cleared when the person signs out.
const icons = { me: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>', join: '<circle cx="9" cy="9" r="3.200"/><path d="M3 19a6 6 0 0 1 12 0M15.500 6.200a3 3 0 0 1 0 5.600M17.500 14.200A6 6 0 0 1 21 19"/>' };
window.sroMember = () => {
  const on = !!box.get('sro-in'), pic = box.get('sro-face') || '', news = +box.get('sro-news') || 0, a = document.querySelector('.shell .join');
  document.documentElement.classList.toggle('member', on);
  if (!a) return;
  const s = a.querySelector('span'); a.lastChild.data = on ? 'Me' : 'Join';
  s.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${icons[on ? 'me' : 'join']}</svg>`;
  if (on && /^https:\/\/[\w.-]+\.googleusercontent\.com\//.test(pic)) {
    const i = new Image(); i.className = 'face-s'; i.alt = ''; i.referrerPolicy = 'no-referrer'; i.onload = () => s.querySelector('svg')?.replaceWith(i); i.src = pic;
  }
  if (on && news) { const d = document.createElement('i'); d.className = 'dot'; d.style.fontStyle = 'normal'; d.textContent = news; d.setAttribute('aria-label', news + ' new'); s.append(d); }
};
window.sroMember();

// News for members: has one of their intentions been prayed for? Looked up at most every five minutes, and never on their own page, which shows it itself.
const calm = window.requestIdleCallback || (f => setTimeout(f, 1200));
if (box.get('sro-in') && document.querySelector('.shell') && !document.getElementById('mine')) calm(async () => {
  if (Date.now() - (+box.get('sro-asked') || 0) > 3e5) { const { check } = await import('./news.js'); await check().catch(() => {}); window.sroMember(); }
  const n = +box.get('sro-news') || 0; if (!n || box.get('sro-told') == box.get('sro-newkey')) return;
  const d = document.createElement('div'), up = new URL('../members/#mine', at); d.className = 'news'; d.setAttribute('role', 'status');
  d.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500c2.300 2.400 3.200 4 3.200 5.500a3.200 3.200 0 0 1-6.400 0c0-1.500.9-3.100 3.200-5.500ZM12 11.200v2.300M8.500 13.500h7V21h-7Z"/></svg><p><b>We have prayed for you</b>${n == 1 ? 'There is news on your intention.' : 'There is news on ' + n + ' of your intentions.'}</p><a class="btn" href="${up}">See it</a><button type="button" aria-label="Close">×</button>`;
  d.querySelector('button').onclick = () => { box.set('sro-told', box.get('sro-newkey')); d.remove(); };
  document.body.append(d);
});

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
if (!location.pathname.includes('/admin')) calm(() => tell.then(c => c?.view()));
document.addEventListener('click', e => { if (e.target.closest?.('a[href*="chat.whatsapp.com"]')) window.sroCount('whatsapp'); });
