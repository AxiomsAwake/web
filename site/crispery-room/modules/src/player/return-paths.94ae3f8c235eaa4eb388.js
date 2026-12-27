import {V} from '../engine.js';
import {dispatchGame,matches,canRevisit} from '../core/rules.js';
import {walkable,packPoses} from '../core/scene.js';
import {PhysicalControls} from '../core/interactions.js';

// Find the shortest chain of already visited rooms. Run each portal's
// normal rules on a copy, including putting down any cup in hand. Never
// use a one-time exchange, a locked exit or an ending as a shortcut.
export function returnPaths(pack,start){
  const paths=new Map();
  if(!pack.retrace||!pack.plan||start.ended&&!canRevisit(pack,start))return paths;
  const known=new Set(pack.plan.filter(v=>start.facts[v.visited]).map(v=>v.room));
  const queue=[{state:start,steps:[]}];
  for(const {state,steps} of queue){
    const room=pack.rooms.find(r=>r.id===state.room);
    for(const c of room.controls){
      if(c.kind!=='portal'||!matches(c.enabled,state,{selected:state.selection}))continue;
      const action=pack.actions[c.action];
      if(action.once||action.page||action.effects.some(e=>!['goto','set'].includes(e.op)))continue;
      const go=action.effects.filter(e=>e.op==='goto');
      if(go.length!==1)continue;
      const to=go[0].room;
      if(!known.has(to)||to===start.room||paths.has(to))continue;
      const result=dispatchGame(pack,state,c.action,{selected:state.selection});
      if(!result.changed||result.state.room!==to)continue;
      const path={state:result.state,steps:[...steps,{room,control:c,state}]};
      paths.set(to,path);
      queue.push(path);
    }
  }
  return paths;
}

// A door seen in an earlier room stays on the sketch. A player may
// retrace their steps to the near side, but still has to open the door.
export function rememberedDoors(pack,start,paths){
  const doors=new Map();
  for(const {state} of paths.values()){
    const room=pack.rooms.find(r=>r.id===state.room);
    const input={selected:state.selection};
    for(const c of room.controls){
      if(c.kind!=='portal'||!matches(c.enabled,state,input))continue;
      const action=pack.actions[c.action],to=action.effects.find(e=>e.op==='goto')?.room;
      if(!to||to===start.room||paths.has(to)||doors.has(to))continue;
      if(!matches(action.when,state,input)||action.once&&state.completed.includes(c.action))continue;
      doors.set(to,{room,control:c});
    }
  }
  return doors;
}

// Check every door from a real, unobstructed viewpoint at travel time.
// Intermediate rooms need CPU geometry only. Never replace the player's
// state with a stale snapshot taken while opening the map.
export function retrace(pack,start,to,geometry){
  const path=returnPaths(pack,start).get(to);
  if(!path)return null;
  for(const {room,control,state} of path.steps){
    const physical=new PhysicalControls(room.controls);
    physical.setMeshes(geometry(room));
    const poses=packPoses(room,state,{},0,true).poses;
    const point=physical.position(control,poses);
    const enabled=c=>matches(c.enabled,state,{selected:state.selection});
    if(![room.spawn,...(room.views||[]).filter(v=>!v.after||state.completed.includes(v.after)).map(v=>v.eye)].some(eye=>
      walkable(room,eye)&&physical.pick(eye,V.unit(V.sub(point,eye)),poses,enabled)===control))return null;
  }
  return path.state;
}
