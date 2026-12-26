(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AxiomsAppearanceProfile=api;})(globalThis,function(){
'use strict';
const finite=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
const freeze=value=>Object.freeze({...value});
function appearance(value,THREE){
 if(!value||!Object.values(THREE).includes(value.toneMapping)||!Number.isInteger(value.toneMapping)||![THREE.SRGBColorSpace,THREE.LinearSRGBColorSpace].includes(value.outputColorSpace)||!finite(value.exposure,0,8))throw new TypeError('Invalid appearance recipe');
 // Only explicit renderer tone-mapping constants are accepted, not arbitrary THREE integers.
 const names=['NoToneMapping','LinearToneMapping','ReinhardToneMapping','CineonToneMapping','ACESFilmicToneMapping','AgXToneMapping','NeutralToneMapping','CustomToneMapping'];
 if(!names.some(name=>THREE[name]!==undefined&&THREE[name]===value.toneMapping))throw new TypeError('Unsupported tone mapping');
 return freeze({toneMapping:value.toneMapping,outputColorSpace:value.outputColorSpace,exposure:value.exposure});
}
function policy(value){
 if(!value||!finite(value.maxPixelRatio,.5,2)||typeof value.shadows!=='boolean'||!Number.isInteger(value.shadowMapSize)||value.shadowMapSize<128||value.shadowMapSize>4096||(value.shadowMapSize&(value.shadowMapSize-1))||!Number.isInteger(value.maxTextureSize)||value.maxTextureSize<1||value.maxTextureSize>8192||!finite(value.maxAnisotropy,1,16))throw new TypeError('Invalid resource policy');
 return freeze({maxPixelRatio:value.maxPixelRatio,shadows:value.shadows,shadowMapSize:value.shadowMapSize,maxTextureSize:value.maxTextureSize,maxAnisotropy:value.maxAnisotropy});
}
function create({THREE,renderer,shadowLights=[]}){
 if(!THREE||!renderer?.capabilities||typeof renderer.setPixelRatio!=='function'||!renderer.shadowMap)throw new TypeError('Renderer and THREE required');
 const caps=renderer.capabilities;
 if(!Number.isInteger(caps.maxTextureSize)||caps.maxTextureSize<1)throw new TypeError('Observed texture capability required');
 const anisotropy=caps.getMaxAnisotropy();
 if(!Number.isFinite(anisotropy)||anisotropy<0)throw new TypeError('Observed anisotropy capability required');
 const lights=[...shadowLights];
 if(lights.some(light=>typeof light?.shadow?.mapSize?.set!=='function'))throw new TypeError('Explicit shadow lights required');
 let current=null;
 function apply({recipe,resources,devicePixelRatio=1}){
  // Validate everything before touching renderer or owned shadow targets.
  const art=appearance(recipe,THREE),budget=policy(resources);
  if(!finite(devicePixelRatio,.1,16))throw new TypeError('Invalid device pixel ratio');
  const shadowSize=2**Math.floor(Math.log2(Math.min(budget.shadowMapSize,caps.maxTextureSize)));
  const effective=freeze({...budget,maxPixelRatio:Math.min(devicePixelRatio,budget.maxPixelRatio),shadowMapSize:shadowSize,maxTextureSize:Math.min(budget.maxTextureSize,caps.maxTextureSize),maxAnisotropy:Math.max(1,Math.min(budget.maxAnisotropy,anisotropy))});
  renderer.toneMapping=art.toneMapping;renderer.outputColorSpace=art.outputColorSpace;renderer.toneMappingExposure=art.exposure;
  renderer.setPixelRatio(effective.maxPixelRatio);renderer.shadowMap.enabled=effective.shadows;
  for(const light of lights){const shadow=light.shadow;if(shadow.mapSize.x!==shadowSize||shadow.mapSize.y!==shadowSize){shadow.mapSize.set(shadowSize,shadowSize);if(shadow.map){shadow.map.dispose();shadow.map=null;}}}
  current=Object.freeze({recipe:art,resources:budget,effective});return current;
 }
 function prepareTexture(texture){
  if(!current)throw new Error('Apply a valid profile before preparing textures');
  const image=texture?.image,limit=current.effective.maxTextureSize;
  if(!image||!Number.isInteger(image.width)||!Number.isInteger(image.height)||image.width<1||image.height<1||image.width>limit||image.height>limit)throw new RangeError('Texture exceeds target budget; prepare a bounded derivative before upload');
  texture.anisotropy=current.effective.maxAnisotropy;texture.needsUpdate=true;return texture;
 }
 return Object.freeze({apply,prepareTexture,get current(){return current;}});
}
/** Bounded frame windows, asymmetric hysteresis and cooldown; no timers or game callbacks. */
function createAdaptive({profiles,initial=0,windowSize=60,cooldownWindows=3,slowMs=40,fastMs=24}={}){
 if(!Array.isArray(profiles)||!profiles.length||profiles.length>8||!Number.isInteger(initial)||initial<0||initial>=profiles.length||!Number.isInteger(windowSize)||windowSize<2||windowSize>240||!Number.isInteger(cooldownWindows)||cooldownWindows<1||cooldownWindows>60||!finite(fastMs,1,1000)||!finite(slowMs,fastMs+1,2000))throw new TypeError('Invalid adaptive policy');
 const levels=profiles.map(policy);let index=initial,manual=false,count=0,total=0,cooldown=0;
 function select(value){if(value===null){manual=false;count=total=0;cooldown=cooldownWindows;}else{if(!Number.isInteger(value)||value<0||value>=levels.length)throw new TypeError('Invalid manual profile');index=value;manual=true;count=total=0;}return levels[index];}
 function sample(ms){if(!finite(ms,.01,1000))return levels[index];if(manual)return levels[index];total+=ms;if(++count<windowSize)return levels[index];const mean=total/count;count=total=0;if(cooldown>0){cooldown--;return levels[index];}const next=mean>slowMs?Math.max(0,index-1):mean<fastMs?Math.min(levels.length-1,index+1):index;if(next!==index){index=next;cooldown=cooldownWindows;}return levels[index];}
 return Object.freeze({sample,select,get current(){return levels[index];},get manual(){return manual;}});
}
return{create,createAdaptive,validatePolicy:policy};
});
