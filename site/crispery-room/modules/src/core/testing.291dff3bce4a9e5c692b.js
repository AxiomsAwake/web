import {testingState as sharedTestingState,testingRoom as sharedTestingRoom,testingItem as sharedTestingItem,testingFact as sharedTestingFact,testingCompleted as sharedTestingCompleted} from '../vendor/axioms/room-kit/testing.js';
import {initialGame,restoreGame} from './rules.js';

const withPlayerState=(pack,state,source,{clearView=false}={})=>restoreGame(pack,{...state,view:clearView?null:source?.view,selection:source?.selection});

export function testingState(pack,base=initialGame(pack)) {return withPlayerState(pack,sharedTestingState(pack,base),base,{clearView:true});}
export function testingRoom(pack,state,roomId) {return withPlayerState(pack,sharedTestingRoom(pack,state,roomId),state,{clearView:true});}
export function testingItem(pack,state,itemId,count=1) {return withPlayerState(pack,sharedTestingItem(pack,state,itemId,count),state);}
export function testingFact(pack,state,fact,value) {return withPlayerState(pack,sharedTestingFact(pack,state,fact,value),state);}
export function testingCompleted(pack,state,actionId,done=true) {return withPlayerState(pack,sharedTestingCompleted(pack,state,actionId,done),state);}
