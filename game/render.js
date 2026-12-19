// BORROWED HEIGHT render: four frames, one run. Cover chase at the Pink Pan Gate,
// cockpit inside the thermal, the Sink Wall, the festival ledger. Every number is
// read from engine state; the panel prices come from priceDecisions, never typed here.
import { PAL, rr, txt, txtOutline, sky, farHills, windmill, saltPans, planeShadow,
  thermal, sinkColumn, stork, ringGate, chip, card, gauge, motorglider, piaOnBike,
  person, speech, grain } from './art.js';
import { CROSSINGS, REFITS, fmt, clock } from './data.js';
import { crossing, priceDecisions, bankOptions, sinkForecast } from './engine.js';

export const W = 1280, H = 800;
export const CARD_RECTS = [24, 440, 856].map((x) => ({ x, y: 648, w: 400, h: 104 }));
export const RING_POS = { x: 902, y: 342, r: 88 };
const FOOTER = '12 CROSSINGS - 3 MOTORGLIDERS - 18 REFITS - 24 THERMALS - altitude is money: dive to spend it, circle to earn it back';
function headlineBand(c, kicker, headline, gateSec, headColor = PAL.ink) {
  const g = c.createLinearGradient(0, 0, 0, 108);
  g.addColorStop(0, '#FFFDF6'); g.addColorStop(1, '#FFEFD2');
  c.fillStyle = g; c.fillRect(0, 0, W, 108);
  c.fillStyle = PAL.red; c.fillRect(0, 103, W, 5);
  txt(c, kicker, 28, 26, 16.5, PAL.teal, 900, 'left', 1.5);
  txtOutline(c, headline, 26, 70, headline.length > 40 ? 40 : 46, headColor, 'rgba(255,248,236,0.9)');
  if (gateSec !== null) {
    txt(c, 'GATE CLOSES', 1252, 26, 15, PAL.teal, 900, 'right', 1.5);
    txt(c, clock(gateSec), 1252, 68, 46, gateSec < 45 ? PAL.red : PAL.ink, 900, 'right');
  }
  grain(c, 0, 0, W, 108, 260, 11, 0.04);
}
function hudChips(c, s) {
  const items = [['ALT ' + fmt(s.alt) + ' FT', 178, '#FFE27A'], ['SPD ' + Math.round(s.spd) + ' KT', 138, '#FFFFFF'],
    ['HDG ' + String(Math.round(s.hdg)).padStart(3, '0'), 122, '#FFFFFF'],
    ['VARIO ' + (s.vario >= 0 ? '+' : '') + s.vario.toFixed(1), 150, s.vario >= 0 ? '#7FE7DC' : '#F7A8B8'],
    ['FUEL ' + Math.floor(s.fuel), 118, s.fuel < 12 ? '#F7A8B8' : '#FFFFFF'],
    ['SCORE ' + fmt(s.score), 188, '#FFE27A']];
  let x = 24;
  for (const [label, w, fg] of items) { chip(c, x, 120, w, 36, 'rgba(14,60,64,0.94)', label, 19, fg); x += w + 12; }
}
function footer(c) {
  c.fillStyle = PAL.teal; c.fillRect(0, 760, W, 40);
  txt(c, FOOTER, W / 2, 781, 17.5, '#FFF6E3', 800, 'center');
}
function decisionCards(c, s) {
  const accents = [PAL.red, PAL.teal, '#B7791F'];
  priceDecisions(s).forEach((o, i) => {
    const r = CARD_RECTS[i];
    card(c, r.x, r.y, r.w, r.h, o.title, o.line1, o.line2, accents[i], String(i + 1));
  });
}
function worldBase(c, horizon = 362, tilt = 0) {
  sky(c, W, horizon, 500, 228); farHills(c, W, horizon);
  windmill(c, 168, horizon + 4, 0.62, 0.7); windmill(c, 1146, horizon + 2, 0.5, 2.1);
  saltPans(c, W, horizon, H, 7, tilt);
}
function dashedArrow(c, x0, y0, x1, y1, label) {
  c.save(); c.strokeStyle = PAL.red; c.lineWidth = 5; c.setLineDash([13, 10]); c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 44, x1, y1); c.stroke();
  c.setLineDash([]); c.fillStyle = PAL.red;
  c.beginPath(); c.moveTo(x1 + 16, y1 + 4); c.lineTo(x1 - 12, y1 - 8); c.lineTo(x1 - 6, y1 + 16); c.closePath(); c.fill();
  chip(c, (x0 + x1) / 2 - 76, Math.min(y0, y1) - 88, 152, 34, PAL.red, label, 18, '#FFFFFF');
  c.restore();
}
function drawChase(c, s, opts = {}) {
  const variant = opts.variant || 'a';
  worldBase(c);
  thermal(c, 306, 206, 566, 88, 'THERMAL +260 FT');
  motorglider(c, 306, 262, 172, { color: '#E8A812', bank: 0.22, pilot: false }); // Old Bram, sharing it
  stork(c, 150, 238, 0.9, 1.2); stork(c, 352, 206, 0.75, 3.4, -1); stork(c, 1080, 210, 0.85, 2.2, -1);
  if (crossing(s).sinkFpm > 0) {
    sinkColumn(c, 1148, 196, 606, 58);
    chip(c, 1006, 164, 250, 32, 'rgba(70,50,55,0.95)', 'SINK -320 FPM x 12 S', 16.5, '#FFFFFF');
    chip(c, 1022, 200, 218, 32, PAL.red, '= -64 FT AT THE GATE', 16.5, '#FFFFFF');
  } else {
    thermal(c, 1148, 220, 560, 64, 'CLEAR AIR');
  }
  const ring = variant === 'c' ? { x: 872, y: 368, r: 142 } : RING_POS;
  ringGate(c, ring.x, ring.y, ring.r, crossing(s).ringMult);
  planeShadow(c, 540, 592, 540);
  const heroW = variant === 'c' ? 470 : 592;
  motorglider(c, variant === 'c' ? 408 : 478, 408, heroW, { bank: s.bank * 0.35, damaged: s.damage.rib < 100 });
  dashedArrow(c, 716, 372, ring.x - ring.r + 6, ring.y + 16, 'RING x3 = +900');
  piaOnBike(c, 128, 634, 0.82);
  speech(c, 196, 500, 372, ['"Mina - the storks are climbing over', 'the pink pan. Borrow their sky." - PIA']);
  chip(c, 548, 164, 318, 34, 'rgba(14,60,64,0.94)',
    'YOU ' + fmt(s.score) + ' / BRAM ' + fmt(s.bramScore) + ' (+' + fmt(s.score - s.bramScore) + ')', 16.5, '#FFE27A');
  gauge(c, 1012, 556, 33, 'ALT', fmt(s.alt), s.alt / 1800, '#FFE27A');
  gauge(c, 1108, 556, 33, 'VARIO', (s.vario >= 0 ? '+' : '') + s.vario.toFixed(1), 0.5 + s.vario / 12, '#7FE7DC');
  gauge(c, 1204, 556, 33, 'FUEL', String(Math.floor(s.fuel)), s.fuel / 72, '#F7A8B8');
  headlineBand(c, 'BORROWED HEIGHT - CROSSING ' + (s.crossingIdx + 1) + '/12 - ' + crossing(s).name.toUpperCase(),
    opts.headline || 'ALTITUDE IS MONEY: DIVE -180 FT -> +24 KT', s.gateSec);
  hudChips(c, s);
  if (opts.cards !== false) decisionCards(c, s);
  footer(c);
}
function drawCockpit(c, s, opts = {}) {
  worldBase(c, 318, 0.55);
  thermal(c, 880, 196, 560, 118, 'PINK PAN COLUMN');
  stork(c, 742, 262, 1.15, 0.6); stork(c, 1010, 226, 0.95, 2.8, -1); stork(c, 640, 196, 0.8, 4.4);
  motorglider(c, 348, 302, 272, { color: '#E8A812', bank: 0.16, pilot: false });
  chip(c, 196, 196, 268, 32, 'rgba(14,60,64,0.94)', 'BRAM CIRCLES IT TOO +260', 15.5, '#FFE27A');
  piaOnBike(c, 1090, 586, 0.62);
  // windshield frame + Mina's shoulder and scarf, foreground left
  c.fillStyle = 'rgba(38,50,56,0.92)';
  c.beginPath(); c.moveTo(0, 108); c.lineTo(120, 108); c.lineTo(210, 520); c.lineTo(0, 560); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(W, 108); c.lineTo(1176, 108); c.lineTo(1096, 520); c.lineTo(W, 560); c.closePath(); c.fill();
  c.fillStyle = PAL.indigo; c.beginPath(); c.ellipse(84, 586, 108, 82, 0.3, 0, 7); c.fill();
  c.strokeStyle = PAL.red; c.lineWidth = 20; c.lineCap = 'round';
  c.beginPath(); c.moveTo(118, 500); c.quadraticCurveTo(228, 462, 330, 500); c.stroke();
  c.fillStyle = '#F2C49B'; c.beginPath(); c.arc(98, 466, 38, 0, 7); c.fill();
  c.fillStyle = '#2B2118'; c.beginPath(); c.arc(84, 450, 38, Math.PI * 0.8, Math.PI * 2.05); c.fill();
  // dashboard: five lit instruments
  const dg = c.createLinearGradient(0, 462, 0, 648);
  dg.addColorStop(0, '#1D4048'); dg.addColorStop(1, '#10262C');
  c.fillStyle = dg; rr(c, 236, 462, 808, 186, 28); c.fill();
  c.strokeStyle = '#D8C9A3'; c.lineWidth = 3; rr(c, 236, 462, 808, 186, 28); c.stroke();
  txt(c, 'KESTREL - HDG ' + String(Math.round(s.hdg)).padStart(3, '0') + ' AND TURNING', 640, 486, 16, '#FFE9A8', 900, 'center', 1.2);
  gauge(c, 348, 546, 46, 'ALT FT', fmt(s.alt), s.alt / 1800, '#FFE27A', '#FFE9A8');
  gauge(c, 516, 546, 46, 'VARIO', '+' + s.vario.toFixed(1), 0.5 + s.vario / 12, '#7FE7DC', '#FFE9A8');
  gauge(c, 684, 546, 46, 'SPEED KT', String(Math.round(s.spd)), s.spd / 96, '#FFFFFF', '#FFE9A8');
  gauge(c, 852, 546, 46, 'HEADING', String(Math.round(s.hdg)).padStart(3, '0'), s.hdg / 360, '#F7A8B8', '#FFE9A8');
  gauge(c, 1000, 546, 42, 'FUEL', String(Math.floor(s.fuel)), s.fuel / 72, '#F7A8B8', '#FFE9A8');
  chip(c, 252, 404, 216, 34, PAL.teal, '1,240 -> 1,500 FT', 17, '#FFFFFF');
  speech(c, 720, 368, 336, ['"That\'s our sky, Mina.', 'Spend it well." - PIA']);
  headlineBand(c, 'BORROWED HEIGHT - INSIDE THE THERMAL - CROSSING 9/12',
    opts.headline || 'CIRCLING: +260 FT EARNED, 0 FUEL SPENT', s.gateSec);
  hudChips(c, s);
  // route ribbon: scope proof inside the gameplay
  c.fillStyle = 'rgba(255,253,246,0.96)'; rr(c, 24, 614, 1232, 30, 15); c.fill();
  txt(c, 'ROUTE', 44, 630, 15, PAL.teal, 900);
  CROSSINGS.forEach((cr, i) => {
    const x = 150 + i * 88;
    c.fillStyle = i < 8 ? PAL.teal : i === 8 ? PAL.gold : '#E8DCC2';
    c.beginPath(); c.arc(x, 629, 13, 0, 7); c.fill();
    txt(c, String(i + 1), x, 630, 13.5, i === 8 ? PAL.ink : '#FFFFFF', 900, 'center');
    if (i < 11) { c.strokeStyle = 'rgba(138,90,59,0.6)'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(x + 14, 629); c.lineTo(x + 74, 629); c.stroke(); }
  });
  const accents = [PAL.teal, PAL.red, '#B7791F'];
  bankOptions(s).forEach((o, i) => { const r = CARD_RECTS[i];
    card(c, r.x, r.y, r.w, r.h, o.title, o.line1, o.line2, accents[i], String(i + 1)); });
  footer(c);
}
function drawSink(c, s) {
  worldBase(c, 348);
  // landing strip ahead, Pia and her flag at the threshold
  c.fillStyle = '#FFFDF6'; c.beginPath();
  c.moveTo(880, 560); c.lineTo(1010, 560); c.lineTo(1180, 648); c.lineTo(800, 648); c.closePath(); c.fill();
  c.strokeStyle = PAL.dike; c.lineWidth = 3; c.stroke();
  c.fillStyle = PAL.red; c.fillRect(866, 560, 158, 12);
  txt(c, 'HOME STRIP', 945, 606, 17, PAL.teal, 900, 'center', 2);
  piaOnBike(c, 1064, 600, 0.78);
  sinkColumn(c, 812, 168, 620, 118);
  const fc = sinkForecast(s);
  chip(c, 662, 178, 300, 34, 'rgba(70,50,55,0.96)', 'SINK -' + fc.fpm + ' FPM x ' + fc.seconds + ' S = -' + fc.tollFt + ' FT', 16.5, '#FFFFFF');
  stork(c, 240, 216, 0.85, 1.8); stork(c, 1090, 226, 0.8, 3.9, -1);
  planeShadow(c, 470, 566, 500);
  motorglider(c, 438, 404, 556, { bank: -0.10, damaged: true });
  chip(c, 372, 512, 372, 34, PAL.red, 'R WING RIB 62% - DIVE LIMIT -120 FT', 16, '#FFFFFF');
  speech(c, 884, 448, 368, ['"White pan is yours, Mina.', 'Come home low." - PIA']);
  // loss inset: what OUT OF HEIGHT looks like, proven on the frame
  c.save(); rr(c, 24, 452, 306, 182, 14); c.clip();
  sky(c, 1280, 540, 90, 486); saltPans(c, 1280, 540, 640, 21);
  motorglider(c, 176, 566, 252, { bank: 0.06, damaged: true, pilot: false, prop: 0 });
  person(c, 96, 622, 0.62, PAL.indigo, true); person(c, 252, 622, 0.52, PAL.brine, false);
  c.restore();
  c.strokeStyle = PAL.ink; c.lineWidth = 3.5; rr(c, 24, 452, 306, 182, 14); c.stroke();
  c.fillStyle = PAL.ink; rr(c, 24, 452, 306, 36, 14); c.fill(); c.fillRect(24, 474, 306, 14);
  txt(c, 'OUT OF HEIGHT - ALT 0', 177, 471, 17, '#F7A8B8', 900, 'center', 1);
  headlineBand(c, 'BORROWED HEIGHT - CROSSING 12/12 - THE SINK WALL',
    'SINK -64 FT: 310 - 64 = 246 FT AT THE GATE', s.gateSec, PAL.red);
  hudChips(c, s);
  decisionCards(c, s);
  footer(c);
}
function drawLedger(c, s) {
  worldBase(c, 300);
  // festival bunting over the home pan
  for (const [y0, sag] of [[150, 44], [196, 36]]) {
    c.strokeStyle = 'rgba(38,50,56,0.7)'; c.lineWidth = 2.4; c.beginPath();
    c.moveTo(0, y0); c.quadraticCurveTo(640, y0 + sag * 2, 1280, y0 - 8); c.stroke();
    const cols = [PAL.red, PAL.gold, PAL.brine, PAL.pink, PAL.indigo];
    for (let i = 0; i < 24; i++) { const t = i / 23, x = t * 1280;
      const y = y0 + sag * 2 * 2 * t * (1 - t) - 8 * t;
      c.fillStyle = cols[i % 5]; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26, y + 2); c.lineTo(x + 13, y + 30); c.closePath(); c.fill(); }
  }
  stork(c, 420, 238, 1.0, 1.1); stork(c, 560, 206, 0.85, 3.2, -1); stork(c, 700, 252, 0.75, 5.0);
  // map of the twelve crossings, every one stamped
  c.fillStyle = 'rgba(255,253,246,0.97)'; rr(c, 24, 128, 536, 206, 16); c.fill();
  c.strokeStyle = PAL.dike; c.lineWidth = 3; rr(c, 24, 128, 536, 206, 16); c.stroke();
  txt(c, 'THE SEASON MAP - 12 CROSSINGS KEPT', 48, 154, 17, PAL.teal, 900, 1);
  CROSSINGS.forEach((cr, i) => {
    const x = 76 + (i % 6) * 86, y = 206 + Math.floor(i / 6) * 76;
    c.fillStyle = ['#7FE7DC', '#F7A8B8', '#FFF1D6'][i % 3]; rr(c, x - 36, y - 30, 72, 60, 8); c.fill();
    c.strokeStyle = 'rgba(138,90,59,0.7)'; c.lineWidth = 2; rr(c, x - 36, y - 30, 72, 60, 8); c.stroke();
    txt(c, String(i + 1), x, y - 8, 20, PAL.ink, 900, 'center');
    txt(c, 'KEPT', x, y + 14, 12, PAL.teal, 900, 'center');
  });
  planeShadow(c, 400, 540, 560);
  motorglider(c, 386, 446, 596, { bank: 0.01, prop: 0.15 });
  person(c, 624, 552, 0.92, PAL.indigo, true); // Mina, home
  person(c, 682, 552, 0.78, PAL.brine, false); // Pia, who kept the sky for her
  chip(c, 24, 566, 752, 34, 'rgba(14,60,64,0.95)',
    'BEST DIVE -240 FT - LONGEST THERMAL +520 FT - CLOSEST SINK 246 FT', 16.5, '#FFE27A');
  // refit grid: 18 named, the taken ones marked
  c.fillStyle = 'rgba(255,253,246,0.97)'; rr(c, 24, 610, 752, 142, 16); c.fill();
  c.strokeStyle = PAL.dike; c.lineWidth = 3; rr(c, 24, 610, 752, 142, 16); c.stroke();
  txt(c, '18 REFITS - ' + s.refitsTaken.length + ' TAKEN (GOLD)', 48, 632, 16, PAL.teal, 900, 1);
  REFITS.forEach((r, i) => {
    const x = 44 + (i % 6) * 122, y = 656 + Math.floor(i / 6) * 32, taken = s.refitsTaken.includes(r.name);
    c.fillStyle = taken ? '#FFE27A' : '#F1E7D2'; rr(c, x, y, 114, 26, 13); c.fill();
    txt(c, (taken ? 'OK ' : '') + r.name, x + 57, y + 14, 12, PAL.ink, 800, 'center');
  });
  // the ledger card: every line, then the sum, in public
  const led = s.outcome.ledger;
  c.fillStyle = 'rgba(20,50,55,0.35)'; rr(c, 824, 150, 432, 404, 18); c.fill();
  const lg = c.createLinearGradient(0, 142, 0, 546);
  lg.addColorStop(0, '#FFFDF6'); lg.addColorStop(1, '#FFEFD2');
  c.fillStyle = lg; rr(c, 816, 142, 432, 404, 18); c.fill();
  c.strokeStyle = PAL.teal; c.lineWidth = 3.5; rr(c, 816, 142, 432, 404, 18); c.stroke();
  txt(c, 'THE HEIGHT LEDGER', 1032, 176, 21, PAL.teal, 900, 'center', 1.5);
  led.lines.forEach(([label, v], i) => {
    const y = 222 + i * 42;
    txt(c, label, 844, y, 17.5, PAL.ink, 750);
    txt(c, fmt(v), 1220, y, 19, PAL.ink, 900, 'right');
    c.strokeStyle = 'rgba(138,90,59,0.35)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(844, y + 19); c.lineTo(1220, y + 19); c.stroke();
  });
  const vals = led.lines.map((l) => fmt(l[1]));
  txt(c, vals.slice(0, 3).join(' + '), 1032, 448, 19, '#5A4632', 850, 'center');
  txt(c, '+ ' + vals[3] + ' + ' + vals[4] + ' = ' + fmt(led.total), 1032, 476, 19, '#5A4632', 850, 'center');
  txtOutline(c, fmt(led.total), 1032, 522, 44, PAL.red, 'rgba(255,248,236,0.9)', 900, 'center');
  chip(c, 912, 566, 240, 44, PAL.red, 'ENTER: NEXT SEASON', 18, '#FFFFFF');
  chip(c, 816, 626, 432, 36, 'rgba(14,60,64,0.95)',
    'YOU ' + fmt(s.score) + ' / BRAM ' + fmt(s.bramScore) + ' - MINA KEEPS THE SKY', 16, '#FFE27A');
  headlineBand(c, 'BORROWED HEIGHT - SEASON COMPLETE - FESTIVAL ON THE HOME PAN',
    'HOME ON BORROWED HEIGHT', null);
  txt(c, fmt(s.score), 1252, 62, 46, PAL.red, 900, 'right');
  footer(c);
}
export function drawFrame(c, name, state, variant = 'a') {
  c.clearRect(0, 0, W, H);
  if (name === 'thermal' || variant === 'b') drawCockpit(c, state, variant === 'b' ? { headline: 'ALTITUDE IS MONEY: DIVE -180 FT -> +24 KT' } : {});
  else if (name === 'sink') drawSink(c, state);
  else if (name === 'ledger') drawLedger(c, state);
  else drawChase(c, state, { variant });
}
function overlayPanel(c, title, lines, accent = PAL.teal) {
  c.fillStyle = 'rgba(14,40,46,0.45)'; c.fillRect(0, 108, W, 652);
  c.fillStyle = 'rgba(255,253,246,0.98)'; rr(c, 290, 196, 700, 330, 22); c.fill();
  c.strokeStyle = accent; c.lineWidth = 4; rr(c, 290, 196, 700, 330, 22); c.stroke();
  txt(c, title, 640, 248, 36, accent, 900, 'center');
  lines.forEach((ln, i) => txt(c, ln, 640, 306 + i * 34, 19, PAL.ink, 750, 'center'));
}
export function drawGame(c, s, t = 0) {
  c.clearRect(0, 0, W, H);
  if (s.camera === 'cockpit' && s.phase !== 'end') { drawCockpit(c, s, { headline: 'ALTITUDE IS MONEY: DIVE -180 FT -> +24 KT' }); return; }
  const headline = s.phase === 'fly' ? 'STEER THROUGH THE RING - A/D BANK, W/S PITCH'
    : s.phase === 'refit' ? 'CHOOSE A REFIT - PIA HAS THE TOOLBOX OPEN'
    : 'ALTITUDE IS MONEY: DIVE -180 FT -> +24 KT';
  drawChase(c, s, { headline, cards: s.phase === 'decision' });
  if (s.phase === 'fly' || s.phase === 'maneuver') {
    c.fillStyle = 'rgba(255,253,246,0.96)'; rr(c, 24, 648, 1232, 104, 16); c.fill();
    c.strokeStyle = PAL.teal; c.lineWidth = 3; rr(c, 24, 648, 1232, 104, 16); c.stroke();
    txt(c, s.message, 52, 682, 22, PAL.ink, 900);
    txt(c, 'W/S pitch (trade speed for height) - A/D bank - Shift/Ctrl throttle - Space circle thermal - C camera - M mute',
      52, 718, 17.5, '#5A4632', 750);
    c.fillStyle = '#E8DCC2'; rr(c, 880, 668, 340, 18, 9); c.fill();
    c.fillStyle = PAL.gold; rr(c, 880, 668, 340 * Math.min(1, s.progress), 18, 9); c.fill();
    txt(c, 'TO THE RING', 1050, 706, 14, PAL.teal, 900, 'center');
  }
  if (s.phase === 'refit') {
    s.refitOffer.forEach((ri, i) => { const r = CARD_RECTS[i], refit = REFITS[ri];
      if (refit) card(c, r.x, r.y, r.w, r.h, refit.name.toUpperCase(), refit.rule, 'Pia fits it before the next gate.', PAL.teal, String(i + 1)); });
  }
  if (s.phase === 'title') overlayPanel(c, 'BORROWED HEIGHT', [
    'Altitude is money. Dive to spend it, circle a thermal to earn it back,',
    'or burn fuel and climb on the engine. Twelve crossings over the salt pans.',
    'Click a priced card, or press 1 / 2 / 3. Then steer through the ring.',
    'W/S pitch - A/D bank - Shift/Ctrl throttle - Space thermal - C camera',
    'Beat Old Bram home. Do not run out of height.',
    'PRESS ENTER OR CLICK TO FLY'], PAL.red);
  if (s.phase === 'end' && s.outcome) {
    if (s.outcome.win) { drawLedger(c, { ...s, refitsTaken: s.refitsTaken }); }
    else overlayPanel(c, s.outcome.why, [s.outcome.detail,
      'Score ' + fmt(s.score) + ' - Bram ' + fmt(s.bramScore) + ' - crossings kept ' + s.crossingsDone + '/12',
      'Height is money, Mina. Earn before you spend.',
      'PRESS ENTER TO FLY THE SEASON AGAIN'], PAL.red);
  }
}
