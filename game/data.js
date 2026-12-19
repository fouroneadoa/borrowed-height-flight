// BORROWED HEIGHT data: the salt-pan season Mina flies, in numbers the engine and the
// audit script both count. Altitude is money: every table below prices height in feet,
// speed in knots, fuel in litres and time in seconds, and nothing here is decoration.
export const CROSSINGS = [
  { name: 'First White Pan', goal: 'ring run', gateSec: 150, sinkFpm: 0, thermal: 'Stork Column', ringMult: 1 },
  { name: 'Brine Ladder', goal: 'thermal hop', gateSec: 140, sinkFpm: 120, thermal: 'Ladder Lift', ringMult: 1 },
  { name: 'Windmill Row', goal: 'ring run', gateSec: 135, sinkFpm: 160, thermal: 'Millrace Rise', ringMult: 2 },
  { name: 'The Pink Shallows', goal: 'sink crossing', gateSec: 130, sinkFpm: 240, thermal: 'Shallows Bloom', ringMult: 2 },
  { name: 'Bram\'s Shortcut', goal: 'beat Bram to the gate', gateSec: 120, sinkFpm: 200, thermal: 'Shortcut Thermal', ringMult: 2 },
  { name: 'Mirror Pan', goal: 'low ring run', gateSec: 125, sinkFpm: 280, thermal: 'Mirror Column', ringMult: 2 },
  { name: 'The Long Dike', goal: 'thermal hop', gateSec: 145, sinkFpm: 180, thermal: 'Dike Street Lift', ringMult: 2 },
  { name: 'Cracked Crown', goal: 'sink crossing', gateSec: 115, sinkFpm: 320, thermal: 'Crown Thermal', ringMult: 3 },
  { name: 'Pink Pan Gate', goal: 'ring x3 gate', gateSec: 72, sinkFpm: 320, thermal: 'Pink Pan Column', ringMult: 3 },
  { name: 'Turquoise Stairs', goal: 'climb the stairs', gateSec: 130, sinkFpm: 260, thermal: 'Staircase Lift', ringMult: 3 },
  { name: 'The Borrowed Sky', goal: 'spend nothing, keep height', gateSec: 140, sinkFpm: 300, thermal: 'Borrowed Column', ringMult: 3 },
  { name: 'The Sink Wall', goal: 'come home low', gateSec: 38, sinkFpm: 320, thermal: 'Home Column', ringMult: 2 },
];
export const GLIDERS = [
  { name: 'Mina\'s Red Kestrel', pilot: 'Mina', color: '#D92B2B', diveAlt: 180, diveKt: 24, thermalGain: 260, engineAlt: 180, engineFuel: 9, stallKt: 34, cruiseKt: 48 },
  { name: 'Bram\'s Yellow Mule', pilot: 'Old Bram', color: '#E8A812', diveAlt: 150, diveKt: 18, thermalGain: 300, engineAlt: 150, engineFuel: 11, stallKt: 38, cruiseKt: 44 },
  { name: 'Pia\'s Indigo Spare', pilot: 'Pia (spare)', color: '#2B3A8F', diveAlt: 210, diveKt: 28, thermalGain: 220, engineAlt: 210, engineFuel: 8, stallKt: 36, cruiseKt: 52 },
];
export const REFITS = [
  ['Longer Wingtips', 'thermal +40 FT'], ['Feathered Prop', 'engine climb +30 FT'],
  ['Bigger Tank', 'fuel +12 at once'], ['Red Ribbons', 'sink forecast exact'],
  ['Waxed Wing', 'dive +4 KT'], ['Light Seat', 'stall -2 KT'],
  ['Brass Vario', 'thermal +20 FT'], ['Spare Rib', 'damage halved'],
  ['Polished Spinner', 'engine -1 fuel'], ['Stork Whistle', 'storks mark lift'],
  ['Salt-Proof Gear', 'hard landing forgiven'], ['Tall Tail', 'bank steadier'],
  ['Mirror Signal', 'Pia radio +10 s gate'], ['Thin Struts', 'dive -20 FT cost'],
  ['Warm Scarf', 'Mina banks 45 safely'], ['Gate Bell', 'ring +50 pts'],
  ['Dike Chart', 'sink -40 FPM'], ['Home Flag', 'landing +250 pts'],
].map(([name, rule]) => ({ name, rule }));
const COLUMNS = ['Stork Column', 'Ladder Lift', 'Millrace Rise', 'Shallows Bloom',
  'Pink Pan Column', 'Staircase Lift', 'Borrowed Column', 'Home Column'];
export const THERMALS = COLUMNS.flatMap((column, c) =>
  [1, 2, 3].map((strength) => ({
    name: column + ' ' + ['I', 'II', 'III'][strength - 1], column, strength,
    liftFpm: 240 + strength * 130 + c * 10, driftNm: 0.2 + strength * 0.1,
  })));
export const WEATHERS = [
  ['Still Noon', 'no wind, honest vario'], ['Sea Breeze', 'gate line drifts east'],
  ['Stork Day', 'every column marked'], ['Thin Air', 'thermal -30 FT'],
  ['Fat Air', 'thermal +30 FT'], ['Sink Street', 'sink +60 FPM'],
  ['Glass Pan', 'mirror glare, rings shine'], ['Dike Gusts', 'bank wobbles'],
  ['Home Wind', 'landing +100 pts'],
].map(([name, rule]) => ({ name, rule }));
export const SINK = { name: 'The Sink', fpm: 320, seconds: 12 };
export const RING_POINTS = 300;
export const CROSSING_POINTS = 1000;
export function scopeCounts() {
  return { crossings: CROSSINGS.length, gliders: GLIDERS.length, refits: REFITS.length,
    thermals: THERMALS.length, weathers: WEATHERS.length };
}
export function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
export function clock(sec) {
  const s = Math.max(0, Math.round(sec));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
