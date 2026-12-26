// Short original effects. Only a user gesture can start the local audio context.
// Each action also has a text or on-screen response and works in silent mode.
export function houseSounds(){
  const key='escape-room:effects';
  let context,noiseBuffer,enabled=true;
  try{enabled=localStorage.getItem(key)!=='off';}catch{}
  const available=!!window.AudioContext;
  function wake(){
    if(!enabled||!available||document.hidden)return;
    try{
      if(!context){
        context=new AudioContext();
        noiseBuffer=context.createBuffer(1,Math.ceil(context.sampleRate*.8),context.sampleRate);
        const samples=noiseBuffer.getChannelData(0);
        for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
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
    if(effect==='paper'){rustle(2900,0,.32,.059);rustle(4900,.095,.22,.033);}
    else if(effect==='water'){
      rustle(1527,0,.74,.086);
      for(let i=0;i<9;i++){const hz=337+Math.random()*407;click(hz,.055*i,.066,.018,hz*1.74);}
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
  }
  return {play,toggle,available,get enabled(){return enabled&&available;}};
}
