import {travel} from '../core/travel.js';
import {roomLoop} from './room-loop.js';
import {idleLighting,nearbyRooms,prepareNext,firstLighting,doorwaySteps} from './next-room.js';
import {DaylightCache} from '../rendering/daylight-cache.js';
import {inspection,tapButton} from './inspection.js';
import {handleDrag,tapPosition,resistedPull} from './handles.js';
import {returnPaths,retrace,rememberedDoors} from './return-paths.js';
import {guidance,labelFor,visibleReadings} from './guidance.js';
import {playerKeyboard,keyboardCues} from './keyboard.js';
import {SceneCache} from '../vendor/axioms/room-geometry/scene-cache.js';
import {RoomRenderer,V,exportGLB} from '../engine.js';
import {PhysicalControls,bindPhysicalInput,cameraRay} from '../core/interactions.js';
import {SaveStore,SAVE_LABELS} from '../core/save-store.js';
import {initialGame,restoreGame,dispatchGame,advanceGame,matches,canRevisit,visiting,actionAvailability} from '../core/rules.js';
import {testingState,testingRoom,testingItem,testingFact,testingCompleted} from '../core/testing.js';
import {packScene,packPoses,walkable} from '../core/scene.js';
import {SCENE_CACHE_BUDGET,lightContext} from '../rendering/room-profile.js';
import {examineItem} from './examine.js';
import {button,paragraph,heading,playGuide,pageTurn,showPage,showLock,showEnding,showPostcard,showAfterword,showHint,notebook,floorPlan} from './panels.js';
import {packShell} from './pack-shell.js';
import {approach,viewStrip,sideView} from './room-views.js';
import {fieldOfView,viewButtons,guideLayer,focusNext} from './viewpoints.js';
import {bagIcon,collectItem} from './bag.js';
import {carryItems,itemUse} from './carry.js';
import {houseSounds} from './foley.js';
import {walkingControls} from './walking.js';
import {toolIcons} from './tool-icons.js';

const el=id=>document.getElementById(id);

function download(text,name,type='application/json'){
  const a=document.createElement('a'),u=URL.createObjectURL(new Blob([text],{type}));
  a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);
}

/** Story preserves discovery. Test is an isolated, non-persistent sandbox. */
export async function mountPack(pack,{testing=false,routeId=pack.id,restore=restoreGame,migrate,storageId=pack.id,editor=null}={}) {
  const illustrated=pack.presentation==='illustrated';
  let label;
  const status=s=>{
    if(!label)return;
    label.textContent=SAVE_LABELS[s];
    label.classList.toggle('problem',!['ready','saved','migrated','recovered'].includes(s));
  };
  const storyStore=testing||editor?null:new SaveStore({
    id:storageId,version:pack.saveVersion,validate:x=>restore(pack,x),
    migrate:migrate?(payload,version)=>migrate(pack,payload,version):undefined,
    onStatus:status
  });
  let state=testing?testingState(pack):storyStore?.load()||initialGame(pack);
  if(testing)for(const id of Object.keys(pack.items||{}))state=testingItem(pack,state,id,1);
  const sceneCache=new SceneCache(SCENE_CACHE_BUDGET);
  const initial=pack.rooms.find(r=>r.id===state.room);
  const light=!testing&&!editor&&routeId!=='imported'&&initial.daylight?new DaylightCache(lightContext()):null;
  if(light)await firstLighting(prepareNext(light,sceneCache,initial));
  const cover=el('coast');
  if(cover)cover.width=0;
  packShell(testing,illustrated);
  const canvas=el('scene'),dialog=el('pack-dialog');
  const fromKeys=illustrated?keyboardCues(dialog):()=>false;
  label=el('save-label');
  if(storyStore)status(storyStore.status);
  let room,visualRoom,meshes,physical,renderer,views,graphics,poses={},motion={},selected=state.selection;
  let eye,yaw=0,pitch=0,last=0,dirty=true,lastSave=0,tick=0,guideDirty=true,moving=false;
  const loop=roomLoop(frame);
  let ahead,crossing=false,interrupted=false;
  const restoring=document.createElement('dialog');
  restoring.id='graphics-recovery';
  restoring.setAttribute('aria-label','Restoring the view');
  restoring.oncancel=event=>event.preventDefault();
  document.body.append(restoring);
  const settled=()=>!interrupted&&!restoring.open&&!crossing&&!dirty&&!guideDirty&&!moving;
  function invalidate(){ahead?.pause();dirty=true;loop.wake();}
  let preview=null,inTransit,zoom=1,fov=fieldOfView(innerWidth,innerHeight,illustrated);
  function reframe(){
    fov=fieldOfView(innerWidth,innerHeight,illustrated,zoom);
    invalidate();
  }
  const lens=illustrated?inspection(canvas,el('reset-zoom'),value=>{zoom=value;reframe();}):null;
  const sounds=houseSounds();
  // GameDev's planner is the same UMD source in the hosted and single-file builds.
  const planModule=illustrated?await import('../vendor/axioms/motion/bounded-motion.js'):null;
  const planner=globalThis.AxiomsBoundedMotion??planModule;
  const strip=illustrated?viewStrip(el,()=>views,direction=>views.wide(sideView(room,yaw,direction))):null;
  let glide=null,arriving=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const forward=()=>[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];
  const enabled=c=>testing||matches(c.enabled,state,{selected});
  const atEnding=()=>state.ended&&!visiting(pack,state);
  const project=c=>renderer.project(physical.position(c,poses));
  const pick=(x,y)=>physical.pick(eye,cameraRay(x,y,innerWidth,innerHeight,forward(),fov),poses,enabled);
  function pointAt(x,y){
    if(!illustrated)return pick(x,y);
    const ray=cameraRay(x,y,innerWidth,innerHeight,forward(),fov);
    const hit=physical.trace(eye,ray,poses,enabled);
    if(!hit)return views.near(physical.surface(eye,ray,poses)?.name);
    if(hit.control.readDistance&&hit.distance>hit.control.readDistance){
      const view=views.near(hit.control.mesh);
      if(view)return view;
    }
    if(hit.distance<physical.reach)return tapPosition(hit.control,hit.horizontal,state.facts);
    return {kind:'approach',target:hit.control,label:'Look closer · '+labelFor(pack,state,hit.control,selected)};
  }
  const guides=guideLayer({pick,activate,describe,readout});
  const carry=illustrated?carryItems({
    enabled:()=>!editor?.editing()&&!crossing&&!glide&&!interrupted&&!dialog.open,
    begin:()=>el('toast').classList.remove('show'),
    locate:(item,x,y)=>{
      const top=document.elementFromPoint(x,y);
      if(top!==canvas&&!top?.closest('.room-guide'))return;
      // The card can cover a different action on the very same piece
      // of paper. Evaluate selection without writing the player's save.
      const c=physical.pick(eye,cameraRay(x,y,innerWidth,innerHeight,forward(),fov),
        poses,c=>matches(c.enabled,state,{selected:item}));
      if(!c||c.kind==='dial'||c.input||!itemUse(pack.actions[c.action].when))return;
      return {control:c,label:labelFor(pack,state,c,item)};
    },
    use:(item,target)=>{
      if(!state.inventory[item])return;
      if(!target)return notify('Back in your bag. Try a closer view or another object.');
      const previous=selected;
      selected=item;
      if(!send(target.control,target.control.value).changed)selected=previous;
    }
  }):null;

  function save(replace=false){
    if(!storyStore||location.hash.endsWith(':test'))return;
    state.view={eye:[...eye],yaw,pitch};
    storyStore.write(state,{replace});
  }
  let greeting,stride=0;
  function notify(text){
    if(!text)return;
    greeting=null;
    el('toast').textContent=text;el('toast').classList.add('show');
    clearTimeout(notify.timer);
    notify.timer=setTimeout(()=>el('toast').classList.remove('show'),Math.max(3700,Math.min(9500,text.length*73)));
  }
  function moveTo(position,target){
    preview=null;
    lens?.reset();
    keys.clear();
    if(document.activeElement?.classList.contains('room-guide'))document.activeElement.blur();
    const before={eye,yaw,pitch};
    eye=[...position];
    const dir=V.unit(V.sub(target,eye));
    yaw=Math.atan2(dir[0],-dir[2]);pitch=Math.asin(dir[1]);
    glide=illustrated&&!arriving&&!reduced&&!testing&&before.eye?
      approach(planner,room,before,{eye,yaw,pitch}):null;
    readout(null);invalidate();
  }
  function cross(id,enter){
    if(crossing)return;
    const dest=pack.rooms.find(r=>r.id===id);
    const steps=light&&dest.daylight&&doorwaySteps(ahead,light,sceneCache,dest);
    if(!steps){enter();return;}
    // Keep the old camera, hit targets and checkpoint together until the
    // destination is ready. No second click can move either snapshot.
    crossing=true;
    keys.clear();loop.pause();
    dialog.close();
    const surfaces=[canvas,el('guide-layer'),el('hud'),el('bottom')];
    for(const node of surfaces)node.inert=true;
    el('toast').classList.remove('show');
    const label=el('passage');
    label.textContent='Entering '+(dest.title||dest.id)+'…';
    const start=performance.now();
    firstLighting(steps).then(enter,()=>{
      notify('That room could not be prepared. Try the door again.');
    }).finally(()=>{
      for(const node of surfaces)node.inert=false;
      label.textContent='';
      crossing=false;
      // Loading time must not cook the cake or count against a player.
      const now=performance.now();
      tick=tick?Math.min(now,tick+now-start):now;
      last=now;focusRoom();invalidate();
    });
  }
  function focusRoom(){
    if(fromKeys()&&!crossing&&!dialog.open&&document.body.dataset.ready==='true')canvas.focus({preventScroll:true});
  }
  function setRoom(){
    arriving=true;glide=null;
    ahead?.take();
    preview=null;
    lens?.reset();
    keys.clear();
    walking.reset();
    guides.clear();readout(null);canvas.style.cursor='grab';
    room=pack.rooms.find(r=>r.id===state.room);
    if(illustrated)sounds.enter(room.ambience);
    stride=0;
    visualRoom=testing?{...room,nodes:room.nodes.map(n=>({...n,visible:undefined}))}:room;
    meshes=sceneCache.get((testing?'test:':'story:')+room.id,()=>packScene(visualRoom));
    renderer.setRoom(room.bounds,room);renderer.upload(meshes);
    physical=new PhysicalControls(room.controls);physical.setMeshes(meshes);
    motion={};inTransit=undefined;poses=packPoses(visualRoom,state,motion,1,true).poses;
    views=viewButtons(room,moveTo,strip?.active,after=>!after||testing||!!editor?.editing()||state.completed.includes(after));
    if(state.view){
      eye=[...state.view.eye];yaw=state.view.yaw;pitch=state.view.pitch;
      views.recall(eye,forward());
    }else views.visit(0);
    arriving=false;strip?.close();
    invalidate();
    el('room-title').textContent=(testing?'TEST · ':'')+(room.title||room.id);
    document.body.dataset.room=room.id;
    refresh();
    focusRoom();
  }
  function describe(c){
    if(!c)return '';
    if(c.kind==='view'||c.kind==='approach')return c.label;
    if(c.reading){
      const {variable,labels,during}=c.reading;
      return c.label+'  ·  '+(during&&inTransit?.has(variable)?during:labels[state.facts[variable]]);
    }
    const value=state.facts[c.variable];
    return c.kind==='dial'?c.label+'  ·  '+(c.values?.[value]??value):labelFor(pack,state,c,selected);
  }
  const displayed=new Set();
  let lastInstruments='';
  let shownControl=null;
  function readout(c){
    const node=el('control-readout'),label=displayed.has(c?.id)?'':describe(c);
    shownControl=label?c:null;
    if(node.textContent!==label)node.textContent=label;
  }
  function instruments(){
    displayed.clear();
    const pieces=[];
    const positions=new Map();
    const {meter,controls}=visibleReadings(room,state,enabled,c=>{
      if(c.readDistance&&Math.hypot(...V.sub(physical.position(c,poses),eye))>c.readDistance)return false;
      const {x,y,visible}=project(c);
      if(c.reading&&c.cluster)positions.set(c,x);
      return visible&&Math.abs(x-innerWidth/2)<innerWidth*.43&&Math.abs(y-innerHeight/2)<innerHeight*.32&&pick(x,y)?.id===c.id;
    });
    // Carrying a setting across the table must also move its caption.
    // Reuse the actual projections so the row agrees from either side.
    if(controls.length>1&&controls.every(c=>positions.has(c)&&c.cluster===controls[0].cluster)){
      controls.sort((a,b)=>positions.get(a)-positions.get(b));
    }
    if(meter){
      pieces.push(meter.label+'   '+(state.facts[meter.fact]+meter.offset)+meter.suffix);
    }
    // Read engraved values together when the corresponding dials face the camera.
    for(const c of controls){pieces.push(c.inscription||describe(c));displayed.add(c.id);}
    for(const t of state.timers)if(pack.actions[t.action]?.sound==='bell')pieces.push(Math.ceil(t.remaining)+' s');
    const key=pieces.join('     /     ');
    if(lastInstruments===key)return;
    lastInstruments=key;
    const meterStrip=el('instruments');
    if(!illustrated){meterStrip.textContent=key;return;}
    meterStrip.replaceChildren(...pieces.map(piece=>{
      const cell=document.createElement('span'),values=piece.split(/\s+·\s+/);
      if(values.length===2){
        const caption=document.createElement('small');caption.textContent=values.shift();
        cell.append(caption,' ');
      }
      cell.append(values.join('  ·  '));
      return cell;
    }));
  }
  function refresh(){
    carry?.cancel();
    if(ahead)ahead.offer(nearbyRooms(pack,state,room,renderer.baked));
    el('pack-title').textContent=pack.title;
    const mapLabel=testing?'All rooms':'Paths';
    if(el('house-map').textContent!==mapLabel)el('house-map').textContent=mapLabel;
    const finished=atEnding()&&!testing&&pack.finale;
    el('pack-use').textContent=finished?(pack.finale.postcard?'Postcard':'Ending'):'Use';
    el('pack-use').title=finished?'Revisit your escape (E)':'Use the object at the centre (E)';
    const hintLabel=finished?'Ending':'Hint';
    if(el('pack-hint').textContent!==hintLabel)el('pack-hint').textContent=hintLabel;
    if(illustrated){
      // At the end the same action becomes a keepsake, not a camera tool.
      const slot=document.querySelector(finished?'.look-footer':'.primary-actions');
      if(el('pack-use').parentElement!==slot)slot.append(el('pack-use'));
      el('pack-hint').title=hintLabel+' (H)';
      toolIcons();
      el('view-keys').textContent='0–'+views.refresh();
    }
    const keepsakes=pack.keepsakes?.filter(id=>state.completed.includes(id)).length;
    el('pack-progress').textContent=testing?'TEST SANDBOX':atEnding()?'ESCAPED':pack.keepsakes?
      keepsakes+' / '+pack.keepsakes.length+'  '+pack.finale.collectible:state.completed.length+' DISCOVERIES';
    if(!state.inventory[selected])selected=null;
    state.selection=selected;
    if(illustrated)el('examine').hidden=!selected;
    el('pack-selected').textContent=selected?pack.items[selected].name+' selected':testing?'All test items available':'Choose an item to use';
    const inventory=el('inventory'),scroll=inventory.scrollLeft;
    // Short landscape screens put a pair at opposite edges. Preserve
    // the second item's side when the first disappears, including on
    // further selection changes. This is layout only, never save data.
    const rightSlot=inventory.children[1]?.dataset.item??inventory.querySelector('.right-slot')?.dataset.item;
    const focused=document.activeElement?.dataset.item;
    inventory.replaceChildren();
    for(const [id,count] of Object.entries(state.inventory)){
      if(!count)continue;
      const b=button(inventory,pack.items[id].name+(count>1?' ×'+count:''),()=>{
        selected=selected===id?null:id;
        if(illustrated)sounds.play('item');
        refresh();save();
        if(selected)notify(pack.items[id].name+(fromKeys()?' selected. Press F to choose a target, then Enter.':' selected. Tap where you want to use it.'));
      },{className:'inventory-item'+(selected===id?' selected':''),dataset:{item:id}});
      const icon=bagIcon(pack.items[id]);
      if(icon)b.prepend(icon);
      b.setAttribute('aria-pressed',String(id===selected));
      carry?.bind(b,id);
      if(id===focused)b.focus({preventScroll:true});
    }
    if(illustrated&&inventory.childElementCount===1&&inventory.firstElementChild.dataset.item===rightSlot){
      inventory.firstElementChild.classList.add('right-slot');
    }
    inventory.scrollLeft=scroll;
    document.body.classList.toggle('has-items',!!inventory.children.length);
    if(illustrated&&selected&&inventory.scrollWidth>inventory.clientWidth){
      const target=[...inventory.children].find(b=>b.dataset.item===selected);
      target?.scrollIntoView({inline:'nearest',block:'nearest'});
    }
    if(illustrated&&!dirty&&!moving)readout(pick(innerWidth/2,innerHeight/2));
    if(testing)el('save-label').textContent='TEST ONLY · STORY SAVE UNTOUCHED';
    guideDirty=true;loop.wake();
  }
  let stopReading;
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    stopReading?.();stopReading=null;
    if(!crossing&&!dirty&&!document.activeElement?.matches('.room-guide:focus-visible')){
      readout(pick(innerWidth/2,innerHeight/2));
    }
  });
  function modal(title,kind=''){
    carry?.cancel();
    stopReading?.();stopReading=null;
    keys.clear();walking.clear();readout(null);dialog.className=kind;
    el('dialog-title').textContent=title;
    el('dialog-body').replaceChildren();
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    if(illustrated&&dialog.matches('.letter-page,.ending-page,.souvenir-page,.afterword'))stopReading=pageTurn(dialog);
    return el('dialog-body');
  }
  function ending(){
    const page=pack.finale?.afterword;
    const chosen=page?.remember&&state.facts[pack.actions[page.remember].effects[0].fact];
    showEnding(modal,dialog,pack,state,testing,confirmRestart,postcard,()=>notify(chosen?'Tap the little plate to see your family picture again.':page?.cue));
  }
  function postcard(){showPostcard(modal,pack,state,ending);}
  function send(control,value){
    const action=pack.actions[control.action],before=state.room,wasOver=state.ended;
    const result=dispatchGame(pack,state,control.action,{value,selected});
    if(illustrated)sounds.play(result.changed?(action.sound||(action.page?'paper':control.kind)):'blocked');
    if(preview?.advance){preview=null;invalidate();}
    if(!result.changed){
      if(illustrated&&!reduced&&!preview&&result.reason==='condition-failed'){
        preview=resistedPull(room,control,state.facts);
        if(preview)invalidate();
      }
      notify(result.message);return result;
    }
    const item=illustrated&&!testing&&before===result.state.room&&action.effects.find(e=>e.op==='give')?.item;
    const from=item&&project(control);
    if(before!==result.state.room)cross(result.state.room,apply);
    else apply();
    return result;

    function apply(){
      state=result.state;
      if(before!==state.room){
        setRoom();dialog.close();
      }else{
        const focus=pack.actions[result.triggered]?.focusView||action.focusView;
        if(focus&&(!action.offMessage||state.facts[action.effects[0].fact]))views.show(focus);
        refresh();
        if(item&&state.inventory[item])collectItem(el('inventory'),item,from,reduced);
      }
      if(action.effects.some(e=>e.op==='schedule'))tick=performance.now();
      save();invalidate();
      readout(null);
      el('toast').classList.remove('show');
      if(atEnding()&&(!wasOver||before!==state.room))ending();
      else if(action.page)showPage(modal,action,state,null,pack);
      else if(control.kind==='dial')notify(describe(control));
      else if(before===state.room||!illustrated)notify(result.message);
    }
  }
  function activate(c,step){
    if(c?.kind==='view')return views.visit(c.index);
    if(c?.kind==='approach'){
      const target=c.target;
      if(!enabled(target)||!room.controls.includes(target))return;
      if(!views.face(target,physical,poses,enabled)||pick(innerWidth/2,innerHeight/2)!==target){
        notify('Out of reach. Try another view or walk closer.');
        return;
      }
      // Read the page the player just chose. For a mechanism let them
      // see it up close before committing to a change.
      if(pack.actions[target.action].page||target.kind==='portal'&&canRevisit(pack,state))return activate(target);
      notify(describe(target)+' · Tap it here or press Use.');
      return;
    }
    if(!c||!enabled(c))return;
    if(state.ended&&pack.finale?.afterword?.action===c.action){
      const a=pack.actions[c.action];
      if(a.room!==state.room||!matches(a.when,state))return;
      return showAfterword(modal,dialog,pack,state,()=>sounds.play(a.sound||'paper'),(action,value)=>{
        const result=dispatchGame(pack,state,action,{value});
        if(result.changed){state=result.state;save();invalidate();}
      });
    }
    if(c.kind==='dial'){
      const d=pack.variables[c.variable],min=d.min??0,max=d.max??9;
      if(step===undefined&&c.pressEnds&&c.press!==undefined)return send(c,c.press);
      return send(c,min+((state.facts[c.variable]-min+(step??1)+(max-min+1))%(max-min+1)));
    }
    if(c.input)return showLock(modal,dialog,c,value=>send(c,value));
    return send(c,c.value);
  }
  function currentPaths(){
    const mapped=illustrated&&pack.plan;
    const body=modal('Current paths',mapped?'map-page paper-page':'');
    const paths=returnPaths(pack,state);
    if(mapped){
      const note=canRevisit(pack,state)?'Go back for anything you missed. Your escape time is safe.':
        paths.size?'Walk back to a room or face a new door. Tap the door to go through.':
        'Choose a room to face its door. Then tap the door to go through.';
      paragraph(body,note).className='map-key';
    }else{
      if(paths.size)paragraph(body,'Tap an underlined room to walk back there. Only doors you’ve opened can be used.');
      if(!state.ended)paragraph(body,paths.size?'Or face a nearby door, then open it yourself.':'Choose a door below to face it. Tap the door to go through.');
    }
    // A visible lock stays on the plan even when the selected key makes
    // the latch the active surface. Facing it never executes either action.
    const focus=c=>enabled(c)?c:room.controls.find(latch=>latch.id===c.lockControl&&enabled(latch));
    const exits=room.controls.filter(c=>c.kind==='portal'&&focus(c)&&(c.lockControl||matches(pack.actions[c.action]?.when,state)));
    function face(c){
      const target=focus(c);
      if(!target||!views.face(target,physical,poses,enabled))return notify('Find a clear view of the door first.');
      dialog.close();
      notify(describe(target)+(fromKeys()?'  ·  Press E.':'  ·  Tap the door.'));
    }
    floorPlan(body,pack,state,exits,paths,(to,door)=>{
      const next=retrace(pack,state,to,r=>sceneCache.get('story:'+r.id,()=>packScene(r)));
      dialog.close();
      if(!next){notify('Something blocks that path. Try the door from here.');return;}
      cross(next.room,()=>{
        state=next;selected=next.selection;
        el('toast').classList.remove('show');
        setRoom();sounds.play('portal');
        if(door&&room.controls.includes(door)&&enabled(door))face(door);
        save();
        if(atEnding())notify('Back in the garden. Choose Ending to see your keepsakes.');
      });
    },mapped?face:null,mapped?rememberedDoors(pack,state,paths):undefined);
    if(!exits.length)paragraph(body,state.ended?'You made it outside.':'No open path from here yet. Keep exploring.');
    const nearby=mapped?document.createElement('div'):body;
    if(mapped&&exits.length){
      nearby.className='map-doors';body.append(nearby);
      heading(nearby,'From here');
    }
    for(const c of exits)button(nearby,c.faceLabel||c.label,()=>face(c));
  }
 function testTools(){
  const body=modal('Test sandbox');paragraph(body,'This state is transient and never reads or writes the Story checkpoint. Teleports, granted items and state edits are testing conveniences; puzzle actions still go through the normal rule dispatcher.');
  button(body,'Return to Story mode',()=>{location.hash=routeId;});
  heading(body,'Rooms');for(const r of pack.rooms)button(body,(r.id===state.room?'● ':'')+(r.title||r.id),()=>{state=testingRoom(pack,state,r.id);selected=state.selection;setRoom();dialog.close();notify('Test jump: '+(r.title||r.id));},{dataset:{testRoom:r.id}});
  heading(body,'Inventory');for(const [id,item] of Object.entries(pack.items||{})){const owned=(state.inventory[id]||0)>0;button(body,(owned?'✓ ':'＋ ')+item.name,()=>{state=testingItem(pack,state,id,owned?0:1);if(!state.inventory[selected])selected=null;refresh();testTools();},{dataset:{testItem:id}});}
  heading(body,'Variables');for(const [id,def] of Object.entries(pack.variables||{})){
   const row=document.createElement('div');row.className='test-row';const label=document.createElement('span');label.textContent=id+' = '+String(state.facts[id]);row.append(label);
   if(def.type==='boolean'){button(row,state.facts[id]?'Set false':'Set true',()=>{state=testingFact(pack,state,id,!state.facts[id]);invalidate();refresh();testTools();},{className:'test-inline',dataset:{testFact:id}});}
   else {const input=document.createElement('input');input.value=String(state.facts[id]);input.type=def.type==='number'?'number':'text';if(def.min!==undefined)input.min=String(def.min);if(def.max!==undefined)input.max=String(def.max);row.append(input);button(row,'Set',()=>{const value=def.type==='number'?Number(input.value):input.value;try{state=testingFact(pack,state,id,value);invalidate();refresh();testTools();}catch(e){notify(e.message);}},{className:'test-inline',dataset:{testFact:id}});}
   body.append(row);
  }
  const once=Object.entries(pack.actions||{}).filter(([,a])=>a.once);if(once.length){heading(body,'One-time action markers');for(const [id] of once){const done=state.completed.includes(id);button(body,(done?'✓ ':'○ ')+id,()=>{state=testingCompleted(pack,state,id,!done);invalidate();refresh();testTools();},{dataset:{testAction:id}});}}
  heading(body,'Current-room controls');paragraph(body,'These buttons deliberately exist only in Test. They expose every authored control, including controls Story has not revealed. Normal action prerequisites still apply.');for(const c of room.controls)button(body,c.label,()=>{const result=activate(c);if(!c.input&&!state.ended&&dialog.open)testTools();return result;},{dataset:{control:c.id}});
  button(body,'Reset test sandbox',()=>{state=testingState(pack);for(const id of Object.keys(pack.items||{}))state=testingItem(pack,state,id,1);selected=null;setRoom();dialog.close();notify('Test sandbox reset.');},{className:'panel-action danger'});
 }

  function confirmRestart(){
    if(editor){
      state=initialGame(pack);selected=null;setRoom();dialog.close();tick=performance.now();return;
    }
    const body=modal('Discard Story progress?');
    paragraph(body,'This will start a fresh story in this browser. Export your save first to keep a copy.');
    button(body,'Keep playing',()=>dialog.close());
    button(body,'Confirm Story restart',()=>{
      state=initialGame(pack);selected=null;setRoom();save(true);dialog.close();
      tick=performance.now();notify(pack.description);
    },{className:'panel-action danger'});
  }
  function importSave(body){
    const input=document.createElement('input');input.type='file';input.accept='.json';
    input.onchange=async()=>{
      try{
        const f=input.files[0];
        if(!f||f.size>2000000)throw new Error('Choose a save under 2 MB.');
        const next=storyStore.import(await f.text());
        state=next;selected=state.selection;setRoom();save(true);dialog.close();
        tick=performance.now();notify('Story checkpoint restored.');
      }catch(e){paragraph(body,e.message).setAttribute('role','alert');dialog.scrollTop=dialog.scrollHeight;}
    };
    input.click();
  }
  function settings(){
    if(testing){testTools();return;}
    if(editor){editor.open();return;}
    const body=modal('Save & settings');
    if(illustrated){
      const row=()=>{
        const group=document.createElement('div');
        group.className='settings-row';body.append(group);return group;
      };
      const links=row();
      button(links,'Title screen',()=>{location.hash='';});
      if(pack.id==='last-sunday'&&routeId!=='imported')button(links,'Edit the house',()=>{location.hash='edit';});
      playGuide(body);
      if(state.ended)button(body,'Read the ending',ending);
      body.append(graphics);
      const audio=row();
      const sound=button(audio,'',()=>{sounds.toggle();soundLabel();});
      const air=room.ambience?button(audio,'',()=>{sounds.toggleAir();soundLabel();}):null;
      function soundLabel(){
        sound.textContent=sounds.available?'Sound effects '+(sounds.enabled?'on':'off'):'Sound unavailable';
        sound.setAttribute('aria-pressed',String(sounds.enabled));
        if(air){
          air.disabled=!sounds.enabled;
          air.textContent='Sea and birds '+(sounds.air?'on':'off');
          air.setAttribute('aria-pressed',String(sounds.air));
        }
      }
      sound.disabled=!sounds.available;soundLabel();
      if(el('playerFeedbackBtn'))button(body,'Give feedback',()=>{dialog.close();el('playerFeedbackBtn').click();});
      heading(body,'Your save');
    }
    paragraph(body,'Your room, view, bag and progress save here. Export a copy to play on another device.');
    button(body,'Export save',()=>{save();download(storyStore.export(state),pack.id+'-save.json');});
    button(body,'Import save',()=>importSave(body));
    button(body,'Protect browser storage',async()=>{
      let ok=false;
      try{ok=await navigator.storage?.persist?.();}catch{}
      paragraph(body,ok?'Browser storage protected. Keep a backup too.':'Protection unavailable. Keep an exported save.');
      dialog.scrollTop=dialog.scrollHeight;
    });
    button(body,'Export room model',()=>download(exportGLB(meshes),pack.id+'-'+room.id+'.glb','model/gltf-binary'));
    button(body,'Open isolated Test sandbox',()=>{location.hash=routeId+':test';});
    button(body,'Restart Story',confirmRestart,{className:'panel-action danger'});
    if(!illustrated)paragraph(body,'Drag to look. Use WASD to walk. E or Use activates the object at the centre. Tap visible objects directly.');
  }
  if(illustrated)el('control-readout').onclick=()=>{
    // Use the object named on this cue. A fresh centre pick here could
    // target an entirely different object after hovering or using F.
    if(shownControl&&!crossing&&!glide&&!interrupted&&!editor?.editing())activate(shownControl);
  };
  el('pack-use').onclick=()=>{
    if(atEnding()&&!testing&&pack.finale)return pack.finale.postcard?postcard():ending();
    const c=pick(innerWidth/2,innerHeight/2);
    if(c)activate(c);
    else notify(fromKeys()?'Press F to focus a nearby object, then Enter to use it.':'Aim the centre dot at a nearby object, or tap it directly. Try Guides to see what’s in reach.');
  };
  tapButton(el('dialog-close'),()=>dialog.close(),()=>dialog.open);
  el('house-map').onclick=()=>testing?testTools():currentPaths();
  el('pack-journal').onclick=()=>notebook(modal,pack,state);
  el('pack-hint').onclick=()=>{
    if(atEnding())return ending();
    const {hint,main}=guidance(pack,state,views.help());
    showHint(modal,hint,main);
  };
  el('pack-settings').onclick=settings;
  if(illustrated)el('examine').onclick=()=>examineItem(modal,pack,selected);
  el('pack-guides').onclick=()=>{
    const on=guides.switchMode();guideDirty=true;loop.wake();
    notify(on?'Guides on. Tap a gold dot, or press F to focus one and Enter to use it.':'Guides off.');
  };

  function walk(forwardStep,sideStep=0){
    const start=travel.stand(room,eye);
    if(!start)return;
    const dx=Math.sin(yaw)*forwardStep+Math.cos(yaw)*sideStep,dz=-Math.cos(yaw)*forwardStep+Math.sin(yaw)*sideStep;
    const step=travel.move(room,start,[dx,0,dz]);
    if(!step.distance)return;
    eye=step.position;
    // Keep the authored framing of close-ups. Restore standing eye height
    // gradually on foot without changing the aim of a stationary camera.
    const person=travel.walker,footfall=person.stride/2;
    eye[1]+=(person.eye-eye[1])*(1-Math.exp(-step.distance/person.depth));
    if(illustrated&&footfall>0){
      stride+=step.distance;
      if(stride>=footfall){sounds.play('step');stride%=footfall;}
    }
    moved();
  }
  function moved(){glide=null;preview=null;views.active(-1);invalidate();}
  function turn(x,y=0){yaw+=x;pitch=Math.max(-1.18,Math.min(1.18,pitch+y));moved();}
  const walking=walkingControls({walk,turn,wake:loop.wake});
  function grab(c){
    if(!enabled(c)||!room.controls.includes(c))return;
    const m=room.nodes.find(n=>n.id===c.mesh).motion;
    const fact=m.fact,open=state.facts[fact];
    const ready=actionAvailability(pack,state,c.action,{selected}).available&&!atEnding();
    const target={fact,amount:Number(open)};
    preview=target;
    let axis;
    if(c.gesture==='slide'){
      const start=project(c),position=physical.position(c,poses);
      const end=renderer.project(V.add(position,V.mul(m.translation,open?-1:1)));
      axis={x:end.x-start.x,y:end.y-start.y};
    }
    return handleDrag({axis,open,ready,
      preview:v=>{if(preview===target&&!reduced){target.amount=v;invalidate();}},
      release:commit=>{
        if(preview!==target)return;
        preview=null;invalidate();
        if(commit&&state.facts[fact]===open)activate(c);
        else if(commit===false&&c.gesture==='slide'&&!state.ended)readout(c);
      }
    });
  }
  bindPhysicalInput(canvas,{
    enabled:()=>!editor?.editing()&&!crossing&&!glide&&!lens?.blocked()&&!document.querySelector('dialog[open]'),pick:pointAt,activate,adjust:activate,
    grab,look:(dx,dy)=>turn(-dx*.004/zoom,-dy*.0035/zoom),
    hover:c=>{
      readout(c||illustrated&&pick(innerWidth/2,innerHeight/2));
      canvas.style.cursor=c?.kind==='view'||c?.kind==='approach'?'zoom-in':c?'pointer':'grab';
    }
  });
  const keys=playerKeyboard({
    onMove:loop.wake,
    bufferMoves:illustrated,
    enabled:()=>!editor?.editing()&&!crossing&&!document.querySelector('dialog[open]'),
    shortcuts:{
      '+':()=>lens?.step(1),'=':()=>lens?.step(1),'-':()=>lens?.step(-1),
      escape:event=>{event.preventDefault();if(document.body.classList.contains('expanded-views'))strip.close();else settings();},
      v:()=>el('show-views')?.click(),x:()=>{if(illustrated&&selected)el('examine').click();},
      e:()=>{
        const target=state.ended&&pick(innerWidth/2,innerHeight/2);
        if(target&&(target.action===pack.finale?.afterword?.action||target.kind==='portal'&&canRevisit(pack,state)))return activate(target);
        el('pack-use').click();
      },j:()=>el('pack-journal').click(),
      h:()=>el('pack-hint').click(),g:()=>el('pack-guides').click(),m:()=>el('house-map').click(),
      f:event=>{
        if(dirty||moving){
          pendingFocus=event.shiftKey?-1:1;
        }else focusGuide(event.shiftKey);
      },
      i:event=>{
        if(!focusNext(el('inventory').children,event.shiftKey))notify('Your bag is empty.');
      },
      ...Object.fromEntries(Array.from({length:10},(_,i)=>[String(i),()=>views.visit(i)]))
    }
  });
  let pendingFocus=0;
  function focusGuide(reverse){
    if(!guides.focus(room.controls.filter(enabled),project,reverse)){
      notify('Nothing in reach here. Try another view or open Paths.');
    }
  }
  addEventListener('resize',reframe);
  document.addEventListener('visibilitychange',()=>{
    sounds.visibility();
    if(document.hidden){carry?.cancel();ahead?.pause();loop.pause();keys.clear();save();}
    else{tick=last=performance.now();invalidate();}
  });
  document.addEventListener('close',loop.wake,true);
  addEventListener('pagehide',e=>{ahead?.take();save();if(!e.persisted)sounds.dispose();});
  // A browser can temporarily reclaim the GPU, including during the first
  // draw. Keep the room and the editor alive. An old projection must never
  // report a usable scene until the replacement frame has been rendered.
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    if(interrupted)return;
    interrupted=true;
    carry?.cancel();
    document.body.dataset.ready='recovering';
    ahead?.take();loop.pause();keys.clear();walking.clear();save();
    restoring.replaceChildren();
    heading(restoring,'Restoring the view…');
    paragraph(restoring,'The browser paused the graphics. Your place is held while the room returns.');
    if(editor)button(restoring,'Export edits',editor.exportEdits);
    else if(storyStore)button(restoring,'Export save',()=>download(storyStore.export(state),pack.id+'-save.json'));
    if(!restoring.open)restoring.showModal();
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    interrupted=false;tick=last=performance.now();invalidate();
  });

  function clock(now){
    if(!tick||editor?.editing())tick=now;
    if(now-tick<1000||state.ended)return;
    const before=state;
    // The shared interpreter admits one active second per call. Never let a
    // background tab or a machine waking from sleep fast-forward a puzzle.
    const ticks=Math.min(5,Math.floor((now-tick)/1000));
    for(let i=0;i<ticks;i++)state=advanceGame(pack,state,1);
    tick=now-(now-tick)%1000;
    if(before.timers.length){
      for(const t of before.timers)if(!state.timers.some(other=>other.id===t.id)){
        const action=pack.actions[t.action];
        if(action.sound)sounds.play(action.sound);
        notify(action.message);
      }
      if(before.room!==state.room)setRoom();
      invalidate();refresh();save();
      if(state.ended)ending();
    }
  }
  function frame(resumed){
    if(crossing||interrupted)return Infinity;
    // A compositor can deliver a callback with a very old presentation time.
    const now=performance.now(),deltaMs=Math.max(0,now-last);
    const elapsed=resumed===undefined?deltaMs:Math.max(8,now-resumed);
    const dt=Math.min(elapsed/1000,room.daylight ? .12 : .05);
    last=now;
    const covered=!!document.querySelector('dialog[open]');
    let navigating=false;
    if(!covered){
      const held=walking.pressing(now),pressed=key=>held===key||keys.has(key);
      const f=Number(pressed('w'))-Number(pressed('s')),side=Number(keys.has('d'))-Number(keys.has('a'));
      const norm=Math.hypot(f,side)||1;
      if(f||side)walk(f*dt*1.6/norm,side*dt*1.6/norm);
      const x=Number(pressed('arrowright'))-Number(pressed('arrowleft'));
      const y=Number(keys.has('arrowup'))-Number(keys.has('arrowdown'));
      if(x||y)turn(x*dt/zoom,y*dt/zoom);
      navigating=walking.down()||f||side||x||y;
    }
    keys.sampled();
    clock(now);
    const draw=dirty||moving;
    const refineAt=renderer.sampleMotion(deltaMs,draw,covered);
    if(draw){
      const spring=preview?.advance?.(Math.min(.09,elapsed/1000));
      const result=packPoses(visualRoom,state,motion,Math.min(.8,elapsed/1000),reduced,preview);
      if(spring===false)preview=null;
      poses=result.poses;moving=(result.moving||!!spring)&&!reduced;inTransit=result.inTransit;
      if(editor?.editing())editor.previewPose(poses);
      const flight=glide?.(elapsed/1000);
      if(!flight)glide=null;
      const from=flight?.eye||eye;
      const heading=flight?[Math.sin(flight.yaw)*Math.cos(flight.pitch),Math.sin(flight.pitch),-Math.cos(flight.yaw)*Math.cos(flight.pitch)]:forward();
      renderer.render(from,V.add(from,heading),fov,false,false,room.power?state.facts[room.power]:true,poses,now/1000);
      if(restoring.open&&!interrupted){
        restoring.close();
        document.body.dataset.ready='true';
      }
      if(editor?.editing())editor.frame();
      if(flight){
        dirty=true;readout(null);
        return 0;
      }
      // Compiling materials on a cold device must not consume reading time.
      if(greeting)notify(greeting);
      dirty=false;guideDirty=true;
      instruments();
      if(!dialog.open&&!document.activeElement?.matches('.room-guide:focus-visible')){
        readout(pick(innerWidth/2,innerHeight/2));
      }
    }
    if(guideDirty){guides.update(room.controls.filter(enabled),project);guideDirty=false;}
    if(pendingFocus&&!moving){
      if(!covered)focusGuide(pendingFocus<0);
      pendingFocus=0;
    }
    if(now-lastSave>3000&&!state.ended){lastSave=now;save();}
    // One trailing callback measures the last draw and arms the still frame.
    if(draw||navigating)return 0;
    ahead?.quiet();
    return Math.min(state.ended?Infinity:tick+1000,refineAt??Infinity)-performance.now();
  }
  function showPreview(next,nextState){
    pack=next;state=nextState;selected=state.selection;
    sceneCache.clear();renderer.baked?.clear();keys.clear();walking.clear();
    dialog.close();setRoom();tick=last=performance.now();
  }
  try {
    renderer=new RoomRenderer(canvas,initial);
    if(editor)renderer.editable=true;
    if(light){
      renderer.baked=light;
      if(typeof requestIdleCallback==='function')ahead=idleLighting(dest=>prepareNext(light,sceneCache,dest));
    }
    graphics=document.querySelector('.graphics-quality');
    if(illustrated&&!testing)graphics.remove();
    setRoom();document.body.dataset.ready='true';
    if(editor)editor.attach({
      canvas,current:()=>({room,eye:[...eye],target:V.add(eye,forward()),state,station:views.title(),view:{eye:[...eye],yaw,pitch}}),
      ray:(x,y)=>cameraRay(x,y,innerWidth,innerHeight,forward(),fov),
      objectPoint:node=>poses[node.id]===false?null:project({mesh:node.id,position:node.position}),
      checked:settled,invalidate,
      obscured:(node,point)=>{
        const matrix=poses[node.id];
        const world=matrix?point.map((v,i)=>v+matrix[12+i]):point;
        const ray=V.sub(world,eye);
        const first=physical.surface(eye,V.unit(ray),{...poses,[node.id]:false});
        return !!first&&first.distance<Math.hypot(...ray)-.01;
      },
      visit:title=>title?views.show(title):views.visit(0),
      hit:(x,y)=>{
        const d=cameraRay(x,y,innerWidth,innerHeight,forward(),fov);
        const hit=physical.surface(eye,d,poses);
        return hit?{...hit,point:eye.map((n,i)=>n+hit.distance*d[i]),control:pick(x,y)}:null;
      },
      reset:(next,id,fresh)=>{
        const camera=!fresh&&state.room===id?{eye:[...eye],yaw,pitch}:null;
        let nextState;
        try{nextState=fresh?initialGame(next):restoreGame(next,state);}
        catch{nextState=initialGame(next);}
        if(nextState.room!==id)nextState=testingRoom(next,nextState,id);
        if(camera&&walkable(next.rooms.find(r=>r.id===id),camera.eye))nextState.view=camera;
        showPreview(next,nextState);
      },
      previewFile:next=>{
        const prior=pack,progress={...state,selection:selected,view:{eye:[...eye],yaw,pitch}};
        const resume=()=>showPreview(prior,progress);
        try{showPreview(next,initialGame(next));}
        catch(error){resume();throw error;}
        return resume;
      }
    });
    if(editor)greeting=null;
    else if(atEnding())ending();
    else if(visiting(pack,state))greeting='One last look around. Your escape time is safe. Use Paths to get back to the garden.';
    else if(testing)greeting='Test sandbox. All items are available. Test tools lets you jump rooms or edit prerequisites.';
    else if(!illustrated||(!state.notes.length&&!state.completed.length&&room.id===pack.startRoom))greeting=pack.description||pack.title;
    else greeting='Welcome back. Your notebook and bag are just as you left them.';
  }catch(e){
    el('fatal').hidden=false;el('fatal').textContent=e.message;document.body.dataset.ready='error';throw e;
  }
  Object.defineProperty(window,'escapeRoom',{value:Object.freeze({
    snapshot:()=>structuredClone(state),storage:()=>testing?'test-isolated':editor?'editor-isolated':storyStore.status,
    passage:id=>{
      const c=room.controls.find(c=>c.id===id&&c.kind==='portal');
      const spec=c&&pack.actions[c.action].passage;
      if(!spec||!settled())return null;
      const node=room.nodes.find(n=>n.id===c.mesh);
      return {spec:{...spec},requiresGrip:!!c.grip,draw:renderer.part?.(c.mesh)??null,grip:renderer.part?.(c.grip)??null,
        from:room.id,to:pack.actions[c.action].effects.find(e=>e.op==='goto').room,
        origin:[c.position[0],0,c.position[2]],
        yaw:Math.atan2(c.position[0]-node.position[0],c.position[2]-node.position[2])};
    },
    controls:()=>room.controls.map(c=>({id:c.id,label:labelFor(pack,state,c,selected),enabled:enabled(c),point:dirty?{visible:false}:project(c)})),
    targetAt:(x,y)=>crossing||interrupted||restoring.open?null:pick(x,y)?.id||null,settled,
    packId:pack.id,mode:testing?'test':editor?'edit':'story',cache:()=>sceneCache.stats()
  }),writable:false});
}
