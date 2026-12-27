import {validatePack} from './core/room-pack.js';
const catalog=[
 {id:'last-sunday',title:'The Crispery Room',rooms:7,load:()=>import('../packs/last-sunday.json'),policy:()=>import('./packs/sunday/checkpoint.js')},
 {id:'lantern-annex',title:'The Lantern Annex',rooms:2,load:()=>import('../packs/lantern-annex.json')},
 {id:'hearth-house',title:'The Hearth House',rooms:6,load:()=>import('../packs/hearth-house.json')}
];
function importedPack(){
 try{const raw=localStorage.getItem('escape-room:imported-pack');if(raw)return validatePack(raw);}catch{}
 return null;
}
const route=()=>{
 const [id,mode='story']=location.hash.slice(1).split(':');
 // Keep the checkpoint identity and existing bookmarks stable.
 return {selected:!id||id==='play'?'last-sunday':id,testing:mode==='test'};
};
// Go directly from the cover to either mode. Leaving an active player
// still tears down the document, its listeners and the graphics context.
let atCover=false;
addEventListener('hashchange',()=>{
 if(!atCover||!['#play','#edit'].includes(location.hash)){location.reload();return;}
 atCover=false;
 document.getElementById('library-dialog')?.close();
 document.body.dataset.ready='loading';
 document.getElementById('begin-home').textContent='Opening the house…';
 document.getElementById('intro').inert=true;
 document.getElementById('hud').inert=true;
 requestAnimationFrame(()=>setTimeout(()=>start().catch(failed),0));
});
function openLibrary(){
 const imported=importedPack();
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
 feedback.installFeedbackButton({game:'Crispery Room',site:'crispery-room',issueUrl:'https://github.com/AxiomsAwake/web/issues/new',host,id:'playerFeedbackBtn',build:'v'+document.body.dataset.version,buildInfoUrl:false,getState:()=>({
  chapter:selected,mode:testing?'test sandbox':'story',pack:text('pack-title'),room:text('room-title'),progress:text('pack-progress'),selectedItem:text('pack-selected'),
  inventory:[...document.querySelectorAll('#inventory .inventory-item')].map(x=>x.textContent?.trim()).filter(Boolean),saveStatus:text('save-label'),
  openPanel:document.querySelector('dialog[open] #dialog-title')?.textContent?.trim()||'none',ready:document.body.dataset.ready||'running',
  graphicsAlert:document.getElementById('fatal')?.hidden===false?'visible':'none'
 })});
}
async function start(){
 const {selected,testing}=route(),editing=selected==='edit';
 const edition=document.body.dataset.edition;
 const slot=id=>edition?id+'-'+edition:id;
 const entry=catalog.find(p=>p.id===(editing?'last-sunday':selected));
 const imported=selected==='imported'?importedPack():null;
 // A stale bookmark or an import missing on this device belongs at
 // the front door. Only an explicit kitchen link opens the old player.
 if(!location.hash||(!entry&&!imported&&selected!=='kitchen')){
   const {showCover}=await import('./player/cover.js');
   showCover(slot('last-sunday'));atCover=true;
 }else if(entry||imported){
   if(entry?.policy&&!document.getElementById('coast')){
     document.body.dataset.ready='loading';
     const intro=document.getElementById('intro');
     intro.className='arrival-screen';
     intro.textContent='Opening the house…';
     intro.setAttribute('role','status');
     document.getElementById('hud').inert=true;
   }
   // Begin these independent requests together only after a chapter is chosen.
   const [chapter,player,policy]=await Promise.all([
     entry?.load(),import('./player/pack-player.js'),entry?.policy?.()
   ]);
   const pack=imported||validatePack(chapter.default);
   document.title=entry?.policy?pack.title:pack.title+' · The Crispery Room';
   // An imported copy may reuse a built-in ID. Keep all built-in slots intact.
   const collision=selected==='imported'&&(pack.id==='crispery-kitchen'||catalog.some(c=>c.id===pack.id));
   if(editing){
     const [{roomEditor},{default:source}]=await Promise.all([import('./authoring/editor.js'),import('../packs/house.json')]);
     const editor=await roomEditor(pack,source,slot('crispery-room-edits'));
     document.title='Edit · The Crispery Room';
     await player.mountPack(editor.pack(),{routeId:selected,editor});
   }else{
     const storageId=entry?.policy?slot(pack.id):collision?'imported:'+pack.id:pack.id;
     await player.mountPack(pack,{testing,routeId:selected,restore:policy?.restoreSunday,migrate:policy?.migrateSunday,storageId});
   }
 }
 else {
   document.title='Supper’s Secret · The Crispery Room';
   const kitchen=await import('./packs/kitchen/app.js');
   kitchen.mountKitchen({testing,routeId:'kitchen'});
   if(location.hash==='#kitchen:play')document.getElementById('start-btn').click();
   if(location.hash==='#kitchen:model')document.getElementById('intro-model').click();
 }
 const library=document.getElementById('room-library');
 if(library)library.onclick=openLibrary;
 if(!editing)installPlayerFeedback(selected,testing);
}
function failed(error){
 const fatal=document.getElementById('fatal');fatal.hidden=false;fatal.textContent='The room could not load. Your saved progress has not been replaced. Reload after reconnecting or use the offline edition. '+error.message;
 document.body.dataset.ready='error';
}
start().catch(failed);
