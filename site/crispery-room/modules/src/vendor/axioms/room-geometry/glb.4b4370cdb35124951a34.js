/** Export baked, editable triangle meshes as standard glTF 2.0 binary with vertex colours. */
export function exportGLB(meshes,{layers,artifact}={}) {
  if(!Array.isArray(layers)||!layers.length||layers.some(layer=>typeof layer!=='string'||!layer))throw Error('GLB export layers are required.');
  if(!artifact||typeof artifact.generator!=='string'||!artifact.generator||typeof artifact.copyright!=='string'||!artifact.copyright||typeof artifact.materialName!=='string'||!artifact.materialName||!artifact.nodeExtras||typeof artifact.nodeExtras!=='object'||Array.isArray(artifact.nodeExtras))throw Error('GLB artifact metadata is required.');
  const doc={asset:{version:'2.0',generator:artifact.generator,copyright:artifact.copyright},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],buffers:[{byteLength:0}],bufferViews:[],accessors:[],materials:[{name:artifact.materialName,pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:0,roughnessFactor:.8},doubleSided:true}]};
  const chunks=[];let offset=0;
  function accessor(array,type,min,max) {const index=doc.accessors.length;doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:array.byteLength,target:34962});doc.accessors.push({bufferView:doc.bufferViews.length-1,componentType:5126,count:array.length/3,type,...(min?{min,max}:{})});chunks.push(new Uint8Array(array.buffer));offset+=array.byteLength;return index;}
  for(const m of meshes.filter(m=>layers.includes(m.layer))) {
    const p=[],n=[],c=[],min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
    for(let i=0;i<m.data.length;i+=10)for(let j=0;j<3;j++){const v=m.data[i+j];p.push(v);n.push(m.data[i+3+j]);c.push(Math.pow(m.data[i+6+j],2.2));min[j]=Math.min(min[j],v);max[j]=Math.max(max[j],v);}
    if(!p.length)continue;const position=accessor(new Float32Array(p),'VEC3',min,max),normal=accessor(new Float32Array(n),'VEC3'),colors=accessor(new Float32Array(c),'VEC3');
    const i=doc.meshes.length;doc.meshes.push({name:m.name,primitives:[{attributes:{POSITION:position,NORMAL:normal,COLOR_0:colors},material:0}]});doc.nodes.push({name:m.name,mesh:i,extras:{...artifact.nodeExtras}});doc.scenes[0].nodes.push(i);
  }
  doc.buffers[0].byteLength=offset;let json=new TextEncoder().encode(JSON.stringify(doc)),pad=(4-json.length%4)%4,binpad=(4-offset%4)%4;
  const total=12+8+json.length+pad+8+offset+binpad,out=new Uint8Array(total),dv=new DataView(out.buffer);dv.setUint32(0,0x46546c67,true);dv.setUint32(4,2,true);dv.setUint32(8,total,true);dv.setUint32(12,json.length+pad,true);dv.setUint32(16,0x4e4f534a,true);out.set(json,20);out.fill(32,20+json.length,20+json.length+pad);
  let pos=20+json.length+pad;dv.setUint32(pos,offset+binpad,true);dv.setUint32(pos+4,0x004e4942,true);pos+=8;for(const a of chunks){out.set(a,pos);pos+=a.length;}return out;
}
