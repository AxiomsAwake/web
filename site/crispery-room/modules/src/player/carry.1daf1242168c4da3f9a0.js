import {bindPointerGestures} from '../vendor/axioms/input/pointer-gestures.js';

// Item use is opt-in through the room-kit selection predicate. Dropping
// on an ordinary switch, drawer or passage must never operate it.
export function itemUse(when){
  if(!when)return false;
  return !!when.selected||(when.all||when.any||[]).some(itemUse);
}

// Keep native clicks, keyboard activation and horizontal bag scrolling.
// The painted copy has no hit area. Re-pick at release so a stale target
// or a cancelled drag can never spend an item.
export function carryItems({enabled,begin,locate,use}){
  let active=null;
  function clear(){
    const a=active;
    active=null;
    if(!a)return;
    cancelAnimationFrame(a.request);
    a.paint?.remove();
    a.button.classList.remove('carrying');
    return a;
  }
  function cancel(){
    if(!active)return;
    const {button,pointer,reset}=clear();
    // A cancelled pointer may never send a release to this button.
    reset();
    if(button.hasPointerCapture(pointer))button.releasePointerCapture(pointer);
  }
  addEventListener('blur',cancel);
  addEventListener('pointerdown',event=>{
    if(active&&event.pointerId!==active.pointer)cancel();
  },true);
  addEventListener('keydown',event=>{
    if(event.key==='Escape'&&active){
      cancel();
      event.preventDefault();
      event.stopPropagation();
    }
  },true);
  function draw(a){
    a.request=0;
    if(a!==active||!enabled())return cancel();
    if(!a.paint){
      begin();
      const paint=document.createElement('div');
      paint.className='carried-item';
      paint.setAttribute('aria-hidden','true');
      const art=a.button.querySelector('canvas');
      if(art){
        const face=art.cloneNode();
        face.getContext('2d').drawImage(art,0,0);
        paint.append(face);
      }
      a.label=document.createElement('span');
      paint.append(a.label);
      document.body.append(paint);
      a.paint=paint;
      a.button.classList.add('carrying');
    }
    const {paint,x,y}=a;
    const target=locate(a.item,x,y);
    paint.style.transform='translate('+x+'px,'+y+'px)';
    paint.style.setProperty('--shift',Math.max(105-x,Math.min(0,innerWidth-x-105))+'px');
    paint.classList.toggle('over-target',!!target);
    paint.classList.toggle('below',y<104);
    a.label.textContent=target?.label||a.button.textContent;
  }
  function bind(button,item){
    let block=false;
    button.addEventListener('click',e=>{
      if(block&&e.detail){e.preventDefault();e.stopImmediatePropagation();}
    },true);
    // Install the shared recognizer on this button, so it retains native
    // focus and captures only the pointer which pressed it.
    let stop;
    function listen(){
      stop=bindPointerGestures(button,{
        enabled,dragThreshold:8,stepThreshold:1,
        classify:()=> 'continuous',onStep(){},stepDelta:()=>0,
        pick:(x,y)=>({x,y}),onTap(){},
        onDrag:(_,dx,dy)=>{
          const a=active;
          if(a?.button!==button)return;
          block=true;a.dragged=true;
          a.x+=dx;a.y+=dy;
          if(!a.request)a.request=requestAnimationFrame(()=>draw(a));
        }
      });
    }
    button.addEventListener('pointerdown',e=>{
      if(active||!enabled()||e.button!==0)return;
      block=false;
      active={button,item,x:e.clientX,y:e.clientY,pointer:e.pointerId,reset:()=>{stop();listen();}};
    });
    listen();
    function finish(e){
      const a=active;
      if(!a||a.button!==button||a.pointer!==e.pointerId)return;
      clear();
      if(!a.dragged||e.type!=='pointerup'||!enabled())return;
      const target=locate(item,e.clientX,e.clientY);
      use(item,target);
    }
    for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,finish);
    button.addEventListener('touchend',event=>{
      if(block&&event.cancelable)event.preventDefault();
    },{passive:false});
  }
  return {bind,cancel};
}
