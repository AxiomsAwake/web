// Kit's sketch from the boat. The cut edges, palette and paper texture
// echo the postcard album. Keep the glasses inside the postcard crop.
function crossing(p){
  const {path,rect,group,ellipse,gradient,dot,leaf,swallow,random,noise}=p;
  const blue='#143f50',foam='#fff3d1',red='#bd452b';
  rect(0,0,1000,680,gradient(0,0,0,390,['#6298aa','#ffda93','#ffc491']));
  dot(643,207,81,'#ffefb0');
  path('M0 176 Q42 137 106 178 L204 192 L0 190Z M201 115 Q255 81 297 114 L441 121 L180 126Z','#fff0bfab');
  path('M1000 130 L891 206 843 175 802 186 659 283 1000 296Z','#607c80');
  path('M1000 216 L951 202 864 267 774 279 1000 320Z','#395e63');
  path('M0 117 L310 231 380 254 458 297 0 337Z','#4d6a63');
  for(let i=0;i<28;i++){
    const x=random()*333,y=187+x*.19+random()*55,w=18+random()*40;
    rect(x,y,w,43,random()<.74?'#efd49b':foam);
    path('M'+(x-4)+' '+y+' l'+(w*.55)+' -16 '+(w*.6)+' 16Z',red);
    rect(x+6,y+8,w*.18,12,blue);
  }
  rect(0,294,1000,386,gradient(0,286,0,618,['#419897','#235e71',blue]));
  for(let i=0;i<203;i++){
    const x=random()*1020,y=random()*216;
    rect(x,y+293,random()*42+2,1.3+y*.006,Math.abs(x-627)<39+.46*y?'#ffe8a8':'#f7dda644');
  }
  group(431,338,.96,0,()=>{
    path('M-48 -3 H60 L42 12 H-34Z',red);
    path('M-3 -100 V-8 H-45Z M5 -80 V-8 H47Z',foam);
    rect(-59,16,118,2,foam);
  });
  swallow(756,141,59,blue,-.31);swallow(806,119,36,blue,.18);
  for(const x of [28,490,941])rect(x,383,17,264,blue);
  rect(0,379,1000,18,blue);rect(0,377,1000,6,foam);
  rect(0,419,1000,7,blue);
  group(217,64,1,.092,()=>{
    rect(-9,0,18,547,'#c37c40');
    for(let j=0;j<7;j++){
      const x=-385+j*110;
      path('M0 -80 L'+x+' 96 q55 62 110 0 Z',j%2?foam:red);
    }
  });
  path('M-24 554 Q258 470 604 507 T1020 527 V720 H-25Z','#f5dcad');
  path('M122 561 L482 518 834 567 519 658Z','#de8743');
  for(const x of [333,550])group(x,x===333?515:532,x===333 ? .91 : 1,0,()=>{
    ellipse(34,14,108,17,'#b65227a1',.047);
    path('M-60 -148 L-42 -1 Q0 13 42 -1 L60 -148Z','#f9f6d6dc',foam,4);
    path('M-52 -119 L-37 -11 Q0 -1 37 -11 L52 -119Z','#f49425');
    ellipse(0,-119,52,9,'#ffcf4e');
    path('M10 -103 L50 -209 L94 -214',null,red,8);
    path('M-41 -102 L-31 -34',null,'#fff7df8a',10);
    ellipse(0,-148,59,10,'#f7f6e424');path('M-59 -148 Q0 -122 59 -148',null,foam,3);
    dot(-37,-151,34,'#ed6613');dot(-37,-151,29,foam);dot(-37,-151,25,'#faae22');
    for(let i=0;i<7;i++)group(-37,-151,1,i*.898,()=>rect(0,0,25,2,foam));
    leaf(-48,-163,65,-2.61,'#2b6249',true);
  });
  for(let j=0;j<17;j++)leaf(966,712-j*18,130+random()*162,-1.3-random()*1.7,
    ['#123d3f','#265551','#487152'][j%3],true);
  noise(48000,1000,680);
}
export function cordialPrint(p,kind){
  const {rect,text,group,citrus,path,leaf,noise}=p;
  const dark='#214b46',cream='#ffedc2',russet='#aa3c23';
  if(kind==='crossing')crossing(p);
  else if(kind==='cordial'){
    rect(0,0,1000,680,cream);
    rect(11,11,978,658,dark);rect(17,17,966,646,cream);
    text('Orange cordial',500,116,105,russet);
    for(const [x,flip] of [[215,1],[785,-1]]){
      group(x,351,1,0,()=>{
        leaf(1,-39,147,flip===1?-2.19:-.95,dark,true);
        leaf(0,-40,152,flip===1?-.37:-2.81,'#64834c',true);
        citrus(0,42,112);
      });
    }
    path('M438 267H562L543 440H457Z','#e99823',dark,10);
    path('M396 290H439M558 290H599M458 386H544',null,cream,10);
    text('4   +   4',500,546,82,dark);
    text('AN EQUAL SHARE',500,617,35,dark,'Arial,sans-serif');
    noise(19000,1000,680);
  }else if(['jug-8','jug-5','jug-3','picnic-reset','picnic-pack'].includes(kind)){
    const jug=kind.startsWith('jug-'),pack=kind==='picnic-pack';
    rect(0,0,1000,680,pack?russet:cream);
    const color=pack?cream:dark;
    text(jug?kind.slice(-1)+' cups':pack?'PACK':'RESET',500,365,365,color,'Georgia,serif',836);
    rect(56,53,888,16,color);rect(56,617,888,16,color);
  }else return false;
  return true;
}
