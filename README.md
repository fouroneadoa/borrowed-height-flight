# BORROWED HEIGHT: spend altitude to go fast, circle a thermal to earn it back

[![best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/fouroneadoa/borrowed-height-flight/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/fouroneadoa/borrowed-height-flight/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

Altitude is money. Mina flies a red motorglider over geometric salt pans at midday,
and every decision is a trade in height, priced on the panel before she commits:

1. **DIVE FOR THE RING** — 1,240 → 1,060 FT (−180), 48 → 72 KT (+24), ring ×3 = +900.
2. **CIRCLE THE THERMAL** — +260 FT earned, 0 fuel spent, −0:40 of gate time, drift 0.4 NM.
3. **ENGINE CLIMB** — +180 FT, fuel 42 → 33, hold heading and make the gate on time.

The antagonist is **The Sink**, a column of falling air sitting on the gate line:
−320 FPM × 12 S = −64 FT, collected from anyone who crosses low. Old Bram circles
the same thermal and gains +260 too. Pia, Mina's sister, works the ground crew by
bicycle, mirror and red flag, and radios the storks' sky up to her.

## The season

12 crossings · 3 motorgliders · 18 refits · 24 thermals · 9 weathers. Each crossing
is three priced decisions with a ring flight between them; after each crossing Pia
fits one refit from a draft of three. Height banked at landing is height kept for
the next takeoff, so diving at every ring runs the account dry: a reckless bot
loses OUT OF HEIGHT at ALT 0, a greedy bot that trades height like money finishes
all 12 crossings. The festival ledger adds up in public:
12,000 + 9,300 + 1,720 + 900 + 1,500 = 25,420.

## Play

Open `game/index.html` in a desktop browser (no network, no build step).
Click a priced card — or the ring itself to dive — or press **1 / 2 / 3**.
Between decisions: **W/S** pitch (trade speed for height), **A/D** bank,
**Shift/Ctrl** throttle, **Space** circle the thermal, **C** cockpit/chase camera,
**M** mute. Win by coming home over the pink pan; lose out of height, by flameout
at the gate, or by arriving low and fast on the dike.

Screenshot scenes render from real engine state: `game/index.html?shot=cover`,
`?shot=thermal`, `?shot=sink`, `?shot=ledger`. Verify the economy any time with
`node tools/audit.mjs`. Hand in with `MAKEFUN_OUTPUT_DIR=out node main.ts`.
MIT licensed; original art, names and sounds, drawn in pure Canvas 2D.
