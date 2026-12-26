import {M,IDENTITY} from '../vendor/axioms/room-geometry/math.js';
import {renderSize} from '../vendor/axioms/room-geometry/quality.js';
import {DEFAULT_QUALITY,QUALITY_PROFILES} from './room-profile.js';
const VS=`attribute vec3 aPos,aNormal,aColor;attribute float aKind;uniform mat4 uMatrix,uModel;uniform float uTime;varying vec3 vPos,vNormal,vColor;varying float vKind;
void main(){vec3 p=aPos;if(aKind>4.5&&aKind<5.5){p.x+=sin(uTime*1.4+p.y*9.)*.028;p.y+=sin(uTime*1.1+p.z*6.)*.028;}vPos=(uModel*vec4(p,1.)).xyz;vNormal=mat3(uModel)*aNormal;vColor=aColor;vKind=aKind;gl_Position=uMatrix*vec4(vPos,1.);}`;
const FS=`precision highp float;
varying vec3 vPos,vNormal,vColor;varying float vKind;uniform vec3 uEye;uniform float uPowered,uShell,uTime,uKitchen;uniform vec4 uBounds;
float hash(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,43.127)))*43758.5453);}
void main(){
 vec3 n=normalize(vNormal),c=pow(vColor,vec3(2.2));
 if(vKind>9.5&&vKind<10.5){
  vec2 uv=abs(n.y)>.7?vPos.xz:abs(n.x)>.7?vPos.zy:vPos.xy;
  float grainLine=sin(uv.y*85.+sin(uv.x*6.)*.45);c*=.97+.03*grainLine;
  if(abs(n.y)>.7){float board=floor(uv.y*4.);float end=uv.x*.7+mod(board,2.)*.5;
   float joint=max(smoothstep(.485,.499,abs(fract(uv.y*4.)-.5)),smoothstep(.494,.499,abs(fract(end)-.5)));
   c*=1.-joint*.24;c*=.98+.04*hash(vec3(floor(end),board,0.));}
 }
 if(vKind>10.5&&vKind<11.5){vec2 uv=abs(n.y)>.7?vPos.xz:abs(n.x)>.7?vPos.zy:vPos.xy;vec2 t=abs(fract(uv*2.)-.5);float grout=smoothstep(.465,.485,max(t.x,t.y));c=mix(c,c*.35,grout);}
 if(vKind>11.5&&vKind<12.5){float vein=sin(vPos.x*8.+vPos.z*5.+sin(vPos.x*3.-vPos.z*7.)*2.);c*=.88+.12*vein;}
 float grain=(hash(floor(vPos*430.))-.5)*.008;
 vec3 light=vec3(.58,.60,.59)+max(dot(n,normalize(vec3(.4,.85,-.6))),0.)*vec3(.54,.50,.39);
 light+=max(dot(n,normalize(vec3(-.4,.2,.7))),0.)*vec3(.13,.17,.20);
 light+=uPowered*max(dot(n,normalize(vec3(-.5,2.,1.))),0.)*vec3(.12,.08,.035);
 float edge=min(min(vPos.x-uBounds.x,uBounds.y-vPos.x),min(vPos.z-uBounds.z,uBounds.w-vPos.z));
 float ao=(.80+.20*smoothstep(0.,.26,edge))*(.84+.16*smoothstep(0.,.25,vPos.y));
 if(uKitchen>.5&&vPos.y<.035&&n.y>.8){float sx=vPos.x-vPos.z*.32;float patch=step(-1.28,sx)*step(sx,.2)*step(-1.35,vPos.z)*step(vPos.z,2.25);light+=patch*mix(.12,.53,step(.16,fract((sx+1.28)*4.05)))*vec3(1.,.89,.62);}
 if(vKind>1.5&&vKind<2.5){c=vColor*.75;light=vec3(1.);ao=1.;}
 if(vKind>2.5&&vKind<3.5){c=vColor*(.4+uPowered*.8);light=vec3(1.);ao=1.;}
 if(vKind>3.5&&vKind<4.5){c=vColor*(1.1+.15*sin(uTime*11.+vPos.x*28.));light=vec3(1.);ao=1.;}
 if((vKind>5.5&&vKind<6.5)||vKind>13.5){vec3 h=normalize(normalize(uEye-vPos)+normalize(vec3(.4,1.,-.7)));c+=pow(max(dot(n,h),0.),70.)*.18;}
 c=max(vec3(0.),c*light*ao+grain);c=mix(c,vec3(.21,.23,.21),1.-exp(-length(vPos-uEye)*.006));c=pow(c/(c+vec3(.63)),vec3(1./2.2));
 gl_FragColor=vec4(c,(vKind>4.5&&vKind<5.5)?.3:1.);
}`;
export class RoomRenderer {
  constructor(canvas) {
    this.canvas=canvas;this.quality=DEFAULT_QUALITY;this.bounds=[-2.4,2.4,-2.45,2.45];this.kitchen=true;this.gl=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'high-performance'});
    if(!this.gl) throw new Error('This browser could not create a WebGL context. Enable hardware acceleration or try a WebGL-capable browser.');
    const g=this.gl;this.maxDimension=Math.min(...g.getParameter(g.MAX_VIEWPORT_DIMS),g.getParameter(g.MAX_RENDERBUFFER_SIZE));const shader=(type,source)=>{let s=g.createShader(type);g.shaderSource(s,source);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(s));return s;};
    this.program=g.createProgram();g.attachShader(this.program,shader(g.VERTEX_SHADER,VS));g.attachShader(this.program,shader(g.FRAGMENT_SHADER,FS));g.linkProgram(this.program);if(!g.getProgramParameter(this.program,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(this.program));g.useProgram(this.program);
    this.buffer=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.buffer);
    for(const [name,size,offset] of [['aPos',3,0],['aNormal',3,12],['aColor',3,24],['aKind',1,36]]) {let p=g.getAttribLocation(this.program,name);g.enableVertexAttribArray(p);g.vertexAttribPointer(p,size,g.FLOAT,false,40,offset);}
    this.uniforms={};for(const n of ['uMatrix','uModel','uEye','uPowered','uShell','uTime','uBounds','uKitchen'])this.uniforms[n]=g.getUniformLocation(this.program,n);
    g.enable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.disable(g.CULL_FACE);g.clearColor(.14,.15,.16,1);this.ranges=[];
  }
  setQuality(profile) {if(!QUALITY_PROFILES[profile])throw Error('Unknown render quality.');this.quality=profile;}
  setRoom(bounds) {this.bounds=[...bounds];this.kitchen=false;}
  redraw() {if(this.lastFrame)this.render(...this.lastFrame);}
  dispose() {this.gl.deleteBuffer(this.buffer);this.gl.deleteProgram(this.program);this.ranges=[];}
  upload(meshes) {const list=[],ranges=[];let start=0;for(const m of meshes){list.push(new Float32Array(m.data));ranges.push({name:m.name,layer:m.layer,start,count:m.data.length/10});start+=m.data.length/10;}const all=new Float32Array(start*10);let p=0;for(const a of list){all.set(a,p);p+=a.length;}this.gl.bindBuffer(this.gl.ARRAY_BUFFER,this.buffer);this.gl.bufferData(this.gl.ARRAY_BUFFER,all,this.gl.STATIC_DRAW);this.ranges=ranges;this.triangles=start/3;}
  render(eye,target,fov,shell,cutaway,powered,poses={},time=0) {
    this.lastFrame=[eye,target,fov,shell,cutaway,powered,poses,time];
    const g=this.gl,c=this.canvas,size=renderSize(c.clientWidth,c.clientHeight,globalThis.devicePixelRatio||1,QUALITY_PROFILES[this.quality],this.maxDimension),w=size.width,h=size.height;
    if(c.width!==w||c.height!==h){c.width=w;c.height=h;g.viewport(0,0,w,h);}
    this.matrix=M.multiply(M.perspective(fov,w/h),M.look(eye,target));
    g.uniform4fv(this.uniforms.uBounds,this.bounds);g.uniform1f(this.uniforms.uKitchen,this.kitchen?1:0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniformMatrix4fv(this.uniforms.uMatrix,false,this.matrix);g.uniform3fv(this.uniforms.uEye,eye);g.uniform1f(this.uniforms.uPowered,powered?1:0);g.uniform1f(this.uniforms.uShell,shell?1:0);g.uniform1f(this.uniforms.uTime,time);
    for(const r of this.ranges) {
      if(shell&&['puzzle','effect'].includes(r.layer))continue;
      if(cutaway&&['south','east','ceiling','door-leaf','door-frame'].includes(r.name))continue;
      if(poses[r.name]===false)continue;
      g.uniformMatrix4fv(this.uniforms.uModel,false,poses[r.name]||IDENTITY);
      g.depthMask(r.layer!=='effect');g.drawArrays(g.TRIANGLES,r.start,r.count);
    }g.depthMask(true);
  }
  project(p) {const q=M.project(this.matrix,p);return {x:(q[0]/q[3]*.5+.5)*this.canvas.clientWidth,y:(.5-q[1]/q[3]*.5)*this.canvas.clientHeight,visible:q[3]>0&&Math.abs(q[0]/q[3])<.97&&Math.abs(q[1]/q[3])<.93};}
}
