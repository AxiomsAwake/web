// Coordinates on the picture are fractions of the printed page. The same
// destination anchors drive direct manipulation, buttons and the PNG export.
export function seatAt(choices,x,y){
  return choices.findIndex(c=>{
    if(!c.area)return false;
    const [left,top,right,bottom]=c.area;
    return x>=left&&x<=right&&y>=top&&y<=bottom;
  });
}
const pose=([x,y,s])=>'translate('+((x-.5)*100)+'%,'+((y-.5)*100)+'%) scale('+s+')';
const inside=v=>Math.max(0,Math.min(1,v));

export function paperTable(art,piece,page,choose){
  let at=page.start,drag=null;
  piece.style.transform=pose(at);
  const stop=()=>{for(const animation of piece.getAnimations())animation.cancel();};
  function move(to){
    const from=getComputedStyle(piece).transform;
    const animate=at!==to||drag;
    stop();
    drag=null;
    at=to;
    piece.style.transform=pose(at);
    if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      piece.animate([{transform:from},{transform:pose(at)}],{duration:530,easing:'cubic-bezier(.32,0,.21,1)'});
    }
  }
  function point(e){
    const b=art.getBoundingClientRect();
    return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height];
  }
  const target=e=>seatAt(page.choices,...point(e));
  art.onpointermove=e=>{art.style.cursor=target(e)>=0?'pointer':'';};
  let tap;
  art.onpointerdown=e=>{
    if(!drag&&e.isPrimary&&e.button===0)tap={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  art.onpointerup=e=>{
    if(tap?.id!==e.pointerId)return;
    const distance=Math.hypot(tap.x-e.clientX,tap.y-e.clientY),index=target(e);
    tap=null;
    if(!drag&&index>=0&&distance<=10)choose(index);
  };
  art.onpointercancel=art.onlostpointercapture=()=>{tap=null;};
  piece.onpointerdown=e=>{
    if(drag||e.button!==0||!e.isPrimary)return;
    const [x,y]=point(e);
    piece.setPointerCapture(e.pointerId);
    stop();
    drag={id:e.pointerId,dx:at[0]-x,dy:at[1]-y};
  };
  piece.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const [x,y]=point(e);
    piece.style.transform=pose([inside(x+drag.dx),inside(y+drag.dy),at[2]]);
  };
  piece.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const index=target(e);
    if(index>=0)choose(index);
    else move(at);
  };
  piece.onlostpointercapture=piece.onpointercancel=e=>{
    if(drag?.id===e.pointerId)move(at);
  };
  return {move,position:()=>at};
}
