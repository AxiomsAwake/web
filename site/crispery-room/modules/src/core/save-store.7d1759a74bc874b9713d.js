import {SaveStore as SharedSaveStore,saveChecksum as checksum} from '../vendor/axioms/checkpoints/save-store.js';
/** Kitchen/pack compatibility: retain existing key namespace and player messages. */
export class SaveStore extends SharedSaveStore {
  constructor(options) { super({...options,key:`escape-room:${options.id}:checkpoint`}); }
}
export function saveChecksum(text) { return checksum(text); }
export const SAVE_LABELS = Object.freeze({ready:'READY · LOCAL AUTOSAVE',saved:'SAVED ON THIS DEVICE',migrated:'PREVIOUS PROGRESS RESTORED',recovered:'BACKUP RESTORED',
  'session-only':'SESSION ONLY · EXPORT A SAVE','newer-save':'NEWER SAVE PROTECTED · EXPORT THIS SESSION',
  'damaged-save':'DAMAGED SAVE PROTECTED · IMPORT A BACKUP','other-tab':'ANOTHER TAB SAVED · RELOAD OR EXPORT'});
