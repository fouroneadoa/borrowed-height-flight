// BORROWED HEIGHT engine: altitude is money, priced in feet. Pure and deterministic:
// no network, no wall clock, one seeded rng. The decision panel is the whole game -
// dive spends height for speed and ring points, a thermal earns height for time,
// the engine buys height with fuel. Delete the panel and there is no game left.
import { CROSSINGS, GLIDERS, REFITS, SINK, RING_POINTS, CROSSING_POINTS } from './data.js';

export function rngNext(s) { // mulberry32, state carried on the season so runs repeat
  s.rngState = (s.rngState + 0x6D2B79F5) >>> 0;
  let t = s.rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export function createSeason(seed = 1912) {
  const s = {
    seed, rngState: seed >>> 0, phase: 'title', camera: 'chase',
    crossingIdx: 0, leg: 0, alt: 1150, spd: 48, hdg: 96, vario: 0.4, fuel: 56,
    score: 0, bramScore: 0, gateSec: CROSSINGS[0].gateSec, throttle: 0.25,
    pitch: 0, bank: 0, lateral: 0, ringOffset: 0, progress: 0, flyT: 0,
    damage: { rib: 100, diveLimit: 180 }, ringsHit: 0, ringPoints: 0,
    crossingsDone: 0, flameout: false, refitsTaken: [], refitOffer: [],
    bestDive: 0, longestThermal: 0, closestSink: 9999, lastDecision: null,
    maneuver: null, outcome: null, message: 'Altitude is money. Spend it well.',
    radio: 'Mina - the storks are climbing over the pink pan. Borrow their sky.',
    log: [], weatherIdx: 2, sinkTollPaid: 0,
  };
  return s;
}
export function crossing(s) { return CROSSINGS[Math.min(s.crossingIdx, 11)]; }
function has(s, name) { return s.refitsTaken.includes(name); }
export function thermalGain(s) {
  return GLIDERS[0].thermalGain + (has(s, 'Longer Wingtips') ? 40 : 0) + (has(s, 'Brass Vario') ? 20 : 0);
}
export function sinkForecast(s) { // The Sink, priced on its own column: -320 FPM x 12 S = -64 FT
  const fpm = crossing(s).sinkFpm; // 0 on the early crossings: clear air, no toll
  return { fpm, seconds: SINK.seconds, tollFt: Math.round(fpm * SINK.seconds / 60) };
}
// The priced decision: three ways to trade height, each winning in some state.
// Rich in height and short on gate: dive. Short on fuel, long on time: thermal.
// Gate closing with fuel in the tank: engine. On the Sink Wall the third way is
// landing short on the white pan and letting Bram take the gate.
export function priceDecisions(s) {
  const g = GLIDERS[0], c = crossing(s);
  const diveAlt = Math.min(g.diveAlt - (has(s, 'Thin Struts') ? 20 : 0), s.damage.diveLimit);
  const diveKt = Math.round(g.diveKt * diveAlt / g.diveAlt) + (has(s, 'Waxed Wing') ? 4 : 0);
  const ringPts = c.ringMult * RING_POINTS + (has(s, 'Gate Bell') ? 50 : 0);
  const engineFuel = Math.min(g.engineFuel - (has(s, 'Polished Spinner') ? 1 : 0), Math.max(0, s.fuel));
  const dive = { kind: 'dive', title: 'DIVE FOR THE RING', altDelta: -diveAlt, ktDelta: diveKt,
    fuelDelta: 0, timeDelta: 0, points: ringPts, ringMult: c.ringMult,
    line1: s.alt + ' -> ' + (s.alt - diveAlt) + ' FT  (-' + diveAlt + ')',
    line2: s.spd + ' -> ' + (s.spd + diveKt) + ' KT   RING x' + c.ringMult + ' = +' + ringPts };
  const engine = { kind: 'engine', title: 'ENGINE CLIMB', altDelta: g.engineAlt + (has(s, 'Feathered Prop') ? 30 : 0),
    ktDelta: 0, fuelDelta: -engineFuel, timeDelta: 0, points: 0,
    line1: s.alt + ' -> ' + (s.alt + g.engineAlt) + ' FT  (+' + g.engineAlt + ')',
    line2: 'FUEL ' + s.fuel + ' -> ' + (s.fuel - engineFuel) + (s.fuel - engineFuel <= 0 ? '  FLAMEOUT AT GATE' : '  HOLD HDG ' + s.hdg) };
  if (s.crossingIdx === 11 && s.leg === 2) {
    return [dive, engine, { kind: 'land', title: 'LAND SHORT: WHITE PAN', altDelta: 0, ktDelta: 0,
      fuelDelta: 0, timeDelta: 0, points: 250,
      line1: '+250 PTS, CROSSING KEPT', line2: 'BRAM TAKES THE GATE. COME HOME LOW.' }];
  }
  const thermal = { kind: 'thermal', title: 'CIRCLE THE THERMAL', altDelta: thermalGain(s),
    ktDelta: 0, fuelDelta: 0, timeDelta: -40, points: 0,
    line1: s.alt + ' -> ' + (s.alt + thermalGain(s)) + ' FT  (+' + thermalGain(s) + ')',
    line2: '0 FUEL, -0:40 TIME, DRIFT 0.4 NM' };
  return [dive, thermal, engine];
}
export function bankOptions(s) { // inside the thermal, bank angle is also priced
  return [
    { kind: 'bank30', title: 'BANK 30', line1: '+260 FT, -0:40', line2: 'STORK-PACED, SAFE' },
    { kind: 'bank45', title: 'BANK 45', line1: '+340 FT, STALL MARGIN 6 KT', line2: 'WING LOAD 1.4 G' },
    { kind: 'leave', title: 'LEAVE NOW', line1: '+140 FT, ON GATE LINE', line2: 'KEEP THE HEADING' },
  ];
}
function lose(s, why, detail) {
  s.phase = 'end'; s.outcome = { win: false, why, detail };
  s.message = why; s.log.push(why + ': ' + detail);
}
export function applyDecision(s, index) {
  if (s.phase !== 'decision') return null;
  const opt = priceDecisions(s)[index];
  if (!opt) return null;
  s.lastDecision = opt;
  if (opt.kind === 'land') {
    s.score += opt.points; s.bramScore += 600; s.crossingsDone += 1;
    s.log.push('Landed short on the white pan: +250, Bram takes the gate.');
    return finishSeason(s, 'home low on the white pan');
  }
  s.maneuver = { opt, t: 0, dur: 1.4, fromAlt: s.alt, fromSpd: s.spd };
  s.alt += opt.altDelta; s.spd += opt.ktDelta; s.fuel += opt.fuelDelta; s.gateSec += opt.timeDelta;
  if (opt.kind === 'dive') { s.bestDive = Math.max(s.bestDive, -opt.altDelta); s.pitch = -0.7; }
  if (opt.kind === 'thermal') {
    s.longestThermal = Math.max(s.longestThermal, opt.altDelta); s.hdg = (s.hdg + 45) % 360; s.bank = 0.6;
    s.radio = 'That\'s our sky, Mina. Spend it well.';
  }
  if (opt.kind === 'engine') {
    s.throttle = 0.85;
    if (s.fuel <= 0) { s.fuel = 0; s.flameout = true; s.throttle = 0; s.log.push('Flameout: the tank is dry.'); }
  }
  s.log.push(opt.title + ' ' + opt.line1 + ' | ' + opt.line2);
  if (s.alt <= 0) { s.alt = 0; return lose(s, 'OUT OF HEIGHT', 'The pan came up and kept the change.'); }
  s.phase = 'maneuver';
  return opt;
}
// Continuous flight between decisions: pitch trades speed for height, bank turns,
// throttle burns fuel for climb, the Sink takes its toll low, a stall drops the nose.
export function stepFlight(s, input, dt) {
  if (s.phase === 'maneuver') {
    s.maneuver.t += dt;
    s.vario = s.maneuver.opt.altDelta / 60;
    if (s.maneuver.t >= s.maneuver.dur) {
      s.phase = 'fly'; s.flyT = 0; s.progress = 0;
      s.ringOffset = (rngNext(s) * 1.4 - 0.7);
      s.message = 'Steer through the ring. A/D bank, W/S pitch.';
    }
    return;
  }
  if (s.phase !== 'fly') return;
  s.flyT += dt; s.progress = Math.min(1, s.flyT / 6);
  s.pitch = Math.max(-1, Math.min(1, s.pitch + (input.pitch || 0) * dt * 1.6));
  if (!input.pitch) s.pitch *= Math.max(0, 1 - dt * 0.9); // trim: the nose settles level
  s.bank = Math.max(-1, Math.min(1, s.bank + (input.bank || 0) * dt * 2.2));
  if (!input.bank) s.bank *= Math.max(0, 1 - dt * 1.4);
  if (input.throttle) s.throttle = Math.max(0, Math.min(1, s.throttle + input.throttle * dt));
  if (s.flameout) s.throttle = 0;
  s.hdg = (s.hdg + s.bank * 28 * dt + 360) % 360;
  s.lateral = Math.max(-1.2, Math.min(1.2, s.lateral + s.bank * dt * 0.55));
  const stall = GLIDERS[0].stallKt - (has(s, 'Light Seat') ? 2 : 0);
  let lift = -0.55; // the Kestrel always sinks a little; height is spent by flying
  lift += s.pitch * 2.6; // nose up buys height with speed, nose down sells it back
  lift += s.throttle * 3.1;
  if (s.progress > 0.38 && s.progress < 0.62 && crossing(s).sinkFpm) lift -= crossing(s).sinkFpm / 130;
  if (input.circle) lift += 4.6; // Space: stay in the thermal, climb for free, drift
  s.vario = lift;
  s.alt += lift * dt * 9;
  s.spd += (-s.pitch * 13 + s.throttle * 7 - 2.2 + (GLIDERS[0].cruiseKt - s.spd) * 0.22) * dt;
  s.spd = Math.max(22, Math.min(96, s.spd));
  if (s.spd < stall) { s.alt -= 26 * dt; s.pitch = -0.5; s.message = 'STALL - nose down, buy speed with height!'; }
  if (s.throttle > 0.05 && s.fuel > 0) {
    s.fuel = Math.max(0, s.fuel - s.throttle * dt * 0.55);
    if (s.fuel === 0) { s.flameout = true; s.throttle = 0; }
  }
  s.gateSec -= dt;
  if (s.alt <= 0) { s.alt = 0; return lose(s, 'OUT OF HEIGHT', 'ALT 0 over the pans. Pia walks out with the flag.'); }
  if (s.progress >= 1) endLeg(s);
}
function endLeg(s) {
  const hit = Math.abs(s.lateral - s.ringOffset) < 0.38;
  const toll = sinkForecast(s).tollFt;
  if (crossing(s).sinkFpm && s.alt < 520) { // cross the Sink low and it collects
    s.alt -= toll; s.sinkTollPaid += toll;
    s.closestSink = Math.min(s.closestSink, Math.max(0, Math.round(s.alt)));
    if (s.damage.rib > 62) { s.damage.rib = 62; s.damage.diveLimit = 120; }
    s.log.push('The Sink collected ' + toll + ' FT. Right wing rib 62%, dive limit -120 FT.');
    if (s.alt <= 0) { s.alt = 0; return lose(s, 'OUT OF HEIGHT', 'The Sink took the last of it.'); }
  }
  if (s.lastDecision && s.lastDecision.kind === 'dive') {
    const pts = hit ? s.lastDecision.points : Math.round(s.lastDecision.points / 3);
    s.score += pts; s.ringPoints += pts; if (hit) s.ringsHit += 1;
    s.log.push(hit ? 'Through the ring: +' + pts + '.' : 'Clipped the ring edge: +' + pts + '.');
  } else if (hit) { s.score += RING_POINTS; s.ringPoints += RING_POINTS; s.ringsHit += 1; }
  s.leg += 1; s.lateral = 0; s.pitch = 0; s.bank = 0;
  if (s.leg < 3) { s.phase = 'decision'; s.message = 'Altitude is money. Choose how to trade it.'; return; }
  landCrossing(s);
}
function landCrossing(s) {
  if (s.flameout && s.alt < 250) return lose(s, 'FLAMEOUT AT THE GATE', 'No fuel, no height, no gate.');
  if (s.spd > 82 && s.alt < 300 && !has(s, 'Salt-Proof Gear'))
    return lose(s, 'HARD LANDING', 'Came in low at ' + Math.round(s.spd) + ' KT and folded the gear on the dike.');
  if (s.spd > 82) { s.damage.rib = Math.max(40, s.damage.rib - 20); s.log.push('Fast arrival: rib bent, speed bled off over the pan.'); }
  const pts = s.gateSec >= 0 ? CROSSING_POINTS : 600;
  s.score += pts; s.crossingsDone += 1;
  s.bramScore += 1350 + Math.round(rngNext(s) * 350);
  s.log.push(crossing(s).name + ' kept: +' + pts + '. Pia brings a jerry can (+10 fuel).');
  if (s.crossingIdx >= 11) return finishSeason(s, 'home over the pink pan');
  s.phase = 'refit';
  const pool = REFITS.map((r, i) => i).filter((i) => !s.refitsTaken.includes(REFITS[i].name));
  s.refitOffer = [0, 1, 2].map((k) => pool[Math.floor(rngNext(s) * pool.length + k) % pool.length]);
  s.refitOffer = [...new Set(s.refitOffer)];
  while (s.refitOffer.length < 3) s.refitOffer.push(pool[s.refitOffer.length]);
}
export function applyRefit(s, index) {
  if (s.phase !== 'refit') return;
  const refit = REFITS[s.refitOffer[index]];
  if (refit) {
    s.refitsTaken.push(refit.name);
    if (refit.name === 'Bigger Tank') s.fuel = Math.min(80, s.fuel + 12);
    s.log.push('Refit: ' + refit.name + ' - ' + refit.rule + '.');
  }
  s.crossingIdx += 1; s.leg = 0;
  s.alt = Math.max(380, Math.min(1250, Math.round(s.alt))); // height banked is height kept
  s.spd = GLIDERS[0].cruiseKt; s.hdg = 96; s.vario = 0.4; s.pitch = 0; s.bank = 0;
  s.fuel = Math.min(72, s.fuel + 10); s.gateSec = crossing(s).gateSec;
  s.phase = 'decision';
  s.message = 'Crossing ' + (s.crossingIdx + 1) + '/12: ' + crossing(s).name + '.';
  s.radio = 'Pia: gate in ' + Math.round(s.gateSec) + ' seconds, Mina. Spend or earn?';
}
export function ledgerFromTotals(t) {
  const lines = [
    ['Crossings ' + t.crossings + ' x 1,000', t.crossings * 1000],
    ['Rings ' + t.rings + ' x 300', t.rings * 300],
    ['Altitude banked ' + t.bankedFt + ' FT x 2', t.bankedFt * 2],
    ['Fuel saved ' + t.fuelSaved + ' x 50', t.fuelSaved * 50],
    ['No-flameout bonus', t.noFlameout ? 1500 : 0],
  ];
  return { lines, total: lines.reduce((a, l) => a + l[1], 0) };
}
function finishSeason(s, how) {
  const ledger = ledgerFromTotals({ crossings: s.crossingsDone, rings: s.ringsHit,
    bankedFt: Math.max(0, Math.round(s.alt)), fuelSaved: Math.floor(s.fuel), noFlameout: !s.flameout });
  s.phase = 'end';
  s.outcome = { win: true, why: 'HOME ON BORROWED HEIGHT', detail: how, ledger };
  s.score = Math.max(s.score, ledger.total);
  s.message = 'Home on borrowed height.';
}
export function startSeason(s) { if (s.phase === 'title') s.phase = 'decision'; }
// Bots prove the economy: greedy trades height like money and finishes the season;
// reckless dives at every ring and runs out of height, because height is money.
export function runBot(policy, seed = 1912) {
  const s = createSeason(seed); startSeason(s);
  let guard = 0;
  while (s.phase !== 'end' && guard++ < 60000) {
    if (s.phase === 'decision') {
      let pick = 0;
      if (policy === 'greedy') {
        if (s.crossingIdx === 11 && s.leg === 2) pick = s.alt > 420 ? 1 : 2;
        else if (s.alt < 620) pick = s.gateSec > 75 || s.fuel < 14 ? 1 : 2;
        else if (s.alt > 980) pick = 0;
        else pick = s.fuel > 30 && s.gateSec < 80 ? 2 : 1;
      }
      applyDecision(s, pick);
    } else if (s.phase === 'refit') applyRefit(s, 0);
    else stepFlight(s, { bank: Math.sign(s.ringOffset - s.lateral) * 0.8, pitch: 0.02, circle: false }, 0.1);
  }
  return { win: !!(s.outcome && s.outcome.win), why: s.outcome ? s.outcome.why : 'unfinished',
    score: Math.round(s.score), bramScore: Math.round(s.bramScore), alt: Math.round(s.alt),
    fuel: Math.round(s.fuel), crossings: s.crossingsDone, rings: s.ringsHit, steps: guard };
}
