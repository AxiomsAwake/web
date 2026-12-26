/** One-pointer lifecycle for mouse/touch/pen. Gesture meaning and thresholds belong to the consumer. */
export function bindPointerGestures(canvas,{pick,enabled=()=>true,dragThreshold,classify,stepThreshold,stepDelta,onTap,onDrag,onStep,onHover=()=>{}}) {
  if(!canvas?.addEventListener||!canvas?.removeEventListener||typeof pick!=='function'||typeof enabled!=='function'||typeof classify!=='function'||typeof stepDelta!=='function'||typeof onTap!=='function'||typeof onDrag!=='function'||typeof onStep!=='function'||typeof onHover!=='function'||!Number.isFinite(dragThreshold)||dragThreshold<0||!Number.isFinite(stepThreshold)||stepThreshold<=0)throw new TypeError('Explicit pointer recognizer policy is required.');
  let gesture=null;
  const release=g=>{try{canvas.releasePointerCapture?.(g.id);}catch{}};
  const clear=(e,releaseCapture=true)=>{if(!gesture||(e&&gesture.id!==e.pointerId))return null;const g=gesture;gesture=null;if(releaseCapture)release(g);return g;};
  const down=e=>{if(gesture||!enabled()||e.button>0)return;canvas.focus();const control=pick(e.clientX,e.clientY);gesture={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,moved:false,control,delta:0};canvas.setPointerCapture(e.pointerId);};
  const move=e=>{
    if(!gesture){if(enabled())onHover(pick(e.clientX,e.clientY));return;}
    if(gesture.id!==e.pointerId)return;
    if(!enabled()){clear(e);return;}
    const dx=e.clientX-gesture.lx,dy=e.clientY-gesture.ly;
    gesture.moved ||= Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>dragThreshold;
    if(gesture.moved) {
      const kind=classify(gesture.control);
      if(kind==='stepped') {gesture.delta+=stepDelta(dx,dy);while(Math.abs(gesture.delta)>=stepThreshold){const step=Math.sign(gesture.delta);onStep(gesture.control,step);gesture.delta-=step*stepThreshold;if(!enabled()){clear(e);return;}}}
      else if(kind==='continuous'){onDrag(gesture.control,dx,dy);if(!enabled()){clear(e);return;}}
      else throw new Error('Unknown pointer gesture kind.');
      gesture.lx=e.clientX;gesture.ly=e.clientY;
    }
  };
  const up=e=>{if(!gesture||gesture.id!==e.pointerId)return;if(!enabled()){clear(e);return;}const g=clear(e);if(!g.moved&&g.control)onTap(g.control);};
  const cancel=e=>{clear(e,e.type!=='lostpointercapture');};
  const listeners=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',cancel],['lostpointercapture',cancel]];
  for(const [name,fn] of listeners)canvas.addEventListener(name,fn);
  return ()=>{clear();for(const [name,fn] of listeners)canvas.removeEventListener(name,fn);};
}
