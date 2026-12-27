import {finishLight} from './afternoon.js';

// A bounded atlas of irradiance patches for the large flat faces. Narrow
// mouldings, small props and curved surfaces receive light at their vertices.
const fullSide=1024,range=3.4;
export const lightIntensity=Math.PI*range;
// Inside the white corner texel for both sizes (clamp-to-edge).
export const constantUV=.5/fullSide;
// Roll sunlit enamel and plaster off into the highlights before byte
// conversion. The curve joins the linear range with slope one and spends
// no fragment-shader work on either graphics backend.
export function highlight(energy,pigment){
  const x=energy*pigment;
  if(x<=.68)return energy;
  return (.68+.32*(x-.68)/(x-.36))/pigment;
}
export function sunAtlas(meshes,nodes,illuminate,paint,compact=false){
  return finishLight(atlasSteps(meshes,nodes,illuminate,paint,compact));
}
export const atlasSteps=function* (meshes,nodes,illuminate,paint,compact=false){
  // Keep all faces and contact shadows. A modest device can sample the
  // smooth lighting at a lower density without shrinking any clue artwork.
  const side=compact?640:fullSide;
  const rects=[],map=new Map();
  for(const {name,data} of meshes){
    const n=nodes.get(name);
    if(n.type!=='box'||n.lit||n.glow)continue;
    for(let i=0;i<data.length;i+=60){
      const dx=data[i+10]-data[i],dy=data[i+11]-data[i+1],dz=data[i+12]-data[i+2];
      const ex=data[i+50]-data[i],ey=data[i+51]-data[i+1],ez=data[i+52]-data[i+2];
      const u=Math.hypot(dx,dy,dz),v=Math.hypot(ex,ey,ez);
      if(u*v<.028||Math.min(u,v)<.055)continue;
      if(n.envelope&&(data[i]*data[i+3]+(data[i+1]-1.6)*data[i+4]+data[i+2]*data[i+5])>=0)continue;
      rects.push({name,i,data,u,v,dx,dy,dz,ex,ey,ez});
    }
  }
  rects.sort((a,b)=>b.v-a.v);
  function place(rate){
    let x=0,y=1,line=0;
    for(const f of rects){
      f.w=1+Math.ceil(Math.min(384,f.u*rate));
      f.h=1+Math.ceil(Math.min(384,f.v*rate));
      if(x+f.w>side){y+=line;x=0;line=0;}
      if(y+f.h>side)return false;
      f.x=x;f.y=y;
      x+=f.w;line=Math.max(line,f.h);
    }
    return true;
  }
  // Lower texel density on unusually dense imported packs. Never allocate a
  // second atlas, and fall back to vertex lighting below four texels/metre.
  let density=56*side/fullSide;
  while(!place(density)){
    density*=.86;
    if(density<4){rects.length=0;break;}
  }
  const pixels=new Uint8Array(side*side*4);
  pixels.fill(Math.round(255/range),0,4);
  let quota=0;
  for(const f of rects){
    const {i,data:d,dx,dy,dz,ex,ey,ez,x,y,w,h}=f;
    const pigment=paint?.(nodes.get(f.name))||[0,0,0];
    for(let row=0;row<h;row++){
      quota+=w;
      if(quota>=4096){yield;quota=0;}
      const v=(row+.35)/(h-.3);
      for(let col=0;col<w;col++){
        const u=(col+.35)/(w-.3);
        const rgb=illuminate(d[i]+dx*u+ex*v,d[i+1]+dy*u+ey*v,d[i+2]+dz*u+ez*v,d[i+3],d[i+4],d[i+5]);
        const k=4*((y+row)*side+x+col);
        for(let c=0;c<3;c++)pixels[k+c]=Math.min(255,Math.round(highlight(rgb[c],pigment[c])*(255/range)));
        pixels[k+3]=255;
      }
    }
    // Keep neighbouring rectangles out of the penumbra. One separable
    // tent filter takes the steps out of the coarse ambient volume.
    for(const stride of [4,4*side]){
      if(w*h>32768)yield;
      const length=stride===4?w:h,lines=stride===4?h:w;
      for(let line=0;line<lines;line++)for(let c=0;c<3;c++){
        let j=4*(y*side+x)+(stride===4?4*side:4)*line+c;
        let last=pixels[j];
        for(let k=1;k<length-1;k++){
          j+=stride;
          const v=pixels[j];
          pixels[j]=(last+v*2+pixels[j+stride]+2)>>2;
          last=v;
        }
      }
    }
    const u0=(x+.5)/side,v0=(y+.5)/side,u1=(x+w-.5)/side,v1=(y+h-.5)/side;
    if(!map.has(f.name))map.set(f.name,[]);
    map.get(f.name)[i/60]=[u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1];
  }
  return {pixels,map,density};
};

export function lightTexture(T,pixels){
  const side=Math.sqrt(pixels.length/4);
  const texture=new T.DataTexture(pixels,side,side);
  texture.magFilter=texture.minFilter=T.LinearFilter;
  texture.channel=1;texture.needsUpdate=true;
  return texture;
}
