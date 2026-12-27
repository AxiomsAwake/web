import {SunlitRoom} from './sunlit-room.js';
import {CompatibleRoom} from './compatible-room.js';
import {THREE} from '../vendor/three/three.js';
import {ThreeRoomView} from '../vendor/axioms/webgl/room-view.js';
import {RoomRenderer as LegacyRoomRenderer} from './legacy-renderer.js';
import {QUALITY_PROFILES,DEFAULT_QUALITY,lightContext} from './room-profile.js';
import {afternoon,relightAfternoon,mapFace,createPrint} from './printed-room.js';
import {KITCHEN_LIGHTING,packLighting} from './surface-profile.js';
// The diagnostic flag follows the same path as a missing WebGL 2 context.
const legacy = globalThis.CRISPERY_RENDERER_CONTROL === 'legacy' || globalThis.location?.search?.includes('renderer=legacy');
class PhysicallyLitRoom extends ThreeRoomView {
 constructor(canvas,context,room){
  const nodes=new Map();
  const profile=room?.mood?afternoon(room,nodes):room?packLighting(room.bounds):KITCHEN_LIGHTING;
  super({THREE,canvas,context,profile,qualityProfiles:QUALITY_PROFILES,quality:DEFAULT_QUALITY});
  this.nodeIndex=nodes;
  this.lighting=room?.mood||room?.bounds.join(',');
 }
 setRoom(bounds,room){
  super.setRoom(bounds);
  this.releasePrints();
  const priorMood=this.room?.mood;
  this.room=room;
  this.prints=new Map();
  // Keep the environment and shadow maps across similarly lit rooms.
  this.nodeIndex.clear();
  this.nodes=room?.mood?this.nodeIndex:null;
  if(this.nodes)for(const node of room.nodes)this.nodes.set(node.id,node);
  const key=room?.mood||bounds.join(',');
  if(this.lighting!==key){
   const next=this.nodes?afternoon(room,this.nodes):packLighting(bounds);
   if(!priorMood||!this.nodes||!relightAfternoon(this,next))this.setProfile(next);
   this.lighting=key;
  }
 }
 material(descriptor){
  const mat=super.material(descriptor);
  const name=descriptor.print;
  if(name){
   if(!this.prints.has(name))this.prints.set(name,createPrint(this.T,name,this.room));
   mat.map=this.prints.get(name);
   mat.needsUpdate=true;
  }
  return mat;
 }
 upload(meshes){
  super.upload(meshes);
  if(!this.nodes)return;
  for(const mesh of this.content.children){
   const node=this.nodes.get(mesh.name);
   if(this.prints.has(node?.print))mapFace(mesh.geometry,node);
   if(node&&node.size[0]>4&&(node.size[1]>3||node.size[2]>4))mesh.castShadow=false;
   if(node?.material==='wood'&&!node.print){
    const uv=mesh.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.25,uv.getY(i)*3.5);
   }
  }
 }
 releasePrints(){
  if(this.prints)for(const texture of this.prints.values())texture.dispose();
 }
 dispose(){this.releasePrints();super.dispose();}
}
export class RoomRenderer {
 constructor(canvas,room){
  const antialias=!room?.daylight||!lightContext();
  const context=!legacy&&canvas.getContext('webgl2',{alpha:false,antialias,powerPreference:'high-performance'});
  if(context&&room?.daylight)return new SunlitRoom(THREE,canvas,context);
  if(context)return new PhysicallyLitRoom(canvas,context,room);
  canvas.dataset.rendering='compatibility';
  if(room?.daylight)return new CompatibleRoom(THREE,canvas,antialias);
  canvas.dataset.plain='true';
  return new LegacyRoomRenderer(canvas);
 }
}
