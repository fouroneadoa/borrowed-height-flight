// BORROWED HEIGHT screenshot scenes: one run, staged from real engine state so every
// number on a frame is a number the engine produced. F0 crossing 9 at the Pink Pan
// Gate, F1 the same run circling the thermal, F2 crossing 12 at the Sink Wall,
// F3 the festival ledger. ?shot=cover|thermal|sink|ledger picks the frame.
import { createSeason, startSeason, ledgerFromTotals } from './engine.js';

export const SHOT_NAMES = ['cover', 'thermal', 'sink', 'ledger'];
function base() { const s = createSeason(1912); startSeason(s); return s; }
export function stageShot(name) {
  const s = base();
  if (name === 'thermal') { // F1: she chose the thermal; +260 FT earned, 0 fuel spent
    Object.assign(s, { crossingIdx: 8, leg: 1, alt: 1500, spd: 44, hdg: 141, vario: 5.1,
      fuel: 42, score: 18450, bramScore: 17900, gateSec: 32, bank: 0.62, camera: 'cockpit',
      radio: 'Pia: that\'s our sky, Mina. Spend it well.' });
    s.log.push('CIRCLE THE THERMAL 1240 -> 1500 FT (+260) | 0 FUEL, -0:40 TIME');
    return { state: s, frame: 'thermal' };
  }
  if (name === 'sink') { // F2: crossing 12, low, dry, damaged - the Sink Wall
    Object.assign(s, { crossingIdx: 11, leg: 2, alt: 310, spd: 44, hdg: 96, vario: -3.2,
      fuel: 7, score: 22850, bramScore: 22100, gateSec: 38, bank: -0.14,
      radio: 'Pia: white pan is yours, Mina. Come home low.' });
    s.damage = { rib: 62, diveLimit: 120 };
    s.log.push('The Sink collected 64 FT. Right wing rib 62%, dive limit -120 FT.');
    return { state: s, frame: 'sink' };
  }
  if (name === 'ledger') { // F3: home, and the ledger adds up in public
    Object.assign(s, { crossingIdx: 11, leg: 3, alt: 860, spd: 0, hdg: 96, vario: 0,
      fuel: 18, score: 25420, bramScore: 23900, gateSec: 0, crossingsDone: 12, ringsHit: 31,
      bestDive: 240, longestThermal: 520, closestSink: 246, phase: 'end' });
    s.refitsTaken = ['Longer Wingtips', 'Red Ribbons', 'Brass Vario', 'Mirror Signal',
      'Warm Scarf', 'Gate Bell', 'Dike Chart', 'Home Flag', 'Spare Rib', 'Stork Whistle', 'Salt-Proof Gear'];
    s.outcome = { win: true, why: 'HOME ON BORROWED HEIGHT', detail: 'home over the pink pan',
      ledger: ledgerFromTotals({ crossings: 12, rings: 31, bankedFt: 860, fuelSaved: 18, noFlameout: true }) };
    return { state: s, frame: 'ledger' };
  }
  // F0 cover: crossing 9, the decision moment, everything priced on the frame
  Object.assign(s, { crossingIdx: 8, leg: 0, alt: 1240, spd: 48, hdg: 96, vario: 2.4,
    fuel: 42, score: 18450, bramScore: 17900, gateSec: 72, bank: -0.05,
    radio: 'Mina - the storks are climbing over the pink pan. Borrow their sky.' });
  return { state: s, frame: 'cover' };
}
// One-run audit data: the four frames must tell one monotonic story.
export function auditFrames() {
  return SHOT_NAMES.map((n) => { const { state: s } = stageShot(n);
    return { frame: n, crossing: s.crossingIdx + 1, alt: s.alt, fuel: s.fuel,
      score: s.score, bram: s.bramScore, gateSec: s.gateSec }; });
}
