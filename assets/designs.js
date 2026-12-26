// The photo frames. Built in designs are drawn here. Uploaded ones come from the dashboard: a picture, and where the photo and the name go on it.
const LEAF = "M88.7749 21.6927L80.8527 17.9775L86.3988 18.256L85.3915 16.7924L85.3796 16.7865L85.3856 16.7806L79.6913 8.52658L82.7191 6.44086L87.2994 13.0713L89.0059 9.76498L88.9704 15.4948L93.6514 22.2793L96.4897 10.5886L76.2368 0L78.7077 22.0542L91.6546 25.8701L88.7749 21.6927Z";
const B = '#134877', N = '#0b2a4c', O = '#F46801', S = '#2f7fb5', A = '#F7B15C', G = '#00CF1C', W = '#fff', F = '"Bricolage Grotesque",system-ui,sans-serif';
export const vision = ['Raising leaders, bringing souls', 'into intimacy with Christ'];
export const words = ['Proud Soul Reviver', 'I am a fisher of men', 'Sent to raise leaders', 'My soul is revived'];
export const events = ['August Camp', 'December Camp', 'Conference', 'Picnic', 'All Night Prayer'];
const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s; });
const here = f => new URL(f, import.meta.url).href;
const art = {};
export const ready = Promise.all([load(here('logo-map-white.svg')), load(here('logo-icon-white.svg')), load(here('logo-blue.svg')), ...['400', '500', '700', '800'].map(w => document.fonts?.load(w + ' 40px "Bricolage Grotesque"').catch(() => {}))]).then(([a, b, c]) => { art.map = a; art.icon = b; art.blue = c; });

const poly = (x, p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); };
const slab = (x, p, c) => { poly(x, p); x.fillStyle = c; x.fill(); };
const put = (x, i, a, b, w) => { if (i) x.drawImage(i, a, b, w, w * i.height / i.width); };
const size = (x, t, w, s, max) => { do { x.font = `${w} ${s}px ${F}`; s -= 2; } while (x.measureText(t).width > max && s > 18); return s + 2; };
const text = (x, t, a, b, w, s, c, max = 960, al = 'left') => { const z = size(x, t, w, s, max); x.fillStyle = c; x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(t, a, b); return z; };
// Big words on one or two lines, standing on the line at b. Returns where their top is.
const big = (x, t, a, b, s, c, max, al = 'left', two = true) => {
  const p = t.split(/\s+/); let rows = [t];
  x.font = `800 ${s}px ${F}`;
  if (two && p.length > 1 && x.measureText(t).width > max) { let best = 1e9; for (let i = 1; i < p.length; i++) { const r = [p.slice(0, i).join(' '), p.slice(i).join(' ')], m = Math.max(...r.map(v => x.measureText(v).width)); if (m < best) { best = m; rows = r; } } }
  const z = Math.min(...rows.map(r => size(x, r, 800, s, max))); x.letterSpacing = -z * .025 + 'px'; x.font = `800 ${z}px ${F}`; x.fillStyle = c; x.textAlign = al; x.textBaseline = 'alphabetic';
  rows.forEach((r, i) => x.fillText(r, a, b - (rows.length - 1 - i) * z * .94)); x.letterSpacing = '0px'; return b - (rows.length - 1) * z * .94 - z * .76;
};
const wave = (x, y, amp, c, H) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(196, y, 344, y + amp, 540, y + amp); x.bezierCurveTo(736, y + amp, 884, y, 1080, y); x.lineTo(1080, H); x.lineTo(0, H); x.fill(); };
const shade = (x, y0, y1, H, c = '11,42,76', top = .94) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(.55, `rgba(${c},${top * .72})`); g.addColorStop(1, `rgba(${c},${top})`); x.fillStyle = g; x.fillRect(0, y0, 1080, H - y0); };
// The heart of the logo, whole, so the photo fills it
const HEART = [[14.6, 46.9], [30.8, 27.2], [62.2, 46.4], [93.6, 27.2], [109.8, 46.9], [62.2, 110.9]];
const leaf = (k, a, b) => { const p = new Path2D(); p.addPath(new Path2D(LEAF), new DOMMatrix([k, 0, 0, k, a, b])); return p; };

// hole: where the photo goes. clip: its shape. back is drawn before the photo, front after it.
export const designs = [
  { id: 'proud', title: 'Poster', size: [1080, 1350], hole: [0, 0, 1080, 1350], clip: x => { x.beginPath(); x.rect(0, 0, 1080, 1350); },
    front(x, o) { shade(x, 560, 1240, 1350); const g = x.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, 'rgba(11,42,76,.62)'); g.addColorStop(1, 'rgba(11,42,76,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 260);
      put(x, art.map, 60, 58, 350); const y = big(x, o.name || o.words, 60, 1168, 168, W, 960); if (o.name) text(x, o.words, 64, y - 34, 700, 50, A, 900);
      x.fillStyle = O; x.fillRect(64, 1212, 96, 8); text(x, vision.join(' ') + '.', 64, 1278, 500, 34, W, 950); } },
  { id: 'heart', title: 'Heart', size: [1080, 1350], hole: [102, 290, 876, 772],
    back(x) { x.fillStyle = B; x.fillRect(0, 0, 1080, 1350); slab(x, [[0, 0], [1080, 0], [0, 760]], '#17558c'); slab(x, [[1080, 520], [1080, 1350], [330, 1350]], N); },
    clip: x => poly(x, HEART.map(([a, b]) => [a * 9.2 - 32, b * 9.2 + 40])),
    front(x, o) { x.fillStyle = G; x.fill(leaf(9.2, -32, 34)); put(x, art.map, 60, 58, 350); big(x, o.name || o.words, 540, 1192, 130, W, 960, 'center', false); text(x, o.name ? o.words : 'Soul Revival Outreach', 540, 1250, 700, 46, A, 900, 'center'); text(x, vision.join(' ') + '.', 540, 1310, 500, 31, '#cfe5f2', 950, 'center'); } },
  { id: 'cut', title: 'Bold', size: [1080, 1350], hole: [0, 0, 1080, 1010], clip: x => poly(x, [[0, 0], [1080, 0], [1080, 760], [560, 1000], [0, 850]]),
    back(x) { x.fillStyle = O; x.fillRect(0, 0, 1080, 1350); },
    front(x, o) { slab(x, [[0, 850], [560, 1000], [0, 1120]], A); slab(x, [[1080, 760], [560, 1000], [1080, 1130]], '#d95a00');
      const g = x.createLinearGradient(0, 0, 0, 240); g.addColorStop(0, 'rgba(11,42,76,.6)'); g.addColorStop(1, 'rgba(11,42,76,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 240); put(x, art.map, 60, 58, 350);
      big(x, o.name || o.words, 60, 1186, 150, W, 960, 'left', false); text(x, o.name ? o.words : 'Soul Revival Outreach', 64, 1250, 700, 48, N, 950); text(x, vision.join(' ') + '.', 64, 1308, 500, 32, N, 950); } },
  { id: 'card', title: 'Clean', size: [1080, 1350], hole: [54, 54, 972, 850], clip: x => { x.beginPath(); x.roundRect(54, 54, 972, 850, 54); },
    back(x) { x.fillStyle = W; x.fillRect(0, 0, 1080, 1350); },
    front(x, o) { big(x, o.name || o.words, 58, 1044, 124, N, 964, 'left', false); if (o.name) text(x, o.words, 62, 1108, 700, 46, '#c95200', 950);
      x.fillStyle = '#d5e2ec'; x.fillRect(58, 1158, 964, 3); put(x, art.blue, 58, 1194, 222); vision.forEach((v, i) => text(x, v + (i ? '.' : ''), 1022, 1236 + i * 44, 500, 33, '#3b556d', 600, 'right')); } },
  { id: 'round', title: 'Round', size: [1080, 1080], round: true, hole: [40, 40, 1000, 1000], clip: x => { x.beginPath(); x.arc(540, 540, 486, 0, 7); },
    back(x) { x.fillStyle = B; x.fillRect(0, 0, 1080, 1080); },
    front(x, o) { x.save(); x.beginPath(); x.arc(540, 540, 486, 0, 7); x.clip(); slab(x, [[0, 700], [420, 784], [1080, 630], [1080, 1080], [0, 1080]], O); slab(x, [[0, 738], [420, 812], [1080, 672], [1080, 1080], [0, 1080]], N); x.restore();
      x.lineWidth = 22; x.lineCap = 'butt'; x.strokeStyle = O; x.beginPath(); x.arc(540, 540, 512, -.35, Math.PI * .98); x.stroke(); x.strokeStyle = W; x.beginPath(); x.arc(540, 540, 512, Math.PI * 1.02, Math.PI * 2 - .39); x.stroke();
      big(x, o.name || o.words, 540, 886, 96, W, 720, 'center', false); if (o.name) text(x, o.words, 540, 936, 700, 38, A, 560, 'center'); put(x, art.icon, 519, o.name ? 954 : 918, o.name ? 40 : 56); } },
  { id: 'sea', title: '2027', size: [1080, 1350], hole: [0, 0, 1080, 980], clip: x => { x.beginPath(); x.rect(0, 0, 1080, 980); },
    front(x, o) { const g = x.createLinearGradient(0, 0, 0, 240); g.addColorStop(0, 'rgba(11,42,76,.6)'); g.addColorStop(1, 'rgba(11,42,76,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 240); put(x, art.map, 60, 58, 350);
      wave(x, 740, 92, S, 1350); wave(x, 812, 60, B, 1350); wave(x, 852, 66, N, 1350);
      const y = big(x, 'God of Possibilities', 60, 1236, 140, W, 780); text(x, o.name ? o.name + ' and the' : 'My year with the', 64, y - 28, 700, 50, A, 950); text(x, '2027', 1020, 1236, 800, 84, O, 300, 'right'); text(x, vision.join(' ') + '.', 64, 1304, 500, 32, '#cfe5f2', 950); } },
  { id: 'event', title: 'I will be there', group: 'event', size: [1080, 1350], hole: [54, 190, 972, 720], clip: x => poly(x, [[54, 190], [1026, 190], [1026, 800], [900, 910], [54, 910]]),
    back(x) { x.fillStyle = N; x.fillRect(0, 0, 1080, 1350); slab(x, [[0, 640], [1080, 420], [1080, 1350], [0, 1350]], B); },
    front(x, o) { slab(x, [[1026, 800], [900, 910], [1026, 910]], O); put(x, art.map, 54, 54, 350); text(x, 'I will be there', 1022, 124, 700, 46, W, 480, 'right');
      const y = big(x, o.event, 50, 1186, 176, W, 980, 'left', false); text(x, o.name ? 'See ' + o.name + ' at the' : 'See you at the', 56, y - 26, 700, 50, A, 950);
      x.fillStyle = O; x.fillRect(56, 1230, 96, 8); text(x, vision.join(' ') + '.', 56, 1292, 500, 33, '#cfe5f2', 960); } }
];
const shape = (x, h) => { x.beginPath(); if (h.s == 'circle') x.ellipse(h.x + h.w / 2, h.y + h.h / 2, h.w / 2, h.h / 2, 0, 0, 7); else x.roundRect(h.x, h.y, h.w, h.h, h.s == 'round' ? Math.min(h.w, h.h) * .08 : 0); };
// Turns an uploaded frame into a design. set is where the photo and the name go.
export const custom = (f, pic) => { const s = typeof f.set == 'string' ? JSON.parse(f.set) : f.set, [w, h] = f.shape.split('x').map(Number), p = s.photo, n = s.name, plate = x => pic ? x.drawImage(pic, 0, 0, w, h) : (x.fillStyle = '#e4eef6', x.fillRect(0, 0, w, h));
  return { id: f.id, title: f.title, group: f.group, size: [w, h], hole: [p.x, p.y, p.w, p.h], custom: true, noName: !n.on, clip: x => p.behind ? (x.beginPath(), x.rect(p.x, p.y, p.w, p.h)) : shape(x, p),
    back: x => { if (p.behind) { x.fillStyle = W; x.fillRect(0, 0, w, h); } else plate(x); },
    front: (x, o) => { if (p.behind) plate(x); if (n.on && o.name) { const z = size(x, o.name, n.bold ? 800 : 500, n.size, n.w); x.font = `${n.bold ? 800 : 500} ${z}px ${F}`; x.fillStyle = n.color; x.textAlign = n.align; x.textBaseline = 'middle'; x.fillText(o.name, n.align == 'left' ? n.x : n.align == 'right' ? n.x + n.w : n.x + n.w / 2, n.y + n.size * .62); } } }; };
export const cover = (d, pic, zoom = 1) => Math.max(d.hole[2] / pic.width, d.hole[3] / pic.height) * zoom;
// o: { pic, name, words, event, zoom, ox, oy }. k makes it smaller, for the little pictures.
export const paint = (c, d, o, k = 1) => {
  const [w, h] = d.size, x = c.getContext('2d'), e = { words: words[0], event: events[0], ...o }; if (c.width != Math.round(w * k)) c.width = Math.round(w * k); if (c.height != Math.round(h * k)) c.height = Math.round(h * k);
  x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h); d.back?.(x, e);
  x.save(); const p = d.clip(x); p ? x.clip(p) : x.clip(); const [a, b, W1, H1] = d.hole;
  if (e.pic) { const z = cover(d, e.pic, e.zoom || 1); x.fillStyle = W; x.fillRect(a, b, W1, H1); x.imageSmoothingQuality = 'high'; x.drawImage(e.pic, a + W1 / 2 - e.pic.width * z / 2 + (e.ox || 0), b + H1 / 2 - e.pic.height * z / 2 + (e.oy || 0), e.pic.width * z, e.pic.height * z); } else { x.fillStyle = '#cfe5f2'; x.fillRect(a, b, W1, H1); }
  x.restore(); d.front?.(x, e);
};
