// BORROWED HEIGHT input + boot: mouse clicks the priced cards (or the ring to dive),
// keys fly the crossing between decisions. ?shot=cover|thermal|sink|ledger renders
// one deterministic frame for screenshots; otherwise the full season plays.
import { createSeason, startSeason, applyDecision, applyRefit, stepFlight } from './engine.js';
import { stageShot } from './scenes.js';
import { drawFrame, drawGame, CARD_RECTS, RING_POS, W, H } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let state = createSeason(1912);
const keys = new Set();
let muted = false, audio = null, lastBeep = 0;
function beep(freq, dur, gain = 0.05, type = 'sine') { // WebAudio, generated, mutable
  if (muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch (e) { /* no audio in this browser: the game still flies */ }
}
const SOUNDS = { dive: () => beep(880, 0.35, 0.06, 'triangle'), thermal: () => beep(1320, 0.4, 0.04),
  engine: () => beep(140, 0.5, 0.07, 'sawtooth'), land: () => beep(520, 0.4, 0.05, 'triangle') };
function choose(i) {
  if (state.phase === 'decision') { const o = applyDecision(state, i); if (o && SOUNDS[o.kind]) SOUNDS[o.kind](); }
  else if (state.phase === 'refit') { applyRefit(state, i); beep(700, 0.2, 0.04); }
}
function restart() { state = createSeason(1912); startSeason(state); }
canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (state.phase === 'title') { startSeason(state); beep(660, 0.25); return; }
  if (state.phase === 'end') { restart(); return; }
  for (let i = 0; i < 3; i++) { const c = CARD_RECTS[i];
    if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) { choose(i); return; } }
  const dx = x - RING_POS.x, dy = y - RING_POS.y;
  if (dx * dx + dy * dy < RING_POS.r * RING_POS.r) choose(0); // click the ring: dive for it
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  if (k === 'enter') { if (state.phase === 'title') startSeason(state); else if (state.phase === 'end') restart(); }
  else if (k === '1' || k === '2' || k === '3') choose(Number(k) - 1);
  else if (k === 'c') state.camera = state.camera === 'chase' ? 'cockpit' : 'chase';
  else if (k === 'm') muted = !muted;
  keys.add(k);
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
function inputFromKeys() {
  return {
    pitch: (keys.has('w') || keys.has('arrowup') ? 1 : 0) + (keys.has('s') || keys.has('arrowdown') ? -1 : 0),
    bank: (keys.has('d') || keys.has('arrowright') ? 1 : 0) + (keys.has('a') || keys.has('arrowleft') ? -1 : 0),
    throttle: (keys.has('shift') ? 1 : 0) + (keys.has('control') ? -1 : 0),
    circle: keys.has(' '),
  };
}
if (shot) { // screenshot mode: one exact frame, no clock, no randomness
  const staged = stageShot(shot);
  drawFrame(ctx, staged.frame, staged.state, params.get('variant') || 'a');
  document.title = 'BORROWED HEIGHT - ' + staged.frame;
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (state.phase === 'maneuver' || state.phase === 'fly') stepFlight(state, inputFromKeys(), dt);
    if (state.vario > 3 && now - lastBeep > 650) { lastBeep = now; beep(1180, 0.12, 0.025); } // vario sings in lift
    drawGame(ctx, state, now / 1000);
    const el = document.getElementById('status');
    if (el) el.textContent = 'ALT ' + Math.round(state.alt) + ' FT, SPD ' + Math.round(state.spd) +
      ' KT, HDG ' + Math.round(state.hdg) + ', score ' + Math.round(state.score) + '. ' + state.message;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
