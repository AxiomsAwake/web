import {IDENTITY,rigid} from '../engine.js';

// The prop must have actually appeared. A fresh view, a saved game or
// a skipped intermediate state must never bring a used ingredient back.
export function depart(a,history,dt,reduced,completed){
  const d=a?.depart;
  if(!d||!history.has(a))return false;
  const now=history.get(a)+dt;
  if(reduced||now>=d.seconds||d.until&&completed.includes(d.until)){
    history.delete(a);
    return false;
  }
  history.set(a,now);
  const t=now/d.seconds,step=v=>v*t*t*(3-2*t);
  return rigid(d.pivot,d.rotation?.map(step),d.offset?.map(step));
}

// Extend a stream from one end along its own axis. The radius and the
// starting point stay fixed, including for a diagonal section of pipe.
// Only effect geometry may use this non-rigid transform.
function fill([from,to],u){
  const d=to.map((v,i)=>v-from[i]);
  const scale=(1-u)/(d[0]**2+d[1]**2+d[2]**2);
  const m=new Float32Array(IDENTITY);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const w=scale*d[i]*d[j];
    m[i+4*j]-=w;m[12+i]+=w*from[j];
  }
  return m;
}

// Time belongs to the current presentation, never to a saved game. Only a
// hidden -> visible edge plays an arrival. A fresh view of an old discovery,
// a restore, or reduced motion always renders the steady state immediately.
export function arrive(a,history,key,dt,reduced){
  const old=history.get(key),delay=a.delay||0,end=delay+a.seconds;
  const now=reduced||old===undefined?end:Math.min(end,old+dt);
  history.set(key,now);
  if(now>=end)return {pose:a.transient?false:IDENTITY,moving:false};
  if(now<=delay)return {pose:false,moving:true};
  const u=(now-delay)/a.seconds;
  const smooth=t=>t*t*(3-2*t);
  // A temporary prop comes into view, stays for the pour and is lifted away.
  const rest=a.transient?1-smooth(Math.min(1,4*u,4-4*u)):1-smooth(u);
  const weight=v=>v*rest;
  const offset=a.offset?.map(weight);
  if(a.sweep){
    // Lower the tool, travel across the working surface, then lift clear
    // on the other side. Its handle and head use a common rigid transform.
    const across=smooth(Math.max(0,Math.min(1,2*u-.5)))-.5;
    for(let i=0;i<3;i++)offset[i]+=a.sweep[i]*across;
  }
  const m=a.fill?fill(a.fill,smooth(u)):rigid(a.pivot,a.rotation?.map(weight),offset);
  return {pose:m,moving:true};
}
