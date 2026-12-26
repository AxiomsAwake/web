import {renderSize} from '../room-geometry/quality.js';

/** Three.js adapter for the shared metre/Y-up, position/normal/sRGB/kind layout.
 * Authored material and illumination policy is injected; this module owns no game IDs.
 */
export function validateRoomLightProfile(profile) {
  const point = p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
  if (!profile || !Number.isFinite(profile.exposure) || profile.exposure <= 0 || profile.exposure > 8 ||
      !Array.isArray(profile.lights) || profile.lights.length > 12 || typeof profile.material !== 'function')
    throw Error('Invalid room presentation profile');
  for (const light of profile.lights) {
    if (!['point','directional'].includes(light.type) || !point(light.position) ||
        !Number.isFinite(light.intensity) || light.intensity < 0 || light.intensity > 100 ||
        (light.type === 'directional' && !point(light.target))) throw Error('Invalid room light');
  }
  return profile;
}

export function roomVertexRuns(data) {
  if (!data || data.length % 30 || data.length > 20000000 || !data.every(Number.isFinite))
    throw Error('Invalid room triangle data');
  const runs = [];
  for (let vertex = 0; vertex < data.length / 10; vertex += 3) {
    const kind = data[vertex * 10 + 9];
    if (![1,2].every(offset => data[(vertex + offset) * 10 + 9] === kind))
      throw Error('A triangle must have one material kind');
    const last = runs[runs.length - 1];
    if (last?.kind === kind) last.count += 3;
    else runs.push({start:vertex,count:3,kind});
  }
  return runs;
}

export class ThreeRoomView {
  constructor({THREE,canvas,context,profile,qualityProfiles,quality}) {
    this.T = THREE; this.canvas = canvas; this.qualityProfiles = qualityProfiles;
    this.quality = quality; this.bounds = [-2.4,2.4,-2.45,2.45]; this.ranges = [];
    this.renderer = new THREE.WebGLRenderer({canvas,context,antialias:true,alpha:false,powerPreference:'high-performance'});
    this.gl = this.renderer.getContext();
    this.maxDimension = Math.min(...this.gl.getParameter(this.gl.MAX_VIEWPORT_DIMS),this.gl.getParameter(this.gl.MAX_RENDERBUFFER_SIZE));
    this.renderer.shadowMap.enabled = qualityProfiles[quality].shadows ?? true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.scene = new THREE.Scene(); this.content = new THREE.Group(); this.scene.add(this.content);
    this.camera = new THREE.PerspectiveCamera(66,1,.04,60);
    this.textures = new Map(); this.materials = new Map(); this.setProfile(profile);
    this.restore = () => this.redraw(); canvas.addEventListener('webglcontextrestored',this.restore);
  }
  setProfile(profile) {
    validateRoomLightProfile(profile);
    const T = this.T, lights = new T.Group();
    lights.add(new T.HemisphereLight(profile.sky ?? 0xd8e5ed,profile.ground ?? 0x66604e,profile.ambient ?? 1));
    for (const definition of profile.lights) {
      const light = definition.type === 'directional' ? new T.DirectionalLight(definition.color,definition.intensity) :
        new T.PointLight(definition.color,definition.intensity,definition.range ?? 8,definition.decay ?? 2);
      light.position.fromArray(definition.position);
      if (definition.type === 'directional') {
        light.target.position.fromArray(definition.target); lights.add(light.target);
        Object.assign(light.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.1,far:20});
      }
      light.castShadow = !!definition.shadow; light.userData.powered = !!definition.powered;
      light.shadow.mapSize.set(profile.shadowSize??512,profile.shadowSize??512); light.shadow.bias = -.0002; light.shadow.normalBias = .015;
      lights.add(light);
    }
    // An original procedural studio environment, not a room photograph/backdrop.
    const environmentScene = new T.Scene(); environmentScene.background = new T.Color(profile.environment ?? 0x949c9b);
    const panelGeometry = new T.PlaneGeometry(5,3), panelMaterial = new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide});
    for (const x of [-4,4]) {const panel = new T.Mesh(panelGeometry,panelMaterial);panel.position.set(x,2,0);panel.rotation.y=Math.PI/2;environmentScene.add(panel);}
    const generator = new T.PMREMGenerator(this.renderer), environment = generator.fromScene(environmentScene,.05);
    generator.dispose(); panelGeometry.dispose(); panelMaterial.dispose();
    if (this.lights) {this.scene.remove(this.lights);this.lights.traverse(node=>{node.shadow?.map?.dispose();node.dispose?.();});}
    this.environment?.dispose(); this.environment = environment;
    this.scene.environment = environment.texture; this.scene.background = new T.Color(profile.background ?? 0xa5bdc6);
    this.scene.add(lights); this.lights = lights; this.profile = profile;
    this.renderer.toneMappingExposure = profile.exposure;
  }
  setQuality(name) {if (!this.qualityProfiles[name]) throw Error('Unknown render quality.');this.quality=name;const shadows=this.qualityProfiles[name].shadows??true;if(shadows!==this.renderer.shadowMap.enabled){this.renderer.shadowMap.enabled=shadows;for(const mat of this.materials.values())mat.needsUpdate=true;}}
  setRoom(bounds) {if (!Array.isArray(bounds)||bounds.length!==4||!bounds.every(Number.isFinite)) throw Error('Invalid room bounds');this.bounds=[...bounds];}
  surfaceTexture(pattern,roughness=false) {
    if(!['stone','wood','brushed','plaster'].includes(pattern))throw Error('Unknown surface pattern');
    const key=pattern+roughness;if(this.textures.has(key))return this.textures.get(key);
    const T=this.T,size=128,data=new Uint8Array(size*size*4);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const noise=((x*374761393+y*668265263)>>>0)%997/997;
      const grain=pattern==='wood' ? Math.sin(y*.65+Math.sin(x*.08)*2) : pattern==='brushed' ? Math.sin(y*2.4) : noise*2-1;
      const value=roughness ? .85+.15*noise : (pattern==='wood'?.93+.05*grain:pattern==='brushed'?.99+.003*grain:.98+.01*grain);
      const i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=Math.round(value*255);data[i+3]=255;
    }
    const texture=new T.DataTexture(data,size,size);texture.wrapS=texture.wrapT=T.RepeatWrapping;
    texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true;
    if(!roughness)texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;this.textures.set(key,texture);return texture;
  }
  material(descriptor) {
    const T=this.T;
    if (!descriptor || !Number.isFinite(descriptor.roughness) || descriptor.roughness<0 || descriptor.roughness>1 ||
        !Number.isFinite(descriptor.metalness) || descriptor.metalness<0 || descriptor.metalness>1) throw Error('Invalid surface response');
    const key=JSON.stringify(descriptor);if(this.materials.has(key))return this.materials.get(key);
    const parameters={vertexColors:descriptor.color===undefined,color:descriptor.color??0xffffff,side:T.DoubleSide,
      transparent:!!descriptor.transparent,opacity:descriptor.opacity??1,depthWrite:!descriptor.transparent};
    const mat=descriptor.unlit?new T.MeshBasicMaterial(parameters):new T.MeshStandardMaterial({...parameters,
      roughness:descriptor.roughness,metalness:descriptor.metalness,envMapIntensity:descriptor.environmentIntensity??.35,
      map:descriptor.pattern?this.surfaceTexture(descriptor.pattern):null,roughnessMap:descriptor.pattern?this.surfaceTexture(descriptor.pattern,true):null,
      emissive:descriptor.emissive??0,emissiveIntensity:descriptor.emissiveIntensity??0});
    if(descriptor.wave)mat.onBeforeCompile=shader=>{
      shader.uniforms.roomTime={value:0};mat.userData.shader=shader;
      shader.vertexShader='uniform float roomTime;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x += sin(roomTime*1.4+position.y*9.0)*0.028; transformed.y += sin(roomTime*1.1+position.z*6.0)*0.028;');
    };
    mat.userData.powered=descriptor.powered;mat.userData.emission=descriptor.emissiveIntensity??0;
    this.materials.set(key,mat);return mat;
  }
  upload(meshes) {
    const T=this.T,next=new T.Group(),ranges=[],allocated=[];const previousMaterials=new Set(this.materials.keys());let triangles=0;
    try {
      for(const source of meshes) {
        const runs=roomVertexRuns(source.data),count=source.data.length/10;
        const positions=new Float32Array(count*3),normals=new Float32Array(count*3),colors=new Float32Array(count*3),uvs=new Float32Array(count*2),color=new T.Color();
        for(let i=0;i<count;i++) {
          positions.set(source.data.slice(i*10,i*10+3),i*3);normals.set(source.data.slice(i*10+3,i*10+6),i*3);
          const p=source.data.slice(i*10,i*10+3),n=source.data.slice(i*10+3,i*10+6).map(Math.abs),axis=n.indexOf(Math.max(...n));
          uvs.set(axis===1?[p[0],p[2]]:axis===0?[p[2],p[1]]:[p[0],p[1]],i*2);
          color.setRGB(...source.data.slice(i*10+6,i*10+9),T.SRGBColorSpace);colors.set([color.r,color.g,color.b],i*3);
        }
        const geometry=new T.BufferGeometry();allocated.push(geometry);geometry.setAttribute('position',new T.BufferAttribute(positions,3));
        geometry.setAttribute('uv',new T.BufferAttribute(uvs,2));geometry.setAttribute('normal',new T.BufferAttribute(normals,3));geometry.setAttribute('color',new T.BufferAttribute(colors,3));
        const materials=[];for(const run of runs){const d=this.profile.material(source,run.kind);materials.push(this.material(d));geometry.addGroup(run.start,run.count,materials.length-1);}
        const mesh=new T.Mesh(geometry,materials);mesh.name=source.name;mesh.userData.layer=source.layer;
        mesh.matrixAutoUpdate=false;mesh.castShadow=!materials.some(mat=>mat.transparent||mat.isMeshBasicMaterial);mesh.receiveShadow=true;
        next.add(mesh);ranges.push({name:source.name,layer:source.layer,count});triangles+=count/3;
      }
    } catch(error) {allocated.forEach(geometry=>geometry.dispose());for(const [key,mat] of this.materials)if(!previousMaterials.has(key)){mat.dispose();this.materials.delete(key);}throw error;}
    this.scene.remove(this.content);this.content.traverse(node=>node.geometry?.dispose());
    this.content=next;this.scene.add(next);this.ranges=ranges;this.triangles=triangles;
    const active=new Set();next.traverse(node=>{if(node.material)for(const mat of node.material)active.add(mat);});
    for(const [key,mat] of this.materials)if(!active.has(mat)){mat.dispose();this.materials.delete(key);}
  }
  render(eye,target,fov,shell,cutaway,powered,poses={},time=0) {
    this.lastFrame=[eye,target,fov,shell,cutaway,powered,poses,time];
    const size=renderSize(this.canvas.clientWidth,this.canvas.clientHeight,globalThis.devicePixelRatio||1,this.qualityProfiles[this.quality],this.maxDimension);
    if(this.canvas.width!==size.width||this.canvas.height!==size.height)this.renderer.setSize(size.width,size.height,false);
    this.camera.fov=fov*180/Math.PI;this.camera.aspect=size.width/size.height;this.camera.position.fromArray(eye);this.camera.lookAt(...target);this.camera.updateProjectionMatrix();this.camera.updateMatrixWorld();
    for(const mesh of this.content.children) {
      mesh.visible=poses[mesh.name]!==false && !(shell&&['puzzle','effect'].includes(mesh.userData.layer)) &&
        !(cutaway&&(this.profile.cutaway??[]).includes(mesh.name));
      if(poses[mesh.name]&&poses[mesh.name]!==false)mesh.matrix.fromArray(poses[mesh.name]);else mesh.matrix.identity();
      mesh.matrixWorldNeedsUpdate=true;
    }
    for(const mat of this.materials.values()){if(mat.userData.powered)mat.emissiveIntensity=powered?mat.userData.emission:0;if(mat.userData.shader)mat.userData.shader.uniforms.roomTime.value=time;}
    this.lights.children.forEach(light=>{if(light.userData.powered)light.visible=!!powered;});
    this.renderer.render(this.scene,this.camera);
  }
  project(point) {const q=new this.T.Vector3(...point).project(this.camera);return {x:(q.x*.5+.5)*this.canvas.clientWidth,y:(.5-q.y*.5)*this.canvas.clientHeight,visible:q.z>=-1&&q.z<=1&&Math.abs(q.x)<.97&&Math.abs(q.y)<.93};}
  redraw() {if(this.lastFrame)this.render(...this.lastFrame);}
  dispose() {this.canvas.removeEventListener('webglcontextrestored',this.restore);this.content.traverse(node=>node.geometry?.dispose());for(const mat of this.materials.values())mat.dispose();this.environment?.dispose();this.lights.traverse(node=>{node.shadow?.map?.dispose();node.dispose?.();});this.renderer.dispose();for(const texture of this.textures.values())texture.dispose();this.textures.clear();this.materials.clear();this.ranges=[];}
}
