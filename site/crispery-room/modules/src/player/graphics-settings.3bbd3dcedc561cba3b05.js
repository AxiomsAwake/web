import {DEFAULT_QUALITY,QUALITY_PROFILES} from '../rendering/room-profile.js';

// Let GameDev choose between known budgets, never change the authored appearance.
// An idle scene draws on demand. Measure consecutive draws for motion and
// catch a single severe stall immediately after a draw, even at startup.
export function motionQuality(appearance, apply, initial = DEFAULT_QUALITY) {
  const tiers = ['compact', 'economy', 'balanced', 'high'];
  const profiles = tiers.map((id,index) => ({
    maxPixelRatio: Math.min(2, QUALITY_PROFILES[id].maxDevicePixelRatio),
    shadows: QUALITY_PROFILES[id].shadows,
    shadowMapSize: 128 << index, maxTextureSize: 2048, maxAnisotropy: 4
  }));
  const controller = appearance.createAdaptive({
    profiles, initial: tiers.includes(initial) ? tiers.indexOf(initial) : tiers.indexOf(DEFAULT_QUALITY),
    windowSize: 6, cooldownWindows: 3, slowMs: 39, fastMs: 20
  });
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
    if (auto && lastDraw && deltaMs > 0 && (drawing || deltaMs > 480)) {
      // A slow first frame can leave the scene idle for seconds. Waiting for
      // another animation before reacting would stall the first interaction.
      delayed = deltaMs > 240 ? delayed+1 : Math.max(0, delayed-1);
      if ((deltaMs > 480 || delayed >= 2) && adaptiveTier() !== 'compact') {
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
  const quality = motionQuality(globalThis.AxiomsAppearanceProfile, id => {
    renderer.setQuality(id);
    renderer.canvas.dataset.quality = id;
    if (value === 'auto') {
      auto.textContent = 'Auto · ' + QUALITY_PROFILES[id].label;
      try {sessionStorage.setItem(key+':auto',id);} catch {}
    }
  }, initial);
  quality.choose(value);
  // Auto can use a low pixel budget while turning a dial or a drawer. Once
  // the camera rests, redraw the illustrated clues once at reading resolution.
  let lastDraw=false,refine=0;
  renderer.sampleMotion=(delta,drawing)=>{
    quality.frame(delta,drawing);
    if(drawing&&refine){clearTimeout(refine);refine=0;}
    if(lastDraw==='compact'&&!drawing&&value==='auto'&&renderer.quality==='compact'){
      refine=setTimeout(()=>{
        refine=0;
        if(document.hidden||value!=='auto'||renderer.quality!=='compact'||renderer.gl?.isContextLost())return;
        renderer.setQuality('economy');
        try{invalidate();}finally{renderer.setQuality('compact');}
      },document.body.classList.contains('illustrated')?750:1500);
    }
    lastDraw=drawing&&renderer.quality;
  };
  select.value = value;
  label.append(select);
  if(renderer.canvas.dataset.rendering==='compatibility'){
    const status=document.createElement('span');
    status.setAttribute('role','status');
    status.textContent='Compatibility graphics';
    status.title='The original WebGL renderer is active. Clue illustrations are available in the notebook.';
    label.append(status);
  }
  document.querySelector('#hud nav').append(label);
  select.onchange = () => {
    value=select.value;
    quality.choose(value);
    try { localStorage.setItem(key,select.value); } catch {}
    invalidate();
    select.blur();
  };
}
