// The same levels meet at adjacent tile edges, in a square local artboard.
const watercourses={
  'canal-sails':'M-42 232 H154 Q250 232 292 563 T621 634 Q715 555 797 555 H1040',
  'canal-roofs':'M-42 555 H136 Q320 555 332 739 Q365 888 516 820 Q713 721 717 363 Q717 196 859 196 H1040',
  'canal-oranges':'M-42 196 H121 Q340 196 339 491 Q345 923 572 876 Q743 860 738 648 Q732 426 914 426 H1040'
};
function canal(p,kind) {
  const {ctx,rect,path,group,dot,leaf,noise}=p;
  ctx.save();ctx.scale(1,.68);
  rect(0,0,1000,1000,'#f8e4b8');
  for(const [x,y,r] of [[0,0,0],[1000,0,Math.PI*.5],[1000,1000,Math.PI],[0,1000,-Math.PI*.5]]){
    group(x,y,1,r,()=>{
      path('M0 0H136Q146 110 0 152Z','#226469');
      leaf(15,15,114,.79,'#e3a745');
    });
  }
  const route=watercourses[kind];
  ctx.lineCap='round';
  path(route,null,'#88562e',137);
  path(route,null,'#e5b667',112);
  path(route,null,'#124963',91);
  path(route,null,'#52bfd0',58);
  ctx.setLineDash([55,54]);path(route,null,'#e9fcf8',14);ctx.setLineDash([]);
  for(let i=0;i<4;i++)group(500,500,1,i*Math.PI*.5,()=>{
    dot(-66,418,9,'#82502d');dot(66,418,9,'#82502d');
    path('M-37 413L0 374 37 413 0 437Z','#296968');
    dot(0,411,12,'#f2b855');
  });
  noise(33000,1000,1000);ctx.restore();
}
function crest(p,kind){
  const {ctx,rect,path,group,dot,leaf,citrus,noise}=p;
  ctx.save();ctx.scale(1,.68);
  rect(0,0,1000,1000,'#895327');
  for(const [r,c] of [[472,'#ecc674'],[427,'#224a4c'],[394,'#f9e6b7']])dot(500,500,r,c);
  group(500,510,1.37,0,()=>{
    if(kind==='crest-sails'){
      path('M-205 65H233L158 154H-130Z','#794328');
      path('M-26 -231V34H-218Z','#367477');path('M6 -162L150 36H6Z','#d97532');
    }else if(kind==='crest-roofs'){
      rect(-153,-21,306,195,'#d39d5a');
      path('M-228 -6L0 -185 227 -6Z','#ae4328');
      rect(-42,66,87,108,'#21474b');rect(-108,32,46,49,'#fff1cb');
    }else{
      citrus(38,69,162);leaf(1,-67,205,-2.9,'#416d3d',true);leaf(11,-82,183,-.984,'#618143',true);
    }
  });
  noise(33000,1000,1000);ctx.restore();
}
function waterworks(p){
  const {rect,gradient,path,ellipse,dot,text,group,noise}=p;
  rect(0,0,1000,680,'#eee2bd');
  rect(32,29,936,622,'#244e4b');
  rect(41,39,918,602,'#fff4d5');
  text('WATER FOR THE ORANGERY',500,87,38,'#244e4b','Georgia,serif',822);
  path('M441 149H571L535 215H484Z','#c57432');
  for(const [x,y,d] of [[509,276,.19],[509,443,-.19]]){
    group(x,y,1,d,()=>{
      rect(-222,-15,444,30,'#a26234');
      rect(-222,-6,444,12,'#244e4b');
      dot(0,0,28,'#dda241');
    });
    path('M'+x+' '+(y-61)+'l-17 -21h34Z','#296b80');
  }
  path('M730 341L507 383',null,'#834c2e',14);
  path('M274 518H170',null,'#834c2e',14);
  rect(105,406,135,177,gradient(100,410,230,584,['#cedad1','#71b3bc']));
  rect(105,524,135,57,'#318196');ellipse(174,506,54,19,'#c68a4a');
  dot(509,553,46,'#a5442d');rect(483,546,52,14,'#fff5db');
  path('M412 553H264',null,'#296b80',9);
  path('M252 553L288 532V574Z','#296b80');
  noise(34000,1000,680);
}
export function lockPrint(p,kind){
  if(Object.hasOwn(watercourses,kind))canal(p,kind);
  else if(kind.startsWith('crest-'))crest(p,kind);
  else if(kind==='waterworks')waterworks(p);
  else if(kind==='catch'||kind==='pump'){
    p.rect(0,0,1000,680,kind==='pump'?'#973b29':'#e6ab51');
    if(kind==='pump')p.text('OPEN',500,355,239,'#fff4d2','Georgia,serif',854);
    else{
      p.rect(23,52,954,576,'#9d652c');p.rect(36,85,928,510,'#edbf66');
      p.text('SLIDE',398,356,247,'#442d1e','Georgia,serif',578);
      p.path('M727 315H812V215L916 344 812 476V375H727Z','#52321a');
    }
  } else if(kind==='drop'){
    p.rect(0,0,1000,680,'#eee2bd');
    p.path('M501 33 Q859 374 687 553 Q502 719 316 553 Q143 368 501 33','#176981');
    p.path('M345 423 Q366 551 498 553',null,'#d3fbfa',27);
  } else return false;
  return true;
}
