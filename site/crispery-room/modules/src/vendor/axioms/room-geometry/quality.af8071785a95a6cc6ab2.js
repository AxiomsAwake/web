/** Pure framebuffer budgeting. Device hints are not a performance certificate. */
export function renderSize(width, height, deviceRatio, budget, maxDimension) {
  if (![width, height, deviceRatio, maxDimension].every(Number.isFinite) || width < 0 || height < 0 || deviceRatio <= 0 || maxDimension < 1) throw Error('Invalid render dimensions.');
  if (!budget || ![budget.scale, budget.maxDevicePixelRatio, budget.maxPixels].every(Number.isFinite) || budget.scale <= 0 || budget.maxDevicePixelRatio <= 0 || budget.maxPixels < 1) throw Error('Invalid render budget.');
  const w = Math.max(1, width), h = Math.max(1, height);
  const scale = Math.min(deviceRatio * budget.scale, budget.maxDevicePixelRatio, Math.sqrt(budget.maxPixels / (w * h)), maxDimension / Math.max(w, h));
  return {width: Math.max(1, Math.floor(w * scale)), height: Math.max(1, Math.floor(h * scale)), scale};
}
