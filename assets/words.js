// Turns written words into safe, tidy page parts. Only these tags survive, whatever was pasted in.
const keep = { P: 'p', H1: 'h3', H2: 'h3', H3: 'h3', H4: 'h3', H5: 'h3', H6: 'h3', B: 'strong', STRONG: 'strong', I: 'em', EM: 'em', BLOCKQUOTE: 'blockquote', UL: 'ul', OL: 'ol', LI: 'li', BR: 'br' };
const blocks = 'p,div,h1,h2,h3,h4,h5,h6,ul,ol,blockquote';
const walk = (from, to) => {
  for (const n of from.childNodes) {
    if (n.nodeType == 3) { to.append(n.data); continue; }
    if (n.nodeType != 1 || /^(SCRIPT|STYLE|TEMPLATE|IFRAME|OBJECT|TITLE|META|LINK|SVG)$/i.test(n.tagName)) continue;
    let tag = keep[n.tagName], e = null;
    if (n.tagName == 'DIV' && !n.querySelector(blocks)) tag = 'p';
    if ((tag == 'strong' && n.style.fontWeight == 'normal') || (tag == 'p' && to.nodeName == 'P')) tag = '';
    if (n.tagName == 'A' && /^(https?:|mailto:)/i.test(n.getAttribute('href') || '')) { e = document.createElement('a'); e.href = n.getAttribute('href'); e.target = '_blank'; e.rel = 'noopener'; }
    else if (tag) e = document.createElement(tag);
    else if (n.tagName == 'SPAN' && (n.style.fontWeight == 'bold' || +n.style.fontWeight >= 600)) e = document.createElement('strong');
    else if (n.tagName == 'SPAN' && n.style.fontStyle == 'italic') e = document.createElement('em');
    if (e) to.append(e);
    walk(n, e || to);
  }
};
export const tidy = html => {
  const out = document.createDocumentFragment();
  walk(new DOMParser().parseFromString(html || '', 'text/html').body, out);
  // Loose words become a paragraph, and empty paragraphs go
  let p = null;
  for (const n of [...out.childNodes]) {
    if (n.nodeType == 3 || /^(STRONG|EM|A|BR)$/.test(n.nodeName)) { if (n.nodeType == 3 && !n.data.trim() && !p) { n.remove(); continue; } if (!p) { p = document.createElement('p'); n.before(p); } p.append(n); } else p = null;
  }
  out.querySelectorAll('p,h3,li,blockquote').forEach(x => { if (!x.textContent.trim()) x.remove(); });
  return out;
};
export const tidyText = html => { const d = document.createElement('div'); d.append(tidy(html)); return d.innerHTML; };
// Today in Nigeria, as 2027-01-31. A new devotional opens at midnight there.
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
export const shift = (day, n) => { const d = new Date(day + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const longDay = (day, year = true) => new Date(day + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', ...(year && { year: 'numeric' }), timeZone: 'UTC' });
