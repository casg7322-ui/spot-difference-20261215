// Echo & Odd — six hand-drawn dioramas, painted with canvas paths.
// Every scene is a function draw(ctx, alt, t): `alt` is the set of difference
// ids that are "odd" in this panel (empty for the Echo panel, full for Odd).
// Seeded randomness keeps both panels pixel-identical except for the diffs.

export const W = 760, H = 570;
const INK = 'rgba(43,33,53,0.55)';

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function shape(c, fill, lw = 2.4) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); }
}
function circ(c, x, y, r, fill, lw) { c.beginPath(); c.arc(x, y, r, 0, 7); shape(c, fill, lw); }
function ell(c, x, y, rx, ry, fill, lw, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); shape(c, fill, lw); }
function rr(c, x, y, w, h, r, fill, lw) {
  c.beginPath(); c.roundRect(x, y, w, h, r); shape(c, fill, lw);
}
function poly(c, pts, fill, lw) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); shape(c, fill, lw);
}
function line(c, x0, y0, x1, y1, col, lw = 3) {
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
  c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.stroke();
}
function curve(c, x0, y0, cx, cy, x1, y1, col, lw = 3) {
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1);
  c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.stroke();
}
function star4(c, x, y, r, fill) {
  poly(c, [[x, y - r], [x + r * .28, y - r * .28], [x + r, y], [x + r * .28, y + r * .28],
           [x, y + r], [x - r * .28, y + r * .28], [x - r, y], [x - r * .28, y - r * .28]], fill, 1.6);
}
function cloud(c, x, y, s, fill = 'rgba(255,255,255,0.92)') {
  ell(c, x, y, 44 * s, 20 * s, fill, 0); ell(c, x - 30 * s, y + 6 * s, 30 * s, 15 * s, fill, 0);
  ell(c, x + 32 * s, y + 6 * s, 32 * s, 16 * s, fill, 0); ell(c, x + 2 * s, y - 12 * s, 30 * s, 18 * s, fill, 0);
}
function bird(c, x, y, s, col = '#2b2135') {
  curve(c, x - 11 * s, y, x - 4 * s, y - 7 * s, x, y, col, 2.6 * s);
  curve(c, x, y, x + 4 * s, y - 7 * s, x + 11 * s, y, col, 2.6 * s);
}
function flower(c, x, y, s, petal, centre = '#ffd23e') {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ell(c, x + Math.cos(a) * 6 * s, y + Math.sin(a) * 6 * s, 5.4 * s, 4 * s, petal, 1.4, a);
  }
  circ(c, x, y, 3.6 * s, centre, 1.2);
}
function grassTuft(c, x, y, s, col) {
  for (const dx of [-6, -2, 2, 6]) curve(c, x + dx * s, y, x + dx * 1.7 * s, y - 9 * s, x + dx * 2.1 * s, y - 15 * s, col, 2.2 * s);
}
function person(c, x, y, s, shirt, pants, skin = '#f2b98a', hair = '#3a2a20') {
  line(c, x - 4 * s, y - 26 * s, x - 6 * s, y, pants, 7 * s);            // legs
  line(c, x + 4 * s, y - 26 * s, x + 7 * s, y, pants, 7 * s);
  rr(c, x - 10 * s, y - 52 * s, 20 * s, 30 * s, 8 * s, shirt);           // torso
  line(c, x - 9 * s, y - 46 * s, x - 18 * s, y - 28 * s, shirt, 6.5 * s); // arms
  line(c, x + 9 * s, y - 46 * s, x + 18 * s, y - 30 * s, shirt, 6.5 * s);
  circ(c, x, y - 62 * s, 10.5 * s, skin);                                 // head
  c.beginPath(); c.arc(x, y - 64 * s, 10.5 * s, Math.PI * 1.02, Math.PI * 1.98); shape(c, hair, 1.6);
  circ(c, x - 3.5 * s, y - 61 * s, 1.4 * s, '#2b2135', 0);
  circ(c, x + 3.5 * s, y - 61 * s, 1.4 * s, '#2b2135', 0);
  c.beginPath(); c.arc(x, y - 58 * s, 4 * s, 0.25, Math.PI - 0.25);
  c.strokeStyle = '#2b2135'; c.lineWidth = 1.7 * s; c.stroke();
}
function pine(c, x, y, s, leaf = '#1e6e5a', snow = false) {
  rr(c, x - 4 * s, y - 18 * s, 8 * s, 20 * s, 3 * s, '#6b4630');
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s, top = y - (96 - i * 26) * s, bot = y - (30 + i * 24) * s;
    poly(c, [[x - w / 2, bot], [x, top], [x + w / 2, bot]], leaf);
    if (snow) poly(c, [[x - w * .3, bot - 14 * s], [x, top + 4 * s], [x + w * .3, bot - 14 * s],
                        [x + w * .12, bot - 9 * s], [x, bot - 15 * s], [x - w * .12, bot - 9 * s]], '#f4f9ff', 1.4);
  }
}
function roundTree(c, x, y, s, leaf = '#2e9e62', fruit = null) {
  curve(c, x, y, x - 3 * s, y - 34 * s, x - 8 * s, y - 52 * s, '#6b4630', 9 * s);
  curve(c, x - 4 * s, y - 30 * s, x + 14 * s, y - 44 * s, x + 22 * s, y - 58 * s, '#6b4630', 6 * s);
  circ(c, x - 24 * s, y - 66 * s, 27 * s, leaf); circ(c, x + 24 * s, y - 70 * s, 29 * s, leaf);
  circ(c, x, y - 92 * s, 33 * s, leaf); circ(c, x - 8 * s, y - 74 * s, 26 * s, leaf, 0);
  if (fruit) { const r = rng(x * 7 + y); for (let i = 0; i < 9; i++)
    circ(c, x + (r() - .5) * 74 * s, y - (58 + r() * 52) * s, 4.4 * s, fruit, 1.2); }
}
function house(c, x, y, w, h, wall, roof, opts = {}) {
  rr(c, x, y - h, w, h, 4, wall);
  poly(c, [[x - 10, y - h + 4], [x + w / 2, y - h - h * .52], [x + w + 10, y - h + 4]], roof);
  if (opts.tiles) { c.save(); c.beginPath();
    c.moveTo(x - 10, y - h + 4); c.lineTo(x + w / 2, y - h - h * .52); c.lineTo(x + w + 10, y - h + 4);
    c.closePath(); c.clip();
    for (let i = 0; i < 5; i++) curve(c, x - 12, y - h - i * h * .11 + 8, x + w / 2, y - h - i * h * .11 - 6,
      x + w + 12, y - h - i * h * .11 + 8, 'rgba(43,33,53,0.28)', 2.4);
    c.restore(); }
  const dw = w * .24;
  rr(c, x + w / 2 - dw / 2, y - h * .52, dw, h * .52, 7, opts.door || '#7a4a2b');
  circ(c, x + w / 2 + dw * .28, y - h * .27, 3, '#ffd23e', 1.2);
  for (const wx of [x + w * .13, x + w * .68]) {
    rr(c, wx, y - h * .78, w * .19, h * .3, 4, opts.glass || '#bfe9f5');
    line(c, wx + w * .095, y - h * .78, wx + w * .095, y - h * .48, INK, 2);
    line(c, wx, y - h * .63, wx + w * .19, y - h * .63, INK, 2);
  }
}
function signBoard(c, x, y, w, text, bg = '#fff3d6', fg = '#2b2135', size = 21) {
  line(c, x + w / 2, y + 24, x + w / 2, y + 58, '#6b4630', 7);
  rr(c, x, y - 24, w, 48, 9, bg, 3);
  c.fillStyle = fg; c.font = `800 ${size}px "Trebuchet MS",sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, x + w / 2, y + 1);
}
function grain(c, seed, n = 650, col = 'rgba(43,33,53,0.07)') {
  const r = rng(seed); c.fillStyle = col;
  for (let i = 0; i < n; i++) c.fillRect(r() * W, r() * H, 2.2, 2.2);
}
function vignette(c) {
  const g = c.createRadialGradient(W / 2, H / 2, H * .52, W / 2, H / 2, H * .98);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,18,44,0.20)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function kite(c, x, y, s, body, pattern, tailCol) {
  line(c, x, y + 34 * s, x - 26 * s, y + 118 * s, 'rgba(43,33,53,0.5)', 1.8);
  for (let i = 0; i < 5; i++) {
    const tx = x - 5 * s - i * 5.2 * s, ty = y + (48 + i * 16) * s;
    poly(c, [[tx, ty], [tx - 9 * s, ty - 5 * s], [tx - 9 * s, ty + 5 * s]], i % 2 ? tailCol : '#fff3d6', 1.4);
    poly(c, [[tx, ty], [tx + 9 * s, ty - 5 * s], [tx + 9 * s, ty + 5 * s]], i % 2 ? '#fff3d6' : tailCol, 1.4);
  }
  c.save();
  c.beginPath(); c.moveTo(x, y - 40 * s); c.lineTo(x + 30 * s, y); c.lineTo(x, y + 42 * s); c.lineTo(x - 30 * s, y);
  c.closePath(); c.clip();
  c.fillStyle = body; c.fillRect(x - 32 * s, y - 42 * s, 64 * s, 86 * s);
  if (pattern === 'stripes') { c.fillStyle = '#fff3d6';
    for (let i = -2; i < 3; i++) c.fillRect(x - 32 * s, y + i * 17 * s - 4 * s, 64 * s, 8 * s); }
  if (pattern === 'dots') { c.fillStyle = '#fff3d6';
    for (let i = 0; i < 14; i++) { c.beginPath();
      c.arc(x + ((i * 37) % 46 - 23) * s, y + ((i * 23) % 66 - 33) * s, 5 * s, 0, 7); c.fill(); } }
  if (pattern === 'cross') { c.strokeStyle = '#fff3d6'; c.lineWidth = 7 * s;
    c.beginPath(); c.moveTo(x - 30 * s, y); c.lineTo(x + 30 * s, y);
    c.moveTo(x, y - 40 * s); c.lineTo(x, y + 42 * s); c.stroke(); }
  c.restore();
  poly(c, [[x, y - 40 * s], [x + 30 * s, y], [x, y + 42 * s], [x - 30 * s, y]], null, 2.6);
  line(c, x - 30 * s, y, x + 30 * s, y, INK, 1.8); line(c, x, y - 40 * s, x, y + 42 * s, INK, 1.8);
}

/* ================= 1 · Kite Terraces ================= */
function drawTerraces(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#7fd4e8'], [.45, '#b8ecd9'], [1, '#e9f7cf']]);
  c.fillRect(0, 0, W, H);
  // sun (diff: shades)
  const sx = 648, sy = 84;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2;
    line(c, sx + Math.cos(a) * 46, sy + Math.sin(a) * 46, sx + Math.cos(a) * 60, sy + Math.sin(a) * 60, '#f5a921', 6); }
  circ(c, sx, sy, 42, '#ffd23e', 3);
  if (alt.has('sun')) {
    rr(c, sx - 34, sy - 14, 30, 20, 8, '#2b2135', 2); rr(c, sx + 4, sy - 14, 30, 20, 8, '#2b2135', 2);
    line(c, sx - 4, sy - 6, sx + 4, sy - 6, '#2b2135', 5);
  } else {
    circ(c, sx - 13, sy - 6, 4.4, '#2b2135', 0); circ(c, sx + 13, sy - 6, 4.4, '#2b2135', 0);
    ell(c, sx - 24, sy + 8, 7, 4.6, 'rgba(255,122,89,0.75)', 0); ell(c, sx + 24, sy + 8, 7, 4.6, 'rgba(255,122,89,0.75)', 0);
  }
  c.beginPath(); c.arc(sx, sy + 4, 15, 0.3, Math.PI - 0.3);
  c.strokeStyle = '#2b2135'; c.lineWidth = 3.4; c.stroke();
  cloud(c, 130, 66, 1); cloud(c, 400, 48, .72); cloud(c, 545, 128, .6, 'rgba(255,255,255,0.8)');
  // volcano + far hills
  poly(c, [[250, 252], [368, 118], [408, 118], [520, 252]], '#5d8a7a');
  poly(c, [[368, 118], [408, 118], [424, 148], [398, 138], [382, 150], [356, 140]], '#f4f9ff', 1.8);
  curve(c, 388, 118, 378, 88, 396, 66, 'rgba(255,255,255,0.85)', 9);
  curve(c, 392, 96, 404, 76, 420, 62, 'rgba(255,255,255,0.6)', 7);
  ell(c, 60, 268, 220, 62, '#79bd8b', 0); ell(c, 720, 262, 210, 66, '#6db381', 0);
  // terraced paddies
  const bands = [
    [238, '#a8dd8e', '#cdeeb0'], [286, '#8fd07e', '#b7e49b'], [338, '#74c06e', '#9fd68a'],
    [396, '#5cab5f', '#87c478'], [460, '#479854', '#6fb368'], [570, '#35834a', '#579c5c']];
  let prevY = 208;
  bands.forEach(([y, dark, lite], bi) => {
    c.beginPath(); c.moveTo(0, prevY);
    for (let x = 0; x <= W; x += 95) c.quadraticCurveTo(x + 47, prevY + ((x / 95 + bi) % 2 ? 13 : -7), x + 95, prevY + 4);
    c.lineTo(W, y); c.lineTo(0, y); c.closePath();
    c.fillStyle = grad(c, 0, prevY, 0, y, [[0, lite], [1, dark]]); c.fill();
    c.strokeStyle = 'rgba(43,33,53,0.35)'; c.lineWidth = 2.6; c.stroke();
    // water glints + seedling rows
    const r = rng(40 + bi);
    c.strokeStyle = 'rgba(210,245,255,0.75)'; c.lineWidth = 3;
    for (let i = 0; i < 7; i++) { const gx = 30 + r() * 690, gy = prevY + 16 + r() * (y - prevY - 26);
      c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + 26 + r() * 30, gy); c.stroke(); }
    for (let i = 0; i < 26; i++) grassTuft(c, 16 + r() * 728, prevY + 24 + r() * (y - prevY - 22), .62, 'rgba(24,92,46,0.8)');
    prevY = y;
  });
  // winding path
  c.beginPath(); c.moveTo(330, 570); c.quadraticCurveTo(360, 470, 318, 392);
  c.quadraticCurveTo(286, 330, 352, 262); c.lineTo(392, 262);
  c.quadraticCurveTo(336, 336, 366, 398); c.quadraticCurveTo(404, 478, 392, 570); c.closePath();
  shape(c, '#ecd9a8', 2.4);
  const rp = rng(9); for (let i = 0; i < 16; i++)
    ell(c, 322 + rp() * 62, 282 + rp() * 272, 7 + rp() * 6, 4.5, '#d9c08a', 1.4);
  // huts (diff: middle roof colour)
  house(c, 66, 352, 104, 74, '#ffe3b3', '#c65b39', { tiles: true });
  house(c, 560, 368, 118, 84, '#fff0cd', alt.has('roof') ? '#7b4fa6' : '#17877b', { tiles: true, door: '#5d3a6e' });
  house(c, 150, 452, 92, 64, '#ffd9a0', '#a34a72', { tiles: true });
  // palms + fruit tree
  for (const [px, py, s] of [[196, 356, 1], [520, 340, .85], [706, 452, 1.05]]) {
    curve(c, px, py, px + 8 * s, py - 52 * s, px + 20 * s, py - 88 * s, '#7a5230', 8 * s);
    for (let i = 0; i < 6; i++) { const a = Math.PI * (0.08 + i * .17);
      curve(c, px + 20 * s, py - 88 * s, px + 20 * s + Math.cos(a) * 42 * s, py - 88 * s - Math.sin(a) * 34 * s,
        px + 20 * s + Math.cos(a) * 66 * s, py - 74 * s - Math.sin(a) * 22 * s, '#1e8a5a', 5.5 * s); }
    circ(c, px + 14 * s, py - 82 * s, 6 * s, '#8a5a2b', 1.6); circ(c, px + 27 * s, py - 80 * s, 6 * s, '#8a5a2b', 1.6);
  }
  roundTree(c, 96, 512, 1.05, '#2e9e62', '#ff8a3d');
  roundTree(c, 668, 540, .9, '#35a86b', '#ff5e7a');
  // kites (diffs: big kite pattern, small kite tail colour)
  kite(c, 152, 138, 1.25, '#ff5e5e', alt.has('kite') ? 'dots' : 'stripes', '#17877b');
  kite(c, 478, 108, .92, '#7b4fa6', 'cross', '#f5b921');
  kite(c, 300, 176, .66, '#17b8a6', 'dots', alt.has('tail') ? '#ff5e5e' : '#f5b921');
  line(c, 152, 190, 238, 392, 'rgba(43,33,53,0.45)', 1.6);
  line(c, 478, 146, 452, 330, 'rgba(43,33,53,0.45)', 1.6);
  // birds (diff: one extra / missing)
  bird(c, 250, 84, 1); bird(c, 292, 66, .8); bird(c, 332, 92, .9);
  if (!alt.has('bird')) bird(c, 210, 108, .75);
  bird(c, 560, 66, .85);
  // farmers (diff: hat vs cap + shirt)
  person(c, 452, 436, 1.02, alt.has('farmer') ? '#ff8a3d' : '#17b8a6', '#33526e');
  if (alt.has('farmer')) { c.beginPath(); c.arc(452, 436 - 66, 12, Math.PI, 0); shape(c, '#ff5e5e', 2);
    rr(c, 452, 436 - 70, 20, 6, 3, '#ff5e5e', 2); }
  else poly(c, [[452 - 24, 436 - 64], [452, 436 - 86], [452 + 24, 436 - 64]], '#f2d06b');
  person(c, 238, 402, .9, '#ff6b5e', '#4a3a6e');
  poly(c, [[238 - 21, 402 - 57], [238, 402 - 77], [238 + 21, 402 - 57]], '#f2d06b');
  person(c, 612, 478, .95, '#f5b921', '#7a3a4a', '#c97e4e', '#1e1410');
  // water buffalo (diff: bell + flower)
  const bx = 486, by = 524;
  ell(c, bx, by - 34, 56, 32, '#7d8aa0'); ell(c, bx - 58, by - 48, 24, 20, '#6d7a90');
  ell(c, bx - 76, by - 38, 13, 10, '#93a2b8');
  curve(c, bx - 66, by - 64, bx - 88, by - 82, bx - 70, by - 92, '#e8dcc0', 7);
  curve(c, bx - 48, by - 66, bx - 34, by - 86, bx - 48, by - 94, '#e8dcc0', 7);
  circ(c, bx - 62, by - 52, 3.6, '#2b2135', 0);
  for (const lx of [-38, -14, 22, 42]) rr(c, bx + lx, by - 22, 13, 24, 5, '#6d7a90');
  curve(c, bx + 54, by - 44, bx + 72, by - 20, bx + 64, by + 6, '#5d6a80', 6);
  ell(c, bx + 64, by + 10, 6, 11, '#4a5568');
  if (alt.has('buffalo')) { circ(c, bx - 44, by - 26, 9, '#ffd23e', 2.2); flower(c, bx - 58, by - 74, 1, '#ff8fb3'); }
  // harvest sign (diff: number)
  signBoard(c, 268, 500, 118, alt.has('sign') ? 'PANEN 9' : 'PANEN 7');
  // mango basket (diff: fruit colour)
  const kx = 150, ky = 540;
  for (let i = 0; i < 6; i++) circ(c, kx - 26 + (i % 3) * 26, ky - 26 - Math.floor(i / 3) * 18, 14,
    alt.has('basket') ? '#8fd07e' : '#ffb03d');
  poly(c, [[kx - 44, ky - 18], [kx + 44, ky - 18], [kx + 34, ky + 22], [kx - 34, ky + 22]], '#b07a3f');
  for (let i = 0; i < 4; i++) line(c, kx - 42 + i * 4, ky - 6 + i * 9, kx + 42 - i * 4, ky - 6 + i * 9, 'rgba(90,55,20,0.55)', 3);
  // lotus pond corner (diff: lotus colour)
  ell(c, 700, 392, 52, 17, '#8fd8e8'); ell(c, 676, 388, 15, 7, '#2e9e62'); ell(c, 722, 396, 13, 6, '#2e9e62');
  flower(c, 700, 384, 1.15, alt.has('lotus') ? '#ffffff' : '#ff8fb3');
  // foreground flowers + fence
  const rf = rng(31);
  for (let i = 0; i < 22; i++) flower(c, 18 + rf() * 724, 520 + rf() * 40, .8, ['#ff8fb3', '#ffd23e', '#ffffff', '#ff6b5e'][i % 4]);
  for (let i = 0; i < 6; i++) { rr(c, 24 + i * 34, 470, 9, 40, 3, '#8a5a2b'); }
  line(c, 20, 482, 210, 482, '#8a5a2b', 6); line(c, 20, 498, 210, 498, '#8a5a2b', 6);
  grain(c, 101); vignette(c);
}

/* ================= 2 · Coral Tram Depot ================= */
function fish(c, x, y, s, col, flip = 1) {
  c.save(); c.translate(x, y); c.scale(flip * s, s);
  ell(c, 0, 0, 22, 12, col);
  poly(c, [[-18, 0], [-34, -13], [-34, 13]], col);
  poly(c, [[-2, -11], [8, -20], [12, -9]], col, 1.8);
  circ(c, 12, -3, 3, '#ffffff', 1.2); circ(c, 13, -3, 1.7, '#2b2135', 0);
  curve(c, 4, -10, 0, 0, 4, 10, 'rgba(43,33,53,0.4)', 2.4);
  c.restore();
}
function jelly(c, x, y, s, col, spots) {
  c.beginPath(); c.arc(x, y, 30 * s, Math.PI, 0);
  c.quadraticCurveTo(x + 16 * s, y + 12 * s, x, y + 8 * s);
  c.quadraticCurveTo(x - 16 * s, y + 12 * s, x - 30 * s, y);
  c.closePath(); shape(c, col, 2.4);
  if (spots) for (const [dx, dy] of [[-14, -14], [2, -22], [15, -11], [-4, -8]])
    circ(c, x + dx * s, y + dy * s, 4.6 * s, 'rgba(255,255,255,0.85)', 0);
  for (let i = -2; i <= 2; i++)
    curve(c, x + i * 11 * s, y + 9 * s, x + (i * 13 + 6) * s, y + 34 * s, x + i * 10 * s, y + 58 * s, col, 4.4 * s);
  circ(c, x - 8 * s, y - 8 * s, 2.6 * s, '#2b2135', 0); circ(c, x + 8 * s, y - 8 * s, 2.6 * s, '#2b2135', 0);
}
function drawCoral(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#1b7fa8'], [.5, '#14608c'], [1, '#0d4066']]);
  c.fillRect(0, 0, W, H);
  // god rays
  c.save(); c.globalAlpha = .16; c.fillStyle = '#c8f4ff';
  for (const [x, w] of [[90, 70], [300, 46], [520, 84], [680, 40]]) {
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w + 130, H); c.lineTo(x + 60, H);
    c.closePath(); c.fill(); }
  c.restore();
  ell(c, 120, 300, 260, 150, 'rgba(10,50,80,0.45)', 0);
  ell(c, 700, 260, 240, 170, 'rgba(10,50,80,0.4)', 0);
  // bubbles + plankton
  const rb = rng(55);
  for (let i = 0; i < 46; i++) { const x = rb() * W, y = rb() * 460, r = 2 + rb() * 6;
    c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = 'rgba(210,245,255,0.55)'; c.lineWidth = 1.6; c.stroke();
    circ(c, x - r * .35, y - r * .35, r * .28, 'rgba(255,255,255,0.8)', 0); }
  // seabed
  c.beginPath(); c.moveTo(0, 486);
  for (let x = 0; x <= W; x += 95) c.quadraticCurveTo(x + 47, 470 + (x / 95 % 2) * 16, x + 95, 486);
  c.lineTo(W, H); c.lineTo(0, H); c.closePath();
  shape(c, grad(c, 0, 470, 0, H, [[0, '#f2ddae'], [1, '#dfc084']]), 2.6);
  const rs = rng(77);
  for (let i = 0; i < 30; i++) ell(c, rs() * W, 500 + rs() * 58, 5 + rs() * 9, 3.4, 'rgba(160,120,60,0.4)', 0);
  // tram tracks
  line(c, 0, 512, W, 512, '#5d6a80', 6); line(c, 0, 532, W, 532, '#5d6a80', 6);
  for (let x = 8; x < W; x += 44) rr(c, x, 504, 26, 36, 4, '#7a5a3a', 1.6);
  // kelp forest
  for (const [kx, kh, col] of [[36, 300, '#1e9e7a'], [78, 240, '#17877b'], [700, 320, '#1e9e7a'], [736, 250, '#2e9e62'], [648, 200, '#17877b']]) {
    for (let i = -1; i <= 1; i++) {
      c.beginPath(); c.moveTo(kx + i * 13, 520);
      c.bezierCurveTo(kx + i * 13 - 26, 520 - kh * .35, kx + i * 13 + 26, 520 - kh * .65, kx + i * 13 - 8, 520 - kh);
      c.strokeStyle = col; c.lineWidth = 13; c.lineCap = 'round'; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 3.4; c.stroke();
      for (let k = 1; k <= 4; k++)
        ell(c, kx + i * 13 + (k % 2 ? 15 : -15), 520 - kh * k / 5, 15, 6.4, col, 1.6, k % 2 ? -.7 : .7);
    }
  }
  // coral fans + anemones
  for (const [cx, cy, s, col] of [[128, 500, 1, '#ff8fb3'], [612, 512, .85, '#ffab5e'], [240, 528, .7, '#c99aff']]) {
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .34;
      curve(c, cx, cy, cx + Math.cos(a) * 30 * s, cy + Math.sin(a) * 34 * s,
        cx + Math.cos(a) * 52 * s, cy + Math.sin(a) * 58 * s, col, 7 * s);
      circ(c, cx + Math.cos(a) * 52 * s, cy + Math.sin(a) * 58 * s, 5 * s, '#fff3d6', 1.2); }
  }
  for (const [ax, ay, col] of [[180, 540, '#ff6b9d'], [560, 546, '#7be0d4']]) {
    ell(c, ax, ay, 26, 13, col);
    for (let i = 0; i < 11; i++) { const dx = (i - 5) * 4.6;
      curve(c, ax + dx, ay - 6, ax + dx * 1.4, ay - 22, ax + dx * 1.7, ay - 30, col, 4.4);
      circ(c, ax + dx * 1.7, ay - 31, 3.4, '#fff3d6', 0); }
  }
  // the tram (diffs: stripe colour, headlight, octopus hat)
  const tx = 196, ty = 300, tw = 372, th = 168;
  rr(c, tx, ty, tw, th, 42, '#ffb03d', 3.4);
  rr(c, tx, ty + th - 52, tw, 52, 24, alt.has('stripe') ? '#7b4fa6' : '#17877b', 0);
  c.save(); c.beginPath(); c.roundRect(tx, ty, tw, th, 42); c.clip();
  c.fillStyle = 'rgba(255,255,255,0.20)'; c.fillRect(tx, ty, tw, 30);
  for (let i = 0; i < 9; i++) circ(c, tx + 26 + i * 40, ty + th - 26, 7, '#fff3d6', 1.6);
  c.restore();
  poly(c, [[tx, ty + th - 52], [tx + tw, ty + th - 52], [tx + tw, ty + th - 46], [tx, ty + th - 46]], INK, 0);
  // roof + pantograph to a bubble line
  rr(c, tx + 60, ty - 26, tw - 120, 30, 14, '#ff8a3d', 3);
  line(c, tx + tw / 2 - 40, ty - 26, tx + tw / 2, ty - 62, '#2b2135', 5);
  line(c, tx + tw / 2 + 40, ty - 26, tx + tw / 2, ty - 62, '#2b2135', 5);
  line(c, tx + tw / 2 - 52, ty - 66, tx + tw / 2 + 52, ty - 66, '#2b2135', 6);
  // windows with passengers
  const wins = [tx + 30, tx + 128, tx + 226, tx + 316];
  wins.forEach((wx, i) => {
    rr(c, wx, ty + 34, 76, 74, 16, '#c8f4ff', 3);
    c.save(); c.beginPath(); c.roundRect(wx, ty + 34, 76, 74, 16); c.clip();
    c.fillStyle = 'rgba(255,255,255,0.5)';
    poly(c, [[wx + 8, ty + 108], [wx + 34, ty + 34], [wx + 52, ty + 34], [wx + 26, ty + 108]], 'rgba(255,255,255,0.45)', 0);
    if (i === 0) { // octopus driver
      circ(c, wx + 38, ty + 76, 24, '#ff8fb3');
      for (let k = -2; k <= 2; k++) curve(c, wx + 38 + k * 10, ty + 94, wx + 38 + k * 14, ty + 106, wx + 38 + k * 11, ty + 112, '#ff8fb3', 6);
      circ(c, wx + 29, ty + 72, 3.4, '#2b2135', 0); circ(c, wx + 47, ty + 72, 3.4, '#2b2135', 0);
      c.beginPath(); c.arc(wx + 38, ty + 80, 7, 0.3, Math.PI - 0.3);
      c.strokeStyle = '#2b2135'; c.lineWidth = 2.6; c.stroke();
      if (alt.has('hat')) { rr(c, wx + 16, ty + 40, 44, 12, 5, '#2b2135', 2); rr(c, wx + 24, ty + 18, 28, 26, 4, '#2b2135', 2);
        rr(c, wx + 24, ty + 36, 28, 7, 3, '#ff5e5e', 0); }
      else { poly(c, [[wx + 16, ty + 52], [wx + 38, ty + 30], [wx + 60, ty + 52]], '#ffd23e');
        circ(c, wx + 38, ty + 30, 5, '#ff5e5e', 1.4); }
    }
    if (i === 1) fish(c, wx + 38, ty + 72, .95, '#ff6b5e');
    if (i === 2) { // crab
      ell(c, wx + 38, ty + 84, 22, 15, '#ff5147');
      circ(c, wx + 14, ty + 62, 11, '#ff5147'); circ(c, wx + 62, ty + 62, 11, '#ff5147');
      line(c, wx + 30, ty + 72, wx + 28, ty + 58, '#ff5147', 4); line(c, wx + 46, ty + 72, wx + 48, ty + 58, '#ff5147', 4);
      circ(c, wx + 28, ty + 56, 4.6, '#ffffff', 1.4); circ(c, wx + 48, ty + 56, 4.6, '#ffffff', 1.4);
      circ(c, wx + 28, ty + 56, 2.2, '#2b2135', 0); circ(c, wx + 48, ty + 56, 2.2, '#2b2135', 0);
    }
    if (i === 3) { // seahorse
      curve(c, wx + 44, ty + 48, wx + 20, ty + 62, wx + 30, ty + 86, '#ffd23e', 13);
      curve(c, wx + 30, ty + 86, wx + 52, ty + 96, wx + 44, ty + 108, '#ffd23e', 9);
      circ(c, wx + 46, ty + 46, 11, '#ffd23e');
      poly(c, [[wx + 54, ty + 42], [wx + 70, ty + 48], [wx + 54, ty + 52]], '#ffd23e', 1.6);
      poly(c, [[wx + 38, ty + 36], [wx + 30, ty + 24], [wx + 48, ty + 30]], '#ff8a3d', 1.6);
      circ(c, wx + 48, ty + 44, 2.6, '#2b2135', 0);
    }
    c.restore();
  });
  // headlight (diff: on/off) + bell
  if (!alt.has('lamp')) { c.save(); c.globalAlpha = .35;
    poly(c, [[tx + tw, ty + 60], [tx + tw + 120, ty + 26], [tx + tw + 120, ty + 116], [tx + tw, ty + 92]], '#fff3b0', 0);
    c.restore(); }
  circ(c, tx + tw - 4, ty + 76, 17, alt.has('lamp') ? '#8a97a8' : '#fff3b0', 3);
  circ(c, tx + 40, ty - 2, 12, '#ffd23e', 2.4); circ(c, tx + 40, ty + 12, 4, '#a97a08', 0);
  // wheels
  for (const wx of [tx + 66, tx + tw - 66]) {
    circ(c, wx, ty + th + 22, 27, '#33404f', 3.4); circ(c, wx, ty + th + 22, 11, '#c8d4e2', 2.4);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4;
      line(c, wx - Math.cos(a) * 24, ty + th + 22 - Math.sin(a) * 24, wx + Math.cos(a) * 24, ty + th + 22 + Math.sin(a) * 24, '#8a97a8', 4); }
  }
  // station sign (diff: line number)
  signBoard(c, 596, 330, 132, alt.has('sign') ? 'REEF LINE 8' : 'REEF LINE 3', '#fff3d6', '#0d4066', 20);
  rr(c, 640, 392, 44, 66, 6, '#ff6b5e'); circ(c, 662, 410, 12, '#fff3d6', 2);
  c.fillStyle = '#0d4066'; c.font = '800 17px "Trebuchet MS",sans-serif'; c.textAlign = 'center';
  c.fillText('9:15', 662, 442);
  // turtle (diff: shell pattern colour)
  const ux = 128, uy = 168;
  ell(c, ux - 52, uy + 16, 26, 11, '#3fae7a', 2, -.6); ell(c, ux + 46, uy + 20, 24, 10, '#3fae7a', 2, .5);
  ell(c, ux, uy, 58, 40, '#2e8a5e', 3);
  ell(c, ux, uy - 4, 44, 29, alt.has('turtle') ? '#c97e4e' : '#57b57e', 2.2);
  for (const [dx, dy] of [[-24, -12], [0, -18], [24, -12], [-13, 6], [13, 6], [0, -2]])
    poly(c, [[ux + dx, uy + dy - 11], [ux + dx + 10, uy + dy - 5], [ux + dx + 10, uy + dy + 6],
             [ux + dx, uy + dy + 12], [ux + dx - 10, uy + dy + 6], [ux + dx - 10, uy + dy - 5]],
         alt.has('turtle') ? '#8a5a2b' : '#2e8a5e', 1.8);
  circ(c, ux + 66, uy - 6, 17, '#3fae7a'); circ(c, ux + 72, uy - 10, 3, '#2b2135', 0);
  c.beginPath(); c.arc(ux + 70, uy - 2, 6, 0.4, Math.PI - 0.6);
  c.strokeStyle = '#2b2135'; c.lineWidth = 2.2; c.stroke();
  // jellyfish (diff: spots)
  jelly(c, 618, 108, 1.05, 'rgba(255,143,179,0.88)', !alt.has('jelly'));
  jelly(c, 96, 84, .72, 'rgba(140,220,255,0.85)', true);
  jelly(c, 706, 196, .6, 'rgba(201,154,255,0.85)', true);
  // fish school (diff: one fish colour)
  const school = [[300, 120], [352, 96], [404, 124], [452, 92], [500, 118], [330, 158], [430, 160]];
  school.forEach(([fx, fy], i) => fish(c, fx, fy, .62, i === 3 && alt.has('fish') ? '#ff5e5e' : '#ffd23e'));
  fish(c, 150, 300, .8, '#7be0d4', -1); fish(c, 668, 268, .7, '#ffab5e');
  // treasure chest (diff: open with gems / shut)
  const hx = 452, hy = 528;
  rr(c, hx - 42, hy - 30, 84, 40, 7, '#8a5a2b', 3);
  if (alt.has('chest')) {
    c.save(); c.translate(hx - 42, hy - 30); c.rotate(-0.62);
    rr(c, 0, -26, 84, 28, 12, '#a06a34', 3); c.restore();
    for (const [gx, gy, col] of [[-24, -38, '#ff5e7a'], [-6, -46, '#7be0d4'], [14, -40, '#c99aff'], [28, -34, '#ffd23e']])
      poly(c, [[hx + gx, hy + gy - 10], [hx + gx + 8, hy + gy], [hx + gx, hy + gy + 10], [hx + gx - 8, hy + gy]], col, 1.8);
    star4(c, hx - 14, hy - 58, 9, '#fff3b0'); star4(c, hx + 22, hy - 62, 7, '#fff3b0');
  } else {
    c.beginPath(); c.arc(hx, hy - 30, 42, Math.PI, 0); c.closePath(); shape(c, '#a06a34', 3);
  }
  rr(c, hx - 8, hy - 40, 16, 22, 4, '#ffd23e', 2.2); circ(c, hx, hy - 30, 4, '#2b2135', 0);
  for (const dx of [-42, 34]) rr(c, hx + dx, hy - 30, 8, 40, 3, '#5d6a80', 1.6);
  // starfish + shells (diff: big starfish colour)
  function starfish(x, y, s, col) {
    c.save(); c.translate(x, y);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      ell(c, Math.cos(a) * 15 * s, Math.sin(a) * 15 * s, 15 * s, 8 * s, col, 2, a); }
    circ(c, 0, 0, 10 * s, col, 2);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      circ(c, Math.cos(a) * 16 * s, Math.sin(a) * 16 * s, 2.2 * s, '#fff3d6', 0); }
    c.restore();
  }
  starfish(300, 542, 1, alt.has('star') ? '#c99aff' : '#ff8a3d');
  starfish(646, 500, .66, '#ff6b9d');
  for (const [shx, shy] of [[96, 548], [540, 552], [706, 544]]) {
    c.beginPath(); c.arc(shx, shy, 15, Math.PI, 0); c.closePath(); shape(c, '#ffd9e8', 2);
    for (let i = -2; i <= 2; i++) line(c, shx, shy, shx + i * 6, shy - 13, 'rgba(43,33,53,0.35)', 1.8);
  }
  grain(c, 202, 500, 'rgba(255,255,255,0.06)'); vignette(c);
}

export const SCENES = [
  {
    id: 'terraces', title: 'Kite Terraces', sub: 'Harvest morning over the paddies',
    ambient: 'petals', time: 180,
    diffs: [
      { id: 'sun', x: 648, y: 84, r: 52, label: 'The sun put on shades' },
      { id: 'kite', x: 152, y: 138, r: 52, label: 'Stripes became polka dots' },
      { id: 'bird', x: 210, y: 108, r: 36, label: 'A bird slipped away' },
      { id: 'tail', x: 282, y: 226, r: 42, label: 'Kite-tail bows changed colour' },
      { id: 'roof', x: 619, y: 280, r: 56, label: 'The hut roof turned purple' },
      { id: 'farmer', x: 452, y: 392, r: 48, label: 'Conical hat swapped for a cap' },
      { id: 'lotus', x: 700, y: 384, r: 40, label: 'The lotus lost its pink' },
      { id: 'sign', x: 327, y: 500, r: 52, label: 'PANEN 7 became PANEN 9' },
      { id: 'buffalo', x: 442, y: 482, r: 54, label: 'The buffalo gained a bell and flower' },
      { id: 'basket', x: 150, y: 522, r: 50, label: 'Ripe mangoes turned green' },
    ],
    draw: drawTerraces,
  },
  {
    id: 'coral', title: 'Coral Tram Depot', sub: 'The 9:15 to Reef Line, now boarding',
    ambient: 'bubbles', time: 180,
    diffs: [
      { id: 'jelly', x: 618, y: 108, r: 50, label: 'The jellyfish lost its spots' },
      { id: 'fish', x: 452, y: 92, r: 38, label: 'One fish blushed red' },
      { id: 'turtle', x: 128, y: 168, r: 58, label: 'The turtle shell turned bronze' },
      { id: 'hat', x: 264, y: 348, r: 46, label: 'Party hat became a top hat' },
      { id: 'stripe', x: 382, y: 442, r: 40, rx: 185, ry: 36, label: 'The tram stripe turned purple' },
      { id: 'lamp', x: 580, y: 378, r: 76, label: 'The headlight went out' },
      { id: 'sign', x: 662, y: 330, r: 54, label: 'Reef Line 3 became Line 8' },
      { id: 'chest', x: 452, y: 498, r: 54, label: 'The treasure chest popped open' },
      { id: 'star', x: 300, y: 542, r: 42, label: 'The starfish turned violet' },
    ],
    draw: drawCoral,
  },
];

/* ================= 3 · Balloon Bazaar at Dusk ================= */
function balloon(c, x, y, s, cols, pattern, passenger) {
  line(c, x - 26 * s, y + 52 * s, x - 15 * s, y + 88 * s, '#2b2135', 2.6 * s);
  line(c, x + 26 * s, y + 52 * s, x + 15 * s, y + 88 * s, '#2b2135', 2.6 * s);
  c.save();
  c.beginPath();
  c.moveTo(x, y + 62 * s);
  c.bezierCurveTo(x - 58 * s, y + 34 * s, x - 54 * s, y - 46 * s, x, y - 58 * s);
  c.bezierCurveTo(x + 54 * s, y - 46 * s, x + 58 * s, y + 34 * s, x, y + 62 * s);
  c.clip();
  const n = cols.length;
  for (let i = 0; i < n; i++) { c.fillStyle = cols[i];
    c.fillRect(x - 60 * s + i * (120 / n) * s, y - 60 * s, (120 / n + 1) * s, 124 * s); }
  if (pattern === 'band') { c.fillStyle = '#fff3d6'; c.fillRect(x - 60 * s, y - 12 * s, 120 * s, 22 * s);
    c.fillStyle = '#ff5e5e';
    for (let i = 0; i < 6; i++) { c.beginPath();
      c.arc(x + (-42 + i * 17) * s, y - s, 5.4 * s, 0, 7); c.fill(); } }
  if (pattern === 'stars') for (let i = 0; i < 7; i++)
    star4(c, x + ((i * 41) % 76 - 38) * s, y + ((i * 29) % 84 - 44) * s, 7 * s, '#fff3d6');
  c.fillStyle = 'rgba(255,255,255,0.22)';
  c.beginPath(); c.ellipse(x - 26 * s, y - 24 * s, 15 * s, 34 * s, .35, 0, 7); c.fill();
  c.restore();
  c.beginPath();
  c.moveTo(x, y + 62 * s);
  c.bezierCurveTo(x - 58 * s, y + 34 * s, x - 54 * s, y - 46 * s, x, y - 58 * s);
  c.bezierCurveTo(x + 54 * s, y - 46 * s, x + 58 * s, y + 34 * s, x, y + 62 * s);
  c.strokeStyle = INK; c.lineWidth = 2.8 * s; c.stroke();
  if (passenger) person(c, x, y + 96 * s, .62 * s, passenger, '#33526e');
  rr(c, x - 21 * s, y + 86 * s, 42 * s, 30 * s, 6 * s, '#a06a34', 2.6 * s);
  for (let i = 0; i < 3; i++) line(c, x - 20 * s, y + (95 + i * 8) * s, x + 20 * s, y + (95 + i * 8) * s, 'rgba(90,55,20,0.6)', 2.4 * s);
}
function stall(c, x, y, w, awnA, awnB, goods) {
  rr(c, x, y - 92, w, 92, 5, '#8a5a3a', 2.6);
  rr(c, x + 8, y - 84, w - 16, 52, 4, '#5d3a24', 0);
  goods(c, x, y, w);
  rr(c, x - 6, y - 38, w + 12, 14, 5, '#a06a34', 2.4);
  // striped awning
  c.save();
  c.beginPath(); c.moveTo(x - 14, y - 92); c.lineTo(x + 10, y - 138); c.lineTo(x + w - 10, y - 138);
  c.lineTo(x + w + 14, y - 92); c.closePath(); c.clip();
  for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? awnA : awnB;
    c.fillRect(x - 16 + i * (w + 32) / 8, y - 140, (w + 32) / 8 + 1, 52); }
  c.restore();
  poly(c, [[x - 14, y - 92], [x + 10, y - 138], [x + w - 10, y - 138], [x + w + 14, y - 92]], null, 2.8);
  for (let i = 0; i < 8; i++) { const fx = x - 6 + i * (w + 12) / 8;
    c.beginPath(); c.arc(fx + (w + 12) / 16, y - 92, (w + 12) / 16, 0, Math.PI);
    shape(c, i % 2 ? awnA : awnB, 2); }
}
function jar(c, x, y, s, col) {
  c.beginPath();
  c.moveTo(x - 9 * s, y - 34 * s);
  c.bezierCurveTo(x - 20 * s, y - 22 * s, x - 19 * s, y - 4 * s, x - 11 * s, y);
  c.lineTo(x + 11 * s, y);
  c.bezierCurveTo(x + 19 * s, y - 4 * s, x + 20 * s, y - 22 * s, x + 9 * s, y - 34 * s);
  c.closePath(); shape(c, col, 2.2);
  rr(c, x - 10 * s, y - 40 * s, 20 * s, 8 * s, 3 * s, col, 2);
  curve(c, x - 13 * s, y - 16 * s, x, y - 10 * s, x + 13 * s, y - 16 * s, 'rgba(255,243,214,0.85)', 3 * s);
}
function drawBazaar(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#3a2a63'], [.42, '#a04a7a'], [.68, '#ff8a5e'], [1, '#ffc46b']]);
  c.fillRect(0, 0, W, H);
  const rst = rng(303);
  for (let i = 0; i < 70; i++) { const x = rst() * W, y = rst() * 210;
    circ(c, x, y, 1.4 + rst() * 1.8, `rgba(255,243,214,${.35 + rst() * .6})`, 0); }
  // low sun / crescent moon (diff)
  if (alt.has('moon')) {
    circ(c, 112, 96, 40, '#fff3d6', 2.6); circ(c, 130, 84, 34, '#5a3570', 0);
    star4(c, 166, 86, 11, '#fff3d6');
  } else {
    circ(c, 112, 150, 46, '#ffd23e', 3);
    circ(c, 112, 150, 60, 'rgba(255,210,62,0.28)', 0);
    circ(c, 98, 142, 4.4, '#2b2135', 0); circ(c, 126, 142, 4.4, '#2b2135', 0);
    c.beginPath(); c.arc(112, 152, 15, 0.3, Math.PI - 0.3);
    c.strokeStyle = '#2b2135'; c.lineWidth = 3.4; c.stroke();
  }
  cloud(c, 330, 70, .8, 'rgba(255,190,170,0.75)'); cloud(c, 620, 52, .66, 'rgba(255,190,170,0.65)');
  // dunes + distant tents
  ell(c, 90, 420, 330, 110, '#e8a05e', 0); ell(c, 700, 430, 340, 120, '#dd9250', 0);
  for (const [tx, ty, s, col] of [[196, 356, .8, '#7b4fa6'], [600, 348, .7, '#17877b'], [668, 372, .55, '#c65b39']]) {
    poly(c, [[tx - 44 * s, ty], [tx, ty - 58 * s], [tx + 44 * s, ty]], col);
    poly(c, [[tx - 12 * s, ty], [tx, ty - 30 * s], [tx + 12 * s, ty]], '#2b2135', 1.6);
    line(c, tx, ty - 58 * s, tx, ty - 76 * s, '#2b2135', 3);
    poly(c, [[tx, ty - 76 * s], [tx + 20 * s, ty - 70 * s], [tx, ty - 63 * s]], '#ffd23e', 1.6);
  }
  c.beginPath(); c.moveTo(0, 452);
  for (let x = 0; x <= W; x += 95) c.quadraticCurveTo(x + 47, 436 + (x / 95 % 2) * 18, x + 95, 452);
  c.lineTo(W, H); c.lineTo(0, H); c.closePath();
  shape(c, grad(c, 0, 440, 0, H, [[0, '#f7c47e'], [1, '#e09a52']]), 2.6);
  // balloons (diffs: big pattern, passenger shirt)
  balloon(c, 452, 138, 1.18, ['#ff5e5e', '#ffd23e', '#ff8a3d', '#fff3d6'], alt.has('balloon') ? 'stars' : 'band', '#17877b');
  balloon(c, 252, 108, .8, ['#17b8a6', '#7be0d4', '#17877b'], 'stars', alt.has('rider') ? '#ff5e5e' : '#f5b921');
  balloon(c, 646, 168, .68, ['#7b4fa6', '#c99aff', '#5d3a8a'], 'band', null);
  balloon(c, 96, 262, .5, ['#ff8fb3', '#ffd9e8'], 'band', null);
  bird(c, 356, 66, .9, '#2b2135'); bird(c, 396, 88, .7, '#2b2135'); bird(c, 566, 60, .8, '#2b2135');
  // string of bulbs between poles (diff: one bulb colour)
  for (const px of [36, 724]) { rr(c, px - 5, 330, 10, 190, 4, '#6b4630', 2); circ(c, px, 326, 8, '#ffd23e', 2); }
  c.beginPath(); c.moveTo(36, 334); c.quadraticCurveTo(380, 428, 724, 334);
  c.strokeStyle = 'rgba(43,33,53,0.75)'; c.lineWidth = 3; c.stroke();
  for (let i = 0; i < 15; i++) {
    const t = (i + .5) / 15;
    const x = (1 - t) * (1 - t) * 36 + 2 * (1 - t) * t * 380 + t * t * 724;
    const y = (1 - t) * (1 - t) * 334 + 2 * (1 - t) * t * 428 + t * t * 334;
    const col = i === 10 && alt.has('bulb') ? '#ffffff' : ['#ffd23e', '#ff8fb3', '#7be0d4', '#ffab5e'][i % 4];
    circ(c, x, y + 13, 16, 'rgba(255,220,130,0.30)', 0);
    line(c, x, y, x, y + 7, '#2b2135', 3); circ(c, x, y + 15, 8.4, col, 2);
  }
  // stalls (diffs: awning colours, sign word, jars)
  stall(c, 56, 540, 196, alt.has('awning') ? '#17b8a6' : '#ff5e5e', '#fff3d6', (c2, x, y, w) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3 - (i % 2); j++)
      circ(c2, x + 34 + i * 42, y - 52 - j * 17, 12, ['#ff8a3d', '#ffb03d', '#ff6b5e'][i % 3]);
    rr(c2, x + 16, y - 46, w - 32, 12, 4, '#7a4a2b', 2);
  });
  stall(c, 300, 548, 206, '#7b4fa6', '#ffd23e', (c2, x, y) => {
    jar(c2, x + 40, y - 40, 1.05, '#17877b'); jar(c2, x + 92, y - 40, 1.25, '#c65b39');
    jar(c2, x + 148, y - 40, 1.05, '#2a6ea8');
    if (!alt.has('jar')) jar(c2, x + 182, y - 40, .8, '#e8a13d');
  });
  stall(c, 548, 540, 186, '#17877b', '#fff3d6', (c2, x, y, w) => {
    const cols = ['#ff5e7a', '#f5b921', '#17b8a6', '#7b4fa6'];
    cols.forEach((col, i) => { rr(c2, x + 22 + i * 40, y - 82, 30, 40, 4, col, 2.2);
      for (let k = 0; k < 3; k++) line(c2, x + 26 + i * 40, y - 72 + k * 11, x + 48 + i * 40, y - 72 + k * 11, 'rgba(255,243,214,0.8)', 3); });
  });
  signBoard(c, 330, 392, 148, alt.has('sign') ? 'SILK & CO' : 'SPICE & CO', '#fff3d6', '#7a2a4a', 23);
  // camel (diff: saddle blanket)
  const cx = 188, cy = 520;
  line(c, cx - 34, cy - 52, cx - 38, cy + 8, '#c98a4e', 13); line(c, cx - 14, cy - 52, cx - 10, cy + 8, '#b57a3e', 13);
  line(c, cx + 30, cy - 52, cx + 36, cy + 8, '#c98a4e', 13); line(c, cx + 48, cy - 50, cx + 44, cy + 8, '#b57a3e', 13);
  ell(c, cx, cy - 66, 62, 30, '#dda05e');
  ell(c, cx - 6, cy - 94, 26, 20, '#dda05e');
  curve(c, cx + 48, cy - 76, cx + 78, cy - 104, cx + 84, cy - 132, '#dda05e', 21);
  ell(c, cx + 94, cy - 134, 21, 13, '#dda05e', 2.4, -.25);
  poly(c, [[cx + 76, cy - 146], [cx + 84, cy - 160], [cx + 90, cy - 144]], '#c98a4e', 2);
  circ(c, cx + 94, cy - 138, 3.2, '#2b2135', 0);
  curve(c, cx + 104, cy - 126, cx + 110, cy - 122, cx + 114, cy - 126, '#2b2135', 2.4);
  rr(c, cx - 34, cy - 104, 56, 30, 8, alt.has('camel') ? '#17b8a6' : '#c62a4a', 2.6);
  for (let i = 0; i < 4; i++) line(c, cx - 28 + i * 14, cy - 100, cx - 28 + i * 14, cy - 78, '#ffd23e', 3.4);
  curve(c, cx - 60, cy - 78, cx - 76, cy - 48, cx - 68, cy - 22, '#b57a3e', 7);
  circ(c, cx - 68, cy - 18, 6, '#8a5a2b', 1.6);
  // shoppers (diff: turban colour)
  person(c, 150, 556, .92, '#17877b', '#5d3a6e', '#c97e4e', '#1e1410');
  ell(c, 150, 556 - 70, 15, 10, alt.has('turban') ? '#ff5e5e' : '#fff3d6');
  circ(c, 150, 556 - 80, 5, '#ffd23e', 1.6);
  person(c, 530, 560, .88, '#ff8a3d', '#33526e');
  person(c, 700, 552, .8, '#7b4fa6', '#7a2a4a', '#f2b98a', '#5d3a1a');
  // carpets + crates foreground
  for (const [rx, col] of [[330, '#c62a4a'], [470, '#17877b']]) {
    poly(c, [[rx, 570], [rx + 34, 534], [rx + 118, 534], [rx + 96, 570]], col, 2.4);
    poly(c, [[rx + 16, 562], [rx + 42, 542], [rx + 104, 542], [rx + 88, 562]], '#ffd23e', 1.8);
  }
  rr(c, 636, 506, 46, 36, 5, '#a06a34', 2.4);
  for (let i = 0; i < 4; i++) circ(c, 646 + i * 12, 504, 9, '#ffb03d');
  grain(c, 303, 520, 'rgba(43,33,53,0.08)'); vignette(c);
}

/* ================= 4 · Rainy Treehouse Library ================= */
function drawTreehouse(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#274b63'], [.55, '#2e6355'], [1, '#1e4638']]);
  c.fillRect(0, 0, W, H);
  circ(c, 672, 76, 34, '#f4ecd2', 2.6); circ(c, 690, 64, 28, '#2c5468', 0);
  const rst = rng(404);
  for (let i = 0; i < 40; i++) circ(c, rst() * W, rst() * 180, 1.6, 'rgba(255,243,214,0.7)', 0);
  cloud(c, 140, 64, 1.05, 'rgba(190,214,226,0.9)'); cloud(c, 430, 46, .8, 'rgba(170,200,216,0.85)');
  cloud(c, 620, 130, .62, 'rgba(170,200,216,0.7)');
  // far forest
  for (let i = 0; i < 9; i++) pine(c, 30 + i * 92, 430 - (i % 3) * 22, 1.5 + (i % 3) * .3, '#1c4a3e');
  ell(c, 380, 560, 520, 110, '#26543f', 0);
  c.beginPath(); c.moveTo(0, 492);
  for (let x = 0; x <= W; x += 95) c.quadraticCurveTo(x + 47, 478 + (x / 95 % 2) * 14, x + 95, 492);
  c.lineTo(W, H); c.lineTo(0, H); c.closePath();
  shape(c, grad(c, 0, 480, 0, H, [[0, '#33704c'], [1, '#21543a']]), 2.6);
  // great tree
  c.beginPath();
  c.moveTo(238, 570); c.bezierCurveTo(252, 430, 262, 330, 272, 238);
  c.lineTo(330, 238); c.bezierCurveTo(338, 350, 352, 460, 372, 570); c.closePath();
  shape(c, grad(c, 240, 0, 370, 0, [[0, '#7a5230'], [.5, '#96683c'], [1, '#6b4630']]), 3);
  for (let i = 0; i < 5; i++)
    curve(c, 268 + i * 20, 552, 280 + i * 15, 420, 292 + i * 10, 280, 'rgba(70,42,20,0.5)', 4);
  ell(c, 302, 448, 17, 26, '#5d3a1f'); ell(c, 302, 448, 9, 16, '#3a2412', 0);
  // branches + canopy
  curve(c, 300, 260, 200, 200, 108, 196, '#6b4630', 20);
  curve(c, 308, 248, 420, 186, 540, 190, '#6b4630', 18);
  curve(c, 302, 240, 330, 160, 300, 96, '#6b4630', 15);
  const canopy = [[108, 168, 74], [206, 128, 84], [318, 96, 88], [446, 122, 82], [556, 164, 72], [150, 216, 58], [500, 214, 56]];
  for (const [x, y, r] of canopy) circ(c, x, y, r, '#2e7d4f', 2.6);
  for (const [x, y, r] of canopy) circ(c, x - r * .3, y - r * .34, r * .55, '#3f9e63', 0);
  const rl = rng(88);
  for (let i = 0; i < 60; i++) { const [x, y, r] = canopy[i % canopy.length];
    ell(c, x + (rl() - .5) * r * 1.5, y + (rl() - .5) * r * 1.3, 7, 4.4, rl() > .5 ? '#57b57e' : '#256b42', 0, rl() * 3); }
  // treehouse cabin on a platform (diffs: clock time, books, roof flower)
  const hx = 356, hy = 352;
  for (let i = 0; i < 7; i++) rr(c, hx - 78 + i * 40, hy, 36, 13, 4, '#8a5a2b', 2);
  line(c, hx - 60, hy + 13, 306, hy + 66, '#6b4630', 9); line(c, hx + 150, hy + 13, 330, hy + 70, '#6b4630', 9);
  rr(c, hx - 66, hy - 128, 196, 128, 8, '#b07a45', 3);
  for (let i = 0; i < 5; i++) line(c, hx - 66, hy - 104 + i * 25, hx + 130, hy - 104 + i * 25, 'rgba(90,55,20,0.45)', 3);
  poly(c, [[hx - 84, hy - 122], [hx + 32, hy - 196], [hx + 148, hy - 122]], '#7a3a4a', 3);
  c.save(); c.beginPath(); c.moveTo(hx - 84, hy - 122); c.lineTo(hx + 32, hy - 196); c.lineTo(hx + 148, hy - 122);
  c.closePath(); c.clip();
  for (let i = 0; i < 6; i++) curve(c, hx - 90, hy - 132 - i * 12, hx + 32, hy - 146 - i * 12, hx + 154, hy - 132 - i * 12, 'rgba(43,33,53,0.3)', 3);
  c.restore();
  if (!alt.has('flower')) { flower(c, hx + 96, hy - 148, 1.1, '#ff8fb3'); flower(c, hx + 116, hy - 136, .9, '#ffd23e'); }
  // round window with bookshelf (diff: book colours swap)
  circ(c, hx - 18, hy - 74, 37, '#ffe9ad', 4);
  c.save(); c.beginPath(); c.arc(hx - 18, hy - 74, 34, 0, 7); c.clip();
  c.fillStyle = '#8a5a2b'; c.fillRect(hx - 52, hy - 52, 68, 7);
  const bookCols = alt.has('books')
    ? ['#17b8a6', '#f5b921', '#ff5e5e', '#7b4fa6', '#2a6ea8']
    : ['#ff5e5e', '#7b4fa6', '#2a6ea8', '#f5b921', '#17b8a6'];
  bookCols.forEach((col, i) => rr(c, hx - 46 + i * 12.5, hy - 84 + (i % 2) * 5, 10.5, 32 - (i % 2) * 5, 2, col, 1.6));
  c.restore();
  line(c, hx - 55, hy - 74, hx + 19, hy - 74, INK, 2.6); line(c, hx - 18, hy - 111, hx - 18, hy - 37, INK, 2.6);
  // door + clock (diff: hands)
  rr(c, hx + 52, hy - 96, 56, 96, 26, '#5d7a3a', 3);
  circ(c, hx + 96, hy - 48, 4.4, '#ffd23e', 1.6);
  circ(c, hx + 80, hy - 72, 15, '#c8f4ff', 2.6);
  circ(c, hx + 32, hy - 158, 19, '#fff3d6', 3);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6;
    circ(c, hx + 32 + Math.cos(a) * 14.5, hy - 158 + Math.sin(a) * 14.5, 1.7, '#2b2135', 0); }
  if (alt.has('clock')) { line(c, hx + 32, hy - 158, hx + 32, hy - 171, '#2b2135', 3.6);
    line(c, hx + 32, hy - 158, hx + 42, hy - 152, '#2b2135', 3); }
  else { line(c, hx + 32, hy - 158, hx + 24, hy - 168, '#2b2135', 3.6);
    line(c, hx + 32, hy - 158, hx + 44, hy - 158, '#2b2135', 3); }
  // porch cat (diff: bow)
  const kx = hx + 128, ky = hy - 2;
  ell(c, kx, ky - 13, 21, 14, '#f28c3d'); circ(c, kx - 16, ky - 26, 13, '#f28c3d');
  poly(c, [[kx - 27, ky - 34], [kx - 25, ky - 48], [kx - 16, ky - 38]], '#f28c3d', 2);
  poly(c, [[kx - 12, ky - 38], [kx - 6, ky - 50], [kx - 2, ky - 36]], '#f28c3d', 2);
  curve(c, kx + 18, ky - 16, kx + 36, ky - 30, kx + 30, ky - 48, '#f28c3d', 8);
  for (const dx of [-8, 2, 12]) line(c, kx + dx, ky - 26, kx + dx, ky - 6, 'rgba(160,80,20,0.7)', 3.4);
  circ(c, kx - 20, ky - 27, 2.2, '#2b2135', 0); circ(c, kx - 11, ky - 27, 2.2, '#2b2135', 0);
  if (alt.has('cat')) { poly(c, [[kx - 16, ky - 14], [kx - 27, ky - 20], [kx - 27, ky - 8]], '#ff5e7a', 1.8);
    poly(c, [[kx - 16, ky - 14], [kx - 5, ky - 20], [kx - 5, ky - 8]], '#ff5e7a', 1.8);
    circ(c, kx - 16, ky - 14, 3.6, '#c62a4a', 1.4); }
  // rope bridge to a reading nook
  c.beginPath(); c.moveTo(hx + 196, hy - 26); c.quadraticCurveTo(640, hy + 26, 724, hy - 40);
  c.strokeStyle = '#8a6a45'; c.lineWidth = 5; c.stroke();
  c.beginPath(); c.moveTo(hx + 196, hy - 62); c.quadraticCurveTo(640, hy - 8, 724, hy - 76);
  c.stroke();
  for (let i = 0; i <= 6; i++) { const t = i / 6;
    const x = (1 - t) * (1 - t) * (hx + 196) + 2 * (1 - t) * t * 640 + t * t * 724;
    const y1 = (1 - t) * (1 - t) * (hy - 26) + 2 * (1 - t) * t * (hy + 26) + t * t * (hy - 40);
    const y2 = (1 - t) * (1 - t) * (hy - 62) + 2 * (1 - t) * t * (hy - 8) + t * t * (hy - 76);
    line(c, x, y1, x, y2, '#8a6a45', 3.4);
    if (i < 6) rr(c, x + 4, y1 - 4, 20, 8, 3, '#a06a34', 1.8); }
  rr(c, 700, hy - 118, 56, 80, 7, '#96683c', 2.8);
  poly(c, [[692, hy - 114], [728, hy - 152], [764, hy - 114]], '#5d7a3a', 2.8);
  rr(c, 716, hy - 96, 26, 34, 12, '#ffe9ad', 2.6);
  // owl on a branch (diff: scarf)
  const ox = 148, oy = 252;
  curve(c, 66, oy + 34, 140, oy + 22, 226, oy + 30, '#6b4630', 13);
  ell(c, ox, oy, 27, 34, '#8a5a8e'); ell(c, ox, oy + 8, 18, 23, '#e8d8f0', 1.8);
  circ(c, ox - 11, oy - 16, 11, '#fff3d6', 2); circ(c, ox + 11, oy - 16, 11, '#fff3d6', 2);
  circ(c, ox - 11, oy - 16, 5, '#2b2135', 0); circ(c, ox + 11, oy - 16, 5, '#2b2135', 0);
  circ(c, ox - 9.4, oy - 17.6, 1.7, '#ffffff', 0); circ(c, ox + 12.6, oy - 17.6, 1.7, '#ffffff', 0);
  poly(c, [[ox - 5, oy - 6], [ox + 5, oy - 6], [ox, oy + 2]], '#f5a921', 1.6);
  poly(c, [[ox - 24, oy - 30], [ox - 30, oy - 46], [ox - 12, oy - 36]], '#8a5a8e', 2);
  poly(c, [[ox + 24, oy - 30], [ox + 30, oy - 46], [ox + 12, oy - 36]], '#8a5a8e', 2);
  ell(c, ox - 26, oy + 4, 10, 22, '#75507e', 2, .35); ell(c, ox + 26, oy + 4, 10, 22, '#75507e', 2, -.35);
  if (alt.has('owl')) { rr(c, ox - 22, oy + 12, 44, 12, 6, '#ff5e5e', 2.2);
    rr(c, ox + 8, oy + 20, 13, 30, 5, '#ff5e5e', 2.2);
    line(c, ox + 8, oy + 42, ox + 21, oy + 42, '#ffd23e', 3.4); }
  // swing (diff: cushion colour)
  line(c, 540, 196, 522, 330, '#8a6a45', 4); line(c, 584, 200, 600, 330, '#8a6a45', 4);
  rr(c, 512, 330, 98, 15, 6, '#a06a34', 2.6);
  rr(c, 528, 316, 66, 17, 8, alt.has('swing') ? '#17b8a6' : '#ff6b5e', 2.4);
  person(c, 561, 322, .78, '#f5b921', '#7a3a4a');
  // ladder + sign (diff: QUIET / QUITE)
  line(c, 262, 570, 286, 380, '#8a5a2b', 7); line(c, 312, 570, 322, 380, '#8a5a2b', 7);
  for (let i = 0; i < 7; i++) line(c, 266 + i * 3.4, 540 - i * 26, 314 + i * 1.4, 540 - i * 26, '#a06a34', 6);
  signBoard(c, 96, 470, 132, alt.has('sign') ? 'QUITE!' : 'QUIET!', '#fff3d6', '#21543a', 25);
  // frog with umbrella (diff: umbrella colour)
  const fx = 620, fy = 528;
  line(c, fx + 16, fy - 58, fx + 16, fy + 6, '#2b2135', 4.4);
  c.beginPath(); c.arc(fx + 16, fy - 56, 52, Math.PI, 0); c.closePath();
  shape(c, alt.has('frog') ? '#f5b921' : '#ff5e7a', 2.8);
  for (let i = -2; i <= 2; i++) curve(c, fx + 16, fy - 108, fx + 16 + i * 20, fy - 88, fx + 16 + i * 25, fy - 56, 'rgba(43,33,53,0.35)', 2.6);
  ell(c, fx - 6, fy - 16, 26, 20, '#57b57e'); circ(c, fx - 20, fy - 36, 9, '#57b57e'); circ(c, fx + 6, fy - 38, 9, '#57b57e');
  circ(c, fx - 20, fy - 37, 4.4, '#ffffff', 1.4); circ(c, fx + 6, fy - 39, 4.4, '#ffffff', 1.4);
  circ(c, fx - 20, fy - 37, 2.2, '#2b2135', 0); circ(c, fx + 6, fy - 39, 2.2, '#2b2135', 0);
  c.beginPath(); c.arc(fx - 7, fy - 22, 11, 0.3, Math.PI - 0.3);
  c.strokeStyle = '#21543a'; c.lineWidth = 2.8; c.stroke();
  ell(c, fx - 30, fy + 2, 15, 7, '#3f9e63'); ell(c, fx + 18, fy + 2, 15, 7, '#3f9e63');
  rr(c, fx - 44, fy - 34, 20, 26, 3, '#c62a4a', 2); rr(c, fx - 41, fy - 31, 14, 20, 2, '#fff3d6', 0);
  // mushrooms (diff: spots), puddles, firefly jar (diff: count)
  for (const [mx, my, s] of [[452, 536, 1], [492, 548, .7], [180, 546, .85]]) {
    rr(c, mx - 7 * s, my - 20 * s, 14 * s, 22 * s, 6 * s, '#fff3d6', 2);
    c.beginPath(); c.arc(mx, my - 18 * s, 24 * s, Math.PI, 0); c.closePath();
    shape(c, '#ff5147', 2.4);
    if (!(mx === 452 && alt.has('mushroom')))
      for (const [dx, dy] of [[-11, -30], [3, -38], [13, -27]])
        circ(c, mx + dx * s, my + dy * s, 4 * s, '#fff3d6', 0);
  }
  for (const [px, py, rx] of [[120, 540, 62], [420, 556, 74], [668, 556, 58]]) {
    ell(c, px, py, rx, 13, 'rgba(150,210,235,0.75)', 1.8);
    ell(c, px - rx * .3, py - 2, rx * .34, 4.6, 'rgba(255,255,255,0.65)', 0);
  }
  const jx = 712, jy = 486;
  rr(c, jx - 19, jy - 44, 38, 48, 9, 'rgba(200,244,255,0.4)', 2.6);
  rr(c, jx - 21, jy - 54, 42, 12, 5, '#a06a34', 2.2);
  const flies = alt.has('jar') ? 2 : 5;
  for (let i = 0; i < flies; i++) {
    const gx = jx + [-9, 8, -3, 11, -12][i], gy = jy - [14, 26, 36, 10, 30][i];
    circ(c, gx, gy, 9, 'rgba(255,240,150,0.4)', 0); circ(c, gx, gy, 3.6, '#fff3b0', 0);
  }
  // stacked books by the trunk
  const bookStack = ['#2a6ea8', '#c62a4a', '#17877b'];
  bookStack.forEach((col, i) => { rr(c, 382 + i * 5, 540 - i * 17, 58 - i * 6, 16, 3, col, 2.2);
    rr(c, 388 + i * 5, 543 - i * 17, 40 - i * 6, 4, 2, '#fff3d6', 0); });
  grain(c, 404, 480, 'rgba(255,255,255,0.05)'); vignette(c);
}

/* ================= 5 · Snowy Fox Village ================= */
function fox(c, x, y, s, flip = 1, tailTip = '#fff7e8') {
  c.save(); c.translate(x, y); c.scale(flip * s, s);
  curve(c, -34, -26, -64, -34, -72, -8, '#e8762d', 17);          // tail
  circ(c, -72, -8, 10, tailTip, 2);
  line(c, -24, -18, -26, 2, '#c95f1e', 10); line(c, 22, -18, 24, 2, '#c95f1e', 10);
  ell(c, 0, -28, 42, 24, '#f28c3d'); ell(c, 8, -20, 26, 15, '#ffd9b0', 0);
  circ(c, 44, -46, 21, '#f28c3d');
  poly(c, [[30, -60], [34, -82], [46, -64]], '#e8762d', 2.2);
  poly(c, [[48, -64], [58, -84], [62, -60]], '#e8762d', 2.2);
  poly(c, [[34, -64], [36, -76], [43, -65]], '#5d3a2a', 0);
  ell(c, 58, -38, 15, 10, '#fff7e8', 1.8, .3);
  circ(c, 70, -42, 4.6, '#2b2135', 0); circ(c, 48, -50, 3.4, '#2b2135', 0);
  circ(c, 49.4, -51.4, 1.2, '#ffffff', 0);
  c.restore();
}
function cabin(c, x, y, w, h, wall, roof, opts = {}) {
  rr(c, x, y - h, w, h, 5, wall, 2.8);
  for (let i = 0; i < 4; i++) line(c, x + 4, y - h + 18 + i * (h / 4.4), x + w - 4, y - h + 18 + i * (h / 4.4), 'rgba(70,42,20,0.4)', 3);
  poly(c, [[x - 14, y - h + 6], [x + w / 2, y - h - h * .58], [x + w + 14, y - h + 6]], roof, 3);
  poly(c, [[x - 14, y - h + 6], [x + w / 2, y - h - h * .58], [x + w + 14, y - h + 6],
           [x + w - 2, y - h - 4], [x + w / 2, y - h - h * .58 + 17], [x + 2, y - h - 4]], '#f4f9ff', 1.8);
  if (opts.chimney) {
    rr(c, x + w * .68, y - h - h * .52, 22, 40, 4, '#8a5a4a', 2.4);
    rr(c, x + w * .68 - 3, y - h - h * .52 - 8, 28, 10, 4, '#f4f9ff', 2);
  }
  rr(c, x + w / 2 - 19, y - h * .56, 38, h * .56, 16, opts.door || '#7a3a2a', 2.6);
  circ(c, x + w / 2 + 10, y - h * .28, 3.4, '#ffd23e', 1.4);
  if (opts.wreath) {
    c.beginPath(); c.arc(x + w / 2, y - h * .44, 13, 0, 7);
    c.strokeStyle = '#1e7a4a'; c.lineWidth = 8; c.stroke();
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3;
      circ(c, x + w / 2 + Math.cos(a) * 13, y - h * .44 + Math.sin(a) * 13, 3, '#ff5147', 0); }
    poly(c, [[x + w / 2, y - h * .44 + 13], [x + w / 2 - 9, y - h * .44 + 20], [x + w / 2 - 8, y - h * .44 + 8]], '#ff5e5e', 1.4);
    poly(c, [[x + w / 2, y - h * .44 + 13], [x + w / 2 + 9, y - h * .44 + 20], [x + w / 2 + 8, y - h * .44 + 8]], '#ff5e5e', 1.4);
  }
  for (const wx of [x + w * .1, x + w * .72]) {
    rr(c, wx, y - h * .8, w * .18, h * .32, 5, '#ffe9ad', 2.6);
    line(c, wx + w * .09, y - h * .8, wx + w * .09, y - h * .48, INK, 2.2);
    line(c, wx, y - h * .64, wx + w * .18, y - h * .64, INK, 2.2);
    if (opts.curtains) {
      poly(c, [[wx, y - h * .8], [wx + w * .07, y - h * .8], [wx, y - h * .56]], '#c62a4a', 1.4);
      poly(c, [[wx + w * .18, y - h * .8], [wx + w * .11, y - h * .8], [wx + w * .18, y - h * .56]], '#c62a4a', 1.4);
    }
  }
}
function drawFoxVillage(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#1d2a52'], [.5, '#3a4a7a'], [.78, '#7a86b8'], [1, '#c8d4ee']]);
  c.fillRect(0, 0, W, H);
  const rst = rng(505);
  for (let i = 0; i < 110; i++) circ(c, rst() * W, rst() * 300, .9 + rst() * 1.7, `rgba(255,255,255,${.4 + rst() * .6})`, 0);
  // aurora (diff: middle band colour)
  const bands = [['rgba(80,255,190,0.34)', 66], [alt.has('aurora') ? 'rgba(255,110,200,0.36)' : 'rgba(90,220,255,0.30)', 104],
                 ['rgba(160,120,255,0.26)', 142]];
  for (const [col, base] of bands) {
    c.beginPath(); c.moveTo(-20, base + 40);
    c.bezierCurveTo(180, base - 46, 420, base + 58, 780, base - 30);
    c.lineTo(780, base + 26); c.bezierCurveTo(420, base + 108, 180, base + 4, -20, base + 92);
    c.closePath(); c.fillStyle = col; c.fill();
  }
  circ(c, 96, 84, 36, '#f7f2dc', 2.6);
  circ(c, 84, 74, 7, '#e2d9bc', 0); circ(c, 108, 96, 5.4, '#e2d9bc', 0); circ(c, 102, 70, 4, '#e2d9bc', 0);
  // far snowy ridge + pines
  ell(c, 130, 398, 340, 96, '#aebfe0', 0); ell(c, 660, 392, 320, 104, '#9fb2d8', 0);
  for (let i = 0; i < 8; i++) pine(c, 26 + i * 104, 404 - (i % 3) * 18, 1.25 + (i % 2) * .35, '#26506e', true);
  // ground
  c.beginPath(); c.moveTo(0, 448);
  for (let x = 0; x <= W; x += 95) c.quadraticCurveTo(x + 47, 432 + (x / 95 % 2) * 16, x + 95, 448);
  c.lineTo(W, H); c.lineTo(0, H); c.closePath();
  shape(c, grad(c, 0, 440, 0, H, [[0, '#f2f7ff'], [1, '#cfdef2']]), 2.6);
  const rsp = rng(606);
  for (let i = 0; i < 26; i++) ell(c, rsp() * W, 470 + rsp() * 88, 14 + rsp() * 26, 5, 'rgba(160,185,225,0.5)', 0);
  // cabins (diffs: wreath, curtains)
  cabin(c, 56, 470, 168, 112, '#a06a45', '#7a3a2a', { chimney: true, wreath: !alt.has('wreath') });
  cabin(c, 524, 478, 184, 122, '#96683c', '#5d3a6e', { chimney: true, door: '#2a5a6e', curtains: alt.has('curtains') });
  cabin(c, 316, 430, 118, 82, '#b07a45', '#2a5a6e', {});
  // chimney smoke (diff: heart vs puffs)
  const smx = 56 + 168 * .68 + 11, smy = 470 - 112 - 112 * .52 - 14;
  if (alt.has('smoke')) {
    c.save(); c.translate(smx + 16, smy - 42); c.scale(1.5, 1.5);
    c.beginPath(); c.moveTo(0, 12);
    c.bezierCurveTo(-20, -4, -12, -20, 0, -10);
    c.bezierCurveTo(12, -20, 20, -4, 0, 12);
    shape(c, 'rgba(255,190,210,0.95)', 2); c.restore();
    circ(c, smx + 2, smy - 12, 10, 'rgba(255,255,255,0.85)', 0);
  } else {
    circ(c, smx + 2, smy - 12, 11, 'rgba(255,255,255,0.9)', 0);
    circ(c, smx + 16, smy - 34, 15, 'rgba(255,255,255,0.8)', 0);
    circ(c, smx + 36, smy - 58, 19, 'rgba(255,255,255,0.62)', 0);
  }
  circ(c, 524 + 184 * .68 + 11, 478 - 122 - 122 * .52 - 26, 12, 'rgba(255,255,255,0.85)', 0);
  circ(c, 524 + 184 * .68 + 28, 478 - 122 - 122 * .52 - 50, 16, 'rgba(255,255,255,0.65)', 0);
  // village pine with star topper (diff: star / bauble)
  pine(c, 262, 512, 1.9, '#1e6e5a', true);
  const rba = rng(707);
  for (let i = 0; i < 14; i++) circ(c, 262 + (rba() - .5) * 104, 400 + rba() * 96, 5.4,
    ['#ff5147', '#ffd23e', '#7be0d4', '#ff8fb3'][i % 4], 1.6);
  if (alt.has('topper')) circ(c, 262, 322, 14, '#ff5147', 2.6);
  else star4(c, 262, 322, 19, '#ffd23e');
  // frozen pond + skaters' tracks
  ell(c, 452, 528, 118, 34, '#bfe0f2', 2.6);
  ell(c, 420, 520, 52, 12, 'rgba(255,255,255,0.7)', 0);
  c.beginPath(); c.ellipse(452, 528, 84, 21, 0, .4, 2.6);
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.ellipse(452, 530, 56, 14, 0, 3.4, 5.8); c.stroke();
  // snowman (diff: scarf colour)
  const nx = 640, ny = 540;
  circ(c, nx, ny - 24, 34, '#ffffff', 2.6); circ(c, nx, ny - 74, 25, '#ffffff', 2.6); circ(c, nx, ny - 112, 18, '#ffffff', 2.6);
  circ(c, nx - 6, ny - 116, 2.8, '#2b2135', 0); circ(c, nx + 6, ny - 116, 2.8, '#2b2135', 0);
  poly(c, [[nx, ny - 110], [nx + 26, ny - 105], [nx, ny - 102]], '#f28c3d', 1.8);
  for (let i = 0; i < 3; i++) circ(c, nx, ny - 84 + i * 17, 3.4, '#2b2135', 0);
  line(c, nx - 22, ny - 80, nx - 52, ny - 104, '#6b4630', 5.4);
  line(c, nx + 22, ny - 80, nx + 50, ny - 98, '#6b4630', 5.4);
  rr(c, nx - 20, ny - 100, 40, 13, 6, alt.has('snowman') ? '#17b8a6' : '#ff5147', 2.2);
  rr(c, nx + 8, ny - 90, 13, 34, 5, alt.has('snowman') ? '#17b8a6' : '#ff5147', 2.2);
  rr(c, nx - 17, ny - 136, 34, 9, 4, '#2b2135', 2); rr(c, nx - 12, ny - 158, 24, 24, 4, '#2b2135', 2);
  rr(c, nx - 12, ny - 142, 24, 7, 3, '#ff5147', 0);
  // foxes (diff: big fox tail tip)
  fox(c, 150, 548, 1.12, 1, alt.has('fox') ? '#2b2135' : '#fff7e8');
  fox(c, 386, 500, .72, -1);
  fox(c, 716, 486, .6, -1);
  // sled with gifts (diff: gift colour)
  const lx = 330, ly = 556;
  curve(c, lx - 58, ly, lx - 70, ly - 16, lx - 52, ly - 18, '#8a5a2b', 6);
  line(c, lx - 58, ly, lx + 58, ly, '#8a5a2b', 6);
  rr(c, lx - 50, ly - 16, 108, 10, 4, '#a06a34', 2.2);
  rr(c, lx - 38, ly - 52, 42, 36, 5, alt.has('gift') ? '#7b4fa6' : '#ff5147', 2.4);
  line(c, lx - 17, ly - 52, lx - 17, ly - 16, '#ffd23e', 5);
  line(c, lx - 38, ly - 34, lx + 4, ly - 34, '#ffd23e', 5);
  rr(c, lx + 12, ly - 44, 34, 28, 5, '#17877b', 2.4);
  line(c, lx + 29, ly - 44, lx + 29, ly - 16, '#fff3d6', 4.4);
  // rabbit (diff: ear bow)
  const bx = 540, by = 556;
  ell(c, bx, by - 18, 24, 19, '#e8ecf4'); circ(c, bx + 20, by - 34, 15, '#f4f7fc');
  ell(c, bx + 14, by - 62, 7, 22, '#f4f7fc', 2, -.24); ell(c, bx + 28, by - 62, 7, 22, '#f4f7fc', 2, .2);
  ell(c, bx + 14, by - 62, 3.4, 15, '#ffb3c8', 0, -.24); ell(c, bx + 28, by - 62, 3.4, 15, '#ffb3c8', 0, .2);
  circ(c, bx + 25, by - 36, 2.8, '#2b2135', 0); circ(c, bx + 34, by - 30, 2.6, '#ff8fb3', 0);
  circ(c, bx - 24, by - 24, 9, '#ffffff', 1.8);
  if (!alt.has('rabbit')) { poly(c, [[bx + 8, by - 48], [bx - 4, by - 56], [bx - 3, by - 41]], '#ff5e7a', 1.8);
    poly(c, [[bx + 8, by - 48], [bx + 19, by - 57], [bx + 20, by - 42]], '#ff5e7a', 1.8);
    circ(c, bx + 8, by - 48, 3.8, '#c62a4a', 1.4); }
  // sign (diff: number) + footprints + lanterns on posts
  signBoard(c, 36, 352, 118, alt.has('sign') ? 'NORTH 6' : 'NORTH 5', '#fff3d6', '#2a3a63', 22);
  const rfp = rng(808);
  for (let i = 0; i < 12; i++) ell(c, 210 + i * 26 + (i % 2) * 9, 540 - i * 3.4, 7, 4.4, 'rgba(150,175,215,0.75)', 0, .5);
  for (const px of [240, 500]) {
    rr(c, px - 4, 452, 8, 62, 3, '#5d4630', 2);
    circ(c, px, 440, 22, 'rgba(255,220,130,0.35)', 0);
    rr(c, px - 11, 428, 22, 26, 6, '#ffd98a', 2.4);
    line(c, px - 11, 441, px + 11, 441, INK, 2);
  }
  grain(c, 505, 420, 'rgba(255,255,255,0.07)'); vignette(c);
}

/* ================= 6 · Paper Moon Theatre ================= */
function drawTheatre(c, alt) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#2a1a44'], [.7, '#3d2560'], [1, '#241536']]);
  c.fillRect(0, 0, W, H);
  // painted backdrop: night rooftops
  rr(c, 92, 66, 576, 356, 14, grad(c, 0, 66, 0, 422, [[0, '#24356e'], [1, '#4a5a9e']]), 3);
  c.save(); c.beginPath(); c.roundRect(92, 66, 576, 356, 14); c.clip();
  const rst = rng(909);
  for (let i = 0; i < 80; i++) { const x = 100 + rst() * 560, y = 74 + rst() * 240;
    if (rst() > .82) star4(c, x, y, 6.4, '#fff3b0'); else circ(c, x, y, 1.8, '#fff3d6', 0); }
  // paper moon (diff: wink)
  const mx = 540, my = 150;
  circ(c, mx, my, 56, '#f7ead0', 3);
  circ(c, mx - 20, my - 18, 9, '#e8d8b8', 0); circ(c, mx + 26, my + 22, 7, '#e8d8b8', 0);
  circ(c, mx + 14, my - 30, 5.4, '#e8d8b8', 0);
  if (alt.has('moon')) curve(c, mx - 30, my - 4, mx - 18, my + 4, mx - 6, my - 4, '#2b2135', 4);
  else { circ(c, mx - 18, my - 6, 5, '#2b2135', 0); circ(c, mx - 16.4, my - 7.6, 1.7, '#fff', 0); }
  circ(c, mx + 20, my - 6, 5, '#2b2135', 0); circ(c, mx + 21.6, my - 7.6, 1.7, '#fff', 0);
  ell(c, mx - 34, my + 12, 9, 5.6, 'rgba(255,143,179,0.8)', 0);
  ell(c, mx + 34, my + 12, 9, 5.6, 'rgba(255,143,179,0.8)', 0);
  c.beginPath(); c.arc(mx, my + 8, 19, 0.35, Math.PI - 0.35);
  c.strokeStyle = '#2b2135'; c.lineWidth = 4; c.stroke();
  line(c, mx, my - 56, mx, 66, 'rgba(255,243,214,0.6)', 2.4);
  // rooftops silhouette with lit windows
  const roofs = [[92, 352, 120, 70], [196, 322, 104, 100], [288, 362, 132, 60], [408, 330, 96, 92], [492, 356, 176, 66]];
  for (const [x, y, w, h] of roofs) {
    rr(c, x, y, w, h, 3, '#1c2447', 0);
    poly(c, [[x - 8, y + 4], [x + w / 2, y - 34], [x + w + 8, y + 4]], '#141b38', 0);
    const rw = rng(x);
    for (let i = 0; i < 6; i++) rr(c, x + 12 + rw() * (w - 30), y + 12 + rw() * (h - 34), 13, 17, 3,
      rw() > .3 ? '#ffd98a' : '#33406e', 0);
  }
  // clock-tower prop (diff: time)
  rr(c, 150, 196, 54, 150, 5, '#2c3866', 2.6);
  poly(c, [[142, 200], [177, 150], [212, 200]], '#1c2447', 2.6);
  circ(c, 177, 232, 21, '#fff3d6', 3);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6;
    circ(c, 177 + Math.cos(a) * 16, 232 + Math.sin(a) * 16, 1.8, '#2b2135', 0); }
  if (alt.has('clock')) { line(c, 177, 232, 177, 218, '#2b2135', 4); line(c, 177, 232, 189, 238, '#2b2135', 3.4); }
  else { line(c, 177, 232, 166, 222, '#2b2135', 4); line(c, 177, 232, 192, 232, '#2b2135', 3.4); }
  rr(c, 164, 292, 26, 54, 12, '#ffd98a', 2.4);
  c.restore();
  // stage floor
  poly(c, [[60, 570], [110, 422], [650, 422], [700, 570]], '#8a5a34', 3);
  for (let i = 0; i < 7; i++) line(c, 92 + i * 8, 452 + i * 17, 668 - i * 8, 452 + i * 17, 'rgba(70,42,20,0.5)', 3.4);
  ell(c, 380, 496, 230, 40, 'rgba(255,220,150,0.30)', 0);
  // banner (diff: wording)
  curve(c, 210, 84, 380, 122, 550, 84, '#8a6a45', 4);
  rr(c, 252, 82, 256, 52, 10, '#fff3d6', 3);
  c.fillStyle = '#7a2a4a'; c.font = '800 27px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(alt.has('banner') ? 'ONE KNIGHT' : 'ONE NIGHT', 380, 109);
  for (const dx of [-110, 110]) circ(c, 380 + dx, 88, 5, '#a97a08', 1.6);
  // cardboard rocket (diff: window shape)
  const rx = 596, ry = 422;
  poly(c, [[rx - 30, ry], [rx - 30, ry - 92], [rx, ry - 150], [rx + 30, ry - 92], [rx + 30, ry]], '#e8ecf4', 3);
  poly(c, [[rx - 30, ry - 92], [rx, ry - 150], [rx + 30, ry - 92]], '#ff5147', 2.6);
  poly(c, [[rx - 30, ry - 40], [rx - 58, ry], [rx - 30, ry]], '#ff8a3d', 2.6);
  poly(c, [[rx + 30, ry - 40], [rx + 58, ry], [rx + 30, ry]], '#ff8a3d', 2.6);
  if (alt.has('rocket')) poly(c, [[rx, ry - 104], [rx + 15, ry - 82], [rx, ry - 60], [rx - 15, ry - 82]], '#7be0d4', 2.8);
  else circ(c, rx, ry - 82, 16, '#7be0d4', 2.8);
  circ(c, rx - 5, ry - 88, 4.4, 'rgba(255,255,255,0.85)', 0);
  rr(c, rx - 30, ry - 34, 60, 13, 5, '#ffd23e', 2.2);
  // bear with cello (diff: bow tie / hat)
  const bx = 238, by = 486;
  ell(c, bx, by - 44, 40, 46, '#8a5a3a'); ell(c, bx, by - 34, 25, 32, '#d9b088', 0);
  circ(c, bx, by - 108, 29, '#96683c');
  circ(c, bx - 24, by - 130, 12, '#96683c'); circ(c, bx + 24, by - 130, 12, '#96683c');
  circ(c, bx - 24, by - 130, 6, '#d9b088', 0); circ(c, bx + 24, by - 130, 6, '#d9b088', 0);
  ell(c, bx, by - 96, 15, 11, '#d9b088', 1.8);
  circ(c, bx, by - 102, 5.4, '#2b2135', 0);
  circ(c, bx - 11, by - 114, 3.6, '#2b2135', 0); circ(c, bx + 11, by - 114, 3.6, '#2b2135', 0);
  if (alt.has('bear')) { rr(c, bx - 26, by - 140, 52, 10, 5, '#2b2135', 2.2);
    rr(c, bx - 17, by - 168, 34, 30, 4, '#2b2135', 2.2); rr(c, bx - 17, by - 146, 34, 8, 3, '#ffd23e', 0); }
  else { poly(c, [[bx, by - 78], [bx - 17, by - 86], [bx - 16, by - 69]], '#c62a4a', 2);
    poly(c, [[bx, by - 78], [bx + 17, by - 86], [bx + 16, by - 69]], '#c62a4a', 2);
    circ(c, bx, by - 78, 5, '#7a2a4a', 1.6); }
  // cello
  c.save(); c.translate(bx + 52, by - 52); c.rotate(.28);
  ell(c, 0, 26, 27, 32, '#b05a2a', 2.8); ell(c, 0, -14, 21, 24, '#c06a34', 2.8);
  rr(c, -5, -86, 10, 56, 4, '#5d3a1f', 2.2);
  circ(c, 0, -92, 9, '#5d3a1f', 2.2);
  curve(c, -13, 6, -19, 22, -12, 38, '#3a2412', 3.4); curve(c, 13, 6, 19, 22, 12, 38, '#3a2412', 3.4);
  line(c, 0, -86, 0, 52, 'rgba(255,243,214,0.8)', 2.2);
  c.restore();
  line(c, bx + 96, by - 122, bx + 40, by - 30, '#5d3a1f', 4.4);
  ell(c, bx - 42, by - 52, 13, 30, '#7a4a2b', 2.2, .5);
  // fox actor in a coat (diff: bow tie colour)
  const fx = 400, fy = 500;
  line(c, fx - 13, fy - 58, fx - 16, fy, '#2b2135', 12); line(c, fx + 13, fy - 58, fx + 18, fy, '#2b2135', 12);
  poly(c, [[fx - 30, fy - 128], [fx + 30, fy - 128], [fx + 38, fy - 46], [fx - 38, fy - 46]], '#17877b', 3);
  poly(c, [[fx - 12, fy - 128], [fx + 12, fy - 128], [fx, fy - 84]], '#fff3d6', 2);
  for (const dy of [-70, -56]) circ(c, fx, fy + dy, 3.6, '#ffd23e', 1.2);
  line(c, fx - 28, fy - 116, fx - 56, fy - 76, '#17877b', 13);
  line(c, fx + 28, fy - 116, fx + 58, fy - 146, '#17877b', 13);
  circ(c, fx + 60, fy - 150, 8, '#f28c3d', 2);
  curve(c, fx - 34, fy - 56, fx - 72, fy - 44, fx - 78, fy - 14, '#e8762d', 17);
  circ(c, fx - 78, fy - 12, 10, '#fff7e8', 2);
  circ(c, fx, fy - 152, 27, '#f28c3d');
  poly(c, [[fx - 22, fy - 168], [fx - 18, fy - 196], [fx - 4, fy - 174]], '#e8762d', 2.4);
  poly(c, [[fx + 22, fy - 168], [fx + 18, fy - 196], [fx + 4, fy - 174]], '#e8762d', 2.4);
  ell(c, fx, fy - 138, 16, 11, '#fff7e8', 1.8);
  circ(c, fx, fy - 144, 5, '#2b2135', 0);
  circ(c, fx - 10, fy - 158, 3.6, '#2b2135', 0); circ(c, fx + 10, fy - 158, 3.6, '#2b2135', 0);
  poly(c, [[fx, fy - 124], [fx - 16, fy - 132], [fx - 15, fy - 116]], alt.has('fox') ? '#ffd23e' : '#ff5e5e', 2);
  poly(c, [[fx, fy - 124], [fx + 16, fy - 132], [fx + 15, fy - 116]], alt.has('fox') ? '#ffd23e' : '#ff5e5e', 2);
  circ(c, fx, fy - 124, 4.6, '#2b2135', 1.4);
  // rabbit magician (diff: flower in hat)
  const gx = 512, gy = 502;
  ell(c, gx, gy - 40, 27, 38, '#e8ecf4'); ell(c, gx, gy - 32, 16, 26, '#ffffff', 0);
  circ(c, gx, gy - 96, 23, '#f4f7fc');
  ell(c, gx - 12, gy - 142, 8.4, 30, '#f4f7fc', 2.2, -.18);
  ell(c, gx + 13, gy - 142, 8.4, 30, '#f4f7fc', 2.2, .22);
  ell(c, gx - 12, gy - 142, 4, 21, '#ffb3c8', 0, -.18);
  ell(c, gx + 13, gy - 142, 4, 21, '#ffb3c8', 0, .22);
  circ(c, gx - 8, gy - 100, 3.4, '#2b2135', 0); circ(c, gx + 8, gy - 100, 3.4, '#2b2135', 0);
  circ(c, gx, gy - 90, 3.6, '#ff8fb3', 0);
  c.beginPath(); c.arc(gx, gy - 88, 8, 0.35, Math.PI - 0.35);
  c.strokeStyle = '#2b2135'; c.lineWidth = 2.6; c.stroke();
  poly(c, [[gx, gy - 76], [gx - 15, gy - 84], [gx - 14, gy - 68]], '#7b4fa6', 2);
  poly(c, [[gx, gy - 76], [gx + 15, gy - 84], [gx + 14, gy - 68]], '#7b4fa6', 2);
  // top hat held out, with a surprise
  line(c, gx + 22, gy - 62, gx + 52, gy - 84, '#e8ecf4', 11);
  c.save(); c.translate(gx + 66, gy - 92); c.rotate(.5);
  rr(c, -30, -6, 60, 11, 5, '#2b2135', 2.4);
  rr(c, -20, -48, 40, 44, 5, '#33244a', 2.4);
  rr(c, -20, -18, 40, 11, 4, '#ff5e5e', 0);
  c.restore();
  if (alt.has('rabbit')) flower(c, gx + 66, gy - 140, 1.5, '#ff8fb3');
  else star4(c, gx + 66, gy - 142, 15, '#ffd23e');
  star4(c, gx + 36, gy - 128, 8, '#fff3b0'); star4(c, gx + 94, gy - 122, 7, '#fff3b0');
  ell(c, gx - 16, gy - 4, 17, 7, '#dfe6f2', 2); ell(c, gx + 18, gy - 4, 17, 7, '#dfe6f2', 2);
  // potted plant prop (diff: bloom colour)
  const px = 128, py = 500;
  poly(c, [[px - 30, py - 44], [px + 30, py - 44], [px + 21, py], [px - 21, py]], '#c65b39', 2.8);
  rr(c, px - 34, py - 56, 68, 15, 5, '#a34a2e', 2.4);
  for (let i = -2; i <= 2; i++)
    curve(c, px, py - 54, px + i * 17, py - 92, px + i * 24, py - 118 + Math.abs(i) * 12, '#2e9e62', 6.4);
  flower(c, px, py - 126, 1.35, alt.has('plant') ? '#7be0d4' : '#ff5e7a');
  flower(c, px - 44, py - 104, 1, '#ffd23e'); flower(c, px + 46, py - 108, 1, '#c99aff');
  // curtains + valance + footlights
  for (const side of [0, 1]) {
    const x0 = side ? W : 0, dir = side ? -1 : 1;
    c.beginPath(); c.moveTo(x0, 0);
    c.bezierCurveTo(x0 + dir * 108, 90, x0 + dir * 66, 300, x0 + dir * 96, 470);
    c.lineTo(x0 + dir * 40, 570); c.lineTo(x0, 570); c.closePath();
    shape(c, grad(c, x0, 0, x0 + dir * 110, 0, [[0, '#8e1f38'], [1, '#c62a4a']]), 3);
    for (let i = 1; i <= 3; i++)
      curve(c, x0 + dir * (22 * i), 6, x0 + dir * (30 * i), 240, x0 + dir * (16 * i + 14), 520, 'rgba(90,10,30,0.55)', 6);
    rr(c, x0 + dir * 58 - (side ? 26 : 0), 372, 26, 15, 7, '#ffd23e', 2.2);
  }
  c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, 44);
  for (let x = W; x > 0; x -= 76) c.quadraticCurveTo(x - 38, 84, x - 76, 44);
  c.closePath(); shape(c, '#a82340', 3);
  for (let x = 38; x < W; x += 76) circ(c, x, 58, 6, '#ffd23e', 1.8);
  for (let i = 0; i < 9; i++) {
    const x = 120 + i * 65;
    circ(c, x, 540, 21, 'rgba(255,220,130,0.32)', 0);
    circ(c, x, 540, 10, '#ffe9ad', 2.4);
    rr(c, x - 13, 548, 26, 12, 4, '#5d4630', 2);
  }
  grain(c, 909, 460, 'rgba(255,255,255,0.05)'); vignette(c);
}

SCENES.push(
  {
    id: 'bazaar', title: 'Balloon Bazaar at Dusk', sub: 'Spice, silk and one suspicious moon',
    ambient: 'embers', time: 180,
    diffs: [
      { id: 'moon', x: 112, y: 132, r: 80, label: 'The sun clocked off; the moon clocked in' },
      { id: 'rider', x: 252, y: 166, r: 42, label: 'The balloon rider changed shirts' },
      { id: 'balloon', x: 452, y: 138, r: 64, label: 'The big balloon traded its band for stars' },
      { id: 'bulb', x: 518, y: 388, r: 38, label: 'One bulb changed colour' },
      { id: 'awning', x: 154, y: 425, r: 58, label: 'The fruit-stall awning turned teal' },
      { id: 'sign', x: 404, y: 392, r: 58, label: 'SPICE & CO became SILK & CO' },
      { id: 'jar', x: 482, y: 488, r: 42, label: 'A jar went missing' },
      { id: 'camel', x: 182, y: 431, r: 50, label: 'The camel got a teal blanket' },
      { id: 'turban', x: 150, y: 486, r: 40, label: 'The shopper\u2019s turban turned red' },
    ],
    draw: drawBazaar,
  },
  {
    id: 'treehouse', title: 'Rainy Treehouse Library', sub: 'Quiet please — the owl is reading',
    ambient: 'rain', time: 190,
    diffs: [
      { id: 'clock', x: 388, y: 194, r: 38, label: 'The clock jumped an hour' },
      { id: 'flower', x: 462, y: 210, r: 42, label: 'Roof flowers vanished' },
      { id: 'books', x: 338, y: 278, r: 48, label: 'The books reshuffled themselves' },
      { id: 'owl', x: 152, y: 286, r: 42, label: 'The owl put on a scarf' },
      { id: 'cat', x: 474, y: 332, r: 44, label: 'The cat gained a bow' },
      { id: 'swing', x: 561, y: 324, r: 48, label: 'The swing cushion changed colour' },
      { id: 'sign', x: 162, y: 470, r: 58, label: 'QUIET became QUITE' },
      { id: 'frog', x: 636, y: 444, r: 60, label: 'The frog\u2019s umbrella turned gold' },
      { id: 'mushroom', x: 452, y: 506, r: 44, label: 'The mushroom lost its spots' },
      { id: 'jar', x: 712, y: 462, r: 46, label: 'Three fireflies escaped the jar' },
    ],
    draw: drawTreehouse,
  },
  {
    id: 'foxvillage', title: 'Snowy Fox Village', sub: 'Aurora overhead, cocoa presumably inside',
    ambient: 'snow', time: 180,
    diffs: [
      { id: 'aurora', x: 380, y: 118, r: 64, rx: 300, ry: 66, label: 'The aurora blushed pink' },
      { id: 'smoke', x: 200, y: 252, r: 52, label: 'Chimney smoke turned into a heart' },
      { id: 'topper', x: 262, y: 322, r: 42, label: 'The star topper became a bauble' },
      { id: 'sign', x: 95, y: 352, r: 56, label: 'NORTH 5 became NORTH 6' },
      { id: 'wreath', x: 140, y: 421, r: 46, label: 'The door wreath went missing' },
      { id: 'curtains', x: 616, y: 400, r: 62, label: 'Curtains appeared in the windows' },
      { id: 'snowman', x: 640, y: 452, r: 48, label: 'The snowman swapped scarf colours' },
      { id: 'fox', x: 78, y: 540, r: 46, label: 'The fox\u2019s tail tip turned black' },
      { id: 'gift', x: 313, y: 522, r: 46, label: 'The big gift turned purple' },
      { id: 'rabbit', x: 548, y: 508, r: 46, label: 'The rabbit lost its ear bow' },
    ],
    draw: drawFoxVillage,
  },
  {
    id: 'theatre', title: 'Paper Moon Theatre', sub: 'One night only — mind the spelling',
    ambient: 'confetti', time: 170,
    diffs: [
      { id: 'banner', x: 380, y: 108, r: 40, rx: 132, ry: 36, label: 'ONE NIGHT became ONE KNIGHT' },
      { id: 'moon', x: 540, y: 150, r: 62, label: 'The paper moon winked' },
      { id: 'clock', x: 177, y: 232, r: 44, label: 'The tower clock changed its mind' },
      { id: 'rocket', x: 596, y: 340, r: 48, label: 'The rocket window turned diamond' },
      { id: 'bear', x: 238, y: 366, r: 54, label: 'Bow tie became a top hat' },
      { id: 'fox', x: 400, y: 376, r: 44, label: 'The fox\u2019s bow tie turned gold' },
      { id: 'rabbit', x: 578, y: 362, r: 48, label: 'A flower bloomed from the hat' },
      { id: 'plant', x: 128, y: 374, r: 48, label: 'The stage bloom changed colour' },
    ],
    draw: drawTheatre,
  },
);
