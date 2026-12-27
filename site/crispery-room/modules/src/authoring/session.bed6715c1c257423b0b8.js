import {SaveStore} from '../core/save-store.js';
import {assembleHouse,readSource} from './house.js';

// Store only the small, versioned source. A failed edit never replaces
// the rendered house, history or the previous usable disk checkpoint.
export function authoringSession(base,source,storage,draftId='crispery-room-edits'){
  const drafts=new SaveStore({id:draftId,version:1,storage,validate:readSource});
  let current=readSource(source),pack=assembleHouse(base,current),warning='';
  const undo=[],redo=[];
  function load(doc){
    const next=readSource(doc);
    return {doc:next,pack:assembleHouse(base,next)};
  }
  const last=drafts.load();
  if(last)try{
    const next=load(last);
    current=next.doc;pack=next.pack;
  }catch(e){warning='Local edits could not be opened. '+e.message;}
  if(!warning&&drafts.blocked)warning='Local edits are protected. Export a copy before closing.';
  if(drafts.status==='session-only')warning='This browser cannot save locally. Export the edit file.';
  let saved=JSON.stringify(current);
  function restore(next){
    current=next.doc;pack=next.pack;
    return pack;
  }
  function change(mutator){
    const doc=structuredClone(current);
    mutator(doc);
    return replace(doc);
  }
  function replace(doc){
    const next=load(doc);
    if(JSON.stringify(current)===JSON.stringify(next.doc))return pack;
    undo.push(current);
    if(undo.length>28)undo.shift();
    redo.length=0;
    return restore(next);
  }
  function transfer(from,to){
    if(!from.length)return pack;
    const next=load(from.at(-1));
    from.pop();to.push(current);
    return restore(next);
  }
  return {
    change,replace,warning,pack:()=>pack,source:()=>structuredClone(current),
    undo:()=>transfer(undo,redo),redo:()=>transfer(redo,undo),
    canUndo:()=>!!undo.length,canRedo:()=>!!redo.length,
    reset:()=>replace(source),dirty:()=>saved!==JSON.stringify(current),
    save(){
      if(!drafts.write(current)){
        if(drafts.status==='other-tab')throw Error('Another tab saved first. Export this copy before reloading.');
        throw Error('Could not save locally. Use Export edits to keep this copy.');
      }
      saved=JSON.stringify(current);
    }
  };
}
