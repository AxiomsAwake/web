"use strict";

window.AxiomProject = (() => {
  const { BAR_COUNT, DEFAULT_BPM, MIN_BPM, MAX_BPM, tracks, byId, clips, starter } = window.AxiomLoops;
  const sceneNames = ["Warmup", "Lift", "Peak", "Afterglow"];
  const recipes = [
    starter,
    [
      ["day-skate", "day-skate", "day-bounce", "day-bounce", "day-bounce", "day-bounce", "day-skate", "day-bounce"],
      ["day-wave", "day-wave", "day-bloom", "day-bloom", "day-bloom", "day-bloom", "day-wave", "day-bloom"],
      ["day-window", "day-window", "day-horizon", "day-horizon", "day-window", "day-window", "day-horizon", "day-window"],
      [null, "day-dew", null, "day-sun", "day-dew", "day-dew", "day-sun", null],
      ["day-chime", null, null, null, null, null, null, "day-wind"],
    ],
    [
      ["subway-track", "subway-track", "subway-track", "subway-bridge", "subway-track", "subway-track", "subway-track", "subway-bridge"],
      ["subway-tunnel", "subway-tunnel", "subway-switch", "subway-switch", "subway-tunnel", "subway-tunnel", "subway-switch", "subway-switch"],
      ["subway-iron", "subway-iron", "subway-concrete", "subway-iron", "subway-iron", "subway-iron", "subway-concrete", "subway-iron"],
      ["subway-terminal", null, "subway-rail", "subway-terminal", "subway-terminal", "subway-rail", "subway-terminal", null],
      ["subway-brake", null, null, null, null, null, "subway-doors", "subway-doors"],
    ],
    [
      ["neon", "neon", "glass", "glass", "day-skate", "glass", null, null],
      ["day-wave", "day-wave", "low", "low", "day-wave", "day-wave", null, null],
      ["day-horizon", "day-horizon", "haze", "haze", "day-horizon", "day-window", "day-horizon", "haze"],
      ["violet", null, "day-sun", null, "violet", null, "day-sun", null],
      ["comet", null, "dust", "dust", null, "day-chime", null, "day-wind"],
    ],
  ];
  const copyGrid = grid => grid.map(lane => [...lane]);
  const blankScene = () => tracks.map(() => Array(BAR_COUNT).fill(null));
  const starterScene = index => copyGrid(recipes[index]);
  const countClips = grid => grid.flat().filter(Boolean).length;
  const hasClips = grid => grid.some(lane => lane.some(Boolean));

  function asNumber(input, min, max, fallback) {
    return typeof input === "number" && Number.isFinite(input)
      ? Math.max(min, Math.min(max, Math.round(input))) : fallback;
  }

  function normalizeGrid(grid) {
    if (!Array.isArray(grid) || grid.length !== tracks.length) throw new Error("Invalid track count.");
    return tracks.map((track, row) => {
      if (!Array.isArray(grid[row]) || grid[row].length !== BAR_COUNT) throw new Error("Invalid bar count.");
      return grid[row].map(id => {
        if (id === null || byId.get(id)?.track === track.id) return id;
        throw new Error("A clip in this project is unavailable.");
      });
    });
  }

  function mixSettings(saved) {
    return {
      bpm: asNumber(saved?.bpm, MIN_BPM, MAX_BPM, DEFAULT_BPM),
      volume: asNumber(saved?.volume, 0, 100, 82),
      lanes: tracks.map((_, index) => ({
        volume: asNumber(saved?.lanes?.[index]?.volume, 0, 100, 86),
        mute: saved?.lanes?.[index]?.mute === true,
        solo: saved?.lanes?.[index]?.solo === true,
      })),
    };
  }

  function createProject() {
    return { version: 2, ...mixSettings(), selectedScene: 0, chain: false, scenes: recipes.map(copyGrid) };
  }

  function readProject(saved) {
    if (saved?.version === 1) {
      return {
        version: 2, ...mixSettings(saved), selectedScene: 0, chain: false,
        scenes: [normalizeGrid(saved.grid), ...sceneNames.slice(1).map(blankScene)],
      };
    }
    if (saved?.version !== 2 || !Array.isArray(saved.scenes) || saved.scenes.length !== sceneNames.length) {
      throw new Error("Unknown Axiomixer project format.");
    }
    return {
      version: 2, ...mixSettings(saved),
      selectedScene: asNumber(saved.selectedScene, 0, sceneNames.length - 1, 0),
      chain: saved.chain === true,
      scenes: saved.scenes.map(normalizeGrid),
    };
  }

  function nextScene(scenes, current) {
    for (let offset = 1; offset < scenes.length; offset += 1) {
      const candidate = (current + offset) % scenes.length;
      if (hasClips(scenes[candidate])) return candidate;
    }
    return current;
  }

  function exportOrder(project) {
    return project.chain ? project.scenes.filter(hasClips) : [project.scenes[project.selectedScene]];
  }

  function remixGrid(grid, pack) {
    return grid.map((lane, row) => {
      const available = clips.filter(clip => clip.track === tracks[row].id);
      const used = new Set();
      const swaps = new Map();
      for (const id of new Set(lane.filter(Boolean))) {
        const unused = available.filter(clip => clip.id !== id && !used.has(clip.id));
        const preferred = unused.filter(clip => clip.pack === pack);
        const pool = preferred.length ? preferred : unused;
        const candidates = pool.length ? pool : available.filter(clip => clip.id !== id);
        const replacement = candidates[Math.floor(Math.random() * candidates.length)].id;
        swaps.set(id, replacement);
        used.add(replacement);
      }
      return lane.map(id => swaps.get(id) ?? null);
    });
  }

  return {
    sceneNames, copyGrid, starterScene, countClips, hasClips, asNumber, createProject,
    readProject, nextScene, exportOrder, remixGrid,
  };
})();
