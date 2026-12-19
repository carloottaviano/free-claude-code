const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a)), ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const eo = x => 1 - Math.pow(1 - clamp(x), 3), eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const hash = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
const mixc = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
const IVORY = [243, 235, 221], NAVY = [27, 32, 46], INKD = [52, 41, 33], INKN = [236, 226, 206];
const GOLD = '#b8914a', GOLDL = '#e2c37f', SAGE = 'rgba(146,163,128,.55)', ROSE = 'rgba(214,168,156,.75)';
const circ = (x, y, r, n = 40, a0 = 0, a1 = Math.PI * 2, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [x + Math.cos(a) * r, y + Math.sin(a) * ry]; });
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
const slot = (p, i, n, spread = 1.6) => eo(clamp(p * (n + spread) - i, 0, spread) / spread);
function stroke(pts, { w = 3, color = INK, part = 1, alpha = 1, dash = null } = {}) {
  if (part <= 0 || pts.length < 2) return;
  let P = pts;
  if (part < 1) {
    let L = 0; const d = []; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); d.push(l); L += l; }
    let rem = L * part; const Q = [P[0]];
    for (let i = 1; i < P.length; i++) { if (rem >= d[i - 1]) { Q.push(P[i]); rem -= d[i - 1]; } else { const k = rem / d[i - 1]; Q.push([lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]); break; } }
    P = Q;
  }
  g.save(); g.globalAlpha *= alpha; g.lineWidth = w; g.strokeStyle = color; g.lineJoin = 'round'; g.lineCap = 'round'; if (dash) g.setLineDash(dash);
  g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore();
}
function fill(pts, color, alpha = 1) { if (alpha <= 0) return; g.save(); g.globalAlpha *= alpha; g.fillStyle = color; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.restore(); }
function dot(x, y, r, color, alpha = 1) { g.save(); g.globalAlpha *= alpha; g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); }
function glow(x, y, r, a, col = '255,200,110') { if (a <= 0) return; const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
function text(s, x, y, size, { font = 'Cormorant Garamond', weight = 500, italic = false, color = INK, alpha = 1, track = 0 } = {}) {
  g.save(); g.globalAlpha *= alpha; g.font = `${italic ? 'italic ' : ''}${weight} ${size}px "${font}"`; g.fillStyle = color; g.textAlign = 'center';
  if ('letterSpacing' in g) g.letterSpacing = track + 'px'; g.fillText(s, x, y); g.restore();
}
function cypress(x, y, h, p) {
  const P = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, r = Math.sin(a / 2); P.push([x + Math.sin(a) * h * .09 * (1 - Math.abs(Math.cos(a / 2)) * .2), y - h / 2 + Math.cos(a) * h / 2]); }
  fill(P, 'rgba(110,128,96,.55)', slot(p, 1, 2)); stroke(P, { w: 2.6, part: slot(p, 0, 2) });
  for (let i = 0; i < 6; i++) stroke([[x - h * .04, y - h * (.15 + i * .13)], [x + h * .03, y - h * (.2 + i * .13)]], { w: 1.6, part: slot(p, 1.5, 2), alpha: .6 });
}
function flowers(x, y, r, p, seed = 0) {
  for (let i = 0; i < 9; i++) {
    const a = hash(seed + i) * Math.PI * 2, d = hash(seed + i * 5) * r, q = slot(p, i, 9);
    dot(x + Math.cos(a) * d, y + Math.sin(a) * d * .7, (6 + hash(seed + i * 2) * 7) * q, i % 3 ? ROSE : SAGE);
  }
}
function couple(x, y, s, { walk = null, dance = 0, alpha = 1, kiss = 0 } = {}) {
  if (alpha <= 0) return;
  g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.scale(s, s);
  if (dance) g.rotate(Math.sin(dance) * .05);
  const ph = walk ?? 0, sw = walk == null ? 0 : Math.sin(ph);
  const lw = 3.2 / s * .9;
  // groom (left)
  g.save(); g.translate(-38 + 12 * kiss, 0); g.rotate(.09 * kiss);
  stroke([[-8, -86], [-10 - sw * 14, 0]], { w: 9, color: INK }); stroke([[8, -86], [10 + sw * 14, 0]], { w: 9, color: INK });
  fill([[-24, -175], [24, -175], [18, -84], [-18, -84]], INK);
  fill([[-4, -175], [4, -175], [0, -140]], NIGHT > .5 ? GOLDL : PAPER);
  dot(0, -196, 17, INK); stroke([[22, -160], [44, -118]], { w: 8, color: INK });
  g.restore();
  // bride (right)
  g.save(); g.translate(38 - 12 * kiss, 0); g.rotate(-.09 * kiss);
  const sway = sw * 6;
  const dress = [[-12, -150], [12, -150], [16, -110], [44 + sway, 0], [-44 + sway, 0], [-16, -110]];
  fill(dress, '#fbf7ef'); stroke([...dress, dress[0]], { w: lw, color: INK });
  stroke([[-14, -106], [14, -106]], { w: 2.4 / s, color: GOLD });
  fill([[-12, -150], [12, -150], [10, -176], [-10, -176]], '#fbf7ef'); stroke([[-12, -150], [-10, -176], [10, -176], [12, -150]], { w: lw, color: INK });
  dot(0, -192, 16, '#fbf7ef'); stroke(circ(0, -192, 16), { w: lw, color: INK });
  const veil = [[6, -206], [30 + sway, -150], [40 + sway * 1.5, -90], [18, -120], [4, -180]];
  fill(veil, 'rgba(255,255,255,.75)'); stroke(veil.slice(0, 3), { w: lw * .7, color: INK, alpha: .7 });
  stroke([[-14, -150], [-40, -118]], { w: 2.4 / s * 2, color: INK });   // arm to the groom
  flowers(-36, -112, 12, 1, 3);
  g.restore();
  if (kiss > .6) { const k = (kiss - .6) / .4; glow(0, -230, 160, .5 * k); for (let i = 0; i < 3; i++) { const yy = -250 - i * 40 - k * 30, xx = Math.sin(TT * 2 + i) * 18 + (i - 1) * 26, r = 9 - i * 2; g.save(); g.globalAlpha *= k * (1 - i * .25); g.fillStyle = '#e9707c'; g.beginPath(); g.moveTo(xx, yy + r); g.bezierCurveTo(xx - r * 2, yy - r * .4, xx - r * .6, yy - r * 1.8, xx, yy - r * .6); g.bezierCurveTo(xx + r * .6, yy - r * 1.8, xx + r * 2, yy - r * .4, xx, yy + r); g.fill(); g.restore(); } }
  g.restore();
}
function facade(p, lit = 0) {
  cypress(-440, GY, 560, slot(p, 0, 6)); cypress(440, GY, 520, slot(p, 0.5, 6));
  const body = [[-330, GY], [-330, 650], [0, 575], [330, 650], [330, GY]];
  fill(body, NIGHT > .5 ? 'rgba(70,64,60,.55)' : 'rgba(214,196,168,.45)', slot(p, 1, 6));
  if (lit > 0) { glow(0, 900, 520, .35 * lit); fill(body, 'rgba(226,170,90,.25)', lit); }
  stroke(body, { w: 3.4, part: slot(p, 1, 6) });
  stroke([[-350, 650], [0, 568], [350, 650]], { w: 3.4, part: slot(p, 1.5, 6) });
  for (let i = 0; i < 46; i++) { const x = (hash(i) - .5) * 600, y = 690 + hash(i * 3) * 480; if (Math.abs(x) < 120 && y > 800) continue; stroke([[x, y], [x + 18 + hash(i * 7) * 16, y]], { w: 1.6, part: slot(p, 2, 6), alpha: .55 }); }
  for (const wx of [-215, 215]) {
    const win = [[wx - 34, 820], [wx - 34, 740], ...circ(wx, 740, 34, 16, Math.PI, Math.PI * 2).slice(1), [wx + 34, 820], [wx - 34, 820]];
    if (lit > 0) fill(win, GOLDL, lit * .9);
    stroke(win, { w: 2.6, part: slot(p, 2.5, 6) }); stroke([[wx, 706], [wx, 820]], { w: 1.6, part: slot(p, 3, 6) }); stroke([[wx - 34, 770], [wx + 34, 770]], { w: 1.6, part: slot(p, 3, 6) });
  }
  // portal with pediment
  const door = rect(-70, 930, 140, GY - 930);
  if (lit > 0) fill(door, GOLDL, lit * .8);
  stroke(door, { w: 3, part: slot(p, 3, 6) });
  stroke([[0, 930], [0, GY]], { w: 2, part: slot(p, 3.5, 6) });
  stroke(rect(-95, 905, 190, GY - 905), { w: 2.4, part: slot(p, 3.5, 6) });
  const ped = [[-120, 905], [0, 835], [120, 905], [-120, 905]];
  fill(ped, 'rgba(184,145,74,.25)', slot(p, 4, 6)); stroke(ped, { w: 3, part: slot(p, 4, 6) });
  stroke([[-130, 912], [130, 912]], { w: 3, part: slot(p, 4.4, 6), color: GOLD });
}
function heart(x, y, r, col, a = 1) { if (a <= 0 || r <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = col; g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 2, y - r * .4, x - r * .6, y - r * 1.8, x, y - r * .6); g.bezierCurveTo(x + r * .6, y - r * 1.8, x + r * 2, y - r * .4, x, y + r); g.fill(); g.restore(); }
