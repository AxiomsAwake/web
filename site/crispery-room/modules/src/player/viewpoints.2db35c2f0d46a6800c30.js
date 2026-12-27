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

export function viewButtons(room,move,onChange=()=>{},allowed=()=>true){
  const strip=document.getElementById('view-points'),home=document.getElementById('home-view');
  strip.replaceChildren(home);strip.scrollLeft=0;
  const views=[{title:'Overview',eye:room.spawn,target:room.target},...(room.views||[]).filter(v=>walkable(room,v.eye))];
  const close=new Map();
  for(const [index,v] of views.entries())for(const surface of v.surfaces||[])close.set(surface,index);
  let current,panorama=null;
  function active(index){
    onChange(index);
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
    if(!v||!allowed(v.after))return;
    if(index===0)panorama=null;
    move(v.eye,v.target);active(index);
  }
  home.onclick=()=>visit(0);
  home.title='Overview (0)';
  home.setAttribute('aria-keyshortcuts','0');
  for(const [i,v] of views.slice(1).entries()){
    const b=button(strip,v.title,()=>visit(i+1),{className:'view-point'});
    b.setAttribute('aria-label','View '+v.title);
    if(i<9){
      b.title=v.title+' ('+(i+1)+')';
      b.setAttribute('aria-keyshortcuts',String(i+1));
    }
  }
  // Aim from an authored, clear spot. The player still has to use the door.
  function face(control,physical,poses,enabled){
    const point=physical.position(control,poses);
    const alignment=v=>V.dot(V.unit(V.sub(point,v.eye)),V.unit(V.sub(v.target,v.eye)));
    const from=views.filter(v=>allowed(v.after)).sort((a,b)=>alignment(b)-alignment(a)).find(v=>
      physical.pick(v.eye,V.unit(V.sub(point,v.eye)),poses,enabled)?.id===control.id);
    if(!from)return false;
    move(from.eye,point);active(from===views[0]?-1:views.indexOf(from));return true;
  }
  const show=title=>visit(views.findIndex(v=>v.title===title));
  function near(surface){
    const index=close.get(surface);
    return index&&index!==current&&allowed(views[index].after)?{kind:'view',index,label:'Look closer'}:null;
  }
  function wide(v){
    if(!v)return visit(0);
    panorama=v;
    move(v.eye,v.target);active(-1);
  }
  function back(){
    if(current===-1||!panorama)return visit(0);
    wide(panorama);
  }
  function refresh(){
    let max=0;
    for(let i=1;i<views.length;i++){
      const visible=allowed(views[i].after);
      strip.children[i].hidden=!visible;
      if(visible)max=i;
    }
    return Math.min(9,max);
  }
  return {visit,show,active,face,recall,near,wide,back,refresh,
    title:()=>current===0?'':views[current]?.title??null,help:()=>views[current]?.help};
}

export function focusNext(elements,reverse=false,reveal){
  const list=Array.from(elements);
  if(!list.length)return false;
  const index=list.indexOf(document.activeElement);
  const next=index<0?(reverse?list.length-1:0):(index+(reverse?-1:1)+list.length)%list.length;
  reveal?.(list[next]);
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
      const guide=active||choices||buttons.get(c.id)===document.activeElement;
      if(!title&&!guide)continue;
      const q=project(c);
      if(!q.visible||pick(q.x,q.y)?.id!==c.id)continue;
      const use=()=>{
        const point=project(c);
        if(point.visible&&pick(point.x,point.y)?.id===c.id)activate(c);
      };
      if(title){
        // A printed weight below its cup is a second way to touch the
        // cup. Recheck the real projected centre, including after swaps.
        const key=c.mesh+'|'+title;
        let tag=captions.get(key);
        if(!tag){
          tag=button(root,title,use,{className:'object-label'});
          captions.set(key,tag);
        }
        tag.onclick=use;tag.title=describe(c);
        if(c.pressed!==undefined)tag.setAttribute('aria-pressed',String(c.pressed));
        tag.setAttribute('aria-label',describe(c));
        tag.style.left=q.x+'px';tag.style.top=q.y+'px';used.add(key);
      }
      if(!guide)continue;
      let b=buttons.get(c.id);
      if(!b){
        b=button(root,'',use,{className:'room-guide'});
        b.onfocus=b.onmouseenter=()=>readout(c);
        b.onblur=()=>{if(!active)b.hidden=true;readout(null);};
        b.onmouseleave=()=>{if(b!==document.activeElement)readout(null);};
        buttons.set(c.id,b);
      }
      const label=describe(c);
      b.hidden=!active&&b!==document.activeElement;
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
    // F can visit one object without turning on every gold marker. Only
    // an explicit request for Guides should cover the room in targets.
    const choices=[];
    update(controls,project,choices);
    choices.sort((a,b)=>a.distance-b.distance);
    return focusNext(choices.map(c=>c.button),reverse,b=>{b.hidden=false;});
  }
  return {clear,update,switchMode,focus};
}
