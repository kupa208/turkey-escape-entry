// config.js — tuning constants and the autumn palette for Pardon Run.
// Every number the game is tuned by lives here so world.js and render.js
// never disagree about how the run feels.

export const CONFIG = {
  // The run: metres from the farmhouse door to the Pardon Gate.
  goalDistanceM: 1200,
  pxPerM: 12,

  // Turkey physics (pixels, seconds).
  gravity: 2700,
  jumpVelocity: 1020,
  doubleJumpVelocity: 880,
  duckFastFall: 2400,

  // Scroll speed: starts gentle, grows with distance, hard cap.
  startSpeed: 305,
  maxSpeed: 640,
  speedGainPerM: 0.24,

  // The farmer: gap is 0..1, 1 means he is far behind, 0 means caught.
  farmerGapStart: 0.85,
  farmerGapDrainPerS: 0.006,
  farmerGapRecoverPerS: 0.016,
  farmerGapStumbleLoss: 0.16,
  farmerSurgeEveryMinS: 16,
  farmerSurgeEveryMaxS: 24,
  farmerSurgeDurationS: 3.2,
  farmerSurgeDrainPerS: 0.055,

  // Hearts and hits.
  startHearts: 3,
  invulnerableS: 1.4,

  // Pickups.
  cornScore: 50,
  cornGapBonus: 0.03,
  pieScore: 25,

  // Stage boundaries in metres: farmyard, then the kitchen, then the lawn.
  kitchenStartsM: 420,
  lawnStartsM: 920,
};

// Autumn palette shared by every sprite and screen.
export const PALETTE = {
  skyTop: '#ffe7bd',
  skyBottom: '#ffb26b',
  sun: '#fff3c4',
  hillFar: '#e8a15c',
  hillNear: '#c97e3f',
  grass: '#7fae4c',
  grassDark: '#67913c',
  dirt: '#8a5a33',
  dirtDark: '#714826',
  kitchenWall: '#8a4433',
  kitchenWallDark: '#74382a',
  kitchenTile: '#a8573f',
  kitchenFloor: '#5f4632',
  lawnSky: '#cfe8ff',
  lawnSkyBottom: '#fdf3d8',
  lawnGrass: '#69a84f',
  ink: '#33231a',
  cream: '#fff6e3',
  red: '#c0392b',
  gold: '#f2a81d',
};
