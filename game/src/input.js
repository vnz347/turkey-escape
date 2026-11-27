// Keyboard + mouse input. Queued actions are consumed by the turkey update.
export function createInput() {
  return {
    jumpQueued: false,
    slideQueued: false,
    dashQueued: false,
    pauseQueued: false,
    muteQueued: false,
    restartQueued: false,
    startQueued: false,
    keys: {},
    clickX: -1,
    clickY: -1,
    clickQueued: false,
  };
}

export function attachInput(input, canvas) {
  const down = (e) => {
    const k = e.code;
    if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') {
      input.jumpQueued = true;
      input.startQueued = true;
      e.preventDefault();
    } else if (k === 'ArrowDown' || k === 'KeyS') {
      input.slideQueued = true;
      e.preventDefault();
    } else if (k === 'ShiftLeft' || k === 'ShiftRight') {
      input.dashQueued = true;
    } else if (k === 'KeyP') {
      input.pauseQueued = true;
    } else if (k === 'KeyM') {
      input.muteQueued = true;
    } else if (k === 'KeyR') {
      input.restartQueued = true;
    }
    input.keys[k] = true;
  };
  const up = (e) => { input.keys[e.code] = false; };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    input.clickX = (e.clientX - r.left) * (canvas.width / r.width);
    input.clickY = (e.clientY - r.top) * (canvas.height / r.height);
    input.clickQueued = true;
    input.startQueued = true;
  });
}

export function clearTransient(input) {
  input.jumpQueued = false;
  input.slideQueued = false;
  input.dashQueued = false;
  input.pauseQueued = false;
  input.muteQueued = false;
  input.restartQueued = false;
  input.startQueued = false;
  input.clickQueued = false;
}
