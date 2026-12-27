import {DEFAULT_QUALITY,QUALITY_PROFILES,modestDevice} from '../rendering/room-profile.js';

// Let GameDev choose between known budgets, never change the authored appearance.
// An idle scene draws on demand. Measure consecutive draws for motion and
// catch a single severe stall immediately after a draw, even at startup.
export function motionQuality(appearance, apply, initial = DEFAULT_QUALITY, modest = false) {
  const tiers = ['compact', 'economy', 'balanced', 'high'];
  const profiles = tiers.map((id,index) => ({
    maxPixelRatio: Math.min(2, QUALITY_PROFILES[id].maxDevicePixelRatio),
    shadows: QUALITY_PROFILES[id].shadows,
    shadowMapSize: 128 << index, maxTextureSize: 2048, maxAnisotropy: 4
  }));
  const controller = appearance.createAdaptive({
    profiles, initial: tiers.includes(initial) ? tiers.indexOf(initial) : tiers.indexOf(DEFAULT_QUALITY),
    // A few quick submissions can fill a graphics queue before the cost
    // shows up. Give slower devices more frames to demonstrate headroom.
    windowSize: modest ? 18 : 6, cooldownWindows: modest ? 9 : 3,
    slowMs: modest ? 36 : 39, fastMs: modest ? 18 : 20
  });
  const slowDraw = modest ? 84 : 240;
  const severe = modest ? 160 : 480;
  let current, auto = false, lastDraw = false, delayed = 0;
  function refresh(next) {
    if (next !== current) {
      current = next;
      apply(next);
    }
  }
  function adaptiveTier() {
    return tiers[profiles.findIndex(p => p.maxPixelRatio === controller.current.maxPixelRatio)];
  }
  function choose(id) {
    const changedMode = auto !== (id === 'auto');
    auto = id === 'auto';
    lastDraw = false;
    delayed = 0;
    // Switching from a matching manual tier must refresh the Auto caption too.
    if(changedMode)current=undefined;
    refresh(auto ? adaptiveTier() : id);
  }
  function frame(deltaMs, drawing) {
    if (auto && lastDraw && deltaMs > 0 && (drawing || deltaMs > severe)) {
      // A slow first frame can leave the scene idle for seconds. Waiting for
      // another animation before reacting would stall the first interaction.
      delayed = deltaMs > slowDraw ? delayed+1 : Math.max(0, delayed-1);
      if ((deltaMs > severe || delayed >= 2) && (modest || adaptiveTier() !== 'compact')) {
        // Also restart the cooldown at the lowest tier. One short sweep
        // following an expensive frame is a poor reason to resize again.
        controller.select(0);
        controller.select(null);
        delayed=0;
      } else controller.sample(Math.min(1000,deltaMs));
      refresh(adaptiveTier());
    }
    lastDraw = drawing;
  }
  return {choose,frame};
}

// At a persistently low frame rate, cap the illustrated viewport while
// moving. The HUD and text stay at CSS resolution. Refine only once after a
// quiet interval, on the ordinary frame loop, never across a room change.
export function readingFrame(renderer,redraw,delay=750) {
  let wasDrawing=false,slow=0,fast=0,limited=false,refineAt=null;
  function limit(next){
    if(limited!==next)renderer.setMotionBudget?.(next);
    limited=next;
  }
  function reset(){
    refineAt=null;wasDrawing=false;slow=fast=0;limit(false);
  }
  function sample(auto,delta,drawing,now,covered){
    const smallEconomy=renderer.quality==='economy'&&renderer.smallDisplay;
    if(!auto||(renderer.quality!=='compact'&&!smallEconomy)){
      if(wasDrawing||limited||refineAt!==null)reset();
      return;
    }
    if(drawing){
      if(wasDrawing&&!smallEconomy){
        slow=delta>84?slow+1:0;fast=delta<43?fast+1:0;
        if(slow>=2)limit(true);
        if(fast>=8)limit(false);
      }
      refineAt=null;
    }else if(wasDrawing){
      refineAt=now+(renderer.smallDisplay?Math.min(500,delay):delay);
    }else if(refineAt!==null&&!covered&&now>=refineAt){
      refineAt=null;
      if(!renderer.gl?.isContextLost()){
        const current=renderer.quality;
        renderer.setQuality('economy');
        try{
          if(renderer.readingPass)renderer.readingPass(redraw);
          else redraw();
        }finally{renderer.setQuality(current);}
      }
    }
    wasDrawing=drawing;
    return covered?null:refineAt;
  }
  return {sample,reset};
}

export function graphicsSettings(renderer, invalidate) {
  const key = 'escape-room:graphics-quality';
  const label = document.createElement('label');
  label.className = 'graphics-quality';
  label.textContent = 'Graphics ';
  const select = document.createElement('select');
  select.id = 'graphics-quality';
  select.setAttribute('aria-label','Graphics quality');
  const auto = new Option('Auto', 'auto');
  select.add(auto);
  for (const [id, profile] of Object.entries(QUALITY_PROFILES)) select.add(new Option(profile.label, id));
  let value = 'auto';
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'auto' || Object.hasOwn(QUALITY_PROFILES,saved)) value = saved;
  } catch {}
  let initial;
  try {initial = sessionStorage.getItem(key+':auto');} catch {}
  const illustrated=typeof renderer.setMotionBudget==='function';
  const modest=illustrated&&modestDevice();
  if(modest&&!initial)initial='economy';
  const quality = motionQuality(globalThis.AxiomsAppearanceProfile, id => {
    renderer.setQuality(id);
    renderer.canvas.dataset.quality = id;
    if (value === 'auto') {
      auto.textContent = 'Auto · ' + QUALITY_PROFILES[id].label;
      try {sessionStorage.setItem(key+':auto',id);} catch {}
    }
  }, initial, modest);
  quality.choose(value);
  const reader=readingFrame(renderer,invalidate,illustrated?750:1500);
  renderer.sampleMotion=(delta,drawing,covered=false)=>{
    quality.frame(delta,drawing);
    return reader.sample(value==='auto',delta,drawing,performance.now(),covered||document.hidden);
  };
  select.value = value;
  label.append(select);
  if(renderer.canvas.dataset.rendering==='compatibility'){
    const status=document.createElement('span');
    status.setAttribute('role','status');
    status.textContent='Compatibility graphics';
    status.title=illustrated?'WebGL 1 is active. The same illustrated clues are available in the room and notebook.':'The original WebGL renderer is active.';
    label.append(status);
  }
  document.querySelector('#hud nav').append(label);
  select.onchange = () => {
    reader.reset();
    value=select.value;
    quality.choose(value);
    try { localStorage.setItem(key,select.value); } catch {}
    invalidate();
    select.blur();
  };
}
