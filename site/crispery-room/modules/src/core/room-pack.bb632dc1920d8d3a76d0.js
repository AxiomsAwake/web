import {PACK_LIMITS as shared_PACK_LIMITS,assertSafeJSON as shared_assertSafeJSON,validVariable as shared_validVariable,validatePack as shared_validatePack} from '../vendor/axioms/room-kit/room-pack.js';
import {knownPrint} from './print-catalog.js';

export const PACK_LIMITS = shared_PACK_LIMITS;
export const assertSafeJSON = shared_assertSafeJSON;
export const validVariable = shared_validVariable;

const point=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<10000);
const copy=(v,n=200)=>typeof v==='string'&&v.length<=n;
const ensure=(ok,field)=>{if(!ok)throw Error('Invalid room presentation field '+field+'.');};

// Validate the local, optional presentation layer *after* canonical schema and
// reference validation. Imported files can name drawings, never programs or URLs.
export function validatePack(input){
  const p=shared_validatePack(input);
  if(p.presentation!==undefined)ensure(p.presentation==='illustrated','presentation');
  if(p.finale) {
    for(const key of ['title','explore','collectible','extra'])ensure(copy(p.finale[key],500),'finale');
    ensure(knownPrint(p.finale.print),'finale print');
    const card=p.finale.postcard;
    if(card)ensure(Array.isArray(p.keepsakes)&&knownPrint(card.print)&&copy(card.message,100)&&copy(card.signature,45),'postcard');
    const bonus=card?.bonus;
    if(bonus!==undefined)ensure(p.actions[bonus?.action]?.once===true&&knownPrint(bonus.print)&&
      copy(bonus.message,100)&&copy(bonus.signature,45)&&copy(bonus.ending,200),'bonus postcard');
  }
  if(p.keepsakes)ensure(p.finale&&Array.isArray(p.keepsakes)&&p.keepsakes.length<=64&&
    new Set(p.keepsakes).size===p.keepsakes.length&&p.keepsakes.every(k=>p.actions[k]?.once===true),'keepsakes');
  if(p.plan){
    ensure(Array.isArray(p.plan)&&p.plan.length<=p.rooms.length,'plan');
    const seen=new Set(),tiles=new Set();
    for(const v of p.plan){
      ensure(p.variables?.[v?.visited]?.type==='boolean'&&p.rooms.some(r=>r.id===v.room)&&!seen.has(v.room),'plan room');
      seen.add(v.room);
      ensure(Array.isArray(v.position)&&v.position.length===2&&v.position.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=4),'plan position');
      ensure(!tiles.has(v.position.join(',')),'overlapping rooms');
      tiles.add(v.position.join(','));
    }
  }
  for(const h of p.hints||[])for(const k of ['more','answer'])if(k in h)ensure(copy(h[k],4000),k);
  for(const a of Object.values(p.actions||{})){
    if(a.page)ensure(copy(a.page.title)&&knownPrint(a.page.illustration)&&a.effects.some(e=>e.op==='note'),'page');
    const help=a.page?.help;
    if(help!==undefined)ensure(copy(help?.text,500)&&copy(help.nudge,500)&&copy(help.answer,500)&&
      p.actions[help.until]?.once===true,'page help');
    if(a.page?.checklist)ensure(Array.isArray(a.page.checklist)&&a.page.checklist.length<=10&&
      a.page.checklist.every(v=>copy(v?.text,100)&&p.actions[v.action]?.once===true),'checklist');
    if(a.sound)ensure(['water','paper','item','crack','zest','whip','china','bell','handle','portal','click'].includes(a.sound),'sound');
  }
  const daylight=p.rooms.some(room=>room.daylight!==undefined);
  for(const r of p.rooms){
    if(r.ambience!==undefined){
      const a=r.ambience;
      ensure(Number.isFinite(a?.sea)&&a.sea>=0&&a.sea<=1&&typeof a.birds==='boolean'&&
        ['tile','boards'].includes(a.floor),'ambience');
    }
    if(daylight){
      const d=r.daylight;
      ensure(r.mood&&point(d?.toward),'daylight');
      const max=Math.max(Math.abs(d.toward[0]),Math.abs(d.toward[2]));
      ensure(max>.01&&d.toward[1]>0&&d.toward[1]<=max*2,'sun angle');
      if(d.opening!==undefined)ensure(Array.isArray(d.opening)&&d.opening.length===4&&d.opening.every(Number.isFinite)&&
        d.opening[0]<d.opening[2]&&d.opening[1]<d.opening[3],'window');
      if(d.lamp!==undefined)ensure(Array.isArray(d.lamp)&&d.lamp.length===4&&point(d.lamp.slice(0,3))&&
        Number.isFinite(d.lamp[3])&&d.lamp[3]>0&&d.lamp[3]<10,'lamp');
      for(const k of ['sun','sky'])if(k in d)ensure(Number.isFinite(d[k])&&d[k]>=0&&d[k]<5,k);
    }
    if(r.mood!==undefined)ensure(['sun','kitchen','afternoon'].includes(r.mood),'mood');
    if(r.views){
      ensure(Array.isArray(r.views)&&r.views.length<=24,'views');
      for(const v of r.views){
        ensure(copy(v?.title,60)&&point(v.eye)&&point(v.target),'camera');
        if(v.help!==undefined)ensure(copy(v.help)&&p.actions[v.help]?.room===r.id&&p.actions[v.help].page?.help,'view help');
        const [x,y,z]=v.eye,[x0,x1,z0,z1]=r.bounds;
        ensure(x>x0&&x<x1&&z>z0&&z<z1&&y>=.4&&y<=3&&Math.hypot(x-v.target[0],z-v.target[2])>.01,'camera bounds');
      }
    }
    if(r.power)ensure(p.variables?.[r.power]?.type==='boolean','power');
    if(r.meter){
      const m=r.meter;
      ensure(p.variables?.[m.fact]?.type==='number'&&Number.isFinite(m.offset)&&copy(m.label)&&copy(m.suffix)&&Object.hasOwn(p.actions,m.until),'meter');
    }
    for(const c of r.controls){
      if(c.values)ensure(c.kind==='dial'&&Array.isArray(c.values)&&c.values.length<=128&&c.values.every(v=>copy(v,80)),'dial values');
      if(c.reading!==undefined){
        const d=p.variables?.[c.reading?.variable];
        ensure(d?.type==='number'&&d.min===0&&Array.isArray(c.reading.labels)&&c.reading.labels.length===d.max+1&&
          c.reading.labels.length<=64&&c.reading.labels.every(t=>copy(t,32)),'reading');
      }
      if(c.caption)ensure(copy(c.caption,50),'caption');
      if(c.illustration!==undefined)ensure(knownPrint(c.illustration),'control illustration');
      if(c.prompt)ensure(copy(c.prompt,1000),'prompt');
      if(c.input?.numeric)ensure(c.input.numeric===true,'numeric');
    }
    for(const n of r.nodes){
      if(n.motion?.lift!==undefined)ensure(point(n.motion.translation)&&Number.isFinite(n.motion.lift)&&
        n.motion.lift>0&&n.motion.lift<=3,'lift');
      if(n.print!==undefined)ensure(knownPrint(n.print),'print');
      if(n.finish!==undefined)ensure(['brushed','sage','black'].includes(n.finish),'finish');
      for(const key of ['lit','glow','glass','envelope','fabric','smooth'])if(key in n)ensure(typeof n[key]==='boolean',key);
    }
  }
  return p;
}
