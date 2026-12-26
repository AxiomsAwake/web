// Small seamless neutral swatches. Grain follows the long axis of a board.
// The paint colour and lighting remain independent of the finish.
function noise(x,y,mask) {
  let n=Math.imul(x&mask,1274126177)^Math.imul(y&mask,1327217885);
  n=Math.imul(n^(n>>>15),2246822519);
  return ((n^(n>>>13))>>>0)/4294967296-.5;
}
function cloud(x,y,scale){
  const a=x*scale,b=y*scale,i=Math.floor(a),j=Math.floor(b);
  const s=a-i,t=b-j,m=scale-1;
  return (noise(i,j,m)*(1-s)+noise(i+1,j,m)*s)*(1-t)+
    (noise(i,j+1,m)*(1-s)+noise(i+1,j+1,m)*s)*t;
}
export function surfaceSwatch(T,finish) {
  const size=256,pixels=new Uint8Array(size*size*4);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=i/size,y=j/size,tau=2*Math.PI;
    const coarse=cloud(x,y,4),soft=cloud(x,y,16),speck=noise(i,j,size-1);
    let value=237+15*coarse+10*soft+16*speck;
    if(finish==='wood'){
      const row=y+.013*Math.sin(tau*x+.58*Math.sin(tau*y))+.007*soft;
      const vein=Math.sin(row*tau*19+2.1*Math.sin(row*tau*7)+.85*coarse);
      const fine=cloud(x*.125,row,256);
      value=225+16*coarse+13*vein+9*Math.sin(62*tau*row)+30*fine+9*speck;
    }else if(finish==='stone'){
      const mineral=Math.sin((x-y+coarse*.44+soft*.21)*tau*4);
      value=225+33*coarse+22*soft+39*speck+17*Math.max(0,mineral)**12;
    }else if(finish==='metal'){
      value=233+26*noise(25,j,255)+14*speck;
    }else if(finish==='weave'){
      value=220+12*(i%2+j%2)+12*Math.sin(tau*(i-j)*.125)+30*speck;
    }
    const k=(i+j*size)*4;
    pixels[k]=pixels[k+1]=pixels[k+2]=Math.min(255,value);
    if(finish==='tile'){
      // Honed limestone with small diagonally set bottle-green cabochons.
      const u=Math.min(x,1-x),v=Math.min(y,1-y);
      const grout=u+v>.143?Math.min(u,v):Math.abs(u+v-.129)*.707;
      const stone=177+32*coarse+21*soft+34*speck;
      const a=grout<.006?68+19*speck:grout<.011?221:stone;
      const inlay=u+v<.119;
      pixels[k]=inlay?a*.135:a;
      pixels[k+1]=inlay?a*.41:a;
      pixels[k+2]=inlay?a*.45:a;
    }
    pixels[k+3]=255;
  }
  const t=new T.DataTexture(pixels,size,size);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.magFilter=T.LinearFilter;
  t.minFilter=T.LinearMipmapLinearFilter;
  t.generateMipmaps=true;
  t.needsUpdate=true;
  return t;
}
export function finishFor(node) {
  if(node.print)return null;
  if(node.fabric)return 'weave';
  // The moving pull and its fasteners share the door's vertex colours.
  // A brushed grain is still used on broad panels and stationary fittings.
  if(node.material==='metal'&&node.motion&&node.size.filter(d=>d<.04).length>=2)return null;
  if(node.finish==='brushed'||node.material==='metal')return 'metal';
  if(node.material==='stone')return 'stone';
  if(node.material==='tile')return 'tile';
  if(node.material==='wood')return 'wood';
  if(node.type==='box'&&Math.max(...node.size)>1.6)return 'plaster';
  return null;
}
