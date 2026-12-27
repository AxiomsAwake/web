import {liquidSurface} from '../core/pour.js';

// Keep separately hinged parts in one draw when they share a material.
// Static UVs and colours are copied once. A moving part only rewrites its
// own positions from immutable, untransformed coordinates. Never compound
// movement by transforming the previous frame.
const maxVertices=16384;

export function materialKey(group,node) {
  return JSON.stringify([group.finish,node.print,node.glass,node.glow,node.lit,group.layer,group.both]);
}

function combine(parts,count){
  const data=new Float32Array(count*10),sections=[];
  let offset=0;
  for(const part of parts){
    const length=part.data.length/10;
    for(const [base,width] of [[0,3],[3,3],[6,2],[8,2]]){
      data.set(part.data.subarray(base*length,(base+width)*length),base*count+offset*width);
    }
    sections.push({id:part.id,first:offset*3,source:part.data.subarray(0,length*3),last:undefined});
    offset+=length;
  }
  return {...parts[0],data,sections};
}

export function movingSurfaces(surface,nodes){
  const grouped=new Map(),out=[];
  for(const part of surface){
    const n=nodes.get(part.id);
    // A live authoring drag uses the same partial-buffer updates as a
    // hinge. Preserve the baked coordinates for cancellation and undo.
    if(part.ranges){
      let first=0;
      const sections=part.ranges.map(([id,count])=>{
        const source=part.data.subarray(first,first+count);
        const section={id,source,first};
        first+=count;
        return section;
      });
      out.push({...part,data:part.data.slice(),sections});
      continue;
    }
    // Liquids can have a sloping local surface. The floating slice and
    // narrow stream may disappear independently during the same pour.
    if(n.motion?.pour==='liquid'){
      out.push(combine([part],part.data.length/10));
      continue;
    }
    if(['stream','float'].includes(n.motion?.pour)){out.push(part);continue;}
    // Conditional parts must be hidden individually. Transparent objects
    // also need independent depth ordering.
    if(!n.motion||n.visible||n.glass){out.push(part);continue;}
    const key=materialKey(part,n);
    if(!grouped.has(key))grouped.set(key,[]);
    grouped.get(key).push(part);
  }
  let remaining=maxVertices;
  for(const parts of grouped.values()){
    const count=parts.reduce((n,part)=>n+part.data.length/10,0);
    if(parts.length<3||count>remaining){out.push(...parts);continue;}
    remaining-=count;
    out.push(combine(parts,count));
  }
  return out;
}

export function moveSections(sections,positions,poses){
  const out=positions.array;
  let changed=false;
  for(const part of sections){
    const m=poses[part.id];
    if(m===part.last)continue;
    const {source,first}=part;
    const surface=poses[liquidSurface]?.id===part.id?poses[liquidSurface]:null;
    if(!m)out.set(source,first);
    else for(let i=0;i<source.length;i+=3){
      const x=source[i],z=source[i+2];
      let y=source[i+1];
      if(surface)y=surface.base+(y>=surface.base-.001?surface.depth(x,z):0);
      out[first+i]  =m[0]*x+m[4]*y+m[8]*z+m[12];
      out[first+i+1]=m[1]*x+m[5]*y+m[9]*z+m[13];
      out[first+i+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
    }
    part.last=m;
    positions.addUpdateRange(first,source.length);
    changed=true;
  }
  if(changed){
    // A continuously moving group outside the frustum may not reach a
    // GPU upload for many frames. Collapse its backlog to one full update.
    if(positions.updateRanges.length>sections.length*2){
      positions.clearUpdateRanges();
      positions.addUpdateRange(0,out.length);
    }
    positions.needsUpdate=true;
  }
  return changed;
}
