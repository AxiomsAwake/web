// Static chrome only. Every string originating in room-pack data is assigned
// through textContent, a DOM attribute or a canvas drawing.
export function packShell(testing,illustrated) {
  document.body.className='pack-player'+(testing?' test-mode':'')+(illustrated?' illustrated':'');
  document.body.innerHTML=`
    <canvas id="scene" tabindex="0" aria-label="Explorable escape room. Drag to look. WASD moves, arrow keys turn. E uses the centre. F cycles reachable objects, I cycles bag items and Enter activates."></canvas>
    <div class="vignette"></div>
    <header id="hud">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">C<span>R</span></span>
        <div><span id="pack-title"></span><small id="room-title"></small></div>
        ${illustrated?'<button id="reset-zoom" aria-label="Reset zoom" hidden></button>':''}
      </div>
      <nav class="tools" aria-label="Game tools">
        <button id="house-map"></button>
        <button id="pack-journal" title="Notebook (J)">Notebook</button>
        <button id="pack-hint" title="Progressive hints (H)">Hint</button>
        <button id="pack-guides" title="Show targets (G) · Focus next object (F)" aria-pressed="false">Guides</button>
        <button id="room-library">Rooms</button>
        <button id="pack-settings">${testing?'Test tools':illustrated?'Menu':'Save / settings'}</button>
      </nav>
    </header>
    ${testing?'<div id="test-mode-banner">TEST SANDBOX · STORY SAVE UNTOUCHED</div>':''}
    <div id="guide-layer"></div>
    <div id="toast" role="status"></div>
    <div id="passage" role="status"></div>
    ${illustrated?'<div class="readings">':''}
    <div id="instruments"></div>
    <div id="control-readout" aria-live="polite"></div>
    ${illustrated?'</div>':''}
    <div class="reticle" aria-hidden="true"></div>
    <section id="bottom" aria-label="Exploration">
      <div class="viewbar">
        <div id="steps">
          <button id="turn-left" aria-label="Turn left">↶</button>
          <button id="walk-forward" aria-label="Walk forward">Forward</button>
          <button id="walk-back" aria-label="Walk back">Back</button>
          <button id="turn-right" aria-label="Turn right">↷</button>
        </div>
        <div id="view-points" role="group" aria-label="Room views">
          <button id="home-view" aria-label="View Overview">${illustrated?'Overview':'Room view'}</button>
        </div>
        ${illustrated?'<div class="primary-actions"><button id="walk-mode" title="Switch between walking and close-ups" aria-expanded="false" aria-controls="steps">Walk</button>':''}
        <button id="pack-use" title="Use the object at the centre (E)">Use</button>
        ${illustrated?'</div>':''}
      </div>
      <div class="inventory-wrap">
        <div class="inventory-label">${illustrated?'Bag':'INVENTORY'}<small id="pack-selected">Choose an item to use</small></div>
        <div id="inventory"></div>
      </div>
      <div class="footerline"><span id="pack-progress"></span>
        ${illustrated?`<span id="key-guide">
          <span><kbd id="view-keys">0–9</kbd> Views</span>
          <span><kbd>F</kbd> <span class="first-focus">Focus objects</span><span class="next-focus">Next object</span></span>
          <span class="bag-key"><kbd>I</kbd> Bag</span>
          <span><kbd>Enter</kbd> Choose</span>
          <span><kbd>Esc</kbd> Menu</span>
        </span>`:''}
        <span id="save-label"></span></div>
    </section>
    <dialog id="pack-dialog" aria-labelledby="dialog-title">
      <div class="panel-top"><h2 id="dialog-title"></h2><button id="dialog-close" aria-label="Close dialog" aria-keyshortcuts="Escape">×</button></div>
      <div id="dialog-body"></div>
    </dialog>
    <div id="fatal" hidden role="alert"></div>`;
}
