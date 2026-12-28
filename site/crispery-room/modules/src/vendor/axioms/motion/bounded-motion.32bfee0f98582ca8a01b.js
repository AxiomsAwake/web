(function (root) {
  'use strict';
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  function forwardDistance(target, current, path) {
    const delta = target - current;
    if (!Number.isFinite(delta)) return 0;
    if (Math.abs(delta) <= 1e-9) return 0;
    if (path?.closed && path.length > 1e-9 && Number.isFinite(path.length) && delta < 0) return (delta % path.length + path.length) % path.length;
    return Math.max(0, delta);
  }
  // Distance used before braking begins, then constant deceleration.
  function stoppingDistance(speed, maxBrake, reaction = 0) {
    if (![speed,maxBrake,reaction].every(Number.isFinite) || speed<0 || maxBrake<=0 || reaction<0) return Infinity;
    return speed * (reaction + .5 * speed / maxBrake);
  }
  // Largest speed that leaves the requested response interval. Use the
  // rationalized root at small distances to avoid subtracting near equals.
  function approachSpeed(distance, maxBrake, reaction = 0) {
    if (!(distance>0 && maxBrake>0 && reaction>=0) || !Number.isFinite(distance) ||
        !Number.isFinite(maxBrake) || !Number.isFinite(reaction)) return 0;
    return 2 * distance / (reaction + Math.sqrt(reaction * reaction + 2 * distance / maxBrake));
  }
  function travelTime(distance, maxSpeed, maxAccel, maxBrake, stops=[]) {
    if (![distance,maxSpeed,maxAccel,maxBrake].every(Number.isFinite) ||
        distance<0 || maxSpeed<=0 || maxAccel<=0 || maxBrake<=0) return Infinity;
    if (!Array.isArray(stops)) return Infinity;
    if (stops.length) {
      let from=0,time=0;
      for (const at of stops) {
        if (!Number.isFinite(at) || at<from || at>distance) return Infinity;
        time+=travelTime(at-from,maxSpeed,maxAccel,maxBrake);
        from=at;
      }
      return time+travelTime(distance-from,maxSpeed,maxAccel,maxBrake);
    }
    if (!distance) return 0;
    const slope = .5 / maxAccel + .5 / maxBrake;
    const peak = Math.min(maxSpeed, Math.sqrt(distance / slope));
    return distance / peak + slope * peak;
  }
  function plan({ speed = 0, lag = 0, dt = 0, maxSpeed, maxAccel, maxBrake }) {
    speed = Math.max(0, Number.isFinite(speed) ? speed : 0);
    lag = Math.max(0, Number.isFinite(lag) ? lag : 0);
    dt = Math.max(0, Number.isFinite(dt) ? dt : 0);
    maxSpeed = Math.max(0, Number.isFinite(maxSpeed) ? maxSpeed : 0);
    maxAccel = Math.max(0, Number.isFinite(maxAccel) ? maxAccel : 0);
    maxBrake = Math.max(1e-9, Number.isFinite(maxBrake) ? maxBrake : 0);
    if (!dt || lag<=1e-9 || !maxSpeed) return {lag,distance:0,speedLimit:0,
      nextSpeed:!dt||lag<=1e-9?0:Math.max(0,speed - maxBrake * dt),startSpeed:speed};
    // Reserve the entire trapezoid travelled this tick and the stop after it.
    const stoppingSpeed = approachSpeed(lag - .5 * speed * dt, maxBrake, .5 * dt);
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
  const api = { forwardDistance, plan, realizedSpeed, stoppingDistance, approachSpeed, travelTime };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AxiomsBoundedMotion = api;
})(typeof globalThis === 'object' ? globalThis : this);
