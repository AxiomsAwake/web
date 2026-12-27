import {PACK_LIMITS,assertSafeJSON,validatePack} from '../core/room-pack.js';
import {parseBoundedJSON} from '../vendor/axioms/checkpoints/bounded-json.js';
import {applyTicket,ticketDesign} from '../packs/sunday/ticket.js';
import {walkable} from '../core/scene.js';

export const SOURCE_LIMIT=256000;
const record=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const stable=/^[a-z][A-Za-z0-9_.-]{0,79}$/;
const roots=['rooms','actions','items','variables'];
function requireField(valid,message){if(!valid)throw Error(message);}
function fields(value,names,label){
  requireField(record(value),'Expected an object for '+label+'.');
  for(const key of Object.keys(value))requireField(names.includes(key),'Unknown '+label+' field '+key+'.');
}
export function readSource(input){
  const doc=typeof input==='string'?parseBoundedJSON(input,SOURCE_LIMIT):input;
  assertSafeJSON(doc);
  requireField(JSON.stringify(doc).length<=SOURCE_LIMIT,'The edit file exceeds 256,000 characters.');
  fields(doc,['format','ticket',...roots],'house');
  requireField(doc.format==='crispery-room/1','Choose a CrisperyRoom house.json edit file.');
  fields(doc.ticket,['rows','holes'],'ticket');
  ticketDesign(doc.ticket);
  for(const field of roots)requireField(!(field in doc)||record(doc[field]),'Expected an object for '+field+'.');
  return structuredClone({rooms:{},actions:{},items:{},variables:{},...doc});
}

// Changes follow stable room-kit IDs, so changes elsewhere cannot shift a
// numbered array path. An entry can update an existing object or supply a
// complete new one. The result goes through the same validator as imports.
function update(collection,id,values,field='id'){
  requireField(record(values)&&typeof id==='string'&&(field==='title'||stable.test(id)),'Invalid object '+id+'.');
  requireField(!(field in values)||values[field]===id,'Keep the identity '+id+' stable.');
  const original=collection.find(item=>item[field]===id);
  if(original)Object.assign(original,values);
  else collection.push({...values,[field]:id});
}

function editRoom(room,delta){
  fields(delta,['title','spawn','target','views','nodes','controls'],'room '+room.id);
  for(const key of ['title','spawn','target'])if(key in delta)room[key]=delta[key];
  requireField(typeof room.title==='string'&&room.title.length<=80,'Give the room a short title.');
  for(const key of ['views','nodes','controls'])if(key in delta)requireField(record(delta[key]),'Use IDs for '+key+'.');
  for(const [id,values] of Object.entries(delta.nodes||{})){
    const original=room.nodes.find(n=>n.id===id);
    if(original&&values?.position){
      const p=values.position;
      requireField(Array.isArray(p)&&p.length===3&&p.every(Number.isFinite),'Use three coordinates for '+id+'.');
      const offset=p.map((x,i)=>x-original.position[i]);
      const move=point=>point.map((x,i)=>Math.round((x+offset[i])*100000)/100000);
      // Unless the designer explicitly moved the hit area as well, pick
      // the relocated object at its original local offset.
      for(const c of room.controls)if(c.mesh===id)c.position=move(c.position);
      if(original.motion?.pivot&&!values.motion)original.motion={...original.motion,pivot:move(original.motion.pivot)};
    }
    update(room.nodes,id,values);
  }
  for(const [id,values] of Object.entries(delta.controls||{}))update(room.controls,id,values);
  for(const [title,values] of Object.entries(delta.views||{}))update(room.views,title,values,'title');
}
export function assembleHouse(base,source){
  const doc=readSource(source);
  const pack=structuredClone(base);
  for(const [id,delta] of Object.entries(doc.rooms)){
    const room=pack.rooms.find(r=>r.id===id);
    requireField(room,'Unknown room '+id+'.');
    editRoom(room,delta);
  }
  for(const group of ['actions','items','variables']){
    for(const [id,values] of Object.entries(doc[group])){
      requireField(stable.test(id)&&record(values),'Invalid '+group+' entry '+id+'.');
      const entry={...pack[group][id],...values};
      if(group==='items')requireField(typeof entry.name==='string'&&entry.name.trim()&&entry.name.length<=100,'Give the item a name.');
      pack[group][id]=entry;
    }
  }
  // An advanced edit may have copied an earlier illustration or guard.
  // Reprint and recut the lock from the ticket after all such overrides.
  applyTicket(pack,doc.ticket);
  const result=validatePack(pack);
  // Exports must also fit the importer's byte limit with non-ASCII clue text.
  requireField(new TextEncoder().encode(JSON.stringify(result)).length<=PACK_LIMITS.bytes,'Room pack exceeds the 2 MB limit.');
  for(const room of result.rooms){
    requireField(walkable(room,room.spawn),'Blocked starting position in '+room.title+'.');
    for(const view of room.views||[])requireField(walkable(room,view.eye),'Blocked viewpoint '+view.title+'.');
    for(const c of room.controls){
      const action=result.actions[c.action];
      requireField(!action.room||action.room===room.id,'Action '+c.action+' belongs to a different room.');
    }
  }
  return result;
}

export function roomEdits(doc,id){
  return doc.rooms[id]??=( {nodes:{},controls:{},views:{}} );
}
export function patchObject(group,id,values){
  group[id]={...group[id],...values};
}
export function setClue(doc,pack,id,title,text){
  const a=pack.actions[id];
  requireField(a?.page&&title.trim()&&text.trim(),'A clue needs a title and text.');
  const effects=a.effects.map(e=>e.op==='note'?{op:'note',text:title+'\n'+text}:e);
  patchObject(doc.actions,id,{page:{...a.page,title},effects});
}
export function addProp(doc,pack,roomId,id,position,rotation,title,text,kind='note',{motion,after}={}){
  requireField(['note','card'].includes(kind),'Choose a note or collectible card.');
  requireField(stable.test(id)&&!Object.hasOwn(pack.actions,id)&&!Object.hasOwn(pack.items,id),
    'Use a new object ID beginning with a lower-case letter.');
  const room=pack.rooms.find(r=>r.id===roomId);
  requireField(room&&![...room.nodes,...room.controls].some(v=>v.id===id),'This object already exists.');
  requireField(title.trim()&&text.trim(),'Give this object a name and description before placing it.');
  const edits=roomEdits(doc,roomId),card=kind==='card';
  const size=[.29,.192,.012],print=card?'pass-card':'letter';
  const node={type:'box',color:0xffedd1,position,rotation,size,print};
  const control={action:id,mesh:id,kind:card?'item':'surface',label:card?'Take '+title:title,
    position,orientation:rotation,size:[.305,.205,.045]};
  if(card){
    node.visible={not:{done:id}};
    doc.items[id]={name:title,detail:text,icon:'card',examine:print,keepsake:true};
    doc.actions[id]={room:roomId,once:true,effects:[{op:'give',item:id}],message:title+' added to your bag.',sound:'paper'};
  }else{
    doc.actions[id]={room:roomId,page:{title,illustration:print},effects:[{op:'note',text:title+'\n'+text}],sound:'paper'};
  }
  if(after)node.visible=node.visible?{all:[{done:after},node.visible]}:{done:after};
  if(node.visible)control.enabled=structuredClone(node.visible);
  if(motion){
    node.motion=structuredClone(motion);
    const open={fact:[motion.fact,true]};
    control.enabled=control.enabled?{all:[open,control.enabled]}:open;
  }
  (edits.nodes??={})[id]=node;
  (edits.controls??={})[id]=control;
}

// A placed prop owns just its mesh, hit area, action and optional item.
// If another rule references it the normal room-kit validator refuses the
// whole transaction and the user can detach that rule first.
export function removeProp(doc,roomId,id){
  const edits=doc.rooms[roomId];
  requireField(edits?.controls?.[id]?.mesh===id&&edits.nodes?.[id]?.type==='box'&&
    doc.actions[id]?.room===roomId,'Choose a placed note or card.');
  delete edits.controls[id];
  delete edits.nodes[id];
  delete doc.actions[id];
  delete doc.items[id];
}
