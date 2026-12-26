import {KeyState} from '../vendor/axioms/input/key-state.js';

const movements = {
  w:'KeyW', a:'KeyA', s:'KeyS', d:'KeyD',
  arrowleft:'ArrowLeft', arrowright:'ArrowRight', arrowup:'ArrowUp', arrowdown:'ArrowDown'
};

// Ignore text fields and modal shortcuts, and never repeat a one-shot action on hold.
export function playerKeyboard({enabled, shortcuts, onMove = () => {}, bufferMoves=false}) {
  // A deliberate tap can start and finish between two frames on a slow GPU.
  // Remember the edge just until this player's next movement sample.
  const pending=new Set();
  function clear(){pending.clear();keys.clear();}
  const keys = new KeyState({target: window, onDown: event => {
    if (!enabled() || event.ctrlKey || event.metaKey || event.altKey ||
        event.target?.matches?.('input,textarea,select,[contenteditable]')) {
      clear();
      return;
    }
    const key = event.key.toLowerCase();
    if (Object.hasOwn(movements,key) || Object.values(movements).includes(event.code)) {
      event.preventDefault();
      if(bufferMoves&&!event.repeat)pending.add(event.code||movements[key]);
      onMove();
    } else if (!event.repeat && Object.hasOwn(shortcuts,key)) {
      clear();
      shortcuts[key](event);
    }
  }});
  if(bufferMoves)window.addEventListener('blur',clear);
  return {
    has:key=>keys.has(movements[key])||pending.has(movements[key]),
    sampled:()=>pending.clear(),clear
  };
}
