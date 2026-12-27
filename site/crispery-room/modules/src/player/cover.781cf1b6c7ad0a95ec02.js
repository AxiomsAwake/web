import {drawCover} from '../rendering/illustrations.js';

export function showCover() {
  const body=document.body,cover=document.getElementById('intro');
  const kitchen=document.getElementById('start-btn'),model=document.getElementById('intro-model');
  let progress='Begin the story';
  try {
    const checkpoint=JSON.parse(localStorage.getItem('escape-room:last-sunday:checkpoint'));
    if(checkpoint?.payload)progress=checkpoint.payload.ended?'Return to the garden':'Continue the story';
  } catch {}
  body.classList.add('at-cover');
  cover.innerHTML=`
    <canvas aria-hidden="true" id="coast"></canvas><div class="cover-shade"></div>
    <section class="cover-copy">
      <div class="cover-kicker"><span></span> A HOUSE ESCAPE <span></span></div>
      <h1>The Last<br><em>Sunday</em></h1>
      <p>One last afternoon in the family home.<br>Six rooms, a missing key and Gran’s orange cake.</p>
      <button class="primary" id="begin-home">${progress}
        <svg width="25" height="18" viewBox="0 0 26 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M0 9h24M16 1l8 8-8 8"/></svg>
      </button>
      <div id="other-stories"></div>
    </section>
    <div class="cover-foot"><span>CHAPTER IV</span><span>Play at your own pace</span></div>`;
  document.getElementById('begin-home').onclick=event=>{
    body.toggleAttribute('data-keys',event.detail===0);
    location.hash='last-sunday';
  };
  kitchen.className='text-button';kitchen.textContent='Play the original kitchen';
  model.textContent='Explore the model';
  const other=document.getElementById('other-stories');
  other.append(kitchen,model);
  drawCover(document.getElementById('coast'));
  kitchen.onclick=()=>{location.hash='kitchen:play';};
  model.onclick=()=>{location.hash='kitchen:model';};
  document.body.dataset.ready='true';
}
