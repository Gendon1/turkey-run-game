// Keyboard, mouse and touch input, boiled down to the few actions the game
// needs: jump, slide, confirm (start / restart) and pause. Holding nothing
// down is a legal state — the turkey just keeps running.

export const ACTION_JUMP = 1;
export const ACTION_SLIDE = 2;
export const ACTION_CONFIRM = 4;
export const ACTION_PAUSE = 8;
export const ACTION_MUTE = 16;

const JUMP_KEYS = new Set([' ', 'ArrowUp', 'w', 'W']);
const SLIDE_KEYS = new Set(['ArrowDown', 's', 'S']);
const CONFIRM_KEYS = new Set([' ', 'Enter', 'ArrowUp', 'w', 'W']);
const PAUSE_KEYS = new Set(['p', 'P', 'Escape']);
const MUTE_KEYS = new Set(['m', 'M']);

export function createInput(canvas) {
  let heldJump = false;
  let heldSlide = false;
  let queued = 0;

  function queue(action) {
    queued |= action;
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    if (JUMP_KEYS.has(event.key)) {
      heldJump = true;
      queue(ACTION_JUMP);
    }
    if (SLIDE_KEYS.has(event.key)) {
      heldSlide = true;
      queue(ACTION_SLIDE);
    }
    if (CONFIRM_KEYS.has(event.key)) queue(ACTION_CONFIRM);
    if (PAUSE_KEYS.has(event.key)) queue(ACTION_PAUSE);
    if (MUTE_KEYS.has(event.key)) queue(ACTION_MUTE);
    if (JUMP_KEYS.has(event.key) || SLIDE_KEYS.has(event.key) || event.key === ' ') {
      event.preventDefault();
    }
  }

  function onKeyUp(event) {
    if (JUMP_KEYS.has(event.key)) heldJump = false;
    if (SLIDE_KEYS.has(event.key)) heldSlide = false;
  }

  // A click or tap is a jump; the on-screen buttons handle menus.
  function onPointer(event) {
    event.preventDefault();
    queue(ACTION_JUMP | ACTION_CONFIRM);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointer);

  return {
    // The direction the turkey wants to move this step: jumping is a
    // vertical move, sliding is a low one. The runner never moves left.
    jumpHeld() {
      return heldJump;
    },
    slideHeld() {
      return heldSlide;
    },
    // One-shot actions since the last call, then cleared.
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
  };
}
