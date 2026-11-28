// world.js — the simulation of Pardon Run: physics, spawning, collisions,
// the farmer's chase and the three stages from farmyard to Pardon Gate.
// Works in a virtual 540px-tall world; render.js scales it to the canvas.

import { CONFIG } from './config.js';

export const VIRTUAL_H = 540;
export const GROUND_Y = 432; // ground line in virtual pixels

// Deterministic random source, so screenshot scenes are reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function stageFor(distanceM) {
  if (distanceM >= CONFIG.lawnStartsM) return 'lawn';
  if (distanceM >= CONFIG.kitchenStartsM) return 'kitchen';
  return 'farm';
}

const OBSTACLE_KINDS = {
  farm: ['fence', 'hay', 'fence', 'hay', 'rack'],
  kitchen: ['oven', 'rack', 'oven', 'knife', 'rack'],
  lawn: ['fence', 'oven', 'knife', 'hay', 'rack'],
};

export const OBSTACLE_SIZE = {
  fence: { w: 74, h: 48 },
  hay: { w: 58, h: 54 },
  rack: { w: 44, h: 46 },
  oven: { w: 84, h: 80 },
  knife: { w: 52, h: 16 },
};

export function createGame(seed = 1) {
  return {
    mode: 'title', // title | playing | caught | escaped
    time: 0,
    runTime: 0,
    vw: 960, // virtual width, refreshed by render.js every frame
    rng: mulberry32(seed),
    distancePx: 0,
    score: 0,
    hearts: CONFIG.startHearts,
    farmerGap: CONFIG.farmerGapStart,
    speed: CONFIG.startSpeed,
    turkey: {
      yOff: 0, // height of the turkey's feet above the ground
      vy: 0,
      jumpsUsed: 0,
      ducking: false,
      invulnT: 0,
      runPhase: 0,
      flapT: 0,
    },
    farmerPhase: 0,
    obstacles: [],
    pickups: [],
    particles: [],
    popups: [],
    events: [], // sound cues for main.js: jump, hit, corn, ...
    spawnInPx: 500,
    surgeInS: 12,
    surgingS: 0,
    warnedSurge: false,
    gateSpawned: false,
    gateX: null,
    endTime: 0,
    best: 0,
    newBest: false,
  };
}

export function startRun(state, seed = (Math.random() * 1e9) | 0) {
  const best = state.best;
  Object.assign(state, createGame(seed));
  state.best = best;
  state.mode = 'playing';
  state.events.push('gobble');
}

export function distanceM(state) {
  return state.distancePx / CONFIG.pxPerM;
}

function turkeyBox(state) {
  const ducking = state.turkey.ducking && state.turkey.yOff === 0;
  const h = ducking ? 54 : 86;
  return {
    x: state.turkeyX - 26,
    y: GROUND_Y - state.turkey.yOff - h,
    w: 56,
    h,
  };
}

function spawnObstacle(state) {
  const stage = stageFor(distanceM(state));
  const kinds = OBSTACLE_KINDS[stage];
  const kind = kinds[(state.rng() * kinds.length) | 0];
  const size = OBSTACLE_SIZE[kind];
  const ob = {
    kind,
    x: state.vw + 80,
    w: size.w,
    h: size.h,
    passed: false,
    // Flying knives travel at standing-head height: duck or take the hit.
    yTop: kind === 'knife' ? GROUND_Y - 74 : GROUND_Y - size.h,
    spin: state.rng() * Math.PI,
  };
  state.obstacles.push(ob);

  // Sometimes a snack floats just past the danger, worth the risk.
  const roll = state.rng();
  if (roll < 0.34) {
    state.pickups.push({ kind: 'corn', x: state.vw + 80 + size.w + 90, yOff: 96 + state.rng() * 60, taken: false });
  } else if (roll < 0.42 && state.hearts < CONFIG.startHearts) {
    state.pickups.push({ kind: 'pie', x: state.vw + 80 + size.w + 110, yOff: 0, taken: false });
  }
  // The next gap shrinks as the run speeds up, but always stays jumpable.
  const base = 360 + state.rng() * 300;
  state.spawnInPx = base * (state.speed / CONFIG.startSpeed) * 0.9;
}

function burst(state, x, y, colors, n, spread = 130) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x, y,
      vx: (state.rng() - 0.5) * spread * 2,
      vy: -state.rng() * spread - 30,
      life: 0.6 + state.rng() * 0.5,
      t: 0,
      color: colors[(state.rng() * colors.length) | 0],
      size: 3 + state.rng() * 5,
    });
  }
}

function popup(state, x, y, text) {
  state.popups.push({ x, y, text, t: 0 });
}

function hitObstacle(state, ob) {
  state.hearts -= 1;
  state.farmerGap = Math.max(0, state.farmerGap - CONFIG.farmerGapStumbleLoss);
  state.turkey.invulnT = CONFIG.invulnerableS;
  state.speed = Math.max(CONFIG.startSpeed * 0.7, state.speed * 0.72);
  burst(state, state.turkeyX, GROUND_Y - state.turkey.yOff - 50, ['#8a5a2e', '#a5713a', '#fff6e3'], 12);
  popup(state, state.turkeyX + 30, GROUND_Y - 150, 'OUCH!');
  state.events.push('hit');
  ob.passed = true; // never hit twice on the same obstacle
  if (state.hearts <= 0) return catchTurkey(state);
}

function catchTurkey(state) {
  state.mode = 'caught';
  state.endTime = state.time;
  state.events.push('lose');
  finishScoring(state);
}

function finishScoring(state) {
  state.score += Math.floor(distanceM(state));
  if (state.score > state.best) {
    state.best = state.score;
    state.newBest = true;
  }
}

export function updateGame(state, dt, actions) {
  state.time += dt;
  updateParticles(state, dt);
  if (state.mode !== 'playing') return;

  state.runTime += dt;
  const t = state.turkey;
  state.turkeyX = state.vw * 0.26;

  // Speed grows with distance; the goal is fixed, so runs stay short.
  state.speed = Math.min(
    CONFIG.maxSpeed,
    CONFIG.startSpeed + distanceM(state) * CONFIG.speedGainPerM,
  );

  // --- Turkey movement -------------------------------------------------
  t.ducking = actions.duckHeld;
  if (actions.jumpPressed) {
    if (t.yOff === 0) {
      t.vy = CONFIG.jumpVelocity;
      t.jumpsUsed = 1;
      state.events.push('jump');
    } else if (t.jumpsUsed === 1) {
      t.vy = CONFIG.doubleJumpVelocity;
      t.jumpsUsed = 2;
      t.flapT = 0.35;
      state.events.push('flap');
      burst(state, state.turkeyX - 10, GROUND_Y - t.yOff - 20, ['#fff6e3', '#e8c15a'], 5, 60);
    }
  }
  if (t.yOff > 0 || t.vy > 0) {
    const grav = CONFIG.gravity + (t.ducking ? CONFIG.duckFastFall : 0);
    t.vy -= grav * dt;
    t.yOff += t.vy * dt;
    if (t.yOff <= 0) {
      t.yOff = 0;
      t.vy = 0;
      t.jumpsUsed = 0;
      burst(state, state.turkeyX, GROUND_Y, ['#c9a06a', '#a87f2a'], 4, 50);
    }
  }
  t.runPhase += dt * (6 + state.speed * 0.03);
  t.flapT = Math.max(0, t.flapT - dt);
  t.invulnT = Math.max(0, t.invulnT - dt);

  // --- Scroll the world -------------------------------------------------
  const dx = state.speed * dt;
  state.distancePx += dx;
  state.farmerPhase += dt * (6 + state.speed * 0.028);

  state.spawnInPx -= dx;
  if (state.spawnInPx <= 0 && !state.gateSpawned) spawnObstacle(state);
  for (const ob of state.obstacles) {
    ob.x -= dx;
    if (ob.kind === 'knife') ob.x -= 130 * dt; // knives fly at the turkey
    ob.spin += dt * 2;
  }
  for (const p of state.pickups) p.x -= dx;
  state.obstacles = state.obstacles.filter((ob) => ob.x > -140);
  state.pickups = state.pickups.filter((p) => p.x > -80 && !p.taken);

  // --- The farmer -------------------------------------------------------
  if (state.surgingS > 0) {
    state.surgingS -= dt;
    state.farmerGap -= CONFIG.farmerSurgeDrainPerS * dt;
  } else {
    state.farmerGap -= CONFIG.farmerGapDrainPerS * dt;
    state.farmerGap += CONFIG.farmerGapRecoverPerS * dt * (state.turkey.invulnT > 0 ? 0 : 1);
    state.surgeInS -= dt;
    if (state.surgeInS <= 3 && !state.warnedSurge) {
      state.warnedSurge = true;
      popup(state, state.vw * 0.5, 120, "HE'S COMING!");
      state.events.push('alarm');
    }
    if (state.surgeInS <= 0) {
      state.surgingS = CONFIG.farmerSurgeDurationS;
      state.surgeInS = CONFIG.farmerSurgeEveryMinS +
        state.rng() * (CONFIG.farmerSurgeEveryMaxS - CONFIG.farmerSurgeEveryMinS);
      state.warnedSurge = false;
    }
  }
  state.farmerGap = Math.min(1, state.farmerGap);
  if (state.farmerGap <= 0) return catchTurkey(state);

  // --- Collisions --------------------------------------------------------
  const box = turkeyBox(state);
  for (const ob of state.obstacles) {
    const obBox = { x: ob.x - ob.w / 2 + 6, y: ob.yTop + 4, w: ob.w - 12, h: ob.h - 4 };
    const overlap =
      box.x < obBox.x + obBox.w && box.x + box.w > obBox.x &&
      box.y < obBox.y + obBox.h && box.y + box.h > obBox.y;
    if (overlap && t.invulnT <= 0) hitObstacle(state, ob);
    if (state.mode !== 'playing') return;
    if (!ob.passed && ob.x + ob.w / 2 < state.turkeyX - 30) {
      ob.passed = true;
      state.score += 10;
    }
  }
  for (const p of state.pickups) {
    const px = p.x;
    const py = GROUND_Y - p.yOff - 30;
    if (Math.abs(px - state.turkeyX) < 52 && Math.abs(py - (box.y + box.h / 2)) < 62) {
      p.taken = true;
      if (p.kind === 'corn') {
        state.score += CONFIG.cornScore;
        state.farmerGap = Math.min(1, state.farmerGap + CONFIG.cornGapBonus);
        popup(state, px, py - 40, `+${CONFIG.cornScore}`);
        state.events.push('corn');
      } else {
        state.score += CONFIG.pieScore;
        state.hearts = Math.min(CONFIG.startHearts, state.hearts + 1);
        popup(state, px, py - 40, '+1 HEART');
        state.events.push('pie');
      }
      burst(state, px, py, ['#f7c948', '#fff6e3'], 7, 80);
    }
  }

  // --- The Pardon Gate ----------------------------------------------------
  if (!state.gateSpawned && distanceM(state) >= CONFIG.goalDistanceM - 40) {
    state.gateSpawned = true;
    state.gateX = state.vw + 200;
    state.events.push('alarm');
    popup(state, state.vw * 0.55, 120, 'THE GATE!');
  }
  if (state.gateSpawned && state.gateX !== null) {
    state.gateX -= dx;
    if (state.gateX <= state.turkeyX + 30) {
      state.mode = 'escaped';
      state.endTime = state.time;
      state.score += 500;
      state.events.push('win');
      finishScoring(state);
      burst(state, state.turkeyX + 60, GROUND_Y - 120, ['#e0453a', '#f2a81d', '#7fae4c', '#7fa6b8', '#fff6e3'], 42, 220);
    }
  }

  // Running dust.
  if (state.rng() < dt * 8 && t.yOff === 0) {
    state.particles.push({
      x: state.turkeyX - 26, y: GROUND_Y - 4,
      vx: -40 - state.rng() * 40, vy: -20 - state.rng() * 30,
      life: 0.5, t: 0, color: 'rgba(160,120,70,0.5)', size: 4 + state.rng() * 4,
    });
  }
}

function updateParticles(state, dt) {
  for (const p of state.particles) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 500 * dt;
  }
  state.particles = state.particles.filter((p) => p.t < p.life);
  for (const p of state.popups) p.t += dt;
  state.popups = state.popups.filter((p) => p.t < 1.1);
}
