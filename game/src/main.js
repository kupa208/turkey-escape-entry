// main.js — boots Pardon Run: canvas, the game loop, mode transitions
// and sound. The simulation lives in world.js and the drawing in
// render.js; this file only wires them to the page and the player.

import { initAudio, sfx, startMusic, stopMusic } from './audio.js';
import { initInput, input, takeConfirm, takeJump, takePause } from './input.js';
import { renderGame } from './render.js';
import { setupShot } from './shots.js';
import { createGame, startRun, updateGame } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

function loadBest() {
  try {
    return Number(localStorage.getItem('pardon-run-best')) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    localStorage.setItem('pardon-run-best', String(value));
  } catch {
    /* private mode: the best score just lives for the session */
  }
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
}
window.addEventListener('resize', resize);
resize();

// --- Screenshot mode: one frozen, honest frame, no loop. ----------------
if (shotName) {
  const state = setupShot(shotName, Number(params.get('seed')) || 1);
  renderGame(ctx, state, canvas.width, canvas.height);
  // A second pass at a nudged clock so animations settle into their pose.
  state.time += 0.35;
  renderGame(ctx, state, canvas.width, canvas.height);
  window.__shotReady = true;
} else {
  play();
}

function play() {
  const state = createGame((Math.random() * 1e9) | 0);
  state.best = loadBest();
  initInput(canvas, initAudio);

  let last = performance.now();
  let musicOn = false;

  window.addEventListener('blur', () => {
    if (state.mode === 'playing') state.paused = true;
  });

  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;

    if (takePause() && state.mode === 'playing') state.paused = !state.paused;

    if (state.mode === 'title') {
      if (takeConfirm()) {
        startRun(state);
      }
      takeJump();
    } else if (state.mode === 'playing') {
      if (!state.paused) {
        const actions = { jumpPressed: takeJump(), duckHeld: input.duckHeld };
        takeConfirm();
        updateGame(state, dt, actions);
      } else {
        takeJump();
        takeConfirm();
      }
    } else {
      // caught / escaped: a click or key press runs again, after a beat
      // so the player can actually read the end screen.
      const settled = state.time - state.endTime > 0.7;
      updateGame(state, dt, { jumpPressed: false, duckHeld: false });
      if (settled && (takeConfirm() || takeJump())) startRun(state);
    }

    // Sound cues the simulation queued this frame.
    for (const event of state.events) {
      if (event === 'jump') sfx.jump();
      else if (event === 'flap') sfx.flap();
      else if (event === 'hit') sfx.thud();
      else if (event === 'corn') sfx.chime();
      else if (event === 'pie') sfx.munch();
      else if (event === 'alarm') sfx.alarm();
      else if (event === 'gobble') sfx.gobble();
      else if (event === 'win') sfx.win();
      else if (event === 'lose') sfx.lose();
    }
    state.events.length = 0;

    const shouldPlayMusic = state.mode === 'playing' && !state.paused;
    if (shouldPlayMusic && !musicOn) {
      startMusic();
      musicOn = true;
    } else if (!shouldPlayMusic && musicOn) {
      stopMusic();
      musicOn = false;
    }

    if (state.best > loadBest()) saveBest(state.best);
    renderGame(ctx, state, canvas.width, canvas.height);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
