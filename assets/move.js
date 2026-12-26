// Moving between pages without starting again. The menu stays where it is and only the middle of the page changes.
// If anything goes wrong, the browser simply opens the page the ordinary way.
const root = new URL('../', import.meta.url), keepable = ['', 'devotional/', 'give/', 'share/', 'vision/', 'privacy/', 'members/'];
const texts = new Map(), views = new Map(), body = document.body;
const scroller = () => getComputedStyle(document.documentElement).overflowY == 'hidden' ? body : document.scrollingElement;
const key = u => u.pathname.replace(/index\.html$/, '') + u.search, path = u => u.pathname.replace(/index\.html$/, '').slice(root.pathname.length);
const ours = u => u.origin == root.origin && u.pathname.startsWith(root.pathname) && /^([a-z]+\/)?$/.test(path(u)) && path(u) != 'admin/' && path(u) != 'assets/';
const files = d => [...d.querySelectorAll('link[rel=stylesheet],script[src]')].map(e => (e.getAttribute('href') || e.getAttribute('src')).replace(/^(\.\.\/|\.\/)*/, '')).join();
const fetchPage = u => { const k = key(u), old = texts.get(k); if (old && Date.now() - old.at < 6e5) return old.text;
  const text = fetch(u.pathname + u.search).then(r => { if (!r.ok) throw r.status; return r.text(); }); texts.set(k, { at: Date.now(), text }); text.catch(() => texts.delete(k)); return text; };
const marks = d => [...d.querySelectorAll('.shell nav a')].map(a => [a.className, a.getAttribute('aria-current')]).concat([['', d.querySelector('.shell .give')?.getAttribute('aria-current')]]);
const light = m => [...document.querySelectorAll('.shell nav a'), document.querySelector('.shell .give')].forEach((a, i) => { if (!a || !m[i]) return; if (i < m.length - 1) a.className = m[i][0]; m[i][1] ? a.setAttribute('aria-current', m[i][1]) : a.removeAttribute('aria-current'); });
// Waits a moment for the first picture, so the page does not appear with a hole in it
const ready = (view, u) => { const i = view.querySelector('.ph img'), s = i?.previousElementSibling; if (!i) return; const p = new Image(); p.src = new URL(s?.matches?.('source') && matchMedia(s.media).matches ? s.getAttribute('srcset') : i.getAttribute('src'), u).href; return Promise.race([p.decode().catch(() => {}), new Promise(r => setTimeout(r, 350))]); };
let turn = 0, here = key(location), page = { view: document.querySelector('.view'), title: document.title, cls: body.className, marks: marks(document), at: Date.now() };
const keep = k => { if (keepable.includes(k.slice(root.pathname.length))) views.set(k, page); };
export const go = async (u, back) => {
  const me = ++turn, k = key(u); let next = views.get(k);
  // A page kept for more than half an hour is fetched again, except your own page
  if (next && next != page && Date.now() - next.at > 18e5 && !k.endsWith('/members/')) next = undefined;
  // The tab lights up at once, even if the page needs a moment
  const tab = [...document.querySelectorAll('.shell nav a')].find(a => key(new URL(a.href)) == k); if (tab) { document.querySelectorAll('.shell [aria-current],.shell .here').forEach(a => { a.removeAttribute('aria-current'); a.classList.remove('here'); }); tab.setAttribute('aria-current', 'page'); }
  try {
    const kept = !!next;
    if (!next) {
      const d = new DOMParser().parseFromString(await fetchPage(u), 'text/html'), view = d.querySelector('.view'); if (me != turn) return;
      if (!view || files(d) != files(document)) throw 'new version';
      next = { view: document.adoptNode(view), title: d.title, cls: d.body.className, marks: marks(d), at: Date.now() }; await ready(view, u); if (me != turn) return;
    }
    document.querySelectorAll('dialog[open]').forEach(x => x.close());
    // A devotional from another day is not kept, so its tab always opens on today
    const stay = !back && location.hash && here.endsWith('/devotional/');
    if (!back) { history.scrollRestoration = 'manual'; history.replaceState({ ...history.state, y: scroller().scrollTop }, ''); history.pushState({}, '', u); }
    const last = page; if (k != here && !stay) keep(here); else views.delete(here); last.view.dispatchEvent(new Event('srohide')); here = k; page = next;
    last.view.replaceWith(next.view); body.className = next.cls; document.title = next.title; light(next.marks); window.sroMember?.();
    const y = back?.y || 0, to = u.hash.length > 1 && next.view.querySelector('#' + CSS.escape(decodeURIComponent(u.hash.slice(1)))); scroller().scrollTo({ top: y, behavior: 'instant' }); if (to && !y) to.scrollIntoView({ behavior: 'instant' });
    if (!kept) for (const s of next.view.querySelectorAll('script')) { const n = document.createElement('script'); for (const a of s.attributes) n.setAttribute(a.name, a.value); n.textContent = s.textContent; s.replaceWith(n); }
    next.view.dispatchEvent(new Event('sroshow')); dispatchEvent(new Event('sropage'));
    const h = next.view.querySelector('main'); if (h && !document.querySelector('dialog[open]')) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  } catch { if (me == turn) back ? location.reload() : location.assign(u); }
};
addEventListener('click', e => {
  const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
  const u = new URL(a.href); if (!ours(u)) return;
  if (key(u) == key(location)) { if (u.hash) return; e.preventDefault(); if (location.hash) { views.delete(here); go(u); return; } scroller().scrollTo({ top: 0, behavior: 'smooth' }); return; }
  e.preventDefault(); go(u);
});
addEventListener('popstate', e => { const u = new URL(location.href); if (key(u) == here) return; ours(u) ? go(u, e.state || {}) : location.reload(); });
// The menu's links must keep working whichever page is showing
document.querySelectorAll('.shell a').forEach(a => { a.href = a.href; }); document.querySelectorAll('.shell img').forEach(i => { i.src = i.src; });
// The other tabs are fetched quietly, so they open at once
const soon = window.requestIdleCallback || (f => setTimeout(f, 1500));
if (!navigator.connection?.saveData) soon(() => setTimeout(() => document.querySelectorAll('.shell a').forEach(a => { const u = new URL(a.href); if (ours(u) && key(u) != here) fetchPage(u).catch(() => {}); }), 1200));
addEventListener('pointerdown', e => { const a = e.target.closest?.('a[href]'); if (!a || a.target) return; const u = new URL(a.href); if (ours(u) && key(u) != here) fetchPage(u).catch(() => {}); }, { passive: true });
