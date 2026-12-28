// Continuous motion of an upright body in a room of axis-aligned solids.
// Coordinates are metres with Y up. The collision envelope may turn in
// place, so it covers the larger of body width and depth on both axes.
const EPS=1e-9;
const finite=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
function query(room,actor,floor) {
  const radius=Math.max(actor.width,actor.depth)*.5;
  const [left,right,near,far]=room.bounds;
  if (![floor,left,right,near,far].every(Number.isFinite)||left>=right||near>=far)
    throw RangeError('Invalid floor bounds');
  const limits=[left+radius,right-radius,near+radius,far-radius];
  const blocks=[];
  for (const {position,size} of room.colliders||[]) {
    if (!finite(position)||!finite(size)||size.some(v=>v<=0)) throw RangeError('Invalid solid');
    const [x,y,z]=position,[w,h,d]=size;
    if (y+h/2<=floor+EPS || y-h/2>=floor+actor.height-EPS) continue;
    blocks.push([x-w/2-radius,x+w/2+radius,z-d/2-radius,z+d/2+radius]);
  }
  return {limits,blocks};
}
function inside(v,a,b) {return v>a+EPS&&v<b-EPS;}
function free({limits:[l,r,n,f],blocks},x,z) {
  return x>=l-EPS&&x<=r+EPS&&z>=n-EPS&&z<=f+EPS&&
    !blocks.some(([a,b,c,d])=>inside(x,a,b)&&inside(z,c,d));
}

// Slab intersection retains the true first time of impact, including a
// diagonal crossing of a thin corner. Tangential travel is allowed.
function hit([left,right,near,far],x,z,dx,dz) {
  if (Math.abs(dx)<EPS&&!inside(x,left,right) || Math.abs(dz)<EPS&&!inside(z,near,far)) return null;
  const tx=Math.abs(dx)<EPS?-Infinity:((dx>0?left:right)-x)/dx;
  const tz=Math.abs(dz)<EPS?-Infinity:((dz>0?near:far)-z)/dz;
  const ex=Math.abs(dx)<EPS?Infinity:((dx>0?right:left)-x)/dx;
  const ez=Math.abs(dz)<EPS?Infinity:((dz>0?far:near)-z)/dz;
  const t=Math.max(tx,tz);
  if (t<-EPS||t>=1||Math.min(ex,ez)<=t+EPS) return null;
  return {t:Math.max(t,0),x:tx>=tz-EPS,z:tz>=tx-EPS};
}
function sweep(q,x,z,dx,dz) {
  const [l,r,n,f]=q.limits;
  let t=1,bx=false,bz=false;
  function clip(k,horizontal,vertical) {
    if (k>t+EPS) return;
    if (k<t-EPS) bx=bz=false;
    t=Math.max(0,Math.min(t,k));
    bx=bx||horizontal;bz=bz||vertical;
  }
  if (x+dx<l-EPS||x+dx>r+EPS) clip(((dx>0?r:l)-x)/dx,true,false);
  if (z+dz<n-EPS||z+dz>f+EPS) clip(((dz>0?f:n)-z)/dz,false,true);
  for (const b of q.blocks) {
    const h=hit(b,x,z,dx,dz);
    if (h) clip(h.t,h.x,h.z);
  }
  return {t,bx,bz};
}

export function roomTravel(fit) {
  // A close-up can be nearer a desk than a walking actor can stand. Keep
  // a separate camera footprint for framing and returning to saved views.
  const walker=fit.profiles.walker;
  const camera=fit.body({...walker,width:walker.depth});
  function contains(room,position,actor=walker,floor=0) {
    return finite(position)&&free(query(room,fit.body(actor),floor),position[0],position[2]);
  }
  function move(room,position,delta,{actor=walker,floor=0,slide=true}={}) {
    if (!finite(position)||!finite(delta)||delta[1]!==0) throw RangeError('Expected horizontal movement');
    const q=query(room,fit.body(actor),floor);
    let [x,y,z]=position,[dx,,dz]=delta;
    if (!free(q,x,z)) return {position:[...position],blocked:true,distance:0,reason:'origin'};
    let distance=0,blocked=false;
    for (let i=0;i<2;i++) {
      const {t,bx,bz}=sweep(q,x,z,dx,dz);
      x+=dx*t;z+=dz*t;distance+=Math.hypot(dx,dz)*t;
      if (t===1) break;
      blocked=true;
      if (!slide||bx&&bz) break;
      dx=bx?0:dx*(1-t);dz=bz?0:dz*(1-t);
    }
    return {position:[x,y,z],distance,blocked,reason:blocked?'contact':null};
  }
  // Stand up from a close-up without crossing a wall. Only recover the
  // difference between the camera footprint and the occupied body.
  function stand(room,position,actor=walker,floor=0) {
    if (!finite(position)) return null;
    const a=fit.body(actor),q=query(room,a,floor);
    const [x,y,z]=position;
    if (free(q,x,z)) return [...position];
    if (!contains(room,position,camera,floor)) return null;
    const range=(Math.max(a.width,a.depth)-camera.width)/2+EPS;
    const xs=new Set([x]),zs=new Set([z]);
    for (const [l,r,n,f] of [q.limits,...q.blocks]) {
      for (const v of [l,r]) if (Math.abs(v-x)<=range) xs.add(v);
      for (const w of [n,f]) if (Math.abs(w-z)<=range) zs.add(w);
    }
    let best=null,min=Infinity;
    for (const v of xs) for (const w of zs) {
      const d=Math.hypot(v-x,w-z);
      if (d>=min||!free(q,v,w)) continue;
      if (move(room,position,[v-x,0,w-z],{actor:camera,floor,slide:false}).blocked) continue;
      min=d;best=[v,y,w];
    }
    return best;
  }
  return Object.freeze({contains,move,stand,camera,walker});
}
