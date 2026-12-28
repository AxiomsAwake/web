import {doors,fit} from './travel.js';
import {PACK_LIMITS as shared_PACK_LIMITS,assertSafeJSON as shared_assertSafeJSON,validVariable as shared_validVariable,validatePack as shared_validatePack} from '../vendor/axioms/room-kit/room-pack.js';
import {knownPrint} from './print-catalog.js';

export const PACK_LIMITS = shared_PACK_LIMITS;
export const assertSafeJSON = shared_assertSafeJSON;
export const validVariable = shared_validVariable;

const point=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<10000);
const copy=(v,n=200)=>typeof v==='string'&&v.length<=n;
const ensure=(ok,field)=>{if(!ok)throw Error('Invalid room presentation field '+field+'.');};

function validatePour(room,variables){
  const parts=room.nodes.filter(n=>n.motion?.pour!==undefined);
  if(!parts.length&&room.pour===undefined)return;
  const {levels,selected,seconds}=room.pour||{},held=variables?.[selected];
  ensure(room.daylight&&Array.isArray(levels)&&levels.length>=2&&levels.length<=6&&
    levels.every(v=>typeof v==='string')&&new Set(levels).size===levels.length&&
    typeof selected==='string'&&!levels.includes(selected)&&held?.type==='number'&&
    held.min===0&&held.max===levels.length&&Number.isFinite(seconds)&&seconds>=1&&seconds<=3,'pour');
  const stream=parts.filter(n=>n.motion.pour==='stream');
  ensure(stream.length===1&&stream[0].motion.fact===selected,'pour stream');
  for(const n of parts){
    const {fact,pour}=n.motion;
    ensure(!n.visible&&['stream','liquid','float','vessel'].includes(pour)&&
      (pour==='stream'||levels.includes(fact)),'pour parts');
    if(pour!=='vessel')ensure(n.layer==='effect'&&n.type==='cylinder'&&
      !room.controls.some(c=>c.mesh===n.id),'pour effect');
  }
  const positions=[];
  for(const fact of levels){
    const pieces=parts.filter(n=>n.motion.fact===fact);
    const walls=pieces.filter(n=>n.glass),fluid=pieces.filter(n=>n.motion.pour==='liquid');
    const floats=pieces.filter(n=>n.motion.pour==='float'),step=fluid[0]?.motion.translation?.[1];
    const capacity=variables[fact],glass=walls[0];
    ensure(walls.length===1&&glass.motion.pour==='vessel'&&glass.type==='cylinder'&&
      fluid.length===1&&floats.length===1&&step>0&&capacity?.type==='number'&&capacity.min===0&&
      capacity.max>0&&capacity.max<=64&&step*capacity.max<glass.size[1]&&
      fluid[0].size[0]<glass.size[0]&&fluid[0].size[0]>.01&&
      Math.abs(fluid[0].size[1]-step*capacity.max)<.0001,'pour dimensions');
    const [x,,z]=glass.position;
    ensure(positions.every(([a,b])=>Math.hypot(a-x,b-z)>.01),'pour direction');
    positions.push([x,z]);
  }
}

// Validate the local, optional presentation layer *after* canonical schema and
// reference validation. Imported files can name drawings, never programs or URLs.
export function validatePack(input){
  const p=shared_validatePack(input);
  if(p.presentation!==undefined)ensure(p.presentation==='illustrated','presentation');
  if(p.finale) {
    for(const key of ['title','explore','collectible','extra'])ensure(copy(p.finale[key],500),'finale');
    ensure(knownPrint(p.finale.print),'finale print');
    if(p.finale.revisit!==undefined){
      const win=p.actions[p.finale.revisit];
      ensure(copy(p.finale.revisit)&&win?.once===true&&win.effects.some(e=>e.op==='end')&&
        win.effects.filter(e=>e.op==='goto').length===1,'revisit');
    }
    const card=p.finale.postcard;
    if(card)ensure(Array.isArray(p.keepsakes)&&knownPrint(card.print)&&copy(card.message,100)&&copy(card.signature,45),'postcard');
    const bonus=card?.bonus;
    if(bonus!==undefined)ensure(p.actions[bonus?.action]?.once===true&&knownPrint(bonus.print)&&
      copy(bonus.message,100)&&copy(bonus.signature,45)&&copy(bonus.ending,200),'bonus postcard');
    const page=p.finale.afterword;
    if(page!==undefined){
      const anchor=a=>point(a)&&a[2]>=.04&&a[2]<=.4&&a.slice(0,2).every(v=>v>=0&&v<=1);
      const area=r=>r===undefined||Array.isArray(r)&&r.length===4&&
        r.every(v=>Number.isFinite(v)&&v>=0&&v<=1)&&r[0]<r[2]&&r[1]<r[3];
      const action=p.actions[page?.action];
      ensure(action?.room&&action.effects.length===0&&!action.once&&
        p.rooms.find(r=>r.id===action.room)?.controls.some(c=>c.action===page.action),'afterword target');
      ensure(copy(page.subject)&&copy(page.cue)&&copy(page.question,100)&&knownPrint(page.piece)&&anchor(page.start),'afterword illustration');
      ensure(Array.isArray(page.choices)&&page.choices.length>=2&&page.choices.length<=4&&
        page.choices.every(c=>copy(c?.label,35)&&copy(c.text,500)&&anchor(c.at)&&area(c.area)),'afterword choices');
      if(page.remember!==undefined){
        const write=p.actions[page.remember],assignment=write?.effects?.[0],slot=p.variables?.[assignment?.fact];
        ensure(copy(page.remember)&&p.finale.revisit&&write?.room===action.room&&!write.once&&!write.check&&
          write.effects.length===1&&assignment.op==='set'&&assignment.value==='$input'&&
          slot?.type==='number'&&slot.min===0&&slot.max===page.choices.length&&slot.initial===0&&
          copy(page.recall,500),'afterword memory');
      }
      if(page.accent!==undefined)ensure(p.actions[page.accent?.action]?.once===true&&copy(page.accent.line),'afterword accent');
    }
  }
  if(p.keepsakes)ensure(p.finale&&Array.isArray(p.keepsakes)&&p.keepsakes.length<=64&&
    new Set(p.keepsakes).size===p.keepsakes.length&&p.keepsakes.every(k=>p.actions[k]?.once===true),'keepsakes');
  if(p.clippings!==undefined){
    const q=p.clippings;
    ensure(q&&p.keepsakes?.length&&p.keepsakes.every(k=>copy(p.actions[k].page?.margin,300))&&
      copy(q.source,80)&&p.actions[q.source]?.page&&copy(q.until,80)&&p.actions[q.until]?.once&&
      copy(q.title,80)&&copy(q.button,60)&&[q.incomplete,q.complete,q.solved].every(v=>copy(v,300)),'clippings');
  }
  if(p.retrace!==undefined)ensure(typeof p.retrace==='boolean'&&Array.isArray(p.plan),'return paths');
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
  for(const h of p.hints||[]){
    for(const k of ['more','answer'])if(k in h)ensure(copy(h[k],4000),k);
    if(h.near!==undefined)ensure(p.rooms.some(r=>r.id===h.near),'hint room');
  }
  for(const item of Object.values(p.items||{})){
    if(item?.keepsake!==undefined)ensure(item.keepsake===true,'keepsake marker');
    if(item?.reverse!==undefined)ensure(knownPrint(item.examine)&&knownPrint(item.reverse?.print)&&
      copy(item.reverse.detail,400),'reverse detail');
    if(item?.detail!==undefined)ensure(copy(item.detail,400),'item description');
    if(item?.examine!==undefined)ensure(knownPrint(item.examine)&&copy(item.detail,400),'item detail');
  }
  const passages=new Map();
  for(const a of Object.values(p.actions||{})){
    if(a.check!==undefined){
      const latch=p.actions[a.check];
      ensure(copy(a.check)&&latch?.once&&latch.when&&latch.room&&latch.room===a.room&&
        !latch.check&&latch.effects.length>0&&latch.effects.every(e=>e.op==='set'&&e.value!=='$input')&&
        !a.effects.some(e=>e.op==='goto'||e.op==='end'),'latch');
    }
    if(a.offMessage!==undefined)ensure(a.effects[0]?.op==='toggle'&&copy(a.offMessage,500),'toggle response');
    if(a.reasons!==undefined)ensure(Array.isArray(a.reasons)&&a.reasons.length===a.when?.all?.length&&
      a.reasons.every(s=>copy(s,500)),'blocked reasons');
    if(a.focusView!==undefined)ensure(copy(a.focusView,60)&&
      p.rooms.find(r=>r.id===a.room)?.views?.some(v=>v.title===a.focusView),'focus view');
    if(a.page)ensure(copy(a.page.title)&&knownPrint(a.page.illustration)&&a.effects.some(e=>e.op==='note'),'page');
    if(a.page?.margin!==undefined)ensure(copy(a.page.margin,300),'page margin');
    const help=a.page?.help;
    if(help!==undefined)ensure(copy(help?.text,500)&&copy(help.nudge,500)&&copy(help.answer,500)&&
      p.actions[help.until]?.once===true,'page help');
    if(a.page?.checklist)ensure(Array.isArray(a.page.checklist)&&a.page.checklist.length<=10&&
      a.page.checklist.every(v=>copy(v?.text,100)&&p.actions[v.action]?.once===true),'checklist');
    if(a.passage!==undefined){
      const ends=a.effects.filter(e=>e.op==='goto');
      ensure(ends.length===1&&fit.pedestrians.every(person=>doors.check(a.passage,person).fits),'door passage');
      const key=(a,b)=>JSON.stringify([a,b]);
      const from=a.room,to=ends[0].room,peer=passages.get(key(to,from));
      if(peer)ensure(doors.compatible(a.passage,peer),'two sides of a door');
      passages.set(key(from,to),a.passage);
    }
    if(a.sound)ensure(['water','paper','item','crack','zest','whip','china','bell','handle','portal','click'].includes(a.sound),'sound');
  }
  const daylight=p.rooms.some(room=>room.daylight!==undefined);
  for(const r of p.rooms){
    validatePour(r,p.variables);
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
    const nodes=new Map(r.nodes.map(n=>[n.id,n]));
    if(r.views){
      ensure(Array.isArray(r.views)&&r.views.length<=24,'views');
      for(const v of r.views){
        ensure(copy(v?.title,60)&&point(v.eye)&&point(v.target),'camera');
        if(v.surfaces!==undefined)ensure(Array.isArray(v.surfaces)&&v.surfaces.length<=nodes.size&&
          v.surfaces.every(id=>typeof id==='string'&&nodes.has(id)),'close-up surfaces');
        if(v.after!==undefined)ensure(copy(v.after,80)&&p.actions[v.after]?.once===true,'close-up prerequisite');
        if(v.help!==undefined)ensure(copy(v.help)&&p.actions[v.help]?.room===r.id&&p.actions[v.help].page?.help,'view help');
        const [x,y,z]=v.eye,[x0,x1,z0,z1]=r.bounds;
        ensure(x>x0&&x<x1&&z>z0&&z<z1&&y>=.4&&y<=3&&Math.hypot(x-v.target[0],z-v.target[2])>.01,'camera bounds');
      }
    }
    if(r.power)ensure(p.variables?.[r.power]?.type==='boolean','power');
    if(r.meter){
      const m=r.meter;
      ensure(p.variables?.[m.fact]?.type==='number'&&Number.isFinite(m.offset)&&copy(m.label)&&copy(m.suffix)&&Object.hasOwn(p.actions,m.until),'meter');
      if(m.anchor!==undefined)ensure(r.controls.some(c=>c.id===m.anchor),'meter anchor');
    }
    const contactOwners=new Set();
    for(const c of r.controls){
      const passage=p.actions[c.action]?.passage;
      if(passage&&c.kind==='portal'){
        const n=nodes.get(c.mesh),yaw=n.rotation?.[1]||0;
        const local=(p,t)=>Math.cos(yaw+t)*(p[0]-n.position[0])-Math.sin(yaw+t)*(p[2]-n.position[2]);
        const x=local(c.position,0);
        if(c.grip){
          const pos=nodes.get(c.grip)?.position;
          const right=Math.sign(local(c.position,-Math.PI/2));
          ensure(pos&&right&&Math.abs(right*local(pos,0)+passage.hand*(passage.width/2-passage.leverInset))<.001&&
            Math.abs(pos[1]-passage.handleHeight)<.001,'handle on the moving leaf');
        }
        ensure(n.type==='box'&&Math.abs(n.size[0]-passage.width)<.001&&
          Math.abs(n.size[1]-passage.height)<.001&&Math.abs(n.position[1]-n.size[1]/2-passage.sill)<.001&&
          Math.abs(x)<.001,'door and opening alignment');
      }
      if(c.grip!==undefined)ensure(passage&&c.kind==='portal'&&nodes.has(c.grip)&&c.grip!==c.mesh,'door handle '+c.grip+' for '+c.id);
      if(c.orientation!==undefined)ensure(point(c.orientation),'control axes');
      if(c.pressEnds!==undefined)ensure(c.kind==='dial'&&c.pressEnds===true&&c.press===undefined&&
        p.variables[c.variable].min===0&&p.variables[c.variable].max===2,'two-ended control');
      if(c.cluster!==undefined)ensure(c.display===true&&copy(c.cluster,50),'display group');
      if(c.readDistance!==undefined)ensure(c.display===true&&Number.isFinite(c.readDistance)&&
        c.readDistance>0&&c.readDistance<=4.6,'close-up reading');
      if(c.waiting!==undefined)ensure(copy(c.waiting,100)&&p.actions[c.action].when,'waiting label');
      if(c.faceLabel!==undefined)ensure(c.kind==='portal'&&copy(c.faceLabel,100),'face label');
      if(c.lockControl!==undefined)ensure(c.kind==='portal'&&c.waiting&&r.controls.some(latch=>
        latch.id===c.lockControl&&latch.kind==='handle'&&latch.mesh===c.mesh),'door lock');
      if(c.panels!==undefined){
        const m=nodes.get(c.mesh)?.motion;
        ensure(c.gesture==='pull'&&Array.isArray(c.panels)&&c.panels.length<=32&&c.panels.every(id=>
          typeof id==='string'&&nodes.has(id)&&nodes.get(id).motion?.fact===m?.fact),'handle panels');
      }
      if(c.parts!==undefined)ensure(c.kind==='item'&&Array.isArray(c.parts)&&c.parts.length<=32&&
        c.parts.includes(c.mesh)&&c.parts.every(id=>typeof id==='string'&&nodes.has(id)),'contact parts');
      for(const id of c.parts||c.panels||[]){
        ensure(!contactOwners.has(id),'duplicate physical contact');
        contactOwners.add(id);
      }
      if(c.gesture!==undefined){
        const m=nodes.get(c.mesh)?.motion;
        ensure(c.kind==='handle'&&p.variables[m?.fact]?.type==='boolean'&&
          (c.gesture==='pull'||c.gesture==='slide'&&point(m.translation)&&Math.hypot(...m.translation)>.001),'handle gesture');
      }
      if(c.values)ensure(c.kind==='dial'&&Array.isArray(c.values)&&c.values.length<=128&&c.values.every(v=>copy(v,80)),'dial values');
      if(c.reading!==undefined){
        const d=p.variables?.[c.reading?.variable];
        ensure(d?.type==='number'&&d.min===0&&Array.isArray(c.reading.labels)&&c.reading.labels.length===d.max+1&&
          c.reading.labels.length<=64&&c.reading.labels.every(t=>copy(t,32)),'reading');
        if(c.reading.during!==undefined)ensure(copy(c.reading.during,32),'moving reading');
      }
      if(c.caption)ensure(copy(c.caption,50),'caption');
      if(c.pressed!==undefined)ensure(c.caption&&typeof c.pressed==='boolean','toggle label');
      if(c.inscription!==undefined)ensure(c.display===true&&copy(c.inscription,50),'visible inscription');
      if(c.illustration!==undefined)ensure(knownPrint(c.illustration),'control illustration');
      if(c.prompt)ensure(copy(c.prompt,1000),'prompt');
      if(c.input?.numeric)ensure(c.input.numeric===true,'numeric');
      if(c.input?.choices!==undefined){
        const values=c.input.choices;
        ensure(!c.input.numeric&&Array.isArray(values)&&values.length>=2&&values.length<=8&&
          values.every(v=>copy(v?.label,55)&&copy(v.detail,100)&&copy(v.value,c.input.maxLength)&&v.value.length)&&
          new Set(values.map(v=>v.value)).size===values.length,'input choices');
      }
    }
    for(const n of r.nodes){
      if(n.arrival!==undefined){
        const a=n.arrival;
        ensure(n.visible&&!n.motion&&a&&Number.isFinite(a.seconds)&&a.seconds>=.04&&a.seconds<=5&&
          (a.delay===undefined||Number.isFinite(a.delay)&&a.delay>=0&&a.delay<=3),'arrival timing');
        for(const k of ['offset','rotation','pivot'])if(k in a)ensure(point(a[k]),'arrival transform');
        if(a.depart!==undefined){
          const d=a.depart;
          ensure(d&&Number.isFinite(d.seconds)&&d.seconds>=.04&&d.seconds<=5&&!a.transient&&!a.fill&&
            (d.until===undefined||p.actions[d.until]?.once===true)&&!r.controls.some(c=>c.mesh===n.id),'departure');
          for(const k of ['offset','rotation','pivot'])if(k in d)ensure(point(d[k]),'departure transform');
        }
        if(a.transient!==undefined)ensure(typeof a.transient==='boolean','temporary prop');
        if(a.sweep!==undefined)ensure(a.transient&&a.offset&&point(a.sweep)&&Math.hypot(...a.sweep)<=3,'tool path');
        if(a.fill!==undefined)ensure(Array.isArray(a.fill)&&a.fill.length===2&&a.fill.every(point)&&
          Math.hypot(...a.fill[0].map((v,i)=>v-a.fill[1][i]))>.001&&!a.rotation&&!a.offset,'fill direction');
        if(a.fill||a.transient)ensure(n.layer==='effect'&&!r.controls.some(c=>c.mesh===n.id),'effect geometry');
      }
      if(n.motion?.seconds!==undefined)ensure(Number.isFinite(n.motion.seconds)&&n.motion.seconds>=.04&&
        n.motion.seconds<=5&&['boolean','number'].includes(p.variables[n.motion.fact].type)&&
        n.motion.cycle===undefined,'motion duration');
      if(n.motion?.cycle!==undefined){
        const {rotation,cycle,fact}=n.motion,d=p.variables[fact];
        ensure(Number.isInteger(cycle)&&cycle>=3&&cycle<=128&&d.min===0&&d.max===cycle-1&&
          point(rotation)&&rotation.filter(Boolean).length===1&&Math.abs(Math.hypot(...rotation)*cycle-2*Math.PI)<.0001&&
          !n.motion.translation&&n.motion.scale===undefined,'cyclic motion');
      }
      if(n.motion?.lift!==undefined)ensure(point(n.motion.translation)&&Number.isFinite(n.motion.lift)&&
        n.motion.lift>0&&n.motion.lift<=3,'lift');
      if(n.motion?.pass!==undefined){
        const {pass,lift,seconds}=n.motion;
        ensure(pass&&Number.isFinite(pass.side)&&pass.side>0&&pass.side<=3&&
          Number.isFinite(pass.nearLift)&&pass.nearLift>0&&pass.nearLift<=lift&&
          Number.isFinite(pass.nearSeconds)&&pass.nearSeconds>=.04&&pass.nearSeconds<=seconds,'passing motion');
      }
      if(n.print!==undefined)ensure(knownPrint(n.print),'print');
      if(n.finish!==undefined)ensure(['brushed','sage','black'].includes(n.finish),'finish');
      for(const key of ['lit','glow','glass','envelope','fabric','smooth'])if(key in n)ensure(typeof n[key]==='boolean',key);
    }
  }
  return p;
}
