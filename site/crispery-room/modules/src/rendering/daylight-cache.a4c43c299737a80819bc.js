import {finishLight} from './afternoon.js';

// Adjacent light-map pixels often agree exactly or change by a single step.
// Preserve all four bytes, including the unused border. A run costs one
// byte, a small change one byte, and any other pixel five. Never retain an
// encoded image larger than its source. This format never crosses the wire.
export function storeLight(pixels){
  return finishLight(compress(pixels));
}
function* compress(pixels){
  const out=new Uint8Array(pixels.length);
  let j=0,run=0,r=0,g=0,b=0,a=0;
  for(let i=0;i<pixels.length;i+=4){
    if(i&&!(i%131072))yield;
    const x=pixels[i]-r,y=pixels[i+1]-g,z=pixels[i+2]-b;
    if(!x&&!y&&!z&&a===pixels[i+3]&&run<129){
      run++;
      continue;
    }
    if(j+6>out.length)return pixels;
    if(run){out[j++]=run;run=0;}
    r=pixels[i];g=pixels[i+1];b=pixels[i+2];
    if(x>=-2&&x<=2&&y>=-2&&y<=2&&z>=-2&&z<=2&&a===pixels[i+3]){
      out[j++]=130+(x+2)*25+(y+2)*5+z+2;
    }else{
      a=pixels[i+3];
      out[j++]=255;out[j++]=r;out[j++]=g;out[j++]=b;out[j++]=a;
    }
  }
  if(run)out[j++]=run;
  return out.slice(0,j);
}

export function readLight(stored,size){
  if(stored.length===size)return stored;
  const pixels=new Uint8Array(size);
  let j=0,r=0,g=0,b=0,a=0;
  for(let i=0;i<stored.length;){
    const code=stored[i++];
    let count=1;
    if(code===255){r=stored[i++];g=stored[i++];b=stored[i++];a=stored[i++];}
    else if(code>=130){
      const d=code-130;
      r+=Math.floor(d/25)-2;g+=Math.floor(d/5)%5-2;b+=d%5-2;
    }else count=code;
    for(let k=0;k<count;k++){
      pixels[j++]=r;pixels[j++]=g;pixels[j++]=b;pixels[j++]=a;
    }
  }
  return pixels;
}

const budget=16*1024*1024;

// Keep the existing 20 MiB retained CPU limit. Reserve one 4 MiB RGBA map
// for display. Count both the shaded vertex data and the stored map against
// the other 16 MiB, so small rooms don't evict the busy central hall.
export class DaylightCache {
  constructor(compact=false){
    this.compact=compact;
    this.entries=new Map();
    this.costs=new Map();
    this.bytes=0;
  }
  canPrepare(id,minimum=0){
    return !this.entries.has(id)&&this.entries.size<6&&this.bytes+(this.costs.get(id)??minimum)<=budget;
  }
  get(id,bake){
    const hit=this.entries.get(id);
    if(hit){
      this.entries.delete(id);
      this.entries.set(id,hit);
      return {surface:hit.surface,pixels:readLight(hit.stored,hit.size)};
    }
    const result=bake();
    this.install(id,finishLight(this.encode(result)),true);
    return result;
  }
  *encode({surface,pixels}){
    const vertices=surface.reduce((sum,s)=>sum+s.data.byteLength,0);
    if(vertices>=budget)return null;
    const stored=yield* compress(pixels);
    return {surface,stored,bytes:vertices+stored.byteLength,size:pixels.length};
  }
  install(id,entry,entering){
    if(!entry||this.entries.has(id))return;
    // Remember the actual cost even when the spare space proved too small.
    // Only a visit can evict an earlier room, never a speculative bake.
    this.costs.set(id,entry.bytes);
    if(entry.bytes>budget||!entering&&!this.canPrepare(id))return;
    while(this.entries.size>=6||this.bytes+entry.bytes>budget){
      const first=this.entries.keys().next().value;
      this.bytes-=this.entries.get(first).bytes;
      this.entries.delete(first);
    }
    this.entries.set(id,entry);
    this.bytes+=entry.bytes;
  }
  clear(){this.entries.clear();this.costs.clear();this.bytes=0;}
}
