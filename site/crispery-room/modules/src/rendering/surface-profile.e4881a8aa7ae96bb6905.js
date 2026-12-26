// Game-owned appearance. Optical edits never mutate source triangles or game state.
export function roomSurface(source,kind) {
 if(kind===2)return {roughness:.6,metalness:0,unlit:true,color:0xc9dce1};
 if(kind===3)return {roughness:.4,metalness:0,emissive:0xffdfa1,emissiveIntensity:1.1,powered:true};
 if(kind===4)return {roughness:.4,metalness:0,unlit:true};
 if(kind===5)return {roughness:.3,metalness:0,transparent:true,opacity:.3,wave:true};
 if(kind===6){
  if(source.name.startsWith('fridge'))return {roughness:.38,metalness:.88,pattern:'brushed',color:0xb1b7b4};
  if(source.name.startsWith('upper-'))return {roughness:.33,metalness:.08,color:0x527776};
  return {roughness:.23,metalness:.15,color:0x172426};
 }
 if(kind===14)return {roughness:.35,metalness:.85,pattern:'brushed'};
 if(kind===10)return {roughness:.7,metalness:0};
 if(kind===11)return {roughness:.58,metalness:0};
 if(kind===12)return {roughness:.34,metalness:0};
 if(/board/.test(source.name))return {roughness:.7,metalness:0,pattern:'wood'};
 if(source.name==='floor')return {roughness:.62,metalness:0};
 if(/worktop|countertop/.test(source.name))return {roughness:.32,metalness:0,pattern:'stone',color:0x505550};
 if(/fridge-(door|freezer|body)|sink-basin|tap|spout/.test(source.name))return {roughness:.38,metalness:.82,pattern:'brushed'};
 return {roughness:.56,metalness:0};
}
export const KITCHEN_LIGHTING={exposure:1.05,ambient:.65,sky:0xd8e6ee,ground:0x756f5c,environment:0xb9c4c4,background:0xb6c9ce,material:roomSurface,
 cutaway:['south','east','ceiling','door-leaf','door-frame'],lights:[
 {type:'directional',position:[-1,3.3,-6],target:[-1,0,1],color:0xffefda,intensity:2.3,shadow:true},
 {type:'point',position:[-.6,1.9,-2],color:0xdbeaff,intensity:1.1,range:6},
 {type:'point',position:[1.4,1.9,-1.4],color:0xe3edff,intensity:1.1,range:6},
 {type:'point',position:[-1.12,2.0,1.81],color:0xffdaa0,intensity:2.5,range:5,powered:true},
 {type:'point',position:[-2,1.61,-.38],color:0xffe0b2,intensity:.5,range:3,powered:true}
 ]};
export function packLighting(bounds){const x=(bounds[0]+bounds[1])/2,z=(bounds[2]+bounds[3])/2;return {...KITCHEN_LIGHTING,ambient:1.8,lights:[{type:'point',position:[x,2.5,z],color:0xffe2b8,intensity:14,range:12,powered:true}]};}
