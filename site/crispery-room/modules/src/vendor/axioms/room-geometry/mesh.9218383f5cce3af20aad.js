import {V,color,rotate} from './math.js';
export class MeshBuilder {
  constructor() {this.meshes=[];this.current=null;}
  group(name,layer='shell') {this.current={name,layer,data:[]};this.meshes.push(this.current);return this;}
  vertex(p,n,c,kind=0) {this.current.data.push(...p,...n,...c,kind);}
  tri(a,b,c,col,kind=0, normals=null) {const n=V.unit(V.cross(V.sub(b,a),V.sub(c,a)));[a,b,c].forEach((p,i)=>this.vertex(p,normals?normals[i]:n,col,kind));}
  box(pos,size,hex,rot=[0,0,0],kind=0) {
    const h=size.map(v=>v/2),c=color(hex),v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(p=>V.add(pos,rotate(p.map((x,i)=>x*h[i]),rot)));
    for(const q of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]]) {this.tri(v[q[0]],v[q[1]],v[q[2]],c,kind);this.tri(v[q[0]],v[q[2]],v[q[3]],c,kind);}return this;
  }
  cylinder(pos,rt,rb,height,hex,rot=[0,0,0],segments=32,kind=0) {
    const c=color(hex),tr=p=>V.add(pos,rotate(p,rot)),nr=p=>rotate(p,rot);
    for(let i=0;i<segments;i++) {
      const a=i/segments*Math.PI*2,b=(i+1)/segments*Math.PI*2;
      const p=[tr([Math.cos(a)*rb,-height/2,Math.sin(a)*rb]),tr([Math.cos(a)*rt,height/2,Math.sin(a)*rt]),tr([Math.cos(b)*rt,height/2,Math.sin(b)*rt]),tr([Math.cos(b)*rb,-height/2,Math.sin(b)*rb])];
      const n=[a,a,b,b].map(t=>nr(V.unit([Math.cos(t),(rb-rt)/height,Math.sin(t)])));
      this.tri(p[0],p[1],p[2],c,kind,[n[0],n[1],n[2]]);this.tri(p[0],p[2],p[3],c,kind,[n[0],n[2],n[3]]);
      this.tri(tr([0,height/2,0]),p[2],p[1],c,kind);this.tri(tr([0,-height/2,0]),p[0],p[3],c,kind);
    }return this;
  }
  torus(pos,r,tube,hex,rot=[0,0,0],arc=Math.PI*2) {
    const c=color(hex),seg=48,rad=8,tr=p=>V.add(pos,rotate(p,rot));
    const pt=(a,b)=>tr([(r+tube*Math.cos(b))*Math.cos(a),(r+tube*Math.cos(b))*Math.sin(a),tube*Math.sin(b)]);
    const nm=(a,b)=>rotate([Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)],rot);
    for(let i=0;i<seg;i++)for(let j=0;j<rad;j++) {let a=i/seg*arc,b=(i+1)/seg*arc,u=j/rad*Math.PI*2,v=(j+1)/rad*Math.PI*2;this.tri(pt(a,u),pt(b,u),pt(b,v),c,0,[nm(a,u),nm(b,u),nm(b,v)]);this.tri(pt(a,u),pt(b,v),pt(a,v),c,0,[nm(a,u),nm(b,v),nm(a,v)]);}return this;
  }
  sphere(pos,r,hex,scale=[1,1,1],kind=0) {
    const c=color(hex),seg=18,rings=10;
    const n=(a,t)=>[Math.cos(a)*Math.sin(t),Math.cos(t),Math.sin(a)*Math.sin(t)];
    const pt=(a,t)=>V.add(pos,n(a,t).map((v,i)=>v*r*scale[i]));
    const normal=(a,t)=>V.unit(n(a,t).map((v,i)=>v/scale[i]));
    for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){
      const a=i/seg*Math.PI*2,z=(i+1)/seg*Math.PI*2,t=j/rings*Math.PI,u=(j+1)/rings*Math.PI;
      this.tri(pt(a,t),pt(a,u),pt(z,u),c,kind,[normal(a,t),normal(a,u),normal(z,u)]);
      this.tri(pt(a,t),pt(z,u),pt(z,t),c,kind,[normal(a,t),normal(z,u),normal(z,t)]);
    }return this;
  }
  rod(a,b,r,hex) {const d=V.sub(b,a),len=Math.hypot(...d);return this.cylinder(V.mul(V.add(a,b),.5),r,r,len,hex,[Math.acos(d[1]/len),Math.atan2(d[0],d[2]),0],12);}
}
