import {sea} from './illustrations.js';

// The colours, hair, bun and spectacles come from the sisters' crayon
// drawing. Ada is looking across the table, with her cup in the foreground.
const cream='#fff0ca',green='#224c47',ink='#273d3c',bark='#663d31',gold='#efa53d';
function smile(p,x,y,s,gran){
  const {path,dot,ellipse,group,gradient}=p;
  group(x,y,s,gran ? .085 : -.105,()=>{
    const shade=gran?'#b66446':'#be623f',hair=gran?'#756664':'#4c3029';
    const skin=gradient(-70,70,53,-63,gran?['#ca7150','#ee9a65','#ffcc92']:['#cc734d','#f6ab71','#ffda9c']);
    if(gran){
      dot(70,-78,48,hair);
      path('M31 -97 C48 -147 123 -134 116 -77 Q111 -53 98 -52 C93 -92 56 -85 31 -97','#c3ad90');
      path('M46 -109 Q97 -143 110 -72 Q85 -117 46 -109','#f4d7a6');
      path('M61 -65 Q78 -107 96 -88 L110 -79 Q86 -98 72 -59',hair);
      path('M-81 -16 Q-103 -89 -33 -106 C60 -139 126 -63 84 8 Q91 65 42 72 H-26Z',hair);
    }else{
      path('M-104 65 Q-120 -7 -87 -63 C-65 -137 66 -152 94 -57 Q117 -21 89 46 L103 119 Q44 156 -61 132 Q-144 119 -104 65','#402b28');
      path('M-102 -3 C-146 72 -198 93 -119 140 Q-139 124 -133 108 Q-100 154 -45 118 L-22 23Z',hair);
    }
    // Neck, ears, broad planes of light and a little warm bounce from the table.
    path('M-32 51 L-38 106 L-68 122 Q-17 192 59 118 L32 99 L25 51',skin);
    path('M-31 58 L25 51 L29 88 Q0 110 -34 87Z',shade);
    for(const side of [-1,1]){
      ellipse(side*73,15,15,24,'#d6855c',side*.27);
      ellipse(side*74,15,6,13,shade,side*.27);
    }
    path('M-76 -34 C-76 -96 55 -116 73 -41 C91 18 59 78 10 84 C-22 90 -75 54 -76 -34',skin);
    path('M-64 -29 Q-73 8 -49 42 Q-68 47 -76 8 L-78 -32 Q-62 -85 18 -82 Q-14 -54 -64 -29','#aa563429');
    path('M35 -59 C65 -35 78 23 46 52 Q91 21 71 -46Z','#ffe8aa7a');
    if(gran){
      path('M-93 -13 Q-99 -85 -46 -99 Q-7 -125 41 -98 Q90 -90 87 -16 C44 -20 11 -53 -1 -72 Q-22 -42 -58 -33 Q-73 -27 -83 -2','#c5b8a4');
      path('M-90 -20 C-83 -95 -26 -105 2 -83 C-32 -87 -66 -53 -90 -20 M8 -84 Q67 -112 88 -19 Q64 -63 8 -84','#f5e2bc');
      path('M-76 -35 Q-27 -49 -5 -75 Q-26 -32 -70 -27 M2 -78 Q40 -33 87 -18 L90 4 Q23 -22 2 -78','#9b9185');
      path('M-73 -18 L-67 12 M77 -26 L69 12',null,'#998275',10);
    }else{
      path('M-96 -15 C-100 -97 -19 -126 21 -109 Q92 -105 91 -36 L76 10 Q70 -43 42 -70 C20 -37 -43 -22 -72 -26 L-73 22 Q-86 9 -96 -15',hair);
      path('M-90 -18 Q-96 -91 -30 -101 L19 -103 C3 -71 -30 -44 -90 -18','#75412f');
      path('M-76 -39 C-51 -93 -9 -76 18 -102 Q-6 -74 -76 -39 M57 -89 Q94 -65 76 -40 Q78 -65 57 -89','#a85b36');
      path('M40 -83 Q31 -35 -27 -24 Q14 -41 40 -83 M-77 -15 C-88 26 -60 57 -73 86 Q-70 43 -91 30Z','#342827');
      path('M-109 21 Q-169 78 -109 115 Q-135 86 -109 21','#794330');
    }
    const dx=gran?-8:7;
    for(const side of [-1,1]){
      group(34*side+dx,0,1,side*.065,()=>{
        ellipse(side*9,25,21,12,gran?'#d0583a52':'#e55a485c');
        path('M-19 -15 Q-5 -26 19 -15 Q19 -18 15 -21 Q-3 -32 -18 -19Z',hair);
        if(gran){
          path('M-15 5 Q-3 -7 15 1',null,ink,4.3);
          path('M-13 11 Q-1 16 11 10 M-15 14 L-21 16',null,'#b56848',1.7);
        }else{
          path('M-14 1 Q-4 -11 14 -1 Q5 13 -14 1',cream);
          dot(2,1,6.3,ink);dot(4,-1,1.7,'#fffde8');
          path('M-17 2 Q-4 -13 16 0',null,bark,3.8);
          for(const [x,y] of [[-4,20],[1,23],[7,19]])dot(x,y,1.4,'#b4603e');
        }
        dot(side*42-dx,38,gran?7:5.5,gran?cream:'#ffc550');
      });
    }
    path(gran?'M-9 0 Q-10 11 -18 21 Q-14 28 -3 27':'M9 1 Q10 13 17 22 Q13 27 4 25',null,shade,3);
    group(dx,44,gran ? .94 : 1,gran ? .074 : -.09,()=>{
      path('M-25 -6 Q0 3 26 -6 C11 22 -13 20 -25 -6','#873b30');
      path('M-22 -5 Q0 2 23 -5 Q13 6 2 5 Q-16 6 -22 -5',cream);
      path('M-11 10 Q-1 6 11 10 Q0 19 -11 10','#ea8d73');
    });
    if(gran){
      path('M-40 30 Q-53 41 -44 52 M23 30 Q34 39 32 51 M-21 64 Q-4 70 8 63',null,'#b66848',1.8);
      for(const x of [-42,26]){
        ellipse(x,8,27,21,'#fff1bf16');
        path('M'+(x-26)+' 3 a26 22 0 1 0 52 0 a26 22 0 1 0 -52 0',null,'#443831',4.4);
        path('M'+(x-17)+' -6 q6 -8 17 -7',null,cream,2.8);
      }
      path('M-16 3 Q-8 -3 0 3 M53 1 L77 -6 M-68 2 L-79 -4',null,'#423731',4.2);
    }
  });
}

function sistersTable(p){
  const {path,ellipse,group,dot,gradient,leaf}=p;
  // Kit's ochre blouse and Gran's faded poppy print.
  path('M109 428 Q123 347 194 328 L257 304 Q343 300 410 341 Q458 353 465 428',gradient(116,421,396,323,['#a04026','#e27e24','#ffc043']));
  path('M154 423 Q162 334 214 333 Q242 393 235 424 M365 322 Q421 373 421 421 L451 421 Q414 331 365 322','#ec9928');
  smile(p,289,213,1.025,false);
  path('M243 304 Q263 329 304 343 L260 370 L215 324Z M339 305 L376 324 L349 367 L306 343Z',cream);
  for(const y of [365,393,419])dot(306,y,5,cream);
  path('M579 430 Q580 325 677 310 L718 300 L819 320 Q898 340 907 430Z',gradient(628,330,915,451,['#e67944','#ac3e2b','#7c342c']));
  for(const [x,y] of [[626,368],[657,411],[776,403],[847,361],[817,390],[872,406],[606,399]]){
    group(x,y,.8,.24,()=>{
      leaf(-9,15,27,-.78,'#e4a15b');leaf(7,-6,23,2.81,'#eea360');dot(0,0,5,'#ffe6a4');
    });
  }
  smile(p,734,216,1.01,true);
  path('M681 300 Q659 336 727 365 Q781 342 779 304 L815 318 Q785 378 727 389 Q665 377 641 317Z','#ffdc93');
  path('M684 343 Q712 366 756 348 Q724 395 684 343Z','#a5422f');
  dot(727,370,11,green);dot(724,366,4,'#f3e39a');
  // Two arms resting on the near edge, with smaller shapes defining the fingers.
  ellipse(383,430,95,15,'#7d3d2733');ellipse(646,430,85,13,'#86351e33');
  path('M145 398 Q150 370 197 379 L285 406 L337 393 Q365 388 389 411 L376 437 Q312 445 268 432 Q105 444 145 398','#d8814e');
  path('M362 410 Q382 390 416 400 Q435 407 465 425 L461 433 L414 421 L448 438 Q445 450 423 442 L392 432 Q374 440 350 429Z','#ffbc7a');
  path('M887 406 Q870 364 812 390 L711 399 Q668 384 623 410 L657 429 Q894 452 887 406','#e69863');
  path('M697 408 Q645 395 626 406 L584 430 Q579 446 617 429 L598 447 Q602 455 629 439 L646 434 Q678 443 701 423Z','#f7b477');
  path('M701 399 L695 430 M713 400 L708 431',null,'#ffda70',6);
}

function setting(p,x,y,s,shape,rim){
  const {ellipse,path,group,citrus,leaf,swallow}=p;
  group(x,y,s,0,()=>{
    ellipse(5,5,71,22,'#7b3b1e40');ellipse(0,0,63,18,rim);
    ellipse(0,-3,59,15,cream);ellipse(0,-3,41,10,'#dfad6d');
    path('M36 -40 C77 -55 62 -1 33 -19',null,rim,8);
    path('M-41 -48 L-31 -6 Q0 9 30 -6 L41 -48Z',cream);
    ellipse(0,-47,42,13,rim);ellipse(0,-46,37,10,'#863e20');
    path('M-27 -45 Q-16 -52 8 -50',null,'#f6b866',2);
    if(shape==='bird')swallow(6,-22,35,rim);
    if(shape==='sail'){
      path('M-14 -15 H14 L8 -10 H-7 M-12 -18 L-2 -33 V-18 M1 -35 L13 -18 H1Z',rim);
    }
    if(shape==='orange'){citrus(-2,-20,10);leaf(-5,-29,15,-.2,green);}
  });
}

function cake(p,glaze){
  const {ellipse,path,rect,group,citrus}=p;
  group(510,580,.93,0,()=>{
    ellipse(4,20,165,45,'#7b3b1e5a');
    ellipse(0,5,162,42,green);ellipse(0,0,162,42,cream);ellipse(0,-9,139,30,gold);
    const sponge='#bd5523';
    rect(-129,-91,258,88,sponge);
    ellipse(0,-2,129,27,sponge);
    path('M-129 -53 Q0 -3 129 -53 V-41 Q0 8 -129 -41Z','#fcde82');
    path('M-129 -92 L129 -92 L129 -57 Q114 -56 109 -79 Q61 -44 58 -60 Q54 -71 44 -63 L-51 -52 L-81 -62 Q-92 -42 -101 -68 L-129 -79Z',glaze?'#fa831d':'#ffd990');
    ellipse(0,-93,129,30,glaze?'#ec6f1a':'#ffdeb0');
    for(const [x,y] of [[-82,-97],[45,-105],[-19,-106],[88,-87]]){
      group(x,y,1,.04,()=>{p.ctx.scale(1,.56);citrus(0,0,22);});
    }
    path('M0 -90 L-47 -64 V24 L0 -4 L64 24 V-66Z','#ffcd68');
    path('M0 -90 L64 -66 V24 L0 -4Z','#e58d39');
    path('M-47 -27 L0 -52 L64 -27 V-17 L0 -40 L-47 -16Z',cream);
    path('M-47 -65 L0 -92 L65 -68',null,cream,5);
  });
}

// A separate transparent plate can be passed around the table. It uses
// the same coordinates on a small interactive sheet and in a saved print.
export function cakePlate(p,glaze){
  const {ellipse,path,citrus,group}=p;
  group(500,379,4.2,0,()=>{
    ellipse(5,18,105,35,'#76422546');
    ellipse(0,10,106,32,green);ellipse(0,5,106,32,cream);
    ellipse(0,4,75,22,'#edbf7d');
    path('M-64 -35 L56 -44 L56 8 L-64 18Z','#ed9630');
    path('M56 -44 L80 -58 L80 -9 L56 8Z','#a54a20');
    path('M-64 -12 L56 -22 V-15 L-64 -5',cream);
    path('M-64 -36 L80 -58 Q82 -49 56 -39 L-64 -31',glaze?'#f47812':'#ffdd89');
    group(25,-48,1,-.12,()=>{p.ctx.scale(1,.5);citrus(0,0,24);});
  });
}

export function sundayTable(p,glaze=false){
  const {gradient,rect,path,dot,ellipse,group,swallow,leaf,noise,citrus}=p;
  sea(p,{village:false});
  swallow(486,170,101,green);swallow(561,130,58,green,-.24);
  for(const y of [320,362])rect(0,y,1000,10,green);
  for(let i=0;i<8;i++)rect(50+128*i,323,8,99,green);
  rect(0,0,1000,33,bark);
  path('M0 12 Q481 187 1000 15',null,bark,6);
  for(const [x,y] of [[137,55],[305,85],[500,99],[687,88],[868,54]]){
    rect(x-7,y-4,14,22,bark);dot(x,y+28,14,'#fff4b9');dot(x-5,y+21,4,'#fffbe6');
  }
  for(const side of [0,1])group(side*1000,0,1,0,()=>{
    p.ctx.scale(side?-1:1,1);
    rect(15,0,49,439,bark);rect(19,33,13,377,'#b96635');
    path('M-12 450 Q113 201 24 107 Q-10 3 289 -17',null,green,12);
    for(let i=0;i<104;i++){
      const corner=i<47,x=corner?p.random()*267:p.random()*71,
        y=corner?p.random()*(93-x*.27):p.random()*380;
      leaf(x,y,32+p.random()*71,p.random()*4-1.78,p.pick(['#274b3c','#52704a','#356654','#708546']),true);
    }
    for(const [x,y,r] of [[39,206,27],[151,30,34],[217,17,21],[69,81,20]]){
      citrus(x,y,r);leaf(x,y-r,57,-.42,green,true);
    }
  });
  rect(0,409,1000,271,gradient(0,409,0,680,['#e5b169','#ffe5a1','#ffd388']));
  for(let i=-7;i<=7;i++){
    const x=500+i*85;
    path('M'+x+' 409 l'+(i*29)+' 271',null,'#ba53251f',16);
  }
  for(let i=0;i<4;i++)rect(0,444+i*i*24,1000,11,'#b354211d');
  sistersTable(p);
  setting(p,268,468,1.07,'sail','#b34c31');
  setting(p,825,472,1.13,'orange','#cc7120');
  setting(p,259,637,1.48,'bird','#246159');
  cake(p,glaze);
  for(const side of [0,1])group(side*1000,0,1,0,()=>{
    p.ctx.scale(side?-1:1,1);
    for(let i=0;i<24;i++){
      const x=p.random()*84,y=522+p.random()*228;
      leaf(x,y,47+p.random()*112,p.random()*2-1.2,p.pick(['#598351','#4f6b41',green,'#356353']),true);
    }
    for(const [x,y] of [[47,588],[97,657],[39,685]]){
      ellipse(x,y,40,29,'#bb4625',-.44);citrus(x+4,y-9,32);
    }
  });
  noise(68341,1000,680);
}
