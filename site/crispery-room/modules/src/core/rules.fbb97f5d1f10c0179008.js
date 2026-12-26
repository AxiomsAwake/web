import {initialGame as shared_initialGame,matches as shared_matches,restoreGame as shared_restoreGame,dispatchGame as shared_dispatchGame,advanceGame as shared_advanceGame} from '../vendor/axioms/room-kit/rules.js';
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
export function dispatchGame(pack,input,actionId,event={}) {
  const result=shared_dispatchGame(pack,input,actionId,event);
  if(!result.changed)return {...result,message:fallbackMessage(result)};
  const state=withPlayerState(pack,result.state,input,{clearView:result.state.room!==input.room});
  return {...result,state,message:fallbackMessage(result)};
}
export function advanceGame(pack,input,seconds) {
  if(!Number.isFinite(seconds)||seconds<=0||input.ended)return input;
  const state=shared_advanceGame(pack,input,Math.min(seconds,1));
  if(state===input)return input;
  return withPlayerState(pack,state,input,{clearView:state.room!==input.room});
}
