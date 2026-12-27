import {IDENTITY} from '../vendor/axioms/room-geometry/math.js';
import {WebGLCamera} from './webgl1-camera.js';
import {daylightView} from './sunlit-room.js';
import {lightIntensity,lightTexture} from './sun-atlas.js';
import {movingSurfaces,moveSections} from './moving-surfaces.js';
import {createPrint,sharedPrints} from './printed-room.js';
import {surfaceSwatch} from './surfaces.js';

// Two samplers and four attributes, no extensions. Artwork arrives in sRGB,
// while the neutral finishes and the daylight atlas already hold linear values.
const vertexSource=`
attribute vec3 point, pigment;
attribute vec2 imageUV, lightUV;
uniform mat4 camera, model;
varying vec3 tint;
varying vec2 picture, patch;
void main(){
  tint=pigment; picture=imageUV; patch=lightUV;
  gl_Position=camera*model*vec4(point,1.);
}`;
const fragmentSource=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D image, daylight;
uniform vec4 light;
uniform bool painted;
varying vec3 tint;
varying vec2 picture, patch;
vec3 linear(vec3 c){
  return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));
}
vec3 srgb(vec3 c){
  return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));
}
void main(){
  vec3 base=texture2D(image,picture).rgb;
  if(painted)base=linear(base);
  vec3 sunlight=texture2D(daylight,patch).rgb*light.rgb;
  gl_FragColor=vec4(srgb(tint*base*sunlight),light.a);
}`;

function program(g){
  const p=g.createProgram();
  try{
    for(const [type,source] of [[g.VERTEX_SHADER,vertexSource],[g.FRAGMENT_SHADER,fragmentSource]]){
      const s=g.createShader(type);
      g.shaderSource(s,source);g.compileShader(s);
      g.attachShader(p,s);g.deleteShader(s);
      if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));
    }
    g.linkProgram(p);
    if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
    g.useProgram(p);
    return p;
  }catch(error){g.deleteProgram(p);throw error;}
}

// WebGL 1 can draw a non-power-of-two illustration with clamp and no mipmaps.
// Only the repeating 256-square finish swatches use mipmaps.
function texture(g,source,repeat=false){
  const t=g.createTexture(),image=source.image;
  g.bindTexture(g.TEXTURE_2D,t);
  g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,!!source.flipY);
  if(image.data){
    g.texImage2D(g.TEXTURE_2D,0,g.RGBA,image.width,image.height,0,g.RGBA,g.UNSIGNED_BYTE,image.data);
  }else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,image);
  for(const wrap of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T]){
    g.texParameteri(g.TEXTURE_2D,wrap,repeat?g.REPEAT:g.CLAMP_TO_EDGE);
  }
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,repeat?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);
  if(repeat)g.generateMipmap(g.TEXTURE_2D);
  source.dispose();
  return t;
}

export class CompatibleRoom extends daylightView(WebGLCamera){
  constructor(THREE,canvas,antialias=true){
    super({THREE,canvas,antialias});
    this.setup();
    this.lost=event=>event.preventDefault();
    this.restore=()=>{
      this.setup();
      if(this.meshes)this.upload(this.meshes);
      this.redraw();
    };
    canvas.addEventListener('webglcontextlost',this.lost);
    canvas.addEventListener('webglcontextrestored',this.restore);
  }
  setup(){
    const g=this.gl;
    this.program=program(g);
    this.uniforms={};this.attributes=[];
    for(const name of ['camera','model','light','painted','image','daylight']){
      this.uniforms[name]=g.getUniformLocation(this.program,name);
    }
    g.uniform1i(this.uniforms.image,0);g.uniform1i(this.uniforms.daylight,1);
    for(const [name,width,start] of [['point',3,0],['pigment',3,3],['imageUV',2,6],['lightUV',2,8]]){
      const slot=g.getAttribLocation(this.program,name);
      g.enableVertexAttribArray(slot);
      this.attributes.push({slot,width,start});
    }
    this.printLimit=Math.min(1536,g.getParameter(g.MAX_TEXTURE_SIZE));
    // Retain the six fixed 256² material swatches and a white texel
    // between rooms. Context restoration always starts a fresh set.
    this.groups=[];this.maps=new Map();this.swatches=new Map();
    g.enable(g.DEPTH_TEST);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);
    g.clearColor(.694,.82,.816,1);
  }
  upload(meshes){
    this.meshes=meshes;
    const T=this.T,g=this.gl;
    const {nodes,surface,pixels}=this.prepare(meshes);
    if(!surface.length||g.isContextLost()){this.clearRoom();return;}
    const limit=Math.min(this.printLimit,this.illustrationLimit);
    const prints=sharedPrints(this.maps,this.room,limit,this.lastLimit,'print:');
    this.clearRoom(prints);
    this.maps=prints;this.lastLimit=limit;
    g.activeTexture(g.TEXTURE1);
    this.maps.set('daylight',texture(g,lightTexture(T,pixels)));
    g.activeTexture(g.TEXTURE0);
    try{
      for(const part of movingSurfaces(surface,nodes)){
        const {id,finish,data,sections,layer,both}=part;
        const node=nodes.get(id),key=node.print?'print:'+node.print:'finish:'+finish;
        const maps=node.print?this.maps:this.swatches;
        if(!maps.has(key)){
          const source=node.print?createPrint(T,node.print,this.room,limit):finish?
            surfaceSwatch(T,finish):new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);
          maps.set(key,texture(g,source,!!finish));
        }
        const buffer=g.createBuffer(),count=data.length/10;
        const positions=sections?new T.BufferAttribute(data.subarray(0,count*3),3):null;
        const order=node.glass?3:node.lit?2:layer==='shell'||node.envelope?1:0;
        this.groups.push({id,buffer,count,positions,sections,node,both,layer,order,map:maps.get(key)});
        g.bindBuffer(g.ARRAY_BUFFER,buffer);
        g.bufferData(g.ARRAY_BUFFER,data,sections?g.DYNAMIC_DRAW:g.STATIC_DRAW);
      }
      this.groups.sort((a,b)=>a.order-b.order);
    }catch(error){this.clearRoom();throw error;}
  }
  render(eye,target,fov,shell,cutaway,powered,poses={}){
    this.lastFrame=[eye,target,fov,shell,cutaway,powered,poses];
    this.frame(eye,target,fov);
    const g=this.gl,u=this.uniforms;
    if(g.isContextLost())return;
    g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    g.uniformMatrix4fv(u.camera,false,this.matrix);
    const scale=lightIntensity/Math.PI;
    for(const {id,node,layer,buffer,count,both,map,sections,positions} of this.groups){
      if(poses[id]===false||shell&&['puzzle','effect'].includes(layer))continue;
      g.bindBuffer(g.ARRAY_BUFFER,buffer);
      if(sections&&moveSections(sections,positions,poses)){
        for(const {start,count:length} of positions.updateRanges){
          g.bufferSubData(g.ARRAY_BUFFER,4*start,positions.array.subarray(start,start+length));
        }
        positions.clearUpdateRanges();
      }
      for(const {slot,width,start} of this.attributes)g.vertexAttribPointer(slot,width,g.FLOAT,false,0,start*count*4);
      if(both)g.disable(g.CULL_FACE);else g.enable(g.CULL_FACE);
      if(node.glass)g.enable(g.BLEND);else g.disable(g.BLEND);
      g.depthMask(!node.glass);
      g.bindTexture(g.TEXTURE_2D,map);
      const dim=!powered&&!node.lit&&!(node.glow&&layer!=='fixture');
      const exposure=dim&&node.glow ? .28*scale : scale;
      g.uniform4f(u.light,exposure*(dim ? .43:1),exposure*(dim ? .51:1),exposure*(dim ? .62:1),node.glass ? .31:1);
      g.uniform1i(u.painted,node.print?1:0);
      g.uniformMatrix4fv(u.model,false,sections?IDENTITY:poses[id]||IDENTITY);
      g.drawArrays(g.TRIANGLES,0,count);
    }
    g.depthMask(true);
  }
  clearRoom(retained){
    for(const {buffer} of this.groups)this.gl.deleteBuffer(buffer);
    for(const [name,map] of this.maps)if(map!==retained?.get(name))this.gl.deleteTexture(map);
    this.groups.length=0;this.maps.clear();
  }
  dispose(){
    this.canvas.removeEventListener('webglcontextlost',this.lost);
    this.canvas.removeEventListener('webglcontextrestored',this.restore);
    this.clearRoom();this.baked.clear();this.meshes=null;
    for(const map of this.swatches.values())this.gl.deleteTexture(map);
    this.swatches.clear();
    this.gl.deleteProgram(this.program);
  }
}
