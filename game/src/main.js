// Echo & Odd — game logic: twin panels, gold rings, combo clock, twin loupe.
import { SCENES, W, H } from './scenes.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const cvL = $('cv-left'), cvR = $('cv-right');
const ctxL = cvL.getContext('2d'), ctxR = cvR.getContext('2d');
const SCALE = 2; // canvas backing store is 1520x1140, scene coords are 760x570

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const state = {
  mode: 'menu',           // menu | play | win | timeup
  scene: 0,
  difficulty: 'normal',   // relaxed | normal | expert
  found: new Set(),
  score: 0, combo: 0, bestCombo: 0, mistakes: 0,
  hintsLeft: 3, hintsUsed: 0,
  timeLeft: 180, timeTotal: 180, elapsed: 0,
  loupe: false, sound: true,
  mouse: null,            // {x, y} in scene coords, shared by both panels
  cursor: { x: W / 2, y: H / 2, active: false },
  hint: null,             // {x, y, until}
  wrongs: [],             // {x, y, until}
  floaters: [],           // {x, y, text, until, col}
  lastFindAt: -99,
};
let cacheL = null, cacheR = null;
let startedAt = performance.now();
let frozenT = SHOT ? 12.5 : null;

// ---------- persistence (best stars per scene) ----------
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('echo-odd:' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('echo-odd:' + k, JSON.stringify(v)); } catch { /* offline file:// */ } },
};

// ---------- sound (WebAudio, no assets) ----------
let audio = null;
function tone(freq, t0, dur, type = 'sine', vol = 0.16) {
  if (!state.sound) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, audio.currentTime + t0);
    g.gain.linearRampToValueAtTime(vol, audio.currentTime + t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + t0 + dur);
    o.connect(g).connect(audio.destination);
    o.start(audio.currentTime + t0); o.stop(audio.currentTime + t0 + dur + 0.05);
  } catch { /* no audio device */ }
}
const sfx = {
  find(combo) { const base = 523 * Math.pow(2, Math.min(combo, 8) / 12);
    tone(base, 0, .22, 'triangle', .2); tone(base * 1.5, .07, .26, 'triangle', .18); tone(base * 2, .14, .3, 'sine', .12); },
  wrong() { tone(160, 0, .22, 'sawtooth', .07); tone(118, .05, .26, 'sawtooth', .06); },
  hint() { tone(1318, 0, .3, 'sine', .1); tone(1760, .1, .38, 'sine', .09); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * .13, .5, 'triangle', .18)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * .2, .45, 'triangle', .14)); },
  click() { tone(880, 0, .08, 'triangle', .08); },
};

// ---------- scene rendering ----------
function renderCache(scene) {
  const mk = (alt) => {
    const cv = document.createElement('canvas');
    cv.width = W * SCALE; cv.height = H * SCALE;
    const c = cv.getContext('2d');
    c.scale(SCALE, SCALE);
    scene.draw(c, alt);
    return cv;
  };
  cacheL = mk(new Set());
  cacheR = mk(new Set(scene.diffs.map((d) => d.id)));
}

// Ambient particles: identical in both panels, so they can never be a "diff".
function ambient(c, kind, t) {
  const N = kind === 'rain' ? 90 : 42;
  for (let i = 0; i < N; i++) {
    const seed = i * 137.5;
    const px = (seed * 7.13) % W;
    if (kind === 'rain') {
      const y = ((seed * 3.7 + t * 430) % (H + 40)) - 20;
      c.beginPath(); c.moveTo(px, y); c.lineTo(px - 5, y + 17);
      c.strokeStyle = 'rgba(190,225,245,0.5)'; c.lineWidth = 2; c.stroke();
    } else if (kind === 'snow') {
      const y = ((seed * 3.7 + t * 34) % (H + 20)) - 10;
      const x = px + Math.sin(t * 1.3 + i) * 13;
      c.beginPath(); c.arc(x, y, 2.2 + (i % 3), 0, 7);
      c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill();
    } else if (kind === 'bubbles') {
      const y = H - ((seed * 3.7 + t * 42) % (H + 30));
      const x = px + Math.sin(t * 2 + i * 1.7) * 8;
      c.beginPath(); c.arc(x, y, 2.6 + (i % 4) * 1.4, 0, 7);
      c.strokeStyle = 'rgba(210,245,255,0.65)'; c.lineWidth = 1.7; c.stroke();
    } else if (kind === 'petals') {
      const y = ((seed * 3.7 + t * 30) % (H + 30)) - 15;
      const x = px + Math.sin(t * 1.6 + i * 2.1) * 26;
      c.save(); c.translate(x, y); c.rotate(t * 1.4 + i);
      c.beginPath(); c.ellipse(0, 0, 7, 4, 0, 0, 7);
      c.fillStyle = i % 3 ? 'rgba(255,183,213,0.8)' : 'rgba(255,243,214,0.85)'; c.fill(); c.restore();
    } else if (kind === 'embers') {
      const y = H - ((seed * 3.7 + t * 26) % (H + 30));
      const x = px + Math.sin(t * 1.8 + i * 2.4) * 18;
      c.beginPath(); c.arc(x, y, 2 + (i % 3), 0, 7);
      c.fillStyle = 'rgba(255,214,130,0.8)'; c.fill();
    } else if (kind === 'confetti') {
      const y = ((seed * 3.7 + t * 46) % (H + 30)) - 15;
      const x = px + Math.sin(t * 2.2 + i * 1.9) * 16;
      c.save(); c.translate(x, y); c.rotate(t * 2.6 + i * 1.3);
      c.fillStyle = ['#ffd23e', '#ff8fb3', '#7be0d4', '#c99aff'][i % 4];
      c.fillRect(-5, -2.6, 10, 5.2); c.restore();
    }
  }
}

function ring(c, x, y, r, n, t) {
  const pulse = 1 + Math.sin(t * 3.2) * 0.025;
  c.save();
  c.beginPath(); c.arc(x, y, r * pulse, 0, 7);
  c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 8.5; c.stroke();
  c.beginPath(); c.arc(x, y, r * pulse, 0, 7);
  c.strokeStyle = '#f5b921'; c.lineWidth = 5; c.stroke();
  // numbered seal at the top of the ring
  const sx = x + r * pulse * 0.72, sy = y - r * pulse * 0.72;
  c.beginPath(); c.arc(sx, sy, 14, 0, 7);
  c.fillStyle = '#f5b921'; c.fill();
  c.strokeStyle = '#fff7e8'; c.lineWidth = 3.4; c.stroke();
  c.fillStyle = '#4a3200'; c.font = '800 16px "Trebuchet MS",sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(String(n), sx, sy + 1);
  c.restore();
}

function drawPanel(ctx, cache, t, now) {
  const scene = SCENES[state.scene];
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(cache, 0, 0, W, H);
  ambient(ctx, scene.ambient, t);

  // twin loupe: the same zoomed circle on both panels
  if (state.loupe && state.mouse && state.mode === 'play') {
    const { x, y } = state.mouse, R = 92, Z = 1.9;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.clip();
    ctx.drawImage(cache, (x - R / Z) * SCALE, (y - R / Z) * SCALE, (2 * R / Z) * SCALE, (2 * R / Z) * SCALE, x - R, y - R, 2 * R, 2 * R);
    ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, R, 0, 7);
    ctx.strokeStyle = '#fff7e8'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, R, 0, 7);
    ctx.strokeStyle = '#17b8a6'; ctx.lineWidth = 3.6; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y);
    ctx.moveTo(x, y - 13); ctx.lineTo(x, y + 13);
    ctx.strokeStyle = 'rgba(23,184,166,0.85)'; ctx.lineWidth = 2.6; ctx.stroke();
  }

  // hint firefly ring
  if (state.hint && now < state.hint.until) {
    const { x, y } = state.hint;
    const rr2 = 56 + Math.sin(t * 6) * 9;
    ctx.beginPath(); ctx.arc(x, y, rr2, 0, 7);
    ctx.strokeStyle = 'rgba(123,224,212,0.95)'; ctx.lineWidth = 5;
    ctx.setLineDash([12, 9]); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 5; i++) {
      const a = t * 2.6 + i * (Math.PI * 2 / 5);
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2, 5.4, 0, 7);
      ctx.fillStyle = '#fff3b0'; ctx.fill();
    }
  }

  // found rings (numbered in find order)
  let n = 0;
  for (const id of state.found) {
    n++;
    const d = scene.diffs.find((q) => q.id === id);
    if (d) ring(ctx, d.x, d.y, Math.min(d.r, 46), n, t);
  }

  // wrong-click X marks
  for (const w of state.wrongs) {
    if (now > w.until) continue;
    const a = Math.min(1, (w.until - now) / 350);
    ctx.save(); ctx.globalAlpha = a;
    ctx.beginPath(); ctx.arc(w.x, w.y, 24, 0, 7);
    ctx.strokeStyle = '#ff5147'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w.x - 11, w.y - 11); ctx.lineTo(w.x + 11, w.y + 11);
    ctx.moveTo(w.x + 11, w.y - 11); ctx.lineTo(w.x - 11, w.y + 11);
    ctx.stroke();
    ctx.restore();
  }

  // keyboard cursor
  if (state.cursor.active && state.mode === 'play') {
    const { x, y } = state.cursor;
    ctx.beginPath(); ctx.arc(x, y, 26, 0, 7);
    ctx.strokeStyle = '#fff7e8'; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 26, 0, 7);
    ctx.strokeStyle = '#ff6b5e'; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fillStyle = '#ff6b5e'; ctx.fill();
  }

  // floating score text
  for (const f of state.floaters) {
    if (now > f.until) continue;
    const p = 1 - (f.until - now) / 1100;
    ctx.save(); ctx.globalAlpha = 1 - p * p;
    ctx.font = '800 27px "Trebuchet MS",sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(43,33,53,0.85)';
    const yy = f.y - 34 - p * 44;
    ctx.strokeText(f.text, f.x, yy);
    ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, yy);
    ctx.restore();
  }
}

// ---------- HUD ----------
function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function message(main, sub) {
  $('message').innerHTML = sub ? `${main}<small>${sub}</small>` : main;
  $('status').textContent = main;
}
function updateHUD() {
  const scene = SCENES[state.scene];
  const left = scene.diffs.length - state.found.size;
  $('scene-kicker').textContent = `Diorama ${state.scene + 1} of ${SCENES.length} · ${scene.sub}`;
  $('scene-name').textContent = scene.title;
  $('hud-left').textContent = left;
  $('hud-time').textContent = state.difficulty === 'relaxed' ? '∞' : fmtTime(state.timeLeft);
  $('stat-time').classList.toggle('warn', state.difficulty !== 'relaxed' && state.timeLeft <= 30 && state.mode === 'play');
  $('hud-combo').textContent = `×${1 + state.combo}`;
  $('hud-score').textContent = state.score.toLocaleString('en-US');
  $('hint-count').textContent = `(${state.hintsLeft})`;
  $('btn-hint').disabled = state.hintsLeft <= 0 || state.mode !== 'play';
  $('btn-loupe').classList.toggle('on', state.loupe);
  const fill = $('timerfill');
  const frac = state.difficulty === 'relaxed' ? 1 : Math.max(0, state.timeLeft / state.timeTotal);
  fill.style.width = `${frac * 100}%`;
  fill.classList.toggle('low', frac < 0.18);
  const pips = $('pips');
  if (pips.childElementCount !== scene.diffs.length) {
    pips.innerHTML = scene.diffs.map((_, i) => `<div class="pip">${i + 1}</div>`).join('');
  }
  [...pips.children].forEach((el, i) => el.classList.toggle('found', i < state.found.size));
}

// ---------- game flow ----------
function startScene(idx) {
  state.scene = ((idx % SCENES.length) + SCENES.length) % SCENES.length;
  const scene = SCENES[state.scene];
  state.mode = 'play';
  state.found = new Set();
  state.score = 0; state.combo = 0; state.bestCombo = 0; state.mistakes = 0;
  state.hintsLeft = state.difficulty === 'expert' ? 2 : 3;
  state.hintsUsed = 0;
  state.timeTotal = state.difficulty === 'expert' ? 105 : scene.time;
  state.timeLeft = state.timeTotal;
  state.elapsed = 0;
  state.hint = null; state.wrongs = []; state.floaters = [];
  state.cursor = { x: W / 2, y: H / 2, active: false };
  renderCache(scene);
  $('menu').classList.remove('show');
  $('win').classList.remove('show');
  $('timeup').classList.remove('show');
  message(`Find all ${scene.diffs.length} differences.`,
    'Click the spot in either picture — a gold ring marks both sides. Fast finds build your combo.');
  updateHUD();
}
function stars() {
  let s = 3;
  if (state.mistakes >= 2 || state.hintsUsed >= 1) s--;
  if (state.mistakes >= 5 || state.hintsUsed >= 2 ||
      (state.difficulty !== 'relaxed' && state.timeLeft < state.timeTotal * 0.18)) s--;
  return Math.max(1, s);
}
function winScene() {
  state.mode = 'win';
  const bonus = state.difficulty === 'relaxed' ? 0 : Math.ceil(state.timeLeft) * 5;
  state.score += bonus;
  const st = stars();
  const prev = store.get('stars', {});
  if (st > (prev[SCENES[state.scene].id] || 0)) { prev[SCENES[state.scene].id] = st; store.set('stars', prev); }
  $('win-stars').innerHTML = '★'.repeat(st) + `<i>${'★'.repeat(3 - st)}</i>`;
  $('win-title').textContent = st === 3 ? 'Flawless eyes!' : 'Every oddity found!';
  $('win-sub').textContent = `${SCENES[state.scene].title} is itself again` +
    (bonus ? ` — time bonus +${bonus}.` : '.');
  $('win-score').textContent = state.score.toLocaleString('en-US');
  $('win-time').textContent = state.difficulty === 'relaxed' ? '∞' : fmtTime(state.timeLeft);
  $('win-miss').textContent = state.mistakes;
  $('win-combo').textContent = `×${1 + state.bestCombo}`;
  $('btn-next').firstChild.textContent =
    state.scene === SCENES.length - 1 ? 'Back to the first diorama →' : 'Next diorama →';
  $('win').classList.add('show');
  message('Every oddity found!', 'All rings placed — pick the next diorama when ready.');
  sfx.win();
  updateHUD();
}
function timeUp() {
  state.mode = 'timeup';
  const scene = SCENES[state.scene];
  $('timeup-sub').textContent =
    `${scene.diffs.length - state.found.size} oddities are still hiding in ${scene.title}.`;
  $('tu-found').textContent = `${state.found.size} / ${scene.diffs.length}`;
  $('tu-score').textContent = state.score.toLocaleString('en-US');
  $('tu-miss').textContent = state.mistakes;
  $('timeup').classList.add('show');
  sfx.lose();
  updateHUD();
}

function clickAt(x, y, frameEl) {
  if (state.mode !== 'play') return 'ignored';
  const scene = SCENES[state.scene];
  const now = performance.now();
  const slack = state.difficulty === 'expert' ? 0.78 : 1;
  // Normalised distance: 1 = on the ring edge. Wide diffs (aurora band,
  // tram stripe, theatre banner) carry an ellipse rx/ry instead of a circle.
  const norm = (d) => d.rx
    ? Math.hypot((x - d.x) / (d.rx * slack), (y - d.y) / (d.ry * slack))
    : Math.hypot(x - d.x, y - d.y) / (d.r * slack);
  let best = null, bestDist = 1e9;
  for (const d of scene.diffs) {
    if (state.found.has(d.id)) continue;
    const dist = norm(d);
    if (dist <= 1 && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best) {
    const quick = state.elapsed - state.lastFindAt < 9;
    state.combo = quick ? Math.min(state.combo + 1, 7) : 0;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.lastFindAt = state.elapsed;
    const pts = 100 + state.combo * 25;
    state.score += pts;
    state.found.add(best.id);
    state.hint = null;
    state.floaters.push({ x: best.x, y: best.y, text: `+${pts}`, until: now + 1100, col: '#ffd23e' });
    const left = scene.diffs.length - state.found.size;
    sfx.find(state.combo);
    if (left === 0) { updateHUD(); winScene(); return 'win'; }
    message(best.label + '.', left === 1 ? 'One more hiding somewhere…' : `${left} still hiding. Keep the combo alive!`);
    updateHUD();
    return 'found';
  }
  // already-found spot: gentle no-op
  for (const d of scene.diffs) {
    if (state.found.has(d.id) && norm(d) <= 1) return 'already';
  }
  state.mistakes++;
  state.combo = 0;
  if (state.difficulty !== 'relaxed') state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.wrongs.push({ x, y, until: now + 750 });
  state.floaters.push({ x, y, text: state.difficulty === 'relaxed' ? 'Nope!' : '−5s', until: now + 1100, col: '#ff8a80' });
  if (frameEl) { frameEl.classList.remove('shake'); void frameEl.offsetWidth; frameEl.classList.add('shake'); }
  sfx.wrong();
  message('That part is identical.', state.difficulty === 'relaxed'
    ? 'Combo reset. Try the twin loupe (L) for a closer look.'
    : 'Combo reset and 5 seconds gone. Try the twin loupe (L).');
  updateHUD();
  if (state.difficulty !== 'relaxed' && state.timeLeft <= 0) timeUp();
  return 'wrong';
}

function useHint() {
  if (state.mode !== 'play' || state.hintsLeft <= 0) return;
  const scene = SCENES[state.scene];
  const left = scene.diffs.filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  state.hintsLeft--; state.hintsUsed++; state.combo = 0;
  state.hint = { x: d.x, y: d.y, until: performance.now() + 2600 };
  sfx.hint();
  message('A hint firefly circles one hiding spot.', 'Ring it before the fireflies drift away.');
  updateHUD();
}

// ---------- menu ----------
function buildMenu() {
  const best = store.get('stars', {});
  const cards = $('cards');
  cards.innerHTML = '';
  SCENES.forEach((scene, i) => {
    const card = document.createElement('div');
    card.className = 'card';
    const cv = document.createElement('canvas');
    cv.width = 380; cv.height = 285;
    const c = cv.getContext('2d');
    c.scale(380 / W, 285 / H);
    scene.draw(c, new Set());
    const st = best[scene.id] || 0;
    card.appendChild(cv);
    const t = document.createElement('div');
    t.className = 't';
    t.innerHTML = `<b>${i + 1}. ${scene.title}</b><span>${scene.diffs.length} differences</span>`;
    card.appendChild(t);
    const s = document.createElement('div');
    s.className = 'stars';
    s.innerHTML = '★'.repeat(st) + `<i>${'★'.repeat(3 - st)}</i>`;
    card.appendChild(s);
    card.addEventListener('click', () => { sfx.click(); startScene(i); });
    cards.appendChild(card);
  });
}
function showMenu() {
  state.mode = 'menu';
  buildMenu();
  $('win').classList.remove('show');
  $('timeup').classList.remove('show');
  $('menu').classList.add('show');
  updateHUD();
}

// ---------- input ----------
function toScene(e, cv) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
for (const [cv, frame] of [[cvL, $('frame-left')], [cvR, $('frame-right')]]) {
  cv.addEventListener('pointermove', (e) => { state.mouse = toScene(e, cv); });
  cv.addEventListener('pointerleave', () => { state.mouse = null; });
  cv.addEventListener('pointerdown', (e) => {
    const p = toScene(e, cv);
    state.mouse = p;
    clickAt(p.x, p.y, frame);
  });
}
$('btn-hint').addEventListener('click', useHint);
$('btn-loupe').addEventListener('click', () => { state.loupe = !state.loupe; sfx.click(); updateHUD(); });
$('btn-scenes').addEventListener('click', () => { sfx.click(); showMenu(); });
$('btn-sound').addEventListener('click', (e) => {
  state.sound = !state.sound;
  e.currentTarget.firstChild.textContent = state.sound ? '♪ Sound' : '♪ Muted';
  if (state.sound) sfx.click();
});
$('btn-again').addEventListener('click', () => startScene(state.scene));
$('btn-retry').addEventListener('click', () => startScene(state.scene));
$('btn-next').addEventListener('click', () => startScene(state.scene + 1));
$('btn-menu2').addEventListener('click', showMenu);
$('btn-menu3').addEventListener('click', showMenu);
$('difficulty').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  state.difficulty = b.dataset.d;
  [...$('difficulty').children].forEach((el) => el.classList.toggle('sel', el === b));
  sfx.click();
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (state.mode === 'menu') {
    const n = parseInt(k, 10);
    if (n >= 1 && n <= SCENES.length) startScene(n - 1);
    return;
  }
  if (k === 'escape') { showMenu(); return; }
  if (state.mode === 'win' && (k === 'enter' || k === ' ')) { e.preventDefault(); startScene(state.scene + 1); return; }
  if ((state.mode === 'win' || state.mode === 'timeup') && k === 'r') { startScene(state.scene); return; }
  if (state.mode !== 'play') return;
  const step = e.shiftKey ? 42 : 17;
  if (k.startsWith('arrow')) {
    e.preventDefault();
    state.cursor.active = true;
    if (k === 'arrowleft') state.cursor.x = Math.max(8, state.cursor.x - step);
    if (k === 'arrowright') state.cursor.x = Math.min(W - 8, state.cursor.x + step);
    if (k === 'arrowup') state.cursor.y = Math.max(8, state.cursor.y - step);
    if (k === 'arrowdown') state.cursor.y = Math.min(H - 8, state.cursor.y + step);
  } else if (k === 'enter' || k === ' ') {
    e.preventDefault();
    state.cursor.active = true;
    clickAt(state.cursor.x, state.cursor.y, null);
  } else if (k === 'h') useHint();
  else if (k === 'l') { state.loupe = !state.loupe; updateHUD(); }
  else if (k === 'm') $('btn-sound').click();
  else if (k === 'r') startScene(state.scene);
});

// ---------- stage scaling ----------
function fit() {
  const s = Math.min(innerWidth / 1600, innerHeight / 900);
  stage.style.transform = `translate(-50%,-50%) scale(${s})`;
}
window.addEventListener('resize', fit);
fit();

// ---------- main loop ----------
let lastNow = performance.now();
function loop(now) {
  const dt = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  if (state.mode === 'play' && !SHOT) {
    state.elapsed += dt;
    if (state.difficulty !== 'relaxed') {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) { state.timeLeft = 0; updateHUD(); timeUp(); }
      else if (Math.ceil(state.timeLeft) !== Math.ceil(state.timeLeft + dt)) updateHUD();
    }
  }
  const t = frozenT ?? (now - startedAt) / 1000;
  if (cacheL && cacheR) {
    drawPanel(ctxL, cacheL, t, now);
    drawPanel(ctxR, cacheR, t, now);
  }
  requestAnimationFrame(loop);
}

// ---------- boot + screenshot staging ----------
function stageShot(name) {
  state.sound = false;
  if (name === 'menu') {
    startScene(0);
    // pretend two scenes are starred for the menu shot
    store.set('stars', { terraces: 3, coral: 2, bazaar: 3 });
    showMenu();
    return;
  }
  if (name === 'play1') {
    startScene(0);
    state.elapsed = 64; state.timeLeft = 116;
    for (const id of ['sun', 'kite', 'roof', 'sign']) {
      const d = SCENES[0].diffs.find((q) => q.id === id);
      state.lastFindAt = state.elapsed - 2;
      clickAt(d.x, d.y, null);
    }
    state.cursor = { x: 372, y: 308, active: true };
    message('The hut roof turned purple.', '6 still hiding. Keep the combo alive!');
    updateHUD();
    return;
  }
  if (name === 'play2') {
    startScene(1);
    state.elapsed = 48; state.timeLeft = 132;
    for (const id of ['jelly', 'turtle', 'stripe']) {
      const d = SCENES[1].diffs.find((q) => q.id === id);
      state.lastFindAt = state.elapsed - 2;
      clickAt(d.x, d.y, null);
    }
    state.loupe = true;
    state.mouse = { x: 264, y: 356 };
    message('The tram stripe turned purple.', '6 still hiding — the twin loupe zooms both pictures at once.');
    updateHUD();
    return;
  }
  if (name === 'win') {
    startScene(5);
    state.elapsed = 92; state.timeLeft = 78;
    for (const d of SCENES[5].diffs) {
      state.lastFindAt = state.elapsed - 2;
      clickAt(d.x, d.y, null);
    }
    return;
  }
  const m = name && name.match(/^scene(\d)$/);
  if (m) {
    const idx = Number(m[1]);
    startScene(idx);
    state.elapsed = 55; state.timeLeft = 125;
    for (const d of SCENES[idx].diffs.slice(0, 4)) {
      state.lastFindAt = state.elapsed - 2;
      clickAt(d.x, d.y, null);
    }
    updateHUD();
    return;
  }
  startScene(0);
}

if (SHOT) stageShot(SHOT);
else { startScene(0); showMenu(); }
requestAnimationFrame(loop);

// Test hooks (used by the maker's headless checks; harmless in play).
window.__echo = { state, SCENES, startScene, clickAt, useHint, showMenu };
