import {ellipsoid} from '../rendering/ceramics.js';
import {MeshBuilder,rigid,color,IDENTITY,M} from '../engine.js';
import {matches} from './rules.js';
import {arrive,depart} from './arrival.js';
import {pouring} from './pour.js';
/** Generic geometry/animation adapter. Content positions and motion share the renderer's metre/Y-up convention. */
export function packScene(room) {
  const b=new MeshBuilder();
  for(const n of room.nodes) {
    b.group(n.id,n.layer||'fixture');
    const kind=({wood:10,tile:11,stone:12,metal:14})[n.material]||0;
    if(n.type==='box')b.box(n.position,n.size,n.color,n.rotation||[0,0,0],kind);
    if(n.type==='cylinder')b.cylinder(n.position,n.size[0]/2,n.size[2]/2,n.size[1],n.color,n.rotation||[0,0,0],room.daylight&&Math.max(n.size[0],n.size[2])<.115?10:24,kind);
    if(n.type==='sphere'){
      if(room.daylight)ellipsoid(b,n,kind);
      else b.sphere(n.position,.5,n.color,n.size,kind);
    }
    if(n.type==='mesh'){
      const matrix=rigid([0,0,0],n.rotation,n.position),paint=color(n.color);
      const point=i=>M.project(matrix,[n.vertices[i]*n.size[0],n.vertices[i+1]*n.size[1],n.vertices[i+2]*n.size[2]]).slice(0,3);
      for(let i=0;i<n.vertices.length;i+=9)b.tri(point(i),point(i+3),point(i+6),paint,kind);
    }
  }
  return b.meshes;
}
// Room definitions are immutable. A drawer, its cutlery and its handle
// can all use one matrix. Keep the progress on the active playthrough.
const mechanisms=new WeakMap(),paths=Symbol('motion history'),arrivals=Symbol('arrival history');
function assemblies(room){
  if(mechanisms.has(room))return mechanisms.get(room);
  const groups=new Map();
  for(const n of room.nodes){
    if(!n.motion&&!n.visible&&!n.arrival)continue;
    const key=JSON.stringify([n.motion,n.visible,n.arrival]);
    if(!groups.has(key))groups.set(key,{motion:n.motion,visible:n.visible,arrival:n.arrival,ids:[]});
    groups.get(key).ids.push(n.id);
  }
  const list=[...groups.values()];
  mechanisms.set(room,list);
  return list;
}
export function packPoses(room,state,motion={},dt=1,reduced=false,preview=null) {
  const poses={},motions=motion[paths]??=new Map(),times=motion[arrivals]??=new Map();
  const decay=reduced?0:Math.exp(-dt*(room.daylight?15:10));
  let moving=false,inTransit;
  for(const set of assemblies(room)){
    const {ids,visible,motion:m,arrival}=set;
    if(!matches(visible,state)){
      const exit=depart(arrival,times,dt,reduced,state.completed);
      if(exit)moving=true;
      if(arrival)times.set(set,0);
      for(const id of ids)poses[id]=exit;
      continue;
    }
    if(arrival){
      const {pose,moving:inProgress}=arrive(arrival,times,set,dt,reduced);
      if(pose&&arrival.depart)times.set(arrival,0);
      moving ||= inProgress;
      for(const id of ids)poses[id]=pose;
      continue;
    }
    if(!m||m.pour==='vessel'||m.pour==='stream')continue;
    const held=preview?.fact===m.fact&&!reduced;
    const goal=(held?preview.amount:Number(state.facts[m.fact]))*(m.scale??1);
    let path=motions.get(set);
    if(!path){
      path={t:goal,goal,phase:1};
      motions.set(set,path);
    }
    // Unwrap just the boundary crossing. A clockwise click from Left to
    // Top is one more quarter turn, even halfway through the last click.
    if(m.cycle&&Math.abs(goal-path.goal)>m.cycle/2)path.t+=Math.sign(goal-path.goal)*m.cycle;
    if(path.t!==goal||!path.matrix||path.goal!==goal){
      const remaining=(goal-path.t)*(held?0:decay);
      let t=Math.abs(remaining)<.002?goal:goal-remaining,arc=0,side=0;
      if((m.lift||m.seconds)&&!held&&!reduced&&path.t!==goal){
        if(path.goal!==goal){path.goal=goal;path.from=path.t;path.phase=0;}
        const near=m.pass&&Math.abs(goal-path.from)<=1;
        path.phase=Math.min(1,path.phase+dt/(near?m.pass.nearSeconds:m.seconds||.39));
        const u=path.phase;
        const travel=u*u*(3-2*u);
        t=u===1?goal:path.from+(goal-path.from)*travel;
        arc=4*u*(1-u)*(near?m.pass.nearLift:m.lift||0);
        // Separate the horizontal passing lanes from the clearance so
        // a short exchange can stay low without clipping its neighbour.
        side=Math.sign(goal-path.from)*(m.pass&&u<1?m.pass.side*Math.sin(Math.PI*travel):arc*.76);
      }else path.goal=goal;
      path.t=t;
      const translation=(m.translation||[0,0,0]).map(v=>v*t);
      translation[1]+=arc;translation[2]+=side;
      path.matrix=t===0&&!arc?IDENTITY:rigid(m.pivot,(m.rotation||[0,0,0]).map(v=>v*t),translation);
    }
    if(path.t!==goal){
      moving=true;
      (inTransit??=new Set()).add(m.fact);
    }
    for(const id of ids)poses[id]=path.matrix;
  }
  const flow=room.pour&&pouring(room,state.facts,motion,poses,dt,reduced);
  if(flow){
    moving=true;
    for(const fact of flow)(inTransit??=new Set()).add(fact);
  }
  return {poses,moving,inTransit};
}
export function walkable(room,pos) {
  const [x,,z]=pos,[minX,maxX,minZ,maxZ]=room.bounds,r=.18;
  if(x<minX+r||x>maxX-r||z<minZ+r||z>maxZ-r)return false;
  return !(room.colliders||[]).some(b=>Math.abs(x-b.position[0])<b.size[0]/2+r&&Math.abs(z-b.position[2])<b.size[2]/2+r);
}
