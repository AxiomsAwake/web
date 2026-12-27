(function (root) {
  'use strict';
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  function forwardDistance(target, current, path) {
    const delta = target - current;
    if (Math.abs(delta) <= 1e-9) return 0;
    if (path?.closed && delta < 0) return (delta % path.length + path.length) % path.length;
    return Math.max(0, delta);
  }
  function plan({ speed = 0, lag = 0, dt = 0, maxSpeed, maxAccel, maxBrake }) {
    speed = Math.max(0, Number(speed) || 0);
    lag = Math.max(0, Number(lag) || 0);
    dt = Math.max(0, Number(dt) || 0);
    maxSpeed = Math.max(0, Number(maxSpeed) || 0);
    maxAccel = Math.max(0, Number(maxAccel) || 0);
    maxBrake = Math.max(1e-9, Number(maxBrake) || 0);
    if (!(dt > 0) || !(lag > 1e-9) || !(maxSpeed > 0)) return { lag, distance: 0, speedLimit: 0, nextSpeed: 0, startSpeed: speed };
    const stoppingSpeed = Math.sqrt(2 * maxBrake * lag);
    const desiredSpeed = Math.min(maxSpeed, stoppingSpeed);
    const rate = desiredSpeed >= speed ? maxAccel : maxBrake;
    let nextSpeed = clamp(desiredSpeed, Math.max(0, speed - rate * dt), speed + rate * dt);
    if ((speed + nextSpeed) * .5 * dt > lag) nextSpeed = Math.max(0, 2 * lag / dt - speed);
    const distance = Math.min(lag, (speed + nextSpeed) * .5 * dt);
    return { lag, distance, speedLimit: distance / dt, nextSpeed, startSpeed: speed };
  }
  function realizedSpeed(planResult, actualDistance, dt) {
    if (!(dt > 0)) return 0;
    actualDistance = Math.max(0, Number(actualDistance) || 0);
    if (actualDistance + 1e-9 >= planResult.distance) return planResult.nextSpeed;
    return clamp(2 * actualDistance / dt - planResult.startSpeed, 0, planResult.nextSpeed);
  }
  const api = { forwardDistance, plan, realizedSpeed };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AxiomsBoundedMotion = api;
})(typeof globalThis === 'object' ? globalThis : this);
