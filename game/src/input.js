// input.js — keyboard and pointer input for Pardon Run.
// Exposes a tiny state object the game loop polls, plus an event queue for
// presses (jump and menu confirmations must fire once per press, not per frame).

export const input = {
  jumpQueued: false, // set on press, consumed by world.js
  duckHeld: false,
  confirmQueued: false, // Enter / Space / click on a menu
  pauseQueued: false,
  pointerX: 0,
  pointerY: 0,
  pointerDown: false,
};

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);

export function initInput(canvas, onFirstGesture) {
  let gestured = false;
  const gesture = () => {
    if (!gestured) {
      gestured = true;
      onFirstGesture();
    }
  };

  window.addEventListener('keydown', (event) => {
    gesture();
    if (JUMP_KEYS.has(event.code)) {
      if (!event.repeat) {
        input.jumpQueued = true;
        input.confirmQueued = true;
      }
      event.preventDefault();
    } else if (DUCK_KEYS.has(event.code)) {
      input.duckHeld = true;
      event.preventDefault();
    } else if (event.code === 'Enter') {
      input.confirmQueued = true;
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      if (!event.repeat) input.pauseQueued = true;
    }
  });

  window.addEventListener('keyup', (event) => {
    if (DUCK_KEYS.has(event.code)) input.duckHeld = false;
  });

  const setPointer = (event) => {
    const rect = canvas.getBoundingClientRect();
    input.pointerX = event.clientX - rect.left;
    input.pointerY = event.clientY - rect.top;
  };

  canvas.addEventListener('pointerdown', (event) => {
    gesture();
    setPointer(event);
    input.pointerDown = true;
    input.jumpQueued = true;
    input.confirmQueued = true;
    // Holding a press in the lower third of the screen ducks.
    const rect = canvas.getBoundingClientRect();
    if (input.pointerY > rect.height * 0.66) input.duckHeld = true;
  });

  canvas.addEventListener('pointermove', setPointer);

  const releasePointer = () => {
    input.pointerDown = false;
    input.duckHeld = false;
  };
  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);
  canvas.addEventListener('pointerleave', releasePointer);
}

// Consume helpers: reading a queue clears it, so a press fires exactly once.
export function takeJump() {
  const was = input.jumpQueued;
  input.jumpQueued = false;
  return was;
}

export function takeConfirm() {
  const was = input.confirmQueued;
  input.confirmQueued = false;
  return was;
}

export function takePause() {
  const was = input.pauseQueued;
  input.pauseQueued = false;
  return was;
}
