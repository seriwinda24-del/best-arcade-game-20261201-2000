// Keyboard + mouse input. The needle follows the pointer's y; arrow keys move
// it too. Space / click is the stitch press. One edge-triggered `consumePress`
// per press, so holding the button never stitches twice.

import { VIEW } from './config.js';

export function createInput(canvas) {
  const state = {
    pointerY: (VIEW.height + VIEW.hudHeight) / 2,
    pointerInside: false,
    up: false,
    down: false,
    pressQueued: false,
    anyKeyQueued: false,
    pauseQueued: false,
    muteQueued: false,
  };

  function canvasY(clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = VIEW.height / rect.height;
    return (clientY - rect.top) * scale;
  }

  canvas.addEventListener('pointermove', (e) => {
    state.pointerY = canvasY(e.clientY);
    state.pointerInside = true;
  });
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    state.pointerY = canvasY(e.clientY);
    state.pointerInside = true;
    state.pressQueued = true;
    state.anyKeyQueued = true;
  });
  canvas.addEventListener('pointerleave', () => {
    state.pointerInside = false;
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      state.pressQueued = true;
      state.anyKeyQueued = true;
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      state.up = true;
      e.preventDefault();
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      state.down = true;
      e.preventDefault();
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      state.pauseQueued = true;
    } else if (e.code === 'KeyM') {
      state.muteQueued = true;
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') state.up = false;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') state.down = false;
  });
  window.addEventListener('blur', () => {
    state.up = false;
    state.down = false;
  });

  return {
    state,
    consumePress() {
      const p = state.pressQueued;
      state.pressQueued = false;
      return p;
    },
    consumeAnyKey() {
      const p = state.anyKeyQueued;
      state.anyKeyQueued = false;
      return p;
    },
    consumePause() {
      const p = state.pauseQueued;
      state.pauseQueued = false;
      return p;
    },
    consumeMute() {
      const p = state.muteQueued;
      state.muteQueued = false;
      return p;
    },
  };
}
