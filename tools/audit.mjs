// BORROWED HEIGHT one-run audit: scope counts, panel prices hand-added, the Sink
// forecast, the ledger sum, frame-to-frame monotonicity, and the two bots.
// Run: node tools/audit.mjs   (exit 1 on any FAIL)
import { scopeCounts } from '../game/data.js';
import { priceDecisions, sinkForecast, ledgerFromTotals, runBot } from '../game/engine.js';
import { stageShot, auditFrames } from '../game/scenes.js';
import { readFileSync, readdirSync } from 'node:fs';

let fails = 0;
const check = (name, ok, detail = '') => {
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' - ' + detail : ''));
  if (!ok) fails += 1;
};
const scope = scopeCounts();
check('scope 12/3/18/24/9', JSON.stringify(scope) ===
  JSON.stringify({ crossings: 12, gliders: 3, refits: 18, thermals: 24, weathers: 9 }),
  JSON.stringify(scope));
const f0 = stageShot('cover').state;
const p0 = priceDecisions(f0);
check('F0 dive -180 FT +24 KT ring x3 = +900',
  p0[0].altDelta === -180 && p0[0].ktDelta === 24 && p0[0].points === 900 &&
  f0.alt + p0[0].altDelta === 1060 && f0.spd + p0[0].ktDelta === 72, p0[0].line1 + ' | ' + p0[0].line2);
check('F0 thermal +260 FT, 0 fuel, -0:40',
  p0[1].altDelta === 260 && p0[1].fuelDelta === 0 && p0[1].timeDelta === -40 &&
  f0.alt + p0[1].altDelta === 1500, p0[1].line1 + ' | ' + p0[1].line2);
check('F0 engine +180 FT, fuel 42 -> 33',
  p0[2].altDelta === 180 && p0[2].fuelDelta === -9 && f0.fuel + p0[2].fuelDelta === 33,
  p0[2].line1 + ' | ' + p0[2].line2);
check('F0 rival gap +550', f0.score - f0.bramScore === 550, f0.score + ' vs ' + f0.bramScore);
const f1 = stageShot('thermal').state;
check('F1 thermal result ALT 1500 fuel still 42', f1.alt === 1500 && f1.fuel === 42);
const f2 = stageShot('sink').state;
const p2 = priceDecisions(f2), fc = sinkForecast(f2);
check('F2 sink forecast -320 FPM x 12 S = -64 FT, 310 - 64 = 246',
  fc.fpm === 320 && fc.seconds === 12 && fc.tollFt === 64 && f2.alt - fc.tollFt === 246);
check('F2 dive damage limit -120 FT +16 KT ring x2 = +600',
  p2[0].altDelta === -120 && p2[0].ktDelta === 16 && p2[0].points === 600 && f2.alt + p2[0].altDelta === 190,
  p2[0].line1 + ' | ' + p2[0].line2);
check('F2 engine fuel 7 -> 0 flameout, land short +250',
  p2[1].fuelDelta === -7 && f2.fuel + p2[1].fuelDelta === 0 && p2[2].points === 250);
const led = ledgerFromTotals({ crossings: 12, rings: 31, bankedFt: 860, fuelSaved: 18, noFlameout: true });
check('F3 ledger 12000+9300+1720+900+1500 = 25420',
  led.lines.map((l) => l[1]).join('+') === '12000+9300+1720+900+1500' && led.total === 25420);
const frames = auditFrames();
console.log('frames', JSON.stringify(frames));
check('one run: score monotonic 18450 -> 18450 -> 22850 -> 25420',
  frames.map((f) => f.score).join(',') === '18450,18450,22850,25420');
check('one run: crossings 9 -> 9 -> 12 -> 12, fuel 42 -> 42 -> 7 -> 18 (refuelled home)',
  frames.map((f) => f.crossing).join(',') === '9,9,12,12' &&
  frames.map((f) => f.fuel).join(',') === '42,42,7,18');
const greedy = runBot('greedy'), reckless = runBot('reckless');
console.log('greedy', JSON.stringify(greedy));
console.log('reckless', JSON.stringify(reckless));
check('bot greedy wins the season', greedy.win && greedy.crossings === 12);
check('bot reckless loses OUT OF HEIGHT at ALT 0', !reckless.win && reckless.why === 'OUT OF HEIGHT' && reckless.alt === 0);
const title = 'BORROWED HEIGHT: spend altitude to go fast, circle a thermal to earn it back';
check('title length', title.length === 76, title.length + ' chars');
for (const f of readdirSync(new URL('../game/', import.meta.url))) {
  const lines = readFileSync(new URL('../game/' + f, import.meta.url), 'utf8').split('\n').length;
  check('game/' + f + ' <= 400 lines', lines <= 400, lines + ' lines');
}
console.log(fails === 0 ? 'AUDIT ALL PASS' : 'AUDIT ' + fails + ' FAIL');
process.exitCode = fails === 0 ? 0 : 1;
