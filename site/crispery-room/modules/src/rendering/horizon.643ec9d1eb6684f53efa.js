// One continuous panorama, viewed from inside a cylinder. The seam lies
// behind the house. The parapet, cypresses and vines are separate geometry.
export function paintHorizon(p) {
  const {ctx,rect,ellipse,path,random,pick,gradient}=p;
  const sky='#609cc0';
  ctx.save();ctx.scale(1/3,680/900);
  rect(0,0,3000,456,gradient(0,65,0,465,[sky,'#85b7ca','#cce0d8','#ffe6b7']));
  const sun=1771;
  const halo=ctx.createRadialGradient(sun,282,20,sun,282,308);
  halo.addColorStop(0,'#fff6d9ef');halo.addColorStop(.35,'#ffedbd99');halo.addColorStop(1,'#fffed000');
  rect(sun-310,0,620,625,halo);
  ellipse(sun,286,25,25,'#fff8df');
  for(let i=0;i<82;i++){
    const x=random()*3000,y=137+random()*238,w=27+random()*113;
    ellipse(x,y,w,1+random()*4,'#fff7e939',-.016);
    ellipse(x+w*.47,y+3,w*.7,1,'#fff4dd55',-.016);
  }
  function ridge(a,b,base,fn,fill){
    ctx.beginPath();ctx.moveTo(a,base);
    for(let x=a;x<=b;x+=2)ctx.lineTo(x,fn(x)+random()*1.56);
    ctx.lineTo(b,base);ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  }
  ridge(0,3000,451,x=>393+Math.sin(.02*x)*9+Math.cos(.033*x)*8-44*Math.cos(.0039*x)**4+Math.cos(x*.128)*2,gradient(0,317,0,450,['#91a3aa','#bdc7ba']));
  ridge(0,3000,454,x=>424+Math.sin(.033*x)*13+Math.cos(.053*x)*7-42*Math.sin(.0044*x)**6+Math.cos(x*.22)*1.4,gradient(0,362,0,450,['#708e9c','#9bafb0']));
  rect(0,450,3000,450,gradient(0,450,0,764,['#85b6b8','#4994a2','#377b88','#285863']));
  for(let i=0;i<4600;i++){
    const x=random()*3000,y=451+random()**2*228;
    rect(x,y,1+random()*(4+.123*(y-450)),.48+random()*1.06,
      Math.abs(x-sun)<random()*75?'#ffe0aeaa':pick(['#e5e7d93d','#43949a67','#184f6c41','#97d9d33b']));
  }
  const headland=x=>455-Math.min(401,Math.max(0,1397-x))*.162+9*Math.sin(.031*x)+4*Math.sin(x*.159);
  const front=x=>504-.169*Math.min(490,1332-x)+6*Math.cos(x*.053)+2*Math.sin(x*.21);
  ridge(0,1428,466,x=>Math.min(466,headland(x)+Math.max(0,x-1390)*.521),'#4c7572');
  ridge(1744,3000,478,x=>Math.min(478,484-.22*Math.min(627,x-1744)+Math.sin(.027*x)*12+Math.cos(.064*x)*5),'#587771');
  ridge(0,1332,506,x=>Math.min(506,front(x)),'#40634d');
  for(let i=0;i<860;i++){
    const x=731+random()*592;
    ellipse(x,front(x)+random()*8,3+random()*8,2+random()*5,pick(['#355744','#486747','#868a4e','#738342']));
  }
  for(let i=0;i<429;i++){
    const left=i%3===0,x=left?1804+random()*424:861+random()*432;
    const y=left?486-(x-1744)*.195+random()*27:front(x)+5+random()*34;
    if(y>504||left&&y>475)continue;
    const w=5+random()*12,h=7+random()*12;
    rect(x,y-h,w,h,pick(['#e4bc9a','#fae6be','#e4c79c','#f6d4a5','#d18c69']));
    rect(x+w*.642,y-h,w*.39,h,'#a1765e');
    path('M'+(x-1)+' '+(y-h)+'l4 -3h'+(w-5)+'l3 3Z',pick(['#ad5f40','#b4704d','#89442e']));
    rect(x+1.5,y-h+3,w*.14,3,'#504943');
    if(!(i%4))ellipse(x-3,y-7,1.7,10+random()*7,'#224d43');
  }
  ridge(0,1352,511,x=>Math.min(511,502+.085*(x-1256)+Math.cos(x*.15)*2),'#52613f');
  // A bell tower, the breakwater and the harbour light face the veranda.
  rect(1208,432,11,33,'#f4debc');rect(1216,432,4,33,'#8c6550');
  rect(1210,435,4,8,'#614e40');path('M1206 433l7 -11l9 11Z','#aa5234');
  rect(1281,505,78,5,'#a8936a');rect(1281,504,79,1,'#ebe9ba');
  path('M1341 505L1344 484H1351L1354 505Z','#fff5d4');
  rect(1343,492,9,5,'#b3452a');rect(1342,483,11,3,'#743725');rect(1344,477,7,6,'#394b46');
  path('M1341 478l6 -5l7 5Z','#a14633');
  for(const [x,y,h] of [[1500,481,18],[1437,465,11],[1981,519,29],[1624,502,24],[1654,495,14]]){
    path('M'+x+' '+y+'l'+(.51*h)+' '+(-h)+'v'+h+'Z','#fff4d4');
    rect(x+h*.55,y-h,1,h+2,'#695448');
    rect(x-3,y+1,h*.918,1.9,'#314e50');
    rect(x,y+5,.63*h,.73,'#ffffffbb');
  }
  for(let i=0;i<5;i++){
    const x=1356+i*17+random()*11,y=289+random()*43;
    path('M'+x+' '+y+'q5 -2 8 3q2 -4 7 -4q-4 2 -7 7q-3 -5 -8 -6Z','#24454c');
  }
  const orchard=x=>633-50*Math.cos(x*.009)-18*Math.cos(.027*x);
  ridge(0,3000,900,orchard,'#627c49');
  for(let i=0;i<4800;i++){
    const x=random()*3000,y=orchard(x)+random()*344;
    ellipse(x,y,6+random()*15,4+random()*11,pick(['#476544','#6c803d','#365947','#234735','#7d883e','#426d43']));
  }
  ctx.restore();
}
