export const V = {
  add:(a,b)=>a.map((x,i)=>x+b[i]), sub:(a,b)=>a.map((x,i)=>x-b[i]),
  mul:(a,s)=>a.map(x=>x*s), dot:(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  unit:a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n);}
};
export const M = {
  multiply(a,b) {const o=new Float32Array(16);for(let c=0;c<4;c++) for(let r=0;r<4;r++) for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;},
  perspective(f,a,n=.04,z=60) {const q=1/Math.tan(f/2);return new Float32Array([q/a,0,0,0,0,q,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0]);},
  look(eye,target) {const z=V.unit(V.sub(eye,target)),x=V.unit(V.cross([0,1,0],z)),y=V.cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,eye),-V.dot(y,eye),-V.dot(z,eye),1]);},
  project(m,p) {const a=[...p,1],o=[0,0,0,0];for(let r=0;r<4;r++)for(let c=0;c<4;c++)o[r]+=m[c*4+r]*a[c];return o;}
};
export function color(hex) {return [16,8,0].map(n=>((hex>>n)&255)/255);}
export function rotate(p,r) {
  let [x,y,z]=p, c=Math.cos(r[0]),s=Math.sin(r[0]);[y,z]=[y*c-z*s,y*s+z*c];
  c=Math.cos(r[1]);s=Math.sin(r[1]);[x,z]=[x*c+z*s,-x*s+z*c];
  c=Math.cos(r[2]);s=Math.sin(r[2]);return [x*c-y*s,x*s+y*c,z];
}
export const IDENTITY=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
/** Rigid transform about a world-space hinge, followed by a translation. */
export function rigid(pivot=[0,0,0],rotation=[0,0,0],translation=[0,0,0]){
 const a=rotate([1,0,0],rotation),b=rotate([0,1,0],rotation),c=rotate([0,0,1],rotation),q=rotate(pivot,rotation);
 return new Float32Array([...a,0,...b,0,...c,0,...pivot.map((v,i)=>v-q[i]+translation[i]),1]);
}
