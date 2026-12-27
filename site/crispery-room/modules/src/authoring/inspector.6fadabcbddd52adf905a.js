import {parseBoundedJSON} from '../vendor/axioms/checkpoints/bounded-json.js';
import {roomEdits,setClue,patchObject} from './house.js';
import {moveObject} from './placement.js';
import {element,button,field,select,vector,line,section} from './fields.js';

function objectFields(root,room,node,apply){
  const parent=element(root,'div','','ed-fields');
  const position=vector(parent,'Position · metres',node.position);
  const group=section(parent,'Dimensions & finish');
  const size=vector(group,node.type==='mesh'?'Vertex scale':'Size · metres',node.size);
  const turn=vector(group,'Rotation · degrees',(node.rotation||[0,0,0]).map(n=>Number((n*180/Math.PI).toFixed(4))));
  const initial=turn();
  const row=line(group);
  const colour=field(row,'Colour','#'+node.color.toString(16).padStart(6,'0'),'color');
  const material=select(row,'Surface',['plain','wood','metal','stone','tile'].map(m=>[m,m]),node.material||'plain');
  if(node.print)element(group,'p','The printed design covers the base colour.');
  button(parent,'Apply object',()=>apply(doc=>{
    const p=position(),dims=size(),angles=turn();
    const patches=roomEdits(doc,room.id).nodes??={};
    if(p.some((v,i)=>v!==node.position[i]))moveObject(doc,room,node,p);
    const values={},tint=parseInt(colour.value.slice(1),16);
    if(dims.some((v,i)=>v!==node.size[i]))values.size=dims;
    if(angles.some((v,i)=>v!==initial[i]))values.rotation=angles.map(v=>v*Math.PI/180);
    if(tint!==node.color)values.color=tint;
    if(material.value!==(node.material||'plain'))values.material=material.value;
    if(Object.keys(values).length){
      patchObject(patches,node.id,values);
      const hit=doc.rooms[room.id].controls?.[node.id];
      if(hit?.mesh===node.id&&hit.action===node.id){
        if(values.size)hit.size=dims.map((d,i)=>d+[.015,.013,.033][i]);
        if(values.rotation)hit.orientation=values.rotation;
      }
    }
  }),'apply');
}

function controlFields(root,pack,room,control,apply){
  const parent=element(root,'div','','ed-fields');
  const action=pack.actions[control.action];
  const note=action.effects.find(e=>e.op==='note');
  let text,heading,copy;
  if(action.page&&note){
    heading=field(parent,'Clue title',action.page.title);
    copy=note.text.startsWith(action.page.title+'\n')?note.text.slice(action.page.title.length+1):note.text;
    text=field(parent,'Clue text',copy,'textarea');
    text.rows=5;
    text.className='ed-copy';
  }
  const item=pack.items[control.action];
  let itemName,description;
  if(item?.keepsake){
    itemName=field(parent,'Bag name',item.name);
    description=field(parent,'Examine text',item.detail,'textarea');
    description.className='ed-copy';
  }
  // The displayed label and the readable text are distinct. Give the
  // writing space precedence when the selected object has a story.
  const primary=text||description;
  let name;
  if(!primary)name=field(parent,'Object label',control.label);
  const gate=section(parent,'Requirements & feedback');
  if(primary)name=field(gate,'Object label',control.label);
  const needs=action.when?.selected??'';
  const items=Object.entries(pack.items).map(([id,v])=>[id,v.name]);
  let requirement;
  if(!action.when||needs||action.when.all?.length===0)requirement=select(gate,'Required item',
    [['','No item'],...items.filter(([id])=>id!==control.action)],needs);
  else element(gate,'p','This object has a rule with multiple conditions. Edit its rule below.');
  const blocked=field(gate,'When blocked',action.blocked||'','textarea');
  const message=field(gate,'On success',action.message||'','textarea');
  button(parent,'Apply interaction',()=>apply(doc=>{
    if(!name.value.trim())throw Error('Enter an object label.');
    const edits=roomEdits(doc,room.id);
    if(name.value!==control.label)patchObject(edits.controls??={},control.id,{label:name.value});
    const updates={};
    if(requirement&&requirement.value!==needs){
      updates.when=requirement.value?{selected:requirement.value}:{all:[]};
      if(requirement.value&&!blocked.value.trim())updates.blocked='Something is missing.';
    }
    if((action.blocked||'')!==blocked.value)updates.blocked=blocked.value;
    if((action.message||'')!==message.value)updates.message=message.value;
    if(Object.keys(updates).length)patchObject(doc.actions,control.action,updates);
    if(text&&(heading.value!==action.page.title||text.value!==copy))setClue(doc,pack,control.action,heading.value,text.value);
    if(itemName&&(itemName.value!==item.name||description.value!==item.detail)){
      if(!itemName.value.trim()||!description.value.trim())throw Error('Give the card a name and text.');
      patchObject(doc.items,control.action,{name:itemName.value.trim(),detail:description.value.trim()});
    }
  }),'apply');
  const advanced=section(root,'Room-kit data');
  advanced.className='ed-fields';
  element(advanced,'p','Edit the current control and its linked action. These two fields apply together.');
  const trigger=field(advanced,'Control JSON',JSON.stringify(control,null,2),'textarea');
  const effects=field(advanced,'Action JSON',JSON.stringify(action,null,2),'textarea');
  for(const el of [trigger,effects]){el.rows=8;el.spellcheck=false;el.className='source';}
  button(advanced,'Apply data',()=>apply(doc=>{
    const c=parseBoundedJSON(trigger.value,32000),a=parseBoundedJSON(effects.value,32000);
    if(c.id!==control.id||c.action!==control.action||!Array.isArray(a.effects))throw Error('Keep the control ID, action link and effects.');
    patchObject(roomEdits(doc,room.id).controls??={},control.id,c);
    patchObject(doc.actions,c.action,a);
  }));
}
export function inspect(parent,{room,pack,nodeId,controlId,pick,apply}){
  const node=room.nodes.find(n=>n.id===nodeId);
  const controls=node?room.controls.filter(c=>c.mesh===node.id):[];
  const control=controls.find(c=>c.id===controlId)||controls[0];
  if(controls.length>1)select(parent,'Control',controls.map(c=>[c.id,c.id]),control.id,id=>pick(node.id,id));
  if(control)controlFields(parent,pack,room,control,apply);
  const choices=room.nodes.map(n=>[n.id,n.id]);
  select(parent,'Object',[['','Select in the room…'],...choices],node?.id||'',id=>pick(id));
  if(!node){
    element(parent,'p','Click an object to inspect its shape and rules. Drag a flat prop to place it on the same surface.');
    return;
  }
  if(node.motion)element(parent,'p','Moving part · '+node.motion.fact+'. The other parts keep their own positions.');
  objectFields(parent,room,node,apply);
  if(!control)element(parent,'p','This surface has no direct action. Click a handle or choose an interactive object.');
}
