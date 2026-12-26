/** EventTarget adapter. Key names, action edges and activity sources belong to the consumer. */
export class KeyState {
  constructor({target, prevent = [], onDown = () => {}, onUp = () => {}, activityEvents = []}) {
    if (!target?.addEventListener || !target?.removeEventListener) throw new TypeError('An EventTarget is required.');
    this.target = target;
    this.prevent = new Set(prevent);
    this.pressed = new Set();
    this.activity = 0;
    this.disposed = false;
    this.down = event => {
      if (this.disposed) return;
      if (this.prevent.has(event.code)) event.preventDefault();
      this.pressed.add(event.code);
      if (!event.repeat) this.activity += 1;
      onDown(event);
    };
    this.up = event => {
      if (this.disposed) return;
      if (this.prevent.has(event.code)) event.preventDefault();
      this.pressed.delete(event.code);
      onUp(event);
    };
    this.clear = () => this.pressed.clear();
    this.markActivity = () => { if (!this.disposed) this.activity += 1; };
    this.listeners = [['keydown',this.down,{passive:false}],['keyup',this.up,{passive:false}],['blur',this.clear],
      ...activityEvents.map(name => [name,this.markActivity,{passive:true}])];
    for (const [name,fn,options] of this.listeners) target.addEventListener(name,fn,options);
  }
  has(code) { return this.pressed.has(code); }
  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    for (const [name,fn,options] of this.listeners) this.target.removeEventListener(name,fn,options);
    this.pressed.clear();
  }
}
