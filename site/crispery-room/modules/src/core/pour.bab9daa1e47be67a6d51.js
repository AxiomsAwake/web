import {M,rigid} from '../vendor/axioms/room-geometry/math.js';

// Only the renderer consumes the changing liquid surface. A glass and
// its handle keep one rigid, pickable transform throughout the lift.
export const liquidSurface=Symbol('free surface');
const seen=Symbol('previous measures');
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

function apparatus(room){
  const {levels}=room.pour;
  const pieces=room.nodes.filter(n=>n.motion?.pour);
  const stream=pieces.find(n=>n.motion.pour==='stream');
  const jugs=levels.map(fact=>{
    const parts=pieces.filter(n=>n.motion.fact===fact);
    const glass=parts.find(n=>n.glass);
    const liquid=parts.find(n=>n.motion.pour==='liquid');
    const fruit=parts.find(n=>n.motion.pour==='float');
    const base=glass.position.map((v,i)=>i===1?v-glass.size[1]/2:v);
    return {fact,base,height:glass.size[1],radius:liquid.size[0]/2,step:liquid.motion.translation[1],
      parts:parts.filter(n=>n.motion.pour==='vessel'),liquid,fruit};
  });
  return {stream,jugs};
}

// The column is a 24-sided cylinder. For a fan of equal triangles the
// mean depth is 1/3 the centre depth plus 2/3 the mean rim depth. Below
// half full the high side dries out. Solve for the angle at which the
// horizontal surface just meets the low lip, without dipping below zero.
const ring=Array.from({length:24},(_,i)=>Math.cos(i*Math.PI/12));
function depthAtLip(height,radius,depth){
  if(depth>=height/2)return (height-depth)/radius;
  let low=height/(2*radius),high=80;
  for(let i=0;i<18;i++){
    const slope=(low+high)*.5;
    let sum=12*Math.max(0,height-radius*slope);
    for(const x of ring)sum+=Math.max(0,height-radius*(1-x)*slope);
    if(sum/36>depth)low=slope;
    else high=slope;
  }
  return high;
}

// Find the intercept for a partially tilted jug, including a shallow
// puddle on the return stroke. Once empty, no liquid may spring back.
function centreDepth(depth,rise){
  if(depth>=rise)return depth;
  let low=-rise,high=depth;
  for(let i=0;i<15;i++){
    const centre=(low+high)*.5;
    let sum=12*Math.max(0,centre);
    for(const x of ring)sum+=Math.max(0,centre+rise*x);
    if(sum/36>depth)high=centre;
    else low=centre;
  }
  return low;
}

function tip(poses,from,to,remaining,received,t,spout){
  const {base:[x,y,z],height:h,radius:r,step}=from;
  const [tx,ty,tz]=to.base;
  const span=Math.hypot(tx-x,tz-z),dx=(tx-x)/span,dz=(tz-z)/span;
  const lift=ease(t/.22)*ease((1-t)/.20),reach=ease(t/.32)*ease((1-t)/.28);
  const lean=ease((t-.15)/.18)*ease((1-t-.12)/.16);
  const level=remaining*step,angle=Math.atan(depthAtLip(h,r,level))*lean;
  const slope=Math.tan(angle),yaw=Math.atan2(dx,dz);
  const lip=[x+r*dx,y+h,z+r*dz];
  const rise=ty+to.height+.24-lip[1];
  const offset=[(tx-lip[0])*reach,rise*lift+.14*lift*(1-reach),(tz-lip[2])*reach];
  const tilt=M.multiply(rigid(lip,[0,yaw,0],offset),
    M.multiply(rigid(lip,[angle,0,0]),rigid(lip,[0,-yaw,0])));
  for(const n of from.parts)poses[n.id]=tilt;
  poses[from.liquid.id]=tilt;
  const middle=centreDepth(level,slope*r);
  poses[liquidSurface]={id:from.liquid.id,base:y,depth:(u,w)=>
    Math.max(0,Math.min(h,middle+slope*((u-x)*dx+(w-z)*dz)))};
  // The floating peel slips under the rim as the glass turns.
  poses[from.fruit.id]=angle>.32||!level?false:
    rigid([0,0,0],undefined,M.project(tilt,[x,y+level,z]).slice(0,3).map((v,i)=>v-from.base[i]));
  const fill=rigid(undefined,undefined,[0,received*to.step,0]);
  poses[to.liquid.id]=poses[to.fruit.id]=fill;
  const width=ease((t-.33)/.04)*ease((.72-t)/.035);
  if(width){
    const length=lip[1]+rise-ty-received*to.step;
    const [a,b,c]=spout.position;
    const stream=rigid(undefined,undefined,[tx-a*width,ty+received*to.step+length*(.5-b/spout.size[1]),tz-c*width]);
    stream[0]=stream[10]=width;
    stream[5]=length/spout.size[1];
    return stream;
  }
  return false;
}

// Observe the committed change. An unselected reset, a fresh checkpoint,
// reduced motion or an interrupted selection cannot start a phantom pour.
export function pouring(room,facts,memory,poses,dt,reduced){
  const {levels,selected,seconds}=room.pour;
  const track=memory[seen]??=apparatus(room);
  const {stream,jugs}=track;
  poses[stream.id]=false;
  const held=facts[selected],values=levels.map(f=>facts[f]);
  if(track.values&&values.some((v,i)=>v!==track.values[i])){
    const i=track.held-1,j=values.findIndex((v,k)=>v>track.values[k]);
    track.job=i>=0&&j>=0&&i!==j&&track.values[i]-values[i]===values[j]-track.values[j]?
      {i,j,before:track.values,time:0}:null;
  }
  track.values=values;track.held=held;
  if(reduced||held)track.job=null;
  const job=track.job;
  if(!job)return;
  job.time+=dt;
  if(job.time>=seconds){track.job=null;return;}
  const {i,j,before}=job,t=job.time/seconds;
  const poured=(before[i]-values[i])*ease((t-.33)/.39);
  poses[stream.id]=tip(poses,jugs[i],jugs[j],before[i]-poured,before[j]+poured,t,stream);
  return [levels[i],levels[j]];
}
