export const DEFAULT_QUALITY = 'balanced';

export function modestDevice(device=globalThis.navigator){
  return device?.hardwareConcurrency<=4||device?.deviceMemory<=4;
}

// Multi-sampling is fixed at context creation. Respect an explicit
// high-detail preference the next time a room player starts.
export function lightContext(){
  if(!modestDevice())return false;
  try{
    const preference=localStorage.getItem('escape-room:graphics-quality');
    if(['balanced','high','ultra'].includes(preference))return false;
  }catch{}
  return true;
}

export const QUALITY_PROFILES = Object.freeze({
  compact: Object.freeze({label:'Compact',shadows:false,scale:.45,maxDevicePixelRatio:.75,maxPixels:200000}),
  economy: Object.freeze({label:'Economy',shadows:false,scale:.8,maxDevicePixelRatio:1,maxPixels:1000000}),
  balanced: Object.freeze({label:'Balanced',shadows:true,scale:1,maxDevicePixelRatio:1.7,maxPixels:2500000}),
  high: Object.freeze({label:'High',shadows:true,scale:1.25,maxDevicePixelRatio:2,maxPixels:4500000}),
  ultra: Object.freeze({label:'Ultra',shadows:true,scale:1.5,maxDevicePixelRatio:3,maxPixels:8400000})
});

export const SCENE_CACHE_BUDGET = Object.freeze({rooms:3,bytes:16*1024*1024});

const artifact = Object.freeze({
  generator:'The Crispery Room — original procedural reconstruction',
  copyright:'Private project. Photo-derived dimensions are design assumptions.',
  materialName:'Kitchen surfaces',
  nodeExtras:Object.freeze({units:'metres',reconstruction:'approximate; not a survey'})
});

export const GLB_EXPORT_PROFILES = Object.freeze({
  furnished:Object.freeze({layers:Object.freeze(['shell','fixture']),artifact}),
  architecture:Object.freeze({layers:Object.freeze(['shell']),artifact})
});
