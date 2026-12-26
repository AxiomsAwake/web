// The walk controls share the keyboard movement loop. A tap still takes
// one step. Holding has no independent interval which can outlive the press.
export function walkingControls({walk,turn,wake=()=>{}}){
  const el=id=>document.getElementById(id);
  const toggle=el('walk-mode');
  let held=null,skipClick=null;
  function clear(){held=null;skipClick=null;}
  function reset(){
    clear();
    if(!toggle)return;
    document.body.classList.remove('walking');
    toggle.textContent='Walk';
    toggle.setAttribute('aria-expanded','false');
  }
  if(toggle)toggle.onclick=()=>{
    if(document.body.classList.contains('walking')){reset();return;}
    document.body.classList.add('walking');
    toggle.textContent='Views';
    toggle.setAttribute('aria-expanded','true');
  };
  function bind(id,key,step){
    const b=el(id);
    b.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      held={id,key,pointer:e.pointerId,start:performance.now(),active:false};
      skipClick=null;
      b.setPointerCapture(e.pointerId);
      wake();
    };
    function release(e){
      if(!held||held.pointer!==e.pointerId||held.id!==id)return;
      if(held.active)skipClick=id;
      held=null;
    }
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=release;
    b.onclick=e=>{
      if(e.detail===0||skipClick!==id)step();
      skipClick=null;
    };
  }
  bind('walk-forward','w',()=>walk(.35));
  bind('walk-back','s',()=>walk(-.35));
  bind('turn-left','arrowleft',()=>turn(-Math.PI/4));
  bind('turn-right','arrowright',()=>turn(Math.PI/4));
  addEventListener('blur',clear);
  document.addEventListener('visibilitychange',clear);
  function pressing(now){
    if(!held||now-held.start<185)return null;
    held.active=true;
    return held.key;
  }
  return {pressing,reset,clear,down:()=>!!held};
}
