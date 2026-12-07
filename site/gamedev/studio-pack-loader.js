// Loaded only by the published Studio app when its main pack exceeds the portal's file budget.
globalThis.startGameDevSplitPack = async function (engine, config, pack, options) {
  const controller = new AbortController();
  async function preload() {
    const data = new Uint8Array(pack.bytes);
    let offset = 0;
    for (const part of pack.parts) {
      const response = await fetch(part.path, {signal: controller.signal});
      if (!response.ok || !response.body) throw Error(`Could not load Studio pack part ${part.path} (HTTP ${response.status})`);
      const end = offset + part.bytes;
      if (end > data.byteLength) throw Error('Invalid Studio pack size');
      const reader = response.body.getReader();
      try {
        while (true) {
          const {value, done} = await reader.read();
          if (done) break;
          if (offset + value.byteLength > end) throw Error(`Invalid Studio pack part size: ${part.path}`);
          data.set(value, offset);
          offset += value.byteLength;
          options.onProgress?.(offset, data.byteLength);
        }
      } finally {
        reader.releaseLock();
      }
      if (offset !== end) throw Error(`Incomplete Studio pack part: ${part.path}`);
    }
    if (offset !== data.byteLength) throw Error('Incomplete Studio pack');
    // Use the same ArrayBuffer type as Godot's ordinary URL loader, so its
    // filesystem adapter need not clone a typed-array view of the entire pack.
    await engine.preloadFile(data.buffer, pack.path);
  }
  try {
    await Promise.all([engine.init(config.executable), preload()]);
    return await engine.start({...options, args: ['--main-pack', pack.path, ...(config.args ?? [])]});
  } catch (error) {
    controller.abort();
    throw error;
  }
};
