// BORROWED HEIGHT art: midday on the geometric salt pans. One light (high sun, top
// left), one shadow direction (long, down-right), three depth layers, hand-drawn
// grain and hatch over flat colour so nothing reads as a diagram. Pure Canvas 2D.
export const PAL = { sky: '#BFE8FF', horizon: '#FFF3D6', salt: '#FFF8EC', brine: '#2EC4B6',
  brineLite: '#7FE7DC', pink: '#F7A8B8', pinkDeep: '#E97E9B', dike: '#8A5A3B', red: '#D92B2B',
  cream: '#FFF6E3', ink: '#263238', teal: '#0E5A5A', gold: '#F2B705', indigo: '#2B3A8F' };
export const FONT = '"Avenir Next","Segoe UI",Verdana,sans-serif';
export function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function txt(c, s, x, y, size, color, weight = 800, align = 'left', spacing = 0) {
  c.save(); c.font = weight + ' ' + size + 'px ' + FONT; c.textAlign = align; c.textBaseline = 'middle';
  if (spacing) try { c.letterSpacing = spacing + 'px'; } catch (e) { /* older canvas */ }
  c.fillStyle = color; c.fillText(s, x, y); c.restore();
}
export function txtOutline(c, s, x, y, size, fill, stroke, weight = 900, align = 'left') {
  c.save(); c.font = weight + ' ' + size + 'px ' + FONT; c.textAlign = align; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.strokeStyle = stroke; c.lineWidth = Math.max(3, size / 7);
  c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y); c.restore();
}
function lcg(seed) { let a = seed >>> 0; return () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function grain(c, x, y, w, h, n, seed, alpha = 0.05) {
  const r = lcg(seed); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  for (let i = 0; i < n; i++) {
    c.fillStyle = r() > 0.5 ? 'rgba(38,50,56,' + alpha + ')' : 'rgba(255,255,255,' + alpha * 1.6 + ')';
    c.fillRect(x + r() * w, y + r() * h, 1.6, 1.6);
  }
  c.restore();
}
export function hatch(c, x, y, w, h, color, gap = 9, alpha = 0.16) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = color;
  c.globalAlpha = alpha; c.lineWidth = 1.4; c.beginPath();
  for (let i = -h; i < w; i += gap) { c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); }
  c.stroke(); c.restore();
}
export function sky(c, w, horizonY, sunX = 150, sunY = 150) {
  const g = c.createLinearGradient(0, 0, 0, horizonY);
  g.addColorStop(0, PAL.sky); g.addColorStop(0.72, '#E4F6FF'); g.addColorStop(1, PAL.horizon);
  c.fillStyle = g; c.fillRect(0, 0, w, horizonY + 2);
  const glow = c.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,236,170,0.95)'); glow.addColorStop(0.25, 'rgba(255,226,140,0.55)');
  glow.addColorStop(1, 'rgba(255,226,140,0)');
  c.fillStyle = glow; c.fillRect(sunX - 200, sunY - 200, 400, 400);
  c.fillStyle = '#FFE9A8'; c.beginPath(); c.arc(sunX, sunY, 34, 0, 7); c.fill();
  c.strokeStyle = 'rgba(242,183,5,0.75)'; c.lineWidth = 4; c.beginPath(); c.arc(sunX, sunY, 40, 0, 7); c.stroke();
  cloud(c, 330, 150, 1.0); cloud(c, 1020, 128, 1.25); cloud(c, 720, 196, 0.7); cloud(c, 1180, 230, 0.8);
}
function cloud(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [cx, cy, r] of [[0, 0, 34], [38, 6, 26], [-40, 8, 24], [12, -16, 26]]) {
    c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  }
  c.fillStyle = 'rgba(180,220,240,0.5)'; c.beginPath(); c.ellipse(4, 18, 58, 13, 0, 0, 7); c.fill(); c.restore();
}
export function farHills(c, w, horizonY) { // atmospheric perspective: pale, then less pale
  c.fillStyle = 'rgba(140,190,215,0.55)'; c.beginPath(); c.moveTo(0, horizonY);
  for (const [x, y] of [[0, -38], [180, -74], [360, -44], [560, -88], [760, -50], [960, -80], [1140, -46], [1280, -66]])
    c.lineTo(x * w / 1280, horizonY + y);
  c.lineTo(w, horizonY); c.closePath(); c.fill();
  c.fillStyle = 'rgba(110,170,180,0.5)'; c.beginPath(); c.moveTo(0, horizonY);
  for (const [x, y] of [[0, -16], [240, -40], [480, -18], [720, -46], [980, -22], [1280, -36]])
    c.lineTo(x * w / 1280, horizonY + y);
  c.lineTo(w, horizonY); c.closePath(); c.fill();
}
export function windmill(c, x, y, s, angle) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#FFFFFF'; c.strokeStyle = 'rgba(38,50,56,0.35)'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(-13, 0); c.lineTo(-7, -64); c.lineTo(7, -64); c.lineTo(13, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = PAL.red; c.beginPath(); c.moveTo(-9, -62); c.lineTo(0, -78); c.lineTo(9, -62); c.closePath(); c.fill();
  c.save(); c.translate(0, -66); c.rotate(angle); c.fillStyle = 'rgba(255,246,227,0.95)';
  for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(7, -44); c.lineTo(16, -44); c.lineTo(4, 0); c.closePath(); c.fill(); c.stroke(); }
  c.restore(); c.fillStyle = PAL.ink; c.beginPath(); c.arc(0, -66, 4, 0, 7); c.fill(); c.restore();
}
const PAN_COLORS = ['#FFF8EC', '#7FE7DC', '#F7A8B8', '#FFF1D6', '#2EC4B6', '#FBD3DC', '#E8FBF7', '#F7A8B8'];
export function saltPans(c, w, horizonY, bottomY, seed = 7, tilt = 0) {
  const rows = 7, cols = 9, r = lcg(seed), cell = [];
  for (let i = 0; i < rows * cols; i++) cell.push(PAN_COLORS[Math.floor(r() * PAN_COLORS.length)]);
  const rowY = (i) => horizonY + (bottomY - horizonY) * Math.pow(i / rows, 1.85);
  const colX = (j, y) => { const t = (y - horizonY) / (bottomY - horizonY);
    return w / 2 + (j / cols - 0.5) * w * (0.55 + 1.75 * t) + tilt * t * 220; };
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const y0 = rowY(i), y1 = rowY(i + 1);
    c.beginPath(); c.moveTo(colX(j, y0), y0); c.lineTo(colX(j + 1, y0), y0);
    c.lineTo(colX(j + 1, y1), y1); c.lineTo(colX(j, y1), y1); c.closePath();
    c.fillStyle = cell[i * cols + j]; c.fill();
    c.strokeStyle = 'rgba(138,90,59,0.85)'; c.lineWidth = 1 + i * 0.9; c.stroke();
    if (i > 3 && (i + j) % 3 === 0) { // salt cracks + sparkle on the near pans
      c.save(); c.clip(); hatch(c, colX(j, y1), y0, colX(j + 1, y1) - colX(j, y1), y1 - y0, '#8A5A3B', 13, 0.10); c.restore();
    }
  }
  const sheen = c.createLinearGradient(0, horizonY, 0, bottomY); // brine glare near horizon
  sheen.addColorStop(0, 'rgba(255,255,255,0.5)'); sheen.addColorStop(0.35, 'rgba(255,255,255,0)');
  c.fillStyle = sheen; c.fillRect(0, horizonY, w, bottomY - horizonY);
  grain(c, 0, horizonY, w, bottomY - horizonY, 900, seed + 3, 0.045);
}
export function planeShadow(c, x, y, w) { // one shadow direction: long, down-right
  c.save(); c.translate(x + w * 0.16, y); c.rotate(0.10); c.fillStyle = 'rgba(30,70,80,0.30)';
  c.beginPath(); c.ellipse(0, 0, w * 0.52, w * 0.055, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(w * 0.05, w * 0.01, w * 0.20, w * 0.035, 0, 0, 7); c.fill(); c.restore();
}
export function thermal(c, x, topY, bottomY, radius, label) {
  c.save();
  for (let i = 0; i < 5; i++) { // rising spiral ribbons, wider as they climb
    const t = i / 4, y = bottomY - (bottomY - topY) * t, rx = radius * (0.45 + 0.75 * t);
    c.strokeStyle = 'rgba(255,255,255,' + (0.55 + 0.45 * t) + ')'; c.lineWidth = 7 - t * 2.5;
    c.beginPath(); c.ellipse(x + Math.sin(t * 9) * 16, y, rx, rx * 0.24, -0.12, 0.3, Math.PI * 1.75); c.stroke();
    c.strokeStyle = 'rgba(46,196,182,' + (0.25 + 0.4 * t) + ')';
    c.beginPath(); c.ellipse(x + Math.cos(t * 9) * 16, y - 14, rx * 0.8, rx * 0.19, -0.12, Math.PI * 0.9, Math.PI * 2.2); c.stroke();
  }
  c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 3; c.setLineDash([2, 9]);
  c.beginPath(); c.moveTo(x - radius * 0.4, bottomY); c.quadraticCurveTo(x + radius * 0.5, (topY + bottomY) / 2, x, topY); c.stroke();
  c.setLineDash([]);
  if (label) { chip(c, x - 86, topY - 34, 172, 30, 'rgba(14,90,90,0.92)', label, 15, '#FFFFFF'); }
  c.restore();
}
export function sinkColumn(c, x, topY, bottomY, w) { // The Sink: grey-red ribbons twisting DOWN
  c.save();
  const g = c.createLinearGradient(x - w, 0, x + w, 0);
  g.addColorStop(0, 'rgba(120,90,90,0)'); g.addColorStop(0.5, 'rgba(120,90,90,0.34)'); g.addColorStop(1, 'rgba(120,90,90,0)');
  c.fillStyle = g; c.fillRect(x - w, topY, w * 2, bottomY - topY);
  for (let i = 0; i < 6; i++) {
    const t = i / 5, y = topY + (bottomY - topY) * t, rx = w * (1.05 - 0.45 * t);
    c.strokeStyle = i % 2 ? 'rgba(217,43,43,0.75)' : 'rgba(90,80,86,0.8)'; c.lineWidth = 6 - t * 2.5;
    c.beginPath(); c.ellipse(x + Math.sin(t * 11) * 14, y, rx, rx * 0.22, 0.14, Math.PI * 0.15, Math.PI * 1.5); c.stroke();
  }
  c.fillStyle = 'rgba(217,43,43,0.9)'; // down arrows: the air itself is falling
  for (const dy of [0.25, 0.52, 0.79]) {
    const y = topY + (bottomY - topY) * dy;
    c.beginPath(); c.moveTo(x - 13, y); c.lineTo(x + 13, y); c.lineTo(x, y + 30); c.closePath(); c.fill();
  }
  c.restore();
}
export function stork(c, x, y, s, flap, flip = 1) {
  c.save(); c.translate(x, y); c.scale(s * flip, s); c.lineCap = 'round';
  const w = Math.sin(flap) * 10;
  c.fillStyle = '#FFFFFF'; c.strokeStyle = 'rgba(38,50,56,0.75)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(-4, 0); c.quadraticCurveTo(-30, -14 - w, -52, -10 - w);
  c.quadraticCurveTo(-28, 2, -2, 5); c.closePath(); c.fill(); c.stroke(); // far wing
  c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(28, -16 - w, 54, -12 - w);
  c.quadraticCurveTo(30, 3, 6, 5); c.closePath(); c.fill(); c.stroke(); // near wing
  c.beginPath(); c.ellipse(2, 2, 17, 6, -0.08, 0, 7); c.fill(); c.stroke();
  c.strokeStyle = PAL.red; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(17, 0); c.lineTo(38, 4); c.moveTo(-13, 4); c.lineTo(-32, 10); c.stroke();
  c.fillStyle = PAL.ink; c.beginPath(); c.arc(15, -2, 2.4, 0, 7); c.fill();
  c.restore();
}
export function ringGate(c, x, y, r, mult) {
  c.save();
  c.strokeStyle = 'rgba(138,90,59,0.55)'; c.lineWidth = 7; // shadow side, down-right
  c.beginPath(); c.arc(x + 9, y + 11, r, 0, 7); c.stroke();
  const g = c.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, '#FFE27A'); g.addColorStop(0.5, PAL.gold); g.addColorStop(1, '#C77F02');
  c.strokeStyle = g; c.lineWidth = Math.max(10, r * 0.16);
  c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3;
  c.beginPath(); c.arc(x, y, r, Math.PI * 1.05, Math.PI * 1.55); c.stroke();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.4;
    c.fillStyle = i % 2 ? PAL.red : '#FFFFFF';
    c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.075, 0, 7); c.fill(); }
  chip(c, x - 52, y - r - 40, 104, 32, PAL.red, 'RING x' + mult, 19, '#FFFFFF');
  c.restore();
}
export function chip(c, x, y, w, h, bg, label, size, fg) {
  c.save(); c.fillStyle = 'rgba(38,50,56,0.28)'; rr(c, x + 3, y + 4, w, h, h / 2); c.fill();
  c.fillStyle = bg; rr(c, x, y, w, h, h / 2); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 1.6; rr(c, x, y, w, h, h / 2); c.stroke();
  txt(c, label, x + w / 2, y + h / 2 + 1, size, fg, 900, 'center'); c.restore();
}
export function card(c, x, y, w, h, head, line1, line2, accent, keyLabel) {
  c.save(); c.fillStyle = 'rgba(20,50,55,0.35)'; rr(c, x + 4, y + 6, w, h, 16); c.fill();
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#FFFDF6'); g.addColorStop(1, '#FFEFD2');
  c.fillStyle = g; rr(c, x, y, w, h, 16); c.fill();
  c.strokeStyle = accent; c.lineWidth = 3.5; rr(c, x, y, w, h, 16); c.stroke();
  c.fillStyle = accent; rr(c, x, y, w, 40, 16); c.fill(); c.fillRect(x, y + 24, w, 16);
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x + 30, y + 20, 15, 0, 7); c.fill();
  txt(c, keyLabel, x + 30, y + 21, 19, accent, 900, 'center');
  txt(c, head, x + 54, y + 21, 21, '#FFFFFF', 900);
  txt(c, line1, x + 18, y + 62, 20, PAL.ink, 900);
  txt(c, line2, x + 18, y + 88, 17.5, '#5A4632', 800);
  c.restore();
}
export function gauge(c, x, y, r, label, value, frac, color, labelColor = PAL.ink) { // lit round instrument
  c.save();
  c.fillStyle = 'rgba(20,50,55,0.4)'; c.beginPath(); c.arc(x + 3, y + 5, r, 0, 7); c.fill();
  const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.2, x, y, r);
  g.addColorStop(0, '#3D5A66'); g.addColorStop(1, '#16282E');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = '#D8C9A3'; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, r - 2, 0, 7); c.stroke();
  for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 10;
    c.strokeStyle = i % 5 === 0 ? '#FFE9A8' : 'rgba(255,255,255,0.6)'; c.lineWidth = i % 5 === 0 ? 3 : 1.6;
    c.beginPath(); c.moveTo(x + Math.cos(a) * (r - 11), y + Math.sin(a) * (r - 11));
    c.lineTo(x + Math.cos(a) * (r - 5), y + Math.sin(a) * (r - 5)); c.stroke(); }
  const na = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  c.strokeStyle = color; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(na) * (r - 13), y + Math.sin(na) * (r - 13)); c.stroke();
  c.fillStyle = '#FFE9A8'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
  txt(c, value, x, y + r * 0.42, Math.max(14, r * 0.34), '#FFFFFF', 900, 'center');
  txt(c, label, x, y + r + 13, 13.5, labelColor, 900, 'center');
  c.restore();
}
export function motorglider(c, x, y, w, opts = {}) {
  const { color = PAL.red, bank = 0, damaged = false, pilot = true, prop = 0.6 } = opts;
  c.save(); c.translate(x, y); c.rotate(bank); const u = w / 560; c.scale(u, u);
  // far wing sweeping up-left behind the fuselage: the long motorglider span,
  // cream in the sun, red tip, hatch shade. The near wing is drawn last, big.
  c.beginPath(); c.moveTo(-16, -30); c.quadraticCurveTo(-170, -88, -292, -128);
  c.lineTo(-284, -94); c.quadraticCurveTo(-150, -48, -8, -4); c.closePath();
  const wg = c.createLinearGradient(0, -130, 0, 0);
  wg.addColorStop(0, '#FFFDF6'); wg.addColorStop(1, '#EFD9B4'); c.fillStyle = wg; c.fill();
  c.strokeStyle = 'rgba(90,60,40,0.85)'; c.lineWidth = 3.5; c.stroke();
  c.save(); c.clip(); hatch(c, -292, -130, 292, 130, '#8A5A3B', 12, 0.12);
  c.fillStyle = color; c.beginPath(); c.moveTo(-292, -128); c.lineTo(-238, -108); c.lineTo(-234, -82); c.lineTo(-284, -94); c.closePath(); c.fill();
  c.restore();
  c.strokeStyle = 'rgba(90,60,40,0.45)'; c.lineWidth = 2;
  for (const t of [0.3, 0.55, 0.8]) { c.beginPath();
    c.moveTo(-16 - 276 * t, -30 - 98 * t); c.lineTo(-8 - 276 * t, -4 - 90 * t); c.stroke(); }
  // tail fin + tailplane behind, left
  c.fillStyle = color; c.beginPath(); c.moveTo(-196, -18); c.quadraticCurveTo(-238, -86, -206, -92);
  c.quadraticCurveTo(-176, -60, -168, -16); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(90,60,40,0.8)'; c.lineWidth = 3; c.stroke();
  txt(c, 'BH', -198, -36, 22, '#FFFFFF', 900, 'center');
  c.fillStyle = '#FFF6E3'; c.beginPath(); c.moveTo(-238, 2); c.lineTo(-140, -8); c.lineTo(-138, 8); c.lineTo(-232, 14); c.closePath(); c.fill(); c.stroke();
  // fuselage: red teardrop, sunlit top, shaded belly
  const fg = c.createLinearGradient(0, -46, 0, 44);
  fg.addColorStop(0, '#F0564A'); fg.addColorStop(0.45, color); fg.addColorStop(1, '#8F1414');
  c.beginPath(); c.moveTo(-212, -6); c.quadraticCurveTo(-120, -40, 30, -38);
  c.quadraticCurveTo(168, -34, 216, -2); c.quadraticCurveTo(168, 34, 20, 40);
  c.quadraticCurveTo(-130, 38, -212, 12); c.closePath(); c.fillStyle = fg; c.fill();
  c.strokeStyle = 'rgba(70,20,20,0.85)'; c.lineWidth = 3.5; c.stroke();
  c.fillStyle = '#FFF6E3'; c.beginPath(); c.moveTo(-190, 16); c.quadraticCurveTo(0, 34, 190, 8);
  c.quadraticCurveTo(0, 44, -190, 26); c.closePath(); c.globalAlpha = 0.9; c.fill(); c.globalAlpha = 1;
  txt(c, 'KESTREL', 128, -14, 24, '#FFFFFF', 900, 'center');
  // canopy + Mina: indigo suit, dark hair, the red scarf streaming behind her
  if (pilot) {
    c.strokeStyle = PAL.red; c.lineCap = 'round'; c.lineWidth = 16;
    c.beginPath(); c.moveTo(24, -64); c.quadraticCurveTo(-64, -92, -150, -66); c.stroke();
    c.lineWidth = 11; c.beginPath(); c.moveTo(-144, -66); c.quadraticCurveTo(-196, -48, -228, -74); c.stroke();
    c.fillStyle = PAL.indigo; c.beginPath(); c.ellipse(40, -38, 34, 26, 0.2, 0, 7); c.fill();
    c.fillStyle = '#F2C49B'; c.beginPath(); c.arc(54, -70, 23, 0, 7); c.fill();
    c.fillStyle = '#2B2118'; c.beginPath(); c.arc(46, -80, 22, Math.PI * 0.85, Math.PI * 2.05); c.fill();
    c.fillStyle = PAL.red; c.beginPath(); c.arc(30, -50, 9, 0, 7); c.fill(); // scarf knot
    c.fillStyle = PAL.ink; c.beginPath(); c.arc(66, -70, 3.4, 0, 7); c.fill();
    c.strokeStyle = '#8A4B2A'; c.lineWidth = 3;
    c.beginPath(); c.arc(64, -60, 8, 0.2, 1.6); c.stroke();
    c.strokeStyle = PAL.indigo; c.lineWidth = 13; // arm forward to the stick
    c.beginPath(); c.moveTo(52, -36); c.quadraticCurveTo(84, -24, 104, -30); c.stroke();
  }
  c.fillStyle = 'rgba(160,225,245,0.42)'; c.beginPath(); c.ellipse(44, -44, 74, 38, -0.08, Math.PI, 0); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(38,50,56,0.85)'; c.lineWidth = 3.5; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 4;
  c.beginPath(); c.ellipse(44, -44, 62, 30, -0.08, Math.PI * 1.15, Math.PI * 1.5); c.stroke();
  // near wing sweeping down-right toward the viewer, biggest shape on the frame;
  // when damaged its tip droops, the rib shows, and the ribbon is torn short
  const droop = damaged ? 34 : 0;
  c.beginPath(); c.moveTo(-4, -2); c.quadraticCurveTo(160, 34, 306, 92 + droop);
  c.lineTo(298, 132 + droop); c.quadraticCurveTo(140, 66, 6, 34); c.closePath();
  const ng = c.createLinearGradient(0, 0, 300, 140);
  ng.addColorStop(0, '#FFFDF6'); ng.addColorStop(0.7, '#F7E7C6'); ng.addColorStop(1, '#EAD2A8');
  c.fillStyle = ng; c.fill(); c.strokeStyle = 'rgba(90,60,40,0.9)'; c.lineWidth = 4; c.stroke();
  c.save(); c.clip(); hatch(c, 0, 0, 310, 170, '#8A5A3B', 13, 0.10);
  c.fillStyle = color; c.beginPath(); c.moveTo(238, 68 + droop); c.lineTo(306, 92 + droop);
  c.lineTo(298, 132 + droop); c.lineTo(232, 104 + droop); c.closePath(); c.fill(); c.restore();
  c.strokeStyle = 'rgba(90,60,40,0.5)'; c.lineWidth = 2.4;
  for (const t of [0.28, 0.52, 0.76]) { c.beginPath();
    c.moveTo(310 * t, 94 * t + droop * t); c.lineTo(300 * t, 34 + 98 * t + droop * t); c.stroke(); }
  if (damaged) { c.strokeStyle = PAL.red; c.lineWidth = 3.4;
    c.beginPath(); c.moveTo(196, 62); c.lineTo(226, 92); c.lineTo(210, 108); c.stroke(); }
  // struts, wheel spats, wingtip ribbons
  c.strokeStyle = 'rgba(70,40,30,0.9)'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-30, 26); c.lineTo(-120, -26); c.stroke();
  c.fillStyle = '#FFF6E3'; c.strokeStyle = 'rgba(90,60,40,0.8)'; c.lineWidth = 3;
  for (const wx of [-52, 118]) { c.beginPath(); c.ellipse(wx, 54, 30, 15, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = PAL.ink; c.beginPath(); c.arc(wx, 64, 11, 0, 7); c.fill(); c.fillStyle = '#FFF6E3'; }
  const ribbon = (rx, ry, torn) => {
    c.strokeStyle = PAL.red; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(rx, ry);
    c.quadraticCurveTo(rx - 36, ry + 16, rx - 66, ry + (torn ? 40 : 6));
    if (!torn) c.quadraticCurveTo(rx - 94, ry - 6, rx - 116, ry + 14);
    c.stroke();
  };
  ribbon(-288, -110, false); ribbon(302, 112 + droop, damaged);
  // prop blur disc at the nose
  c.fillStyle = 'rgba(60,50,45,' + 0.16 + prop * 0.1 + ')';
  c.beginPath(); c.ellipse(224, -2, 13, 62, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(60,50,45,0.55)'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(224, -60); c.lineTo(224, 56); c.stroke();
  c.fillStyle = PAL.gold; c.beginPath(); c.arc(222, -2, 10, 0, 7); c.fill();
  c.restore();
}
export function piaOnBike(c, x, y, s, flag = true) { // Pia: mirror, red flag, bicycle on the dike
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
  c.strokeStyle = PAL.ink; c.lineWidth = 3.4;
  for (const wx of [-26, 26]) { c.beginPath(); c.arc(wx, 0, 15, 0, 7); c.stroke(); }
  c.beginPath(); c.moveTo(-26, 0); c.lineTo(-4, -24); c.lineTo(24, -22); c.lineTo(26, 0);
  c.moveTo(-4, -24); c.lineTo(2, 0); c.lineTo(26, 0); c.stroke();
  c.strokeStyle = '#7A4A21'; c.lineWidth = 6; // legs
  c.beginPath(); c.moveTo(-6, -40); c.lineTo(4, -18); c.moveTo(-6, -40); c.lineTo(-16, -16); c.stroke();
  c.fillStyle = PAL.brine; c.beginPath(); c.ellipse(-6, -52, 13, 17, 0.15, 0, 7); c.fill(); // dress
  c.strokeStyle = '#F2C49B'; c.lineWidth = 5.5; // arm up with the mirror
  c.beginPath(); c.moveTo(-2, -60); c.lineTo(20, -84); c.stroke();
  c.beginPath(); c.moveTo(-8, -58); c.lineTo(16, -34); c.stroke();
  c.fillStyle = '#FFE9A8'; c.strokeStyle = PAL.gold; c.lineWidth = 2.5;
  c.beginPath(); c.arc(24, -90, 10, 0, 7); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,233,168,0.85)'; c.lineWidth = 3; // mirror flash toward Mina
  c.beginPath(); c.moveTo(30, -96); c.lineTo(66, -128); c.moveTo(18, -98); c.lineTo(38, -136); c.stroke();
  c.fillStyle = '#F2C49B'; c.beginPath(); c.arc(-4, -76, 11, 0, 7); c.fill();
  c.fillStyle = '#2B2118'; c.beginPath(); c.arc(-7, -82, 11, Math.PI * 0.8, Math.PI * 2.1); c.fill();
  c.strokeStyle = '#2B2118'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-14, -78); c.quadraticCurveTo(-30, -66, -34, -50); c.stroke(); // braid
  if (flag) { c.strokeStyle = '#7A4A21'; c.lineWidth = 3.4;
    c.beginPath(); c.moveTo(30, 4); c.lineTo(30, -78); c.stroke();
    c.fillStyle = PAL.red; c.beginPath(); c.moveTo(30, -78); c.lineTo(66, -66); c.lineTo(30, -52); c.closePath(); c.fill(); }
  c.restore();
}
export function person(c, x, y, s, suit, scarf) { // standing figure for the festival / loss inset
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
  c.strokeStyle = '#33302E'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(0, -44); c.lineTo(-11, 0); c.moveTo(0, -44); c.lineTo(12, 0); c.stroke();
  c.fillStyle = suit; rr(c, -14, -92, 28, 52, 10); c.fill();
  c.strokeStyle = suit; c.lineWidth = 8;
  c.beginPath(); c.moveTo(-12, -84); c.lineTo(-30, -52); c.moveTo(12, -84); c.lineTo(30, -60); c.stroke();
  c.fillStyle = '#F2C49B'; c.beginPath(); c.arc(0, -106, 14, 0, 7); c.fill();
  c.fillStyle = '#2B2118'; c.beginPath(); c.arc(-2, -113, 14, Math.PI * 0.85, Math.PI * 2.1); c.fill();
  if (scarf) { c.strokeStyle = PAL.red; c.lineWidth = 8;
    c.beginPath(); c.moveTo(2, -94); c.quadraticCurveTo(-26, -88, -40, -70); c.stroke(); }
  c.restore();
}
export function speech(c, x, y, w, lines, accent = PAL.teal) {
  const h = 26 + lines.length * 24;
  c.save(); c.fillStyle = 'rgba(20,50,55,0.3)'; rr(c, x + 3, y + 5, w, h, 14); c.fill();
  c.fillStyle = 'rgba(255,253,246,0.96)'; rr(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = accent; c.lineWidth = 2.6; rr(c, x, y, w, h, 14); c.stroke();
  c.fillStyle = 'rgba(255,253,246,0.96)'; c.beginPath();
  c.moveTo(x + w * 0.3, y + h - 2); c.lineTo(x + w * 0.3 + 18, y + h - 2); c.lineTo(x + w * 0.3 + 4, y + h + 16);
  c.closePath(); c.fill();
  lines.forEach((ln, i) => txt(c, ln, x + 16, y + 26 + i * 24, 16.5, PAL.ink, 750));
  c.restore(); return h;
}
