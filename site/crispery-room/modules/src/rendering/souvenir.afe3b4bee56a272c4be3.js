import {paper} from './illustrations.js';
import {paintPrint} from './prints.js';

// Local souvenir made from the authored drawing and the finished game's
// visible score. Nothing here reads system time, player identity or storage.
export function souvenir(pack,found,summary){
  const card=pack.finale.postcard;
  const sheet=document.createElement('canvas');
  sheet.width=1728;sheet.height=1152;
  sheet.setAttribute('role','img');
  sheet.setAttribute('aria-label',[pack.title,card.message,card.signature,summary].join(' · '));
  const ctx=sheet.getContext('2d',{willReadFrequently:true});
  ctx.scale(1.8,1.8);
  const {rect,path,swallow,citrus,leaf,noise}=paper(ctx);
  const dark='#194847',red='#a94827',cream='#fff1cf';
  rect(0,0,960,640,cream);
  rect(13,13,934,614,red);rect(15,15,930,610,cream);
  ctx.save();
  ctx.beginPath();ctx.rect(31,31,898,413);ctx.clip();
  ctx.drawImage(paintPrint(card.print,1620,1102),31,-65,898,610);
  ctx.restore();
  const text=(str,x,y,font,color,maxWidth)=>{
    ctx.font=font;ctx.fillStyle=color;ctx.fillText(str,x,y,maxWidth);
  };
  text(pack.title,45,506,'italic 54px Georgia,serif',dark,685);
  text(card.message,47,550,'27px Georgia,serif',dark,647);
  text(card.signature,47,588,'italic 26px Georgia,serif',red,352);
  ctx.textAlign='right';
  text(summary,909,588,'bold 18px Arial,sans-serif',red,494);
  for(let i=0;i<Math.min(3,pack.keepsakes.length);i++){
    swallow(702+i*48,500-i*9,44,i<found?dark:'#d9c69e',-.23);
  }
  ctx.save();ctx.translate(879,505);ctx.rotate(.075);
  rect(-39,-48,78,96,dark);rect(-35,-44,70,88,cream);
  citrus(0,6,27);leaf(-3,-15,32,-.41,dark,true);
  ctx.restore();
  path('M45 566 H911',null,'#b1744d',1);
  noise(25000,960,640);
  return sheet;
}
