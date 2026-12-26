import {freshState,restore,OPENABLES} from './state.js';
export const KITCHEN_TEST_PRESETS=Object.freeze([
 ['fresh','Fresh kitchen'],['gathered','All ingredients'],['cook','Ready to cook'],['serve','Ready to serve'],['final','Final key'],['escaped','Ending'],['fixtures','Open fixtures']
]);
/** Game-specific test fixtures. They are transient snapshots, never Story saves. */
export function kitchenTestState(id) {
 const known=new Set(KITCHEN_TEST_PRESETS.map(([key])=>key));if(!known.has(id))throw new Error('Unknown kitchen test preset.');
 const x=freshState();
 const gathered=()=>Object.assign(x,{spiceSolved:true,panTaken:true,utensilsTaken:true,tomatoesTaken:true,basilTaken:true,saltTaken:true,doughTaken:true});
 if(['gathered','cook','serve','final','escaped','fixtures'].includes(id))gathered();
 if(['cook','serve','final','escaped','fixtures'].includes(id))Object.assign(x,{washed:true,filled:true,chopped:true,panPlaced:true});
 if(['serve','final','escaped','fixtures'].includes(id))Object.assign(x,{course:3,soupDone:true,doughPlaced:true,breadDone:true,breadTaken:true});
 if(['final','escaped','fixtures'].includes(id))Object.assign(x,{plated:true,keyTaken:true});
 if(id==='escaped')Object.assign(x,{door:true,escaped:true});
 if(id==='fixtures')for(const key of OPENABLES)x.open[key]=true;
 return restore(x);
}
