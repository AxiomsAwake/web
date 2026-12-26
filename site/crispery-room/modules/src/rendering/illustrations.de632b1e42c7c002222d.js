// Original, resolution-independent cut-paper drawings for the house and its postcards.
// All coordinates are local to the print. No images, typefaces or URLs are loaded.
export function paper(ctx,seed=137) {
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=colors=>colors[Math.floor(random()*colors.length)];
  function path(d,fill,stroke,w=1) {
    const shape=new Path2D(d);
    if(fill){ctx.fillStyle=fill;ctx.fill(shape);}
    if(stroke){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke(shape);}
  }
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
  function ellipse(x,y,w,h,c,r=0) {
    ctx.beginPath();ctx.ellipse(x,y,w,h,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();
  }
  function dot(x,y,r,c){ellipse(x,y,r,r,c);}
  function group(x,y,s,r,draw) {
    ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);draw();ctx.restore();
  }
  function gradient(x1,y1,x2,y2,colors) {
    const g=ctx.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
  }
  function text(value,x,y,size,color,face='Georgia,serif',width=1000) {
    ctx.font=size+'px '+face;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;
    ctx.fillText(value,x,y,width);
  }
  function leaf(x,y,size,r,col,vein=false) {
    group(x,y,size/100,r,()=>{
      path('M0 0 Q36 -44 100 0 Q53 37 0 0',col);
      if(vein)path('M0 0 Q46 -4 84 -1',null,'#efe6a54a',1.6);
    });
  }
  function citrus(x,y,r) {
    const shade=gradient(x-r,y-r,x+r*.54,y+r,['#ffcd54','#ff9228','#d95820']);
    dot(x,y,r,shade);
    group(x,y,r/40,.17,()=>{
      path('M-27 -13 Q-17 -33 1 -33 Q-18 -22 -27 -13','#ffe69d');
      path('M-5 -35 L-14 -38 L-3 -38 L-1 -45 L4 -39 L15 -39 L5 -35 L5 -31 L0 -35 L-8 -31Z','#354e33');
      for(let j=0;j<18;j++){
        const a=.32+random()*1.66,l=random()*15+18;
        dot(Math.cos(a)*l,Math.sin(a)*l,random()+.32,'#a13c264d');
      }
    });
  }
  function swallow(x,y,size,c='#143838',r=-.17) {
    group(x,y,size/100,r,()=>{
      path('M-50 1 Q-14 -1 -33 -44 Q-6 -34 4 -5 Q12 -7 20 -3 L28 -1 L19 1 Q8 6 6 7 Q5 22 -14 38 Q-6 16 -16 8 L-52 11 L-29 4Z',c);
      path('M-11 1 Q3 3 15 -1 Q7 8 -11 5Z','#ffde98');
    });
  }
  function noise(amount,w,h) {
    // Rasterize the paper tooth at the same density in a small swatch. Sending
    // every fleck of a full sheet to the GPU can delay the next WebGL context.
    const tile=ctx.canvas.ownerDocument.createElement('canvas');
    const width=192,height=170;
    tile.width=2*width;tile.height=2*height;
    const pixels=tile.getContext('2d',{willReadFrequently:true});
    pixels.scale(2,2);
    const count=Math.ceil(amount*width*height/(w*h));
    for(let i=0;i<count;i++) {
      const x=random()*width,y=random()*height,dx=random()*1.32+.38,dy=random()*1.34+.35;
      pixels.fillStyle=random()<.48?'#f5e4c71d':'#160f1516';
      pixels.fillRect(x,y,dx,dy);
      if(x+dx>width)pixels.fillRect(x-width,y,dx,dy);
      if(y+dy>height)pixels.fillRect(x,y-height,dx,dy);
      if(x+dx>width&&y+dy>height)pixels.fillRect(x-width,y-height,dx,dy);
    }
    ctx.save();ctx.scale(.5,.5);
    ctx.fillStyle=ctx.createPattern(tile,'repeat');
    ctx.fillRect(0,0,w*2,h*2);ctx.restore();
  }
  return {ctx,random,pick,path,rect,ellipse,dot,group,gradient,text,leaf,citrus,swallow,noise};
}

function distantVillage(p,x,y,s,lit=false) {
  const {group,rect,path,random,pick}=p;
  group(x,y,s,0,()=>{
    for(let i=0;i<27;i++){
      const left=i*11-7,base=12*Math.sin(i*.36)+random()*13-i*.6,h=9+random()*21,w=14+random()*12;
      rect(left,base-h,w,h+4,pick(['#e8b992','#f7dca1','#e29563','#e4be98']));
      rect(left,base-h,w*.35,h,'#82474455');
      path('M'+(left-1)+' '+(base-h)+'l5 -5h'+w+'l-4 5Z','#b34f36');
      rect(left+5,base-h+3,3,4,lit?'#ffe89a':'#5d6b62');
    }
  });
}

export function sea(p,{village=true,sails=true,garden=false}={}) {
  const {path,rect,dot,gradient,random,ellipse,group,pick}=p;
  rect(0,0,1000,680,gradient(0,-20,0,389,['#477e8d','#80b3b1','#ffd990','#ff9962']));
  dot(527,243,77,'#fee89d');
  dot(527,243,66,'#ffedb1');
  for(let i=0;i<17;i++){
    const x=random()*970,y=random()*178+62;
    ellipse(x,y,random()*108+15,random()*4+2,'#ffe8bd48');
  }
  path('M0 263 Q134 199 202 239 T323 265 Q396 263 463 287 L610 304 L761 231 L924 162 L1000 181 L1000 359 H0Z','#a68a80');
  path('M0 196 Q134 241 223 277 L361 311 L487 331 H0Z','#3e7880');
  path('M1000 151 Q908 167 806 245 Q723 270 612 309 H1000Z','#527c79');
  rect(0,305,1000,383,gradient(0,298,0,650,['#f7be74','#6baaaa','#368b92','#226172','#143c4a']));
  for(let i=0;i<390;i++){
    const x=random()*1000,y=305+random()*260,d=(y-305)/245;
    const color=Math.abs(x-527)<random()*(47+d*130)?'#ffdf8c':pick(['#f7e1b656','#26879170','#bee3cb55','#304a56aa']);
    rect(x,y,random()*(17+38*d)+3,random()*2+.56,color);
  }
  if(sails)for(const [x,y,s] of [[354,411,1.05],[535,358,.58],[282,466,.52]]){
    group(x,y,s,0,()=>{
      path('M-23 -2 H21 L14 4 H-16Z','#173e48');
      path('M-17 -6 L1 -51 V-6Z','#fff3d1');
      path('M4 -37 L18 -7 H4Z','#f3b476');
      rect(-15,9,31,2,'#fff5c9bb');
    });
  }
  path('M1000 302 Q900 267 790 290 L634 366 L747 388 L880 395 L1000 441Z','#317971');
  if(village)distantVillage(p,720,324,.9,true);
  path('M0 292 Q137 296 191 346 L312 374 L68 394 L0 431Z','#24575a');
  if(garden){
    path('M0 476 Q315 390 460 450 Q656 356 1000 404 L1000 700H0Z','#76874c');
    for(let i=0;i<30;i++){
      const x=random()*1000,y=371+random()*108;
      ellipse(x,y,random()*28+8,random()*94+26,pick(['#4a6b3c','#284f40','#647844','#37623e']));
    }
    rect(0,516,1000,174,'#d4a25e');
  }
}

function cypress(p,x,y,h,c) {
  const {path,group,rect}=p;
  group(x,y,h/200,0,()=>{
    rect(-2,-33,4,34,'#453a2d');
    path('M0 -200 C-6 -192 -24 -74 -14 -42 Q-16 -21 0 -17 Q23 -18 14 -95 Q8 -194 0 -200',c);
    path('M0 -191 Q4 -152 5 -129 L2 -114 Q10 -84 9 -54 L3 -68 L7 -35 L2 -25 Q24 -27 14 -95Z','#131f2d35');
  });
}

function villa(p,x,y,s) {
  const {rect,path,ellipse,group,random,dot}=p;
  group(x,y,s,0,()=>{
    const roof=(x,y,w,h)=>{
      path('M'+x+' '+y+' l'+w*.22+' '+(-h)+' h'+w*.57+' l'+w*.21+' '+h+'Z','#b3492d');
      for(let i=0;i<23;i++){
        const a=(i+.5)/23;
        path('M'+(x+w*a)+' '+y+' L'+(x+w*(.22+a*.57))+' '+(y-h),null,'#f788426b',2.5);
      }
      rect(x-1,y-4,w+2,5,'#813b2c');
    };
    const window=(x,y,w,h,on=true)=>{
      rect(x-3,y-3,w+6,h+10,'#ac6843');
      rect(x,y,w,h,on?'#ffe99a':'#325c5b');
      rect(x+w*.45,y,2,h,'#ab6739');rect(x,y+h*.52,w,2,'#ab6739');
      for(const xx of [x-w*.49,x+w+2]){
        rect(xx,y,w*.408,h,'#25575a');
        for(let j=2;j<h;j+=4)rect(xx,j+y,w*.355,1,'#112f3f99');
      }
      rect(x-6,y+h+1,w+12,4,'#ffcb88');
    };
    rect(-11,-114,146,114,'#db8143');
    rect(218,-120,104,120,'#bc6040');
    rect(273,-184,17,52,'#ffbc74');rect(270,-185,23,7,'#99382a');
    roof(-21,-113,147,39);roof(201,-119,130,36);
    rect(64,-193,158,191,'#ffe2a1');
    rect(221,-193,40,194,'#cb743f');
    rect(74,-239,22,50,'#ffe1a3');
    rect(70,-241,30,6,'#a94230');
    roof(54,-193,217,46);
    rect(64,-192,197,11,'#742f2250');
    rect(64,-109,197,7,'#b67549');
    rect(61,-111,202,5,'#ffdca3');
    window(93,-166,21,40);
    window(137,-166,21,40,false);
    window(182,-166,20,40);
    window(90,-81,24,42,false);
    window(185,-81,20,42,true);
    window(14,-84,22,30,true);window(284,-87,19,33,false);
    path('M127 0 V-58 A20 20 0 0 1 167 -58 V0Z','#75372c');
    path('M132 0 V-56 A15 15 0 0 1 162 -56 V0Z','#275457');
    rect(136,-54,22,32,'#ffbd59');rect(146,-54,2,32,'#523e32');rect(136,-39,22,2,'#523e32');
    dot(158,-17,2,'#f0d090');
    for(let j=0;j<4;j++)rect(122-j*4,-4+j*5,51+j*8,5,j%2?'#edac6d':'#ffe0a0');
    path('M67 -100L126 -77V0H65Z','#5f3d5140');
    path('M69 -103 H223 L221 -92 H69Z','#57433125');
    for(let i=0;i<105;i++) {
      const x=212+random()*45,y=-190+random()*120;
      ellipse(x,y,random()*7+3,random()*6+2,i%2?'#6c7636':'#344d36',x);
      if(i%4===0)dot(x,y,random()*3+2,i%3?'#e3412f':'#fc7751');
    }
  });
}

export function landscape(p,mode) {
  const {path,rect,dot,group,ellipse,leaf,citrus,swallow,random,pick}=p;
  sea(p,{village:mode!=='villa',garden:mode==='garden'});
  if(mode==='villa'||mode==='cover'){
    path('M0 650 Q220 565 460 522 Q601 467 726 451 Q833 384 1000 314 V720 H0Z','#6e8444');
    for(const [x,y,h] of [[553,490,206],[580,484,153],[849,444,257],[886,436,185],[924,432,299],[982,447,197]])cypress(p,x,y,h,'#184845');
    villa(p,592,476,.835);
    path('M269 691 Q413 551 621 535 Q786 511 707 478 L732 478 Q817 529 659 558 Q498 584 490 690Z','#f3bb77');
    path('M300 685 Q420 565 630 544 Q799 514 718 478',null,'#ffdb89',7);
    for(let i=0;i<170;i++){
      const x=random()*1020,y=450+random()*253;
      if(Math.abs(x-(710-(y-478)*1.39))<50+(y-440)*.5)continue;
      const col=pick(['#234b41','#3d6645','#647e43','#b68239','#315948']);
      ellipse(x,y,12+random()*27,13+random()*21,col);
      if(i%4===0)dot(x-12,y-15,6,'#eb7730');
    }
    for(const [x,y,h] of [[522,520,118],[873,544,158],[860,527,107],[399,555,81]])cypress(p,x,y,h,'#183f38');
  }
  if(mode==='garden'||mode==='orchard'){
    for(let i=0;i<37;i++){
      const x=random()*1050,y=458+random()*219;
      ellipse(x,y,random()*64+22,random()*56+15,pick(['#426441','#6c8b42','#1e503f']));
      leaf(x,y,66,-.55,'#739039');
      citrus(x-8,y-17,9+random()*9);
    }
  }
  swallow(454,203,62);swallow(517,174,41,'#234a4a',.17);swallow(404,237,28);
}

function borderBranch(p,x,y,size,rotate) {
  const {path,group,leaf,citrus,random,pick,dot}=p;
  group(x,y,size,rotate,()=>{
    path('M0 -3 Q154 4 274 107 Q337 146 452 124 L448 131 Q339 151 270 117 Q151 26 0 26Z','#1f362d');
    for(let i=0;i<30;i++) {
      const t=i/30,px=436*t,py=11+124*Math.sin(t*1.56)**1.6;
      const sign=i%2?-1:1,rot=sign*(.42+1.3*random());
      leaf(px,py,52+random()*59,rot,pick(['#173e34','#386342','#264b38','#143b36','#47683a','#718144']),true);
    }
    for(const [cx,cy,r] of [[80,73,38],[117,91,27],[267,153,31],[338,169,28],[402,146,20]]) {
      citrus(cx,cy,r);
      leaf(cx-7,cy-r+4,r*1.66,-2.95+random(),pick(['#376040','#3d6335','#5d7a3e']),true);
    }
    for(let i=0;i<7;i++) {
      const t=random(),px=438*t,py=7+135*Math.sin(t*1.6)**1.61+random()*20;
      for(let j=0;j<5;j++)dot(px+Math.sin(j*1.256)*6,py+Math.cos(j*1.256)*6,4,'#ffeec2');
      dot(px,py,3,'#eba423');
    }
  });
}

// Match object-fit:cover, including the shorter illustration on a phone.
// Keep the original upper bound even on a very large or high-DPI display.
export function coverSize(width,height,density){
  const artHeight=height*(width<=height ? .56 : 1);
  const pixels=Math.max(width,artHeight/.68)*Math.max(1.2,Math.min(2,density));
  const w=Math.max(1024,Math.min(2048,Math.ceil(pixels)));
  return [w,Math.floor(w*.68)];
}
export function drawCover(canvas) {
  [canvas.width,canvas.height]=coverSize(innerWidth,innerHeight,devicePixelRatio||1);
  const context=canvas.getContext('2d',{willReadFrequently:true});
  context.scale(canvas.width/1000,canvas.height/680);
  const p=paper(context);
  landscape(p,'cover');
  p.path('M1000 0 H0 V680 H174 Q330 475 281 215 Q249 58 541 0Z','#0c3532');
  p.path('M-40 666 Q381 568 505 661 Q721 681 830 624 T1050 566 V729H-40Z','#103a34');
  borderBranch(p,927,-150,.968,1.088);
  borderBranch(p,632,-100,.945,.057);
  borderBranch(p,1057,596,1.045,2.546);
  borderBranch(p,1012,734,1.14,-2.266);
  borderBranch(p,91,666,1.005,-.407);
  borderBranch(p,389,-120,.725,.238);
  p.noise(98514,1000,680);
}

export function postcard(p,kind) {
  const {group,rect,gradient,dot,leaf,citrus,path}=p;
  rect(0,0,1000,680,gradient(0,0,0,560,['#4192a6','#ffedb1']));
  if(kind==='roofs'){
    dot(722,136,88,'#ffe791');
    path('M0 382 Q246 252 526 333 T1000 264 V680H0Z','#78965c');
    for(const [x,y,size] of [[196,443,1],[468,397,1.16],[785,473,1.25]]){
      group(x,y,size,0,()=>{
        rect(-83,-129,178,178,'#ffe9be');rect(40,-129,68,178,'#eaa674');
        path('M-117 -112L-18 -208H58L136 -112Z','#bc4627');
        rect(-57,-79,32,48,'#20504e');rect(-3,-60,28,93,'#734728');
        rect(59,-79,22,57,'#20474a');
      });
    }
    path('M0 388 Q145 563 332 472 T681 472 Q858 565 1000 461V680H0Z','#38614c');
    cypress(p,69,441,349,'#1f4538');cypress(p,657,519,311,'#244f41');
  } else if(kind==='oranges'){
    rect(0,0,1000,680,'#284f43');
    path('M70 24 Q327 251 668 192 T1066 245',null,'#d69c59',19);
    const fruits=[[133,274],[346,412],[513,226],[715,449],[866,239]];
    for(const [x,y] of fruits){
      leaf(x,y-67,147,-1.022,'#819542',true);leaf(x,y-67,124,-2.826,'#5a843c',true);
    }
    for(const [x,y] of fruits)citrus(x,y,78);
  } else {
    dot(332,165,98,'#ffe6a2');
    path('M0 383 Q425 285 569 370 L983 222 L1000 680 H0Z','#537d7a');
    rect(0,384,1000,322,'#287780');
    for(const [x,y,size] of [[308,466,1.3],[725,546,.96]]){
      group(x,y,size,0,()=>{
        path('M-98 -9 H97 L63 19 H-63Z','#803927');
        path('M-74 -22 L36 -228 V-22Z','#ffedbf');rect(39,-234,5,225,'#6b4733');
        rect(-92,39,137,5,'#f8bd62');
      });
    }
  }
  p.noise(14561,1000,680);
}
