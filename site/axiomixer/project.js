"use strict";

window.AxiomProject = (() => {
  const { BAR_COUNT, DEFAULT_BPM, MIN_BPM, MAX_BPM, tracks, byId, clips, starter } = window.AxiomLoops;
  const sceneNames = ["Warmup", "Lift", "Peak", "Afterglow"];
  const MAX_SECTION_BARS = 16;
  const recipes = [
    starter,
    [
      ["day-turn", null, "day-bounce", "day-bounce", "day-bounce", "day-bounce", "day-turn", null],
      ["day-wave", "day-wave", "day-bloom", "day-bloom", "day-bloom", "day-bloom", "day-wave", "day-bloom"],
      ["day-breathe", null, null, null, "day-window", "day-window", "day-horizon", "day-window"],
      [null, null, null, null, "day-longlight", null, null, null],
      ["day-chime", null, null, null, null, null, "after-comet", null],
    ],
    [
      ["subway-trains", null, "subway-track", "subway-bridge", "subway-trains", null, "subway-track", "subway-bridge"],
      ["subway-signal", null, "subway-coils", null, "subway-tunnel", "subway-tunnel", "subway-coils", null],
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
  const starterScene = (index, bars = BAR_COUNT) => recipes[index].map(lane =>
    Array.from({ length: bars }, (_, bar) => {
      const clip = byId.get(lane[bar]);
      return clip && bar + clip.bars <= bars ? clip.id : null;
    }));
  const countClips = grid => grid.flat().filter(Boolean).length;
  const hasClips = grid => grid.some(lane => lane.some(Boolean));

  // Project lanes store starts only. A null under a phrase is occupied during playback.
  function clipAt(lane, bar) {
    for (let start = bar; start >= 0; start -= 1) {
      const clip = byId.get(lane[start]);
      if (clip) return bar < start + clip.bars ? { clip, start } : null;
    }
    return null;
  }

  function placeClip(lane, bar, clip, movingFrom = null) {
    const end = bar + clip.bars;
    if (bar < 0) return { error: "Start the phrase within the section." };
    if (end > lane.length) return { error: `${clip.name} needs ${clip.bars} bars. Choose an earlier start.` };
    const next = [...lane];
    if (movingFrom !== null) next[movingFrom] = null;
    const replaced = [];
    for (const [start, id] of lane.entries()) {
      if (!id || start === movingFrom) continue;
      const existing = byId.get(id);
      const existingEnd = start + existing.bars;
      if (existingEnd <= bar || start >= end) continue;
      if (start < bar || existingEnd > end) {
        return { error: `This would cut ${existing.name}. Move or remove that phrase first.` };
      }
      replaced.push(existing);
      next[start] = null;
    }
    if (movingFrom !== null && replaced.length === 1 && replaced[0].bars === clip.bars) {
      const sourceEnd = movingFrom + clip.bars;
      if (sourceEnd <= bar || end <= movingFrom) next[movingFrom] = replaced[0].id;
    }
    next[bar] = clip.id;
    return { lane: next };
  }

  function resizeGrid(grid, bars) {
    if (!Number.isInteger(bars) || bars < 1 || bars > MAX_SECTION_BARS) {
      return { error: `Choose a section length from 1 to ${MAX_SECTION_BARS} bars.` };
    }
    for (const lane of grid) {
      for (const [start, id] of lane.entries()) {
        const clip = byId.get(id);
        if (clip && start + clip.bars > bars) {
          return { error: `Move or remove ${clip.name} before shortening this section.` };
        }
      }
    }
    return { grid: grid.map(lane => Array.from({ length: bars }, (_, bar) => lane[bar] ?? null)) };
  }

  function asNumber(input, min, max, fallback) {
    return typeof input === "number" && Number.isFinite(input)
      ? Math.max(min, Math.min(max, Math.round(input))) : fallback;
  }

  function normalizeGrid(grid) {
    if (!Array.isArray(grid) || grid.length !== tracks.length) throw new Error("Invalid track count.");
    const bars = grid[0]?.length;
    if (!Number.isInteger(bars) || bars < 1 || bars > MAX_SECTION_BARS) throw new Error("Invalid bar count.");
    return tracks.map((track, row) => {
      if (!Array.isArray(grid[row]) || grid[row].length !== bars) throw new Error("Invalid bar count.");
      let occupiedUntil = 0;
      return grid[row].map((id, start) => {
        if (id === null) return id;
        const clip = byId.get(id);
        if (clip?.track !== track.id) throw new Error("A clip in this project is unavailable.");
        if (start < occupiedUntil || start + clip.bars > bars) {
          throw new Error("A clip overlaps another clip or ends outside the scene.");
        }
        occupiedUntil = start + clip.bars;
        return id;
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
        pan: asNumber(saved?.lanes?.[index]?.pan, -100, 100, Math.round(tracks[index].pan * 100)),
        tone: asNumber(saved?.lanes?.[index]?.tone, 0, 100, 100),
        echo: asNumber(saved?.lanes?.[index]?.echo, 0, 100, 0),
        room: asNumber(saved?.lanes?.[index]?.room, 0, 100, 0),
      })),
    };
  }

  function createProject() {
    return { version: 3, ...mixSettings(), selectedScene: 0, chain: false,
      sectionNames: [...sceneNames], scenes: recipes.map(copyGrid) };
  }

  function readProject(saved) {
    if (saved?.version === 1) {
      return {
        version: 3, ...mixSettings(saved), selectedScene: 0, chain: false, sectionNames: [...sceneNames],
        scenes: [normalizeGrid(saved.grid), ...sceneNames.slice(1).map(blankScene)],
      };
    }
    if (![2, 3].includes(saved?.version) || !Array.isArray(saved.scenes) || saved.scenes.length !== sceneNames.length) {
      throw new Error("Unknown Axiomixer project format.");
    }
    return {
      version: 3, ...mixSettings(saved),
      selectedScene: asNumber(saved.selectedScene, 0, sceneNames.length - 1, 0),
      chain: saved.chain === true,
      sectionNames: sceneNames.map((fallback, index) => {
        const value = saved.sectionNames?.[index];
        return typeof value === "string" ? value.trim().slice(0, 32) || fallback : fallback;
      }),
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

  const exportBars = project => exportOrder(project).reduce((total, grid) => total + grid[0].length, 0);

  function remixGrid(grid, pack) {
    return grid.map((lane, row) => {
      const available = clips.filter(clip => clip.track === tracks[row].id);
      const used = new Set();
      const swaps = new Map();
      for (const id of new Set(lane.filter(Boolean))) {
        const sameLength = available.filter(clip => clip.id !== id && clip.bars === byId.get(id).bars);
        const unused = sameLength.filter(clip => !used.has(clip.id));
        const preferred = unused.filter(clip => clip.pack === pack);
        const pool = preferred.length ? preferred : unused;
        const candidates = pool.length ? pool : sameLength;
        const replacement = candidates[Math.floor(Math.random() * candidates.length)]?.id ?? id;
        swaps.set(id, replacement);
        used.add(replacement);
      }
      return lane.map(id => swaps.get(id) ?? null);
    });
  }

  return {
    sceneNames, MAX_SECTION_BARS, copyGrid, starterScene, countClips, hasClips, asNumber, createProject,
    readProject, nextScene, exportOrder, exportBars, remixGrid, clipAt, placeClip, resizeGrid,
  };
})();
