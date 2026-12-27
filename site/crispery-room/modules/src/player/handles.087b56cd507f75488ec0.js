// The ends of a trough lower independently. Pressing the low end again
// levels it. The centre, a keyboard turn or a drag still steps round the dial.
export function tapPosition(control,horizontal,facts){
  if(!control.pressEnds||Math.abs(horizontal)<=.18)return control;
  const end=horizontal<0?0:2;
  return {...control,press:facts[control.variable]===end?1:end};
}

// Let a latched drawer, scale or catch travel a finger's width and spring
// back. This lives only in the player's pose preview, never the checkpoint.
export function resistedPull(room,c,facts){
  if(c.kind!=='handle'||!c.waiting)return null;
  const m=room.nodes.find(n=>n.id===c.mesh)?.motion;
  if(!m?.translation||m.rotation||m.scale!==undefined||facts[m.fact]!==false)return null;
  const distance=Math.hypot(...m.translation);
  if(!distance)return null;
  const play=Math.min(.08,.032/distance);
  let t=0;
  return {fact:m.fact,amount:0,advance(dt){
    t=Math.min(1,t+dt/.38);
    this.amount=t===1?0:play*Math.sin(t*Math.PI*2)**2*(1-.76*t);
    return t<1;
  }};
}

// A slider follows the projected rail even from an oblique camera.
// A hinged handle can be pulled towards the viewer, so use total travel
// from its start. Dragging back to the start cancels either gesture.
export function handleDrag({axis,open,ready,preview,release}){
  const length=axis?Math.max(1,Math.hypot(axis.x,axis.y)):72;
  let x=0,y=0,travel=0;
  return {
    move(dx,dy){
      x+=dx;y+=dy;
      travel=axis?(x*axis.x+y*axis.y)/length:Math.hypot(x,y);
      const amount=Math.min(ready?1:.045,Math.max(0,travel/length));
      preview(open?1-amount:amount);
    },
    finish(allowed){
      // The spring pulls the last part of the stroke. A blocked pull
      // still reaches the ordinary dispatcher for its specific feedback.
      release(allowed&&travel>=Math.min(32,Math.max(15,length*.42)));
    }
  };
}
