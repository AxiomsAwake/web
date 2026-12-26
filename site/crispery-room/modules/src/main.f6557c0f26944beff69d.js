import {validatePack} from './core/room-pack.js';
const catalog=[
 {id:'last-sunday',title:'The Last Sunday',rooms:7,load:()=>import('../packs/last-sunday.json'),policy:()=>import('./packs/sunday/checkpoint.js')},
 {id:'lantern-annex',title:'The Lantern Annex',rooms:2,load:()=>import('../packs/lantern-annex.json')},
 {id:'hearth-house',title:'The Hearth House',rooms:6,load:()=>import('../packs/hearth-house.json')}
];
let imported=null;
try{const raw=localStorage.getItem('escape-room:imported-pack');if(raw)imported=validatePack(raw);}catch{}
const route=()=>{const [selected='kitchen',mode='story']=location.hash.slice(1).split(':');return {selected:selected||'kitchen',testing:mode==='test'};};
addEventListener('hashchange',()=>location.reload());
function openLibrary(){
 const current=route();let d=document.getElementById('library-dialog');if(d)d.remove();d=document.createElement('dialog');d.id='library-dialog';d.setAttribute('aria-label','Room library');
 const title=document.createElement('h2');title.textContent=current.testing?'Choose a Test sandbox':'Choose a story';d.append(title);
 const text=document.createElement('p');text.textContent=current.testing?'Test mode stays isolated while you switch chapters. Story checkpoints are never loaded or changed.':'Each story has its own local checkpoint. Hosted builds load only the selected chapter. Imported packs are data, never scripts, and are not uploaded.';d.append(text);
 const button=(label,fn)=>{const b=document.createElement('button');b.className='panel-action';b.textContent=label;b.onclick=fn;d.append(b);};
 const navigate=id=>{
  const hash='#'+id+(current.testing?':test':'');
  if(location.hash===hash)d.close();else location.hash=hash;
 };
 button('Supper’s Secret · photo-based kitchen',()=>navigate('kitchen'));
 for(const p of catalog)button(p.title+' · '+p.rooms+' connected rooms',()=>navigate(p.id));
 if(imported)button('Imported: '+imported.title,()=>navigate('imported'));
 if(!current.testing)button('Import room-pack JSON',()=>{const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.onchange=async()=>{try{const f=input.files[0];if(!f||f.size>2000000)throw new Error('Choose a JSON room pack under 2 MB.');const p=validatePack(await f.text());localStorage.setItem('escape-room:imported-pack',JSON.stringify(p));navigate('imported');}catch(e){text.textContent='Import rejected: '+e.message+' No existing game was changed.';}};input.click();});
 button(current.testing?'Return to Story mode':'Close',()=>{if(current.testing)location.hash=current.selected;else d.close();});document.body.append(d);d.showModal();
}
function installPlayerFeedback(selected,testing){
 const feedback=globalThis.AxiomsPlayerFeedback,host=document.querySelector('.tools');if(!feedback||!host)return;
 const text=id=>document.getElementById(id)?.textContent?.trim()||'—';
 feedback.installFeedbackButton({game:'Crispery Room',site:'crispery-room',issueUrl:'https://github.com/AxiomsAwake/web/issues/new',host,id:'playerFeedbackBtn',build:'v4.0.0',buildInfoUrl:false,getState:()=>({
  chapter:selected,mode:testing?'test sandbox':'story',pack:text('pack-title'),room:text('room-title'),progress:text('pack-progress'),selectedItem:text('pack-selected'),
  inventory:[...document.querySelectorAll('#inventory .inventory-item')].map(x=>x.textContent?.trim()).filter(Boolean),saveStatus:text('save-label'),
  openPanel:document.querySelector('dialog[open] #dialog-title')?.textContent?.trim()||'none',ready:document.body.dataset.ready||'running',
  graphicsAlert:document.getElementById('fatal')?.hidden===false?'visible':'none'
 })});
}
async function start(){
 const {selected,testing}=route(),entry=catalog.find(p=>p.id===selected);
 const pack=selected==='imported'?imported:entry?validatePack((await entry.load()).default):null;
 if(!location.hash){
   const {showCover}=await import('./player/cover.js');
   showCover();
 }else if(pack){
   const player=await import('./player/pack-player.js');
   document.title=pack.title+' · The Crispery Room';
   const restore=entry?.policy?(await entry.policy()).restoreSunday:undefined;
   // An imported copy may reuse a built-in ID. Keep all built-in slots intact.
   const collision=selected==='imported'&&(pack.id==='crispery-kitchen'||catalog.some(c=>c.id===pack.id));
   player.mountPack(pack,{testing,routeId:selected,restore,storageId:collision?'imported:'+pack.id:pack.id});
 }
 else {
   document.title='Supper’s Secret · The Crispery Room';
   const kitchen=await import('./packs/kitchen/app.js');
   kitchen.mountKitchen({testing,routeId:'kitchen'});
   if(location.hash==='#kitchen:play')document.getElementById('start-btn').click();
   if(location.hash==='#kitchen:model')document.getElementById('intro-model').click();
 }
 document.getElementById('room-library').onclick=openLibrary;
 installPlayerFeedback(selected,testing);
}
start().catch(error=>{
 const fatal=document.getElementById('fatal');fatal.hidden=false;fatal.textContent='The chapter could not load. Your saved progress has not been replaced. Reload after reconnecting or use the offline edition. '+error.message;
 document.body.dataset.ready='error';
});
