"use strict";

(() => {
  const { MIN_BPM, MAX_BPM, tracks, packs, clips, instruments, pitchedInstruments } = window.AxiomLoops;
  const {
    sceneNames, copyGrid, starterScene, countClips, hasClips, asNumber,
    createProject, readProject, nextScene, exportOrder, exportBars, remixGrid, clipAt, placeClip, resizeGrid, resolveClip, normalizePattern,
  } = window.AxiomProject;
  const { createPlayer, exportMix, waveform } = window.AxiomAudio;
  const key = "axiomixer.project.v4";
  const previousKeys = ["axiomixer.project.v3", "axiomixer.project.v2", "axiomixer.project.v1"];
  const $ = id => document.getElementById(id);
  const icons = {
    play: "M6 3.5 14 8l-8 4.5z", pause: "M6 4v8m4-8v8", stop: "M5 5h6v6H5z",
    help: "M8 1.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zm-1.7 4.5a1.7 1.7 0 1 1 2.6 1.44c-.65.38-.9.65-.9 1.26m0 2h.01",
    volume: "M2 6h3l3-2.5v9L5 10H2zm8.4-.9a3.9 3.9 0 0 1 0 5.8m1.9-7.6a6.5 6.5 0 0 1 0 9.4",
    download: "M8 2.5v7m-2.5-2.2L8 10l2.5-2.7M3 10v3h10v-3",
    undo: "M6.5 3.5 3 7l3.5 3.5M3 7h6a3.5 3.5 0 0 1 1.5 6.65",
    redo: "M9.5 3.5 13 7l-3.5 3.5M13 7H7a3.5 3.5 0 0 0-1.5 6.65",
    shuffle: "M2 4h2c3.4 0 4.1 8 7 8h3m-2-2 2 2-2 2M2 12h2c1 0 1.7-.6 2.3-1.6m2.4-4.8C9.4 4.5 10 4 11 4h3m-2-2 2 2-2 2",
    chain: "M6 10l4-4m-5.5 2-1.8 1.8a2.75 2.75 0 0 0 3.9 3.9l1.8-1.8m-.9-7.4 1.8-1.8a2.75 2.75 0 0 1 3.9 3.9l-1.8 1.8",
    folder: "M2 4h4l1.2 1.5H14v7.3H2z",
    trash: "M3 4.5h10m-7-2h4m1.5 2-.55 8.5h-5.9L4.5 4.5m2.1 2v4.5m2.8-4.5v4.5",
    layers: "m8 2 5.5 3.25L8 8.5 2.5 5.25 8 2zm5.5 6L8 11.25 2.5 8M13.5 10.8 8 14.05 2.5 10.8",
    close: "m4.5 4.5 7 7m0-7-7 7",
    repeat: "M11.5 2.6 14 5l-2.5 2.4M2 7V6a1 1 0 0 1 1-1h10m-8.5 8.4L2 11l2.5-2.4M14 9v1a1 1 0 0 1-1 1H3",
    grip: "M6 4h.01m4 0h.01M6 8h.01m4 0h.01M6 12h.01m4 0h.01",
    drums: "M2.5 6.5h11v5h-11zm0 0 3-4m3 4 4-4m-8 9v2m7-2v2M5.5 9h5",
    bass: "M2.5 8c1.8 0 1.8-4 3.6-4s1.8 8 3.7 8 1.8-4 3.7-4",
    chords: "M2.5 4.5h11v7h-11zm3.5 0v7m4-7v7M4 4.5v4m8-4v4",
    lead: "M2.5 10.5h2.2v-3h2.2v-3h2.2v3h2.2v3h2.2",
    fx: "M8 2.5v11m-5.5-5.5h11m-9.3-3.8 7.6 7.6m0-7.6-7.6 7.6",
  };
  const iconMasks = new Map();

  function setIcon(element, name) {
    if (!iconMasks.has(name)) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 32;
      const pen = canvas.getContext("2d");
      pen.scale(2, 2);
      pen.lineWidth = 1.4;
      pen.lineJoin = pen.lineCap = "round";
      const path = new Path2D(icons[name]);
      if (["play", "stop"].includes(name)) pen.fill(path);
      else pen.stroke(path);
      iconMasks.set(name, `url("${canvas.toDataURL()}")`);
    }
    element.dataset.icon = name;
    element.style.setProperty("--icon-mask", iconMasks.get(name));
  }

  function button(className, name, label, icon) {
    const element = document.createElement("button");
    element.type = "button";
    element.className = className;
    if (name) element.textContent = name;
    if (label) element.setAttribute("aria-label", label);
    if (icon) setIcon(element, icon);
    return element;
  }

  function span(className, content) {
    const element = document.createElement("span");
    element.className = className;
    if (content) element.textContent = content;
    return element;
  }

  function loadProject() {
    try {
      const saved = [key, ...previousKeys].map(storageKey => localStorage.getItem(storageKey)).find(Boolean);
      if (saved) return readProject(JSON.parse(saved));
    } catch {}
    return createProject();
  }

  let project = loadProject();
  const getClip = id => resolveClip(id, project.patterns);
  const placementAt = (lane, bar) => clipAt(lane, bar, project.patterns);
  const currentGrid = () => project.scenes[project.selectedScene];
  const clipGroups = tracks.map(track => clips.filter(clip => clip.track === track.id));
  const discoveryOrder = Array.from({ length: Math.max(...clipGroups.map(group => group.length)) },
    (_, index) => clipGroups.map(group => group[index]).filter(Boolean)).flat();
  const undoStack = [];
  const redoStack = [];
  const waves = new WeakMap();
  const headers = [];
  const cells = [];
  const channelControls = [];
  const scenePads = [];
  let filter = "all";
  let pack = "all";
  let length = 0;
  let picked = null;
  let moveSource = null;
  let selected = null;
  let drag = null;
  let dropSlots = [];
  let previewing = null;
  let starting = false;
  let currentBar = -1;
  let renderedPlayback = "";
  let levelShown = 0;
  let finished = false;
  let mixerView;

  const player = createPlayer(() => project, () => {
    previewing = null;
    updateSounds();
  }, () => {
    finished = true;
    say(project.chain ? "Song finished." : "Section finished.");
  });

  function save() {
    try { localStorage.setItem(key, JSON.stringify(project)); } catch {}
  }

  function say(message) {
    if ($("status").textContent !== message) $("status").textContent = message;
  }

  function acted(type, detail = {}) {
    document.dispatchEvent(new CustomEvent("axiomixer:action", { detail: { type, ...detail } }));
  }

  function waveCanvas(clip) {
    const bins = 48;
    if (!waves.has(clip)) waves.set(clip, waveform(clip, bins * clip.bars));
    const peaks = waves.get(clip);
    const canvas = document.createElement("canvas");
    canvas.width = 192;
    canvas.height = 42;
    canvas.className = "wave";
    canvas.setAttribute("aria-hidden", "true");
    const context = canvas.getContext("2d");
    context.fillStyle = tracks.find(track => track.id === clip.track).color;
    const spacing = canvas.width / peaks.length;
    for (const [index, peak] of peaks.entries()) {
      const height = peak * canvas.height / 100;
      context.fillRect((index + 0.125) * spacing, (canvas.height - height) / 2, spacing * 0.625, height);
    }
    return canvas;
  }

  function renderFilters() {
    $("filters").replaceChildren();
    for (const { id, name } of [{ id: "all", name: "All" }, ...tracks.filter((_, row) => clipGroups[row].length)]) {
      const tab = button("filter", name);
      tab.dataset.filter = id;
      tab.setAttribute("aria-pressed", String(id === filter));
      tab.addEventListener("click", () => {
        filter = id;
        document.querySelectorAll(".filter").forEach(item =>
          item.setAttribute("aria-pressed", String(item.dataset.filter === filter)));
        renderSounds();
      });
      $("filters").append(tab);
    }
  }

  function pickClip(clip, fromKeyboard) {
    moveSource = null;
    picked = picked === clip.id ? null : clip.id;
    selected = null;
    updateSounds();
    updateGrid();
    if (picked) {
      const row = tracks.findIndex(track => track.id === clip.track);
      const spanLabel = clip.bars > 1 ? ` (${clip.bars} bars)` : "";
      say(`Choose a start in ${tracks[row].name} for ${clip.name}${spanLabel}.`);
      if (fromKeyboard) {
        cells[row][0].control.focus();
      } else if (window.matchMedia("(max-width: 760px)").matches) {
        cells[row][0].slot.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    } else {
      say("Drop loops into their matching tracks.");
    }
  }

  async function togglePreview(clip) {
    if (previewing === clip.id) {
      player.stopPreview();
      return;
    }
    player.stopPreview();
    previewing = clip.id;
    updateSounds();
    try {
      await player.preview(clip);
      if (previewing === clip.id) acted("preview", { track: clip.track, clipId: clip.id });
    } catch (error) {
      console.error(error);
      previewing = null;
      updateSounds();
      say("Couldn't preview audio in this browser.");
    }
  }

  function beginDrag(event, info) {
    drag = info;
    event.dataTransfer.effectAllowed = Number.isInteger(info.row) ? "copyMove" : "copy";
    event.dataTransfer.setData("text/plain", getClip(info.id).name);
    updateTargeting();
  }

  function endDrag() {
    showDrop([]);
    drag = null;
    updateTargeting();
  }

  function showDrop(slots) {
    for (const slot of dropSlots) slot.classList.remove("drop-target");
    dropSlots = slots;
    for (const slot of dropSlots) slot.classList.add("drop-target");
  }

  function renderSounds() {
    const shown = discoveryOrder.filter(clip =>
      (filter === "all" || clip.track === filter) && (pack === "all" || clip.pack === pack) &&
      (length === 0 || clip.bars === length));
    $("loop-count").textContent = `${shown.length} loops`;
    $("sounds").replaceChildren();
    for (const clip of shown) {
      const track = tracks.find(item => item.id === clip.track);
      const card = document.createElement("li");
      card.className = "sound";
      card.style.setProperty("--track", track.color);
      card.dataset.id = clip.id;
      card.draggable = true;
      card.addEventListener("dragstart", event => beginDrag(event, { id: clip.id }));
      card.addEventListener("dragend", endDrag);

      const preview = button("preview icon-button", null, `Preview ${clip.name}`, "play");
      preview.addEventListener("click", () => togglePreview(clip));
      const choose = button("pick", null, `Pick ${clip.name}, ${track.name}`);
      choose.append(span("sound-name", clip.name),
        span("sound-detail", clip.bars > 1 ? `${clip.bars} bars · ${clip.detail}` : clip.detail));
      choose.addEventListener("click", event => pickClip(clip, event.detail === 0));
      const grip = span("sound-grip");
      setIcon(grip, "grip");
      card.append(preview, choose, waveCanvas(clip), grip);
      $("sounds").append(card);
    }
    if (shown.length === 0) {
      const empty = document.createElement("li");
      empty.className = "empty-sounds";
      empty.textContent = "No sounds match these filters.";
      $("sounds").append(empty);
    }
    updateSounds();
  }

  function updateSounds() {
    for (const card of $("sounds").children) {
      const { id } = card.dataset;
      if (!id) continue;
      const active = previewing === id;
      const preview = card.querySelector(".preview");
      card.classList.toggle("picked", picked === id);
      preview.setAttribute("aria-label", `${active ? "Stop preview of" : "Preview"} ${getClip(id).name}`);
      preview.setAttribute("aria-pressed", String(active));
      if (preview.dataset.icon !== (active ? "pause" : "play")) setIcon(preview, active ? "pause" : "play");
      card.querySelector(".pick").setAttribute("aria-pressed", String(picked === id));
    }
  }

  function renderScenes() {
    for (const index of sceneNames.keys()) {
      const code = String.fromCharCode(65 + index);
      const control = button("scene");
      const name = span("scene-name");
      const label = span("scene-title");
      label.append(span("scene-code", code), name);
      const activity = span("scene-activity");
      activity.setAttribute("aria-hidden", "true");
      const length = span("scene-length");
      const state = span("scene-state");
      state.setAttribute("aria-hidden", "true");
      control.setAttribute("aria-keyshortcuts", String(index + 1));
      control.append(label, activity, length, state);
      control.addEventListener("click", () => selectScene(index));
      scenePads.push({ control, activity, length, state, code, name });
      $("scenes").append(control);
    }
  }

  function renderSceneState() {
    for (const [index, { control, activity, length, code, name }] of scenePads.entries()) {
      const grid = project.scenes[index];
      const bars = grid[0].length;
      const title = project.sectionNames[index];
      name.textContent = title;
      control.setAttribute("aria-label", `Scene ${code}: ${title}`);
      length.textContent = `${bars} ${bars === 1 ? "bar" : "bars"}`;
      if (activity.childElementCount !== bars) {
        activity.style.setProperty("--bars", bars);
        activity.replaceChildren(...Array.from({ length: bars }, () => document.createElement("i")));
      }
      control.setAttribute("aria-pressed", String(index === project.selectedScene));
      const count = countClips(grid);
      control.title = count === 0 ? "Empty scene" : `${count} clips · Key ${index + 1}`;
      for (const [bar, block] of [...activity.children].entries()) {
        const layers = grid.filter(track => placementAt(track, bar)).length;
        block.style.setProperty("--layers", layers);
      }
    }
    $("chain").setAttribute("aria-pressed", String(project.chain));
    $("repeat").setAttribute("aria-pressed", String(project.repeat));
    document.querySelector(".loop-status").textContent =
      (project.chain ? "Song" : "Scene") + (project.repeat ? " loops" : " plays once");
  }

  function selectScene(index, launch = true) {
    if (moveSource) {
      moveSource = null;
      picked = null;
      updateSounds();
    }
    finished = false;
    project.selectedScene = index;
    selected = null;
    endDrag();
    const changing = player.position().scene !== index || player.queued !== null;
    if (player.running && launch && changing) {
      player.launch(index);
      say(`${project.sectionNames[index]} queued for the next available bar.`);
    } else {
      if (!player.running) player.cue(index);
      say(`${project.sectionNames[index]} ready to edit.`);
    }
    save();
    updateGrid();
    drawTransport();
    if (launch) acted("cue", { scene: index });
  }

  function remember(entry) {
    undoStack.push(entry);
    if (undoStack.length > 40) undoStack.shift();
    redoStack.length = 0;
  }

  function mutateGrid(change, message) {
    const before = currentGrid();
    const after = copyGrid(before);
    change(after);
    if (after.every((lane, row) => lane.length === before[row].length &&
      lane.every((id, col) => id === before[row][col]))) return false;
    remember({ scene: project.selectedScene, before, after });
    project.scenes[project.selectedScene] = after;
    if (moveSource) {
      moveSource = null;
      picked = null;
      updateSounds();
    }
    save();
    updateGrid();
    say(message);
    return true;
  }

  function place(row, col, clipId, source, copy) {
    const clip = getClip(clipId);
    if (clip.track !== tracks[row].id) {
      say(`${clip.name} belongs on the ${tracks.find(track => track.id === clip.track).name} track.`);
      return;
    }
    if (source?.row === row && source.col === col) return;
    const moving = source && !copy;
    const result = placeClip(currentGrid()[row], col, clip, moving ? source.col : null, project.patterns);
    if (result.error) {
      say(result.error);
      return;
    }
    picked = null;
    moveSource = null;
    selected = { row, col };
    const bars = clip.bars > 1 ? `bars ${col + 1}–${col + clip.bars}` : `bar ${col + 1}`;
    const changed = mutateGrid(grid => { grid[row] = result.lane; },
      `${clip.name} ${moving ? "moved to" : "placed in"} ${bars}.`);
    updateSounds();
    updateTargeting();
    if (!drag) cells[row][col].control.focus({ preventScroll: true });
    if (changed) acted("place", { track: clip.track, clipId, scene: project.selectedScene, bar: col });
  }

  function remove(row, col) {
    const placement = placementAt(currentGrid()[row], col);
    if (!placement) return;
    selected = null;
    mutateGrid(grid => { grid[row][placement.start] = null; }, `Removed ${placement.clip.name}.`);
    cells[row][col].control.focus({ preventScroll: true });
  }

  function selectCell(row, col) {
    if (picked) {
      place(row, col, picked, moveSource);
      return;
    }
    const placement = placementAt(currentGrid()[row], col);
    selected = { row, col: placement?.start ?? col };
    updateTargeting();
    say(placement ? `Selected ${placement.clip.name}.` : "Choose a loop from the library to fill this bar.");
  }

  function gridKeys(event, row, start, width = 1) {
    const target = {
      ArrowLeft: [row, start - 1], ArrowRight: [row, start + width],
      ArrowUp: [row - 1, start], ArrowDown: [row + 1, start],
    }[event.key];
    if (target) {
      event.preventDefault();
      cells[target[0]]?.[target[1]]?.control.focus();
    }
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      event.stopPropagation();
      remove(row, start);
    }
  }

  function columnAt(row, x) {
    const lane = cells[row];
    const index = lane.findIndex(({ slot }) => x <= slot.getBoundingClientRect().right + 2.5);
    return index < 0 ? lane.length - 1 : index;
  }

  function bindLaneDrag(lane, row) {
    lane.addEventListener("dragover", event => {
      const clip = getClip(drag?.id);
      if (!clip || clip.track !== tracks[row].id || event.target.closest(".track-label")) return;
      event.preventDefault();
      const copy = !Number.isInteger(drag.row) || event.ctrlKey || event.metaKey;
      const col = columnAt(row, event.clientX) - (drag.grab ?? 0);
      const result = placeClip(currentGrid()[row], col, clip, copy ? null : drag.col, project.patterns);
      event.dataTransfer.dropEffect = result.error ? "none" : copy ? "copy" : "move";
      showDrop(result.error ? [] : cells[row].slice(col, col + clip.bars).map(item => item.slot));
      if (result.error) say(result.error);
    });
    lane.addEventListener("dragleave", event => {
      if (!lane.contains(event.relatedTarget)) showDrop([]);
    });
    lane.addEventListener("drop", event => {
      if (!drag || event.target.closest(".track-label")) return;
      event.preventDefault();
      const col = columnAt(row, event.clientX) - (drag.grab ?? 0);
      const source = Number.isInteger(drag.row) ? drag : null;
      place(row, col, drag.id, source, event.ctrlKey || event.metaKey);
      endDrag();
    });
  }

  function addSlot(lane, row, col) {
    const slot = document.createElement("div");
    slot.className = "slot";
    slot.style.gridColumn = col + 2;
    const cell = button("cell", null, `${tracks[row].name}, bar ${col + 1}, empty`);
    cell.append(span("empty-dot"));
    cell.addEventListener("click", () => selectCell(row, col));
    cell.addEventListener("keydown", event => gridKeys(event, row, col));
    slot.append(cell);
    lane.append(slot);
    return { slot, cell, control: cell };
  }

  function createClipBlock(row, col, clip) {
    const block = document.createElement("div");
    block.className = "clip-block";
    block.style.gridColumn = `${col + 2} / span ${clip.bars}`;
    block.dataset.start = col;
    block.dataset.bars = clip.bars;
    const range = clip.bars === 1 ? `bar ${col + 1}` : `bars ${col + 1}–${col + clip.bars}`;
    const control = button("cell clip", null, `${tracks[row].name}, ${range}, ${clip.name}`);
    control.draggable = true;
    control.append(span("clip-name", clip.name), waveCanvas(clip));
    if (clip.bars > 1) control.append(span("clip-length", `${clip.bars} bars`));
    control.addEventListener("click", event => selectCell(row, event.detail ? columnAt(row, event.clientX) : col));
    control.addEventListener("keydown", event => gridKeys(event, row, col, clip.bars));
    control.addEventListener("dragstart", event => {
      beginDrag(event, { id: clip.id, row, col, grab: Math.max(0, columnAt(row, event.clientX) - col) });
    });
    const removeButton = button("clip-remove", null, `Remove ${clip.name}`, "close");
    removeButton.tabIndex = -1;
    removeButton.addEventListener("click", () => remove(row, col));
    block.append(control, removeButton);
    return { block, control };
  }

  function renderLane(row, grid) {
    const entry = channelControls[row];
    const signature = grid.join(",");
    if (entry.signature === signature) return;
    entry.signature = signature;
    for (const block of entry.blocks) block.remove();
    entry.blocks = [];
    for (const item of cells[row]) {
      item.cell.hidden = false;
      item.control = item.cell;
      item.block = null;
    }
    for (const [col, id] of grid.entries()) {
      const clip = getClip(id);
      if (!clip) continue;
      const { block, control } = createClipBlock(row, col, clip);
      for (const item of cells[row].slice(col, col + clip.bars)) {
        item.cell.hidden = true;
        item.control = control;
        item.block = block;
      }
      if (currentBar >= col && currentBar < col + clip.bars) block.classList.add("current");
      entry.blocks.push(block);
      cells[row][col].slot.after(block);
    }
  }

  function renderTimeline(bars) {
    headers.length = 0;
    cells.length = 0;
    channelControls.length = 0;
    currentBar = -1;
    const board = document.createElement("div");
    board.className = "board";
    board.style.setProperty("--bars", bars);
    const ruler = document.createElement("div");
    ruler.className = "ruler grid-row";
    ruler.append(span("track-head", "Tracks / bars"));
    for (let bar = 0; bar < bars; bar += 1) {
      const header = button("bar", String(bar + 1).padStart(2, "0"), `Cue bar ${bar + 1}`);
      header.addEventListener("click", async () => {
        finished = false;
        const wasPlaying = player.running;
        player.cue(project.selectedScene, bar);
        if (wasPlaying) await start();
        else drawTransport();
        say(`Cued bar ${bar + 1}.`);
        acted("bar-cue", { scene: project.selectedScene, bar });
      });
      headers.push(header);
      ruler.append(header);
    }
    board.append(ruler);

    for (const [row, track] of tracks.entries()) {
      const lane = document.createElement("div");
      lane.className = "lane grid-row";
      lane.style.setProperty("--track", track.color);
      bindLaneDrag(lane, row);
      const label = document.createElement("div");
      label.className = "track-label";
      const name = span("track-name", track.name);
      const icon = span("track-icon");
      icon.setAttribute("aria-hidden", "true");
      setIcon(icon, track.icon);
      name.prepend(icon);
      const actions = document.createElement("div");
      actions.className = "lane-actions";
      for (const [text, field, labelText] of [["M", "mute", "Mute"], ["S", "solo", "Solo"]]) {
        const control = button("lane-button", text, `${labelText} ${track.name}`);
        control.title = `${labelText} ${track.name}`;
        control.addEventListener("click", () => {
          changeMix(row, field, !project.lanes[row][field]);
          say(`${labelText} ${project.lanes[row][field] ? "on" : "off"} for ${track.name}.`);
        });
        actions.append(control);
      }
      const fader = document.createElement("input");
      fader.type = "range";
      fader.className = "fader";
      fader.min = "0";
      fader.max = "100";
      fader.value = project.lanes[row].volume;
      fader.setAttribute("aria-label", `${track.name} volume`);
      fader.addEventListener("input", () => changeMix(row, "volume", Number(fader.value)));
      actions.append(fader);
      label.append(name, actions);
      lane.append(label);
      channelControls.push({ lane, mute: actions.children[0], solo: actions.children[1], fader, blocks: [] });
      cells.push(Array.from({ length: bars }, (_, col) => addSlot(lane, row, col)));
      board.append(lane);
    }
    $("timeline").replaceChildren(board);
    updateChannels();
  }

  function updateGrid() {
    const grid = currentGrid();
    const bars = grid[0].length;
    if (headers.length !== bars) renderTimeline(bars);
    const count = countClips(grid);
    grid.forEach((lane, row) => {
      channelControls[row].lane.hidden = tracks[row].extra === true && !project.expanded;
      if (!channelControls[row].lane.hidden) renderLane(row, lane);
    });
    $("add-tracks").hidden = project.expanded;
    $("section-bars").value = bars;
    $("clip-count").textContent = `${bars} ${bars === 1 ? "bar" : "bars"} · ${count} ${count === 1 ? "clip" : "clips"}`;
    $("undo").disabled = undoStack.length === 0;
    $("redo").disabled = redoStack.length === 0;
    $("clear").disabled = count === 0;
    $("remix").disabled = count === 0;
    const order = exportOrder(project);
    $("export").disabled = !order.some(hasClips) || $("export").dataset.busy === "true";
    $("export").title = project.chain ? `Export the ${exportBars(project)}-bar scene chain` : "Export this scene";
    renderSceneState();
    updateTargeting();
  }

  function updateTargeting() {
    const target = getClip(drag?.id ?? picked);
    $("move-clip").hidden = !moveSource && (Boolean(picked) || !selected ||
      !placementAt(currentGrid()[selected.row], selected.col));
    const existing = selected && placementAt(currentGrid()[selected.row], selected.col);
    const editor = $("note-pattern");
    editor.hidden = !selected || Boolean(picked) || Boolean(existing && !Object.hasOwn(project.patterns, existing.clip.id));
    editor.textContent = existing ? "Edit notes" : "New pattern";
    $("move-clip").textContent = moveSource ? "Cancel move" : "Move clip";
    for (const [row, lane] of cells.entries()) {
      const matching = target?.track === tracks[row].id;
      channelControls[row].lane.classList.toggle("matching", matching);
      const selectedControl = selected?.row === row ? lane[selected.col]?.control : null;
      for (const control of new Set(lane.map(item => item.control))) {
        control.setAttribute("aria-pressed", String(control === selectedControl));
      }
    }
  }

  function updateChannels() {
    const soloing = project.lanes.some(lane => lane.solo);
    for (const [row, controls] of channelControls.entries()) {
      const { mute, solo } = project.lanes[row];
      controls.mute.setAttribute("aria-pressed", String(mute));
      controls.solo.setAttribute("aria-pressed", String(solo));
      controls.fader.value = project.lanes[row].volume;
      controls.lane.classList.toggle("inaudible", mute || (soloing && !solo));
    }
    mixerView?.refresh();
  }

  function mixChanged() {
    save();
    player.updateMix();
    updateChannels();
  }

  function changeMix(row, field, value) {
    if (project.lanes[row][field] === value) return;
    project.lanes[row][field] = value;
    mixChanged();
    const detail = { track: tracks[row].id, field, value };
    if (field === "mute") acted("mute", detail);
    if (["tone", "echo", "room"].includes(field)) acted("effect", detail);
  }

  async function start() {
    if (starting) return;
    starting = true;
    try {
      await player.play();
      if (player.running) acted("play", { scene: player.position().scene });
    }
    catch (error) {
      console.error(error);
      say("Couldn't start audio in this browser.");
    } finally {
      starting = false;
      drawTransport();
    }
  }

  function drawTransport() {
    const { scene, bar, progress } = player.position();
    const playing = player.running;
    const queued = player.queued;
    if (playing && project.chain && queued === null && scene !== project.selectedScene) {
      project.selectedScene = scene;
      selected = null;
      endDrag();
      updateGrid();
      $("timeline").scrollLeft = 0;
      save();
    }
    const beat = Math.floor(progress * 4) + 1;
    const position = `${String(bar + 1).padStart(2, "0")}.${beat}`;
    if ($("position").value !== position) $("position").value = position;
    const highlightedBar = scene === project.selectedScene && headers[bar] ? bar : -1;
    if (currentBar !== highlightedBar) {
      for (const header of headers) header.classList.remove("current");
      for (const lane of cells) {
        lane[currentBar]?.slot.classList.remove("current");
        lane[currentBar]?.block?.classList.remove("current");
        lane[highlightedBar]?.slot.classList.add("current");
        lane[highlightedBar]?.block?.classList.add("current");
      }
      if (highlightedBar >= 0) {
        const header = headers[highlightedBar];
        header.classList.add("current");
        if (playing) {
          const timeline = $("timeline");
          const viewport = timeline.getBoundingClientRect();
          const barBox = header.getBoundingClientRect();
          const left = viewport.left + headers[0].previousElementSibling.getBoundingClientRect().width;
          if (barBox.right > viewport.right) timeline.scrollLeft += barBox.right - viewport.right + 6;
          else if (barBox.left < left) timeline.scrollLeft += barBox.left - left - 6;
        }
      }
      currentBar = highlightedBar;
    }
    if (highlightedBar >= 0) headers[highlightedBar].style.setProperty("--progress", player.running ? progress : 0);
    const playback = `${playing ? scene : -1}/${queued}`;
    if (playback !== renderedPlayback) {
      for (const [index, { control, state }] of scenePads.entries()) {
        const active = playing && index === scene;
        const pending = queued === index;
        control.classList.toggle("playing", active);
        control.classList.toggle("queued", pending);
        control.setAttribute("aria-current", String(active));
        state.textContent = pending ? "Queued" : active ? "Playing" : "";
      }
      renderedPlayback = playback;
    }
    const icon = playing ? "pause" : "play";
    if ($("play").dataset.icon !== icon) {
      setIcon($("play"), icon);
      $("play").textContent = playing ? "Pause" : "Play mix";
    }
    levelShown = Math.max(player.level(), levelShown * 0.87);
    for (const [i, segment] of [...$("level").children].entries()) {
      segment.classList.toggle("lit", levelShown * 12 > i + 0.65);
    }
    mixerView?.draw();
  }

  function togglePlay() {
    if (player.running || starting) {
      player.pause();
      drawTransport();
      return;
    }
    if (finished) {
      const first = project.chain ? project.scenes.findIndex(hasClips) : project.selectedScene;
      player.cue(first < 0 ? project.selectedScene : first);
      finished = false;
    }
    const { scene } = player.position();
    if (!hasClips(project.scenes[scene])) {
      const startScene = project.chain ? nextScene(project.scenes, scene) : scene;
      if (!hasClips(project.scenes[startScene])) {
        say("Add a loop before playing your mix.");
        return;
      }
      player.cue(startScene);
    }
    void start();
  }

  function setTempo(input) {
    project.bpm = asNumber(input, MIN_BPM, MAX_BPM, project.bpm);
    $("bpm").value = project.bpm;
    mixChanged();
  }

  function useHistory(from, to, direction) {
    const entry = from.pop();
    if (!entry) return;
    to.push(entry);
    selected = null;
    picked = null;
    moveSource = null;
    if (entry.scene === undefined) {
      applyProject(readProject(entry[direction]));
    } else {
      project.scenes[entry.scene] = entry[direction];
      if (entry.scene !== project.selectedScene) selectScene(entry.scene, false);
    }
    save();
    updateGrid();
    updateSounds();
    say(direction === "before" ? "Last edit undone." : "Edit restored.");
  }

  function applyProject(next, persist = true) {
    project = next;
    finished = false;
    selected = null;
    picked = null;
    moveSource = null;
    endDrag();
    player.cue(project.selectedScene);
    player.stopPreview();
    $("bpm").value = project.bpm;
    $("volume").value = project.volume;
    if (persist) save();
    player.updateMix();
    renderTimeline(currentGrid()[0].length);
    updateGrid();
    drawTransport();
  }

  function openStudioProject(input, label) {
    const next = readProject(input);
    remember({ before: readProject(project), after: next });
    applyProject(next);
    say(`${label} opened. Undo to restore your last mix.`);
  }

  function resizeSection(bars) {
    const result = resizeGrid(currentGrid(), bars, project.patterns);
    if (result.error) {
      $("section-bars").value = currentGrid()[0].length;
      say(result.error);
      return;
    }
    selected = null;
    endDrag();
    if (mutateGrid(grid => result.grid.forEach((lane, row) => { grid[row] = lane; }),
      `${project.sectionNames[project.selectedScene]} is ${bars} ${bars === 1 ? "bar" : "bars"} long.`)) {
      drawTransport();
      acted("resize", { scene: project.selectedScene, bars });
    }
  }

  function download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  for (const element of document.querySelectorAll("[data-icon]")) setIcon(element, element.dataset.icon);
  $("play").addEventListener("click", togglePlay);
  $("stop").addEventListener("click", () => {
    finished = false;
    player.cue(project.selectedScene);
    player.stopPreview();
    drawTransport();
  });
  $("bpm-down").addEventListener("click", () => setTempo(project.bpm - 1));
  $("bpm-up").addEventListener("click", () => setTempo(project.bpm + 1));
  $("bpm").addEventListener("change", event => setTempo(event.target.valueAsNumber));
  $("section-bars").addEventListener("change", event => resizeSection(event.target.valueAsNumber));
  $("move-clip").addEventListener("click", () => {
    if (moveSource) {
      moveSource = null;
      picked = null;
      updateTargeting();
      say("Move cancelled.");
      return;
    }
    const { row, col } = selected;
    const { clip } = placementAt(currentGrid()[row], col);
    moveSource = { row, col };
    picked = clip.id;
    updateTargeting();
    say(`Choose a new starting bar for ${clip.name}.`);
    cells[row][col].control.focus({ preventScroll: true });
  });
  $("volume").addEventListener("input", event => {
    project.volume = Number(event.target.value);
    mixChanged();
  });
  const undo = () => useHistory(undoStack, redoStack, "before");
  const redo = () => useHistory(redoStack, undoStack, "after");
  $("undo").addEventListener("click", undo);
  $("redo").addEventListener("click", redo);
  $("remix").addEventListener("click", () => {
    const next = remixGrid(currentGrid(), pack);
    mutateGrid(grid => next.forEach((lane, row) => { grid[row] = lane; }), "Sounds remixed. Clip placement kept.");
  });
  $("clear").addEventListener("click", () => {
    selected = null;
    mutateGrid(grid => grid.forEach(lane => lane.fill(null)), "Arrangement cleared. Undo to get it back.");
  });
  $("demo").addEventListener("click", () => {
    selected = null;
    const next = starterScene(project.selectedScene, currentGrid()[0].length);
    mutateGrid(grid => next.forEach((lane, row) => { grid[row] = lane; }), "Starter mix loaded for this scene.");
  });
  $("chain").addEventListener("click", () => {
    project.chain = !project.chain;
    save();
    updateGrid();
    say(project.chain ? "Filled scenes play and export in order." : "Playback and export use the selected scene.");
  });
  $("repeat").addEventListener("click", () => {
    project.repeat = !project.repeat;
    save();
    renderSceneState();
    say(project.repeat ? "Repeat on." : "Repeat off.");
  });
  const patternDialog = $("pattern-dialog");
  const noteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  let editedPattern;
  let patternTarget;

  function patternInput() {
    const voice = $("pattern-sound").value;
    const events = $("pattern-events").value.trim().split(/\n/).filter(line => line.trim()).map(line => {
      const [at, duration, pitch, strength, instrument = voice, ...tail] = line.trim().split(/\s+/);
      const match = /^([A-G]#?)(-?\d)$/i.exec(pitch ?? "");
      const note = match
        ? (Number(match[2]) + 1) * 12 + noteNames.indexOf(match[1].toUpperCase())
        : Number(pitch);
      if (tail.length || (match && !noteNames.includes(match[1].toUpperCase()))) {
        throw new Error("Use a note such as C4 or F#4.");
      }
      const event = { voice: instrument, step: Number(at), length: Number(duration), velocity: Number(strength) };
      if (pitch !== "-" && pitch !== "–") event.note = note;
      return event;
    });
    return normalizePattern(editedPattern.id, {
      ...editedPattern, name: $("pattern-name").value, bars: Number($("pattern-bars").value), events,
    });
  }

  $("note-pattern").addEventListener("click", () => {
    const { row, col } = selected;
    const placement = placementAt(currentGrid()[row], col);
    const track = tracks[row].id;
    const hit = ["drums", "fx", "percussion"].includes(track);
    const defaultVoice = hit ? (track === "fx" ? "rise" : "kick") : (track === "bass" ? "sub" : "keys");
    let serial = Object.keys(project.patterns).length + 1;
    while (Object.hasOwn(project.patterns, `pattern-${serial}`)) serial += 1;
    editedPattern = placement?.clip ?? { id: `pattern-${serial}`, track, name: "New pattern", bars: 1, seed: 200 + serial,
      events: [{voice: defaultVoice, step: 0, length: 3, velocity: 0.8, ...(hit ? {} : {note: 60})}] };
    patternTarget = { row, col, scene: project.selectedScene, create: !placement };
    const voice = editedPattern.events[0].voice;
    const pitched = pitchedInstruments.includes(voice);
    const choices = Object.entries(instruments).filter(([id]) => pitchedInstruments.includes(id) === pitched);
    $("pattern-sound").replaceChildren(...choices.map(([id, label]) => new Option(label, id)));
    $("pattern-sound").value = voice;
    $("pattern-title").textContent = placement ? "Edit note pattern" : "New note pattern";
    $("pattern-name").value = editedPattern.name;
    $("pattern-bars").value = editedPattern.bars;
    $("pattern-bars").disabled = Boolean(placement);
    $("pattern-events").value = editedPattern.events.map(event => {
      const pitch = event.note === undefined ? "-" : noteNames[event.note % 12] + (Math.floor(event.note / 12) - 1);
      return [event.step, Number(event.length.toFixed(3)), pitch, Number(event.velocity.toFixed(3)),
        event.voice === voice ? "" : event.voice].join(" ").trimEnd();
    }).join("\n");
    $("pattern-status").textContent = "";
    patternDialog.showModal();
  });

  $("pattern-close").addEventListener("click", () => patternDialog.close());
  patternDialog.addEventListener("close", () => player.stopPreview());
  $("pattern-preview").addEventListener("click", async () => {
    try {
      const clip = patternInput();
      player.stopPreview();
      await player.preview(clip);
      $("pattern-status").textContent = "Previewing pattern.";
    } catch (error) {
      $("pattern-status").textContent = error.message;
    }
  });
  $("pattern-form").addEventListener("submit", event => {
    event.preventDefault();
    try {
      const clip = patternInput();
      const before = readProject(project);
      const next = { ...project, patterns: { ...project.patterns }, scenes: project.scenes.map(copyGrid) };
      next.patterns[clip.id] = clip;
      const { scene, row, col, create } = patternTarget;
      if (create) {
        const result = placeClip(next.scenes[scene][row], col, clip, null, next.patterns);
        if (result.error) throw new Error(result.error);
        next.scenes[scene][row] = result.lane;
      }
      next.selectedScene = scene;
      const after = readProject(next);
      remember({ before, after });
      patternDialog.close();
      applyProject(after);
      selected = { row, col };
      updateTargeting();
      cells[row][col].control.focus({ preventScroll: true });
      say(`${clip.name} saved. Copies in this project use these notes.`);
    } catch (error) {
      $("pattern-status").textContent = error.message;
    }
  });
  $("add-tracks").addEventListener("click", () => {
    const before = readProject(project);
    project.expanded = true;
    remember({ before, after: readProject(project) });
    save();
    updateChannels();
    updateGrid();
    say("Percussion, Texture, and Countermelody are ready.");
    $("timeline").focus({ preventScroll: true });
  });
  $("library-size").textContent = clips.length;
  for (const { id, name } of [{ id: "all", name: "All packs" }, ...packs]) {
    $("pack").add(new Option(name, id));
  }
  $("pack").addEventListener("change", event => {
    pack = event.target.value;
    renderSounds();
  });
  $("phrase-length").addEventListener("change", event => {
    length = Number(event.target.value);
    renderSounds();
  });
  $("export").addEventListener("click", async () => {
    const control = $("export");
    control.dataset.busy = "true";
    control.textContent = "Rendering…";
    updateGrid();
    try {
      const snapshot = readProject(project);
      const blob = await exportMix(snapshot);
      const section = snapshot.sectionNames[snapshot.selectedScene].toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const name = snapshot.chain ? "scene-chain" : section.replace(/^-|-$/g, "") || "section";
      download(blob, `axiomixer-${name}.wav`);
      say(`Exported ${exportBars(snapshot)} bars to WAV.`);
    } catch (error) {
      console.error(error);
      say("Couldn't export WAV in this browser.");
    } finally {
      control.textContent = "Export WAV";
      delete control.dataset.busy;
      updateGrid();
    }
  });
  $("help-button").addEventListener("click", () => $("help").showModal());
  $("project-button").addEventListener("click", () => {
    $("project-status").textContent = "";
    $("project-dialog").showModal();
  });
  $("save-project").addEventListener("click", () => {
    download(new Blob([JSON.stringify(project, null, 2)], { type: "application/json" }), "axiomixer-project.json");
    $("project-status").textContent = "Project file saved.";
  });
  $("open-project").addEventListener("click", () => $("project-file").click());
  $("project-file").addEventListener("change", async event => {
    const [file] = event.target.files;
    event.target.value = "";
    if (!file) return;
    try {
      if (file.size > 256000) throw new Error("Project file is too large.");
      openStudioProject(JSON.parse(await file.text()), "Project");
      $("project-dialog").close();
    } catch {
      $("project-status").textContent = "Choose a valid Axiomixer project file.";
    }
  });
  document.addEventListener("keydown", event => {
    if (document.querySelector("dialog[open]") || event.target.closest("input, textarea, select, summary, [contenteditable]")) return;
    if (event.code === "Space" && !event.target.closest("button")) {
      event.preventDefault();
      togglePlay();
    }
    const keyName = event.key.toLowerCase();
    if (["z", "y"].includes(keyName) && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      if (keyName === "y" || event.shiftKey) redo();
      else undo();
    }
    if (/^[1-4]$/.test(keyName) && !event.ctrlKey && !event.metaKey && !event.altKey && !event.repeat) {
      selectScene(Number(keyName) - 1);
    }
    if ((event.key === "Delete" || event.key === "Backspace") && selected) {
      event.preventDefault();
      remove(selected.row, selected.col);
    }
    if (event.key === "Escape" && picked) {
      picked = null;
      moveSource = null;
      updateGrid();
      updateSounds();
      say("Drop loops into their matching tracks.");
    }
  });
  document.addEventListener("dragend", endDrag);
  renderFilters();
  renderSounds();
  renderScenes();
  mixerView = window.AxiomMixer.mount({ root: $("mixer-panel"), getProject: () => project, changeMix, player });
  window.AxiomStudio.mount({ root: $("studio-tools"), getProject: () => project, loadProject: openStudioProject });
  applyProject(project, false);
  setInterval(drawTransport, 40);
})();
