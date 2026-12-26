import {roomLoop} from './room-loop.js';
import {inspection} from './inspection.js';
import {playerKeyboard} from './keyboard.js';
import {SceneCache} from '../vendor/axioms/room-geometry/scene-cache.js';
import {RoomRenderer,V,exportGLB} from '../engine.js';
import {PhysicalControls,bindPhysicalInput,cameraRay} from '../core/interactions.js';
import {SaveStore,SAVE_LABELS} from '../core/save-store.js';
import {initialGame,restoreGame,dispatchGame,advanceGame,matches} from '../core/rules.js';
import {testingState,testingRoom,testingItem,testingFact,testingCompleted} from '../core/testing.js';
import {packScene,packPoses,walkable} from '../core/scene.js';
import {SCENE_CACHE_BUDGET} from '../rendering/room-profile.js';
import {button,paragraph,heading,showPage,showLock,showEnding,showPostcard,showHint,notebook,floorPlan} from './panels.js';
import {packShell} from './pack-shell.js';
import {fieldOfView,viewButtons,guideLayer,focusNext} from './viewpoints.js';
import {bagIcon} from './bag.js';
import {houseSounds} from './foley.js';
import {walkingControls} from './walking.js';
import {toolIcons} from './tool-icons.js';

const el=id=>document.getElementById(id);

function download(text,name,type='application/json'){
  const a=document.createElement('a'),u=URL.createObjectURL(new Blob([text],{type}));
  a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);
}

/** Story preserves discovery. Test is an isolated, non-persistent sandbox. */
export function mountPack(pack,{testing=false,routeId=pack.id,restore=restoreGame,migrate,storageId=pack.id}={}) {
  const illustrated=pack.presentation==='illustrated';
  packShell(testing,illustrated);
  const canvas=el('scene'),dialog=el('pack-dialog');
  const storyStore=testing?null:new SaveStore({
    id:storageId,version:pack.saveVersion,validate:x=>restore(pack,x),
    migrate:migrate?(payload,version)=>migrate(pack,payload,version):undefined,
    onStatus:s=>{
      el('save-label').textContent=SAVE_LABELS[s];
      el('save-label').classList.toggle('problem',!['ready','saved','migrated','recovered'].includes(s));
    }
  });
  let state=testing?testingState(pack):storyStore.load()||initialGame(pack);
  if(testing)for(const id of Object.keys(pack.items||{}))state=testingItem(pack,state,id,1);
  let room,visualRoom,meshes,physical,renderer,views,graphics,poses={},motion={},selected=state.selection;
  let eye,yaw=0,pitch=0,last=0,dirty=true,lastSave=0,tick=0,guideDirty=true,moving=false;
  const loop=roomLoop(frame);
  function invalidate(){dirty=true;loop.wake();}
  let zoom=1,fov=fieldOfView(innerWidth,innerHeight,illustrated);
  function reframe(){
    fov=fieldOfView(innerWidth,innerHeight,illustrated,zoom);
    invalidate();
  }
  const lens=illustrated?inspection(canvas,el('reset-zoom'),value=>{zoom=value;reframe();}):null;
  const sceneCache=new SceneCache(SCENE_CACHE_BUDGET),sounds=houseSounds();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const forward=()=>[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];
  const enabled=c=>testing||matches(c.enabled,state);
  const project=c=>renderer.project(physical.position(c,poses));
  const pick=(x,y)=>physical.pick(eye,cameraRay(x,y,innerWidth,innerHeight,forward(),fov),poses,enabled);
  const guides=guideLayer({pick,activate,describe,readout});

  function save(replace=false){
    if(testing||location.hash.endsWith(':test'))return;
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
    lens?.reset();
    keys.clear();
    if(document.activeElement?.classList.contains('room-guide'))document.activeElement.blur();
    eye=[...position];
    const dir=V.unit(V.sub(target,eye));
    yaw=Math.atan2(dir[0],-dir[2]);pitch=Math.asin(dir[1]);
    readout(null);invalidate();
  }
  function setRoom(){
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
    motion={};poses=packPoses(visualRoom,state,motion,1,true).poses;
    views=viewButtons(room,moveTo);
    if(state.view){
      eye=[...state.view.eye];yaw=state.view.yaw;pitch=state.view.pitch;
      views.recall(eye,forward());
    }else views.visit(0);
    invalidate();
    el('room-title').textContent=(testing?'TEST · ':'')+(room.title||room.id);
    document.body.dataset.room=room.id;
    refresh();
  }
  function describe(c){
    if(!c)return '';
    if(c.reading)return c.label+'  ·  '+c.reading.labels[state.facts[c.reading.variable]];
    const value=state.facts[c.variable];
    return c.kind==='dial'?c.label+'  ·  '+(c.values?.[value]??value):c.label;
  }
  const displayed=new Set();
  let lastInstruments='';
  function readout(c){
    const node=el('control-readout'),label=displayed.has(c)?'':describe(c);
    if(node.textContent!==label)node.textContent=label;
  }
  function instruments(){
    displayed.clear();
    const pieces=[],meter=room.meter;
    if(meter&&!state.completed.includes(meter.until)){
      pieces.push(meter.label+'   '+(state.facts[meter.fact]+meter.offset)+meter.suffix);
    }
    // Read engraved values together when the corresponding dials face the camera.
    for(const c of room.controls)if(c.display&&enabled(c)){
      const {x,y,visible}=project(c);
      if(visible&&pick(x,y)?.id===c.id){pieces.push(describe(c));displayed.add(c);}
    }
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
    el('pack-title').textContent=pack.title;
    const mapLabel=testing?'All rooms':'Paths';
    if(el('house-map').textContent!==mapLabel)el('house-map').textContent=mapLabel;
    const finished=state.ended&&!testing&&pack.finale;
    el('pack-use').textContent=finished?(pack.finale.postcard?'Postcard':'Ending'):'Use';
    el('pack-use').title=finished?'Revisit your escape (E)':'Use the object at the centre (E)';
    const hintLabel=finished?'Ending':'Hint';
    if(el('pack-hint').textContent!==hintLabel)el('pack-hint').textContent=hintLabel;
    if(illustrated)toolIcons();
    const keepsakes=pack.keepsakes?.filter(id=>state.completed.includes(id)).length;
    el('pack-progress').textContent=testing?'TEST SANDBOX':state.ended?'ESCAPED':pack.keepsakes?
      keepsakes+' / '+pack.keepsakes.length+'  '+pack.finale.collectible:state.completed.length+' DISCOVERIES';
    if(!state.inventory[selected])selected=null;
    state.selection=selected;
    el('pack-selected').textContent=selected?pack.items[selected].name+' selected':testing?'All test items available':'Choose an item to use';
    const inventory=el('inventory'),scroll=inventory.scrollLeft;
    const focused=document.activeElement?.dataset.item;
    inventory.replaceChildren();
    for(const [id,count] of Object.entries(state.inventory)){
      if(!count)continue;
      const b=button(inventory,pack.items[id].name+(count>1?' ×'+count:''),()=>{
        selected=selected===id?null:id;
        if(illustrated)sounds.play('item');
        refresh();save();
        if(selected)notify(pack.items[id].name+' selected. Tap where you want to use it.');
      },{className:'inventory-item'+(selected===id?' selected':''),dataset:{item:id}});
      const icon=bagIcon(pack.items[id].icon);
      if(icon)b.prepend(icon);
      b.setAttribute('aria-pressed',String(id===selected));
      if(id===focused)b.focus({preventScroll:true});
    }
    inventory.scrollLeft=scroll;
    document.body.classList.toggle('has-items',!!inventory.children.length);
    if(testing)el('save-label').textContent='TEST ONLY · STORY SAVE UNTOUCHED';
    guideDirty=true;loop.wake();
  }
  function modal(title,kind=''){
    keys.clear();walking.clear();readout(null);dialog.className=kind;
    el('dialog-title').textContent=title;
    el('dialog-body').replaceChildren();
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    return el('dialog-body');
  }
  function ending(){
    showEnding(modal,dialog,pack,state,testing,confirmRestart,postcard);
  }
  function postcard(){showPostcard(modal,pack,state,ending);}
  function send(control,value){
    const action=pack.actions[control.action],before=state.room;
    const result=dispatchGame(pack,state,control.action,{value,selected});
    state=result.state;
    if(illustrated)sounds.play(result.changed?(action.sound||(action.page?'paper':control.kind)):'blocked');
    if(!result.changed){notify(result.message);return result;}
    if(before!==state.room){
      setRoom();dialog.close();
    }else refresh();
    if(action.effects.some(e=>e.op==='schedule'))tick=performance.now();
    save();invalidate();
    readout(null);
    el('toast').classList.remove('show');
    if(state.ended)ending();
    else if(action.page)showPage(modal,action);
    else if(control.kind==='dial')notify(describe(control));
    else if(before===state.room||!illustrated)notify(result.message);
    return result;
  }
  function activate(c,step=1){
    if(!c||!enabled(c))return;
    if(c.kind==='dial'){
      const d=pack.variables[c.variable],min=d.min??0,max=d.max??9;
      return send(c,min+((state.facts[c.variable]-min+step+(max-min+1))%(max-min+1)));
    }
    if(c.input)return showLock(modal,dialog,c,value=>send(c,value));
    return send(c,c.value);
  }
  function currentPaths(){
    const body=modal('Current paths');
    paragraph(body,'Choose an open path to face its door. Use the door to go through.');
    const exits=room.controls.filter(c=>c.kind==='portal'&&enabled(c)&&matches(pack.actions[c.action]?.when,state));
    floorPlan(body,pack,state,exits);
    if(!exits.length)paragraph(body,state.ended?'You made it outside.':'No open path from here yet. Keep exploring.');
    for(const c of exits)button(body,c.label,()=>{
      if(views.face(c,physical,poses,enabled)){dialog.close();notify(c.label+'  ·  Tap the door or press Use.');}
      else notify('Find a clear view of the door first.');
    });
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
    const body=modal('Story save & settings');
    if(illustrated){
      paragraph(body,'Tap an object to use it. Select a bag item first to use it on something. Guides mark what you can reach.');
      paragraph(body,'Choose a view along the bottom or drag to look around. On smaller screens, switch between Walk and Views. Tap an arrow to turn or hold down a movement button to keep going.');
      paragraph(body,'Pinch, scroll over the room or press + and − to look closer. Use Reset beside the room name or choose a view to zoom back out.');
      paragraph(body,'WASD moves, arrows turn and number keys choose views. E uses the centre dot. Press F to focus a reachable object or I for a bag item. Repeat to cycle, hold Shift to go back, then press Enter.');
      paragraph(body,'G toggles guides, M shows paths, J opens your notebook and H offers a hint. Escape opens the menu or closes a page.');
      if(state.ended)button(body,'Read the ending',ending);
      body.append(graphics);
      const sound=button(body,'',()=>{sounds.toggle();soundLabel();});
      const air=room.ambience?button(body,'',()=>{sounds.toggleAir();soundLabel();}):null;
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
      button(body,'Other stories',()=>{dialog.close();el('room-library').click();});
      button(body,'Title screen',()=>{location.hash='';});
      if(el('playerFeedbackBtn'))button(body,'Give feedback',()=>{dialog.close();el('playerFeedbackBtn').click();});
      heading(body,'Your save');
    }
    paragraph(body,'Story progress, room, camera, inventory and running timers save on this browser. Test mode has its own temporary state.');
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
  el('pack-use').onclick=()=>{
    if(state.ended&&!testing&&pack.finale)return pack.finale.postcard?postcard():ending();
    const c=pick(innerWidth/2,innerHeight/2);
    if(c)activate(c);
    else notify('Aim the centre dot at a nearby object, or tap it directly. Try Guides to see what’s in reach.');
  };
  el('dialog-close').onclick=()=>dialog.close();
  el('house-map').onclick=()=>testing?testTools():currentPaths();
  el('pack-journal').onclick=()=>notebook(modal,pack,state);
  el('pack-hint').onclick=()=>{
    if(state.ended)return ending();
    const local=pack.actions[views.help()]?.page?.help;
    if(local&&!state.completed.includes(local.until)){
      return showHint(modal,{text:local.text,more:local.nudge,answer:local.answer});
    }
    showHint(modal,pack.hints?.find(h=>matches(h.when,state)));
  };
  el('pack-settings').onclick=settings;
  el('pack-guides').onclick=()=>{
    const on=guides.switchMode();guideDirty=true;loop.wake();
    notify(on?'Guides on. Tap a gold dot, or press F to focus one and Enter to use it.':'Guides off.');
  };

  function walk(forwardStep,sideStep=0){
    const start=eye;
    const dx=Math.sin(yaw)*forwardStep+Math.cos(yaw)*sideStep,dz=-Math.cos(yaw)*forwardStep+Math.sin(yaw)*sideStep;
    let p=[eye[0]+dx,eye[1],eye[2]];if(walkable(room,p))eye=p;
    p=[eye[0],eye[1],eye[2]+dz];if(walkable(room,p))eye=p;
    if(eye[0]===start[0]&&eye[2]===start[2])return;
    if(illustrated){
      stride+=Math.hypot(eye[0]-start[0],eye[2]-start[2]);
      if(stride>=.62){sounds.play('step');stride%=.62;}
    }
    moved();
  }
  function moved(){views.active(-1);invalidate();}
  function turn(x,y=0){yaw+=x;pitch=Math.max(-1.18,Math.min(1.18,pitch+y));moved();}
  const walking=walkingControls({walk,turn,wake:loop.wake});
  bindPhysicalInput(canvas,{
    enabled:()=>!lens?.blocked()&&!document.querySelector('dialog[open]'),pick,activate,adjust:activate,
    look:(dx,dy)=>turn(-dx*.004/zoom,-dy*.0035/zoom),
    hover:c=>{readout(c);canvas.style.cursor=c?'pointer':'grab';}
  });
  const keys=playerKeyboard({
    onMove:loop.wake,
    bufferMoves:illustrated,
    enabled:()=>!document.querySelector('dialog[open]'),
    shortcuts:{
      '+':()=>lens?.step(1),'=':()=>lens?.step(1),'-':()=>lens?.step(-1),
      escape:event=>{event.preventDefault();settings();},
      e:()=>el('pack-use').click(),j:()=>el('pack-journal').click(),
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
    if(document.hidden){loop.pause();keys.clear();save();}
    else{tick=last=performance.now();invalidate();}
  });
  document.addEventListener('close',loop.wake,true);
  addEventListener('pagehide',e=>{save();if(!e.persisted)sounds.dispose();});
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();save();el('fatal').hidden=false;
    el('fatal').textContent='Graphics interrupted. Reload to resume from your '+(testing?'fresh Test sandbox.':'saved Story checkpoint.');
  });
  canvas.addEventListener('webglcontextrestored',()=>{el('fatal').hidden=true;invalidate();});

  function clock(now){
    if(!tick)tick=now;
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
      const result=packPoses(visualRoom,state,motion,Math.min(.8,elapsed/1000),reduced);
      poses=result.poses;moving=result.moving&&!reduced;
      renderer.render(eye,V.add(eye,forward()),fov,false,false,room.power?state.facts[room.power]:true,poses,now/1000);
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
    return Math.min(state.ended?Infinity:tick+1000,refineAt??Infinity)-performance.now();
  }
  try {
    renderer=new RoomRenderer(canvas,pack.rooms.find(r=>r.id===state.room));
    graphics=document.querySelector('.graphics-quality');
    if(illustrated&&!testing)graphics.remove();
    setRoom();document.body.dataset.ready='true';
    if(state.ended)ending();
    else if(testing)greeting='Test sandbox. All items are available. Test tools lets you jump rooms or edit prerequisites.';
    else if(!illustrated||(!state.notes.length&&!state.completed.length&&room.id===pack.startRoom))greeting=pack.description||pack.title;
    else greeting='Welcome back. Your notebook and bag are just as you left them.';
  }catch(e){
    el('fatal').hidden=false;el('fatal').textContent=e.message;document.body.dataset.ready='error';throw e;
  }
  Object.defineProperty(window,'escapeRoom',{value:Object.freeze({
    snapshot:()=>structuredClone(state),storage:()=>testing?'test-isolated':storyStore.status,
    controls:()=>room.controls.map(c=>({id:c.id,label:c.label,enabled:enabled(c),point:dirty?{visible:false}:project(c)})),
    targetAt:(x,y)=>pick(x,y)?.id||null,settled:()=>!dirty&&!guideDirty&&!moving,
    packId:pack.id,mode:testing?'test':'story',cache:()=>sceneCache.stats()
  }),writable:false});
}
