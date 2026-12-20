
const cv = document.getElementById('c'), g = cv.getContext('2d'), W = 1080, H = 1920, CX = 540;
const CREAM = '#f1e8d8', GOLD = '#c9a464', GOLDL = '#e4c88f', INK = '#14100d';
const LOGO = new Image(); LOGO.src = 'logo_oro.png';
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), eo = k => 1 - Math.pow(1 - k, 3), eio = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const lerp = (a, b, k) => a + (b - a) * k;
const cub = (p0, p1, p2, p3, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [0, 1].map(j => v * v * v * p0[j] + 3 * v * v * u * p1[j] + 3 * v * u * u * p2[j] + u * u * u * p3[j]); });
// tapered ink stroke: width follows a bell from w0 to wm to w1
function taper(pts, w0, wm, w1, color, alpha = 1) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = i / (n - 1);
    const w = (u < .5 ? lerp(w0, wm, Math.sin(u * Math.PI)) : lerp(w1, wm, Math.sin(u * Math.PI))) / 2; L.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); R.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  g.save(); g.globalAlpha = alpha; g.fillStyle = color; g.beginPath(); [...L, ...R.reverse()].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.restore();
}
function txt(s, x, y, size, { font = 'Bodoni Moda', italic = false, weight = 400, color = CREAM, align = 'left', track = 0, alpha = 1 } = {}) {
  g.save(); g.globalAlpha = alpha; g.font = `${italic ? 'italic ' : ''}${weight} ${size}px "${font}"`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic';
  if (track) g.letterSpacing = track + 'px';
  if (italic && font === 'Bodoni Moda' && align === 'left' && s.endsWith(',')) { const b = s.slice(0, -1); g.fillText(b, x, y); const w = g.measureText(b).width; g.font = `400 ${size * 1.05}px "${font}"`; g.fillText(',', x + w + size * .02, y); }
  else g.fillText(s, x, y); g.restore();
}
function rule(x0, y, x1, color = GOLD, a = .7, w = 1) { g.save(); g.globalAlpha = a; g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.restore(); }
function paper() {
  const gr = g.createRadialGradient(CX, 820, 80, CX, 960, 1300); gr.addColorStop(0, '#2f2622'); gr.addColorStop(1, '#1a1411'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function finish() {   // print grain + vignette
  const v = g.createRadialGradient(CX, 900, 500, CX, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.42)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  if (!window.NZ) { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), id = x.createImageData(512, 512); for (let i = 0; i < id.data.length; i += 4) { const v = rnd() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } x.putImageData(id, 0, 0); window.NZ = g.createPattern(c, 'repeat'); }
  g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .07; g.fillStyle = window.NZ; g.translate((FR * 137) % 512, (FR * 211) % 512); g.fillRect(-512, -512, W + 1024, H + 1024); g.restore();
}
function goldDust(n, y0, y1, a = 1) { for (let i = 0; i < n; i++) { const x = rnd() * W, y = lerp(y0, y1, Math.pow(rnd(), 1.3)), r = .6 + rnd() * 1.8, al = (.25 + rnd() * .7) * a;
  g.save(); g.globalAlpha = al; g.fillStyle = rnd() < .3 ? '#fff3d6' : GOLDL; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (rnd() < .25) { g.globalAlpha = al * .35; g.fillRect(x - .5, y - 14 * r, 1, 14 * r); } g.restore(); } }
function furniture(left, right, foot, page) {
  txt(left, 90, 132, 20, { font: 'Jost', weight: 500, color: GOLD, track: 6 }); txt(right, W - 90, 132, 20, { font: 'Jost', weight: 400, color: GOLD, align: 'right', track: 6 }); rule(90, 156, W - 90, GOLD, .55);
  rule(90, H - 150, W - 90, GOLD, .55); txt(foot, 90, H - 112, 18, { font: 'Jost', weight: 500, color: GOLD, track: 5 }); txt(page, W - 90, H - 112, 18, { font: 'Jost', weight: 400, color: GOLD, align: 'right', track: 3 });
}
function stylus(x, y, ang, sc = 1, al = 1) { if (al <= 0) return; g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(ang); g.scale(sc, sc);
  g.strokeStyle = '#efe4d0'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -26); g.stroke();
  const gr = g.createLinearGradient(-6, 0, 6, 0); gr.addColorStop(0, '#6e5228'); gr.addColorStop(.35, '#e9cf96'); gr.addColorStop(.5, '#fff1cf'); gr.addColorStop(.7, '#b58d4f'); gr.addColorStop(1, '#5e4520');
  g.fillStyle = gr; g.beginPath(); g.moveTo(-1.4, -26); g.lineTo(-3.8, -70); g.lineTo(-4.8, -420); g.quadraticCurveTo(0, -440, 4.8, -420); g.lineTo(3.8, -70); g.lineTo(1.4, -26); g.closePath(); g.fill();
  g.fillStyle = INK; g.fillRect(-4.6, -110, 9.2, 26); g.fillStyle = GOLDL; g.fillRect(-4.8, -112, 9.6, 2); g.fillRect(-4.8, -86, 9.6, 2); g.restore();
  const gl = g.createRadialGradient(x, y, 0, x, y, 30); gl.addColorStop(0, 'rgba(255,240,205,.8)'); gl.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); }

// ---------- fashion-illustration eye + brow (fine ink, no fills) ----------
function eyeArt(ox, oy, s, closed = false, part = 1) {
  const P = ([x, y]) => [ox + x * s, oy + y * s];
  const cb = (a, b, c, d, n) => cub(P(a), P(b), P(c), P(d), n);
  const upper = closed ? cb([-320, 30], [-200, 110], [160, 120], [330, -10], 80) : cb([-320, 30], [-180, -150], [140, -170], [330, -10], 80);
  const lower = cb([-300, 42], [-150, 140], [160, 130], [318, 2], 80);
  if (!closed) {
    // iris + pupil clipped to the almond
    g.save(); g.beginPath(); [...upper, ...lower.slice().reverse()].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip();
    const C = P([10, 20]), r = 122 * s;
    g.strokeStyle = CREAM; g.globalAlpha = .9; g.lineWidth = 2.2 * s; g.beginPath(); g.arc(C[0], C[1], r, 0, 7); g.stroke();
    for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2 + rnd() * .05, r0 = r * (.42 + rnd() * .08), r1 = r * (.86 + rnd() * .12); g.globalAlpha = .22 + rnd() * .25; g.strokeStyle = i % 5 ? CREAM : GOLD; g.lineWidth = .9 * s;
      g.beginPath(); g.moveTo(C[0] + Math.cos(a) * r0, C[1] + Math.sin(a) * r0); g.lineTo(C[0] + Math.cos(a) * r1, C[1] + Math.sin(a) * r1); g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = INK; g.beginPath(); g.arc(C[0], C[1], r * .38, 0, 7); g.fill();
    // reflected window of light (home), tiny gold panes
    g.fillStyle = GOLDL; g.globalAlpha = .85; const wx = C[0] + r * .28, wy = C[1] - r * .42, ww = 16 * s, wh = 22 * s; g.fillRect(wx, wy, ww / 2 - 1, wh / 2 - 1); g.fillRect(wx + ww / 2 + 1, wy, ww / 2 - 1, wh / 2 - 1); g.fillRect(wx, wy + wh / 2 + 1, ww / 2 - 1, wh / 2 - 1); g.fillRect(wx + ww / 2 + 1, wy + wh / 2 + 1, ww / 2 - 1, wh / 2 - 1);
    g.restore();
    taper(lower, .5 * s, 2.4 * s, .5 * s, CREAM, .75);
    taper(cb([-250, -150], [-120, -290], [170, -290], [310, -120], 60), .5 * s, 2 * s, .3 * s, CREAM, .45);   // crease
  }
  taper(upper, 1.2 * s, 7 * s, 3 * s, CREAM);
  // kohl: fine gold line on the lid with a lifted wing
  const k = upper.slice(Math.floor(upper.length * .25)); taper([...k, P([400, -75])], .4 * s, 4 * s, .3 * s, GOLD, .95);
  // lashes: tapered curls
  for (let i = 0; i < 26; i++) { const u = .1 + i / 26 * .86, b = upper[Math.round(u * (upper.length - 1))], len = (closed ? 55 : 70 + 40 * Math.sin(u * Math.PI)) * s * (.85 + rnd() * .3), dir = closed ? 1 : -1, out = (u - .35) * 1.2;
    const e = [b[0] + out * len * .9, b[1] + dir * len], m = [b[0] + out * len * .2 + 6 * s, b[1] + dir * len * .7];
    taper(cub(b, m, m, e, 14), 2.4 * s, 1.6 * s, .2 * s, CREAM, .9); }
}
function browArt(ox, oy, s, part = 1, pen) {
  const P = ([x, y]) => [ox + x * s, oy + y * s];
  const base = cub(P([-330, 40]), P([-120, -40]), P([150, -70]), P([360, 10]), 100), N = 78; let last = null;
  for (let i = 0; i < Math.round(N * part); i++) { const u = i / (N - 1), b = base[Math.round(u * 100)], ang = lerp(-1.45, -.25, Math.pow(u, .8)) + (rnd() - .5) * .18, len = lerp(62, 34, u) * s * (.8 + rnd() * .4);
    const lift = u < .5 ? lerp(0, -28, u * 2) : lerp(-28, -4, (u - .5) * 2), b2 = [b[0] + (rnd() - .5) * 8 * s, b[1] + lift * s + (rnd() - .5) * 10 * s], e = [b2[0] + Math.cos(ang) * len, b2[1] + Math.sin(ang) * len];
    const m = [(b2[0] + e[0]) / 2 + Math.sin(ang) * 6 * s, (b2[1] + e[1]) / 2 - Math.cos(ang) * 6 * s];
    taper(cub(b2, m, m, e, 10), 1.8 * s, 1.4 * s, .2 * s, i % 4 ? GOLDL : CREAM, .92); last = e; }
  return last;
}
function lipsArt(ox, oy, s) {
  const P = ([x, y]) => [ox + x * s, oy + y * s];
  const up = [...cub(P([-120, 10]), P([-70, -30]), P([-30, -44]), P([0, -22]), 30), ...cub(P([0, -22]), P([30, -44]), P([70, -30]), P([120, 10]), 30)];
  const lo = cub(P([-120, 10]), P([-60, 70]), P([60, 70]), P([120, 10]), 40), mid = cub(P([-112, 10]), P([-40, 22]), P([40, 22]), P([112, 10]), 40);
  g.save(); g.globalAlpha = .5; g.fillStyle = '#b8786e'; g.beginPath(); [...up, ...lo.slice().reverse()].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); g.restore();
  g.save(); g.globalAlpha = .35; g.fillStyle = '#f3d2c0'; g.beginPath(); g.ellipse(ox + 20 * s, oy + 38 * s, 34 * s, 7 * s, -.1, 0, 7); g.fill(); g.restore();
  taper(up, .5, 3, .5, CREAM); taper(lo, .5, 2.4, .5, CREAM, .85); taper(mid, .5, 2.8, .5, CREAM);
}
// ---------- ribbon + bow ----------
function band(path, w, a = 1) {   // satin ribbon: band with a light streak
  const n = path.length, L = [], R = [];
  for (let i = 0; i < n; i++) { const p0 = path[Math.max(0, i - 1)], p1 = path[Math.min(n - 1, i + 1)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, tw = w * (.55 + .45 * Math.abs(Math.cos(i / n * Math.PI * 3)));
    L.push([path[i][0] - dy / l * tw / 2, path[i][1] + dx / l * tw / 2]); R.push([path[i][0] + dy / l * tw / 2, path[i][1] - dx / l * tw / 2]); }
  const gr = g.createLinearGradient(0, path[0][1] - 300, 0, path[n - 1][1] + 300); gr.addColorStop(0, '#8a6a32'); gr.addColorStop(.45, '#e9cf96'); gr.addColorStop(.6, '#b58d4f'); gr.addColorStop(1, '#7a5a2a');
  g.save(); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); [...L, ...R.reverse()].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
  g.globalAlpha = a * .5; g.strokeStyle = '#fff4d8'; g.lineWidth = 1; g.beginPath(); path.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore();
}
function bow(x, y, s) {
  band(cub([x, y], [x - 150 * s, y - 120 * s], [x - 230 * s, y + 20 * s], [x, y], 60), 26 * s);
  band(cub([x, y], [x + 150 * s, y - 120 * s], [x + 230 * s, y + 20 * s], [x, y], 60), 26 * s);
  band(cub([x, y], [x - 30 * s, y + 90 * s], [x - 110 * s, y + 150 * s], [x - 150 * s, y + 250 * s], 50), 22 * s);
  band(cub([x, y], [x + 40 * s, y + 80 * s], [x + 90 * s, y + 170 * s], [x + 170 * s, y + 230 * s], 50), 22 * s);
  g.save(); const gr = g.createRadialGradient(x - 4, y - 4, 2, x, y, 22 * s); gr.addColorStop(0, '#fff1cf'); gr.addColorStop(1, '#a37b3e'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, 20 * s, 16 * s, 0, 0, 7); g.fill(); g.restore();
}
function icon(kind, x, y) { g.save(); g.strokeStyle = GOLDL; g.lineWidth = 1.4; g.globalAlpha = .9; g.beginPath(); g.arc(x, y, 26, 0, 7); g.stroke(); g.beginPath();
  if (kind === 'dm') { g.moveTo(x - 11, y); g.lineTo(x + 11, y - 9); g.lineTo(x + 4, y + 11); g.lineTo(x - 1, y + 3); g.closePath(); g.moveTo(x - 1, y + 3); g.lineTo(x + 11, y - 9); }
  if (kind === 'wa') { g.arc(x, y - 1, 10, 2.4, 2.4 + 5.7); g.moveTo(x - 7, y + 7); g.lineTo(x - 11, y + 11); g.lineTo(x - 3, y + 9); }
  if (kind === 'tel') { g.moveTo(x - 7, y - 9); g.quadraticCurveTo(x - 10, y + 6, x + 8, y + 9); g.moveTo(x - 9, y - 9); g.lineTo(x - 4, y - 9); g.moveTo(x + 8, y + 4); g.lineTo(x + 8, y + 10); }
  g.stroke(); g.restore(); }

