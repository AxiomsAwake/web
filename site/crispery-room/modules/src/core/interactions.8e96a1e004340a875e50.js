import {bindPointerGestures} from '../vendor/axioms/input/pointer-gestures.js';
import {V, M, IDENTITY} from '../engine.js';
/** Transform-aware physical affordances shared by every room, independent of puzzles/UI. */
export function worldPoint(p, matrix = IDENTITY) { return matrix===IDENTITY?p.slice(0,3):M.project(matrix,p).slice(0,3); }
// Each control uses its mesh's rigid transform. Rotate the ray direction
// directly so a drawer with dozens of parts needs just one local ray.
function localRay(m,o,d) {
  const x=o[0]-m[12],y=o[1]-m[13],z=o[2]-m[14];
  return {
    origin:[m[0]*x+m[1]*y+m[2]*z,m[4]*x+m[5]*y+m[6]*z,m[8]*x+m[9]*y+m[10]*z],
    dir:[m[0]*d[0]+m[1]*d[1]+m[2]*d[2],m[4]*d[0]+m[5]*d[1]+m[6]*d[2],m[8]*d[0]+m[9]*d[1]+m[10]*d[2]]
  };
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
// Möller–Trumbore over the shared interleaved geometry. Avoid making
// three slices and a string of temporary vectors for every candidate face.
function rayTriangle(o,d,vertices,i) {
  const x=vertices[i],y=vertices[i+1],z=vertices[i+2];
  const ex=vertices[i+10]-x,ey=vertices[i+11]-y,ez=vertices[i+12]-z;
  const fx=vertices[i+20]-x,fy=vertices[i+21]-y,fz=vertices[i+22]-z;
  const px=d[1]*fz-d[2]*fy,py=d[2]*fx-d[0]*fz,pz=d[0]*fy-d[1]*fx;
  const det=ex*px+ey*py+ez*pz;
  if(Math.abs(det)<1e-8)return null;
  const qx=o[0]-x,qy=o[1]-y,qz=o[2]-z;
  const u=(qx*px+qy*py+qz*pz)/det;
  if(u<0||u>1)return null;
  const rx=qy*ez-qz*ey,ry=qz*ex-qx*ez,rz=qx*ey-qy*ex;
  const v=(d[0]*rx+d[1]*ry+d[2]*rz)/det;
  if(v<0||u+v>1)return null;
  const t=(fx*rx+fy*ry+fz*rz)/det;
  return t>0?t:null;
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
    const stationary={origin,dir},rays=new Map();
    const ray=m=>{
      if(!m||m===IDENTITY)return stationary;
      if(!rays.has(m))rays.set(m,localRay(m,origin,dir));
      return rays.get(m);
    };
    for(const c of this.controls) {
      if(!enabled(c)||poses[c.mesh]===false)continue;
      const {origin:o,dir:d}=ray(poses[c.mesh]);
      const t=rayBox(o,d,c.position,c.size);
      if(t!==null&&t<nearest){nearest=t;best=c;}
    }
    if(!best)return null;
    // Mesh bounds broad phase, triangles narrow phase: a handle on a far wall cannot be clicked through a near door.
    for(const mesh of this.meshes) {
      if(best.ignoreMeshes?.includes(mesh.name)||poses[mesh.name]===false)continue;
      const {origin:o,dir:d}=ray(poses[mesh.name]);
      const bound=rayBox(o,d,mesh.center,mesh.size);
      if(bound===null||bound>nearest+.015)continue;
      for(let i=0;i<mesh.data.length;i+=30){
        const t=rayTriangle(o,d,mesh.data,i);
        if(t!==null&&t<nearest-.025)return null;
      }
    }
    return best;
  }
}
/** Renderer-independent gesture lifecycle is shared; picking remains this renderer's adapter. */
export function bindPhysicalInput(canvas,{pick,activate,adjust,look,enabled=()=>true,hover=()=>{}}) {
  return bindPointerGestures(canvas,{pick,enabled,dragThreshold:6,classify:control=>control?.kind==='dial'?'stepped':'continuous',stepThreshold:24,stepDelta:(dx,dy)=>dx-dy,onTap:activate,onDrag:(_control,dx,dy)=>look(dx,dy),onStep:adjust,onHover:hover});
}
