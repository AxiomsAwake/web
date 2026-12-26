import {validVariable,assertSafeJSON} from './room-pack.js';
/** Pure transactional challenge interpreter; no renderer, DOM, networking or kitchen knowledge. */
export function initialGame(pack) {
  return {room:pack.startRoom,facts:Object.fromEntries(Object.entries(pack.variables||{}).map(([k,v])=>[k,v.initial])),
    inventory:{},completed:[],notes:[],timers:[],ended:false,seconds:0};
}
export function matches(c,s,event={}) {
  if(!c)return true;
  if(c.all)return c.all.every(x=>matches(x,s,event));if(c.any)return c.any.some(x=>matches(x,s,event));if(c.not)return !matches(c.not,s,event);
  if(c.fact)return s.facts[c.fact[0]]===c.fact[1];if(c.has)return (s.inventory[c.has]||0)>0;
  if(c.selected)return event.selected===c.selected&&(s.inventory[c.selected]||0)>0;
  if(c.room)return s.room===c.room;if(c.done)return s.completed.includes(c.done);
  if(Object.hasOwn(c,'input'))return event.value===c.input;return false;
}
export function restoreGame(pack,raw) {
  assertSafeJSON(raw);if(!raw||!pack.rooms.some(r=>r.id===raw.room)||typeof raw.ended!=='boolean')throw new Error('Invalid saved room.');
  const s=initialGame(pack);s.room=raw.room;
  for(const [k,d] of Object.entries(pack.variables||{})){const value=raw.facts?.[k]??d.initial;if(!validVariable(value,d))throw new Error('Invalid saved fact '+k);s.facts[k]=value;}
  for(const [k,v] of Object.entries(raw.inventory||{})){if(!pack.items?.[k]||!Number.isSafeInteger(v)||v<0||v>999)throw new Error('Invalid saved inventory.');if(v)s.inventory[k]=v;}
  if(!Array.isArray(raw.completed)||raw.completed.some(x=>!pack.actions[x])||!Array.isArray(raw.notes)||raw.notes.length>500||raw.notes.some(x=>typeof x!=='string'||x.length>4000))throw new Error('Invalid saved journal.');
  s.completed=[...new Set(raw.completed)];s.notes=[...raw.notes];s.ended=raw.ended;s.seconds=Number.isFinite(raw.seconds)&&raw.seconds>=0?Math.min(raw.seconds,1e9):0;
  if(!Array.isArray(raw.timers)||raw.timers.length>100)throw new Error('Invalid saved timers.');
  const timerIds=new Set();
  s.timers=raw.timers.map(t=>{if(!pack.actions[t.action]||typeof t.id!=='string'||timerIds.has(t.id)||!Number.isFinite(t.remaining)||t.remaining<0||t.remaining>86400)throw new Error('Invalid saved timer.');timerIds.add(t.id);return {...t};});
  return s;
}
/** Pure admission query. Eligibility permits an attempt; effects may still reject transactionally. */
export function actionAvailability(pack,input,actionId,event={}) {
  const a=pack.actions[actionId];
  const reason=!a?'unknown-action':input.ended?'ended':a.room&&a.room!==input.room?'wrong-room':a.once&&input.completed.includes(actionId)?'already-completed':!matches(a.when,input,event)?'condition-failed':null;
  return {available:reason===null,reason,message:reason?(a?.blocked??null):null};
}
export function dispatchGame(pack,input,actionId,event={}) {
  const availability=actionAvailability(pack,input,actionId,event);
  if(!availability.available)return {state:input,changed:false,status:'blocked',reason:availability.reason,message:availability.message};
  const a=pack.actions[actionId];
  const s=JSON.parse(JSON.stringify(input));
  try {
    for(const e of a.effects) {
      if(e.op==='set')s.facts[e.fact]=e.value==='$input'?event.value:e.value;
      if(e.op==='add')s.facts[e.fact]+=e.value;
      if(e.op==='toggle')s.facts[e.fact]=!s.facts[e.fact];
      if(e.op==='give'||e.op==='take'){const n=(s.inventory[e.item]||0)+(e.op==='give'?1:-1)*(e.count??1);if(n<0||n>999)throw new Error('Item count out of range.');s.inventory[e.item]=n;}
      if(e.op==='goto')s.room=e.room;
      if(e.op==='note'&&!s.notes.includes(e.text))s.notes.push(e.text);
      if(e.op==='schedule'){if(s.timers.some(t=>t.id===e.id))throw new Error('Timer already running.');s.timers.push({id:e.id,remaining:e.seconds,action:e.action});}
      if(e.op==='end')s.ended=true;
    }
    if(a.once)s.completed.push(actionId);
    const checked=restoreGame(pack,s);
    return {state:checked,changed:true,status:'applied',reason:null,message:a.message??null};
  } catch {return {state:input,changed:false,status:'invalid',reason:'invalid-state',message:null};}
}
export function advanceGame(pack,input,seconds) {
  if(!Number.isFinite(seconds)||seconds<=0||input.ended)return input;
  let s=restoreGame(pack,input),remaining=seconds;s.seconds=Math.min(1e9,s.seconds+seconds);
  const deferred=new Set();
  while(remaining>0) {
    const active=s.timers.filter(t=>!deferred.has(t.id));
    if(!active.length)break;
    const step=Math.min(remaining,...active.map(t=>t.remaining));
    if(step>0){s.timers=s.timers.map(t=>deferred.has(t.id)?t:{...t,remaining:Math.max(0,t.remaining-step)});remaining-=step;}
    const ready=s.timers.filter(t=>!deferred.has(t.id)&&t.remaining===0),readyIds=new Set(ready.map(t=>t.id));
    s.timers=s.timers.filter(t=>!readyIds.has(t.id));
    for(const t of ready) {
      const result=dispatchGame(pack,s,t.action);
      if(result.changed)s=result.state;
      else if(!s.completed.includes(t.action)&&!s.timers.some(candidate=>candidate.id===t.id)){s.timers.push(t);deferred.add(t.id);}
    }
    if(s.ended){s.timers=s.timers.map(t=>deferred.has(t.id)?t:{...t,remaining:Math.max(0,t.remaining-remaining)});break;}
  }
  return s;
}
