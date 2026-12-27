import {bindPointerGestures} from '../vendor/axioms/input/pointer-gestures.js';
import {V, M, IDENTITY, rigid} from '../engine.js';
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
  constructor(controls, {reach = 4.6} = {}) {
    this.controls=controls;this.reach=reach;this.meshes=[];
    this.panels=new Map();this.fronts=[];
    for(const c of controls)for(const id of c.parts||c.panels||[])this.panels.set(id,c);
    // A long lever may already be inclined in its authored pose. Undo
    // that rotation about its own centre after unwinding the moving part.
    this.frames=new Map();
    for(const c of controls)if(c.orientation)this.frames.set(c,rigid(c.position,c.orientation));
  }
  setMeshes(meshes) {
    this.meshes=meshes.filter(m=>m.layer!=='effect').map(m=>{
      const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
      for(let i=0;i<m.data.length;i+=10)for(let j=0;j<3;j++){min[j]=Math.min(min[j],m.data[i+j]);max[j]=Math.max(max[j],m.data[i+j]);}
      return {...m, center:min.map((x,i)=>(x+max[i])/2),size:min.map((x,i)=>max[i]-x)};
    });
    this.fronts=this.meshes.filter(mesh=>this.panels.has(mesh.name));
  }
  position(c,poses={}) {return worldPoint(c.position,poses[c.mesh]||IDENTITY);}
  pick(origin,dir,poses={},enabled=()=>true) {
    return this.trace(origin,dir,poses,enabled,this.reach)?.control??null;
  }
  // Physical examination and the editor both need the first actual
  // triangle under a pointer, including surfaces without an action.
  surface(origin,dir,poses={}){
    let nearest=Infinity,hit=null;
    for(const mesh of this.meshes){
      const pose=poses[mesh.name];
      if(pose===false)continue;
      const {origin:o,dir:d}=pose&&pose!==IDENTITY?localRay(pose,origin,dir):{origin,dir};
      const bound=rayBox(o,d,mesh.center,mesh.size);
      if(bound===null||bound>nearest)continue;
      for(let i=0;i<mesh.data.length;i+=30){
        const t=rayTriangle(o,d,mesh.data,i);
        if(t!==null&&t<nearest){
          const n=mesh.data.slice(i+3,i+6);
          const normal=!pose||pose===IDENTITY?[...n]:[0,1,2].map(j=>pose[j]*n[0]+pose[4+j]*n[1]+pose[8+j]*n[2]);
          nearest=t;hit={name:mesh.name,distance:t,normal:V.dot(dir,normal)<0?normal:V.mul(normal,-1)};
        }
      }
    }
    return hit;
  }
  // Observation and use share the same occluders. A distant hit can offer
  // a closer view, but only a second, in-reach pick can use an object.
  trace(origin,dir,poses={},enabled=()=>true,limit=Infinity) {
    let best=null,nearest=limit,horizontal=0;
    const stationary={origin,dir},rays=new Map();
    const ray=m=>{
      if(!m||m===IDENTITY)return stationary;
      if(!rays.has(m))rays.set(m,localRay(m,origin,dir));
      return rays.get(m);
    };
    for(const c of this.controls) {
      // At a shallow angle, neighbouring round objects overlap in box
      // space. A parts list opts into the actual painted surfaces instead.
      if(c.parts||!enabled(c)||poses[c.mesh]===false)continue;
      const aimed=ray(poses[c.mesh]);
      const {origin:o,dir:d}=c.orientation?localRay(this.frames.get(c),aimed.origin,aimed.dir):aimed;
      const t=rayBox(o,d,c.position,c.size);
      if(t!==null&&t<nearest){
        nearest=t;best=c;
        horizontal=(o[0]+d[0]*t-c.position[0])/c.size[0];
      }
    }
    // A tap on the actual front also works. Use its moving triangles,
    // never the empty space above a drawer or an enlarged invisible box.
    // Nearby notes and handles retain priority over a panel behind them.
    for(const mesh of this.fronts){
      const c=this.panels.get(mesh.name);
      const pose=poses[mesh.name];
      if(pose===false||poses[c.mesh]===false)continue;
      const {origin:o,dir:d}=ray(pose);
      const t=rayBox(o,d,mesh.center,mesh.size);
      if(t===null||t>=nearest||!enabled(c))continue;
      for(let i=0;i<mesh.data.length;i+=30){
        const z=rayTriangle(o,d,mesh.data,i);
        if(z!==null&&z<nearest-(best?.kind==='surface' ? .025 : 0)){
          best=c;nearest=z;horizontal=0;
        }
      }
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
    return {control:best,distance:nearest,horizontal};
  }
}
/** Renderer-independent gesture lifecycle is shared; picking remains this renderer's adapter. */
export function bindPhysicalInput(canvas,{pick,activate,adjust,look,enabled=()=>true,hover=()=>{},grab}) {
  // The shared recognizer owns capture, tap slop and dial stepping. A
  // handle preview belongs to its initiating contact until release.
  let id=null,drag=null;
  function down(e){
    if(id===null&&e.button<=0&&enabled())id=e.pointerId;
    else if(!enabled())end();
  }
  function end(e){
    if(e?.pointerId!=null&&e.pointerId!==id)return;
    const pending=drag;
    drag=null;id=null;
    pending?.finish(e?.type==='pointerup'&&enabled());
  }
  function onDrag(c,dx,dy){
    if(!grab||!c?.gesture)return look(dx,dy);
    if(id===null)return;
    drag??=grab(c);
    drag?.move(dx,dy);
  }
  const listen=()=>bindPointerGestures(canvas,{pick,enabled,dragThreshold:6,
    classify:c=>c?.kind==='dial'?'stepped':'continuous',stepThreshold:24,stepDelta:(dx,dy)=>dx-dy,
    onTap:activate,onDrag,onStep:adjust,onHover:hover});
  function blur(){
    if(id===null)return;
    end();
    // A release outside the window may never arrive. Reset the shared
    // recognizer as well as the preview so the next press starts afresh.
    unregister();unregister=listen();
  }
  let unregister=listen();
  const listeners=grab?[['pointerdown',down],['pointerup',end],['pointercancel',end],['lostpointercapture',end],['blur',blur]]:[];
  // The pointer recognizer has already handled the release. A compatibility
  // click could otherwise land on a newly opened dialog at the same point.
  listeners.push(['touchend',e=>{if(e.cancelable)e.preventDefault();},{passive:false}]);
  for(const pair of listeners)canvas.addEventListener(...pair);
  return ()=>{end();unregister();for(const pair of listeners)canvas.removeEventListener(...pair);};
}
