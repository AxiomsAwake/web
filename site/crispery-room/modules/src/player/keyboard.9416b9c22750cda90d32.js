import {KeyState} from '../vendor/axioms/input/key-state.js';

const movements = {
  w:'KeyW', a:'KeyA', s:'KeyS', d:'KeyD',
  arrowleft:'ArrowLeft', arrowright:'ArrowRight', arrowup:'ArrowUp', arrowdown:'ArrowDown'
};

// Ignore text fields and modal shortcuts, and never repeat a one-shot action on hold.
export function playerKeyboard({enabled, shortcuts, onMove = () => {}}) {
  const keys = new KeyState({target: window, onDown: event => {
    if (!enabled() || event.ctrlKey || event.metaKey || event.altKey ||
        event.target?.matches?.('input,textarea,select,[contenteditable]')) {
      keys.clear();
      return;
    }
    const key = event.key.toLowerCase();
    if (Object.hasOwn(movements,key) || Object.values(movements).includes(event.code)) {
      event.preventDefault();
      onMove();
    } else if (!event.repeat && Object.hasOwn(shortcuts,key)) {
      keys.clear();
      shortcuts[key](event);
    }
  }});
  return {has: key => keys.has(movements[key]), clear: keys.clear};
}
