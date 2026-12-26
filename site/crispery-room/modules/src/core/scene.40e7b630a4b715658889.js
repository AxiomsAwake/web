import {MeshBuilder,rigid,color,M} from '../engine.js';
import {matches} from './rules.js';
/** Generic geometry/animation adapter. Content positions and motion share the renderer's metre/Y-up convention. */
export function packScene(room) {
  const b=new MeshBuilder();
  for(const n of room.nodes) {
    b.group(n.id,n.layer||'fixture');
    const kind=({wood:10,tile:11,stone:12,metal:14})[n.material]||0;
    if(n.type==='box')b.box(n.position,n.size,n.color,n.rotation||[0,0,0],kind);
    if(n.type==='cylinder')b.cylinder(n.position,n.size[0]/2,n.size[2]/2,n.size[1],n.color,n.rotation||[0,0,0],24,kind);
    if(n.type==='sphere')b.sphere(n.position,.5,n.color,n.size,kind);
    if(n.type==='mesh'){const matrix=rigid([0,0,0],n.rotation||[0,0,0],n.position);for(let i=0;i<n.vertices.length;i+=9){const pts=[0,3,6].map(offset=>M.project(matrix,n.vertices.slice(i+offset,i+offset+3).map((v,j)=>v*n.size[j])).slice(0,3));b.tri(...pts,color(n.color),kind);}}
  }
  return b.meshes;
}
export function packPoses(room,state,motion={},dt=1,reduced=false) {
  const poses={};let moving=false;
  for(const n of room.nodes) {
    if(!matches(n.visible,state)){poses[n.id]=false;continue;}
    if(!n.motion)continue;
    const m=n.motion,goal=Number(state.facts[m.fact])*(m.scale??1),old=motion[n.id]??goal,delta=goal-old;
    const t=Math.abs(delta)<.002||reduced?goal:old+delta*(1-Math.exp(-dt*10));motion[n.id]=t;moving ||= Math.abs(delta)>.002;
    poses[n.id]=rigid(m.pivot,(m.rotation||[0,0,0]).map(v=>v*t),(m.translation||[0,0,0]).map(v=>v*t));
  }
  return {poses,moving};
}
export function walkable(room,pos) {
  const [x,,z]=pos,[minX,maxX,minZ,maxZ]=room.bounds,r=.18;
  if(x<minX+r||x>maxX-r||z<minZ+r||z>maxZ-r)return false;
  return !(room.colliders||[]).some(b=>Math.abs(x-b.position[0])<b.size[0]/2+r&&Math.abs(z-b.position[2])<b.size[2]/2+r);
}
