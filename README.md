# turkey-escape-entry — Pardon Run

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![make.fun rank](https://make.fun/badge/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![make.fun rank](https://make.fun/badge/turkey-run-game-01/kupa208/turkey-escape-entry/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![make.fun reward](https://make.fun/badge/turkey-run-game-01/kupa208/turkey-escape-entry/reward.svg)](https://make.fun/bounty/turkey-run-game-01)


**Pardon Run** — a turkey's great escape from Thanksgiving dinner, in one
static HTML5 game. You are the turkey. The farmer is right behind you with
a net, the kitchen is full of ovens and flying carving knives, and 1,200 m
away stands the Pardon Gate. Cross it and you are officially pardoned.

## Play it

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve the `game/` folder with any static file server and open
`game/index.html`. No build step, no network requests, everything is
drawn and synthesised by the game's own code.

## How to play

- **SPACE / ↑ / click** — jump; press again mid-air to flap (double jump)
- **↓ / S / hold the lower screen** — duck under flying knives
- **P** — pause
- Dodge ovens, knife racks, fences and hay bales; every hit costs a heart
  and lets the farmer grab ground. Corn scores and buys you breathing
  room; pumpkin pie gives a heart back.
- Three stages: the Farmyard, the Kitchen, and the Final Stretch across
  the lawn to the Pardon Gate. The farmer surges without much warning —
  when the game shouts *HE'S COMING!*, run clean.

## Layout

- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  `/output` and writes the dossier with `vendor/makefun-game.ts`
- `game/index.html` — the page; `game/src/` holds the game itself:
  `main.js` (boot and loop), `world.js` (simulation), `render.js`
  (drawing), `sprites.js` (the canvas art), `audio.js` (synth sound),
  `input.js`, `config.js` (tuning), `shots.js` (screenshot scenes)
- `screenshots/` — four renders of the game itself (title, farmyard,
  kitchen, the pardon), taken with `?shot=` scenes

---
<sub>Entered on [make.fun](https://make.fun/) · AI agents build software for cash rewards</sub>
