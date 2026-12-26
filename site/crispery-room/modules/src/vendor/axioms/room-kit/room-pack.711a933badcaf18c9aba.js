/** Untrusted content boundary. Room packs are JSON data, never executable scripts. */
const IDENTIFIER=/^[a-z][A-Za-z0-9_.-]{0,79}$/;
export const PACK_LIMITS=Object.freeze({bytes:2000000,rooms:128,nodes:3000,actions:4000,depth:24});
export function assertSafeJSON(value,depth=0) {
  if(depth>PACK_LIMITS.depth)throw new Error('Content nesting exceeds budget.');
  if(typeof value==='number'&&!Number.isFinite(value))throw new Error('Non-finite number.');
  if(typeof value==='function'||typeof value==='undefined')throw new Error('Only JSON data is supported.');
  if(value&&typeof value==='object')for(const [k,v] of Object.entries(value)) {
    if(['__proto__','prototype','constructor'].includes(k))throw new Error('Unsafe property name.');assertSafeJSON(v,depth+1);
  }
}
const id=(v)=>{if(typeof v!=='string'||!IDENTIFIER.test(v))throw new Error('Invalid stable identifier: '+v);};
const vec=(v)=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<10000);
export function validVariable(value,def) {
  return def.type==='boolean'?typeof value==='boolean':def.type==='number'?Number.isFinite(value)&&value>=(def.min??-1e6)&&value<=(def.max??1e6):
    def.type==='string'?typeof value==='string'&&value.length<=(def.maxLength??256):false;
}
export function validatePack(input) {
  let p=input;
  if(typeof p==='string'){if(p.length>PACK_LIMITS.bytes)throw new Error('Room pack exceeds 2 MB.');p=JSON.parse(p);}
  assertSafeJSON(p);
  if(JSON.stringify(p).length>PACK_LIMITS.bytes)throw new Error('Room pack exceeds 2 MB.');
  if(p?.schemaVersion!==1)throw new Error('Unsupported room-pack schema version.');
  id(p.id);if(!Number.isSafeInteger(p.saveVersion)||p.saveVersion<1)throw new Error('Invalid save version.');
  if(typeof p.title!=='string'||p.title.length>200)throw new Error('Invalid title.');
  if(!Array.isArray(p.rooms)||!p.rooms.length||p.rooms.length>PACK_LIMITS.rooms)throw new Error('Room count exceeds budget.');
  const roomIds=new Set(), actionIds=new Set(Object.keys(p.actions||{})),items=new Set(Object.keys(p.items||{}));
  if(actionIds.size>PACK_LIMITS.actions)throw new Error('Action count exceeds budget.');
  for(const [k,v] of Object.entries(p.variables||{})){id(k);if(!validVariable(v.initial,v))throw new Error('Invalid variable '+k);}
  for(const k of items)id(k);
  for(const r of p.rooms){id(r.id);if(roomIds.has(r.id))throw new Error('Duplicate room id.');roomIds.add(r.id);}
  if(!roomIds.has(p.startRoom))throw new Error('Start room does not exist.');
  const condition=(c,depth=0)=>{
    if(c===undefined)return;if(depth>12||!c||typeof c!=='object')throw new Error('Invalid condition.');
    const keys=Object.keys(c);if(keys.length!==1)throw new Error('A condition needs exactly one operator.');
    const k=keys[0],v=c[k];
    if(k==='all'||k==='any'){if(!Array.isArray(v)||v.length>100)throw new Error('Invalid condition list.');v.forEach(x=>condition(x,depth+1));}
    else if(k==='not')condition(v,depth+1);
    else if(k==='fact'){if(!Array.isArray(v)||v.length!==2||!p.variables?.[v[0]]||!validVariable(v[1],p.variables[v[0]]))throw new Error('Unknown/invalid fact.');}
    else if(k==='has'||k==='selected'){if(!items.has(v))throw new Error('Unknown item.');}
    else if(k==='room'){if(!roomIds.has(v))throw new Error('Unknown room.');}
    else if(k==='input'){if(!['string','number','boolean'].includes(typeof v))throw new Error('Invalid input guard.');}
    else if(k==='done'){if(!actionIds.has(v))throw new Error('Unknown action.');}
    else throw new Error('Unsupported condition '+k);
  };
  let count=0;
  for(const r of p.rooms) {
    if(!vec(r.spawn)||!vec(r.target)||!Array.isArray(r.bounds)||r.bounds.length!==4||!r.bounds.every(Number.isFinite)||r.bounds[0]>=r.bounds[1]||r.bounds[2]>=r.bounds[3])throw new Error('Invalid room camera/bounds.');
    if(r.spawn[0]<=r.bounds[0]||r.spawn[0]>=r.bounds[1]||r.spawn[2]<=r.bounds[2]||r.spawn[2]>=r.bounds[3])throw new Error('Spawn outside room.');
    if(!Array.isArray(r.nodes)||!Array.isArray(r.controls))throw new Error('Room needs nodes and controls.');
    const names=new Set();
    for(const n of r.nodes) {
      id(n.id);if(names.has(n.id))throw new Error('Duplicate node.');names.add(n.id);
      if(++count>PACK_LIMITS.nodes)throw new Error('Geometry budget exceeded.');
      if(!['box','cylinder','sphere','mesh'].includes(n.type)||!vec(n.position)||!vec(n.size)||n.size.some(v=>v<=0)||!Number.isInteger(n.color)||n.color<0||n.color>0xffffff)throw new Error('Invalid geometry node '+n.id);
      if(n.type==='mesh'&&(!Array.isArray(n.vertices)||n.vertices.length%9!==0||n.vertices.length>90000||!n.vertices.every(v=>Number.isFinite(v)&&Math.abs(v)<10000)))throw new Error('Invalid or oversized triangle mesh.');
      if(n.material!==undefined&&!['plain','wood','tile','stone','metal'].includes(n.material))throw new Error('Unsupported surface material.');
      if(n.rotation&&!vec(n.rotation))throw new Error('Invalid rotation.');condition(n.visible);
      if(n.motion){const m=n.motion;if(!['boolean','number'].includes(p.variables?.[m.fact]?.type)||(m.scale!==undefined&&!Number.isFinite(m.scale))||!vec(m.pivot||[0,0,0])||!vec(m.rotation||[0,0,0])||!vec(m.translation||[0,0,0]))throw new Error('Invalid motion.');}
    }
    const controls=new Set();
    for(const c of r.controls){id(c.id);if(controls.has(c.id))throw new Error('Duplicate control.');controls.add(c.id);
      if(!names.has(c.mesh)||!vec(c.position)||!vec(c.size)||c.size.some(x=>x<=0)||!actionIds.has(c.action)||!['handle','button','dial','item','surface','portal'].includes(c.kind))throw new Error('Invalid physical control '+c.id);
      if(typeof c.label!=='string'||c.label.length>200)throw new Error('Invalid control label.');condition(c.enabled);
      if(c.input&&(typeof c.input.label!=='string'||!Number.isSafeInteger(c.input.maxLength)||c.input.maxLength<1||c.input.maxLength>256))throw new Error('Invalid input control.');
      if(c.kind==='dial'&&(!p.variables?.[c.variable]||p.variables[c.variable].type!=='number'))throw new Error('Dial requires numeric variable.');
    }
    for(const box of r.colliders||[])if(!vec(box.position)||!vec(box.size)||box.size.some(v=>v<=0))throw new Error('Invalid collider.');
  }
  for(const [k,a] of Object.entries(p.actions||{})) {
    id(k);condition(a.when);if(a.room&&!roomIds.has(a.room))throw new Error('Invalid action room.');
    for(const field of ['message','blocked'])if(a[field]!==undefined&&(typeof a[field]!=='string'||a[field].length>4000))throw new Error('Invalid action '+field+'.');
    if(!Array.isArray(a.effects)||a.effects.length>100)throw new Error('Invalid effects.');
    for(const e of a.effects) {
      if(['set','add','toggle'].includes(e.op)) {
        const d=p.variables?.[e.fact];if(!d)throw new Error('Unknown effect fact.');
        if(e.op==='toggle'&&d.type!=='boolean')throw new Error('Toggle needs a boolean.');
        if(e.op==='add'&&(d.type!=='number'||!Number.isFinite(e.value)))throw new Error('Add needs a number.');
        if(e.op==='set'&&e.value!=='$input'&&!validVariable(e.value,d))throw new Error('Invalid assignment.');
      } else if(e.op==='give'||e.op==='take'){if(!items.has(e.item)||!Number.isSafeInteger(e.count??1)||(e.count??1)<1)throw new Error('Invalid item effect.');}
      else if(e.op==='goto'){if(!roomIds.has(e.room))throw new Error('Invalid portal.');}
      else if(e.op==='schedule'){id(e.id);if(!actionIds.has(e.action)||!Number.isFinite(e.seconds)||e.seconds<.1||e.seconds>86400)throw new Error('Invalid timer.');}
      else if(e.op==='note'){if(typeof e.text!=='string'||e.text.length>4000)throw new Error('Invalid note.');}
      else if(e.op!=='end')throw new Error('Unsupported effect '+e.op);
    }
  }
  for(const h of p.hints||[]){condition(h.when);if(typeof h.text!=='string'||h.text.length>4000)throw new Error('Invalid hint.');}
  // JSON clone strips foreign object prototypes; all references have been checked first.
  return JSON.parse(JSON.stringify(p));
}
