// Magnification changes the camera lens, so it never moves the player
// through furniture or extends a hand's reach. Keep the gesture reserved
// until both fingers lift, even if just one moved during the pinch.
export function inspection(canvas,button,onChange,host=window){
  const contacts=new Map();
  let zoom=1,pinch=null;
  function set(value){
    const next=value<1.02?1:Math.min(2.5,value);
    if(!Number.isFinite(next)||zoom===next)return;
    zoom=next;
    button.hidden=zoom===1;
    button.textContent=zoom.toFixed(1)+'× · Reset';
    onChange(zoom);
  }
  function distance(){
    const [a,b]=contacts.values();
    return Math.hypot(b.x-a.x,b.y-a.y);
  }
  function point(e){return {x:e.clientX,y:e.clientY};}
  canvas.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch')return;
    contacts.set(e.pointerId,point(e));
    if(contacts.size===2){
      pinch={span:Math.max(12,distance()),zoom};
      canvas.setPointerCapture?.(e.pointerId);
    }
  });
  host.addEventListener('pointermove',e=>{
    if(!contacts.has(e.pointerId))return;
    contacts.set(e.pointerId,point(e));
    if(pinch&&contacts.size===2)set(pinch.zoom*distance()/pinch.span);
  });
  // Window listeners run after the canvas gesture recognizer. Its pending
  // tap must still see the pinch on the very last pointerup.
  function release(e){
    contacts.delete(e.pointerId);
    if(!contacts.size)pinch=null;
  }
  function clear(){contacts.clear();pinch=null;}
  host.addEventListener('pointerup',release);
  host.addEventListener('pointercancel',release);
  host.addEventListener('blur',clear);
  host.document.addEventListener('visibilitychange',clear);
  canvas.addEventListener('wheel',e=>{
    // Leave browser page magnification shortcuts alone.
    if(e.ctrlKey||e.metaKey||!e.deltaY)return;
    e.preventDefault();
    const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?240:1);
    set(zoom*Math.exp(-Math.max(-220,Math.min(220,pixels))*.002));
  },{passive:false});
  const reset=()=>set(1);
  tapButton(button,reset,()=>!contacts.size&&!pinch);
  return {reset,blocked:()=>!!pinch,step:direction=>set(zoom+direction*.25)};
}

// After dragging an item or pinching the scene, a real touch may arrive
// without a compatibility click. Handle it once and retain native keys.
export function tapButton(button,activate,enabled=()=>true){
  let press;
  button.ontouchstart=e=>{
    press=e.touches.length===1&&enabled()?e.touches[0]:null;
  };
  button.ontouchmove=e=>{
    const p=e.touches[0];
    if(press&&(!p||e.touches.length!==1||Math.hypot(p.clientX-press.clientX,p.clientY-press.clientY)>10))press=null;
  };
  button.ontouchcancel=()=>{press=null;};
  button.ontouchend=e=>{
    const start=press,end=e.changedTouches[0];
    press=null;
    if(!start||!end||e.touches.length||start.identifier!==end.identifier||!enabled())return;
    if(Math.hypot(start.clientX-end.clientX,start.clientY-end.clientY)>10)return;
    const box=button.getBoundingClientRect();
    if(end.clientX<box.left||end.clientY<box.top||end.clientX>box.right||end.clientY>box.bottom)return;
    e.preventDefault();
    activate();
  };
  button.onclick=activate;
}
