/** Versioned, game-isolated local checkpoints. Storage is injected for tests. */
export function saveChecksum(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16); // Corruption detection, NOT authentication.
}
export class SaveStore {
  constructor({id, key, version = 1, storage, validate, migrate, legacyKey, onStatus = () => {}}) {
    if (typeof key !== 'string' || !key) throw new TypeError('A non-empty storage key is required.');
    if (typeof validate !== 'function') throw new TypeError('A payload validator is required.');
    this.id = id; this.version = version; this.validate = validate; this.migrate = migrate;
    this.legacyKey = legacyKey; this.onStatus = onStatus; this.sequence = 0;
    this.writer = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
    this.key = key; this.blocked = false; this.status = 'ready';
    try { this.storage = storage === undefined ? globalThis.localStorage : storage; }
    catch { this.storage = null; }
  }
  report(status) { this.status = status; this.onStatus(status); }
  decode(raw) {
    if (typeof raw !== 'string' || raw.length > 2000000) throw new Error('Invalid checkpoint size.');
    const e = JSON.parse(raw);
    if (e.format !== 1 || e.gameId !== this.id) throw new Error('This save belongs to another game or format.');
    if (e.version > this.version) { const err = new Error('Save needs a newer game version. It has not been overwritten.'); err.future = true; throw err; }
    if (!Number.isSafeInteger(e.sequence) || e.sequence < 0 || e.checksum !== saveChecksum(JSON.stringify(e.payload))) throw new Error('Checkpoint is damaged.');
    const payload = e.version === this.version ? e.payload : this.migrate?.(e.payload, e.version);
    if (!payload) throw new Error('No compatible save migration.');
    return {...e, payload:this.validate(payload)};
  }
  load() {
    if (!this.storage) { this.report('session-only'); return null; }
    try {
      let damaged = false;
      for (const key of [this.key, this.key + ':backup']) {
        const raw = this.storage.getItem(key); if (!raw) continue;
        try {
          const e = this.decode(raw); this.sequence = e.sequence; this.current = raw;
          this.report(damaged ? 'recovered' : 'saved'); return e.payload;
        } catch (error) {
          if (error.future) { this.blocked = true; this.report('newer-save'); return null; }
          damaged = true;
        }
      }
      if (damaged) { this.blocked = true; this.report('damaged-save'); return null; }
      if (this.legacyKey) {
        const raw = this.storage.getItem(this.legacyKey);
        if (raw) { const p = this.migrate?.(JSON.parse(raw), 0); if (p) { this.report('migrated'); return this.validate(p); } }
      }
      this.report('ready'); return null;
    } catch { this.report('session-only'); return null; }
  }
  write(payload, {replace = false} = {}) {
    replace = replace === true; // Only an explicit boolean can authorize replacing a protected checkpoint.
    if (!this.storage) { this.report('session-only'); return false; }
    if (this.blocked && !replace) return false;
    try {
      payload = this.validate(payload);
      const raw = this.storage.getItem(this.key);
      if (raw && !replace) {
        let remote;
        try { remote = this.decode(raw); }
        catch (error) { if (this.status !== 'recovered') { this.blocked = true; this.report(error.future ? 'newer-save' : 'damaged-save'); return false; } }
        if (remote && remote.sequence > this.sequence && remote.writer !== this.writer) {
          this.blocked = true; this.report('other-tab'); return false;
        }
      }
      const e = {format:1, gameId:this.id, version:this.version, sequence:this.sequence+1, writer:this.writer,
        savedAt:new Date().toISOString(), payload, checksum:saveChecksum(JSON.stringify(payload))};
      const encoded = JSON.stringify(e);
      if (encoded.length > 2000000) throw new Error('Checkpoint too large.');
      // Backup only previously validated data, never replace a good backup with corrupt input.
      if (this.current) this.storage.setItem(this.key + ':backup', this.current);
      this.storage.setItem(this.key, encoded);
      this.current = encoded; this.sequence = e.sequence; this.blocked = false; this.report('saved'); return true;
    } catch { this.report('session-only'); return false; }
  }
  export(payload) {
    const p = this.validate(payload);
    return JSON.stringify({format:1, gameId:this.id, version:this.version, sequence:this.sequence,
      payload:p, checksum:saveChecksum(JSON.stringify(p))}, null, 2);
  }
  import(raw) { return this.decode(raw).payload; }
}
