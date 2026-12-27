// The five little labels use the same brush shapes on the jar and the slip.
// A cylinder unwraps to an area much wider than it is tall, so draw the
// fruit in a compressed horizontal strip at the centre of the paper band.
function pair(p,kind){
  const {group,ellipse,path,leaf,gradient}=p;
  const cherry=kind==='jam-cherries',plum=kind==='jam-plums';
  const colors=cherry?['#e9502e','#b42525','#641928']:plum?
    ['#9d6b8c','#573c65','#311b35']:['#ffbd45','#fa8d21','#b84a15'];
  path('M-52 15 Q-10 -54 5 -98 Q35 -57 46 -8',null,'#4c5029',6);
  leaf(0,-85,87,-2.94,'#2c6143',true);
  for(const s of [-1,1])group(s*49,19+s*10,1,.18*s,()=>{
    const w=cherry?48:53,h=plum?74:cherry?48:59;
    ellipse(0,0,w,h,gradient(-w,-h,w*.6,h,colors));
    if(!cherry)path('M-9 -55Q10 -38 -8 31Q1 -28 -17 -53','#8727118c');
    ellipse(-25,-20,8,15,'#fff2b692',.48);
    ellipse(0,-h+6,7,4,'#553d26');
  });
}
function emblem(p,kind){
  const {path,ellipse,leaf,gradient}=p;
  if(kind==='jam-pear'){
    path('M-3 -57Q-3 -83 23 -98',null,'#523926',8);
    leaf(6,-81,70,2.99,'#21483c',true);
    path('M-8 -64C48 -65 28 -27 61 21C112 116 -104 124 -59 16C-30 -24 -46 -66 -8 -64',
      gradient(-64,-18,51,34,['#bace5d','#8da437','#4d6e28']));
    ellipse(-44,34,9,19,'#eff2a0',.27);
  }else if(kind==='jam-lemon'){
    leaf(52,-23,81,-2.52,'#38522a',true);
    path('M-109 36C-78 23 -79 -44 -2 -48Q64 -52 89 -69L103 -55Q86 -23 77 15Q40 77 -64 55L-95 62Z',
      gradient(-17,-50,24,55,['#fff283','#ffd431','#db8710']),'#875424',4);
    ellipse(-29,-16,36,8,'#fff8b9',-.36);
  }else pair(p,kind);
}
export function preservePrint(p,kind){
  const {ctx,rect,text,group,noise,leaf,citrus,swallow}=p;
  if(kind==='glaze'){
    rect(0,0,1000,680,'#fff1c6');
    for(const y of [26,638])for(let i=0;i<24;i++)
      rect(30+i*40,y,38,17,i%2?'#4b7e72':'#b75e33');
    text('For the edges',500,134,100,'#154d48');
    group(316,358,1.35,-.13,()=>pair(p,'jam-apricots'));
    text('+',507,359,91,'#af5324');
    citrus(694,369,105);leaf(686,284,128,-.57,'#236550',true);
    text('Gran’s glaze',501,552,66,'#973e1c');swallow(870,520,121);
  }else if(kind==='jam-checks'||kind==='jam-stripes'){
    const checks=kind==='jam-checks';
    rect(0,0,1000,680,'#fff0cc');
    for(let i=0;i<8;i++){
      rect(i*125,0,62.5,680,checks?'#992417b8':'#155258');
      if(checks)rect(0,85*i,1000,42.5,'#a22c1db8');
    }
  }else if(['jam-cherries','jam-plums','jam-apricots','jam-pear','jam-lemon'].includes(kind)){
    rect(0,0,1000,680,'#ffedd0');
    for(const y of [16,635])rect(0,y,1000,25,'#496948');
    ctx.save();ctx.translate(500,340);ctx.scale(.97,2.77);
    emblem(p,kind);
    ctx.restore();
    for(const x of [340,660])for(let y=154;y<600;y+=160)leaf(x-15,y,52,-1.02,'#517349');
  }else return false;
  noise(8490,1000,680);
  return true;
}
