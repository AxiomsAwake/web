import {restoreGame} from '../../core/rules.js';
import {walkable} from '../../core/scene.js';

// Preserve completed exchanges and journal discoveries from the first house.
// The new walls and furniture make old eye positions unreliable. An unsolved
// mechanism starts in its new resting position, while solved ones stay open.
export function migrateSunday(pack,raw,version) {
  if(version!==1&&version!==2)return null;
  const state=restoreGame(pack,raw);
  // A player who already passed through the kitchen door keeps access.
  // Don't make them fetch a second key or replay the introduction.
  if(state.facts['visited-kitchen']||state.room==='kitchen'||state.ended||
      state.completed.some(id=>pack.actions[id].room==='kitchen')){
    state.facts['kitchen-open']=state.facts['case-open']=true;
    for(const id of ['open-case','lift-key','turn-key'])if(!state.completed.includes(id))state.completed.push(id);
    for(const {fact:[id,n]} of pack.actions['open-case'].when.all)state.facts[id]=n;
  }
  if(version===2)return state;
  state.view=null;
  if(state.completed.includes('combination')){
    Object.assign(state.facts,{'tile-sails':2,'tile-roofs':3,'tile-oranges':1});
  }
  if(state.completed.includes('fill-tube')){
    state.facts['upper-run']=2;
    state.facts['lower-run']=0;
    if(!state.completed.includes('prime'))state.completed.push('prime');
  }
  // A v1 mix spent all four items in one exchange.
  const mixed=state.completed.indexOf('mix');
  if(mixed>=0)state.completed.splice(mixed,0,'crack','zest','whip');
  // The old name cards allowed blanks and duplicate names. Keep each
  // distinct placement once, then fill the holes with the remaining cups.
  const shapes=['orange','bird','sail'];
  const ordered=[null,null,null];
  for(let i=0;i<3;i++){
    const cup=[null,'bird','orange','sail'][raw.facts?.['seat'+i]];
    if(shapes.includes(cup)&&!ordered.includes(cup))ordered[i]=cup;
  }
  for(const cup of shapes)if(!ordered.includes(cup))ordered[ordered.indexOf(null)]=cup;
  const final=state.completed.includes('serve')?['bird','sail','orange']:ordered;
  for(const [i,cup] of final.entries())state.facts['cup-'+cup]=i;
  state.facts['cup-held']=0;
  for(const id of ['recipe','album','bottle-note','seating']){
    const action=pack.actions[id];
    const title=action.page.title+'\n';
    state.notes=state.notes.map(note=>note.startsWith(title)?action.effects.find(e=>e.op==='note').text:note);
  }
  return state;
}

// Sunday has a single source for every carried item. Reconstruct the bag from
// completed exchanges instead of trusting a save's inventory or a Test preset.
export function restoreSunday(pack,raw) {
  const state=restoreGame(pack,raw);
  // In the first table puzzle a cake could only be placed after the cups.
  // Preserve the open drawer on those saves. Later checkpoints may have
  // the cake on the table and the cups still in any of their six orders.
  if(state.facts.served&&state.completed.includes('serve')&&!state.completed.includes('release')){
    state.completed.push('release');
  }
  for(const id of ['seating','invitation','glaze-card','album']){
    const page=pack.actions[id];
    state.notes=state.notes.map(note=>note.startsWith(page.page.title+'\n')?
      page.effects.find(e=>e.op==='note').text:note);
  }
  const recipe=pack.actions.recipe.effects.find(e=>e.op==='note').text;
  state.facts['recipe-read']=state.notes.includes(recipe);
  const complete=new Set(state.completed);
  state.facts.bagged=complete.has('weigh');
  const requireValid=(ok)=>{if(!ok)throw Error('Inconsistent home checkpoint.');};
  const bag={};
  for(const id of complete) {
    const action=pack.actions[id];
    requireValid(action?.once);
    for(const effect of action.effects) {
      if(['give','take'].includes(effect.op)) {
        bag[effect.item]=(bag[effect.item]||0)+(effect.op==='give'?1:-1)*(effect.count||1);
      }
    }
  }
  state.inventory={};
  for(const [item,n] of Object.entries(bag)) {
    requireValid(n===0||n===1);
    if(n)state.inventory[item]=1;
  }
  if(!state.inventory[state.selection])state.selection=null;
  const prerequisites={
    'fit-card':['lift-card'],'lift-key':['open-case'],'turn-key':['lift-key'],
    crack:['dairy'],zest:['crack','orange'],whip:['zest','whisk'],mix:['whip','weigh'],insert:['mix'],
    prime:['combination','fill'],'fill-tube':['prime','combination'],
    'take-tag':['fill-tube'],orange:['crate'],bake:['insert'],rise:['bake'],'take-cake':['rise'],
    release:['serve'],'take-key':['release'],leave:['unlock'],'open-preserve':['bird-hall','bird-dining','bird-books'],
    glaze:['open-preserve','serve']
  };
  for(const [id,requirements] of Object.entries(prerequisites)) {
    if(complete.has(id))requireValid(requirements.every(req=>complete.has(req)));
  }
  const milestones={'case-open':'open-case','kitchen-open':'turn-key',glass:'combination',flooded:'fill-tube',crate:'crate',served:'release',outside:'unlock',baked:'rise','jar-open':'open-preserve',turned:'chart'};
  for(const [key,id] of Object.entries(milestones))requireValid(state.facts[key]===complete.has(id));
  if(complete.has('open-case'))requireValid(pack.actions['open-case'].when.all.every(({fact:[id,v]})=>state.facts[id]===v));
  if(state.room==='kitchen'||state.facts['visited-kitchen'])requireValid(state.facts['kitchen-open']);
  if(state.room==='glasshouse')requireValid(complete.has('combination'));
  if(complete.has('combination'))requireValid(state.facts['tile-sails']===2&&state.facts['tile-roofs']===3&&state.facts['tile-oranges']===1);
  if(complete.has('fill-tube'))requireValid(state.facts['upper-run']===2&&state.facts['lower-run']===0);
  const places=['bird','sail','orange'].map(id=>state.facts['cup-'+id]);
  requireValid(new Set(places).size===3);
  if(state.room!=='dining')requireValid(state.facts['cup-held']===0);
  const ready=complete.has('serve')&&places.every((slot,i)=>slot===i);
  requireValid(ready===complete.has('release')&&(!ready||!state.facts['cup-held']));
  // Every legal pour conserves all eight cups and ends at a full or empty
  // jug. These are exactly the sixteen reachable distributions.
  const capacities=[8,5,3],levels=capacities.map(n=>state.facts['cordial-'+n]);
  const jug=state.facts['jug-held'];
  requireValid(levels.reduce((a,b)=>a+b,0)===8&&levels.some((n,i)=>n===0||n===capacities[i]));
  if(jug)requireValid(state.room==='parlour'&&levels[jug-1]>0);
  if(complete.has('pack-picnic'))requireValid(!jug&&levels[0]===4&&levels[1]===4);
  const baking=complete.has('bake')&&!complete.has('rise');
  requireValid(baking===state.facts.baking && state.timers.length===Number(baking));
  if(baking) {
    const [timer]=state.timers;
    requireValid(timer.id==='cake'&&timer.action==='rise'&&timer.remaining<=5&&!state.facts.oven);
  }
  for(const [key,v] of Object.entries(state.facts))if(typeof v==='number')requireValid(Number.isInteger(v));
  const meter=pack.rooms.find(r=>r.meter)?.meter;
  if(meter) {
    const measured=Object.entries(meter.cups).reduce((sum,[cup,value])=>sum+(state.facts[cup]?value:0),0);
    requireValid(measured===state.facts[meter.fact]+meter.offset);
    if(complete.has('weigh'))requireValid(!measured);
  }
  requireValid(state.ended===complete.has('leave')&&(state.ended||state.room!=='terrace'));
  if(!state.ended)requireValid(state.facts.portion===0);
  if(state.ended)requireValid(!state.timers.length&&Object.keys(state.inventory).every(id=>id==='stencil'||pack.items[id]?.keepsake===true));
  if(state.view&&!walkable(pack.rooms.find(r=>r.id===state.room),state.view.eye))state.view=null;
  return state;
}
