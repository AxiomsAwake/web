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
function measure(p){
  p.rect(0,0,1000,680,'#d3ad7b');
  p.ctx.scale(1,.1);
  for(let i=0;i<48;i++)p.rect(0,112+i*140,i%4?81:154,10,'#7f5c39');
  const years=[[5110,5350],[4350,4540],[3530,3880],[2810,3010],[1790,2540],[1380,1660],[774,744]];
  years.forEach(([a,b],i)=>{
    for(const [x,y,person,c] of [[327,a,'Ada',ink],[741,b,'Kit',rust]]){
      p.group(x,y,1,(p.random()-.5)*.14,()=>{
        p.rect(-163,0,358,23,c);
        p.text(person+' '+(5+i),12,-113,174,c,'cursive',351);
      });
    }
  });
  p.text('No shoes',528,6144,185,ink,'cursive',725);
  p.noise(189000,1000,6800);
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
  else if(kind==='boxed'||kind==='upright')carton(p,kind);
  else return false;
  return true;
}
