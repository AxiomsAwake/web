import {THREE} from '../vendor/three/three.js';
import {color,rotate} from '../vendor/axioms/room-geometry/math.js';

// Use the same silhouette for rendering, picking and export. A distant orange
// or screw head needs far fewer rings than the base of a table lamp.
const forms=new Map();
export function ellipsoid(builder,n,kind) {
  const diameter=Math.max(...n.size);
  const steps=diameter<.115?8:diameter<.27?12:18;
  if(!forms.has(steps))forms.set(steps,new THREE.SphereGeometry(.5,steps,steps/2));
  const {attributes:{position:p,normal:v},index}=forms.get(steps);
  const rgb=color(n.color),[x,y,z]=n.position,[w,h,d]=n.size;
  const out=builder.current.data;
  const [u,j,k]=[[1,0,0],[0,1,0],[0,0,1]].map(axis=>n.rotation?rotate(axis,n.rotation):axis);
  for(const i of index.array){
    const a=v.getX(i)/w,b=v.getY(i)/h,c=v.getZ(i)/d,scale=1/Math.sqrt(a*a+b*b+c*c);
    const px=p.getX(i)*w,py=p.getY(i)*h,pz=p.getZ(i)*d;
    out.push(x+u[0]*px+j[0]*py+k[0]*pz,y+u[1]*px+j[1]*py+k[1]*pz,z+u[2]*px+j[2]*py+k[2]*pz,
      (u[0]*a+j[0]*b+k[0]*c)*scale,(u[1]*a+j[1]*b+k[1]*c)*scale,(u[2]*a+j[2]*b+k[2]*c)*scale,
      rgb[0],rgb[1],rgb[2],kind);
  }
}
