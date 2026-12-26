import {graphicsSettings} from './player/graphics-settings.js';
// Composition seam: reusable geometry is pinned shared source; lighting/art direction stays local.
import {V as v,M as m,color as c,rigid as r,IDENTITY as i} from './vendor/axioms/room-geometry/math.js';
import {MeshBuilder as b} from './vendor/axioms/room-geometry/mesh.js';
import {exportGLB as e} from './vendor/axioms/room-geometry/glb.js';
import {RoomRenderer as renderer} from './rendering/renderer.js';
import {GLB_EXPORT_PROFILES} from './rendering/room-profile.js';
export const V=v;
export const M=m;
export const color=c;
export const rigid=r;
export const IDENTITY=i;
export const MeshBuilder=b;
export function exportGLB(meshes,{architectureOnly=false}={}) {return e(meshes,GLB_EXPORT_PROFILES[architectureOnly?'architecture':'furnished']);}
export class RoomRenderer extends renderer {
 constructor(canvas,room){super(canvas,room);graphicsSettings(this,()=>this.redraw());}
}
