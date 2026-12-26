import {initialGame,restoreGame} from './rules.js';
import {validVariable} from './room-pack.js';

const clone=value=>JSON.parse(JSON.stringify(value));
const checked=(pack,state)=>restoreGame(pack,clone(state));

/**
 * Create a valid playtest snapshot. Persistence isolation is an explicit caller duty:
 * never write this state into the player's story checkpoint.
 */
export function testingState(pack, base=initialGame(pack)) {
  const s=checked(pack,base);
  s.timers=[];
  s.ended=false;
  return checked(pack,s);
}

export function testingRoom(pack,state,roomId) {
  if(!pack.rooms.some(r=>r.id===roomId))throw new Error('Unknown testing room.');
  const s=checked(pack,state);s.room=roomId;s.ended=false;return checked(pack,s);
}

export function testingItem(pack,state,itemId,count=1) {
  if(!pack.items?.[itemId]||!Number.isSafeInteger(count)||count<0||count>999)throw new Error('Invalid testing item.');
  const s=checked(pack,state);if(count)s.inventory[itemId]=count;else delete s.inventory[itemId];
  return checked(pack,s);
}

export function testingFact(pack,state,fact,value) {
  const definition=pack.variables?.[fact];if(!definition||!validVariable(value,definition))throw new Error('Invalid testing fact.');
  const s=checked(pack,state);s.facts[fact]=value;return checked(pack,s);
}

export function testingCompleted(pack,state,actionId,done=true) {
  if(!pack.actions?.[actionId])throw new Error('Unknown testing action.');
  const s=checked(pack,state),set=new Set(s.completed);done?set.add(actionId):set.delete(actionId);s.completed=[...set];return checked(pack,s);
}
