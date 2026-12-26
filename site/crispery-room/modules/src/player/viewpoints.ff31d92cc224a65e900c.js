import {V} from '../engine.js';
import {walkable} from '../core/scene.js';
import {button} from './panels.js';

// Fit a useful horizontal field on narrow phones. The renderer, ray picking
// and guide placement all use this same field of view.
export function fieldOfView(width,height,illustrated=false,zoom=1){
  // In short landscape views the bag and the view strip occupy much
  // more of the picture. Leave the handles at the bottom in reach.
  const allowance=illustrated&&width>height?Math.min(1.25,1+(450-height)/480):1;
  const framing=Math.min(2.26,Math.max(1,allowance,.95*height/width));
  return 2*Math.atan(Math.tan(33*Math.PI/180)*framing/zoom);
}

export function viewButtons(room,move){
  const strip=document.getElementById('view-points'),home=document.getElementById('home-view');
  strip.replaceChildren(home);strip.scrollLeft=0;
  const views=[{title:'Overview',eye:room.spawn,target:room.target},...(room.views||[]).filter(v=>walkable(room,v.eye))];
  let current;
  function active(index){
    if(current===index)return;
    current=index;
    for(const [i,b] of [...strip.children].entries())b.setAttribute('aria-pressed',String(index===i));
  }
  function recall(eye,forward){
    active(views.findIndex(v=>v.eye.every((n,i)=>Math.abs(eye[i]-n)<1e-5)&&
      V.dot(forward,V.unit(V.sub(v.target,v.eye)))>.999999));
  }
  function visit(index){
    const v=views[index];
    if(!v)return;
    move(v.eye,v.target);active(index);
  }
  home.onclick=()=>visit(0);
  home.title='Overview (0)';
  for(const [i,v] of views.slice(1).entries()){
    const b=button(strip,v.title,()=>visit(i+1),{className:'view-point'});
    b.setAttribute('aria-label','View '+v.title);
    if(i<9)b.title=v.title+' ('+(i+1)+')';
  }
  // Aim from an authored, clear spot. The player still has to use the door.
  function face(control,physical,poses,enabled){
    const point=physical.position(control,poses);
    const from=views.find(v=>physical.pick(v.eye,V.unit(V.sub(point,v.eye)),poses,enabled)?.id===control.id);
    if(!from)return false;
    move(from.eye,point);active(-1);return true;
  }
  return {visit,active,face,recall,help:()=>views[current]?.help};
}

export function focusNext(elements,reverse=false){
  const list=Array.from(elements);
  if(!list.length)return false;
  const index=list.indexOf(document.activeElement);
  const next=index<0?(reverse?list.length-1:0):(index+(reverse?-1:1)+list.length)%list.length;
  list[next].focus();
  return true;
}

// Keep guides on the actual moving model. Recheck each line of sight on
// activation too, so a stale keyboard focus can never be used through a door.
export function guideLayer({pick,activate,describe,readout}){
  const root=document.getElementById('guide-layer');
  const toggle=document.getElementById('pack-guides');
  let active=false;
  const buttons=new Map(),captions=new Map();
  const fallback=document.getElementById('scene');
  function clear(){buttons.clear();captions.clear();root.replaceChildren();}
  function update(controls,project,choices=null){
    const seen=new Set(),used=new Set();
    const compatibility=fallback.dataset.plain==='true';
    for(const c of controls){
      const title=c.caption||(compatibility&&c.kind==='portal'?c.label:'');
      if(!title&&!active)continue;
      const q=project(c);
      if(!q.visible||pick(q.x,q.y)?.id!==c.id)continue;
      if(title){
        let tag=captions.get(c.id);
        if(!tag){
          tag=document.createElement('span');tag.className='object-label';
          tag.textContent=title;root.append(tag);captions.set(c.id,tag);
        }
        tag.style.left=q.x+'px';tag.style.top=q.y+'px';used.add(c.id);
      }
      if(!active)continue;
      let b=buttons.get(c.id);
      if(!b){
        b=button(root,'',()=>{
          const point=project(c);
          if(point.visible&&pick(point.x,point.y)?.id===c.id)activate(c);
        },{className:'room-guide'});
        b.onfocus=b.onmouseenter=()=>readout(c);
        b.onblur=b.onmouseleave=()=>readout(null);
        buttons.set(c.id,b);
      }
      const label=describe(c);
      b.setAttribute('aria-label',label);
      b.style.left=q.x+'px';b.style.top=q.y+'px';
      if(choices)choices.push({button:b,distance:Math.hypot(q.x-innerWidth/2,q.y-innerHeight/2)});
      if(b===document.activeElement&&b.matches(':focus-visible'))readout(c);
      seen.add(c.id);
    }
    for(const [id,tag] of captions)if(!used.has(id)){tag.remove();captions.delete(id);}
    for(const [id,b] of buttons)if(!seen.has(id)){b.remove();buttons.delete(id);}
  }
  function switchMode(){
    active=!active;
    toggle.setAttribute('aria-pressed',String(active));
    if(!active)clear();
    return active;
  }
  function focus(controls,project,reverse){
    if(!active)switchMode();
    // Start near the reticle, so a close-up's subject comes before distant
    // handles. Unrelated fixtures can be authored in any order.
    const choices=[];
    update(controls,project,choices);
    choices.sort((a,b)=>a.distance-b.distance);
    return focusNext(choices.map(c=>c.button),reverse);
  }
  return {clear,update,switchMode,focus};
}
