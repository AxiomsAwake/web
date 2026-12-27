import {bindPointerGestures} from '../vendor/axioms/input/pointer-gestures.js';
import {actionAvailability} from '../core/rules.js';
import {PACK_LIMITS,validatePack} from '../core/room-pack.js';
import {ticketDesign} from '../packs/sunday/ticket.js';
import {recoverTemplate} from './template.js';
import {authoringSession} from './session.js';
import {SOURCE_LIMIT,addProp,removeProp,roomEdits,patchObject} from './house.js';
import {moveObject,dragPosition,mountPaper,translatePreview} from './placement.js';
import {button,element,field,line,select,section} from './fields.js';
import {inspect} from './inspector.js';

function download(name,content){
  const link=document.createElement('a');
  link.download=name;
  const pretty=name==='house.json'?JSON.stringify(content,null,2)+'\n':'';
  const data=new Blob([pretty&&pretty.length<=SOURCE_LIMIT?pretty:JSON.stringify(content)],{type:'application/json'});
  link.href=URL.createObjectURL(data);
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),5000);
}

export async function roomEditor(published,{source,originals},draftId){
  const base=recoverTemplate(published,originals);
  await import('../vendor/axioms/editor/authoring-host.js');
  const files=window.AxiomsAuthoring;
  const session=authoringSession(base,source,undefined,draftId);
  let api,rail,inspector,status,undo,redo,save,bar,marker,unfold,selection='',control='',tab='Object',placing=null;
  let targetRoom=base.startRoom,currentView='',editing=true,drag=null,resumeDraft=null;
  let pending=null,discard,more;
  const pack=session.pack;
  const room=()=>pack().rooms.find(r=>r.id===targetRoom);
  const node=()=>room().nodes.find(n=>n.id===selection);
  function placedPaper(){
    const doc=session.source(),added=doc.rooms[targetRoom];
    return added?.controls?.[selection]?.mesh===selection&&added.nodes?.[selection]?.type==='box'&&
       added.controls[selection].action===selection&&doc.actions[selection]?.room===targetRoom;
  }

  function say(text,failed=false){
    if(failed&&editing&&rail.hidden){
      placing=null;state();fold(false);
    }
    status.textContent=text;
    status.classList.toggle('warning',failed);
  }
  function fold(hidden){
    rail.hidden=hidden||!editing;
    unfold.hidden=!hidden||!editing;
    unfold.textContent=placing?'Cancel placement':'Show editor';
  }
  function show(){
    const cancelled=!!placing;
    placing=null;
    state();fold(false);
    if(cancelled)say('Placement cancelled.');
  }
  function frame(){
    if(!api||!marker)return;
    const active=editing&&tab==='Object'&&node();
    const q=active&&api.objectPoint(active);
    marker.hidden=!q?.visible;
    if(q?.visible){
      marker.style.left=q.x+'px';marker.style.top=q.y+'px';
      marker.textContent=drag?.to?drag.to.map(v=>v.toFixed(2)).join(' / '):active.id;
      marker.classList.toggle('obscured',!!drag?.blocked);
      if(drag?.blocked)marker.textContent='Hidden here';
    }
  }
  function previewPose(poses){
    if(drag?.to)translatePreview(poses,drag.node,drag.to);
  }
  function state(){
    undo.disabled=!!pending||!session.canUndo();redo.disabled=!!pending||!session.canRedo();
    save.classList.toggle('changed',!!pending||session.dirty());
    discard.hidden=!pending;
    document.body.classList.toggle('placing-prop',!!placing);
  }
  // The Save and Play buttons are always in view. Include the fields
  // being typed, even when their local Apply button is below the fold.
  function typing(event){
    const group=event.target.closest('.ed-fields');
    if(!group||pending)return;
    pending=group.querySelector('button');
    for(const field of inspector.querySelectorAll('input,select,textarea,button')){
      if(!group.contains(field))field.disabled=true;
    }
    state();say(pending.textContent+' when ready.');
  }
  function finishFields(){
    if(!pending)return true;
    if(tab==='Add'){
      say('Place this object or discard it first.',true);
      return false;
    }
    pending.click();
    return !pending;
  }
  function scrollCue(){
    const remaining=inspector.scrollHeight-inspector.clientHeight;
    more.hidden=remaining<=1;
    const atEnd=inspector.scrollTop>=remaining-2;
    more.textContent=atEnd?'Top ↑':'More ↓';
    more.title=atEnd?'Return to the first fields':'Show more fields';
  }
  function render(){
    pending=null;
    state();
    frame();
    for(const b of rail.querySelectorAll('[data-page]'))b.setAttribute('aria-pressed',String(b.dataset.page===tab));
    inspector.replaceChildren();
    inspector.classList.toggle('ed-fields',tab==='Puzzle'||tab==='Add');
    if(tab==='Object')objects();
    if(tab==='Add')place();
    if(tab==='Puzzle')lock();
    if(tab==='Files')filePage();
    inspector.scrollTop=0;
    scrollCue();
  }
  function navigate(page){
    if(!finishFields())return;
    placing=null;tab=page;render();say('');
  }
  function pick(id,buttonId=''){
    selection=id;control=buttonId||room().controls.find(c=>c.mesh===id)?.id||'';tab='Object';placing=null;
    fold(false);
    render();
    const c=room().controls.find(b=>b.id===control);
    if(c){
      const s=api.current().state;
      const availability=actionAvailability(pack(),s,c.action,{selected:s.selection});
      say(availability.available?'Ready · '+c.label:'Rule · '+(availability.message||availability.reason));
    }else say('Selected '+id);
    // Page Down and the arrows act on the inspector after a scene pick.
    // On short screens, bring the actual writing into view too.
    inspector.focus({preventScroll:true});
    const copy=inspector.querySelector('.ed-copy');
    if(copy){
      const gap=copy.getBoundingClientRect().bottom-inspector.getBoundingClientRect().bottom;
      if(gap>0)inspector.scrollTop+=gap+10;
    }
  }
  function operation(run,message='Applied to the room',fresh=false){
    try{
      const before=pack(),next=run();
      if(before!==next){
        api.reset(next,targetRoom,fresh);
        if(fresh)currentView='';
      }
      if(!node())selection='';
      render();say(message);
      return true;
    }catch(error){say(error.message,true);return false;}
  }
  function apply(mutator,message,fresh){
    return operation(()=>session.change(mutator),message,fresh);
  }
  function jump(id){
    targetRoom=id;currentView='';selection='';control='';
    api.reset(pack(),id,true);
    navigate('Object');
  }
  function open(){
    say('');
    if(resumeDraft){
      resumeDraft();resumeDraft=null;
      bar.textContent='Edit house';
      say('Back in your draft. The room file made no changes.');
    }
    const {room,station}=api.current();
    if(room.id!==targetRoom)selection=control='';
    targetRoom=room.id;currentView=station;
    editing=true;placing=null;
    document.body.classList.add('editing-house');
    fold(false);bar.hidden=true;
    render();
  }
  function play(fresh=false){
    if(!finishFields())return;
    if(fresh){
      targetRoom=pack().startRoom;
      currentView='';
      api.reset(pack(),targetRoom,true);
    }
    placing=null;editing=false;marker.hidden=true;
    document.body.classList.remove('editing-house','placing-prop');
    fold(false);bar.hidden=false;api.canvas.focus();
  }

  function objects(){
    const r=room();
    const row=line(inspector);
    select(row,'Room',pack().rooms.map(r=>[r.id,r.title]),r.id,jump);
    const stationChoices=[['','Overview'],...r.views.map(v=>[v.title,v.title])];
    const choice=select(row,'View',stationChoices,currentView,v=>{
      currentView=v;
      api.visit(v);
    });
    if(currentView===null){
      const free=element(choice,'option','Free view');
      free.selected=free.disabled=true;
    }
    const links=r.controls.map(c=>[c.id,c.label]);
    select(inspector,'Interaction',[['','Pick a target…'],...links],control,id=>{
      const c=r.controls.find(v=>v.id===id);
      if(c)pick(c.mesh,c.id);
    });
    inspect(inspector,{pack:pack(),room:r,nodeId:selection,controlId:control,pick,apply});
    if(placedPaper()){
      button(inspector,'Remove placed object',()=>apply(doc=>removeProp(doc,targetRoom,selection),'Object removed. You can undo this.',true));
    }
    const station=section(inspector,'Save current camera');
    station.className='ed-fields';
    element(station,'p','Look around in Play, return here and give the view a name. Use an existing name to update it.');
    const v=field(station,'View name',currentView||'');
    button(station,'Save view',()=>{
      const name=v.value.trim();
      if(!name||name==='Overview')return say('Choose a name for a close-up.',true);
      const {eye,target}=api.current();
      if(apply(doc=>patchObject(roomEdits(doc,targetRoom).views??={},name,{eye,target}),'Saved camera · '+name)){
        currentView=name;render();
      }
    });
  }
  function place(){
    element(inspector,'h3','Place an object');
    const kind=select(inspector,'Type',[['note','Readable note'],['card','Collectible card']],'note',update);
    const id=field(inspector,'Stable ID');
    const title=field(inspector,'Name');
    const text=field(inspector,'Text','','textarea');text.rows=4;
    const help=element(inspector,'p');
    function update(){
      const card=kind.value==='card',index=room().controls.length+1;
      let name=kind.value+'-'+targetRoom+'-'+index;
      while(Object.hasOwn(pack().actions,name))name+='a';
      if(!id.value||id.value===id.dataset.guess)id.value=name;
      id.dataset.guess=name;
      if(!title.value||title.value===title.dataset.guess)title.value=card?'Swallow card':'Folded note';
      title.dataset.guess=card?'Swallow card':'Folded note';
      help.textContent=card?'The card goes in the bag. Players can examine it to read your text.':
        'The note opens on the spot and goes into the notebook.';
    }
    update();
    button(inspector,'Place on a surface',()=>{
      if(!text.value.trim())return say('Write the clue first.',true);
      placing={kind:kind.value,id:id.value.trim(),title:title.value.trim(),text:text.value.trim()};
      state();fold(true);
    },'apply');
    element(inspector,'p','Click a wall or tabletop. To hide a clue, open a drawer in Play and return to Edit house. Click the inside of the drawer or tuck the clue under a collectible card.');
    element(inspector,'p','For a two-step puzzle, place a card and a note. In the note’s Requirements & feedback, choose the card and write what happens when it’s missing.');
  }
  function lock(){
    element(inspector,'h3','Ticket & case');
    element(inspector,'p','Edit the printed grid. Choose one punched hole in each column. The lock and hint follow the ticket.');
    const {rows,holes}=session.source().ticket,grid=element(inspector,'div','','ed-grid');
    const digits=rows.map((row,i)=>[...row].map((d,j)=>{
      const value=field(grid,'',d);
      value.inputMode='numeric';value.maxLength=1;
      value.setAttribute('aria-label','Row '+(i+1)+' column '+(j+1));
      value.oninput=()=>update();
      value.onfocus=()=>value.select();
      return value;
    }));
    const options=[['0','Top'],['1','Middle'],['2','Bottom']];
    const cut=holes.map((hole,j)=>select(grid,['Left','Middle','Right'][j],options,String(hole),()=>update()));
    const key=element(inspector,'output');
    const read=()=>({rows:digits.map(row=>row.map(v=>v.value).join('')),holes:cut.map(v=>Number(v.value))});
    function update(){
      const t=read();
      for(const [i,row] of digits.entries())for(const [j,v] of row.entries())v.classList.toggle('hole',i===t.holes[j]);
      try{key.textContent='Combination   '+ticketDesign(t).code.join('  ·  ');}
      catch(error){key.textContent=error.message;}
    }
    update();
    button(inspector,'Apply puzzle',()=>apply(doc=>{doc.ticket=read();},'Ticket, case and hint updated. Preview restarted.',true),'apply');
    element(inspector,'p','This starts a fresh preview. Your regular escape stays untouched.');
    button(inspector,'Try from the entrance',()=>play(true));
  }
  function exportEdits(){download('house.json',session.source());}
  function chooseFile(limit,applyFile){
    files.pick('.json,application/json',limit,'crispery-room',(_id,status,name,data)=>{
      if(status==='cancelled')return;
      if(status!=='ok')return say(name,true);
      try{applyFile(new TextDecoder('utf-8',{fatal:true}).decode(data),name);}
      catch(error){say(error.message,true);}
    });
  }
  function filePage(){
    element(inspector,'h3','Local edits');
    element(inspector,'p','Save edits keeps a draft in this browser. Export the small house.json file to share edits with another author or keep them in packs/house.json.');
    button(inspector,'Export edits',exportEdits,'apply');
    button(inspector,'Import edits',()=>chooseFile(SOURCE_LIMIT*4,(text,name)=>
      operation(()=>session.replace(text),'Imported '+name+'. Review before saving.',true)));
    element(inspector,'h3','Playable data');
    element(inspector,'p','Give someone a room pack to play your version here. Back to edits restores their own draft and preview.');
    button(inspector,'Export room pack',()=>download('crispery-room.json',pack()));
    button(inspector,'Play room pack',()=>chooseFile(PACK_LIMITS.bytes,text=>{
      const next=validatePack(text);
      if(next.id!==published.id||next.presentation!==published.presentation||!next.rooms.every(r=>r.daylight)){
        throw Error('Choose a room pack exported from this house.');
      }
      resumeDraft=api.previewFile(next);
      bar.textContent='Back to edits';
      play();
    }));
    button(inspector,'Try from the entrance',()=>play(true));
    button(inspector,'Restore built-in design',()=>operation(session.reset,'Restored. You can undo this.',true));
    const exit=element(inspector,'a','Back to the game');
    exit.href='#play';
  }
  function connect(){
    const {canvas}=api;
    let pointer=null;
    function cancel(event){
      if(event?.pointerId!=null&&event.pointerId!==pointer)return;
      pointer=null;
      if(!drag)return;
      drag=null;api.invalidate();
    }
    canvas.addEventListener('pointerdown',e=>{
      if(editing&&e.button===0&&pointer===null&&api.checked())pointer=e.pointerId;
    });
    bindPointerGestures(canvas,{
      enabled:()=>editing&&(!!drag||api.checked()),dragThreshold:6,stepThreshold:1,
      classify:()=> 'continuous',stepDelta:()=>0,onStep(){},
      pick:(x,y)=>({x,y,hit:api.hit(x,y)}),
      onTap:({hit})=>{
        if(!hit)return placing&&say('Choose a solid surface in the room.',true);
        if(placing){
          if(hit.distance>4.5)return say('Choose a closer spot. Use a view to get nearer.',true);
          const {id,title,text,kind}=placing;
          let mount;
          if(apply(doc=>{
            mount=mountPaper(pack(),room(),api.current().state,hit);
            addProp(doc,pack(),targetRoom,id,mount.position,mount.rotation,title,text,kind,mount);
          })){
            pick(id,id);
            if(mount.after)say('Hidden under the card. Choose Play and lift the card to reveal it.');
            else if(mount.motion)say('Placed in the drawer. Try closing it in Play.');
          }
        }else if(finishFields()){
          const c=hit.control;
          pick(c?.mesh||hit.name,c?.id);
        }
      },
      onDrag:(start,dx,dy)=>{
        const {hit}=start;
        if(!hit||placing||pending||hit.name!==selection||!node())return;
        if(!drag)drag={x:start.x,y:start.y,node:node(),paper:placedPaper()};
        drag.x+=dx;drag.y+=dy;
        drag.to=dragPosition(api.current().eye,api.ray(drag.x,drag.y),hit,drag.node.position);
        drag.blocked=drag.paper&&drag.to&&api.obscured(drag.node,drag.to);
        api.invalidate();
      }
    });
    canvas.addEventListener('pointerup',event=>{
      if(event.pointerId!==pointer)return;
      const moved=drag;
      cancel(event);
      if(moved?.blocked)return say('Move cancelled. Another object covered the clue. Try a clear spot.',true);
      if(moved?.to&&editing&&moved.node===node()){
        apply(doc=>moveObject(doc,room(),moved.node,moved.to),'Object and attached control moved');
      }
    });
    for(const type of ['pointercancel','lostpointercapture','webglcontextlost'])canvas.addEventListener(type,cancel);
    addEventListener('blur',cancel);
    addEventListener('keydown',event=>{
      if(!editing)return;
      if(drag){
        if(event.key==='Escape'){
          canvas.releasePointerCapture(pointer);
          cancel();say('Move cancelled.');
        }
        return;
      }
      if(event.key==='Escape'&&rail.hidden){show();return;}
      if(event.ctrlKey||event.metaKey){
        const k=event.key.toLowerCase();
        if(k==='s'){event.preventDefault();save.click();}
        if(k==='z'&&!event.target.matches('input,textarea')){event.preventDefault();(event.shiftKey?redo:undo).click();}
      }
    });
    addEventListener('beforeunload',event=>{
      if(pending||session.dirty()){event.preventDefault();event.returnValue=true;}
    });
  }
  function attach(host){
    api=host;
    document.body.classList.add('house-author');
    rail=element(document.body,'aside');rail.id='room-editor';
    rail.setAttribute('aria-label','Room editor');
    const head=line(rail);
    element(head,'strong','Edit the house');
    button(head,'Hide',()=>fold(true));
    button(head,'Play',()=>play(),'apply');
    const tools=line(rail);
    undo=button(tools,'Undo',()=>operation(session.undo,'Undone'));
    redo=button(tools,'Redo',()=>operation(session.redo,'Redone'));
    save=button(tools,'Save edits',()=>{
      if(!finishFields())return;
      try{session.save();state();say('Saved on this device.');}catch(error){say(error.message,true);}
    });
    const tabs=element(rail,'div','','ed-tabs');
    for(const name of ['Object','Puzzle','Add','Files'])button(tabs,name,()=>navigate(name)).dataset.page=name;
    inspector=element(rail,'div','','ed-panel');
    inspector.id='edit-fields';
    inspector.tabIndex=0;
    inspector.setAttribute('role','region');
    inspector.setAttribute('aria-label','Editing fields');
    inspector.addEventListener('input',typing);
    const footer=element(rail,'div','','ed-foot');
    status=element(footer,'div','','ed-status');status.setAttribute('role','status');
    discard=button(footer,'Discard',()=>{render();say('Discarded the unapplied fields.');});
    more=button(footer,'More ↓',()=>{
      if(inspector.scrollTop+inspector.clientHeight>=inspector.scrollHeight-2)inspector.scrollTop=0;
      else inspector.scrollBy({top:Math.max(60,inspector.clientHeight-50)});
      scrollCue();
    });
    more.setAttribute('aria-controls',inspector.id);
    inspector.addEventListener('scroll',scrollCue);
    inspector.addEventListener('toggle',scrollCue,true);
    new ResizeObserver(scrollCue).observe(inspector);
    marker=element(document.body,'span');marker.id='edit-marker';marker.hidden=true;
    unfold=button(document.body,'Show editor',show);unfold.id='show-editor';
    unfold.setAttribute('aria-controls','room-editor');
    bar=button(document.body,'Edit house',open);bar.id='edit-again';
    connect();open();
    say(session.warning||'Click an object in the room.',!!session.warning);
  }
  return {attach,pack,editing:()=>editing,open,frame,previewPose,exportEdits};
}
