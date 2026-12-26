/** Photo-specific affordance definitions. All positions refer to CLOSED geometry, transformed with its mesh. */
export const KITCHEN_CONTROLS=[];
function control(id,label,mesh,position,size,kind,action,value,extra={}) {
  KITCHEN_CONTROLS.push({id,label,mesh,position,size,kind,action,value,...extra});
}
const handle=(id,label,mesh,p,size=[.32,.085,.11],extra={})=>control(id,label,mesh,p,size,'handle','toggle',id,extra);
handle('fridge','Refrigerator handle','fridge-door',[-1.54,1.44,1.025],[.10,.46,.09]);
handle('freezer','Freezer handle','freezer-drawer',[-1.54,.55,1.34],[.10,.09,.49]);
handle('cutlery','Cutlery drawer handle','drawer-cutlery',[-1.677,.8144,.59],[.11,.09,.36]);
handle('pans','Pan drawer handle','drawer-pans',[-1.677,.5215,.59],[.11,.09,.36]);
handle('sinkdoor','Under-sink door handle','sink-door',[-1.677,.701,-.12],[.11,.09,.52]);
handle('dishwasher','Dishwasher handle','dishwasher-front',[-1.678,.74,-.88],[.11,.09,.42]);
control('dishwasher-close','Dishwasher door top edge','dishwasher-front',[-1.79,.74,-.88],[.16,.12,.50],'surface','toggle','dishwasher',{source:'dishwasher'});
handle('corner','Corner cabinet handle','corner-front',[-1.677,.704,-1.57],[.11,.09,.44]);
for(const [id,x,y,w] of [['spice',-1.42,.8144,.38],['reward',-1.42,.5215,.38],['hob1',-.63,.8144,.58],['hob2',-.63,.5215,.58],['tower',.28,.4734,.30]])
  handle(id,id+' drawer handle','drawer-'+id,[x,y,id==='tower'?-1.677:-1.727],[w,.08,.11]);
for(let col=0;col<2;col++)for(let row=0;row<2;row++){
  const id=row?'upperTop'+col:'upper'+col;
  handle(id,'Cupboard '+(col+1)+(row?' top':' lower')+' handle',`upper-${col}-${row}`,[-1.96,1.70+row*.51,-.92+col*1.06],[.12,.095,.54]);
}
handle('oven','Oven handle','oven-door',[.28,1.275,-1.668],[.38,.09,.10]);
handle('microwave','Microwave handle','microwave-door',[.375,1.70,-1.69],[.075,.23,.095]);
handle('towerupper','Tower cupboard handle','tower-upper',[.28,2.095,-1.665],[.35,.09,.10]);
control('door','Front door lever','door-leaf',[1.03,1.06,2.38],[.22,.09,.12],'handle','door');
control('tap','Tap lever','tap-lever',[-2.305,1.07,.05],[.12,.12,.18],'handle','tap');
control('lamps','Pendant light switch','light-switch',[-.42,1.43,2.39],[.095,.14,.07],'button','lights');
control('ac','Air conditioner power button','air-conditioner',[.05,2.51,-2.235],[.13,.09,.08],'button','ac');
for(const [name,cx,z,w] of [['wide',-.62,-2.45,1.44],['narrow',1.45,-1.85,1.2]])handle(name,'Slide '+name+' window',name+'-sash',[cx+w*.18,1.61,z+.14],[.09,.24,.10]);
for(let i=0;i<5;i++)control('burner'+i,(i===2?'Centre':'Burner '+(i+1))+' gas knob','hob-knob-'+i,[-.87+i*.12,1.008,-1.865],[.095,.09,.105],'dial','burner',i);
control('oven-temp','Oven temperature dial','oven-temperature',[.13,1.387,-1.676],[.085,.085,.09],'dial','ovenTemp');
control('oven-timer','Oven timer dial','oven-timer',[.43,1.387,-1.676],[.085,.085,.09],'dial','ovenTimer');
control('oven-start','Oven start button','oven-controls',[.28,1.38,-1.675],[.09,.06,.09],'button','bake');
control('recipe','Read recipe card','recipe-card',[-1.542,1.71,1.22],[.025,.35,.27],'surface','inspect','recipe');
control('pantry-lock','Pantry recipe tumblers','recipe-lock',[-1.42,.77,-1.716],[.19,.063,.08],'surface','inspect','spice');
for(const [id,mesh,p,size,source,flag] of [
 ['utensils','utensils-in-drawer',[-2.02,.715,.59],[.36,.06,.36],'cutlery','utensilsTaken'],
 ['pan','pan-in-drawer',[-2.05,.33,.59],[.30,.09,.30],'pans','panTaken'],
 ['tomatoes','fridge-tomatoes',[-1.87,1.13,1.38],[.18,.18,.35],'fridge','tomatoesTaken'],
 ['basil','fridge-basil',[-1.91,1.50,1.34],[.24,.09,.34],'fridge','basilTaken'],
 ['salt','salt-in-drawer',[-1.58,.81,-2.14],[.11,.16,.11],'spice','saltTaken'],
 ['dough','dough-in-drawer',[-1.315,.76,-2.12],[.26,.11,.19],'spice','doughTaken'],
 ['key','house-key',[-1.42,.23,-2.12],[.11,.06,.19],'reward','keyTaken']])
 control(id,'Take '+id,mesh,p,size,'item','take',id,{source,flag});
control('sink','Sink basin','sink-basin',[-2.04,.85,.035],[.56,.20,.72],'surface','sinkUse');
control('prep','Chopping board','prep-board',[-2.04,.997,-1.48],[.49,.07,.48],'surface','chop');
control('stove','Centre burner / saucepan','hob',[-.63,1.10,-2.10],[.27,.27,.27],'surface','stoveUse',null,{ignoreMeshes:['cooking-pan','stirring-spoon']});
control('oven-food','Oven tray','oven-inside',[.28,.96,-2.00],[.36,.22,.34],'surface','ovenUse',null,{source:'oven'});
control('serve','Serving board','serving-board',[-1.41,1.01,-2.095],[.48,.13,.50],'surface','serve',null,{ignoreMeshes:['served-bread','served-soup']});
