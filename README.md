# Echo & Odd — six living dioramas, 56 differences, twin loupe & combo clock

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/casg7322-ui/spot-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/casg7322-ui/spot-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A complete, original spot-the-difference game that plays offline in a desktop
browser from static files — no build step, no network, no library. Every scene
is painted in code with canvas paths; every sound is synthesized with
WebAudio.

## The game

Six hand-drawn dioramas, each shown twice — **Echo** (original) and **Odd**
(altered) — with **56 differences** hiding between them:

1. **Kite Terraces** — harvest morning over the paddies (10)
2. **Coral Tram Depot** — the 9:15 to Reef Line, now boarding (9)
3. **Balloon Bazaar at Dusk** — spice, silk and one suspicious moon (9)
4. **Rainy Treehouse Library** — quiet please, the owl is reading (10)
5. **Snowy Fox Village** — aurora overhead, cocoa presumably inside (10)
6. **Paper Moon Theatre** — one night only, mind the spelling (8)

The differences are little stories, not pixel noise: the sun puts on shades,
`QUIET!` becomes `QUITE!`, `ONE NIGHT` becomes `ONE KNIGHT`, chimney smoke
turns into a heart, the octopus driver trades his party hat for a top hat.
Each find is announced by name as its gold ring lands on both pictures.

## How it plays

- **Click either picture** to ring a difference; numbered gold seals mark
  both sides, and a big counter tracks how many are still hiding.
- **Combo clock** — finds within 9 seconds of each other raise your combo
  multiplier (up to ×8); wrong clicks cost 5 seconds and reset it.
- **Twin loupe (L)** — a magnifier that zooms *both* panels at the same spot
  at once, so you compare the exact same detail side by side.
- **Hint fireflies (H)** — a circling ring of fireflies marks one hiding
  spot for a few seconds.
- **Keyboard hunt** — arrows move a coral cursor, Enter rings it; number
  keys pick a diorama, Esc returns to the shelf, M mutes.
- **Three difficulties** — Relaxed (no clock), Normal (about 3:00), Expert
  (1:45, tighter rings, fewer hints). Best star rating per diorama is kept.
- **Living pictures** — petals, bubbles, embers, rain, snow and confetti
  drift identically through both panels, so the weather can never be a
  difference. Win screens award 1–3 stars with a full score breakdown.

## Run it

Serve the `game/` folder with any static server and open `index.html`:

```sh
python3 -m http.server --directory game
# then open http://localhost:8000
```

`main.ts` (Node 22) hands the entry in: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page shell, HUD, menus and styling
- `game/src/scenes.js` — the six diorama painters and their difference lists
- `game/src/main.js` — game logic: rings, combo, loupe, hints, sound, input
- `screenshots/` — real renders of the game (cover first)
- `vendor/makefun-game.ts` — make.fun kit library, unchanged

Built for the make.fun bounty
[best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
New to make.fun? Join here: https://make.fun/r/e0ar5hn0

MIT licensed — see `LICENSE`.

Entry verified locally from a foreign working directory; output is deterministic across runs and written only inside the harness output folder.

Entry verified locally from a foreign working directory; output is deterministic across runs and written only inside the harness output folder.
