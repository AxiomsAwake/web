import {M} from '../vendor/axioms/room-geometry/math.js';
import {renderSize} from '../vendor/axioms/room-geometry/quality.js';
import {DEFAULT_QUALITY,QUALITY_PROFILES} from './room-profile.js';

// Use the same projection for the WebGL 1 scene, pointer picking and guides.
export class WebGLCamera {
  constructor({canvas,THREE,antialias=true}) {
    this.T=THREE;
    this.qualityProfiles=QUALITY_PROFILES;
    this.quality=DEFAULT_QUALITY;
    this.canvas=canvas;
    this.bounds=[-2.4,2.4,-2.45,2.45];
    this.kitchen=true;
    const g=canvas.getContext('webgl',{alpha:false,antialias,powerPreference:'high-performance'});
    if(!g)throw Error('This browser could not create a WebGL context. Enable hardware acceleration or try a WebGL-capable browser.');
    this.gl=g;
    this.maxDimension=Math.min(...g.getParameter(g.MAX_VIEWPORT_DIMS),g.getParameter(g.MAX_RENDERBUFFER_SIZE));
  }
  setQuality(profile) {
    if(!Object.hasOwn(this.qualityProfiles,profile))throw Error('Unknown render quality.');
    this.quality=profile;
  }
  setRoom(bounds) {this.bounds=[...bounds];this.kitchen=false;}
  redraw() {if(this.lastFrame)this.render(...this.lastFrame);}
  frame(eye,target,fov){
    const c=this.canvas,budget=this.qualityProfiles[this.quality];
    const {width,height}=renderSize(c.clientWidth,c.clientHeight,globalThis.devicePixelRatio||1,budget,this.maxDimension);
    if(c.width!==width||c.height!==height){
      c.width=width;c.height=height;
      this.gl.viewport(0,0,width,height);
    }
    this.matrix=M.multiply(M.perspective(fov,width/height),M.look(eye,target));
  }
  project(p) {
    const q=M.project(this.matrix,p),x=q[0]/q[3],y=q[1]/q[3];
    return {x:(x*.5+.5)*this.canvas.clientWidth,y:(.5-y*.5)*this.canvas.clientHeight,
      visible:q[3]>0&&Math.abs(x)<.97&&Math.abs(y)<.93};
  }
}
