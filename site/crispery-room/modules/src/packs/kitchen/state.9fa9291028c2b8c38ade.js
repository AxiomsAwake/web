/** Kitchen chapter v2. Pure, immutable progression; no timers or DOM in this module. */
export const SAVE_VERSION=2;
export const OPENABLES=['cutlery','pans','spice','fridge','freezer','upper','sinkdoor','dishwasher','oven','microwave','reward','hob1','hob2','tower','corner','towerupper','upper0','upper1','upperTop0','upperTop1','wide','narrow'];
export const OBSERVABLES=['recipe','cutlery','pans','spice','fridge','freezer','upper','sink','sinkdoor','dishwasher','stove','oven','microwave','prep','serve','reward','door','lamps','wide','narrow','hob1','hob2','tower'];
export const ITEMS={
 utensils:{name:'Utensil roll',icon:'♜',description:'A paring knife and a wooden spoon. Prepare at the board; stir at the stove. Reusable.'},
 pan:{name:'Saucepan',icon:'◡',description:'A small stainless saucepan. Fill it at the sink before placing it on the hob.'},
 tomatoes:{name:'Two tomatoes',icon:'●',description:'Two ripe tomatoes from the refrigerator. Wash, then chop them at the board.'},
 basil:{name:'Basil',icon:'❧',description:'Three basil leaves. Add these only at a gentle simmer.'},
 salt:{name:'Sea salt',icon:'⋮',description:'The quiet finish: season only after the heat is off.'},
 dough:{name:'Bread dough',icon:'◒',description:'Two small proofed rolls. The recipe card gives an oven temperature and a timer.'},
 key:{name:'House key',icon:'⚿',description:'The serving drawer’s thank-you. It fits the front door.'}
};
const FLAGS=['panTaken','utensilsTaken','tomatoesTaken','basilTaken','spiceSolved','saltTaken','doughTaken','washed','filled','chopped','panPlaced','soupDone','doughPlaced','breadDone','breadTaken','plated','keyTaken','door','escaped'];
export function freshState(){return {version:SAVE_VERSION,open:Object.fromEntries(OPENABLES.map(x=>[x,false])),...Object.fromEntries(FLAGS.map(x=>[x,false])),inventory:[],seen:[],auxHeat:[0,0,0,0,0],ac:true,heat:0,course:0,cooking:false,cookTicks:0,baking:false,bakeTicks:0,lamps:true,tap:false,hints:0,moves:0,seconds:0};}
/** Inventory is derived from durable facts, never trusted from save-file strings. */
function inventory(s){
 const a=[];
 if(s.utensilsTaken)a.push('utensils');
 if(s.panTaken&&!s.panPlaced)a.push('pan');
 if(s.tomatoesTaken&&s.course<1)a.push('tomatoes');
 if(s.basilTaken&&s.course<2)a.push('basil');
 if(s.saltTaken&&!s.soupDone)a.push('salt');
 if(s.doughTaken&&!s.doughPlaced)a.push('dough');
 if(s.keyTaken&&!s.door)a.push('key');
 s.inventory=a;
}
export function act(input,action,value){
 const s={...input,open:{...input.open},seen:[...input.seen],inventory:[...input.inventory],auxHeat:[...(input.auxHeat||[0,0,0,0,0])]};
 let changed=false,message='';
 const set=(k,v=true)=>{if(s[k]!==v){s[k]=v;changed=true;}};
 const has=id=>s.inventory.includes(id),selected=id=>has(id)&&value===id;
 const fail=text=>{message=text;};
 if(s.escaped&&!['observe','toggle','lights','tap','hint'].includes(action))return {state:s,changed:false,message:'Supper is ready and the door is open.'};
 switch(action){
 case 'observe':if(OBSERVABLES.includes(value)&&!s.seen.includes(value)){s.seen.push(value);changed=true;}break;
 case 'toggle':
  if(!OPENABLES.includes(value))break;
  if(value==='spice'&&!s.spiceSolved){fail('This drawer has a recipe lock: RED · GREEN · CLEAR.');break;}
  if(value==='reward'&&!s.plated){fail('A tiny label reads: “The last drawer opens when supper is served.”');break;}
  if(value==='oven'&&s.baking){fail('The oven is baking. Its door stays closed until the short cycle finishes.');break;}
  s.open[value]=!s.open[value];changed=true;message=(s.open[value]?'Opened':'Closed')+' '+value+'.';break;
 case 'take':{
  const source={utensils:['cutlery','utensilsTaken'],pan:['pans','panTaken'],tomatoes:['fridge','tomatoesTaken'],basil:['fridge','basilTaken'],salt:['spice','saltTaken'],dough:['spice','doughTaken'],key:['reward','keyTaken']}[value];
  if(!source)break;
  if(!s.open[source[0]]){fail('Open the compartment first.');break;}
  if(s[source[1]]){fail('You already collected that.');break;}
  set(source[1]);message=ITEMS[value].name+' added to your tray.';break;
 }
 case 'spice':
  if(s.spiceSolved){fail('The recipe lock is already released.');break;}
  if(value==='231'){set('spiceSolved');s.open.spice=true;message='Two tomatoes. Three leaves. One cup. The pantry drawer slides open.';}
  else fail('Not quite. Read the quantities on the recipe card in RED · GREEN · CLEAR order.');break;
 case 'wash':
  if(s.washed){fail('The tomatoes are already clean.');break;}
  if(!selected('tomatoes')){fail('Select the tomatoes from your tray, then rinse them.');break;}
  set('washed');set('tap');message='Cool water rinses the tomatoes. They are ready for the board.';break;
 case 'fill':
  if(s.filled){fail('The saucepan already holds one cup of water.');break;}
  if(!selected('pan')){fail('Select the saucepan, then fill it at the sink.');break;}
  set('filled');set('tap');message='One cup of water. The saucepan is ready for the hob.';break;
 case 'tap':set('tap',!s.tap);message=s.tap?'The tap runs.':'The tap is off.';break;
 case 'chop':
  if(s.chopped){fail('The tomatoes are already chopped.');break;}
  if(!selected('tomatoes')){fail('Select the tomatoes to put them on the chopping board.');break;}
  if(!s.washed){fail('Rinse the tomatoes at the sink first.');break;}
  if(!s.utensilsTaken){fail('The cutlery drawer holds the tools for this job.');break;}
  set('chopped');message='A few neat cuts. The tomatoes are ready; the utensils remain available.';break;
 case 'placePan':
  if(s.panPlaced){fail('The saucepan is already on the hob.');break;}
  if(!selected('pan')){fail('Select the saucepan first.');break;}
  if(!s.filled){fail('Fill the saucepan at the sink before placing it here.');break;}
  set('panPlaced');message='The saucepan settles over the middle burner.';break;
 case 'ac':set('ac',!s.ac);message=s.ac?'Air conditioner on.':'Air conditioner off.';break;
 case 'auxheat':if(value&&[0,1,3,4].includes(value.index)&&Number.isInteger(value.heat)&&value.heat>=0&&value.heat<=3){s.auxHeat[value.index]=value.heat;changed=true;message='Burner '+(value.index+1)+': '+['off','low','medium','high'][value.heat]+'.';}break;
 case 'heat':
  if(!Number.isInteger(value)||value<0||value>3)break;
  if(s.cooking){fail('Finish stirring this short stage before changing the heat.');break;}
  if(!s.panPlaced&&value!==0){fail('Put the filled saucepan on the hob first.');break;}
  if(s.soupDone&&value!==0){fail('The soup is finished; leave the heat off.');break;}
  set('heat',value);message=['Heat off.','A gentle simmer.','Medium heat.','A rolling boil.'][value];break;
 case 'cook':{
  if(s.soupDone){fail('The soup is finished.');break;}
  if(s.cooking){fail('You are already stirring.');break;}
  if(!s.panPlaced){fail('The hob needs the filled saucepan.');break;}
  if(!s.utensilsTaken){fail('Collect the utensil roll before cooking.');break;}
  const item=['tomatoes','basil','salt'][s.course],heat=[3,1,0][s.course];
  if(value!==item||!has(item)){fail('Follow the recipe: red first, green second, the white crystals last. Select the next ingredient.');break;}
  if(s.course===0&&!s.chopped){fail('Wash and chop the tomatoes before cooking them.');break;}
  if(s.heat!==heat){fail(['Tomatoes need a rolling boil: HIGH heat.','Basil needs a gentle simmer: LOW heat.','Salt is the quiet finish: turn the heat OFF.'][s.course]);break;}
  if(s.course===2){set('soupDone');set('course',3);message='A pinch of salt, with the heat off. The soup is ready to serve.';}
  else {set('cooking');set('cookTicks',0);message=s.course===0?'Stirring the tomatoes into the boiling water…':'A gentle simmer brings out the basil…';}
  break;
 }
 case 'tick':
  if(s.cooking){set('cookTicks',s.cookTicks+1);if(s.cookTicks>=4){set('cooking',false);set('course',s.course+1);set('cookTicks',0);message=s.course===1?'Tomatoes cooked. Now lower the heat for the basil.':'Basil folded in. Switch the heat off before seasoning.';}}
  if(s.baking){set('bakeTicks',s.bakeTicks+1);if(s.bakeTicks>=6){set('baking',false);set('breadDone');set('bakeTicks',0);message='Ding. Two golden rolls, and the oven switches itself off.';}}
  break;
 case 'placeDough':
  if(s.doughPlaced){fail('The rolls are already in the oven.');break;}
  if(!s.open.oven){fail('Open the oven door first.');break;}
  if(!selected('dough')){fail('Select the bread dough from the pantry drawer.');break;}
  set('doughPlaced');message='Two proofed rolls on the baking tray. Close the oven before baking.';break;
 case 'bake':
  if(s.breadDone||s.baking){fail('The rolls are already baking or finished.');break;}
  if(!s.doughPlaced){fail('Put the proofed rolls in the oven first.');break;}
  if(s.open.oven){fail('Close the oven door before starting.');break;}
  if(!value||value.temperature!==180||value.minutes!==12){fail('Read the bread note: three half-turns of warmth, a dozen minutes. Nothing is used up.');break;}
  set('baking');set('bakeTicks',0);message='180 °C · 12 recipe minutes. Baking time is compressed into six game seconds.';break;
 case 'takeBread':
  if(!s.open.oven){fail('Open the oven first.');break;}
  if(!s.breadDone){fail('The rolls are not ready yet.');break;}
  if(s.breadTaken){fail('The rolls are already on the serving board.');break;}
  set('breadTaken');message='Using the oven mitt beside the oven, you transfer the rolls to the serving board.';break;
 case 'serve':
  if(s.plated){fail('Supper is already served.');break;}
  if(!s.soupDone||!s.breadTaken){fail('Supper needs both the finished soup and the baked rolls on the serving board.');break;}
  set('plated');set('tap',false);set('heat',0);s.auxHeat=[0,0,0,0,0];message='Soup and warm bread. A click comes from the drawer beneath the serving board.';break;
 case 'door':
  if(s.door){fail('The door is already open.');break;}
  if(!selected('key')){fail('Select the house key from the last drawer.');break;}
  set('door');message='Your familiar front door swings open. Supper is waiting.';break;
 case 'escape':if(s.door){set('escaped');set('tap',false);set('heat',0);message='Home is still home. Now everyone can come in.';}else fail('The door is still locked.');break;
 case 'lights':set('lamps',!s.lamps);message=s.lamps?'The three pendant lamps glow warmly.':'Pendant lamps off. Daylight stays.';break;
 case 'hint':set('hints',s.hints+1);break;
 default:fail('Nothing changes.');
 }
 if(changed&&!['observe','hint','tick'].includes(action))s.moves++;
 inventory(s);
 return {state:s,changed,message};
}
export function restore(raw){
 try{
  const x=typeof raw==='string'?JSON.parse(raw):raw;if(!x||x.version!==SAVE_VERSION)return freshState();
  const s=freshState();
  for(const k of [...FLAGS,'lamps','tap'])if(typeof x[k]==='boolean')s[k]=x[k];
  for(const k of ['hints','moves','seconds'])if(Number.isSafeInteger(x[k])&&x[k]>=0&&x[k]<1e9)s[k]=x[k];
  s.seen=Array.isArray(x.seen)?[...new Set(x.seen.filter(v=>OBSERVABLES.includes(v)))]:[];
  for(const k of OPENABLES)if(typeof x.open?.[k]==='boolean')s.open[k]=x.open[k];
  s.saltTaken=s.spiceSolved&&s.saltTaken;s.doughTaken=s.spiceSolved&&s.doughTaken;
  s.washed=s.tomatoesTaken&&s.washed;s.chopped=s.washed&&s.utensilsTaken&&s.chopped;
  s.filled=s.panTaken&&s.filled;s.panPlaced=s.filled&&s.panPlaced;
  s.course=Number.isInteger(x.course)&&x.course>=0&&x.course<=3?x.course:0;
  if(!s.panPlaced||!s.chopped)s.course=0;
  if(!s.basilTaken)s.course=Math.min(s.course,1);
  if(!s.saltTaken)s.course=Math.min(s.course,2);
  s.soupDone=s.course===3&&s.saltTaken&&s.soupDone;
  if(!s.soupDone&&s.course===3)s.course=2;
  s.heat=Number.isInteger(x.heat)&&x.heat>=0&&x.heat<=3?x.heat:0;if(!s.panPlaced||s.soupDone)s.heat=0;
  s.cooking=x.cooking===true&&s.course<2&&s.panPlaced&&s.chopped&&s.heat===[3,1][s.course]&&(s.course===0||s.basilTaken);
  s.cookTicks=s.cooking&&Number.isInteger(x.cookTicks)&&x.cookTicks>=0&&x.cookTicks<4?x.cookTicks:0;
  s.doughPlaced=s.doughTaken&&s.doughPlaced;s.breadDone=s.doughPlaced&&s.breadDone;s.breadTaken=s.breadDone&&s.breadTaken;
  s.baking=x.baking===true&&s.doughPlaced&&!s.breadDone;if(s.baking)s.open.oven=false;
  s.bakeTicks=s.baking&&Number.isInteger(x.bakeTicks)&&x.bakeTicks>=0&&x.bakeTicks<6?x.bakeTicks:0;
  s.plated=s.soupDone&&s.breadTaken&&s.plated;s.keyTaken=s.plated&&s.keyTaken;s.door=s.keyTaken&&s.door;s.escaped=s.door&&s.escaped;
  if(!s.spiceSolved)s.open.spice=false;if(!s.plated)s.open.reward=false;
  s.ac=x.ac!==false;s.auxHeat=Array.from({length:5},(_,i)=>i!==2&&Number.isInteger(x.auxHeat?.[i])&&x.auxHeat[i]>=0&&x.auxHeat[i]<=3&&!s.escaped?x.auxHeat[i]:0);
  inventory(s);return s;
 }catch{return freshState();}
}
export function stage(s){if(!s.spiceSolved)return 0;if(!s.chopped||!s.panPlaced)return 1;if(!s.soupDone)return 2;if(!s.breadTaken)return 3;if(!s.plated||!s.keyTaken)return 4;if(!s.escaped)return 5;return 6;}
export const HINTS=[
 ['A familiar place to start: the recipe card on the fridge.','The pantry lock asks for RED · GREEN · CLEAR. Use the recipe quantities, not the number of objects elsewhere.','Two tomatoes, three basil leaves, one cup of water: 231. Inspect the pantry drawer and enter it.'],
 ['Explore the cutlery drawer, pan drawer and refrigerator. Every compartment can be opened.','Collect utensils, a pan, tomatoes and basil. Select the tomatoes to wash them at the sink; select the pan to fill it.','At the prep board, select the washed tomatoes and chop them. At the stove, select the filled saucepan and place it.'],
 ['The soup follows the recipe’s changing heat. Mistakes never waste ingredients.','Red at a rolling boil, green at a gentle simmer, white crystals with no heat. Stir each short stage.','Select tomatoes, set HIGH, add and stir. Then select basil, set LOW, add and stir. Finally select salt, set OFF, and season.'],
 ['The pantry drawer also contains bread dough. The small oven is in the tall cabinet.','Open the oven, insert the dough, then close it. The bread note says three half-turns of warmth, a dozen minutes. A half-turn is 60 °C.','Set 180 °C and 12 minutes. Bake; after the short game cycle, open the oven and take the bread.'],
 ['A meal is not finished until it is served.','Bring soup and bread together at the serving board beside the stove. Then inspect the drawer below it.','Press Serve supper, open the serving drawer and take the house key.'],
 ['The key belongs to the familiar door, not another puzzle box.','Select the house key and inspect the exit.','Unlock the door, then choose Welcome everyone in.'],
 ['Supper is ready. Explore the furnished kitchen model, or start again.']
];
