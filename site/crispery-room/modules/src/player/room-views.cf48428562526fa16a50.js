import {travel} from '../core/travel.js';

// A short approach should show what we walked up to. Cut directly between
// distant views, across furniture and on reversals. Never pass through props.
export function approach(motion,room,start,end){
  const dx=end.yaw-start.yaw;
  const yaw=Math.atan2(Math.sin(dx),Math.cos(dx));
  const delta=end.eye.map((v,i)=>v-start.eye[i]);
  const distance=Math.hypot(...delta),pitch=end.pitch-start.pitch;
  const arc=distance<.01?1.66:1.14;
  if(distance>2.35||Math.hypot(pitch,yaw)>arc||distance+Math.abs(yaw)+Math.abs(pitch)<.012)return null;
  const point=f=>delta.map((v,i)=>start.eye[i]+f*v);
  if(travel.move(room,start.eye,[delta[0],0,delta[2]],{actor:travel.camera,slide:false}).blocked)return null;
  let speed=0,t=0,time=0;
  return elapsed=>{
    time+=elapsed;
    const sample=motion.plan({speed,lag:1-t,dt:Math.min(elapsed,.05),maxSpeed:5.9,maxAccel:53,maxBrake:52});
    speed=sample.nextSpeed;
    t=Math.min(1,t+sample.distance);
    if(time>.34||t>=.9999)return null;
    return {eye:point(t),yaw:start.yaw+yaw*t,pitch:start.pitch+pitch*t};
  };
}

// Edge arrows turn at the room's wide, walkable viewpoint. Looking to
// the right can never cycle to a closer view of the object in front.
export function sideView(room,yaw,direction){
  const [x,y,z]=room.spawn,[tx,,tz]=room.target;
  const start=Math.atan2(tx-x,z-tz),quarter=Math.PI/2;
  const n=Math.round((yaw-start)/quarter)+direction;
  if(n%4===0)return null;
  const a=start+n*quarter;
  return {eye:room.spawn,target:[x+Math.sin(a),y-.12,z-Math.cos(a)]};
}

export function viewStrip(el,getViews,turn){
  const toggle=el('show-views'),body=document.body;
  function expand(visible){
    body.classList.toggle('expanded-views',visible);
    toggle.setAttribute('aria-expanded',String(visible));
    toggle.textContent=visible?'Close views':'Views';
    if(!visible&&body.classList.contains('walking'))el('walk-mode').click();
  }
  toggle.onclick=()=>expand(!body.classList.contains('expanded-views'));
  el('nearer-left').onclick=()=>turn(-1);
  el('nearer-right').onclick=()=>turn(1);
  el('pull-away').onclick=()=>getViews().back();
  return {close:()=>expand(false),active:i=>{
    // Detailed views may put a small clue right at either edge.
    // Step back restores the wall turns, leaving the whole object usable.
    el('look-around').hidden=i>0;
    el('pull-away').hidden=i===0;
    if(i>=0)expand(false);
  }};
}
