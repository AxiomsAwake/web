/** LRU for immutable scene geometry. Budget covers typed-array payloads, not JS/driver overhead. */
export class SceneCache {
 constructor({rooms,bytes}={}){if(!Number.isSafeInteger(rooms)||rooms<1||!Number.isSafeInteger(bytes)||bytes<1)throw Error('Invalid scene budget.');this.limit=rooms;this.budget=bytes;this.entries=new Map();this.bytes=0;}
 get(id,create){
  if(this.entries.has(id)){const hit=this.entries.get(id);this.entries.delete(id);this.entries.set(id,hit);return hit.meshes;}
  const meshes=create().map(m=>({...m,data:m.data instanceof Float32Array?m.data:new Float32Array(m.data)}));
  const bytes=meshes.reduce((sum,m)=>sum+m.data.byteLength,0);
  if(bytes>this.budget)return meshes; // Display once; do not keep an oversized room resident.
  while(this.entries.size>=this.limit||this.bytes+bytes>this.budget){const key=this.entries.keys().next().value;this.bytes-=this.entries.get(key).bytes;this.entries.delete(key);}
  this.entries.set(id,{meshes,bytes});this.bytes+=bytes;return meshes;
 }
 clear(){this.entries.clear();this.bytes=0;}
 stats(){return {rooms:this.entries.size,geometryBytes:this.bytes,budget:this.budget};}
}
