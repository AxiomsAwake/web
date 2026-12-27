import {drawCover} from '../rendering/illustrations.js';

export function showCover(storageId) {
  const body=document.body,cover=document.getElementById('intro');
  let progress='Enter the house';
  try {
    const checkpoint=JSON.parse(localStorage.getItem('escape-room:'+storageId+':checkpoint'));
    if(checkpoint?.payload)progress=checkpoint.payload.ended?'Return to the garden':'Continue';
  } catch {}
  body.classList.add('at-cover');
  document.getElementById('hud').hidden=true;
  cover.innerHTML=`
    <canvas aria-hidden="true" id="coast"></canvas><div class="cover-shade"></div>
    <section class="cover-copy">
      <div class="cover-kicker"><span></span> A ROOM ESCAPE <span></span></div>
      <h1>The Crispery<br><em>Room</em></h1>
      <p>The garden door is locked.<br>Someone left you a letter.</p>
      <button class="primary" id="begin-home">${progress}
        <svg width="25" height="18" viewBox="0 0 26 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M0 9h24M16 1l8 8-8 8"/></svg>
      </button>
    </section>
    <a id="edit-home" href="#edit" title="Open a separate draft. Your game stays saved.">
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 15.5 16.5 3a1.4 1.4 0 0 1 2 0L21 5.5a1.4 1.4 0 0 1 0 2L8.5 20 3 21zM14 5.5l4.5 4.5M4 15.5 8.5 20"/>
      </svg>Edit the house</a>
    <div class="cover-foot"><span>Drag to look &nbsp; / &nbsp; Tap to inspect</span></div>`;
  document.getElementById('begin-home').onclick=event=>{
    body.toggleAttribute('data-keys',event.detail===0);
    location.hash='play';
  };
  drawCover(document.getElementById('coast'));
  document.body.dataset.ready='true';
}
