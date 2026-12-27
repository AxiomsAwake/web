import {matches} from '../core/rules.js';

// A visit can happen out of recipe order. Keep the main thread available
// even when a particular view offers its own clue, including side puzzles.
export function guidance(pack,state,viewHelp){
  const hints=pack.hints||[],eligible=h=>matches(h.when,state);
  const main=hints.find(eligible);
  const local=viewHelp&&pack.actions[viewHelp]?.page?.help;
  if(local&&!state.completed.includes(local.until)){
    return {hint:{text:local.text,more:local.nudge,answer:local.answer},main};
  }
  return {hint:hints.find(h=>h.near===state.room&&eligible(h))||main,main};
}

export function labelFor(pack,state,c,selected){
  if(c.waiting&&!matches(pack.actions[c.action].when,state,{selected,value:c.value}))return c.waiting;
  return c.label;
}

// Don't show a broken row of readings from a different puzzle at the
// edge of the screen. A zoomed-in individual dial still has its readout.
export function visibleReadings(room,state,enabled,visible){
  const controls=[],hidden=new Set();
  for(const c of room.controls){
    if(!c.display||!enabled(c))continue;
    if(visible(c))controls.push(c);
    else if(c.cluster)hidden.add(c.cluster);
  }
  const meter=room.meter;
  const showMeter=meter&&!state.completed.includes(meter.until)&&
    (!meter.anchor||room.controls.some(c=>c.id===meter.anchor&&enabled(c)&&visible(c)));
  return {meter:showMeter?meter:null,controls:controls.filter(c=>!hidden.has(c.cluster))};
}
