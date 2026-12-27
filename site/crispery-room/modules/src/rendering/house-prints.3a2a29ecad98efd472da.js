import {paintHorizon} from './horizon.js';
// Paint on a 1000 by 680 artboard. These are original repeatable materials,
// with their own scale, rather than enlargements of the storybook artwork.
function herringbone(p) {
  const {ctx,rect,group,pick,random,noise}=p;
  rect(0,0,1000,680,'#593c2c');
  ctx.save();ctx.scale(1,.9);
  function plank(){
    rect(.9,.9,126.2,30.2,pick(['#a5744c','#be8757','#b47c4f','#ae7749','#a2643e','#cc9a6a','#91603e']));
    rect(1,1,125,1,'#fed29688');rect(1,30,126,1,'#6b422a7a');
    for(let g=0;g<12;g++){
      const x=random()*112;
      rect(x+1,random()*28+2,Math.min(126-x,5+random()*66),random()+.3,g%3?'#4d2e1e33':'#ffc88944');
    }
  }
  group(500,380,1,.7854,()=>{
    for(let j=-15;j<=15;j++)for(let i=-6;i<=6;i++){
      const x=i*128+j*32,y=i*128-j*32;
      if(Math.abs(x)>836||Math.abs(y)>836)continue;
      group(x,y,1,0,plank);group(x+160,y,1,Math.PI*.5,plank);
    }
  });
  ctx.restore();
  noise(66000,1000,680);
}
function silk(p) {
  const {rect,group,path,leaf,ellipse,noise,dot}=p;
  const clay='#ad4e32',indigo='#223e44',sand='#eab775',gold='#dc8846',ivory='#ffdda2';
  rect(0,0,1000,680,indigo);
  for(const [i,c] of [[4,clay],[12,sand],[17,indigo],[54,gold],[58,clay],[67,ivory],[70,indigo],[75,clay],[87,indigo],[91,clay]])
    rect(i,i,1000-2*i,680-2*i,c);
  function star(x,y,s,col){
    group(x,y,s,0,()=>{
      path('M-12 0L-6 -3 -7 -8 -3 -6 0 -12 3 -6 7 -8 6 -3 12 0 6 3 7 8 3 6 0 12 -3 6 -7 8 -6 3Z',col);
      dot(0,0,4,indigo);dot(0,0,2,ivory);
    });
  }
  for(let i=0;i<24;i++)for(const y of [35,645])star(40+i*40,y,1.28,i%2?gold:ivory);
  for(let i=0;i<14;i++)for(const x of [35,965])star(x,80+40*i,1.28,i%2?ivory:gold);
  for(let j=0;j<9;j++)for(let i=0;i<15;i++){
    const x=130+i*52+(j%2)*16,y=125+54*j;
    star(x,y,.87,(i+j)%2?sand:indigo);
    if(j<8)ellipse(x+16,y+25,4,9,'#cc7347',i%2?.8:-.8);
  }
  for(const x of [232,768])group(x,340,1,0,()=>{
    path('M0 -138 L94 -28 108 0 94 28 0 138 -94 28 -108 0 -94 -28Z',indigo,gold,4);
    star(0,0,6,sand);star(0,0,3,clay);
  });
  group(500,340,1,0,()=>{
    path('M0 -235 L62 -159 125 -124 145 -59 208 0 145 59 125 124 62 159 0 235 -62 159 -125 124 -145 59 -208 0 -145 -59 -125 -124 -62 -159Z',indigo,ivory,5);
    for(let j=0;j<12;j++)group(0,0,1,j*Math.PI/6,()=>{
      leaf(45,0,97,0,j%2?clay:gold,true);star(149,0,1.16,sand);
    });
    star(0,0,7.2,ivory);star(0,0,4.3,clay);
  });
  for(let y=0;y<680;y+=3)rect(0,y,1000,.68,'#2b1c2450');
  noise(132000,1000,680);
}

// A shared horizon behind real window openings. Distant headlands lose
// contrast, the village rests in the middle distance and light catches ripples.
function bay(p,kind) {
  const {ctx,path,gradient,rect,ellipse,random,pick,noise}=p;
  const east=kind==='east-bay';
  rect(0,0,1000,680,gradient(0,0,0,365,['#64a1b8','#92c1cf','#c7d9da','#ffe2ba']));
  for(let i=0;i<36;i++){
    const x=random()*1000,y=102+random()*168;
    ellipse(x,y,20+random()*86,1+random()*3,'#fff4d735',-.026);
  }
  const haze=ctx.createRadialGradient(east?960:237,284,0,east?960:237,284,224);
  haze.addColorStop(0,'#fff4ce');haze.addColorStop(.29,'#fff1c775');haze.addColorStop(1,'#ffeab900');
  rect(0,50,1000,500,haze);
  rect(0,351,1000,329,gradient(0,351,0,546,['#8ab3b7','#539da7','#3a8089','#2f7279']));
  for(let i=0;i<1100;i++){
    const x=random()*1000,y=351+random()**2*237;
    rect(x,y,1+random()*(5+(y-350)*.13),.38+random(),Math.abs(x-237)<random()*95&&!east?'#fff4d2c0':pick(['#ddede236','#cde6de55','#46778452']));
  }
  const ridge=(x0,x1,base,fn,col)=>{
    ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x0,base);
    for(let i=x0;i<=x1;i+=2)ctx.lineTo(i,fn(i)+random()*1.86);
    ctx.lineTo(x1,base);ctx.fill();
  };
  ridge(0,1000,352,x=>305+Math.sin(x*.013)*24+Math.cos(x*.023)*14+Math.sin(x*.11)*2+Math.sin(x*.056)*4,'#92a4ac');
  ridge(0,700,359,x=>305+.075*x+10*Math.sin(x*.028)+2*Math.sin(x*.094),'#839c9e');
  ridge(430,1000,380,x=>379-.19*(x-430)+15*Math.sin((x-430)*.032)+2*Math.cos(x*.161),'#607f7e');
  ridge(545,1000,397,x=>395-.17*(x-550)+14*Math.sin((x-550)*.033)+2*Math.sin(x*.14),'#406966');
  for(let j=0;j<145;j++){
    const x=608+random()*392,y=365+random()*43-(x-600)*.103;
    const h=3+random()*8,w=6+random()*12;
    rect(x,y-h,w,h,pick(['#ffe8c3','#d0ba98','#fff5df','#cf9c77']));
    rect(x+w*.69,y-h,w*.31,h,'#9b8371');
    rect(x,y-h,w,2,'#b26849');
    rect(x+2,y-h*.71,1,2,'#435852');
    if(j%3===0)ellipse(x-1,y-6,1.55,10+random()*6,'#234844');
  }
  for(let i=0;i<3;i++){
    const x=185+i*143,y=383+i*14;
    path('M'+x+' '+y+'l9 -18v18Z','#fdf0d2');rect(x-2,y+1,13,1.5,'#415e5f');
  }
  ridge(0,1000,680,x=>495+36*Math.sin(x*.018)-66*Math.cos(x*.006),'#647952');
  for(let i=0;i<1500;i++){
    const x=random()*1000,y=485+random()*197+36*Math.sin(x*.018)-66*Math.cos(x*.006);
    ellipse(x,y,random()*11+2,random()*9+1,pick(['#315547','#638054','#345745','#7e925f','#a3a675']));
  }

}
function stripes(p) {
  const {rect,noise}=p;
  rect(0,0,1000,680,'#e4ca98');
  for(let x=20;x<1000;x+=80){
    rect(x,0,30,680,'#8c3930');
    rect(x+39,0,4,680,'#86412d');
    rect(x-12,0,4,680,'#86412d');
  }
  for(let y=0;y<680;y+=5)rect(0,y,1000,2,'#fff1d035');
  noise(86000,1000,680);
}
function botanical(p){
  const {rect,group,text,leaf,path,citrus,noise}=p;
  rect(0,0,1000,680,'#e4d5ac');
  rect(30,26,940,628,'#faf0d4');
  text('C I T R U S   A U R A N T I U M',500,600,25,'#5f5335');
  group(247,552,1,-.55,()=>{
    path('M0 0Q290 -144 556 -101',null,'#62543a',9);
    for(const [x,y,a,s] of [[32,-15,-1.39,158],[116,-52,-1.02,236],[220,-78,-1.62,208],[318,-101,-1.17,175],[414,-110,-.58,161],[446,-107,.52,194],[507,-99,.17,123],[279,-91,1.13,193],[147,-57,.37,127]])
      leaf(x,y,s,a,s>190?'#2d5941':'#507040',true);
    citrus(380,47,101);citrus(556,73,66);
  });
  noise(71000,1000,680);
}
function foliage(p){
  const {gradient,rect,ellipse,random,pick,noise}=p;
  rect(0,0,1000,680,gradient(0,0,0,680,['#b2dbdf','#feedbe','#778256']));
  for(let i=0;i<390;i++) {
    const x=random()*1000;
    const y=random()*484+166+107*Math.sin(3.14*x/1000);
    ellipse(x,y,random()*75+4,random()*52+4,pick(['#f8bc4a88','#89ab6de6','#688a56af','#2b705987','#ffb133dc']));
  }
  rect(0,0,1000,680,'#dffff633');noise(96000,1000,680);
}
function spine(p,kind){
  const {rect,text,noise}=p;
  rect(0,0,1000,680,kind==='claret'?'#83382a':kind==='almanac'?'#314e4c':'#7d5434');
  for(const x of [29,914])rect(x,0,51,680,'#20130473');
  for(const y of [52,74,168,283,546,569,641])rect(70,y,860,6,'#edbc77');
  rect(70,182,860,86,'#4e3429');
  text(kind==='claret'?'XII':kind==='almanac'?'VII':'IV',500,227,63,'#ffdf9e');
  noise(13000,1000,680);
}
function foyer(p){
  const {ctx,group,rect,path,pick,random,noise}=p;
  rect(0,0,1000,680,'#ad9069');
  ctx.save();ctx.scale(1000/380,680/640);
  group(190,320,1,Math.PI/4,()=>{
    for(let x=-13;x<=13;x++)for(let y=-13;y<=13;y++){
      const dark=(x+y)%2!==0;
      group(x*32,y*32,1,0,()=>{
        rect(.22,.22,31.56,31.56,dark?pick(['#3c615b','#3e5c54','#416359']):pick(['#ead5ad','#ffebc8','#f3dcb4']));
        for(let i=0;i<3;i++){
          const t=10+random()*19;
          path('M0 '+t+'l6 -4 6 2 11 -6 8 1',null,dark?'#ffc79228':'#c68f5a38',.23);
        }
      });
    }
  });
  ctx.restore();noise(78000,1000,680);
}
function tile(p){
  const {rect,leaf,group,dot,noise}=p;
  rect(0,0,1000,680,'#fff5dd');
  for(const x of [250,750]){
    for(let i=0;i<4;i++)group(x,340,1,i*Math.PI/2,()=>{
      leaf(19,0,208,0,'#296258',true);
      leaf(34,26,177,.72,'#5b8a7d',true);
      dot(209,211,22,'#c07d38');
    });
    dot(x,340,58,'#dd942e');dot(x,340,24,'#fff5dd');
  }
  noise(41000,1000,680);
}
function finish(p,id){
  const {rect,gradient,random,ellipse}=p;
  if(id==='satin'){
    rect(0,0,1000,680,gradient(0,0,989,105,['#6c706d','#abb0ae','#e2e1d7','#a3a9a4','#c6c5bb','#d4d4c9','#848885']));
    for(let i=0;i<860;i++)rect(0,random()*680,1000,.7,i%2?'#292b2e18':'#fffff125');
  }else if(id==='celadon'){
    rect(0,0,1000,680,gradient(0,0,92,680,['#365459','#638487','#769997','#8aa6a2','#5d807b']));
    for(let i=0;i<4;i++){
      const x=90+random()*788;
      rect(x,312,89,338,'#273f390e');
      ellipse(x+42,319,46,19,'#273f3912');
    }
    rect(0,0,1000,680,gradient(0,0,1020,14,['#132f3027','#fff8c92a','#d1efed15','#21303020']));
  }else{
    rect(0,0,1000,680,gradient(0,0,544,680,['#0f191b','#2c3937','#11191a','#202621','#373733']));
    rect(62,85,876,510,'#0e1715a6');
    for(let y=117;y<565;y+=21)rect(83,y,839,4,'#d9ded619');
  }
  rect(0,0,1000,18,'#00080544');rect(0,660,1000,20,'#fffbe453');
  rect(0,0,16,680,'#ffffe754');rect(984,0,16,680,'#12161355');
  rect(287,0,219,680,gradient(287,0,516,12,['#fffdec00','#f8ebcb2b','#fff5db00']));
}
function market(p){
  const {rect,text,citrus,leaf,noise}=p;
  rect(0,0,1000,680,'#ffe6ae');
  text('Sunday',500,126,113,'#6e3b27','Georgia,serif',754);
  citrus(465,381,161);leaf(481,247,236,-.44,'#325246',true);
  noise(30000,1000,680);
}
function masonry(p,id){
  const {rect,pick,noise,random}=p;
  const brick=id!=='terracotta',rows=id==='brick'?7:id==='plaster-brick'?18:11;
  const width=1000/(brick?19:15),height=680/rows;
  rect(0,0,1000,680,brick?'#cfb499':'#955635');
  for(let j=0;j<rows;j++)for(let i=-1;i<20;i++){
    const x=(i+(brick&&j%2?.5:0))*width,y=j*height;
    const shade=pick(brick?['#aa5f3b','#ae6b43','#ab5b36','#985634','#bc6e48']:['#ba734e','#c77c50','#cc8658','#b86a41','#b36a46']);
    rect(x+.9,y+1.1,width-1.8,height-2.2,shade);
    rect(x+2,y+1,width-2,2,'#ffdea34a');
    rect(x+1,y+height-3,width-2,2,'#51281438');
    for(let n=0;n<6;n++)rect(x+random()*width,y+random()*height,random()*5+.3,random()*4+.3,'#472a151b');
  }
  noise(85000,1000,680);
}
function reflection(p){
  const {path,rect,gradient}=p;
  rect(0,0,1000,680,gradient(0,0,0,680,['#47707a','#b8b997','#233f42','#1f3d3b']));
  path('M0 301Q174 298 293 255T603 284T1034 226V481H0Z','#426064');
  path('M0 412L0 368L89 349L112 371L222 336L263 351L536 288L617 294L827 351L960 308L1000 327V496H0Z','#2d5051');
  for(const x of [301,497,828])path('M'+x+' 123h114l-252 552h-115Z','#eaf8f334');
  rect(0,422,1000,258,gradient(0,422,0,680,['#305c63','#618789','#193e3f']));
  for(let i=0;i<7;i++)rect(i*154,488,14,273,'#183230a8');
  rect(0,487,1000,18,'#243f3fab');
}
function shutter(p){
  const {rect,gradient,noise}=p;
  rect(0,0,1000,680,'#1a3835');
  for(let i=0;i<11;i++){
    const y=i*61.82;
    rect(0,y+4,1000,55,gradient(0,y,0,y+58,['#1a4749','#34766b','#4f8a77']));
    rect(0,y+52,1000,3,'#629584');
    rect(0,y+57,1000,3,'#2e665d');
  }
  rect(0,0,1000,680,gradient(0,0,1000,0,['#091a1999','#1c454000','#1c454000','#19373166']));
  noise(16333,1000,680);
}
function ovenLamp(p){
  const {rect,gradient,ellipse}=p;
  rect(0,0,1000,680,gradient(0,0,0,680,['#381d18','#f49133','#99350d','#3a1911']));
  rect(0,0,1000,680,gradient(0,0,1000,0,['#291318b3','#ea722500','#ffe1ac33','#311913ae']));
  for(let i=0;i<5;i++){
    const y=119+i*96;
    rect(53,y,894,13,'#592c20');
    rect(57,y+13,886,4,'#ffb447');
  }
  for(const [r,c] of [[290,'#6f341a'],[274,'#ffad4b'],[259,'#5a2517'],[237,'#ad491a']])
    ellipse(500,326,r,r*.55,c);
  for(let i=0;i<12;i++){
    const t=i*Math.PI/6;
    ellipse(500+144*Math.cos(t),326+79*Math.sin(t),63,15,'#622818',t);
  }
  ellipse(500,326,63,36,'#fa9a32');
  ellipse(500,324,58,32,'#753017');
  ellipse(842,108,109,75,'#fca84eb3');
  ellipse(842,108,71,48,'#fff2b3');
}
function sky(p){
  const {rect,gradient,ellipse,random}=p;
  rect(0,0,1000,680,gradient(0,0,120,680,['#bfe2e4','#8fc7dc','#76b1d0','#c3e5e3']));
  for(let i=0;i<51;i++)ellipse(random()*1000,random()*680,19+random()*98,3+random()*8,'#fffbef32',-.25);
}
const prints=new Map([
  ['reflection',reflection],['shutter',shutter],['horizon',paintHorizon],['brick',masonry],['plaster-brick',masonry],['terracotta',masonry],['sky',sky],
  ['azulejo',tile],['satin',finish],['celadon',finish],['vitreous',finish],['market',market],
  ['foyer',foyer],['oven-lamp',ovenLamp],
  ['claret',spine],['almanac',spine],['calf',spine],
  ['foliage',foliage],
  ['herringbone',herringbone],['silk',silk],['west-bay',bay],['east-bay',bay],
  ['ticking',stripes],['botanical',botanical]
]);
export function housePrint(p,kind) {
  const draw=prints.get(kind);
  if(!draw)return false;
  draw(p,kind);return true;
}
