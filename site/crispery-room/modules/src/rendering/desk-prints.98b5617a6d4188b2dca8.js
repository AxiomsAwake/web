// The numbers are printed exactly once on the ticket. When the card
// covers it, the same three cut-outs expose the ink underneath.
export function deskPrint(p,id) {
  const {ctx,rect,dot,path,text,gradient,noise,group}=p;
  const blue='#184946',deep='#102d2d',leaf='#83aba0',ivory='#fff2cf',gold='#ebbe73',orange='#b04725';
  if(id==='pass-card'){
    rect(0,0,1000,680,ivory);
    rect(24,24,952,632,blue);
    rect(48,48,904,584,gold);
    rect(54,54,892,572,blue);
    for(const x of [101,899])for(const y of [104,576]){
      dot(x,y,27,gold);dot(x,y,17,blue);dot(x,y,7,ivory);
    }
    p.swallow(500,333,505,gold);
    noise(480,1000,680);return true;
  }
  if(id.startsWith('digit-')){
    rect(0,0,1000,680,gradient(0,0,0,680,['#342e22','#121919','#3f3427']));
    rect(40,0,12,680,'#e3bb7480');rect(948,0,12,680,'#e3bb7480');
    text(id.slice(-1),500,367,622,ivory,'Georgia,serif',670);
    return true;
  }
  function emblem(x,y,s){
    group(x,y,s,0,()=>{
      path('M-62 -26V-44Q-62 -63 -44 -63H44Q62 -63 62 -44V-26',null,gold,15);
      rect(-118,-24,236,118,gold);
      rect(-76,-24,16,118,blue);rect(60,-24,16,118,blue);
    });
  }
  if(id==='leather-case'||id==='case-lining'){
    const outer=id==='leather-case';
    const dyes=outer?['#572513','#b45c2c','#7f3616','#55200d']:['#b08759','#fbe3b2','#e5c596','#986541'];
    rect(0,0,1000,680,gradient(26,0,76,680,dyes));
    ctx.save();
    for(let i=0;i<32;i++){
      const x=i*31;
      for(let j=0;j<14;j++){
        const y=j*49+(i%2)*24;
        if(outer){
          path('M'+x+' '+y+'q-4 8 12 17t9 18',null,'#32170830',2);
        }else{
          path('M'+x+' '+y+'l12 15 -12 15 -12 -15Z',null,'#79532b33',2);
          dot(x,y+15,3,'#86543544');
        }
      }
    }
    ctx.setLineDash([13,7]);
    ctx.strokeStyle=outer?'#eeaa73':'#ae7342';ctx.lineWidth=3;
    ctx.strokeRect(24,35,952,604);ctx.restore();
    noise(2121,1000,680);
    return true;
  }
  if(id==='case-catch'){
    rect(0,0,1000,680,blue);
    rect(20,36,960,608,gold);rect(30,63,940,554,blue);
    ctx.save();ctx.translate(500,320);ctx.scale(.125,.22);emblem(0,0,13);ctx.restore();
    for(const x of [116,884]){dot(x,340,46,gold);rect(x-35,332,70,16,deep);}
    return true;
  }
  if(id==='small-key'){
    rect(0,0,1000,680,gradient(0,0,0,680,['#214d45','#173132']));
    const metal=gradient(0,266,0,418,['#b8752d','#ffe19c','#a9641d']);
    rect(349,298,515,84,metal);rect(698,370,56,72,metal);rect(798,370,63,123,metal);
    dot(285,337,170,metal);dot(285,337,145,leaf);dot(285,337,127,blue);
    rect(197,320,127,64,ivory);rect(315,314,71,14,ivory);
    path('M194 307Q259 238 321 307Z',ivory);dot(259,270,12,ivory);
    return true;
  }
  if(id.startsWith('ticket-back')){
    const holes=id.split('-')[2]||'120';
    rect(0,0,1000,680,ivory);
    // A pencilled registration sketch on the reverse of the stencil.
    for(let i=0;i<2;i++){
      const x=146+i*149,y=83+i*136;
      group(x,y,1,0,()=>{
        path('M0 0H470L558 88V354H0Z',i?'#31736cdf':'#f7de9c',deep,6);
        if(i)for(let j=0;j<3;j++)dot(103+166*j,78+99*Number(holes[j]),44,ivory);
        else for(let j=0;j<3;j++)for(let k=0;k<3;k++)text('×',103+166*j,72+105*k,70,deep);
      });
    }
    path('M769 200Q825 159 869 157L841 143M869 157L848 177M758 193Q791 186 818 218',null,orange,7);
    path('M744 63Q925 145 814 274Q717 290 714 202Q702 89 793 94',null,orange,5);
    noise(410,1000,680);
    return true;
  }
  if(!id.startsWith('mask-')&&!id.startsWith('ticket-'))return false;
  const [,a,b]=id.split('-'),ink=a.length===9?a:null,holes=ink?b:a;
  const x=i=>200+i*300,y=j=>192+j*159;
  rect(0,0,1000,680,deep);
  path('M0 0H881L1000 119V680H0Z',ivory);
  if(ink){
    text('F E R R Y    /    L U G G A G E',484,73,50,orange);
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      rect(x(i)-135,y(j)-72,270,144,(i+j)%2?'#f2ddae':'#e7cf96');
      text(ink[j*3+i],x(i),y(j)+10,136,blue);
    }
    rect(65,610,870,3,orange);
    text('◇     ◇     ◇',500,648,36,orange);
  }
  if(holes){
    ctx.save();ctx.beginPath();ctx.moveTo(11,11);ctx.lineTo(872,11);ctx.lineTo(989,127);
    ctx.lineTo(989,669);ctx.lineTo(11,669);ctx.closePath();
    for(let i=0;i<3;i++){
      ctx.moveTo(x(i)+78,y(+holes[i]));ctx.arc(x(i),y(+holes[i]),78,0,2*Math.PI);
    }
    ctx.fillStyle=gradient(0,0,1000,680,['#36776c','#164c4b','#103535']);
    ctx.fill('evenodd');ctx.restore();
    for(let i=0;i<3;i++){
      ctx.beginPath();ctx.arc(x(i),y(+holes[i]),80,0,2*Math.PI);ctx.strokeStyle=gold;ctx.lineWidth=9;ctx.stroke();
      if(!ink)dot(x(i),y(+holes[i]),75,deep);
    }
    text('L E F T     T O     R I G H T',481,66,43,ivory);
    path('M92 614H382M618 614H908L882 597M908 614L882 630',null,gold,6);
    emblem(500,609,.46);
  }
  noise(6613,1000,680);
  return true;
}
export function deskDescription(name){
  if(/^mask-[012]{3}$/.test(name)){
    const rows=['top','middle','bottom'];
    return 'Hole positions from left to right, '+[...name.slice(5)].map(n=>rows[n]).join(', ')+'.';
  }
  if(!/^ticket-\d{9}/.test(name))return '';
  const [,grid,holes]=name.split('-');
  if(holes)return 'Visible from left to right: '+[...holes].map((r,i)=>grid[3*Number(r)+i]).join(', ')+'.';
  return 'Printed rows: '+grid.match(/.../g).map(row=>[...row].join(' ')).join(', ')+'.';
}
