import {deskPrint} from './desk-prints.js';
import {familyPrint} from './family-prints.js';
import {cordialPrint} from "./cordial-print.js";
import {tablePrint} from './table-prints.js';
import {sundayTable,cakePlate} from './sunday-table.js';
import {preservePrint} from './preserve-prints.js';
import {lockPrint} from './lock-prints.js';
import {housePrint} from './house-prints.js';
import {paper,landscape,postcard} from './illustrations.js';
import {signs} from '../core/print-catalog.js';

const ink='#183f39',paperWhite='#fff1cd',rust='#a84226',ochre='#f8be56';

function sprigs(p,base,leafColor,accent) {
  const {rect,group,leaf,path,dot,noise}=p;
  rect(0,0,1000,680,base);
  for(let y=-1;y<=9;y++)for(let x=-1;x<=12;x++){
    group(x*95+(y%2)*47.5,y*76,.78,0,()=>{
      path('M0 35 Q-7 7 2 -20',null,leafColor,1.6);
      for(let j=0;j<3;j++){
        const yy=22-14*j;
        leaf(-3,yy,29-j*3,-2.83+j*.23,leafColor);
        leaf(-2,yy,27-j*3,-.47-j*.18,leafColor);
      }
      dot(2,-23,5.6,accent);dot(-7,-19,3.3,accent);dot(10,-17,3.1,accent);
    });
  }
  noise(50277,1000,680);
}

function rug(p,runner) {
  const {rect,group,dot,leaf,path,noise}=p;
  const shades=['#713524','#d99151','#95472b','#48655b','#f4c283','#94422d','#d88042','#74312a','#a15433'];
  for(let i=0;i<shades.length;i++) {
    const x=(runner?16:9)*i,y=(runner?6:9)*i;
    rect(x,y,1000-2*x,680-2*y,shades[i]);
  }
  for(const s of [-1,1]){
    for(let i=0;i<26;i++){
      const y=(i+.5)*26;
      path('M'+(500+s*(runner?413:449))+' '+(y-10)+' l'+(runner?25:11)+' 10 l'+(runner?-25:-11)+' 10 l'+(runner?-25:-11)+' -10Z',i%2?ochre:'#255242');
    }
  }
  for(let y=0;y<5;y++)for(let x=0;x<5;x++){
    group(205+145*x,131+105*y,x===2&&y===2?1.28:.92,0,()=>{
      path('M0 -43L55 0L0 43L-55 0Z',(x+y)%2?'#8a3e2c':'#d27d42');
      for(let j=0;j<8;j++)leaf(0,0,38,j*Math.PI/4,j%2?'#ffe8ab':'#446457');
      dot(0,0,8,'#993b30');
    });
  }
  noise(78000,1000,680);
}

function floor(p,tile) {
  const {rect,path,group,random,pick,noise}=p;
  rect(0,0,1000,680,tile?'#d5b790':'#653923');
  if(tile) {
    const w=1000/9,h=680/9;
    for(let i=0;i<9;i++)for(let j=0;j<9;j++){
      const x=i*w,y=j*h;
      rect(x+1,y+1,w-2,h-2,(i+j)%2?'#f1dfbc':'#bec4a6');
      group(x,y,1,0,()=>path('M-16 0L0 -11L16 0L0 11Z','#4a7267'));
    }
  } else {
    for(let j=0;j<20;j++)for(let i=-1;i<4;i++){
      const x=i*288+(j%3)*96,y=34*j;
      rect(x,y,286.5,32.9,pick(['#aa6c45','#a66a40','#a56942','#b87543','#af6f46','#995d39']));
      for(let k=0;k<15;k++){
        const a=x+random()*104,b=y+3+random()*26;
        path('M'+a+' '+b+'q55 '+(random()*7-3.5)+' 167 0',null,random()>.62?'#f0bd7034':'#391f182e',random()*.98+.4);
      }
    }
  }
  noise(51200,1000,680);
}

function fabric(p,kind) {
  const {rect,noise,ellipse,group,dot,leaf}=p;
  const base=kind==='velvet'?'#397368':kind==='cloth'?'#f2d6a0':kind==='linen'?'#eac18a':'#f3c170';
  rect(0,0,1000,680,base);
  if(kind==='cloth'){
    for(let j=0;j<20;j++){
      rect(0,34*j,1000,16,'#b0342477');rect(50*j,0,25,680,'#b0342477');
    }
  }else if(['poppy','cushion'].includes(kind)){
    for(let j=0;j<4;j++)for(let x=0;x<6;x++)group(60+180*x,83+167*j,.68,0,()=>{
      for(let i=0;i<8;i++)leaf(0,0,88,Math.PI*i/4,kind==='poppy'?rust:ink);
      dot(0,0,22,paperWhite);
    });
  }else for(let i=0;i<26;i++)rect(i*40,0,5,680,'#ffffff09');
  noise(47412,1000,680);
}

function card(p,kind) {
  const {rect,group,path,dot,text,ellipse,swallow,leaf,citrus,noise}=p;
  const dark=['garden-door','album','weigh','lock'].includes(kind);
  const bg=dark?ink:paperWhite,fg=dark?paperWhite:ink;
  rect(0,0,1000,680,fg);rect(12,10,976,660,bg);rect(39,34,922,612,ochre);rect(45,40,910,600,bg);
  if(kind==='swallow'){
    dot(501,298,218,'#efcc88');dot(501,298,209,'#f7db9e');
    path('M424 343L199 248 354 408 256 459 448 441 619 382 677 271 491 333Z','#184448');
    path('M381 392L343 108 562 331 662 245 747 284 621 313 535 433 416 425Z','#fff5d5','#a96b39',5);
    path('M399 370L340 103 563 328 489 371Z','#bd4126');
    path('M398 394L536 132 620 352 502 415Z','#ef572a');
    path('M399 394L536 132 481 396Z','#f89449');
    path('M684 254L777 290 665 295Z','#21464b');
    dot(653,273,9,'#203d39');
    text('Kit’s paper swallow',500,554,68,ink);
  }else if(kind==='album'||kind==='garden-door') {
    dot(500,288,156,ochre);dot(500,288,140,'#e57d3e');
    swallow(515,286,483,dark?'#fff5ce':ink,-.26);
    text(kind==='album'?'SUMMERS':'GARDEN',500,539,92,fg);
    for(let i=0;i<7;i++){
      const y=476-i*42,x=204+8*Math.sin(i);
      leaf(x,y,94,-2.63,fg);leaf(x,y,66,-.66,fg);
      leaf(1000-x,y,94,-.42,fg);leaf(1000-x,y,66,-2.33,fg);
    }
  } else if(kind==='letter'){
    path('M10 670L408 289H592L990 670Z','#efd6a4','#be844a',3);
    path('M0 0H1000L500 418Z','#fff2d0','#c5894a',6);
    dot(500,382,119,'#8f311a');dot(500,373,106,'#c24926');
    swallow(519,377,200,'#fed58d');
    text('For you',500,132,90,ink);
  } else if(kind==='recipe'){
    text('Orange cake',500,143,116,rust);
    citrus(314,362,114);leaf(314,255,186,-.52,'#437442',true);
    for(let i=0;i<6;i++)rect(529,244+i*42,i%2?286:331,9,ink);
    text('Gran’s kitchen',500,558,66,ink);
  } else if(kind==='lock') {
    path('M132 324H292L266 346H160ZM176 302L234 132V302Z',ochre);
    path('M397 275L499 155L601 275Z',ochre);rect(423,279,155,67,fg);
    citrus(792,258,79);leaf(790,174,89,-.66,'#89a752');
    for(const x of [214,500,790]){
      rect(x-62,394,124,164,fg);text('?',x,480,131,bg);
    }
  } else if(kind==='float'){
    text('A little lift',500,121,96,fg);
    for(let i=0;i<2;i++){
      const x=302+i*386;
      rect(x-93,226,186,326,ink);rect(x-80,211,160,323,'#d6e7cf');
      const y=i===0?482:251;
      rect(x-80,y,160,536-y,'#5ca6ae');rect(x-63,y-25,126,38,'#9c5b33');
      dot(x,y-47,32,'#e88a24');
    }
    path('M448 356H539M514 327L540 356L514 385',null,fg,12);
  } else if(kind==='places'){
    text('Places',500,134,113,fg);
    for(const x of [238,500,762]){dot(x,364,99,'#ca703c');dot(x,364,85,paperWhite);text('?',x,370,99,ink);}
    text('A table for three',500,550,75,fg);
  } else if(kind==='balance'){
    text('FLOUR',500,140,109,rust);
    text('½  ×  500 g',500,358,146,ink);
    text('One small cake',500,544,75,fg);
  } else if(kind==='tag') {
    citrus(500,383,201);leaf(500,187,218,-.52,'#41753b',true);
  } else if(kind==='flourish'){
    for(let j=0;j<5;j++)leaf(183+151*j,515,305,-1.716,ink);
  } else {
    const caption=kind==='target'?'250 g':kind==='weigh'?'BAG':kind.startsWith('mass-')?kind.slice(5)+' g':kind.slice(5);
    text(caption,500,365,247,fg,'Georgia,serif',815);
  }
  noise(11202,1000,680);
}

export function paintPrint(kind,width=512,height=344,accent=false) {
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.scale(width/1000,height/680);
  const p=paper(ctx);
  if(kind==='reunion'){sundayTable(p,accent);return canvas;}
  if(kind==='first-slice'){cakePlate(p,accent);return canvas;}
  if(deskPrint(p,kind)||familyPrint(p,kind)||cordialPrint(p,kind)||housePrint(p,kind)||lockPrint(p,kind)||tablePrint(p,kind)||preservePrint(p,kind))return canvas;
  if(kind?.startsWith('sign-')&&signs.has(kind.slice(5))){
    p.rect(0,0,1000,680,'#f8e9bf');
    p.text(signs.get(kind.slice(5)),500,370,345,ink,'Georgia,serif',856);
  } else if(['villa','garden','orchard','coast'].includes(kind)) {
    landscape(p,kind);p.noise(41222,1000,680);
  } else if(['roofs','sails','oranges'].includes(kind))postcard(p,kind);
  else if(kind==='teal')sprigs(p,'#26675f','#32766a','#beaa63');
  else if(kind==='peach')sprigs(p,'#b96444','#cd8260','#f2c67e');
  else if(kind==='green')sprigs(p,'#758858','#627a4a','#dfcc86');
  else if(kind==='lime')sprigs(p,'#e6d7b2','#c9c69a','#b7794a');
  else if(kind==='parquet'||kind==='tiles')floor(p,kind==='tiles');
  else if(kind==='carpet'||kind==='runner')rug(p,kind==='runner');
  else if(['linen','velvet','cloth','poppy','cushion'].includes(kind))fabric(p,kind);
  else if(kind==='frost')p.rect(0,0,1000,680,'#d5e6df');
  else if(['plate','cake','slice'].includes(kind)){
    ctx.scale(1,.68);
    p.rect(0,0,1000,1000,kind==='plate'?paperWhite:'#e48d25');
    p.dot(500,500,463,kind==='plate'?ink:ochre);p.dot(500,500,429,paperWhite);
    p.dot(500,500,406,kind==='plate'?ink:rust);p.dot(500,500,396,kind==='plate'?paperWhite:'#ffbb50');
    if(kind==='slice')for(let j=0;j<8;j++)p.group(500,500,1,j*Math.PI/4,()=>p.rect(-8,0,16,402,paperWhite));
  }else card(p,kind);
  return canvas;
}
