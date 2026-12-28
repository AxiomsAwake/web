import {doorwayBlock} from './travel.js';
import {initialGame as shared_initialGame,matches as shared_matches,restoreGame as shared_restoreGame,dispatchGame as shared_dispatchGame,advanceGame as shared_advanceGame,actionAvailability as available} from '../vendor/axioms/room-kit/rules.js';
// The shared interpreter owns canonical puzzle state. Camera, selection, player copy and active-play cadence are product policy here.
const fallbackMessage=result=>result.message||(result.status==='applied'?'Done.':result.status==='invalid'?'That action would create an invalid state. Nothing was changed.':'That is not ready yet.');
function withPlayerState(pack,state,raw,{clearView=false}={}) {
  const next={...state,view:null,selection:state.inventory[raw?.selection]>0?raw.selection:null};
  const room=pack.rooms.find(candidate=>candidate.id===state.room),view=clearView?null:raw?.view;
  if(view&&Array.isArray(view.eye)&&view.eye.length===3&&view.eye.every(Number.isFinite)&&view.eye[0]>room.bounds[0]&&view.eye[0]<room.bounds[1]&&view.eye[2]>room.bounds[2]&&view.eye[2]<room.bounds[3]&&Number.isFinite(view.yaw)&&Number.isFinite(view.pitch))next.view={eye:[view.eye[0],Math.max(.4,Math.min(3,view.eye[1])),view.eye[2]],yaw:view.yaw,pitch:Math.max(-1.2,Math.min(1.2,view.pitch))};
  return next;
}
export function initialGame(pack) {return {...shared_initialGame(pack),view:null,selection:null};}
export const matches = shared_matches;
export function restoreGame(pack,raw) {return withPlayerState(pack,shared_restoreGame(pack,raw),raw);}
export function canRevisit(pack,state){
  return !!(state.ended&&pack.finale?.revisit&&state.completed.includes(pack.finale.revisit));
}
export function visiting(pack,state){
  if(!canRevisit(pack,state))return false;
  return pack.actions[pack.finale.revisit].effects.find(e=>e.op==='goto').room!==state.room;
}
function playable(pack,input,action){
  // A completed visit may travel, read and finish side puzzles. The winning
  // exchange, bag, clock and timers stay sealed. Never pass a mutable save to
  // the room interpreter or publish an intermediate, uncompleted state.
  const revisit=canRevisit(pack,input)&&!action?.check&&
    action?.effects.every(e=>['goto','set','toggle','add','note'].includes(e.op));
  return revisit?{...input,ended:false}:input;
}
export function actionAvailability(pack,input,actionId,event={}){
  const action=pack.actions[actionId];
  const choice=available(pack,playable(pack,input,action),actionId,event);
  return choice.available?(doorwayBlock(action,event)??choice):choice;
}
export function dispatchGame(pack,input,actionId,event={}) {
  const action=pack.actions[actionId],current=playable(pack,input,action);
  if(action?.passage){
    const choice=actionAvailability(pack,input,actionId,event);
    if(!choice.available&&choice.reason?.startsWith('passage-'))
      return {state:input,status:'blocked',changed:false,reason:choice.reason,message:choice.message};
  }
  const result=shared_dispatchGame(pack,current,actionId,event);
  if(current!==input)result.state=result.changed?{...result.state,ended:true}:input;
  if(!result.changed){
    // Keep the interpreter's decision. Explain the first unmet condition
    // without listing tasks the player has already completed.
    if(result.reason==='condition-failed'&&action?.reasons){
      const i=action.when.all.findIndex(c=>!matches(c,input,event));
      if(action.reasons[i])return {...result,message:action.reasons[i]};
    }
    return {...result,message:fallbackMessage(result)};
  }
  // A physical latch can depend on several independent mechanisms. Check it
  // against the committed move, whichever requirement happened to come last.
  // A latch can only set facts once, never chain into another check.
  if(action.check){
    const next=shared_dispatchGame(pack,result.state,action.check);
    if(next.changed)return {...next,state:withPlayerState(pack,next.state,input),triggered:action.check};
    if(next.status==='invalid')return {...next,state:input,message:fallbackMessage(next)};
  }
  const state=withPlayerState(pack,result.state,input,{clearView:result.state.room!==input.room});
  if(action.offMessage&&!state.facts[action.effects[0].fact])return {...result,state,message:action.offMessage};
  return {...result,state,message:fallbackMessage(result)};
}
export function advanceGame(pack,input,seconds) {
  if(!Number.isFinite(seconds)||seconds<=0||input.ended)return input;
  const state=shared_advanceGame(pack,input,Math.min(seconds,1));
  if(state===input)return input;
  return withPlayerState(pack,state,input,{clearView:state.room!==input.room});
}
