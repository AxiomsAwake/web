import {rotate} from '../vendor/axioms/room-geometry/math.js';
// Compute a small light field once on entering the room. The stock Three
// lightMap sampler can then show window bars, furniture shadows and contact
// even on a machine which cannot render a second camera on every frame.
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));

// Project *actual* triangles along the direction to the sun. The projection
// is parallel to one of the four walls, so a window is a simple rectangle.
// Moving objects neither leave their shadows behind nor darken the open door.
function* sunField(room,meshes,nodes) {
  const {toward:[dx,dy,dz],opening}=room.daylight;
  const horizontal=Math.max(Math.abs(dx),Math.abs(dz));
  const west=Math.abs(dx)>=Math.abs(dz), dir=Math.sign(west?dx:dz);
  const a=(west?dz:dx)/horizontal,b=dy/horizontal;
  const depth=room.bounds[(west?0:2)+(dir>0?1:0)]*dir;
  const size=512,pixels=48;
  const field=new Float32Array(size*size).fill(-10000);
  const u0=size*.5,v0=size*.5-1.5*pixels;
  function project(data,i,p) {
    const d=dir*data[i+(west?0:2)];
    p[0]=u0+pixels*(data[i+(west?2:0)]-a*d);
    p[1]=v0+pixels*(data[i+1]-b*d);
    p[2]=d;
  }
  const p=[],q=[],r=[];
  // Bound raster work even for an imported mesh with overlapping, very large faces.
  let budget=16*size*size;
  let quota=0;
  casters:for(const m of meshes) {
    const n=nodes.get(m.name);
    if(n.motion||n.visible||n.glass||n.lit||n.envelope)continue;
    for(let i=0;i<m.data.length;i+=30){
      project(m.data,i,p);project(m.data,i+10,q);project(m.data,i+20,r);
      const ux=q[0]-p[0],uy=q[1]-p[1],vx=r[0]-p[0],vy=r[1]-p[1];
      const det=ux*vy-uy*vx;
      if(Math.abs(det)<.00001)continue;
      const x0=Math.max(0,Math.ceil(Math.min(p[0],q[0],r[0])));
      const x1=Math.min(size-1,Math.floor(Math.max(p[0],q[0],r[0])));
      const y0=Math.max(0,Math.ceil(Math.min(p[1],q[1],r[1])));
      const y1=Math.min(size-1,Math.floor(Math.max(p[1],q[1],r[1])));
      if(x1<x0||y1<y0)continue;
      budget-=(x1-x0+1)*(y1-y0+1);
      if(budget<0)break casters;
      quota+=(x1-x0+1)*(y1-y0+1);
      if(quota>=32768){yield;quota=0;}
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const u=((x-p[0])*vy-(y-p[1])*vx)/det;
        const v=((y-p[1])*ux-(x-p[0])*uy)/det;
        if(u<0||v<0||u+v>1)continue;
        const t=p[2]+u*(q[2]-p[2])+v*(r[2]-p[2]);
        const j=y*size+x;
        if(t>field[j])field[j]=t;
      }
    }
  }
  return (x,y,z,dot)=>{
    if(dot<=0)return 0;
    const d=dir*(west?x:z),u=(west?z:x)-a*d,v=y-b*d;
    let amount=1;
    if(opening){
      const wx=u+a*depth,wy=v+b*depth;
      amount=clamp(.5+12*Math.min(wx-opening[0],wy-opening[1],opening[2]-wx,opening[3]-wy));
      if(!amount)return 0;
    }
    const X=Math.round(u0+u*pixels),Y=Math.round(v0+v*pixels);
    if(X<1||X>=size-1||Y<1||Y>=size-1)return dot*amount;
    const j=X+size*Y,bias=d+.017+.021/Math.max(.12,dot);
    let hits=0;
    for(let k=j-size;k<=j+size;k+=size) {
      if(field[k-1]<bias)hits++;
      if(field[k]<bias)hits++;
      if(field[k+1]<bias)hits++;
    }
    return dot*amount*hits/9;
  };
}

// A summed volume of occupied cells lets us measure how much ambient light
// reaches a point at three distances with bounded work per texel. The cells
// span the interior and a margin for the thickness of walls.
// A smooth mesh can be written as metres or integer millimetres.
// Its vertex multiplier is not its width or the centre of its shadow.
function solid(node){
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<node.vertices.length;i++){
    const a=i%3,x=node.vertices[i]*node.size[a];
    lo[a]=Math.min(lo[a],x);hi[a]=Math.max(hi[a],x);
  }
  const rotation=node.rotation||[0,0,0];
  const offset=rotate(hi.map((x,i)=>(x+lo[i])*.5),rotation);
  const center=node.position.map((x,i)=>x+offset[i]);
  const axes=[[1,0,0],[0,1,0],[0,0,1]].map((q,i)=>rotate(q,rotation).map(v=>v*2/Math.max(.001,hi[i]-lo[i])));
  return {center,axes};
}

function* occupancy(room,meshes,nodes) {
  const [left,right,back,front]=room.bounds;
  const rate=Math.min(17,140/(right-left+2),140/(front-back+2));
  const w=144,h=96,plane=w*w,total=new Uint32Array(plane*h);
  const ox=1-left,oz=1-back;
  let budget=plane*h*3;
  let batch=0;
  for(const {name,data} of meshes){
    if(++batch%24===0)yield;
    const n=nodes.get(name);
    if(n.motion||n.visible||n.glass||n.lit||n.type==='mesh'&&!n.smooth)continue;
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
    for(let i=0;i<data.length;i+=10){
      x0=Math.min(x0,data[i]);x1=Math.max(x1,data[i]);
      y0=Math.min(y0,data[i+1]);y1=Math.max(y1,data[i+1]);
      z0=Math.min(z0,data[i+2]);z1=Math.max(z1,data[i+2]);
    }
    // A rotated thin curtain or long diagonal rail is not a solid wall.
    if(!n.smooth&&(x1-x0)*(y1-y0)*(z1-z0)>2*n.size[0]*n.size[1]*n.size[2])continue;
    x0=clamp(Math.round((x0+ox)*rate),1,w-1);x1=clamp(Math.round((x1+ox)*rate),1,w-1);
    y0=clamp(Math.round((y0+.6)*rate),1,h-1);y1=clamp(Math.round((y1+.6)*rate),1,h-1);
    z0=clamp(Math.round((z0+oz)*rate),1,w-1);z1=clamp(Math.round((z1+oz)*rate),1,w-1);
    budget-=(x1-x0+1)*(y1-y0+1)*(z1-z0+1);
    if(budget<0)break;
    if(n.smooth&&n.type==='mesh'){
      // Upholstery is rotated and much larger than the cell size. Respect its
      // axes so neighbouring cushions shade each other without a dark halo.
      const {center,axes}=solid(n);
      for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
        const dx=x/rate-ox-center[0],dy=y/rate-.6-center[1],dz=z/rate-oz-center[2];
        let inside=0;
        for(const axis of axes){
          const t=dx*axis[0]+dy*axis[1]+dz*axis[2];
          inside+=t*t*t*t;
        }
        if(inside<.96)total[x+z*w+y*plane]=1;
      }
      continue;
    }
    for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){
      const offset=y*plane+z*w;
      total.fill(1,offset+x0,offset+x1+1);
    }
  }
  for(let y=1;y<h;y++)for(let z=1;z<w;z++){
    if(z===1&&y%4===0)yield;
    let run=0;
    for(let i=y*plane+z*w+1,end=i+w-1;i<end;i++){
      run+=total[i];
      total[i]=run+total[i-w]+total[i-plane]-total[i-plane-w];
    }
  }
  // A light-map row often samples the same cell three or four times.
  // Remember just one triplet at each radius, including outside the grid.
  // Round after shifting along the normal, even on a diagonal surface.
  function sample(r) {
    const width=2*r+1,volume=width**3;
    let lastX,lastY,lastZ,last;
    return (x,y,z)=>{
      x=Math.round(x);y=Math.round(y);z=Math.round(z);
      if(x===lastX&&y===lastY&&z===lastZ)return last;
      lastX=x;lastY=y;lastZ=z;
      const a=clamp(x-r-1,0,w-1),b=clamp(x+r,0,w-1);
      const c=clamp(z-r-1,0,w-1)*w,d=clamp(z+r,0,w-1)*w;
      const e=clamp(y-r-1,0,h-1)*plane,f=clamp(y+r,0,h-1)*plane;
      last=(total[f+d+b]-total[f+d+a]-total[f+c+b]+total[f+c+a]-
        total[e+d+b]+total[e+d+a]+total[e+c+b]-total[e+c+a])/volume;
      return last;
    };
  }
  const small=sample(1),medium=sample(3),large=sample(7);
  return (x,y,z,nx,ny,nz)=>{
    x=(x+ox)*rate;y=(y+.6)*rate;z=(z+oz)*rate;
    const near=small(x+2*nx,y+2*ny,z+2*nz);
    const mid=medium(x+4*nx,y+4*ny,z+4*nz);
    const far=large(x+8*nx,y+8*ny,z+8*nz);
    return Math.max(.21,1-.82*near-.79*mid-.65*far);
  };
}

export function afternoonField(room,meshes,nodes) {
  return finishLight(fieldSteps(room,meshes,nodes));
}
// The first room and a partially prepared destination can be finished in
// place. During a quiet visit the same operations yield between small jobs.
export function finishLight(steps){
  for(;;){
    const next=steps.next();
    if(next.done)return next.value;
  }
}
export const fieldSteps=function* (room,meshes,nodes) {
  const {toward,sky=.76,sun=1.85,lamp}=room.daylight;
  const [dx,dy,dz]=toward.map(v=>v/Math.hypot(...toward));
  const visibility=yield* sunField(room,meshes,nodes);
  yield;
  const contact=yield* occupancy(room,meshes,nodes);
  const light=[1,1,1];
  return (x,y,z,nx,ny,nz,loose=false)=>{
    const dot=nx*dx+ny*dy+nz*dz;
    const beam=sun*visibility(x,y,z,dot);
    const ao=loose ? .92 : contact(x,y,z,nx,ny,nz);
    const low=clamp(y*.85);
    const fill=sky*ao*(.84+.35*ny+.17*dot+.042*nz)*(.68+.32*low);
    let bulb=0;
    if(lamp){
      const a=lamp[0]-x,b=lamp[1]-y,c=lamp[2]-z,r2=a*a+b*b+c*c;
      bulb=ao*lamp[3]*(.23+.77*clamp((nx*a+ny*b+nz*c)/Math.sqrt(.04+r2)))/(.56+r2);
    }
    light[0]=fill*(1.04-.1*ny)+beam+bulb;
    light[1]=fill*.997+beam*.789+bulb*.63;
    light[2]=fill*(.972+.12*ny)+beam*.46+bulb*.314;
    return light;
  };
};
