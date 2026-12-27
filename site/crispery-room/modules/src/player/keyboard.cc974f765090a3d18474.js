import {KeyState} from '../vendor/axioms/input/key-state.js';

// Teach shortcuts in place. Switching input cannot move the button a
// player was just about to tap, or keep adding messages during a puzzle.
export function keyboardCues(dialog){
  const useKeys=()=>document.body.hasAttribute('data-keys');
  addEventListener('keydown',event=>{
    if(!useKeys()&&!event.metaKey&&!event.altKey&&!event.ctrlKey&&
        !['Shift','Meta','Alt','Control'].includes(event.key)){
      document.body.setAttribute('data-keys','');
    }
  },true);
  addEventListener('pointerdown',()=>document.body.removeAttribute('data-keys'),true);
  // In a short letter, Read on appears before the initially focused close
  // button. Keep Tab on the open page in both directions. Escape remains
  // the native dialog exit, including on a page with only one button.
  dialog.addEventListener('keydown',event=>{
    if(event.key!=='Tab'||event.ctrlKey||event.altKey||event.metaKey||event.defaultPrevented)return;
    const stops=[...dialog.querySelectorAll('button,input,select,textarea,a[href],[tabindex]')]
      .filter(b=>b.tabIndex>=0&&!b.disabled&&b.getClientRects().length);
    const first=stops[0],last=stops.at(-1);
    if(first&&document.activeElement===(event.shiftKey?first:last)){
      event.preventDefault();
      (event.shiftKey?last:first).focus();
    }
  });
  return useKeys;
}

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
