import {restoreGame} from '../../core/rules.js';
import {walkable} from '../../core/scene.js';

// Sunday has a single source for every carried item. Reconstruct the bag from
// completed exchanges instead of trusting a save's inventory or a Test preset.
export function restoreSunday(pack,raw) {
  const state=restoreGame(pack,raw);
  const recipe=pack.actions.recipe.effects.find(e=>e.op==='note').text;
  state.facts['recipe-read']=state.notes.includes(recipe);
  const complete=new Set(state.completed);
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
    'take-tag':['fill-tube'],orange:['crate'],bake:['insert'],rise:['bake'],'take-cake':['rise'],
    'take-key':['serve'],leave:['unlock']
  };
  for(const [id,requirements] of Object.entries(prerequisites)) {
    if(complete.has(id))requireValid(requirements.every(req=>complete.has(req)));
  }
  const milestones={glass:'combination',flooded:'fill-tube',crate:'crate',served:'serve',outside:'unlock',baked:'rise'};
  for(const [key,id] of Object.entries(milestones))requireValid(state.facts[key]===complete.has(id));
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
  }
  requireValid(state.ended===complete.has('leave')&&state.ended===(state.room==='terrace'));
  if(state.view&&!walkable(pack.rooms.find(r=>r.id===state.room),state.view.eye))state.view=null;
  return state;
}
