import {movingSurfaces,materialKey,moveSections} from './moving-surfaces.js';
import {DaylightCache} from './daylight-cache.js';
import {ThreeRoomView} from '../vendor/axioms/webgl/room-view.js';
import {QUALITY_PROFILES,DEFAULT_QUALITY} from './room-profile.js';
import {mapFace,createPrint,sharedPrints} from './printed-room.js';
import {fieldSteps,finishLight} from './afternoon.js';
import {atlasSteps,lightIntensity,constantUV,lightTexture,highlight} from './sun-atlas.js';
import {finishFor,surfaceSwatch} from './surfaces.js';

function printedUV(T,node,values){
  const count=values.length/10;
  const positions=new Float32Array(count*3),normals=new Float32Array(count*3);
  for(let v=0;v<count;v++)for(let c=0;c<3;c++){
    positions[3*v+c]=values[10*v+c];
    normals[3*v+c]=values[10*v+c+3];
  }
  const uv=new T.BufferAttribute(new Float32Array(count*2),2);
  mapFace({attributes:{position:new T.BufferAttribute(positions,3),normal:new T.BufferAttribute(normals,3),uv}},node);
  return uv.array;
}

function softened(d){
  const sums=new Map(),result=new Float32Array(d);
  for(let i=0;i<d.length;i+=10){
    const k=d[i]+','+d[i+1]+','+d[i+2];
    if(!sums.has(k))sums.set(k,[0,0,0]);
    const sum=sums.get(k);
    for(let j=0;j<3;j++)sum[j]+=d[i+3+j];
  }
  for(let i=0;i<d.length;i+=10){
    const sum=sums.get(d[i]+','+d[i+1]+','+d[i+2]);
    const r=Math.hypot(...sum)||1;
    for(let j=0;j<3;j++)result[i+3+j]=sum[j]/r;
  }
  return result;
}
function paint(T,n){
  if(n.print)return [1,1,1];
  const finish={brushed:0xacb4b5,sage:0x507171,black:0x182223};
  const tint=new T.Color(finish[n.finish]??n.color);
  if(n.material==='metal'&&!finishFor(n))tint.multiplyScalar(233/255);
  return tint.toArray();
}

// Identical pose and visibility declarations move together. The renderer may
// batch them, but picking, saves, export and the original meshes stay separate.
export function surfaceBatches(meshes,nodes,editable=false){
  const groups=new Map();
  for(const mesh of meshes){
    const n=nodes.get(mesh.name),finish=finishFor(n);
    // Solid primitives have outward winding. Only open fabric, leaves,
    // windows and scenery may need the reverse side drawn.
    const both=n.type==='mesh'||!!n.glass||!!n.lit;
    // In the editor a designer can move one member of an assembly. Each
    // animated part needs its own pose, even on a shared drawer hinge.
    const key=editable&&(n.motion||n.visible||n.arrival)?n.id:
      JSON.stringify([mesh.layer,n.motion,n.visible,n.arrival,n.print,finish,n.glass,n.glow,n.lit,both]);
    if(!groups.has(key))groups.set(key,{node:n,finish,both,layer:mesh.layer,count:0,parts:[]});
    const group=groups.get(key);
    group.parts.push({node:n,data:mesh.data});
    group.count+=mesh.data.length/10;
  }
  return [...groups.values()];
}
function* joinSurface(T,group,atlas,light){
  const count=group.count,block=new Float32Array(count*10);
  const positions=block.subarray(0,count*3),colors=block.subarray(count*3,count*6);
  const uv=block.subarray(count*6,count*8),uv1=block.subarray(count*8);
  let v=0,portion=0;
  for(const {node:n,data} of group.parts){
    portion+=data.length;
    if(portion>=10240){yield;portion=0;}
    const d=n.smooth?softened(data):data;
    const base=paint(T,n),print=n.print?printedUV(T,n,d):null;
    const patches=atlas.map.get(n.id);
    const face=n.type==='box'&&Math.min(...n.size)<Math.max(...n.size)*.24?n.size.indexOf(Math.min(...n.size)):-1;
    const plain=n.lit||n.glow;
    const grain=n.material==='wood',vertical=grain&&n.size[1]>Math.max(n.size[0],n.size[2]);
    const tiled=group.finish==='tile';
    const scale=tiled?1/.6:n.fabric?3.5:grain?1.15:.72;
    for(let i=0;i<d.length;i+=10,v++){
      const x=d[i],y=d[i+1],z=d[i+2],a=d[i+3],b=d[i+4],c=d[i+5];
      const p=3*v,t=2*v;
      positions[p]=x;positions[p+1]=y;positions[p+2]=z;
      if(print){
        // A thin sheet carries the picture on its two broad faces only.
        // The paper edges take the colour of the margin.
        const edge=face!==-1&&[2,2,0,0,1,1][Math.floor(i/60)]!==face;
        uv[t]=edge?.034:print[i/5];uv[t+1]=edge?.956:print[i/5+1];
      }else{
        const u=Math.abs(a)>Math.abs(c)?z:x,w=Math.abs(b)>.7?Math.abs(a)>Math.abs(c)?x:z:y;
        uv[t]=(vertical?w:u)*scale;
        uv[t+1]=(vertical?u:w+(tiled ? .05 : 0))*scale*(grain?2:1);
      }
      const patch=patches?.[Math.floor(i/60)];
      const radiance=patch||plain?null:light(x,y,z,a,b,c,!!n.motion||n.type!=='box'&&!n.smooth);
      uv1[t]=patch?patch[(i%60)/5]:constantUV;
      uv1[t+1]=patch?patch[(i%60)/5+1]:constantUV;
      for(let j=0;j<3;j++)colors[p+j]=base[j]*(radiance?highlight(radiance[j],n.print ? .59 : base[j]):1);
    }
  }
  return block;
}
function* shade(T,room,meshes,nodes,compact,editable=false){
  const light=yield* fieldSteps(room,meshes,nodes);
  const atlas=yield* atlasSteps(meshes,nodes,light,n=>n.print?[.59,.59,.59]:paint(T,n),compact);
  const surface=[];
  for(const group of surfaceBatches(meshes,nodes,editable)){
    const data=yield* joinSurface(T,group,atlas,light);
    const part={id:group.node.id,finish:group.finish,layer:group.layer,both:group.both,data};
    if(editable&&group.parts.length>1)part.ranges=group.parts.map(p=>[p.node.id,3*p.data.length/10]);
    surface.push(part);
    yield;
  }
  return {surface,pixels:atlas.pixels};
}
// The CPU preparation is independent of a graphics context. It can start
// while the cover is still visible, before either renderer is constructed.
export const shadeAhead=function* (T,baked,room,meshes,requested=false){
  if(baked.entries.has(room.id)||!requested&&!baked.canPrepare(room.id))return;
  const nodes=new Map(room.nodes.map(n=>[n.id,n]));
  const result=yield* shade(T,room,meshes,nodes,baked.compact);
  const entry=yield* baked.encode(result);
  return entering=>baked.install(room.id,entry,entering);
};
function shadedGeometry(T,block){
  const count=block.length/10,geometry=new T.BufferGeometry();
  const positions=block.subarray(0,count*3),colors=block.subarray(count*3,count*6);
  const uv=block.subarray(count*6,count*8),uv1=block.subarray(count*8);
  for(const [key,data,width] of [['position',positions,3],['color',colors,3],['uv',uv,2],['uv1',uv1,2]])
    geometry.setAttribute(key,new T.BufferAttribute(data,width));
  return geometry;
}

const fastMotion={...QUALITY_PROFILES,
  compact:{...QUALITY_PROFILES.compact,maxPixels:112000}
};
// On small screens even a still Economy frame can be narrower than a
// recipe card. The extra samples are only for the single Auto redraw.
const smallStill={...QUALITY_PROFILES,
  economy:{...QUALITY_PROFILES.economy,scale:1.2,maxDevicePixelRatio:1.35,maxPixels:560000}
};
// Both graphics backends see the same light, surface coordinates,
// visibility groups and fixed motion budgets.
export function daylightView(Base){
  return class extends Base {
    constructor(options){
      super(options);
      this.baked=new DaylightCache();
    }
    setQuality(id){
      if(!Object.hasOwn(this.qualityProfiles,id))throw Error('Unknown render quality.');
      this.quality=id;
    }
    setMotionBudget(constrained){
      this.qualityProfiles=constrained?fastMotion:QUALITY_PROFILES;
    }
    get illustrationLimit(){
      // This cap only affects scene backdrops and large patterns. Clue
      // cards, notebook pages and souvenirs keep their authored sizes.
      return this.quality==='compact'?768:this.quality==='economy'?1024:Infinity;
    }
    get smallDisplay(){
      return globalThis.innerWidth*globalThis.innerHeight<=500000;
    }
    readingPass(redraw){
      const previous=this.qualityProfiles;
      if(this.smallDisplay)this.qualityProfiles=smallStill;
      try{redraw();}finally{this.qualityProfiles=previous;}
    }
    setRoom(bounds,room){
      super.setRoom(bounds);
      this.room=room;
    }
    prepare(meshes){
      const T=this.T,room=this.room,nodes=new Map(room.nodes.map(n=>[n.id,n]));
      const {surface,pixels}=this.baked.get(room.id,()=>finishLight(shade(T,room,meshes,nodes,this.baked.compact,this.editable)));
      return {nodes,surface,pixels};
    }
  };
}

export class SunlitRoom extends daylightView(ThreeRoomView) {
  constructor(THREE,canvas,context){
    super({THREE,canvas,context,profile:{background:0xb1d1d0},qualityProfiles:QUALITY_PROFILES,quality:DEFAULT_QUALITY});
  }
  setProfile(profile){
    this.profile=profile;
    this.renderer.shadowMap.enabled=false;
    this.renderer.toneMapping=this.T.NoToneMapping;
    this.scene.background=new this.T.Color(profile.background);
    this.lights=new this.T.Group();
  }
  getFinish(finish){
    if(!finish)return null;
    if(!this.textures.has(finish))this.textures.set(finish,surfaceSwatch(this.T,finish));
    return this.textures.get(finish);
  }
  // The scene folds many fixtures into one draw. Keep only the spans
  // that have an interactive role. Reading floats is opt-in and does
  // not redraw the room, unbatch it or advance a moving part.
  part(id) {
    const slice=this.interactive?.get(id);
    if(!slice)return null;
    const {mesh,start,count}=slice;
    const {position}=mesh.geometry.attributes,range=mesh.geometry.drawRange;
    if(!mesh.visible||!mesh.material.visible||mesh.userData.submitted!==this.renderer.info.render.frame||
       start<range.start||start+count>range.start+range.count)return null;
    return {positions:Array.from(position.array.subarray(start*3,(start+count)*3)),
      matrix:mesh.matrixWorld.toArray(),frame:mesh.userData.submitted};
  }
  upload(meshes){
    const T=this.T,room=this.room,{nodes,surface,pixels}=this.prepare(meshes);
    const parts=new Map(),interactive=new Map(),ids=new Set(room.controls.flatMap(c=>[c.mesh,c.grip]).filter(Boolean));
    for(const g of surfaceBatches(meshes,nodes,this.editable)){
      let start=0;
      for(const {node,data} of g.parts){
        const count=data.length/10;
        if(ids.has(node.id)){
          const key=g.node.id;
          if(!parts.has(key))parts.set(key,[]);
          parts.get(key).push({id:node.id,start,count});
        }
        start+=count;
      }
    }
    const texture=surface.length?lightTexture(T,pixels):null;
    const next=new T.Group(),materials=new Map(),moving=[];
    const limit=this.illustrationLimit,prints=sharedPrints(this.prints,room,limit,this.lastLimit);
    try{
      for(const group of movingSurfaces(surface,nodes)){
        const {id,finish,layer,data,both,sections}=group;
        const n=nodes.get(id),key=materialKey(group,n);
        if(!materials.has(key)){
          if(n.print&&!prints.has(n.print)){
            const texture=createPrint(T,n.print,room,limit);
            if(this.quality==='compact')texture.anisotropy=1;
            prints.set(n.print,texture);
          }
          const mat=new T.MeshBasicMaterial({vertexColors:true,side:both?T.DoubleSide:T.FrontSide,
            map:n.print?prints.get(n.print):this.getFinish(finish),
            lightMap:texture,lightMapIntensity:lightIntensity,
            transparent:!!n.glass,opacity:n.glass ? .31 : 1,depthWrite:!n.glass});
          mat.userData.independent=n.lit||n.glow&&layer!=='fixture';
          mat.userData.lamp=!!n.glow;
          materials.set(key,mat);
        }
        const geometry=shadedGeometry(T,data);
        const mesh=new T.Mesh(geometry,materials.get(key));
        mesh.matrixAutoUpdate=false;mesh.userData.layer=layer;
        if(sections){
          // Leave the group at identity. Each part has its own hinge.
          const positions=geometry.attributes.position;
          positions.setUsage(T.DynamicDrawUsage);
          moving.push({sections,positions,geometry});
        }else mesh.name=n.id;
        // Draw the opaque furniture before the shell and the distant view.
        // Hidden fragments can then fail the depth test without sampling art.
        mesh.renderOrder=n.lit?2:layer==='shell'||n.envelope?1:0;
        for(const section of sections||[{id,first:0}]){
          for(const part of parts.get(section.id)||[]){
            interactive.set(part.id,{mesh,count:part.count,start:section.first/3+part.start});
            mesh.onAfterRender=renderer=>{mesh.userData.submitted=renderer.info.render.frame;};
          }
        }
        next.add(mesh);
      }
    }catch(error){
      for(const mesh of next.children)mesh.geometry.dispose();
      for(const mat of materials.values())mat.dispose();
      for(const [name,t] of prints)if(t!==this.prints?.get(name))t.dispose();
      texture?.dispose();throw error;
    }
    this.clearRoom(true,prints);
    this.lastLimit=limit;
    this.interactive=interactive;
    this.content=next;this.scene.add(next);
    this.materials=materials;this.prints=prints;this.lightMap=texture;this.moving=moving;
    this.ranges=meshes.map(m=>({name:m.name,layer:m.layer,count:m.data.length/10}));
    this.triangles=this.ranges.reduce((total,r)=>total+r.count/3,0);
  }
  render(eye,target,fov,shell,cutaway,powered,poses,time){
    if(this.powered!==powered){
      for(const mat of this.materials.values()){
        const dim=!powered&&!mat.userData.independent;
        if(dim)mat.color.setRGB(.43,.51,.62).multiplyScalar(mat.userData.lamp ? .28 : 1);
        else mat.color.setScalar(1);
      }
      this.powered=powered;
    }
    for(const {sections,positions,geometry} of this.moving){
      if(moveSections(sections,positions,poses))geometry.boundingSphere=null;
    }
    try{super.render(eye,target,fov,shell,cutaway,powered,poses,time);}
    finally{this.releasePrograms();}
  }
  releasePrograms(){
    if(!this.departing)return;
    for(const mat of this.departing.values())mat.dispose();
    this.departing=null;
  }
  clearRoom(changing=false,retained){
    this.releasePrograms();
    this.interactive=null;
    this.scene.remove(this.content);
    for(const mesh of this.content.children)mesh.geometry.dispose();
    // Keep shader references through the next draw. Three can reuse the same
    // programs once it has seen the incoming materials. Buffers and room
    // textures are released immediately, even on two jumps before a draw.
    this.departing=this.materials;
    for(const mat of this.departing.values()){mat.map=null;mat.lightMap=null;}
    if(!changing)this.releasePrograms();
    if(this.prints)for(const [name,t] of this.prints.entries())if(t!==retained?.get(name))t.dispose();
    this.moving=[];
    this.lightMap?.dispose();
    this.powered=undefined;
  }
  dispose(){
    this.clearRoom();
    this.content.clear();this.materials.clear();this.baked.clear();
    super.dispose();
  }
}
