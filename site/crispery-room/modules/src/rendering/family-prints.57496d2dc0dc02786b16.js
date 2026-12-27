// Personal marks in the house. The same drawing can be unfolded at full
// scale in the notebook. No handwriting or colour is needed to solve a lock.
const rust='#ac492a',ink='#1d4645',milk='#f9edcf',sea='#48828e';
function drawing(p){
  const {rect,group,random,dot,path,text,noise}=p;
  rect(0,0,1000,680,'#fff1d1');
  function crayon(d,c,w=6){
    for(let i=0;i<6;i++)group(random()*6-3,random()*6-3,1,0,()=>path(d,null,c+'67',w*random()+2));
  }
  for(let i=0;i<12;i++){
    const y=417+i*13;
    crayon('M-15 '+y+' q149 -41 375 -5 t510 -17 t184 -7',sea,9);
  }
  for(let i=0;i<18;i++)crayon('M32 '+(631+i*3)+' l433 -38 l532 23','#72975a',10);
  dot(824,125,56,'#f3bd49');
  for(let i=0;i<12;i++)group(824,125,1,i*Math.PI/6,()=>crayon('M68 0L107 4','#e7a130'));
  crayon('M49 248Q176 109 271 249L213 239M244 295Q302 169 428 234','#92b5b1');
  rect(89,352,286,226,'#ffdc88');
  for(let j=0;j<6;j++)crayon('M67 368L217 220L405 372Z',rust,16);
  crayon('M89 369L92 578L378 579L372 371','#725234');
  for(const x of [123,275]){
    rect(x,400,66,75,'#9fc9c2');
    crayon('M'+x+' 400h66v75h-66z m0 40h65m-33 -43v75',ink);
  }
  crayon('M204 580V477H258V582',rust,11);dot(246,533,8,rust);
  crayon('M480 578L498 341M488 452L434 359M490 395L553 324','#755035',12);
  for(let i=0;i<24;i++){
    const x=482+random()*137-56,y=328+random()*108-54;
    crayon('M'+x+' '+y+' q-41 -25 -35 17 t83 -4 t-48 -8',i%2?'#77984f':'#406e4e',13);
  }
  for(const [x,y] of [[444,300],[473,359],[550,319],[483,274],[532,380],[579,295]])dot(x,y,15,'#ee8e28');
  function person(x,s,c,hair,gran){
    group(x,597,s,0,()=>{
      crayon('M-36 0L0 -66L31 -5M0 -62L-2 -156M-74 -153L-4 -123L75 -149',c,9);
      crayon('M-3 -138L-39 -50L43 -55Z',c,12);
      if(gran)dot(24,-215,24,hair);
      dot(0,-187,39,'#f9ca93');
      crayon('M-40 -174Q-48 -234 0 -230T37 -169',hair,11);
      dot(-14,-187,4,ink);dot(12,-187,4,ink);
      crayon('M-12 -174Q-1 -158 12 -175',rust,2);
      if(gran)crayon('M-29 -188q8 -20 25 -1q-8 19 -25 1M3 -188q8 -20 25 -1q-8 19 -25 1',ink,2);
    });
  }
  person(681,.72,sea,'#7b4831');person(808,1.17,rust,'#ae8872',true);person(938,.655,'#c68314','#855636');
  group(459,128,1,-.08,()=>text('Our house',0,0,70,ink,'cursive',342));
  group(856,633,1,.04,()=>text('Ada & Kit',0,0,44,ink,'cursive',182));
  noise(148000,1000,680);
}
function barometer(p){
  const {rect,dot,path,group,text}=p;
  rect(0,0,1000,680,ink);p.ctx.scale(1,.68);
  dot(500,500,500,'#ddb36b');dot(500,500,474,ink);dot(500,500,451,milk);
  for(let i=0;i<=60;i++)group(500,500,1,Math.PI*(.81+1.38*i/60),()=>{
    rect(i%5?377:339,-(i%5?2:6),i%5?37:75,i%5?5:13,i>44?rust:ink);
  });
  text('CHANGE',500,226,61,ink);
  group(243,410,1,-1.05,()=>text('RAIN',0,0,51,ink));
  group(754,410,1,1.05,()=>text('FAIR',0,0,51,ink));
  text('ANEROID',500,692,46,ink);
  path('M390 612L481 488L828 280L522 527Z',rust);
  dot(500,500,42,ink);dot(500,500,18,'#edb14d');
  p.noise(100000,1000,1000);
}
// Age and measured heights in centimetres. Both the in-world pencil
// strokes and the close reading use the same entries.
export const heights=[[7,121,119],[8,127,124],[9,132,139],[10,138,134],[11,144,142]];
function measure(p){
  p.rect(0,0,1000,680,'#d3ad7b');
  p.ctx.scale(1,.1);
  const level=cm=>(201.25-cm)*6800/186.5;
  for(let i=16;i<201;i+=2)p.rect(0,level(i),i%10?76:141,8,'#7f5c39');
  p.text('Ada',340,1375,174,ink,'cursive',361);
  p.text('Kit',755,1375,174,rust,'cursive',361);
  heights.forEach(([age,a,b])=>{
    for(const [x,cm,c] of [[335,a,ink],[751,b,rust]]){
      p.group(x,level(cm),1,(p.random()-.5)*.048,()=>{
        p.rect(-163,0,358,13,c);
        p.text(age+' / '+cm,12,-58,104,c,'cursive',322);
      });
    }
  });
  p.text('No shoes',525,3748,169,ink,'cursive',725);
  p.noise(189000,1000,6800);
}
function onTiptoe(p,back){
  const {rect,dot,group,path,text,noise}=p;
  rect(0,0,1000,680,back?'#e4c18c':'#f9e8bd');
  if(back){p.ctx.scale(1,.1);p.ctx.translate(0,1830);}
  if(!back)text('No shoes!',472,108,87,ink,'cursive',522);
  group(445,back?550:357,back?1.52:.91,-.05,()=>{
    rect(-265,280,619,6,ink);
    rect(143,-202,15,491,'#9c7246');
    for(let i=0;i<23;i++)rect(83+(i%4?22:0),-192+i*20,i%4?46:67,4,ink);
    path('M-110 110L-78 233L-33 277L-2 277L-44 218L-44 104 M-35 120L-16 205L39 276L66 276L16 196L29 101',null,ink,11);
    path('M-118 -45L-21 -57L55 126Q-30 153 -164 129Z','#f8be45',ink,8);
    path('M-108 -22L-194 20L-209 -38M-29 -33L54 -7L92 -53',null,ink,11);
    dot(-79,-132,84,'#f0a474');
    path('M-2 -156Q-40 -190 -97 -127Q-147 -63 -163 -42Q-205 -175 -135 -213Q-50 -252 -2 -156','#794127');
    dot(-31,-130,7,ink);path('M-64 -98Q-42 -77 -23 -105M-170 -218H169',null,ink,8);
    path('M-157 218l49 28 -49 24M-108 246H-237',null,rust,8);
  });
  if(back){
    text('Caught!',484,1285,199,rust,'cursive',799);
    text('Gran',576,1576,150,ink,'cursive',513);
  }else text('Gran',805,535,55,rust,'cursive',239);
  noise(44000,1000,680);
}
function carton(p,kind){
  const {rect,text,noise}=p;
  rect(0,0,1000,680,'#e5cda2');
  for(let i=0;i<4;i++){
    const n=39+i*9;
    rect(n,39,922,5,ink);rect(n,636,922,5,ink);
  }
  text(kind==='boxed'?'BOOKS':'THIS SIDE UP',500,345,228,ink,'Georgia,serif',842);
  noise(78450,1000,680);
}
export function familyPrint(p,kind){
  if(kind==='crayons')drawing(p);
  else if(kind==='aneroid')barometer(p);
  else if(kind==='height-chart')measure(p);
  else if(kind==='tiptoes'||kind==='chart-back')onTiptoe(p,kind==='chart-back');
  else if(kind==='boxed'||kind==='upright')carton(p,kind);
  else return false;
  return true;
}
