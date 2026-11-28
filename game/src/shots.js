// shots.js — deterministic scenes for the entry's screenshots.
// Opening the game with ?shot=title|farm|kitchen|end&seed=1 builds one
// frozen, reproducible frame of the real game (the same states a player
// reaches), so the screenshots are honest renders of the game's own code.

import { CONFIG } from './config.js';
import { GROUND_Y, createGame, startRun } from './world.js';

export function setupShot(name, seed = 1) {
  const state = createGame(seed);
  state.best = 3740;

  if (name === 'title') {
    state.mode = 'title';
    state.obstacles = [
      { kind: 'fence', x: 660, w: 74, h: 48, yTop: GROUND_Y - 48, passed: false, spin: 0 },
    ];
    state.pickups = [{ kind: 'corn', x: 590, yOff: 110, taken: false }];
    return state;
  }

  startRun(state, seed);
  state.turkeyX = state.vw * 0.26;

  if (name === 'farm') {
    state.distancePx = 186 * CONFIG.pxPerM;
    state.score = 640;
    state.farmerGap = 0.52;
    state.turkey.yOff = 74; // caught mid-jump over the fence line
    state.turkey.runPhase = 2.2;
    state.obstacles = [
      { kind: 'fence', x: 505, w: 74, h: 48, yTop: GROUND_Y - 48, passed: false, spin: 0 },
      { kind: 'oven', x: 745, w: 84, h: 80, yTop: GROUND_Y - 80, passed: false, spin: 0 },
    ];
    state.pickups = [{ kind: 'corn', x: 628, yOff: 128, taken: false }];
    return state;
  }

  if (name === 'kitchen') {
    state.distancePx = 612 * CONFIG.pxPerM;
    state.score = 2150;
    state.hearts = 2;
    state.farmerGap = 0.3;
    state.time = 2.0; // a frame where the farmer warning is lit
    state.turkey.ducking = true; // sliding under the flying knife
    state.turkey.runPhase = 4.1;
    state.obstacles = [
      { kind: 'knife', x: 545, w: 52, h: 16, yTop: GROUND_Y - 74, passed: false, spin: 1.2 },
      { kind: 'oven', x: 716, w: 84, h: 80, yTop: GROUND_Y - 80, passed: false, spin: 0 },
    ];
    state.pickups = [{ kind: 'corn', x: 420, yOff: 26, taken: false }];
    return state;
  }

  // 'end': the moment of the pardon, at the gate.
  state.distancePx = CONFIG.goalDistanceM * CONFIG.pxPerM;
  state.score = 3740;
  state.hearts = 2;
  state.farmerGap = 0.55;
  state.mode = 'escaped';
  state.newBest = true;
  state.gateSpawned = true;
  state.gateX = state.turkeyX + 190;
  for (let i = 0; i < 26; i++) {
    state.particles.push({
      x: state.turkeyX + state.rng() * 320 - 60,
      y: 120 + state.rng() * 240,
      vx: 0, vy: 0, life: 2, t: state.rng() * 0.4,
      color: ['#e0453a', '#f2a81d', '#7fae4c', '#7fa6b8', '#fff6e3'][i % 5],
      size: 4 + state.rng() * 5,
    });
  }
  return state;
}
