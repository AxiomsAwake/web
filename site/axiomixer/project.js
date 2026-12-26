"use strict";

window.AxiomProject = (() => {
  const { BAR_COUNT, DEFAULT_BPM, MIN_BPM, MAX_BPM, tracks, byId, clips, starter, instruments, pitchedInstruments, classicalScore } = window.AxiomLoops;
  const sceneNames = ["Warmup", "Lift", "Peak", "Afterglow"];
  const MAX_SECTION_BARS = 16;
  const BASIC_TRACKS = tracks.filter(track => !track.extra).length;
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
  const starterScene = (index, bars = BAR_COUNT) => tracks.map((_, row) =>
    Array.from({ length: bars }, (_, bar) => {
      const clip = byId.get(recipes[index][row]?.[bar]);
      return clip && bar + clip.bars <= bars ? clip.id : null;
    }));
  const countClips = grid => grid.flat().filter(Boolean).length;
  const hasClips = grid => grid.some(lane => lane.some(Boolean));

  const resolveClip = (id, patterns) => Object.hasOwn(patterns ?? {}, id) ? patterns[id] : byId.get(id);

  // Project lanes store starts only. A null under a phrase is occupied during playback.
  function clipAt(lane, bar, patterns) {
    for (let start = bar; start >= 0; start -= 1) {
      const clip = resolveClip(lane[start], patterns);
      if (clip) return bar < start + clip.bars ? { clip, start } : null;
    }
    return null;
  }

  function placeClip(lane, bar, clip, movingFrom = null, patterns) {
    const end = bar + clip.bars;
    if (bar < 0) return { error: "Start the phrase within the section." };
    if (end > lane.length) return { error: `${clip.name} needs ${clip.bars} bars. Choose an earlier start.` };
    const next = [...lane];
    if (movingFrom !== null) next[movingFrom] = null;
    const replaced = [];
    for (const [start, id] of lane.entries()) {
      if (!id || start === movingFrom) continue;
      const existing = resolveClip(id, patterns);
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

  function resizeGrid(grid, bars, patterns) {
    if (!Number.isInteger(bars) || bars < 1 || bars > MAX_SECTION_BARS) {
      return { error: `Choose a section length from 1 to ${MAX_SECTION_BARS} bars.` };
    }
    for (const lane of grid) {
      for (const [start, id] of lane.entries()) {
        const clip = resolveClip(id, patterns);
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

  function normalizeGrid(grid, patterns, legacy) {
    if (!Array.isArray(grid) || (grid.length !== tracks.length && !(legacy && grid.length === BASIC_TRACKS))) {
      throw new Error("Invalid track count.");
    }
    const bars = grid[0]?.length;
    if (!Number.isInteger(bars) || bars < 1 || bars > MAX_SECTION_BARS) throw new Error("Invalid bar count.");
    return tracks.map((track, row) => {
      if (row >= grid.length) return Array(bars).fill(null);
      if (!Array.isArray(grid[row]) || grid[row].length !== bars) throw new Error("Invalid bar count.");
      let occupiedUntil = 0;
      return grid[row].map((id, start) => {
        if (id === null) return id;
        const clip = resolveClip(id, patterns);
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

  function normalizePattern(id, clip) {
    const { track, name, bars, seed, events } = clip ?? {};
    if (!/^[a-z][a-z0-9-]{0,39}$/.test(id) || byId.has(id) ||
        !tracks.some(lane => lane.id === track) || typeof name !== "string" || !name.trim() ||
        !Number.isInteger(bars) || bars < 1 || bars > 4 ||
        !Array.isArray(events) || !events.length || events.length > 256) {
      throw new Error("Invalid note pattern.");
    }
    return {
      id, track, name: name.trim().slice(0, 40), bars, seed: asNumber(seed, 1, 1000000, 41),
      events: events.map(({ voice, step, length, velocity, note }) => {
        if (!Object.hasOwn(instruments, voice) || !Number.isFinite(step) || step < 0 || step >= bars * 16 ||
            !Number.isFinite(length) || length <= 0 || step + length > bars * 16 + 0.001 ||
            !Number.isFinite(velocity) || velocity <= 0 || velocity > 1.5 ||
            (pitchedInstruments.includes(voice)
              ? !Number.isInteger(note) || note < 0 || note > 127 : note !== undefined)) {
          throw new Error("A note or hit is outside the pattern or has an invalid value.");
        }
        return note === undefined ? { voice, step, length, velocity } : { voice, step, length, velocity, note };
      }),
    };
  }

  function nextPatternId(project) {
    let serial = Object.keys(project.patterns).length + 1;
    while (Object.hasOwn(project.patterns, "pattern-" + serial)) serial++;
    return "pattern-" + serial;
  }

  function patternTarget(project, scene, row, bar) {
    const placement = clipAt(project.scenes[scene][row], bar, project.patterns);
    const source = placement?.clip;
    const col = placement?.start ?? bar;
    const uses = [];
    if (source) project.scenes.forEach((grid, index) => {
      grid[row].forEach((id, start) => {
        if (id === source.id) uses.push({ scene: index, col: start });
      });
    });
    return { scene, row, col, source, uses };
  }

  function editPattern(project, target, draft, scope) {
    const { scene, row, col, source, uses } = target;
    const changes = scope === "project" ? uses : scope === "scene"
      ? uses.filter(use => use.scene === scene) : [{ scene, col }];
    if (source && (source.bars !== draft.bars || !changes.length)) throw new Error("The original phrase must keep its length.");
    const linked = source && Object.hasOwn(project.patterns, source.id) && changes.length === uses.length;
    const id = linked ? source.id : nextPatternId(project);
    const clip = normalizePattern(id, { ...draft, track: tracks[row].id });
    const next = readProject(project);
    next.patterns[id] = clip;
    if (!source) {
      const result = placeClip(next.scenes[scene][row], col, clip, null, next.patterns);
      if (result.error) throw new Error(result.error);
      next.scenes[scene][row] = result.lane;
    } else {
      for (const use of changes) next.scenes[use.scene][row][use.col] = id;
    }
    next.selectedScene = scene;
    return readProject(next);
  }

  function createProject() {
    return { version: 4, ...mixSettings(), selectedScene: 0, chain: false,
      repeat: false, expanded: false, patterns: {}, sectionNames: [...sceneNames],
      scenes: sceneNames.map((_, index) => starterScene(index)) };
  }

  function readProject(saved) {
    if (saved?.version === 1) {
      return {
        ...createProject(), ...mixSettings(saved),
        scenes: [normalizeGrid(saved.grid, {}, true), ...sceneNames.slice(1).map(blankScene)],
      };
    }
    if (![2, 3, 4].includes(saved?.version) || !Array.isArray(saved.scenes) || saved.scenes.length !== sceneNames.length) {
      throw new Error("Unknown Axiomixer project format.");
    }
    const legacy = saved.version !== 4;
    const patterns = {};
    if (legacy) {
      for (const id of new Set(saved.scenes.flat(2))) {
        if (Object.hasOwn(classicalScore, id)) patterns[id] = normalizePattern(id, classicalScore[id]);
      }
    } else {
      const entries = Object.entries(saved.patterns ?? {});
      if (entries.length > 128) throw new Error("Too many note patterns.");
      for (const [id, clip] of entries) patterns[id] = normalizePattern(id, clip);
    }
    const scenes = saved.scenes.map(grid => normalizeGrid(grid, patterns, legacy));
    return {
      version: 4, ...mixSettings(saved),
      selectedScene: asNumber(saved.selectedScene, 0, sceneNames.length - 1, 0),
      chain: saved.chain === true,
      repeat: saved.repeat === true,
      expanded: saved.expanded === true || scenes.some(grid => hasClips(grid.slice(BASIC_TRACKS))),
      patterns,
      sectionNames: sceneNames.map((fallback, index) => {
        const value = saved.sectionNames?.[index];
        return typeof value === "string" ? value.trim().slice(0, 32) || fallback : fallback;
      }),
      scenes,
    };
  }

  function nextScene(scenes, current, wrap = true) {
    const end = wrap ? scenes.length : scenes.length - current - 1;
    for (let offset = 1; offset <= end; offset += 1) {
      const candidate = (current + offset) % scenes.length;
      if (hasClips(scenes[candidate])) return candidate;
    }
    return wrap ? current : null;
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
        const original = byId.get(id);
        if (!original) continue;
        const sameLength = available.filter(clip => clip.id !== id && clip.bars === original.bars);
        const unused = sameLength.filter(clip => !used.has(clip.id));
        const preferred = unused.filter(clip => clip.pack === pack);
        const pool = preferred.length ? preferred : unused;
        const candidates = pool.length ? pool : sameLength;
        const replacement = candidates[Math.floor(Math.random() * candidates.length)]?.id ?? id;
        swaps.set(id, replacement);
        used.add(replacement);
      }
      return lane.map(id => swaps.get(id) ?? id);
    });
  }

  return {
    sceneNames, MAX_SECTION_BARS, copyGrid, starterScene, countClips, hasClips, asNumber, createProject,
    nextPatternId, patternTarget, editPattern,
    readProject, nextScene, exportOrder, exportBars, remixGrid, resolveClip, normalizePattern, clipAt, placeClip, resizeGrid,
  };
})();
