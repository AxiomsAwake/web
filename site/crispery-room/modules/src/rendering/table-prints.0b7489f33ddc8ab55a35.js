function emblem(p,id,x,y,s=1){
  p.group(x,y,s,0,()=>{
    if(id==='orange'){
      p.citrus(0,25,87);p.leaf(-11,-53,105,-.78,'#497336',true);
    }else if(id==='bird')p.swallow(0,0,289,'#22575a');
    else{
      p.path('M-131 51H139L102 109H-92Z','#9a4933');
      p.path('M-16 -126V34H-110Z','#22575a');p.path('M2 -85L97 34H2Z','#b65732');
    }
  });
}
function china(p,kind){
  const id=kind.slice(6);
  const col={bird:'#22575a',sail:'#9a4933',orange:'#c57130'}[id];
  p.rect(0,0,1000,680,'#fff1cf');
  for(const y of [31,56,612,629])p.rect(0,y,1000,12,col);
  for(let i=0;i<25;i++){
    p.dot(20+40*i,95,6,col);p.dot(20+40*i,591,6,col);
  }
  // The flared cup wraps a long strip. Compensate for the short arc on its
  // front face so the painted motif has the same aspect as the keepsake.
  for(const x of [180,500,820]){
    p.ctx.save();p.ctx.translate(x,340);p.ctx.scale(.745,1.68);
    emblem(p,id,0,0);p.ctx.restore();
  }
}
function ledger(p){
  const {rect,ellipse,path,group,text,noise}=p;
  rect(0,0,1000,680,'#d5ac75');
  rect(19,18,962,644,'#f7e4bf');
  text('Our Sunday cups',500,125,75,'#3d4534');
  for(const [i,[name,id,col]] of [['Kit','sail','#9e4630'],['Gran','orange','#db853b'],['Ada','bird','#204946']].entries()){
    group(190+i*302,342,.96,0,()=>{
      ellipse(0,89,146,21,col);
      path('M70 -63Q164 -117 152 -40Q141 -2 83 14',null,col,15);
      path('M-125 -94H119L85 71Q-3 91 -88 71Z','#fff6dd',col,7);
      ellipse(-2,-94,122,16,col);
      emblem(p,id,-2,-4,.575);
      text(name,0,192,58,col);
    });
  }
  noise(60000,1000,680);
}
function fresco(p){
  const {ctx,rect,gradient,path,leaf,random,group,ellipse,swallow,citrus,noise}=p;
  rect(0,0,1000,680,gradient(0,0,0,680,['#295449','#467565','#497868','#305846']));
  ctx.save();ctx.scale(1,1.28);
  ellipse(481,239,117,161,'#d69950');
  ellipse(481,239,109,152,'#eebb6c');
  for(const s of [-1,1]){
    ctx.save();ctx.translate(s<0?1000:0,0);ctx.scale(s,1);
    path('M-34 467Q191 403 138 286Q101 85 329 20',null,'#243c2c',24);
    path('M48 372Q208 303 382 443Q441 484 519 466',null,'#293f2f',14);
    for(let i=0;i<48;i++){
      const x=111+random()*154,y=34+random()*335,angle=i*2.4;
      leaf(x,y,52+random()*97,angle,['#3e5f36','#244736','#7c9150','#567640'][i%4],true);
    }
    for(let i=0;i<24;i++)leaf(56+i*18,349+i*5,69+random()*41,i%2?-1.1:2.27,i%2?'#799759':'#335439',true);
    for(const [x,y,r] of [[101,169,24],[173,199,32],[212,122,29],[261,278,33],[149,343,24],[299,395,32],[353,432,18]])citrus(x,y,r);
    ctx.restore();
  }
  swallow(477,242,285,'#193b3a',-.268);swallow(602,161,102,'#2c4e40',-.28);
  ctx.restore();noise(119000,1000,680);
}
function damask(p){
  const {rect,path,dot,noise}=p;
  rect(0,0,1000,680,'#ecdbb9');
  for(const y of [26,52,619,645])rect(0,y,1000,11,'#a8422d');
  for(let i=0;i<28;i++)for(let j=0;j<12;j++){
    const x=i*36,y=98+44*j;
    path('M'+x+' '+y+'l12 -18 12 18 -12 18Z',null,'#c0a47c',2);
    dot(x+12,y,3,'#ae7147');
  }
  noise(76000,1000,680);
}
function cane(p){
  const {rect,path}=p;
  rect(0,0,1000,680,'#60381b');
  for(let j=-15;j<34;j++){
    const x=j*54;
    path('M'+x+' 0l680 680M'+x+' 0l-680 680',null,'#d39c57',17);
    rect(x,0,13,680,'#ebb46c');
    rect(0,x,1000,17,'#daaa68');
  }
}
function label(p,kind){
  const {ctx,rect,ellipse,leaf,citrus,path,noise}=p;
  const olive=kind==='oil-label',spice=kind==='spice-label';
  const border=olive?'#325344':spice?'#742d23':'#c76631';
  rect(0,0,1000,680,olive?'#dec283':'#f3dba6');
  for(const y of [20,67,602,640])rect(0,y,1000,17,border);
  for(const x of [164,500,836]){
    ctx.save();ctx.translate(x,340);ctx.scale(.45,2.02);
    ellipse(0,0,112,114,border);ellipse(0,0,99,101,'#ffedcc');
    if(olive){
      path('M-51 48 Q-22 -12 53 -61',null,'#73683a',8);
      leaf(-30,9,89,-1.72,'#607441');leaf(4,-23,74,.23,'#445e3d');
      ellipse(22,31,21,35,'#253e29',.81);ellipse(31,16,5,13,'#8ca168',.8);
    }else if(spice){
      path('M-34 -33Q-45 27 60 58Q-42 63 -69 -11Q-75 -53 -34 -33Z','#b8441b');
      leaf(-51,-38,74,-.41,'#42683d');
    }else{
      citrus(0,18,59);leaf(-4,-31,72,-.57,'#41633f');
    }
    ctx.restore();
  }
  noise(14398,1000,680);
}
function keyBow(p){
  const {rect,gradient,ellipse,swallow,noise}=p;
  rect(0,0,1000,680,gradient(0,0,620,580,['#a86222','#ffdb83','#d99433']));
  ellipse(500,340,444,302,'#965224');
  ellipse(500,340,403,273,'#ffcf70');
  swallow(579,349,597,'#643b1c',-.09);
  noise(10500,1000,680);
}
function apricot(p){
  const {rect,path,gradient,ellipse,random,noise}=p;
  rect(0,0,1000,680,gradient(38,53,381,685,['#ffbd2c','#fd8a15','#d65009']));
  const shine='#fff1a2ac';
  path('M84 280 Q166 65 500 49 Q243 92 84 280 M207 519 Q475 687 821 493 Q570 704 207 519',shine);
  for(let i=0;i<34;i++)ellipse(130+random()*740,126+random()*380,4+random()*16,4,shine,random()-.5);
  noise(13056,1000,680);
}
const table=new Map([
  ['apricot',apricot],
  ['key-bow',keyBow],
  ['oil-label',label],['spice-label',label],['jam-label',label],
  ['fresco',fresco],['china-bird',china],['china-sail',china],['china-orange',china],
  ['china-record',ledger],['damask',damask],['cane',cane]
]);
export function tablePrint(p,kind){
  const draw=table.get(kind);
  if(!draw)return false;
  draw(p,kind);return true;
}
