"use strict";

window.AxiomFlight = (() => {
  const { tracks } = window.AxiomLoops;
  const { clipAt, placeClip, editPattern } = window.AxiomProject;
  const keys = ["A", "S", "D", "J", "K", "L"];
  const colors = ["#74efff", "#66ffc1", "#d1f882", "#ffb977", "#ff84ac", "#c390ff"];
  const modes = [
    { title: "Cruise", rhythms: [[0, 8], [0, 4, 12], [0, 8], [0, 4, 8, 12]] },
    { title: "Rush", rhythms: [[0, 4, 8, 12], [0, 6, 8, 12, 14], [0, 4, 8, 12], [0, 2, 6, 8, 12]] },
    { title: "Blitz", rhythms: [[0, 2, 4, 6, 8, 12], [0, 4, 6, 8, 10, 12, 14], [0, 2, 4, 6, 8, 12], [0, 2, 6, 8, 10, 12, 14]] },
    { title: "Freestyle", rhythms: [] },
  ];
  const pitches = root => [0, 3, 5, 7, 10, 12].map(n => root + n);
  const stepsPerSecond = bpm => bpm / 15;
  const windowSeconds = 0.165;

  // Keep a phrase inside its scene. Existing long clips can only be replaced whole.
  function destinations(project) {
    const grid = project.scenes[project.selectedScene];
    const bars = Math.min(4, grid[0].length);
    const choices = [];
    const solo = project.lanes.some(lane => lane.solo);
    for (const id of ["counter", "texture", "lead", "chords", "bass"]) {
      const row = tracks.findIndex(track => track.id === id);
      const lane = project.lanes[row];
      if (!lane.volume || lane.mute || (solo && !lane.solo)) continue;
      for (let col = 0; col + bars <= grid[row].length;) {
        const test = placeClip(grid[row], col, { id: "take", bars }, null, project.patterns);
        if (test.error) { col++; continue; }
        const replace = grid[row].slice(col, col + bars).some(Boolean);
        choices.push({ row, col, bars, replace });
        col += bars;
      }
    }
    return choices.sort((a, b) => Number(a.replace) - Number(b.replace));
  }

  // Reuse the first bar as a hook, then vary the contour and land on the tonic.
  function route(mode, bars, seed) {
    const { rhythms } = modes[mode];
    if (!rhythms.length) return [];
    const rand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const targets = [];
    let lane = Math.floor(rand() * 4);
    for (let bar = 0; bar < bars; bar++) {
      for (const [i, offset] of rhythms[bar].entries()) {
        if (bar === 2) lane = targets[i].lane;
        else if (bar === bars - 1 && i === rhythms[bar].length - 1) lane = lane > 2 ? 5 : 0;
        else {
          const jump = (1 + Math.floor(rand() * (mode + 2))) * (rand() > 0.5 ? 1 : -1);
          lane = Math.abs(lane + jump);
          if (lane > 5) lane = 10 - lane;
        }
        targets.push({ step: bar * 16 + offset, lane });
      }
    }
    return targets;
  }

  // A chord (or simultaneous kit hits) is one playable gesture, including fractional starts.
  // With more than six distinct gestures the pad follows the next cue in its lane.
  function scoreRoute(clip) {
    const groups = new Map();
    for (const e of clip.events) {
      if (!groups.has(e.step)) groups.set(e.step, []);
      groups.get(e.step).push({ ...e, step: 0, length: Math.min(e.length, clip.bars * 16 - e.step) });
    }
    const targets = [...groups].sort(([a], [b]) => a - b).map(([step, events]) => {
      const signature = events.map(e => [e.note ?? -1, e.voice].join("/")).sort().join(" ");
      const pitch = Math.min(...events.map(e => e.note ?? 128));
      return { step, signature, pitch, pad: { seed: clip.seed, bars: Math.ceil(Math.max(...events.map(e => e.length)) / 16), events } };
    });
    const order = [...new Set([...targets].sort((a,b) => a.pitch - b.pitch).map(t => t.signature))];
    for (const t of targets) t.lane = order.length === 1 ? 2 : Math.round(order.indexOf(t.signature) * 5 / (order.length - 1));
    return targets;
  }

  function createRun({ mode, seed, bars, bpm, root, voice, source }) {
    const notes = pitches(root);
    const targets = source ? scoreRoute(source) : route(mode, bars, seed);
    const limit = bars * 16;
    const rate = stepsPerSecond(bpm);
    const events = new Map();
    const pads = notes.map((note, lane) => source ? targets.find(t => t.lane === lane)?.pad : ({
      bars: 1, seed, events: [{ note, voice, step: 0, length: 2, velocity: 1 }],
    }));
    const loop = targets.length === 0;
    let count = 0;
    let hits = 0, combo = 0, longest = 0, perfect = 0, next = 0;
    let last = null;
    function advance(step) {
      while (next < targets.length && step - targets[next].step > windowSeconds * rate) {
        const target = targets[next++];
        if (!target.hit) {
          combo = 0;
          last = { step, lane: target.lane, label: "Miss", miss: true };
        }
      }
    }
    function strike(lane, step) {
      if (step < -windowSeconds * rate || (!loop && step >= limit) || !pads[lane]) return null;
      if (loop) step = Math.max(0, step) % limit;
      advance(step);
      let target;
      for (const t of targets) {
        const distance = Math.abs(step - t.step);
        if (!t.hit && t.lane === lane && distance <= windowSeconds * rate &&
            (!target || distance < Math.abs(step - target.step))) target = t;
      }
      const at = target?.step ?? (loop ? Math.round(step) % limit : Math.min(limit - 1, Math.max(0, Math.round(step))));
      const key = at + "/" + lane;
      const pad = target?.pad ?? pads[lane];
      if (events.has(key) || count + pad.events.length > 256) return null;
      let label = "Note";
      if (target) {
        target.hit = true;
        hits++;
        longest = Math.max(longest, ++combo);
        const error = (step - target.step) / rate;
        if (Math.abs(error) <= 0.075) { label = "Perfect"; perfect++; }
        else label = error < 0 ? "Early" : "Late";
      }
      events.set(key, { step: at, lane, pad });
      count += pad.events.length;
      last = { lane, step, at, label, pad, hit: Boolean(target) };
      return last;
    }
    function undoNote() {
      if (!loop || !events.size) return;
      const key = [...events.keys()].at(-1);
      const { step, lane } = events.get(key);
      events.delete(key);
      count--;
      last = null;
      return { lane, step };
    }
    function result() {
      const accuracy = targets.length ? Math.round((hits * 0.75 + perfect * 0.25) * 100 / targets.length) : null;
      return { hits, longest, perfect, total: targets.length, accuracy, count,
        stars: [40, 65, 90].filter(min => accuracy >= min).length };
    }
    function sequence() {
      return [...events.values()].sort((a,b) => a.step - b.step || a.lane - b.lane);
    }
    function score() {
      return { seed: source?.seed ?? seed, name: source ? source.name + " · Live" : "Night Flight · " + modes[mode].title, bars,
        events: sequence().flatMap(({ step, pad }) => pad.events.map(e => ({
          ...e, step, length: Math.min(e.length, limit - step),
        }))) };
    }
    return { pads, targets, advance, strike, result, score, sequence, limit, notes, loop, undoNote,
      get combo() { return combo; }, get last() { return last; }, get count() { return count; } };
  }

  function keep(project, destination, phrase) {
    const { row, col, bars, replace } = destination;
    const scene = project.selectedScene;
    if (phrase.bars !== bars || (!replace && Array.from({ length: bars }, (_, i) =>
      clipAt(project.scenes[scene][row], col + i, project.patterns)).some(Boolean))) {
      throw new Error("Choose an available track for this take.");
    }
    return editPattern(project, destination.source ? destination : { scene, row, col, uses: [] }, phrase, "one");
  }

  return { keys, colors, modes, pitches, destinations, createRun, keep };
})();
