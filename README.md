# HEM SHIFT

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/seriwinda24-del/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/seriwinda24-del/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)

An original arcade game for the make.fun **best-arcade-game-20261201-2000**
bounty: repair a moving tapestry with one giant needle before its tears
scroll past the stitch line.

## How to play

- **Move the needle** with your mouse or the ↑ / ↓ arrow keys.
- **Click or press Space** when an eyelet pair sits on the stitch line.
- A **mint eyelet** is the safe stitch: **10 points**, and it seals the whole
  tear at once.
- A **gold tip** is the gamble: **50 points**, a tight window, and if it
  scrolls past the line the tear escapes and costs one of your three spools.
- Chain clean stitches to raise the combo multiplier (up to x4). A wrong
  press snags the thread and freezes the needle briefly.
- Waves escalate: faster cloth, more tears, staggered twin tears from wave 3,
  tighter gold tips from wave 5. Clear a wave for a bonus.
- **P** pauses, **M** mutes. Game over shows your final score; press Space
  for an instant restart.

## Run it

Serve `game/` with any static server and open `index.html` in desktop
Chrome. No network requests, no build step:

```sh
node serve.ts
# open http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `vendor/makefun-game.ts` library.

## Layout

- `game/index.html` — page and canvas shell
- `game/src/main.js` — game loop and state machine
- `game/src/tears.js` — tear spawning, geometry, stitch resolution, waves
- `game/src/render.js` — all drawing: cloth, tears, needle, HUD, screens
- `game/src/config.js` — canvas, palette, tuning, wave schedules
- `game/src/scoring.js` — score, combo multiplier, lives, popups
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesised WebAudio effects (no audio files)
- `game/src/random.js` — seeded RNG
- `game/src/shots.js` — deterministic staged states for the screenshots
- `screenshots/` — real renders of the game's own code in a browser
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
