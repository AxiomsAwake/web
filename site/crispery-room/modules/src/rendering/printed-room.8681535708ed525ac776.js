import {rotate,V} from '../vendor/axioms/room-geometry/math.js';
import {knownPrint} from '../core/print-catalog.js';
import {paintPrint} from './prints.js';
import {roomSurface} from './surface-profile.js';

// Printed faces stay attached to a moving leaf, card or cup. Project in
// object space once, before the shared view applies any hinge transforms.
export function mapFace(geometry,node) {
  const {position,normal,uv}=geometry.attributes;
  const [a,b,c]=[[1,0,0],[0,1,0],[0,0,1]].map(v=>rotate(v,node.rotation||[0,0,0]));
  const [w,h,d]=node.size;
  for(let i=0;i<position.count;i++){
    const p=V.sub([position.getX(i),position.getY(i),position.getZ(i)],node.position);
    const n=[normal.getX(i),normal.getY(i),normal.getZ(i)];
    const x=V.dot(a,p),y=V.dot(b,p),z=V.dot(c,p);
    const nx=V.dot(a,n),ny=V.dot(b,n),nz=V.dot(c,n);
    let u,v;
    if(Math.abs(ny)>.85){
      const span=node.type==='cylinder'?(ny>0?w:d):null;
      u=.5+x/(span||w);v=.5-z/(span||d);
    }else if(node.type==='cylinder'){
      u=.5+Math.atan2(x,z)/(Math.PI*2);v=.5+y/h;
    }else{
      u=.5+(Math.abs(nx)>Math.abs(nz)?-Math.sign(nx)*z/d:Math.sign(nz)*x/w);
      v=.5+y/h;
    }
    uv.setXY(i,u,v);
  }
  uv.needsUpdate=true;
}

function surface(node,source,kind){
  if(knownPrint(node?.print))return {print:node.print,roughness:.85,metalness:0,color:0xffffff,unlit:node.lit===true};
  if(node?.glass===true)return {transparent:true,opacity:.36,roughness:.12,metalness:.08};
  if(node?.glow===true)return {roughness:.35,metalness:0,emissive:node.color,emissiveIntensity:1.1,powered:node.layer==='fixture'};
  if(node?.finish==='brushed')return {roughness:.37,metalness:.79,pattern:'brushed',color:0xb1b7b4};
  if(node?.finish==='sage')return {roughness:.31,metalness:.08,color:0x527776};
  if(node?.finish==='black')return {roughness:.23,metalness:.15,color:0x172426};
  if(kind===10)return {roughness:.61,metalness:0,pattern:'wood'};
  return roomSurface(source,kind);
}

export function afternoon(room,nodes){
  const kitchen=room.mood==='kitchen', sunny=room.mood==='sun';
  return {
    exposure:.98,ambient:kitchen?1.18:.96,sky:0xf7faff,ground:0xa38c6d,
    environment:0xb8c6c2,background:0x94c6c3,shadowSize:1024,
    material:(source,kind)=>surface(nodes.get(source.name),source,kind),
    lights:[
      {type:'directional',position:kitchen?[-2,2.6,1]:[-3.25,3.14,.5],target:[0,.58,-.96],
        color:0xffdfae,intensity:sunny?3.56:2.78,shadow:true},
      {type:'point',position:[.28,2.265,-.25],color:0xffca8c,intensity:kitchen?6.4:5.9,range:7,powered:true},
      {type:'point',position:sunny?[-.84,2.12,.63]:[-1.97,1.73,-.54],color:0xd9f0ff,intensity:sunny?1.3:2.1,range:6}
    ]
  };
}

// The illustrated rooms share the same sky, environment, light types and
// shadow cameras. Rebuilding the filtered reflection map at every doorway
// costs much more than moving the lights. Fall back to a full profile if
// the light rig changes in a future pack.
export function relightAfternoon(view,next){
  const previous=view.profile;
  if(!previous||['sky','ground','environment','background','shadowSize','exposure'].some(k=>previous[k]!==next[k]))return false;
  const lights=view.lights.children.filter(light=>light.isLight);
  const [sky,...lamps]=lights;
  if(!sky?.isHemisphereLight||lamps.length!==next.lights.length||previous.lights.length!==lamps.length)return false;
  for(const [i,spec] of next.lights.entries()){
    if(['type','color','range','shadow','powered','decay'].some(k=>previous.lights[i][k]!==spec[k]))return false;
  }
  sky.intensity=next.ambient;
  for(const [i,spec] of next.lights.entries()){
    lamps[i].position.fromArray(spec.position);
    lamps[i].intensity=spec.intensity;
    if(spec.target)lamps[i].target.position.fromArray(spec.target);
  }
  view.profile=next;
  return true;
}

// Bake soft contact where the static furniture and walls meet the floor.
// This layer is also available in the no-shadow graphics tiers.
function floorContact(ctx,room,node){
  const [w,,d]=node.size,[x,,z]=node.position;
  ctx.save();
  ctx.translate(500,340);ctx.scale(1000/w,680/d);ctx.translate(-x,-z);
  function shade(cx,cz,sx,sz,amount){
    ctx.save();ctx.translate(cx,cz);ctx.scale(sx,sz);
    const gradient=ctx.createRadialGradient(0,0,0,0,0,1);
    gradient.addColorStop(0,'rgba(26,14,10,'+amount+')');gradient.addColorStop(.51,'rgba(22,14,8,'+(amount*.68)+')');
    gradient.addColorStop(1,'rgba(34,19,13,0)');
    ctx.fillStyle=gradient;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  for(const c of room.colliders||[])shade(c.position[0],c.position[2],.27+c.size[0]*.68,.18+c.size[2]*.75,.49);
  for(const p of room.nodes) {
    // A free-form mesh's size is a vertex multiplier. It does not give
    // us a footprint like the dimensions of chairs, cabinets and feet.
    if(p.type==='mesh'||p.motion||p.visible||p.position[1]<.04||p.position[1]-p.size[1]*.5>.05||p.size[0]+p.size[2]>1.4)continue;
    shade(p.position[0],p.position[2],p.size[0]*.71+.084,p.size[2]*.76+.076,.54);
  }
  for(const i of [0,1]){
    const [a,b,c,d]=room.bounds;
    shade((a+b)/2,i?c:d,6,.49,.27);shade(i?a:b,(c+d)/2,.49,6,.29);
  }
  ctx.restore();
}

const contactPrints=new Set(['terracotta','foyer','tiles','parquet','runner','carpet','silk','herringbone']);

// Transfer only pictures needed on both sides of this threshold. A floor
// carries the shadows of its own furniture, even if two floors share a tile.
export function sharedPrints(current,room,limit,previousLimit,prefix=''){
  const prints=new Map();
  if(!current||limit!==previousLimit)return prints;
  for(const {print} of room.nodes){
    if(!print||contactPrints.has(print))continue;
    const key=prefix+print;
    if(current.has(key))prints.set(key,current.get(key));
  }
  return prints;
}

export function createPrint(T,name,room,limit=Infinity) {
  const large=['fresco','brick','plaster-brick','terracotta','foyer','herringbone','silk','west-bay','east-bay','botanical','villa','garden','orchard','coast','runner','parquet','tiles','carpet','teal','peach','green','lime'].includes(name);
  const [w,h]=name.startsWith('digit-')?[112,80]:['height-chart','chart-back'].includes(name)?[160,1280]:name==='horizon'?[3072,924]:name.endsWith('-bay')?[1536,1024]:large?[1024,680]:[512,344];
  const scale=Math.min(1,limit/w);
  const canvas=paintPrint(name,Math.round(w*scale),Math.round(h*scale));
  const ctx=canvas.getContext('2d');
  if(contactPrints.has(name)){
    floorContact(ctx,room,room.nodes.find(n=>n.print===name));
  }
  if(['teal','lime','green','peach'].includes(name)){
    const edge=ctx.createLinearGradient(0,0,1000,0);
    for(const [t,c] of [[0,'#0f281e92'],[.16,'#130f1500'],[.73,'#171e0f00'],[1,'#131b177c']])edge.addColorStop(t,c);
    ctx.fillStyle=edge;ctx.fillRect(0,0,1000,680);
    const shade=ctx.createLinearGradient(0,0,0,490);
    for(const [t,c] of [[0,'#130f13a9'],[.33,'#130f1500'],[.8,'#171e0f00'],[1,'#11131979']])shade.addColorStop(t,c);
    ctx.fillStyle=shade;ctx.fillRect(0,0,1000,680);
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=2;
  return texture;
}
