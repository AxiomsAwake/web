import {bindPointerGestures} from '../vendor/axioms/input/pointer-gestures.js';
import {V, M, IDENTITY} from '../engine.js';
/** Transform-aware physical affordances shared by every room, independent of puzzles/UI. */
export function worldPoint(p, matrix = IDENTITY) { return M.project(matrix,p).slice(0,3); }
function inversePoint(p,m) {
  const v=V.sub(p,[m[12],m[13],m[14]]);
  return [m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[4]*v[0]+m[5]*v[1]+m[6]*v[2],m[8]*v[0]+m[9]*v[1]+m[10]*v[2]];
}
export function cameraRay(x,y,width,height,forward,fov) {
  const right=V.unit(V.cross(forward,[0,1,0])), up=V.cross(right,forward), t=Math.tan(fov/2);
  return V.unit(V.add(forward,V.add(V.mul(right,(x/width*2-1)*t*width/height),V.mul(up,(1-y/height*2)*t))));
}
export function rayBox(origin,dir,center,size) {
  let near=0,far=Infinity;
  for(let i=0;i<3;i++) {
    const lo=center[i]-size[i]/2, hi=center[i]+size[i]/2;
    if(Math.abs(dir[i])<1e-9) {if(origin[i]<lo||origin[i]>hi)return null;continue;}
    let a=(lo-origin[i])/dir[i],b=(hi-origin[i])/dir[i];if(a>b)[a,b]=[b,a];
    near=Math.max(near,a);far=Math.min(far,b);if(near>far)return null;
  } return near;
}
function rayTriangle(o,d,a,b,c) {
  const e=V.sub(b,a),f=V.sub(c,a),p=V.cross(d,f),det=V.dot(e,p);if(Math.abs(det)<1e-8)return null;
  const q=V.sub(o,a),u=V.dot(q,p)/det;if(u<0||u>1)return null;
  const r=V.cross(q,e),v=V.dot(d,r)/det;if(v<0||u+v>1)return null;
  const t=V.dot(f,r)/det;return t>0?t:null;
}
export class PhysicalControls {
  constructor(controls, {reach = 4.6} = {}) {this.controls=controls;this.reach=reach;this.meshes=[];}
  setMeshes(meshes) {
    this.meshes=meshes.filter(m=>m.layer!=='effect').map(m=>{
      const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
      for(let i=0;i<m.data.length;i+=10)for(let j=0;j<3;j++){min[j]=Math.min(min[j],m.data[i+j]);max[j]=Math.max(max[j],m.data[i+j]);}
      return {...m, center:min.map((x,i)=>(x+max[i])/2),size:min.map((x,i)=>max[i]-x)};
    });
  }
  position(c,poses={}) {return worldPoint(c.position,poses[c.mesh]||IDENTITY);}
  pick(origin,dir,poses={},enabled=()=>true) {
    let best=null,nearest=this.reach;
    for(const c of this.controls) {
      if(!enabled(c)||poses[c.mesh]===false)continue;
      const m=poses[c.mesh]||IDENTITY,o=inversePoint(origin,m),end=inversePoint(V.add(origin,dir),m),d=V.sub(end,o);
      const t=rayBox(o,d,c.position,c.size);
      if(t!==null&&t<nearest){nearest=t;best=c;}
    }
    if(!best)return null;
    // Mesh bounds broad phase, triangles narrow phase: a handle on a far wall cannot be clicked through a near door.
    for(const mesh of this.meshes) {
      if((best.ignoreMeshes||[]).includes(mesh.name)||poses[mesh.name]===false)continue;
      const m=poses[mesh.name]||IDENTITY,o=inversePoint(origin,m),d=V.sub(inversePoint(V.add(origin,dir),m),o),bound=rayBox(o,d,mesh.center,mesh.size);
      if(bound===null||bound>nearest+.015)continue;
      for(let i=0;i<mesh.data.length;i+=30){const a=mesh.data.slice(i,i+3),b=mesh.data.slice(i+10,i+13),c=mesh.data.slice(i+20,i+23),t=rayTriangle(o,d,a,b,c);if(t!==null&&t<nearest-.025)return null;}
    }
    return best;
  }
}
/** Renderer-independent gesture lifecycle is shared; picking remains this renderer's adapter. */
export function bindPhysicalInput(canvas,{pick,activate,adjust,look,enabled=()=>true,hover=()=>{}}) {
  return bindPointerGestures(canvas,{pick,enabled,dragThreshold:6,classify:control=>control?.kind==='dial'?'stepped':'continuous',stepThreshold:24,stepDelta:(dx,dy)=>dx-dy,onTap:activate,onDrag:(_control,dx,dy)=>look(dx,dy),onStep:adjust,onHover:hover});
}
