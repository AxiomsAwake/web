import {doors} from '../../core/travel.js';
import {MeshBuilder,rigid,IDENTITY} from '../../engine.js';
export const ROOM={width:4.8,depth:4.9,height:2.85,wall:.14,footprint:[[-2.4,-2.45],[.55,-2.45],[.55,-1.85],[2.4,-1.85],[2.4,2.45],[-2.4,2.45]],note:'Approximate photo-guided kitchen. Preserve cabinetry, counters, sink, appliances, lamps and architecture. Dimensions, unseen surfaces and appliance interiors are design assumptions.'};
export const entrance=doors.plan({minimum:{width:1.06,height:2.27},threshold:0,
  thickness:.065,jamb:.075,trimDepth:.1,leverInset:.18,room:{width:1.55,height:2.76,depth:1.55}});
const doorX=.75;
export const VIEWS=[
 {name:'Kitchen',eye:[1.6,1.68,1.7],target:[-1.2,1.18,-1.5]},
 {name:'Sink',eye:[-.65,1.6,.62],target:[-2.1,1.12,-.48]},
 {name:'Cook',eye:[-.53,1.63,-.65],target:[-.84,1.02,-2.0]},
 {name:'Fridge',eye:[-.20,1.64,1.5],target:[-2.03,1.14,1.30]},
 {name:'Door',eye:[.7,1.68,.4],target:[.20,1.45,2.4]}
];
export const SPOTS=[
 {id:'recipe',name:'Recipe card',pos:[-1.58,1.59,1.25],normal:[1,0,0],radius:.20,view:3},
 {id:'fridge',name:'Refrigerator',pos:[-1.57,1.12,1.52],normal:[1,0,0],radius:.37,view:3},
 {id:'freezer',name:'Freezer drawer',pos:[-1.56,.35,1.35],normal:[1,0,0],radius:.27,view:3},
 {id:'cutlery',name:'Cutlery drawer',pos:[-1.72,.75,.60],normal:[1,0,0],radius:.20,view:1},
 {id:'pans',name:'Pan drawer',pos:[-1.72,.40,.60],normal:[1,0,0],radius:.22,view:1},
 {id:'sink',name:'Sink & tap',pos:[-2.00,1.05,-.06],normal:null,radius:.36,view:1},
 {id:'sinkdoor',name:'Under-sink cabinet',pos:[-1.72,.48,-.12],normal:[1,0,0],radius:.25,view:1},
 {id:'dishwasher',name:'Dishwasher',pos:[-1.73,.56,-.88],normal:[1,0,0],radius:.29,view:1},
 {id:'upper',name:'Frosted cupboards',pos:[-2.01,1.89,-.12],normal:[1,0,0],radius:.35,view:1},
 {id:'prep',name:'Preparation board',pos:[-2.0,1.0,-1.48],normal:null,radius:.28,view:1},
 {id:'spice',name:'Pantry drawer',pos:[-1.42,.76,-1.73],normal:[0,0,1],radius:.21,view:2},
 {id:'reward',name:'Serving drawer',pos:[-1.42,.43,-1.73],normal:[0,0,1],radius:.23,view:2},
 {id:'serve',name:'Serving board',pos:[-1.42,1.03,-2.02],normal:null,radius:.26,view:2},
 {id:'stove',name:'Gas hob',pos:[-.64,1.01,-1.95],normal:null,radius:.40,view:2},
 {id:'hob1',name:'Top hob drawer',pos:[-.61,.74,-1.73],normal:[0,0,1],radius:.20,view:2},
 {id:'hob2',name:'Lower hob drawer',pos:[-.61,.39,-1.73],normal:[0,0,1],radius:.25,view:2},
 {id:'oven',name:'Oven',pos:[.28,1.08,-1.72],normal:[0,0,1],radius:.25,view:2},
 {id:'microwave',name:'Microwave',pos:[.28,1.70,-1.73],normal:[0,0,1],radius:.25,view:2},
 {id:'tower',name:'Tower drawers',pos:[.28,.43,-1.72],normal:[0,0,1],radius:.28,view:2},
 {id:'lamps',name:'Pendant lamps',pos:[-.4,1.47,2.37],normal:[0,0,-1],radius:.15,view:4},
 {id:'door',name:'Front door',pos:[doorX,entrance.head/2,2.33],normal:[0,0,-1],radius:.50,view:4},
 {id:'wide',name:'Main window',pos:[-.70,1.75,-2.26],normal:[0,0,1],radius:.42,view:0},
 {id:'narrow',name:'Side window',pos:[1.5,1.68,-1.67],normal:[0,0,1],radius:.4,view:0}
];
// Per-mesh transforms let doors rotate around true hinges without rebuilding the room.
export const MOTIONS={};
function bind(name,id,translation=null,pivot=null,rotation=null){MOTIONS[name]={id,translation,pivot,rotation};}
export function kitchenPoses(values){const poses={};for(const [name,m] of Object.entries(MOTIONS)){const t=values[m.id]||0;poses[name]=rigid(m.pivot||[0,0,0],(m.rotation||[0,0,0]).map(v=>v*t),(m.translation||[0,0,0]).map(v=>v*t));}return poses;}
export function makeWorld(s,Builder=MeshBuilder){
 const b=new Builder(),plaster=0xe0e2d9,trim=0xe8e9df,metal=0x333b39,brass=0xad8750,red=0x792d38,black=0x232c2b;
 b.group('floor');
 // Tile meshes deliberately remain separate geometry within one editable floor mesh.
 for(let x=-2.4;x<2.39;x+=.6)for(let z=-2.45;z<2.44;z+=.6){let endX=Math.min(x+.6,2.4),endZ=Math.min(z+.6,2.45);if(z< -1.85)endX=Math.min(endX,.55);if(endX<=x)continue;const c=((Math.round((x+2.4)*10)+Math.round((z+2.45)*10))%3);b.box([(x+endX)/2,-.043,(z+endZ)/2],[endX-x-.011,.08,endZ-z-.011],[0x77776d,0x72756c,0x7d7d72][c]);}
 b.box([-.925,-.13,0],[2.95,.12,4.9],0x5a5b55);b.box([1.475,-.13,.3],[1.85,.12,4.3],0x5a5b55);
 b.group('west').box([-2.47,1.425,0],[.14,2.85,4.9],plaster);
 b.group('east').box([2.47,1.425,.3],[.14,2.85,4.3],plaster);
 function wallWithWindow(name,x0,x1,z,cx,w) {
  b.group(name);const lo=.95,hi=2.24;
  b.box([(x0+x1)/2,lo/2,z],[x1-x0,lo,.14],plaster);
  b.box([(x0+x1)/2,(hi+2.85)/2,z],[x1-x0,2.85-hi,.14],plaster);
  const a=cx-w/2,d=cx+w/2;
  b.box([(x0+a)/2,(lo+hi)/2,z],[a-x0,hi-lo,.14],plaster);
  b.box([(d+x1)/2,(lo+hi)/2,z],[x1-d,hi-lo,.14],plaster);
 }
 wallWithWindow('north',-2.4,.55,-2.52,-.62,1.44);
 wallWithWindow('north-step',.55,2.4,-1.92,1.45,1.2);
 b.group('return').box([.55,1.425,-2.15],[.14,2.85,.6],plaster);
 const {frame,spec,head}=entrance;
 const [panel]=entrance.at().panels;
 const left=doorX-spec.width/2,right=doorX+spec.width/2,ceiling=ROOM.height;
 const spans=[[-ROOM.width/2,left],[right,ROOM.width/2]];
 b.group('south');
 for(const [a,z] of spans)b.box([(a+z)/2,ceiling/2,2.52],[z-a,ceiling,.14],plaster);
 b.box([doorX,(ceiling+head)/2,2.52],[spec.width,ceiling-head,.14],plaster);
 b.group('ceiling').box([-.925,2.92,0],[2.95,.14,4.9],0xc8c6b8).box([1.475,2.92,.3],[1.85,.14,4.3],0xc8c6b8);
 b.group('skirting');for(const [p,d] of [[[-2.385,.065,0],[.04,.13,4.9]],[[2.385,.065,.3],[.04,.13,4.3]],[[-.925,.065,-2.43],[2.95,.13,.04]],[[1.475,.065,-1.83],[1.85,.13,.04]],[[.59,.065,-2.15],[.04,.13,.6]],...spans.map(([a,z])=>[[(a+z)/2,.065,2.43],[z-a,.13,.04]])])b.box(p,d,0x424941);
 b.group('cornice');b.box([-2.38,2.76,0],[.07,.1,4.9],trim);b.box([-.925,2.76,-2.43],[2.95,.1,.08],trim);b.box([1.475,2.76,-1.83],[1.85,.1,.08],trim);
 // Architectural tile backsplash retained; the cabinetry and appliances are restored as permanent fixtures below.
 b.group('backsplash');for(let row=0;row<5;row++) {
  const y=.97+row*.135;
  for(let z=-2.29;z<.42;z+=.28)b.box([-2.386,y,z+(row%2)*.11],[.025,.126,.264],row%3===0?0xe0dfce:0xd3d6c9);
  for(let x=-2.25;x<.36;x+=.28){if(y>.95&&x> -1.42 && x<.18)continue;b.box([x,y,-2.428],[.264,.126,.025],0xd6d7cc);}
 }
 function window(name,cx,z,w,count) {
  b.group(name);const mid=1.595,h=1.29;
  // Layered exterior panels suggest depth but are invented, not photo reconstructions.
  b.box([cx,mid,z-.12],[w,h,.02],0xc3d6d3,[0,0,0],2);
  b.box([cx+.18,1.13,z-.1],[w*.48,.25,.025],0xc4b7a0,[0,0,0],2);
  for(const xx of [cx-w/2,cx+w/2])b.box([xx,mid,z+.055],[.075,h+.16,.14],trim);
  for(const yy of [.95,2.24])b.box([cx,yy,z+.055],[w+.12,.075,.14],trim);
  b.box([cx,.915,z+.1],[w+.22,.085,.27],0xb7afa0);
  // Exactly count interior black uprights. White frame pieces are not part of the count.
  for(let i=1;i<=count;i++){const xx=cx-w/2+i*w/(count+1);b.rod([xx,1.01,z+.02],[xx,2.18,z+.02],.011,metal);}
  let last=null;for(let i=0;i<=36;i++){const t=i/36*Math.PI*2,p=[cx+.011*16*Math.pow(Math.sin(t),3),1.55+.011*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)),z+.04];if(last)b.rod(last,p,.009,metal);last=p;}
 }
 window('wide-window',-.62,-2.45,1.44,5);window('narrow-window',1.45,-1.85,1.2,3);
 for(const [name,cx,z,w] of [['wide',-.62,-2.45,1.44],['narrow',1.45,-1.85,1.2]]){b.group(name+'-sash','fixture');b.box([cx+w*.23,1.59,z+.10],[.035,1.18,.035],trim);b.rod([cx+w*.18,1.52,z+.14],[cx+w*.18,1.7,z+.14],.012,metal);bind(name+'-sash',name,[-w*.38,0,0]);}

 // KITCHEN_FIXTURES
 const cream=0xe0e8da,inset=0xcbd6c7,steel=0x929c99,glass=0x92a9a7,wood=0xb68b57,dark=0x343c39;
 // Door and original trim are retained, not converted into an abstract vault.
 b.group('door-frame').box([doorX,frame.lintel.position[1],2.415],frame.lintel.size,trim);
 for(const j of frame.jambs)b.box([doorX+j.position[0],j.position[1],2.415],j.size,trim);
 b.group('door-leaf').box([doorX,panel.position[1],2.455],panel.size,0xd4d2c1);
 const [x,y]=panel.handle;
 b.box([doorX+x-.07,y,2.397],[.17,.025,.035],steel);
 b.cylinder([doorX+x,y,2.418],.038,.038,.035,steel,[Math.PI/2,0,0],16);
 bind('door-leaf','door',null,[doorX+panel.hinge,0,2.455],[0,entrance.at(1).panels[0].angle,0]);
 b.group('light-switch','fixture').box([-.42,1.43,2.418],[.09,.13,.026],cream).box([-.42,1.43,2.397],[.045,.072,.013],inset);
 // A local cabinetry builder uses +Z as the opening direction.
 function local(origin,ry,fn){
  const c=new Builder(),cs=Math.cos(ry),sn=Math.sin(ry),pt=p=>[origin[0]+p[0]*cs+p[2]*sn,origin[1]+p[1],origin[2]-p[0]*sn+p[2]*cs];
  const move=(name,id,d=.43)=>bind(name,id,[sn*d,0,cs*d]);
  const hinge=(name,id,p,rot)=>{const axis=rot[0]?[Math.cos(ry)*rot[0],0,-Math.sin(ry)*rot[0]]:rot;bind(name,id,null,pt(p),axis);};
  fn(c,move,hinge,pt);
  // The room-pack author retains primitives so imported rooms stay data-only.
  if(b.placeGroups){b.placeGroups(c,origin,ry);return;}
  for(const m of c.meshes){for(let i=0;i<m.data.length;i+=10){let x=m.data[i],z=m.data[i+2];m.data[i]=origin[0]+x*cs+z*sn;m.data[i+1]+=origin[1];m.data[i+2]=origin[2]-x*sn+z*cs;let nx=m.data[i+3],nz=m.data[i+5];m.data[i+3]=nx*cs+nz*sn;m.data[i+5]=-nx*sn+nz*cs;}b.meshes.push(m);}
 }
 function face(c,w,h,y,z,material=cream){
  c.box([0,y,z],[w,h,.034],material);
  c.box([0,y,z+.019],[w-.095,h-.073,.009],inset);
  for(const x of [-w/2+.026,w/2-.026])c.box([x,y,z+.024],[.045,h,.018],material);
  for(const yy of [y-h/2+.022,y+h/2-.022])c.box([0,yy,z+.024],[w,.037,.018],material);
  c.rod([-w*.31,y+h*.27,z+.063],[w*.31,y+h*.27,z+.063],.011,steel);
  for(const x of [-w*.25,w*.25])c.rod([x,y+h*.27,z+.021],[x,y+h*.27,z+.064],.008,steel);
 }
 function carcass(c,w,d=.65,h=.88){
  c.group('cabinet-body-'+c.meshes.length,'fixture');
  c.box([0,.10,d/2-.05],[w-.06,.20,d-.12],0x586159);
  for(const x of [-w/2+.012,w/2-.012])c.box([x,(h+.15)/2,d/2],[.024,h-.15,d],cream);
  c.box([0,.17,d/2],[w,.034,d],inset);c.box([0,h-.015,d/2],[w,.03,d],cream);c.box([0,(h+.15)/2,.027],[w,h-.15,.036],inset);
 }
 function drawer(c,move,id,w,y,h,d=.65){
  c.group('drawer-'+id,'fixture');
  c.box([0,y-h/2+.036,d/2],[w-.055,.03,d-.03],wood);
  for(const x of [-w/2+.034,w/2-.034])c.box([x,y-.018,d/2],[.025,h-.055,d-.06],0xc7b696);
  c.box([0,y-.016,.07],[w-.07,h-.055,.022],wood);
  face(c,w-.018,h,y,d+.01);move('drawer-'+id,id);
 }
 // L-shaped grey worktop. The sink cut-out is actual geometry, not a solid slab under a bowl.
 b.group('countertops','fixture');
 b.box([-2.065,.92,-1.32],[.70,.055,2.23],0x7c8580);
 b.box([-2.065,.92,.665],[.70,.055,.48],0x7c8580);
 for(const x of [-2.365,-1.762])b.box([x,.92,.025],[.095,.055,.78],0x7c8580);
 b.box([-1.19,.92,-2.10],[1.73,.055,.71],0x7c8580);
 // West run: two real sliding drawers, sink door, dishwasher and the prep corner.
 local([-2.4,0,.59],Math.PI/2,(c,move)=>{carcass(c,.55);drawer(c,move,'cutlery',.55,.755,.22);drawer(c,move,'pans',.55,.40,.45);
  if(!s.utensilsTaken){c.group('utensils-in-drawer','puzzle');c.box([0,.684,.38],[.37,.025,.32],0x7b8b79);c.rod([-.11,.712,.20],[-.11,.712,.52],.014,wood);c.sphere([-.11,.713,.55],.034,wood,[1,.25,1.4]);c.box([.06,.714,.39],[.036,.008,.22],steel);c.box([.06,.716,.20],[.045,.023,.14],wood);move('utensils-in-drawer','cutlery');}
  if(!s.panTaken){c.group('pan-in-drawer','puzzle');c.cylinder([0,.26,.35],.14,.13,.13,steel);c.cylinder([0,.327,.35],.125,.125,.008,dark);c.rod([.1,.3,.35],[.21,.3,.35],.015,dark);move('pan-in-drawer','pans');}
 });
 local([-2.4,0,-.12],Math.PI/2,(c,move,hinge)=>{carcass(c,.83);c.group('sink-door','fixture');face(c,.81,.67,.52,.66);hinge('sink-door','sinkdoor',[-.415,0,.66],[0,-1.45,0]);c.group('sink-plumbing','fixture');c.cylinder([0,.61,.30],.055,.055,.29,steel);c.rod([0,.48,.3],[.23,.48,.3],.038,steel);});
 b.group('sink-basin','fixture');b.box([-2.04,.78,.035],[.49,.02,.68],0x586d69);
 for(const x of [-2.29,-1.80])b.box([x,.85,.035],[.025,.15,.68],steel);
 for(const z of [-.307,.377])b.box([-2.04,.85,z],[.49,.15,.025],steel);
 b.cylinder([-2.04,.797,.08],.035,.035,.01,metal,[0,0,0],20);
 b.rod([-2.305,.935,-.05],[-2.305,1.255,-.05],.022,steel);
 for(let i=0;i<10;i++){const a=i/10*Math.PI,z=(i+1)/10*Math.PI;b.rod([-2.205-.10*Math.cos(a),1.255+.10*Math.sin(a),-.05],[-2.205-.10*Math.cos(z),1.255+.10*Math.sin(z),-.05],.021,steel);}
 b.rod([-2.105,1.255,-.05],[-2.105,1.205,-.05],.021,steel);b.group('tap-lever','fixture');b.rod([-2.305,1.045,-.05],[-2.305,1.085,.07],.012,steel);
 bind('tap-lever','tap',null,[-2.305,1.045,-.05],[.50,0,0]);
 local([-2.4,0,-.88],Math.PI/2,(c,move,hinge)=>{
  carcass(c,.64);c.group('dishwasher-inside','fixture').box([0,.50,.06],[.57,.61,.025],steel);
  for(const y of [.35,.60])for(let x=-.24;x<.27;x+=.08)c.rod([x,y,.11],[x,y,.54],.006,steel);
  c.group('dishwasher-front','fixture').box([0,.48,.66],[.62,.72,.045],cream).box([0,.79,.69],[.6,.09,.025],0xcbd4c9);
  c.rod([-.19,.74,.716],[.19,.74,.716],.012,steel);
  for(let i=0;i<4;i++)c.cylinder([.11+i*.032,.797,.71],.006,.006,.006,metal,[Math.PI/2,0,0],10);
  hinge('dishwasher-front','dishwasher',[0,.13,.66],[1.48,0,0]);
 });
 local([-2.4,0,-1.57],Math.PI/2,(c,move,hinge)=>{carcass(c,.68);c.group('corner-front','fixture');face(c,.66,.70,.515,.66);hinge('corner-front','corner',[-.34,0,.66],[0,-1.3,0]);});
 // Broad white framed frosted upper doors, visually characteristic of the source kitchen.
 for(let col=0;col<2;col++)for(let row=0;row<2;row++)local([-2.4,0,-.92+col*1.06],Math.PI/2,(c,move,hinge)=>{
  const y=1.91+row*.51,w=1.02,h=.49,id='upper-'+col+'-'+row;
  c.group('upper-carcass-'+col+'-'+row,'fixture');
  for(const xx of [-w/2,w/2])c.box([xx,y,.18],[.022,h,.35],cream);
  for(const yy of [y-h/2,y+h/2])c.box([0,yy,.18],[w,.022,.35],cream);
  c.box([0,y,.035],[w,h,.04],inset);
  c.group(id,'fixture').box([0,y,.37],[w,h,.04],cream).box([0,y,.394],[w-.14,h-.12,.015],glass,[0,0,0],6);
  c.rod([-.25,y-h/2+.035,.43],[.25,y-h/2+.035,.43],.011,steel);
  hinge(id,row?'upperTop'+col:'upper'+col,[0,y+h/2,.37],[-1.12,0,0]);
 });
 b.group('under-cabinet-light','fixture').box([-2.04,1.637,-.38],[.018,.016,2.0],0xffd798,[0,0,0],3);
 // North run: pantry and serving drawers beside the hob.
 local([-1.42,0,-2.45],0,(c,move)=>{
  carcass(c,.60);drawer(c,move,'spice',.60,.755,.22);drawer(c,move,'reward',.60,.40,.45);
  c.group('recipe-lock','fixture').box([0,.77,.706],[.19,.065,.02],dark);for(let i=0;i<3;i++)c.box([-.054+i*.054,.77,.721],[.037,.044,.008],i===0?red:i===1?0x67824d:0xe0d3b6);move('recipe-lock','spice');
  if(!s.saltTaken){c.group('salt-in-drawer','puzzle');c.cylinder([-.16,.75,.31],.044,.044,.13,0xe9e3d4);c.cylinder([-.16,.82,.31],.048,.048,.018,steel);move('salt-in-drawer','spice');}
  if(!s.doughTaken){c.group('dough-in-drawer','puzzle');for(const x of [.04,.17])c.sphere([x,.714,.33],.057,0xdacead,[1,.6,1.5]);move('dough-in-drawer','spice');}
  if(!s.keyTaken){c.group('house-key','puzzle');c.torus([0,.22,.31],.025,.007,brass,[Math.PI/2,0,0]);c.box([0,.22,.39],[.013,.014,.13],brass);c.box([.015,.22,.44],[.032,.014,.018],brass);move('house-key','reward');}
 });
 local([-.63,0,-2.45],0,(c,move)=>{carcass(c,.94);drawer(c,move,'hob1',.94,.755,.22);drawer(c,move,'hob2',.94,.40,.45);});
 // Hob: black glass, five gas burners, pan supports and five control knobs.
 b.group('hob','fixture').box([-.63,.963,-2.085],[.87,.035,.51],0x141e21,[0,0,0],6);
 for(const [dx,dz,r] of [[-.27,-.13,.07],[.27,-.13,.07],[-.27,.10,.07],[.27,.10,.07],[0,0,.095]]){
  const x=-.63+dx,z=-2.10+dz;b.cylinder([x,1.001,z],r,r,.024,steel,[0,0,0],24);b.cylinder([x,1.020,z],r*.84,r*.84,.018,0x1e292d,[0,0,0],24);
  b.box([x,1.034,z],[r*2.75,.021,.018],metal);b.box([x,1.034,z],[.018,.021,r*2.75],metal);
 }
 for(let i=0;i<5;i++){b.group('hob-knob-'+i,'fixture').cylinder([-.87+i*.12,.997,-1.865],.023,.026,.03,dark,[0,0,0],16);b.box([-.87+i*.12,1.014,-1.875],[.006,.004,.024],cream);bind('hob-knob-'+i,'knob'+i,null,[-.87+i*.12,.997,-1.865],[0,-2.35,0]);}
 for(const [i,dx,dz] of [[0,-.27,-.13],[1,.27,-.13],[3,-.27,.1],[4,.27,.1]])if(s.auxHeat?.[i]){b.group('aux-flame-'+i,'effect');for(let j=0;j<12;j++){const a=j*Math.PI/6;b.cylinder([-.63+dx+Math.cos(a)*.07,1.055,-2.10+dz+Math.sin(a)*.07],.002,.009,.026+s.auxHeat[i]*.01,0x7dbdff,[0,0,0],8,4);}}
 // Slim appliance tower is a deliberate fit to the uncertain window/reveal spacing.
 local([.28,0,-2.45],0,(c,move,hinge)=>{
  const w=.49,d=.70;carcass(c,w,d,2.66);
  drawer(c,move,'tower',w,.36,.42,d);c.group('tower-trim','fixture');c.box([0,.63,.36],[w,.027,.70],cream);c.box([0,1.40,.36],[w,.025,.70],cream);c.box([0,1.99,.36],[w,.025,.70],cream);
  c.group('oven-inside','fixture').box([0,1.065,.10],[w-.055,.63,.035],0x161e20);c.box([0,.80,.39],[w-.06,.025,.56],dark);
  for(let i=0;i<7;i++)c.rod([-.18+i*.06,.86,.14],[-.18+i*.06,.86,.65],.005,steel);
  c.group('oven-door','fixture').box([0,1.065,.705],[w-.035,.62,.04],metal).box([0,1.03,.73],[w-.10,.41,.015],0x18252a,[0,0,0],6);c.rod([-.17,1.275,.774],[.17,1.275,.774],.016,steel);
  hinge('oven-door','oven',[0,.755,.705],[1.48,0,0]);
  c.group('oven-controls','fixture').box([0,1.385,.721],[w-.03,.11,.05],dark);
  for(const [x,name] of [[-.15,'temperature'],[.15,'timer']]){c.group('oven-'+name,'fixture').cylinder([x,1.387,.76],.027,.027,.027,steel,[Math.PI/2,0,0],16);c.box([x,1.402,.778],[.006,.020,.006],dark);hinge('oven-'+name,'oven-'+name,[x,1.387,.76],[0,0,-2.5]);}c.group('oven-display','fixture');
  c.box([0,1.38,.752],[.095,.042,.008],0x7dae92,[0,0,0],3);
  c.group('microwave-case','fixture').box([0,1.70,.32],[w-.04,.47,.58],0xbbc4b9);
  c.group('microwave-door','fixture').box([-.033,1.70,.713],[w-.12,.35,.04],dark).box([-.06,1.70,.737],[w-.2,.26,.009],0x19262a,[0,0,0],6);c.rod([.095,1.61,.75],[.095,1.79,.75],.012,steel);hinge('microwave-door','microwave',[-.225,0,.713],[0,-1.35,0]);
  c.group('tower-upper','fixture').box([0,2.33,.72],[w-.025,.62,.045],cream).box([0,2.33,.747],[w-.13,.43,.014],glass);
  c.rod([-.16,2.095,.783],[.16,2.095,.783],.011,steel);hinge('tower-upper','towerupper',[0,2.64,.72],[-1.1,0,0]);
  if(s.doughPlaced&&!s.breadTaken){c.group('oven-food','puzzle');for(const x of [-.105,.105]){c.sphere([x,.905,.40],.085,s.breadDone?0xcc903f:0xdcd0b1,[1,.63,1.6]);for(let i=0;i<3;i++)c.box([x,.956,.34+i*.07],[.09,.006,.01],s.breadDone?0xf1c774:0xeee2c5,[0,.3,0]);}}
 });
 // Stainless refrigerator with an actual cavity, shelves, door pockets and lower freezer.
 local([-2.4,0,1.34],Math.PI/2,(c,move,hinge)=>{
  c.group('fridge-body','fixture');
  c.box([0,.06,.39],[.79,.10,.76],dark);
  for(const x of [-.40,.40])c.box([x,1.11,.39],[.045,2.11,.77],steel,[0,0,0],6);
  c.box([0,2.16,.39],[.84,.04,.77],steel);c.box([0,1.11,.04],[.81,2.11,.05],0xd7e0d5);
  for(const y of [.65,1.04,1.45,1.82,2.08])c.box([0,y,.38],[.76,.018,.64],0xc3d6c9);
  c.group('fridge-door','fixture').box([0,1.40,.80],[.79,1.45,.062],0xabb6b1,[0,0,0],6);
  c.rod([.315,1.23,.855],[.315,1.65,.855],.016,metal);
  for(const y of [.83,1.21,1.66]){c.box([0,y,.722],[.67,.11,.15],0xb9cbbd);c.rod([-.3,y+.07,.65],[.3,y+.07,.65],.008,steel);}
  hinge('fridge-door','fridge',[-.40,0,.80],[0,-1.48,0]);
  c.group('freezer-drawer','fixture').box([0,.34,.79],[.79,.56,.07],steel).box([0,.15,.40],[.70,.05,.66],inset);c.rod([-.23,.55,.85],[.23,.55,.85],.014,metal);move('freezer-drawer','freezer',.46);
  c.group('fridge-cooling-light','fixture').box([0,2.08,.70],[.36,.018,.07],0xe6faeb,[0,0,0],2);
  if(!s.tomatoesTaken){c.group('fridge-tomatoes','puzzle');for(const x of [-.16,.075]){c.sphere([x,1.122,.53],.073,0xc6452f,[1,1,1]);for(let j=0;j<5;j++)c.rod([x,1.197,.53],[x+Math.cos(j*1.26)*.041,1.195,.53+Math.sin(j*1.26)*.041],.005,0x557346);}}
  if(!s.basilTaken){c.group('fridge-basil','puzzle');c.box([0,1.47,.48],[.35,.027,.26],0xe2ddc4);for(let i=0;i<3;i++)c.sphere([-.11+i*.11,1.491,.49],.036,0x567d40,[.75,.20,1.55]);}
  c.group('fridge-stock','puzzle').box([.18,1.61,.26],[.11,.30,.12],0xdec9a2);c.cylinder([-.22,1.584,.27],.04,.04,.25,0xe4e4d4);c.box([-.2,.77,.29],[.29,.11,.22],0xb4bf9f);
  // The recipe is a new gameplay card, not retained household clutter.
  c.group('recipe-card','puzzle').box([.12,1.71,.846],[.27,.35,.009],0xf3e9cf);
  c.cylinder([.12,1.88,.858],.020,.020,.009,red,[Math.PI/2,0,0],18);
  for(let i=0;i<5;i++)c.box([.12,1.82-i*.048,.853],[i%2?.18:.21,.008,.003],0x697767);
  hinge('recipe-card','fridge',[-.40,0,.80],[0,-1.48,0]);
 });
 // Air conditioner and the small attached wall shelf from the source view.
 b.group('air-conditioner','fixture').box([-.63,2.60,-2.36],[1.55,.33,.21],0xd8d5c5);b.box([-.63,2.49,-2.244],[1.4,.044,.025],0x364344);for(let i=0;i<4;i++)b.box([-.63,2.455+i*.017,-2.235],[1.36,.006,.022],0x8b978d);
 b.cylinder([.05,2.51,-2.227],.018,.018,.018,s.ac?0x87c99c:0x44534d,[Math.PI/2,0,0],16);
 b.group('wall-shelf','fixture');for(const y of [1.77,2.11])b.box([-1.75,y,-2.29],[.47,.026,.24],cream);for(const x of [-1.97,-1.53])b.box([x,1.94,-2.30],[.022,.36,.22],cream);
 // Three white bell-shaped pendant shades on fine ceiling cords.
 for(let i=0;i<3;i++){
  const x=-1.66+i*.54,z=1.81;
  b.group('pendant-'+i,'fixture').cylinder([x,2.82,z],.055,.055,.06,steel);b.rod([x,2.79,z],[x,2.25,z],.004,dark);
  b.cylinder([x,2.255,z],.028,.04,.11,brass);b.cylinder([x,2.10,z],.085,.18,.22,cream,[0,0,0],32);b.cylinder([x,1.981,z],.18,.18,.021,cream,[0,0,0],32);b.sphere([x,1.982,z],.073,0xffdfa1,[1,.25,1],3);
 }
 // Only purposeful kitchen puzzle props are reintroduced on otherwise clear countertops.
 b.group('prep-board','puzzle').box([-2.04,.970,-1.48],[.49,.032,.48],wood);b.box([-1.785,.977,-1.48],[.075,.016,.15],wood);
 if(s.chopped&&s.course===0){b.group('chopped-tomatoes','puzzle');for(let i=0;i<8;i++)b.box([-2.19+(i%3)*.105,1.005,-1.62+Math.floor(i/3)*.11],[.075,.042,.072],0xc7472a,[0,i*.27,0]);}
 b.group('serving-board','puzzle').box([-1.41,.97,-2.095],[.48,.028,.50],0xc2a06c);
 if(s.breadTaken){b.group('served-bread','puzzle');for(const x of [-1.52,-1.34])b.sphere([x,1.047,-2.20],.072,0xd49b4c,[1,.65,1.25]);}
 if(s.plated){b.group('served-soup','puzzle');b.cylinder([-1.42,1.02,-1.97],.102,.068,.09,cream);b.cylinder([-1.42,1.068,-1.97],.094,.094,.007,0xb94626);for(let i=0;i<3;i++)b.sphere([-1.46+i*.033,1.076,-1.97],.014,0x56824b,[1,.20,1.4]);}
 b.group('oven-mitt','puzzle').box([.04,1.08,-1.70],[.13,.22,.035],0x873e39,[0,0,.1]);
 if(s.panPlaced){
  b.group('cooking-pan','puzzle').cylinder([-.63,1.15,-2.1],.145,.13,.18,steel,[0,0,0],32);b.cylinder([-.63,1.244,-2.1],.13,.13,.012,s.course?0xb44e2e:0x839f9a,[0,0,0],32);b.rod([-.50,1.17,-2.1],[-.32,1.17,-2.1],.022,dark);
  if(s.heat>0){b.group('gas-flame','puzzle');for(let i=0;i<18;i++){const a=i*Math.PI/9;b.cylinder([-.63+Math.cos(a)*.122,1.061,-2.1+Math.sin(a)*.122],.004,.011,.038+s.heat*.008,0x7dbdff,[0,0,0],8,4);}}
  if(s.cooking){b.group('stirring-spoon','puzzle').rod([-.71,1.22,-2.12],[-.75,1.46,-2.18],.012,wood);b.sphere([-.71,1.22,-2.12],.025,wood,[1,.4,1.4]);}
  if(s.heat>0){b.group('steam','effect');for(let i=0;i<5;i++)b.sphere([-.7+(i%2)*.13,1.33+i*.087,-2.13+(i%3)*.031],.043,0xe5eae3,[.75,1.8,.8],5);}
 }
 if(s.tap)b.group('tap-water','effect').cylinder([-2.105,1.015,-.05],.008,.012,.38,0xcbeaf0,[0,0,0],12,5);
 return b.meshes;
}
/** Conservative footprint collision, including swept/open appliance volumes. */
export function canWalk(p,s){
 const [x,,z]=p;if(x< -2.16||x>2.16||z>2.21||z<(x>.32?-1.62:-2.22))return false;
 if(x< -1.47&&z<.99)return false;
 if(x< -1.34&&z>.83&&z<1.96)return false;
 if(z< -1.49&&x<.71)return false;
 if(s.open?.oven&&x>-.16&&x<.72&&z<-.96)return false;
 if(s.open?.dishwasher&&x<-.89&&z> -1.37&&z<-.43)return false;
 if((s.open?.cutlery||s.open?.pans)&&x< -1.02&&z>.16&&z<.99)return false;
 if(s.open?.fridge&&x<-.76&&z>.8&&z<2.04)return false;
 if((s.open?.spice||s.open?.reward||s.open?.hob1||s.open?.hob2||s.open?.tower)&&z< -1.05&&x<.72)return false;
 return true;
}
