import {V,IDENTITY} from '../vendor/axioms/room-geometry/math.js';
import {roomEdits,patchObject} from './house.js';

const round=v=>Math.round(v*10000)/10000;
export function attachPaper(hit){
  const [x,y,z]=hit.normal,up=Math.abs(y)>.999;
  const rotation=[-Math.asin(Math.max(-1,Math.min(1,y))),up?0:Math.atan2(x,z),0].map(round);
  return {rotation,position:V.add(hit.point,V.mul(hit.normal,.009)).map(round)};
}

// The editor sees the open drawer. Room-kit stores its resting pose.
// Share the slide and gate the pickup while closed. A removable card
// supplies a second guard so a guide cannot disclose a buried clue.
export function mountPaper(pack,room,state,hit){
  const host=room.nodes.find(n=>n.id===hit.name);
  if(!host)throw Error('Choose a surface in the room.');
  const motion=host.motion,after=host.visible?.not?.done;
  const action=pack.actions[after];
  const collectible=action?.once&&action.effects.some(e=>e.op==='give')&&
    host.type==='box'&&host.print&&Math.min(...host.size)<.025;
  const mount=attachPaper(hit);
  if(host.visible&&!collectible)throw Error('Choose a fixed surface, a drawer bottom or a collectible card.');
  if(motion){
    if(!motion.translation||motion.rotation||motion.lift||
        pack.variables[motion.fact]?.type!=='boolean'||!state.facts[motion.fact]||hit.normal[1]<.99){
      throw Error('Choose the floor of an open drawer or a fixed surface.');
    }
    mount.motion=motion;
    mount.position=V.sub(mount.position,V.mul(motion.translation,motion.scale??1)).map(round);
  }
  if(collectible){
    // Only one prop per hiding place. Never cover a second label with
    // the same action and let the ray picker decide between them.
    if(room.nodes.some(n=>n.visible?.done===after||n.visible?.all?.some(c=>c.done===after))){
      throw Error('There is already something under that card.');
    }
    mount.after=after;
    mount.position=host.position.slice();
  }
  return mount;
}

// Move in the plane the player touched. A grab away from the centre
// retains its offset. A parallel or backward ray can't launch a prop.
export function dragPosition(eye,dir,hit,position){
  const denominator=V.dot(dir,hit.normal);
  if(denominator>-.025)return null;
  const distance=V.dot(V.sub(hit.point,eye),hit.normal)/denominator;
  if(distance<=0||distance>12)return null;
  const next=V.add(position,V.sub(V.add(eye,V.mul(dir,distance)),hit.point));
  return next.map(round);
}

// A live drag translates the object's current world pose, preserving
// the orientation of an open door and any siblings sharing its hinge.
export function translatePreview(poses,node,position){
  const original=poses[node.id];
  if(original===false)return;
  const pose=(original||IDENTITY).slice();
  for(let i=0;i<3;i++)pose[12+i]+=position[i]-node.position[i];
  poses[node.id]=pose;
}
export function moveObject(doc,room,node,destination){
  const changes=roomEdits(doc,room.id);
  patchObject(changes.nodes??={},node.id,{position:destination});
  // A newly placed card has its own control definition in the source.
  // Keep a subsequent relocation absolute, even on a clean rebuild.
  for(const c of room.controls)if(c.mesh===node.id&&changes.controls?.[c.id]?.position){
    changes.controls[c.id].position=V.add(c.position,V.sub(destination,node.position)).map(round);
  }
}
