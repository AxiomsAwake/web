import {playerKeyboard} from '../../player/keyboard.js';
import {freshState,act,restore,stage,ITEMS,HINTS,OPENABLES,SAVE_VERSION} from './state.js';
import {RoomRenderer,V,M,rigid,exportGLB} from '../../engine.js';
import {makeWorld,SPOTS,VIEWS,ROOM,kitchenPoses,canWalk} from './world.js';
import {SaveStore,SAVE_LABELS} from '../../core/save-store.js';
import {PhysicalControls,bindPhysicalInput,cameraRay} from '../../core/interactions.js';
import {KITCHEN_CONTROLS} from './controls.js';
import {kitchenTestState,KITCHEN_TEST_PRESETS} from './testing.js';
export function mountKitchen({testing=false,routeId='kitchen'}={}) {
const $=id=>document.getElementById(id);document.body.classList.toggle('test-mode',testing);
if(testing){const badge=document.createElement('div');badge.id='test-mode-banner';badge.textContent='TEST SANDBOX · STORY SAVE UNTOUCHED';document.body.append(badge);}
const validCheckpoint=x=>{
 if(!x?.game||x.game.version!==2)throw new Error('This is not a compatible kitchen checkpoint.');
 const game=restore(x.game),ui=x.ui||{},camera=ui.camera;
 const eyeOK=Array.isArray(camera?.eye)&&camera.eye.length===3&&camera.eye.every(Number.isFinite)&&canWalk(camera.eye,game);
 return {game,ui:{camera:eyeOK&&Number.isFinite(camera.yaw)&&Number.isFinite(camera.pitch)?{eye:[camera.eye[0],1.63,camera.eye[2]],yaw:camera.yaw,pitch:Math.max(-1.1,Math.min(1.1,camera.pitch))}:null,
 temperature:Number.isInteger(ui.temperature)&&ui.temperature>=60&&ui.temperature<=240?ui.temperature:120,
 minutes:Number.isInteger(ui.minutes)&&ui.minutes>=1&&ui.minutes<=20?ui.minutes:8,
 lockDigits:Array.isArray(ui.lockDigits)&&ui.lockDigits.length===3&&ui.lockDigits.every(v=>Number.isInteger(v)&&v>=0&&v<=9)?ui.lockDigits:[0,0,0],
 selected:game.inventory.includes(ui.selected)?ui.selected:null,guides:ui.guides===true}};
};
const store=testing?null:new SaveStore({id:'crispery-kitchen',version:3,validate:validCheckpoint,legacyKey:'crispery-kitchen-save-v2',migrate:(x,v)=>v===0&&x?.version===2?{game:restore(x),ui:{}}:null,
 onStatus:status=>{$('save-label').textContent=SAVE_LABELS[status];}});
const checkpoint=store?.load();
let state=checkpoint?.game||freshState();
const physical=new PhysicalControls(KITCHEN_CONTROLS);

let lastKitchenCamera=null;
let renderer,meshes,geometryRevision=0,started=false,shell=false,cutaway=false,selected=null,view=0,guides=false,sound=false,audio=null,activePanel=null,hintStep=0,lastHintStage=-1;
let eye=[...VIEWS[0].eye],yaw=-.5,pitch=-.1,fov=66*Math.PI/180,transition=null,lastTime=0,lastSpotTime=0,lastFrameKey='',toastTimer,drag=null;
let lockDigits=[0,0,0],temperature=120,minutes=8;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,motion={...state.open,door:state.door};
function direction(){return [Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];}
function orient(target){const d=V.unit(V.sub(target,eye));yaw=Math.atan2(d[0],-d[2]);pitch=Math.asin(d[1]);}
orient(VIEWS[0].target);
if(checkpoint?.ui){temperature=checkpoint.ui.temperature;minutes=checkpoint.ui.minutes;lockDigits=checkpoint.ui.lockDigits;selected=checkpoint.ui.selected;guides=checkpoint.ui.guides;if(checkpoint.ui.camera){eye=[...checkpoint.ui.camera.eye];yaw=checkpoint.ui.camera.yaw;pitch=checkpoint.ui.camera.pitch;}}
function save(replace=false){
 // A hash navigation still runs pagehide on the departing Story document.
 // Test entry cannot advance its checkpoint, even by a partial timer interval.
 if(!testing&&location.hash.endsWith(':test'))return null;
 if(!shell)lastKitchenCamera={eye:[...eye],yaw,pitch};if(testing){$('save-label').textContent='TEST ONLY · STORY SAVE UNTOUCHED';return null;}return store.write({game:state,ui:{camera:lastKitchenCamera,selected,temperature,minutes,lockDigits,guides}},{replace:replace===true});}

function toast(text){if(!text)return;$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),4500);}
function tone(ok=true){if(!sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();let now=audio.currentTime;for(let i=0;i<(ok?2:1);i++){let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=ok?[392,523.25][i]:174;g.gain.setValueAtTime(.025,now+i*.1);g.gain.exponentialRampToValueAtTime(.001,now+i*.1+.25);o.connect(g);g.connect(audio.destination);o.start(now+i*.1);o.stop(now+i*.1+.26);}}catch{sound=false;$('sound-btn').textContent='Sound unavailable';}}
function rebuild(){meshes=makeWorld(state);renderer.upload(meshes);physical.setMeshes(meshes);geometryRevision++;}
function apply(action,value){
 const before=state,result=act(state,action,value);state=result.state;
 if(result.changed){
  const simple=['observe','hint','toggle','lights','door'];
  if(!simple.includes(action)&&!(action==='tick'&&before.course===state.course&&before.breadDone===state.breadDone))rebuild();
  save();refresh();
 }
 if(result.message){$('panel-feedback').textContent=result.message;toast(result.message);tone(result.changed);}
 return result;
}
function refresh(){
 $('guides-btn').textContent=guides?'Guides on':'Guides off';$('guides-btn').setAttribute('aria-pressed',String(guides));$('explore-btn').textContent=testing?'Test tools':'Use';
 if(selected&&!state.inventory.includes(selected))selected=null;
 $('start-btn').innerHTML=(state.moves||state.seen.length?'Continue cooking':'Enter the kitchen')+' <span>↗</span>';
 const chapters=['I / THE RECIPE','II / PREPARE','III / SIMMER','IV / BAKE','V / SERVE','VI / WELCOME HOME','SUPPER IS READY'];$('chapter').textContent=testing?'TEST SANDBOX':chapters[stage(state)];
 $('inventory').innerHTML=state.inventory.map(id=>`<button class="inventory-item ${id===selected?'selected':''}" data-item="${id}" aria-label="Select ${ITEMS[id].name}" aria-pressed="${id===selected}"><span class="icon" aria-hidden="true">${ITEMS[id].icon}</span><span class="itemname">${id==='tomatoes'&&state.chopped?'Chopped tomatoes':id==='pan'&&state.filled?'Filled saucepan':ITEMS[id].name}</span></button>`).join('')+(state.inventory.length?'':'<span class="tray-empty">Your tray is empty. Explore the drawers and fridge.</span>');
 $('selected-label').textContent=selected?ITEMS[selected].name+' selected':testing?'Use Test tools for stage presets':'Select an item to use it';if(testing)$('save-label').textContent='TEST ONLY · STORY SAVE UNTOUCHED';
 const done=[state.spiceSolved,state.chopped&&state.panPlaced,state.soupDone,state.breadTaken,state.keyTaken,state.escaped];$('progress').innerHTML=done.map(x=>`<i class="${x?'done':''}"></i>`).join('');$('progress').setAttribute('aria-label',done.filter(Boolean).length+' of 6 courses complete');
}
function setView(i,instant=false){
 view=(i+VIEWS.length)%VIEWS.length;if(shell&&cutaway)return;
 const dest=VIEWS[view],from=[...eye],fromYaw=yaw,fromPitch=pitch;eye=[...dest.eye];orient(dest.target);let delta=yaw-fromYaw;while(delta>Math.PI)delta-=2*Math.PI;while(delta< -Math.PI)delta+=2*Math.PI;
 const stationary=from.every((x,j)=>Math.abs(x-dest.eye[j])<.0001)&&Math.abs(delta)<.0001&&Math.abs(fromPitch-pitch)<.0001;
 transition={from,to:dest.eye,fromYaw,toYaw:fromYaw+delta,fromPitch,toPitch:pitch,start:performance.now(),duration:instant||reduced||stationary?0:450};eye=from;yaw=fromYaw;pitch=fromPitch;
 document.querySelectorAll('#views button').forEach((b,k)=>b.classList.toggle('active',k===view));$('location-label').textContent=dest.name.toUpperCase()+' / '+(shell?'YOUR FAMILIAR KITCHEN':'SOMETHING IS COOKING');
}
function start(){started=true;$('intro').hidden=true;$('bottom').hidden=false;if(checkpoint?.ui.camera&&!shell){eye=[...checkpoint.ui.camera.eye];yaw=checkpoint.ui.camera.yaw;pitch=checkpoint.ui.camera.pitch;transition=null;}else setView(0);refresh();if(state.escaped)showPanel('ending');else toast(testing?'Test sandbox: use Test tools to inspect any object or load a late-game preset. Story progress is untouched.':'Explore physically: pull handles, turn knobs, tap objects, or use E / Use at the centre of view.');}
function setShell(on){if(on&&!shell)save();shell=on;started=true;closePanel();$('intro').hidden=true;$('bottom').hidden=false;$('model-banner').hidden=!on;document.body.classList.toggle('model',on);$('model-btn').textContent=on?'Play kitchen':'Kitchen model';$('model-btn').setAttribute('aria-pressed',String(on));if(on){cutaway=true;transition=null;eye=[6.1,5.7,7.1];orient([-.5,.8,-.2]);$('cutaway-btn').textContent='Walk through';}else{cutaway=false;if(lastKitchenCamera){eye=[...lastKitchenCamera.eye];yaw=lastKitchenCamera.yaw;pitch=lastKitchenCamera.pitch;transition=null;}else setView(0,true);}}
function download(bytes,name,type){const u=URL.createObjectURL(new Blob([bytes],{type})),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);}
const button=(label,action,value='',disabled=false,extra='')=>`<button class="panel-action ${extra}" data-action="${action}" data-value="${value}" ${disabled?'disabled':''}>${label}</button>`;
const toggle=(id,label=id)=>button((state.open[id]?'Close ':'Open ')+label,'toggle',id);
const take=(id,flag)=>state[flag]?`<p class="collected">✓ ${ITEMS[id].name} collected</p>`:button('Take '+ITEMS[id].name,'take',id);
function dial(value,id,label){return `<div class="dial"><button data-dial="${id}:1" aria-label="Increase ${label}">${value}</button><button class="decrement" data-dial="${id}:-1" aria-label="Decrease ${label}">−</button><small>${label}</small></div>`;}
const svg=body=>`<svg class="object-art" viewBox="0 0 360 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kitchen clue illustration">${body}</svg>`;
function recipeArt(){return svg(`<rect x="4" y="4" width="352" height="132" rx="5" fill="#e6d8b6"/><g fill="#c84c37"><circle cx="50" cy="58" r="18"/><circle cx="85" cy="58" r="18"/></g><g fill="#587547"><ellipse cx="163" cy="58" rx="10" ry="21" transform="rotate(-25 163 58)"/><ellipse cx="187" cy="58" rx="10" ry="21"/><ellipse cx="211" cy="58" rx="10" ry="21" transform="rotate(25 211 58)"/></g><path d="M270 39h45l-5 45h-35Z" fill="#8fa9ae" stroke="#657f7b" stroke-width="2"/><path d="M315 47q22 0 0 24" fill="none" stroke="#657f7b" stroke-width="4"/><g fill="#364a3a" text-anchor="middle" font-family="Georgia" font-size="14"><text x="67" y="111">2 tomatoes</text><text x="187" y="111">3 basil leaves</text><text x="294" y="111">1 cup water</text></g>`);}
function potArt(){return svg(`<path d="M110 65h140l-10 58H120Z" fill="#9eaaa1" stroke="#d8dbbc" stroke-width="3"/><path d="M105 75H75M255 75h30" stroke="#99a89e" stroke-width="9"/><ellipse cx="180" cy="65" rx="70" ry="12" fill="${state.course?'#b94c2f':'#698d88'}" stroke="#d8dbbc" stroke-width="3"/>${state.heat?'<g class="steam-lines" fill="none" stroke="#dce9d3" stroke-width="2"><path d="M150 50q-14-15 0-33M180 43q-14-15 0-33M210 50q-14-15 0-33"/></g>':''}${state.heat?'<path d="M125 134l7-8 7 8m30 0 7-8 7 8m30 0 7-8 7 8" fill="none" stroke="#81bdf4" stroke-width="4"/>':''}`);}
function setBody(html){$('panel-body').innerHTML=html;}
function showPanel(id){
 if(shell)return;pressed.clear();activePanel=id;$('panel-feedback').textContent='';$('panel-kicker').textContent='INSPECT / SUPPER’S SECRET';
 const spot=SPOTS.find(s=>s.id===id);if(spot){apply('observe',id);if(started&&spot.view!==view)setView(spot.view);}
 renderPanel();if(!$('panel').open)$('panel').showModal();
}
function applyTestPreset(id){
 state=kitchenTestState(id);selected=null;lockDigits=[0,0,0];temperature=120;minutes=8;for(const key of Object.keys(motion))delete motion[key];Object.assign(motion,state.open,{door:state.door});rebuild();refresh();lastFrameKey='';
}
function renderPanel(){
 const id=activePanel,spot=SPOTS.find(s=>s.id===id);
 $('panel-title').textContent=spot?.name||({journal:'Your kitchen notebook',hint:'A little help',help:'Make yourself at home',restart:'Start a fresh supper?',ending:'Welcome home.',around:'Explore the kitchen'}[id]||'On your tray');
 if(id==='recipe')setBody(recipeArt()+`<p class="inscription">Supper for two.<br>A rolling start, a gentle middle,<br>and a quiet finish.</p><div class="recipe-steps"><p><b>Red</b> goes into the rolling boil.<br><b>Green</b> follows at a gentle simmer.<br><b>White crystals</b> finish with the heat off.</p><p><b>Bread:</b> three half-turns of warmth; a dozen minutes.<br><small>Each half-turn adds 60 °C. Game time is compressed.</small></p></div><p>The pantry lock reads <b>RED · GREEN · CLEAR</b>. Use the quantities pictured above.</p><p class="small-label">SERVE SUPPER. THE LAST DRAWER WILL THANK YOU.</p>`);
 if(id==='fridge')setBody(`<p>The familiar silver fridge, now stocked for tonight. Its shelves and door pockets are real 3D compartments.</p>${toggle('fridge','refrigerator')}${state.open.fridge?take('tomatoes','tomatoesTaken')+take('basil','basilTaken'):'<p class="inscription">Something red. Something green.</p>'}<button class="text-button" data-show="recipe">Read the recipe card</button>`);
 if(id==='freezer')setBody(`<p>A sliding lower freezer. The ice tray is not a puzzle; not every part of home needs to hide a secret.</p>${toggle('freezer','freezer')}`);
 if(id==='cutlery')setBody(`<p>The top drawer beside the sink. Its wooden tray slides out beneath the countertop.</p>${toggle('cutlery','cutlery drawer')}${state.open.cutlery?take('utensils','utensilsTaken'):''}`);
 if(id==='pans')setBody(`<p>The deep drawer beneath the cutlery. A small saucepan waits inside.</p>${toggle('pans','pan drawer')}${state.open.pans?take('pan','panTaken'):''}`);
 if(id==='spice')setBody(state.spiceSolved?`<p>The pantry is unlocked. Salt for the soup, proofed rolls for the oven.</p>${toggle('spice','pantry drawer')}${state.open.spice?take('salt','saltTaken')+take('dough','doughTaken'):''}`:`<p>Three recipe tumblers. No window counting, no mysterious machinery: this lock thinks in ingredients.</p><div class="small-label">RED · GREEN · CLEAR</div><div class="safe-art"><div class="dials">${lockDigits.map((v,i)=>dial(v,'lock'+i,['red','green','clear'][i])).join('')}</div></div>${button('Release the pantry drawer','spice','','','primary')}<button class="text-button" data-show="recipe">Read the recipe</button>`);
 if(id==='sink')setBody(`<p>A recessed steel sink and a curved tap, in their familiar place.</p><div class="status-grid"><span>Tomatoes <b>${state.washed?'washed':'not washed'}</b></span><span>Saucepan <b>${state.filled?'filled':'empty'}</b></span></div>${button(state.tap?'Turn tap off':'Turn tap on','tap')}${button('Rinse selected tomatoes','wash','',state.washed)}${button('Fill selected saucepan','fill','',state.filled)}<p class="small-label">SELECT THE ITEM ON YOUR TRAY FIRST</p>`);
 if(id==='prep')setBody(`<p>A clear working surface, with just a chopping board. Use the utensil roll from the cutlery drawer.</p><div class="status-grid"><span>Utensils <b>${state.utensilsTaken?'ready':'missing'}</b></span><span>Tomatoes <b>${state.chopped?'chopped':state.washed?'washed':'need washing'}</b></span></div>${button('Chop selected tomatoes','chop','',state.chopped,'primary')}`);
 if(id==='stove')setBody(potArt()+`<div class="small-label">${['RED / A ROLLING START','GREEN / A GENTLE MIDDLE','SALT / A QUIET FINISH','SOUP / READY TO SERVE'][state.course]}</div>${!state.panPlaced?button('Place selected filled saucepan','placePan'):`<div class="heat-controls" aria-label="Burner heat">${['Off','Low','Medium','High'].map((h,i)=>`<button data-action="heat" data-value="${i}" class="${state.heat===i?'active':''}" aria-pressed="${state.heat===i}">${h}</button>`).join('')}</div>${state.cooking?`<p class="inscription">Stirring… <span id="cook-counter">${4-state.cookTicks}</span></p><progress max="4" value="${state.cookTicks}" aria-label="Cooking progress"></progress>`:state.soupDone?'<p class="inscription">A warm bowl of tomato and basil soup. Heat safely off.</p>':button(state.course===2?'Season with selected salt':'Add selected ingredient & stir','cook','','','primary')}`}<p>Change the heat between stages. Wrong attempts never waste an ingredient.</p><button class="text-button" data-show="recipe">Check the cooking instructions</button>`);
 if(id==='oven')setBody(`<p>The small oven stays in its tall cabinet beneath the microwave. The recipe, not guesswork, sets this bake.</p>${toggle('oven','oven door')}${state.open.oven&&!state.doughPlaced?button('Place selected bread dough','placeDough'):''}${state.baking?`<p class="inscription">Baking the rolls… ${6-state.bakeTicks}</p><progress max="6" value="${state.bakeTicks}" aria-label="Baking progress"></progress>`:state.breadDone?`<p class="inscription">Two golden rolls. The oven is off.</p>${button('Take the baked bread','takeBread','',state.breadTaken)}`:`<div class="dials">${dial(temperature,'temp','temperature')}${dial(minutes,'minutes','minutes')}</div><div class="small-label">°C · RECIPE MINUTES</div>${button('Bake the rolls','bake','','','primary')}`}<p><small>Recipe time is compressed into six seconds. No real-world timer pressure.</small></p>`);
 if(id==='serve')setBody(`<p>The counter beside the hob is set aside for the last step. A small label reads:</p><p class="inscription">“A meal is ready only<br>when someone can sit down to it.”</p><div class="status-grid"><span>Soup <b>${state.soupDone?'ready':'not ready'}</b></span><span>Bread <b>${state.breadTaken?'on the board':'not ready'}</b></span></div>${button('Serve supper','serve','',state.plated,'primary')}${state.plated?'<p>A drawer clicked open beneath this counter.</p><button class="panel-action" data-show="reward">Inspect the serving drawer</button>':''}`);
 if(id==='reward')setBody(`<p>The drawer directly beneath the serving board.</p><p class="inscription">${state.plated?'“You remembered what this room is for.”':'“The last drawer opens when supper is served.”'}</p>${toggle('reward','serving drawer')}${state.open.reward?take('key','keyTaken'):''}`);
 if(['upper','dishwasher','sinkdoor','microwave','hob1','hob2','tower'].includes(id)){
  const text={upper:'The broad, white-framed frosted doors lift on their hinges. The cupboards belong to the kitchen even when the loose dishes are gone.',dishwasher:'The dishwasher door folds down to reveal its racks. It is here because it belongs in the room, not because every appliance needs a code.',sinkdoor:'A hinged door beneath the sink, with the drain plumbing behind it.',microwave:'The microwave stays in its fitted niche. Its door opens, but there is no microwave puzzle in this chapter.',hob1:'The top drawer under the hob slides out. Empty storage, ready for someone’s everyday things.',hob2:'A deep drawer under the hob. No hidden code here, just a functioning part of the kitchen.',tower:'The lower appliance-tower drawer opens like the others.'}[id];
  setBody(`<p>${text}</p>${toggle(id,spot.name.toLowerCase())}`);
 }
 if(id==='lamps')setBody(`<p>Three white pendant shades hang near the doorway, like the ones in the photographs. Daylight remains when they are off.</p>${button(state.lamps?'Switch pendant lamps off':'Switch pendant lamps on','lights')}`);
 if(id==='wide'||id==='narrow')setBody(`<p>${id==='wide'?'The main barred window above the hob. The air conditioner remains above it.':'The second barred window sits in the stepped wall to the right.'}</p><p class="inscription">Familiar ironwork. Ordinary daylight.</p><p>These are part of the kitchen, not number puzzles. The recipe is on the fridge.</p>`);
 if(id==='door')setBody(`<p>The same pale door and silver handle. ${state.door?'The lock has released.':'A small note has appeared beside it.'}</p><p class="inscription">“Nobody leaves hungry.”</p>${state.door?button('Welcome everyone in','escape','','','primary'):button('Unlock with selected house key','door')}`);
 if(id==='around'){
  if(!testing)setBody(`<p>Story mode deliberately has no object catalogue. Close this panel and explore the room: tap visible objects, or centre one and press <b>E / Use</b>.</p>`);
  else setBody(`<p class="inscription">TEST SANDBOX</p><p>This temporary state never reads or writes the Story checkpoint. The lists below intentionally expose every authored object and control.</p><div class="settings-row">${KITCHEN_TEST_PRESETS.map(([id,label])=>`<button data-test-preset="${id}">${label}</button>`).join('')}</div><details open><summary>All room objects</summary><div class="object-list">${SPOTS.map(s=>`<button data-show="${s.id}">${s.name}</button>`).join('')}</div></details><details><summary>All physical controls</summary><div class="object-list">${KITCHEN_CONTROLS.map(c=>`<button data-control="${c.id}">${c.label}</button>`).join('')}</div></details><button class="panel-action" data-action="return-story">Return to Story mode</button>`);
 }
 if(id==='journal'){
  let notes=[];
  if(state.seen.includes('recipe')||state.spiceSolved)notes.push(['The recipe','2 tomatoes · 3 basil leaves · 1 cup of water. Red at HIGH, green at LOW, salt with heat OFF. Bread: three × 60 °C, a dozen minutes.']);
  if(state.spiceSolved)notes.push(['Pantry','231 released the drawer. Salt and bread dough are inside.']);
  if(state.washed||state.filled||state.chopped)notes.push(['Preparation',[state.washed?'Tomatoes washed.':'',state.chopped?'Tomatoes chopped.':'',state.filled?'Saucepan filled.':'',state.panPlaced?'Pan on hob.':''].join(' ')]);
  if(state.course)notes.push(['On the hob',state.soupDone?'Soup ready.':state.course===1?'Tomatoes cooked; basil at LOW next.':'Basil cooked; heat OFF, then salt.']);
  if(state.breadDone)notes.push(['Bread',state.breadTaken?'Warm rolls on the serving board.':'Baked rolls wait in the oven.']);
  if(state.plated)notes.push(['The last drawer','Supper is served. The drawer beneath the serving board has unlocked.']);
  setBody(`<p>Clues are written down as you find them. There is no need to memorise everything.</p>${notes.length?notes.map(([h,t])=>`<div class="note-entry"><strong>${h}</strong><p>${t}</p></div>`).join(''):'<p class="inscription">Start by looking around the kitchen.</p>'}${testing?'<button class="panel-action" data-show="around">Open Test tools</button>':''}`);
 }
 if(id==='hint'){
  let st=stage(state);if(st!==lastHintStage){hintStep=0;lastHintStage=st;}const hints=HINTS[st],n=Math.min(hintStep,hints.length);
  setBody(`<p>One nudge at a time. The last gives the exact next step.</p><div class="hint-count">${hints.map((_,i)=>`<span class="${i<n?'used':''}"></span>`).join('')}</div>${n?`<p class="inscription">${hints[n-1]}</p>`:''}${button(n?'Reveal a clearer hint':'Reveal the first nudge','hint','',n>=hints.length,'primary')}`);
 }
 if(id==='help')setBody(testing?`<p><b>Test sandbox:</b> exhaustive object/control lists and late-game presets are intentionally available here. This state is transient and cannot overwrite Story progress.</p><div class="settings-row"><button data-show="around">Test tools</button><button data-action="return-story">Return to Story mode</button></div><p>Physical clicks still use the normal kitchen interactions. Presets exist to make the final drawer, door and ending directly inspectable.</p>`:`<p><b>Look:</b> drag. <b>Walk:</b> WASD. <b>Inspect:</b> tap or click visible objects. <b>Use:</b> centre an object and press E or the Use button. Story intentionally has no exhaustive object/control menu.</p><p>Select an item on your tray before using it. Click or tap a physical handle to open or close; turn knobs by tapping or dragging. Closing an inspection does not close the drawer.</p><p><b>J</b>: notebook. <b>H</b>: hints. <b>Escape</b>: close. There is no deadline. Cooking takes a few game seconds and pauses when the tab is hidden.</p><div class="settings-row">${button('Export save','export-save')}${button('Import save','import-save')}${button('Protect browser storage','persist')}<button data-action="enter-test">Open isolated Test sandbox</button><button class="danger" data-show="restart">Restart kitchen</button></div><p>Story progress, camera and controls autosave locally with a previous-checkpoint backup. Test mode starts separately and never writes this checkpoint. Browser data can still be cleared: export a backup.</p><p>The Kitchen model keeps permanent fixtures and appliances but removes game-only food, tools and clues. Dimensions and hidden geometry are approximate.</p>`);
 if(id==='restart')setBody(`<p>This resets this kitchen chapter only. Export your save first to keep it.</p>${button('Start a new kitchen','restart','','','danger')}${button('Keep my progress','close')}`);
 if(id==='ending')setBody(`<div class="eyebrow">SUPPER IS READY.</div><p class="inscription">Same cupboards. Same light.<br>One more story to tell here.</p><p>The soup is warm. The bread is golden. The door is open, and the room still feels like home.</p><div class="stat-row"><div><strong>${Math.floor(state.seconds/60)}:${String(state.seconds%60).padStart(2,'0')}</strong><small>TIME INSIDE</small></div><div><strong>${state.hints}</strong><small>NUDGES</small></div><div><strong>6 / 6</strong><small>COURSES</small></div></div>${button('Explore the furnished kitchen','model','','','primary')}<button class="text-button" data-show="restart">Cook again</button>`);
 if(id?.startsWith('item:')){let item=ITEMS[id.slice(5)];if(item){$('panel-title').textContent=item.name;setBody(`<div class="item-detail"><span class="big-icon">${item.icon}</span><p>${item.description}</p></div>`);}}
}
function closePanel(){if($('panel').open)$('panel').close();activePanel=null;}
$('panel-body').addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.testPreset){applyTestPreset(b.dataset.testPreset);renderPanel();toast('Test preset: '+b.textContent);return;}
 if(b.dataset.control){useControl(KITCHEN_CONTROLS.find(c=>c.id===b.dataset.control));return;}
 if(b.dataset.show){showPanel(b.dataset.show);return;}
 if(b.dataset.dial){const [id,d]=b.dataset.dial.split(':'),step=Number(d);if(id.startsWith('lock')){let i=Number(id.slice(4));lockDigits[i]=(lockDigits[i]+step+10)%10;}if(id==='temp')temperature=60+((temperature-60+step*20+200)%200);if(id==='minutes')minutes=1+((minutes-1+step+20)%20);save();renderPanel();document.querySelector(`[data-dial="${b.dataset.dial}"]`)?.focus();return;}
 const action=b.dataset.action;if(!action)return;
 if(action==='close'){closePanel();return;}if(action==='model'){setShell(true);return;}
 if(action==='enter-test'){location.hash=routeId+':test';return;}
 if(action==='return-story'){location.hash=routeId;return;}
 if(action==='restart'){if(store)store.blocked=false;state=freshState();selected=null;lockDigits=[0,0,0];temperature=120;minutes=8;hintStep=0;lastHintStage=-1;save(true);rebuild();refresh();closePanel();if(shell)setShell(false);else setView(0);toast('The kitchen is ready for another supper.');return;}
 if(action==='export-save'&&store){download(store.export({game:state,ui:{camera:{eye,yaw,pitch},selected,temperature,minutes,lockDigits,guides}}),'crispery-kitchen-save.json','application/json');return;}
 if(action==='persist'&&store){const kept=await navigator.storage?.persist?.();toast(kept?'Browser persistence granted. Keep an exported backup too.':'Browser did not grant persistence. Local saves still work; export a backup.');return;}
 if(action==='import-save'&&store){
  const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.onchange=async()=>{try{const f=input.files[0];if(!f||f.size>100000)throw new Error('Choose a kitchen save under 100 KB.');const x=JSON.parse(await f.text());const imported=x.format===1?store.import(JSON.stringify(x)):x.version===2?validCheckpoint({game:x,ui:{}}):null;if(!imported)throw new Error('Not a compatible kitchen save.');state=imported.game;temperature=imported.ui.temperature;minutes=imported.ui.minutes;lockDigits=imported.ui.lockDigits;selected=imported.ui.selected;guides=imported.ui.guides;
  transition=null;
  if(imported.ui.camera){eye=imported.ui.camera.eye;yaw=imported.ui.camera.yaw;pitch=imported.ui.camera.pitch;}
  Object.assign(motion,state.open,{door:state.door});save(true);rebuild();refresh();closePanel();toast('Your kitchen has been restored.');}catch(err){toast(err.message);}};input.click();return;
 }
 if(action==='hint'){hintStep++;apply('hint');renderPanel();return;}
 let value=selected;if(['toggle','take'].includes(action))value=b.dataset.value;if(action==='heat')value=Number(b.dataset.value);if(action==='spice')value=lockDigits.join('');if(action==='bake')value={temperature,minutes};
 const result=apply(action,value);if(result.changed){renderPanel();$('panel-feedback').textContent=result.message;}
 if(action==='escape'&&state.escaped){closePanel();setView(4,true);setTimeout(()=>showPanel('ending'),500);}
});
$('close-panel').onclick=closePanel;$('panel').addEventListener('cancel',()=>{activePanel=null;});
$('panel').addEventListener('click',e=>{if(e.target===$('panel')){const r=$('panel').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel();}});
$('start-btn').onclick=start;$('intro-model').onclick=()=>setShell(true);$('model-btn').onclick=()=>setShell(!shell);$('return-btn').onclick=()=>setShell(false);
$('cutaway-btn').onclick=()=>{cutaway=!cutaway;transition=null;if(cutaway){eye=[6.1,5.7,7.1];orient([-.5,.8,-.2]);}else setView(0,true);$('cutaway-btn').textContent=cutaway?'Walk through':'Cutaway model';};
$('export-btn').onclick=()=>download(exportGLB(makeWorld(freshState())),'crispery-kitchen.glb','model/gltf-binary');
$('journal-btn').onclick=()=>{if(!started)start();showPanel('journal');};$('hint-btn').onclick=()=>{if(!started)start();showPanel('hint');};$('help-btn').onclick=()=>{if(shell)setShell(false);showPanel('help');};
$('explore-btn').onclick=()=>{if(shell)setShell(false);if(testing)showPanel('around');else useControl(pickAt(innerWidth/2,innerHeight/2));};
$('sound-btn').onclick=()=>{sound=!sound;$('sound-btn').textContent=sound?'Sound on':'Sound off';$('sound-btn').setAttribute('aria-pressed',String(sound));if(sound)tone();};
$('turn-left').onclick=()=>{transition=null;yaw-=Math.PI/2;};$('turn-right').onclick=()=>{transition=null;yaw+=Math.PI/2;};
$('guides-btn').onclick=()=>{guides=!guides;$('guides-btn').textContent=guides?'Guides on':'Guides off';$('guides-btn').setAttribute('aria-pressed',String(guides));};
$('inventory').onclick=e=>{let id=e.target.closest('[data-item]')?.dataset.item;if(!id)return;if(selected===id){showPanel('item:'+id);return;}selected=id;refresh();save();toast(ITEMS[id].name+' selected. Now inspect the place to use it.');};
$('views').innerHTML=VIEWS.map((v,i)=>`<button data-view="${i}" aria-label="View ${v.name.toLowerCase()}">${v.name}</button>`).join('');$('views').onclick=e=>{const b=e.target.closest('[data-view]');if(b)setView(Number(b.dataset.view));};
function controlEnabled(c){
 if(testing)return true;
 if(c.source&&!state.open[c.source])return false;if(c.flag&&state[c.flag])return false;
 if(c.id==='oven-food'&&state.breadTaken)return false;return true;
}
function allPoses(){const values={...motion,tap:Number(state.tap),'oven-temperature':(temperature-60)/180,'oven-timer':minutes/20};
 for(let i=0;i<5;i++)values['knob'+i]=(i===2?state.heat:state.auxHeat?.[i]||0)/3;
 for(let col=0;col<2;col++)for(const prefix of ['upper','upperTop'])values[prefix+col]=Math.max(values[prefix+col]||0,values.upper||0);
 return kitchenPoses(values);
}
function useControl(c,step=1){
 if(!c||!controlEnabled(c))return;
 let action=c.action,value=c.value??selected;
 if(action==='inspect'){showPanel(value);return;}
 if(action==='burner'){
  const i=c.value,heat=((i===2?state.heat:state.auxHeat[i])+step+4)%4;
  action=i===2?'heat':'auxheat';value=i===2?heat:{index:i,heat};
 }else if(action==='ovenTemp'){temperature=60+((temperature-60+step*20+200)%200);save();toast('Oven temperature: '+temperature+' °C');if(activePanel)renderPanel();return;}
 else if(action==='ovenTimer'){minutes=1+((minutes-1+step+20)%20);save();toast('Oven timer: '+minutes+' recipe minutes');if(activePanel)renderPanel();return;}
 else if(action==='bake')value={temperature,minutes};
 else if(action==='sinkUse'){if(selected==='pan')action='fill';else if(selected==='tomatoes')action='wash';else{showPanel('sink');return;}}
 else if(action==='stoveUse'){if(selected==='pan')action='placePan';else if(selected)action='cook';else{showPanel('stove');return;}}
 else if(action==='ovenUse')action=state.breadDone?'takeBread':'placeDough';
 else if(action==='door'&&state.door)action='escape';
 const result=apply(action,value);if(activePanel)renderPanel();
 if(c.id==='spice'&&!result.changed&&!state.spiceSolved)showPanel('spice');
 if(action==='escape'&&state.escaped)showPanel('ending');
}
$('hotspots').innerHTML=KITCHEN_CONTROLS.map(c=>`<button id="control-${c.id}" class="physical-guide" aria-label="${c.label}" hidden></button>`).join('');
for(const c of KITCHEN_CONTROLS){const el=$('control-'+c.id);el.onclick=()=>useControl(c);el.onkeydown=e=>{if(c.kind==='dial'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();useControl(c,['ArrowRight','ArrowUp'].includes(e.key)?1:-1);}};}
let renderedPoses={};
function pickAt(x,y){if(shell)return null;return physical.pick(eye,cameraRay(x,y,innerWidth,innerHeight,direction(),fov),renderedPoses,controlEnabled);}
function updateSpots(){
 for(const c of KITCHEN_CONTROLS){const p=renderer.project(physical.position(c,renderedPoses)),el=$('control-'+c.id);
  el.hidden=!(started&&!shell&&!$('panel').open&&guides&&p.visible&&controlEnabled(c)&&p.y>85&&p.y<innerHeight-190);
  // Do not render invisible/back-facing controls through closed doors or walls.
  if(!el.hidden){const picked=pickAt(p.x,p.y);el.hidden=picked?.id!==c.id;}
  if(!el.hidden){el.style.left=p.x+'px';el.style.top=p.y+'px';}
 }
}
bindPhysicalInput($('scene'),{enabled:()=>started&&!$('panel').open,pick:pickAt,activate:useControl,adjust:useControl,
 look:(dx,dy)=>{transition=null;yaw-=dx*.004;pitch=Math.max(-1.1,Math.min(1.1,pitch-dy*.0035));},
 hover:c=>{$('scene').style.cursor=c?'pointer':'grab';$('control-readout').textContent=c?c.label+(c.kind==='dial'?' · tap / drag to turn':' · tap / E'):'';}});
$('scene').addEventListener('wheel',e=>{e.preventDefault();fov=Math.max(.65,Math.min(1.4,fov+e.deltaY*.0004));},{passive:false});
const pressed=playerKeyboard({
 enabled:()=>started&&!document.querySelector('dialog[open]'),
 shortcuts:{e:()=>useControl(pickAt(innerWidth/2,innerHeight/2)),j:()=>showPanel('journal'),h:()=>showPanel('hint')},
 onMove:()=>{transition=null;}
});
let renderedPose='';
function poseKey(){
 return [...eye,yaw,pitch,fov,shell,cutaway,innerWidth,innerHeight,geometryRevision,...Object.values(motion)].join(',');
}
function settled(){
 return !transition && renderedPose===poseKey() &&
  [...OPENABLES,'door'].every(id=>motion[id]===(shell?0:Number(id==='door'?state.door:state.open[id])));
}
function frame(){
 // Under compositor pressure consecutive RAF timestamps can be 16 ms apart
 // when more than a second has actually passed between JavaScript callbacks.
 const time=performance.now();
 const deltaMs=time-lastTime,dt=Math.min(deltaMs/1000,.05);lastTime=time;
 // Travel is time-based even on slow frames. Only player displacement needs the short step cap.
 const travel=Math.min(deltaMs/1000,.8);
 if(transition){const t=transition.duration?Math.max(0,Math.min(1,(time-transition.start)/transition.duration)):1,k=t*t*(3-2*t);eye=transition.from.map((x,i)=>x+(transition.to[i]-x)*k);yaw=transition.fromYaw+(transition.toYaw-transition.fromYaw)*k;pitch=transition.fromPitch+(transition.toPitch-transition.fromPitch)*k;if(t===1)transition=null;}
 if(started&&!$('panel').open&&!(shell&&cutaway)&&!state.escaped){
  if(pressed.has('arrowleft'))yaw-=dt*1.1;if(pressed.has('arrowright'))yaw+=dt*1.1;if(pressed.has('arrowup'))pitch=Math.min(1.1,pitch+dt*.8);if(pressed.has('arrowdown'))pitch=Math.max(-1.1,pitch-dt*.8);
  const fw=Number(pressed.has('w'))-Number(pressed.has('s')),side=Number(pressed.has('d'))-Number(pressed.has('a')),norm=Math.hypot(fw,side)||1;
  if(fw||side){let dx=(Math.sin(yaw)*fw+Math.cos(yaw)*side)*dt*1.6/norm,dz=(-Math.cos(yaw)*fw+Math.sin(yaw)*side)*dt*1.6/norm,p=[eye[0]+dx,1.63,eye[2]];if(canWalk(p,state))eye=p;p=[eye[0],1.63,eye[2]+dz];if(canWalk(p,state))eye=p;}
 }
 for(const id of [...OPENABLES,'door']){const goal=shell?0:Number(id==='door'?state.door:state.open[id]),old=Number(motion[id])||0,delta=goal-old;motion[id]=Math.abs(delta)<.002||reduced?goal:old+delta*(1-Math.exp(-travel*9));}
 // Still flames and tap water contain no animated vertices. Repaint only
 // moving steam and the spoon, at a lower cadence on a saturated device.
 const compact=renderer.quality==='compact';
 const animate=!shell&&!reduced&&(state.cooking||(!compact&&state.heat>0));
 const stamp=animate?Math.floor(time/(compact?1000:70)):0;
 const pose=poseKey();
 const frameKey=[pose,state.lamps,state.tap,state.heat,temperature,minutes,...state.auxHeat,stamp].join(',');
 renderer.sampleMotion(deltaMs,frameKey!==lastFrameKey);
 if(frameKey!==lastFrameKey){const poses=allPoses();renderedPoses=poses;if(state.cooking&&!reduced)poses['stirring-spoon']=rigid([-.63,1.21,-2.1],[0,time*.002,0]);renderer.render(eye,V.add(eye,direction()),fov,shell,shell&&cutaway,state.lamps,poses,time/1000);lastFrameKey=frameKey;renderedPose=pose;}
 if(time-lastSpotTime>220){updateSpots();lastSpotTime=time;}requestAnimationFrame(frame);
}
setInterval(()=>{if(started&&!shell&&!document.hidden&&!state.escaped){state.seconds++;if(state.cooking||state.baking){const result=apply('tick');if(result.changed&&['stove','oven'].includes(activePanel))renderPanel();}if(state.seconds%10===0)save();}},1000);
addEventListener('pagehide',()=>save());document.addEventListener('visibilitychange',()=>{if(document.hidden){pressed.clear();save();}});
$('scene').addEventListener('webglcontextlost',e=>{e.preventDefault();save();$('fatal').hidden=false;$('fatal').textContent='Graphics were interrupted. Reload to resume; export saves are also supported.';});
try{renderer=new RoomRenderer($('scene'));rebuild();refresh();save();requestAnimationFrame(frame);document.body.dataset.ready='true';}catch(e){$('fatal').hidden=false;$('fatal').textContent=e.message;document.body.dataset.ready='error';console.error(e);}
Object.defineProperty(window,'crispery',{value:Object.freeze({settled,snapshot:()=>structuredClone(state),mode:()=>({shell,cutaway,testing,eye:[...eye],motion:{...motion}}),controls:()=>KITCHEN_CONTROLS.map(c=>({id:c.id,label:c.label,enabled:controlEnabled(c),point:renderer.project(physical.position(c,renderedPoses))})),storage:()=>testing?'test-isolated':store.status,room:ROOM,triangles:()=>renderer?.triangles,meshes:()=>meshes.map(m=>({name:m.name,layer:m.layer,vertices:m.data.length/10})),spot:id=>{const c=KITCHEN_CONTROLS.find(c=>c.id===id);return c?renderer.project(physical.position(c,renderedPoses)):null;}}),writable:false});

}
