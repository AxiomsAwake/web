// A small, seamless bed of surf. The grains are generated locally once.
// There is no frame callback and no sample or network dependency.
export function surfSamples(samples,seed) {
  let wind=0,hiss=0;
  const end=samples.length;
  for(let i=0;i<end;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    wind+=.081*(noise-wind);
    hiss+=.45*(noise-hiss);
    const t=i/end*2*Math.PI;
    const swell=(.48+.26*Math.sin(3*t+.877*Math.sin(t))+.17*Math.cos(2*t))**2;
    // Keep one end of each channel quiet at the join. The other channel
    // starts at a different point in its loop.
    const edge=Math.min(1,i/640,(end-1-i)/640);
    samples[i]=edge*(wind*(.62+swell*.41)+hiss*swell*.36);
  }
}

export function shore(context) {
  const bus=context.createGain();
  const filter=context.createBiquadFilter();
  filter.type='lowpass';
  bus.gain.value=0;
  filter.connect(bus).connect(context.destination);
  const sampleRate=12000,duration=13;
  const buffer=context.createBuffer(2,sampleRate*duration,sampleRate);
  for(let i=0;i<2;i++){
    const samples=buffer.getChannelData(i);
    surfSamples(samples,i?517:613);
    if(i){
      const first=samples.slice(0,sampleRate*4);
      samples.copyWithin(0,first.length);
      samples.set(first,samples.length-first.length);
    }
  }
  const surf=context.createBufferSource();
  surf.loop=true;surf.buffer=buffer;
  surf.connect(filter);surf.start();
  let timer,room,enabled=false;

  // An occasional distant swallow. Each short call slides in pitch, with
  // irregular spacing, and all sources expire without a JS polling loop.
  function next(){
    clearTimeout(timer);
    if(!enabled||!room?.birds)return;
    timer=setTimeout(()=>{
      if(context.state==='running'&&!document.hidden){
        const frequency=1880+Math.random()*1220;
        const chirps=Math.random()>.57?2:1;
        for(let j=0;j<chirps;j++){
          const at=context.currentTime+.137*j,tone=context.createOscillator(),gain=context.createGain();
          const start=frequency*(1+Math.random()*.21);
          tone.frequency.setValueAtTime(start,at);
          tone.frequency.exponentialRampToValueAtTime(start*1.31,at+.043);
          tone.frequency.exponentialRampToValueAtTime(start*.78,at+.128);
          gain.gain.setValueAtTime(0,at);
          gain.gain.linearRampToValueAtTime(.071,at+.022);
          gain.gain.linearRampToValueAtTime(0,at+.128);
          tone.connect(gain).connect(bus);
          tone.start(at);tone.stop(at+.13);
        }
      }
      next();
    },9000+Math.random()*18500);
  }
  function set(ambience,on){
    room=ambience;enabled=!!(on&&room);
    const distance=enabled?room.sea:0;
    const now=context.currentTime;
    bus.gain.setTargetAtTime(.083*distance,now,enabled ? .32 : .024);
    filter.frequency.setTargetAtTime(470+3550*distance,now,.354);
    next();
  }
  function dispose(){
    clearTimeout(timer);
    surf.stop();filter.disconnect();bus.disconnect();
  }
  return {set,dispose};
}
