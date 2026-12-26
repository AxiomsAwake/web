import {shore} from './coast.js';
// Short original effects. Only a user gesture can start the local audio context.
// Each action also has a text or on-screen response and works in silent mode.
export function houseSounds(){
  const key='escape-room:effects',coastKey='escape-room:ambience';
  let context,noiseBuffer,enabled=true,ambientOn=true,ambience=null,sea=null;
  try{
    enabled=localStorage.getItem(key)!=='off';
    ambientOn=localStorage.getItem(coastKey)!=='off';
  }catch{}
  const available=!!window.AudioContext;
  function blend(){
    const audible=!!(ambience&&enabled&&ambientOn&&!document.hidden);
    try{
      if(audible&&context&&!sea)sea=shore(context);
      sea?.set(ambience,audible);
    }catch{} // An unsupported audio feature cannot block a room change.
  }
  function wake(){
    if(!enabled||!available||document.hidden)return;
    try{
      if(!context){
        context=new AudioContext();
        noiseBuffer=context.createBuffer(1,Math.ceil(context.sampleRate*.8),context.sampleRate);
        const samples=noiseBuffer.getChannelData(0);
        for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
        blend();
      }
      if(context.state==='suspended')context.resume().catch(()=>{});
      return context;
    }catch{return null;}
  }
  function play(effect){
    const ctx=wake();if(!ctx)return;
    const now=ctx.currentTime;
    function shape(source,delay,length,level,filter){
      const start=now+delay,g=ctx.createGain();
      g.gain.setValueAtTime(.00001,start);
      g.gain.exponentialRampToValueAtTime(level,start+.007);
      g.gain.exponentialRampToValueAtTime(.00001,start+length);
      (filter?source.connect(filter):source).connect(g).connect(ctx.destination);
      source.start(start);source.stop(start+length+.01);
    }
    function click(hz,delay=0,length=.092,level=.046,end=hz*.55){
      const tone=ctx.createOscillator();tone.type='sine';
      tone.frequency.setValueAtTime(hz,now+delay);
      tone.frequency.exponentialRampToValueAtTime(end,now+delay+length);
      shape(tone,delay,length,level);
    }
    function rustle(hz,delay,length,gain){
      const source=ctx.createBufferSource();source.buffer=noiseBuffer;
      const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=1.8;
      shape(source,delay,length,gain,filter);
    }
    if(effect==='step'){
      const board=ambience?.floor==='boards';
      rustle(board?524:1287,0,.11,.063);
      click(board?163:287,.009,board ? .137 : .084,.033,94);
      if(board)rustle(233,.057,.167,.045);
    }
    else if(effect==='paper'){rustle(2900,0,.32,.059);rustle(4900,.095,.22,.033);}
    else if(effect==='water'){
      rustle(1527,0,.74,.086);
      for(let i=0;i<9;i++){const hz=337+Math.random()*407;click(hz,.055*i,.066,.018,hz*1.74);}
    }else if(effect==='crack'){
      rustle(4972,0,.079,.12);click(1747,.009,.054,.044);
      rustle(586,.092,.27,.124);click(198,.13,.116,.023,93);
    }else if(effect==='zest'){
      for(let i=0;i<3;i++)rustle(3710-i*117,i*.115,.154,.075);
    }else if(effect==='whip'){
      for(let i=0;i<6;i++){
        rustle(i%2?889:1411,i*.098,.146,.129);
        click(1621+i*11,i*.098+.021,.12,.012,1617);
      }
    }else if(effect==='china'){
      rustle(1520,0,.13,.036);
      for(const [hz,amp] of [[1853,.026],[3219,.017],[4230,.007]])click(hz,.017,.23,amp,hz*.989);
    }else if(effect==='bell'){
      for(const [hz,loud] of [[1167,.08],[2081,.035],[3218,.013]])click(hz,0,1.35,loud,hz);
    }else if(effect==='handle'||effect==='portal'){
      click(540,0,.056,.038);rustle(437,.025,.48,.125);click(135,.21,.23,.077);
    }else if(effect==='blocked'){click(158,0,.16,.057);click(137,.107,.13,.037);}
    else if(effect==='item'){rustle(1248,0,.23,.062);click(934,.035,.2,.032,647);}
    else {click(850,0,.047,.041);rustle(3197,0,.052,.048);}
  }
  function toggle(){
    enabled=!enabled;
    try{localStorage.setItem(key,enabled?'on':'off');}catch{}
    if(!enabled)context?.suspend().catch(()=>{});
    else play('click');
    blend();
  }
  function toggleAir(){
    ambientOn=!ambientOn;
    try{localStorage.setItem(coastKey,ambientOn?'on':'off');}catch{}
    if(ambientOn)wake();
    else if(sea){sea.dispose();sea=null;}
    blend();
  }
  function visibility(){
    if(document.hidden)context?.suspend().catch(()=>{});
    else if(context&&enabled)wake();
    blend();
  }
  function dispose(){
    sea?.dispose();sea=null;
    context?.close().catch(()=>{});context=null;
  }
  function enter(room){ambience=room;blend();}
  return {play,toggle,toggleAir,available,enter,visibility,dispose,
    get enabled(){return enabled&&available;},
    get air(){return enabled&&available&&ambientOn;}
  };
}
