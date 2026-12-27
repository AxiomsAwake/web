import {paper} from '../rendering/illustrations.js';

// Small painted silhouettes. The visible name is also the accessible label.
const art=new WeakMap();
export function icon(id,size=92,examine){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');ctx.scale(size/100,size/100);
  const {path,rect,citrus,leaf,ellipse,dot,swallow}=paper(ctx);
  const pale='#fff0c4',blue='#5bbed0',teal='#153e39',gold='#ffbe4d',rust='#af4521';
  if(id==='stencil'){
    path('M7 20H81L94 33V82H7Z','#2a6862',pale,4);
    const rows=examine?.split('-')[1]||'120';
    for(let i=0;i<3;i++){
      const x=24+26*i,y=37+14*Number(rows[i]);
      dot(x,y,10,gold);dot(x,y,7,teal);
    }
  }else if(id==='card'){
    path('M5 21H95V81H5Z',pale,gold,3);
    rect(12,28,76,46,teal);swallow(50,52,37,gold);
  }else if(id==='small-key'){
    path('M25 76L79 22M72 29L86 44M60 41L70 51',null,gold,10);
    dot(26,74,22,gold);dot(26,74,17,'#65b79a');dot(26,74,9,teal);
  }else if(id==='jug'||id==='water'){
    path('M62 38C111 21 85 81 61 71',null,blue,8);
    path('M14 23H65L70 80Q50 91 22 80L27 37Z','#3392b5',pale,3.5);
    path('M27 38H63L68 78Q48 87 24 78Z',id==='water'?'#7cd9e3':blue);
    path('M33 49L30 71',null,pale,4);
    path('M24 28Q45 32 61 27',null,teal,3);
    if(id==='water')path('M51 42C45 55 28 68 49 75Q69 70 51 42',pale);
  }else if(id==='flour'){
    path('M26 27L20 13H70L65 28L81 80Q46 97 14 79L22 40Z',pale,'#bb8145',4);
    path('M22 27H70',null,rust,7);
    path('M44 77Q49 60 58 38',null,rust,3);
    for(let i=0;i<3;i++){leaf(51-i*3,56+i*8,19,-2.01,rust);leaf(51-i*3,56+i*8,17,-.45,rust);}
  }else if(id==='whisk'){
    path('M21 82L43 54',null,pale,13);
    path('M21 82L43 54',null,'#ae5734',8);
    for(const r of [7,16,23]){ellipse(61,36,r,30,'#f1ca7d',.71);ellipse(61,36,r-3,27,teal,.71);}
    ellipse(61,36,4,28,gold,.71);
  }else if(id==='orange'||id==='tag'){
    if(id==='tag'){rect(13,24,72,63,gold);dot(49,20,15,gold);dot(49,21,8,teal);}
    citrus(48,60,id==='tag'?21:33);
    leaf(47,32,37,-.32,id==='tag'?teal:'#8eae54',true);
  }else if(id==='dairy'){
    ellipse(35,43,23,33,pale,-.17);ellipse(29,35,6,13,'#fff9dc',.3);
    path('M13 59L33 47H90L74 59Z','#ffe999');rect(13,59,61,24,gold);
    path('M74 59L90 47V71L74 83Z','#e79d39');
  }else if(id==='tin'||id==='cake'){
    const baked=id==='cake';
    ellipse(50,75,45,10,pale);
    rect(11,41,78,25,baked?rust:'#577780');ellipse(50,66,39,12,baked?rust:'#577780');
    if(baked)ellipse(50,57,39,9,pale);
    rect(11,38,78,18,baked?'#e98c2a':'#8aa2a2');
    ellipse(50,38,39,12,pale);ellipse(50,38,34,9,baked?gold:'#e9a449');
    if(baked){citrus(47,26,13);leaf(46,16,26,-.3,teal);}
  }else if(id==='key'){
    path('M34 68L76 25M71 31L85 45M63 42L72 53',null,gold,10);
    dot(28,71,23,gold);dot(28,71,20,pale);swallow(31,72,36,teal);
  }else return null;
  return canvas;
}

// Anchor the pickup to the actual hit in the room. Animate a paint-only
// copy, leaving the button at its final position and immediately usable.
export function collectItem(bag,id,from,reduced){
  const slot=[...bag.children].find(child=>child.dataset.item===id);
  if(!slot)return;
  if(bag.scrollWidth>bag.clientWidth)slot.scrollIntoView({inline:'nearest',block:'nearest'});
  if(reduced||!from?.visible)return;
  const art=slot.querySelector('canvas');
  if(!art||!art.animate)return;
  const box=art.getBoundingClientRect();
  if(!box.width)return;
  const x=box.x+box.width/2,y=box.y+box.height/2;
  const chip=art.cloneNode();
  chip.className='collected-item';
  chip.getContext('2d').drawImage(art,0,0);
  const path=(x,y,size,turn)=>'translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+turn+'deg) scale('+size/56+')';
  document.body.append(chip);
  const flight=chip.animate([
    {transform:path(from.x,from.y,32,-8),opacity:.25},
    {transform:path(from.x,Math.max(44,from.y-34),57,5),opacity:1,offset:.25},
    {transform:path(x,y,box.width,0),opacity:.7}
  ],{duration:370,easing:'cubic-bezier(.3,.04,.32,1)'});
  flight.onfinish=flight.oncancel=()=>chip.remove();
}

export function bagIcon(item){
  if(!item?.icon)return null;
  if(!art.has(item)){
    const drawing=icon(item.icon,92,item.examine);
    if(!drawing)return null;
    art.set(item,drawing);
  }
  const canvas=art.get(item);
  canvas.setAttribute('aria-hidden','true');
  return canvas;
}
