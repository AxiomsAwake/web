import {packScene} from '../core/scene.js';
import {matches} from '../core/rules.js';
import {SCENE_CACHE_BUDGET} from '../rendering/room-profile.js';
import {shadeAhead} from '../rendering/sunlit-room.js';
import {THREE} from '../vendor/three/three.js';

// A requested room has priority. Yield to the browser between short runs
// even if a slow machine has no idle deadlines during the opening.
export async function firstLighting(steps,host=window){
  for(;;){
    const end=host.performance.now()+12;
    do{
      const result=steps.next();
      if(result.done){
        result.value?.(true);
        return;
      }
    }while(host.performance.now()<end);
    if(host.scheduler?.yield)await host.scheduler.yield();
    else await new Promise(resolve=>host.setTimeout(resolve,0));
  }
}

// Use only idle deadlines. There is no polling timer or animation loop.
// A walk through a door takes over the job for that room, or discards the
// single incomplete job if the player walked somewhere else.
export function idleLighting(build,host=window){
  let pending=null,job=null,queue=[],paused=true;
  function pause(){
    paused=true;
    if(pending!==null)host.cancelIdleCallback(pending);
    pending=null;
  }
  function take(id){
    pause();
    const active=job;
    job=null;queue=[];
    if(active&&active.room.id===id)return active.steps;
    active?.steps.return();
  }
  function run(deadline){
    pending=null;
    if(host.document.hidden||paused)return;
    const end=host.performance.now()+(deadline.timeRemaining()>20?8:4);
    while(deadline.timeRemaining()>2&&host.performance.now()<end){
      if(!job){
        if(!queue.length)return;
        const room=queue.shift();
        job={room,steps:build(room)};
      }
      const result=job.steps.next();
      if(result.done){
        result.value?.(false);
        job=null;
      }
    }
    quiet();
  }
  function quiet(){
    paused=false;
    if((job||queue.length)&&pending===null&&!host.document.hidden)pending=host.requestIdleCallback(run);
  }
  function offer(rooms){
    if(job&&!rooms.includes(job.room)){
      job.steps.return();
      job=null;
    }
    queue=rooms.filter(r=>r!==job?.room);
  }
  return {take,pause,quiet,offer};
}

// Only consider adjacent doors the player could actually take.
export function nearbyRooms(pack,state,room,cache){
  const next=new Set();
  const input={selected:state.selection};
  if(state.ended)return [];
  for(const c of room.controls){
    if(c.kind!=='portal'||!matches(c.enabled,state,input))continue;
    const action=pack.actions[c.action],exit=action.effects.find(e=>e.op==='goto');
    if(!exit||!matches(action.when,state,input)||!cache.canPrepare(exit.room))continue;
    const dest=pack.rooms.find(r=>r.id===exit.room);
    if(dest?.daylight&&dest!==room)next.add(dest);
  }
  return [...next].reverse().slice(0,3);
}

// A visit can replace older rooms. A speculative job must fit in spare
// space. If a job has already started the caller takes its suspended steps.
export function doorwaySteps(ahead,baked,cache,room){
  const active=ahead?.take(room.id);
  if(active)return active;
  if(baked.entries.has(room.id)&&cache.entries.has('story:'+room.id))return null;
  return prepareNext(baked,cache,room,true);
}

export const prepareNext=function* (baked,cache,room,requested=false){
  if(!requested&&!baked.canPrepare(room.id))return;
  let bytes=0;
  const key='story:'+room.id;
  const saved=cache.entries.get(key);
  const meshes=saved?.meshes??[];
  if(saved)bytes=saved.bytes;
  else{
    for(let i=0;i<room.nodes.length;i+=12){
      const batch=packScene({daylight:room.daylight,nodes:room.nodes.slice(i,i+12)});
      for(const m of batch){
        m.data=new Float32Array(m.data);
        meshes.push(m);bytes+=m.data.byteLength;
      }
      yield;
    }
  }
  if(!requested&&!baked.canPrepare(room.id,bytes))return;
  const install=yield* shadeAhead(THREE,baked,room,meshes,requested);
  return entering=>{
    install?.(entering);
    const {rooms,geometryBytes}=cache.stats();
    if(!saved&&(entering||rooms<SCENE_CACHE_BUDGET.rooms&&geometryBytes+bytes<=SCENE_CACHE_BUDGET.bytes)){
      cache.get(key,()=>meshes);
    }
  };
};
