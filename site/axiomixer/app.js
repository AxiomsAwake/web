"use strict";

(() => {
  const { BAR_COUNT, MIN_BPM, MAX_BPM, tracks, packs, clips, byId } = window.AxiomLoops;
  const {
    sceneNames, copyGrid, starterScene, countClips, hasClips, asNumber,
    createProject, readProject, nextScene, exportOrder, remixGrid,
  } = window.AxiomProject;
  const { createPlayer, exportMix, waveform } = window.AxiomAudio;
  const key = "axiomixer.project.v2";
  const previousKey = "axiomixer.project.v1";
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
      const saved = localStorage.getItem(key) ?? localStorage.getItem(previousKey);
      if (saved) return readProject(JSON.parse(saved));
    } catch {}
    return createProject();
  }

  let project = loadProject();
  const currentGrid = () => project.scenes[project.selectedScene];
  const clipGroups = tracks.map(track => clips.filter(clip => clip.track === track.id));
  const discoveryOrder = Array.from({ length: Math.max(...clipGroups.map(group => group.length)) },
    (_, index) => clipGroups.map(group => group[index]).filter(Boolean)).flat();
  const undoStack = [];
  const redoStack = [];
  const waves = new Map();
  const headers = [];
  const cells = [];
  const channelControls = [];
  const scenePads = [];
  let filter = "all";
  let pack = "all";
  let picked = null;
  let selected = null;
  let drag = null;
  let dropTarget = null;
  let previewing = null;
  let starting = false;
  let currentBar = -1;
  let renderedPlayback = "";
  let levelShown = 0;

  const player = createPlayer(() => project, () => {
    previewing = null;
    updateSounds();
  });

  function save() {
    try { localStorage.setItem(key, JSON.stringify(project)); } catch {}
  }

  function say(message) {
    $("status").textContent = message;
  }

  function waveCanvas(clip, large = false) {
    if (!waves.has(clip.id)) waves.set(clip.id, waveform(clip));
    const peaks = waves.get(clip.id);
    const canvas = document.createElement("canvas");
    canvas.width = 192;
    canvas.height = large ? 52 : 42;
    canvas.className = "wave";
    canvas.setAttribute("aria-hidden", "true");
    const context = canvas.getContext("2d");
    context.fillStyle = tracks.find(track => track.id === clip.track).color;
    for (const [index, peak] of peaks.entries()) {
      const height = peak * canvas.height / 100;
      context.fillRect(index * 4 + 0.5, (canvas.height - height) / 2, large ? 2.5 : 2.3, height);
    }
    return canvas;
  }

  function renderFilters() {
    $("filters").replaceChildren();
    for (const { id, name } of [{ id: "all", name: "All" }, ...tracks]) {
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
    picked = picked === clip.id ? null : clip.id;
    selected = null;
    updateSounds();
    updateGrid();
    if (picked) {
      const row = tracks.findIndex(track => track.id === clip.track);
      say(`Choose a bar in ${tracks[row].name} for ${clip.name}.`);
      if (fromKeyboard) {
        cells[row][0].cell.focus();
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
    event.dataTransfer.setData("text/plain", byId.get(info.id).name);
    updateTargeting();
  }

  function endDrag() {
    dropTarget?.classList.remove("drop-target");
    dropTarget = null;
    drag = null;
    updateTargeting();
  }

  function renderSounds() {
    const shown = discoveryOrder.filter(clip =>
      (filter === "all" || clip.track === filter) && (pack === "all" || clip.pack === pack));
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
      choose.append(span("sound-name", clip.name), span("sound-detail", clip.detail));
      choose.addEventListener("click", event => pickClip(clip, event.detail === 0));
      const grip = span("sound-grip");
      setIcon(grip, "grip");
      card.append(preview, choose, waveCanvas(clip), grip);
      $("sounds").append(card);
    }
    updateSounds();
  }

  function updateSounds() {
    for (const card of $("sounds").children) {
      const { id } = card.dataset;
      const active = previewing === id;
      const preview = card.querySelector(".preview");
      card.classList.toggle("picked", picked === id);
      preview.setAttribute("aria-label", `${active ? "Stop preview of" : "Preview"} ${byId.get(id).name}`);
      preview.setAttribute("aria-pressed", String(active));
      if (preview.dataset.icon !== (active ? "pause" : "play")) setIcon(preview, active ? "pause" : "play");
      card.querySelector(".pick").setAttribute("aria-pressed", String(picked === id));
    }
  }

  function renderScenes() {
    for (const [index, name] of sceneNames.entries()) {
      const code = String.fromCharCode(65 + index);
      const control = button("scene", null, `Scene ${code}: ${name}`);
      const label = span("scene-title", name);
      label.prepend(span("scene-code", code));
      const activity = span("scene-activity");
      activity.setAttribute("aria-hidden", "true");
      activity.append(...Array.from({ length: BAR_COUNT }, () => document.createElement("i")));
      const state = span("scene-state");
      state.setAttribute("aria-hidden", "true");
      control.setAttribute("aria-keyshortcuts", String(index + 1));
      control.append(label, activity, state);
      control.addEventListener("click", () => selectScene(index));
      scenePads.push({ control, activity, state });
      $("scenes").append(control);
    }
  }

  function renderSceneState() {
    for (const [index, { control, activity }] of scenePads.entries()) {
      const grid = project.scenes[index];
      control.setAttribute("aria-pressed", String(index === project.selectedScene));
      const count = countClips(grid);
      control.title = count === 0 ? "Empty scene" : `${count} clips · Key ${index + 1}`;
      for (const [bar, block] of [...activity.children].entries()) {
        const layers = grid.filter(track => track[bar]).length;
        block.style.setProperty("--layers", layers);
      }
    }
    $("chain").setAttribute("aria-pressed", String(project.chain));
    document.querySelector(".loop-status").textContent = project.chain ? "Chain on" : "Scene loop";
  }

  function selectScene(index, launch = true) {
    project.selectedScene = index;
    selected = null;
    endDrag();
    const changing = player.position().scene !== index || player.queued !== null;
    if (player.running && launch && changing) {
      player.launch(index);
      say(`${sceneNames[index]} queued for the next available bar.`);
    } else {
      if (!player.running) player.cue(index);
      say(`${sceneNames[index]} ready to edit.`);
    }
    save();
    updateGrid();
    drawTransport();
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
    if (after.every((lane, row) => lane.every((id, col) => id === before[row][col]))) return;
    remember({ scene: project.selectedScene, before, after });
    project.scenes[project.selectedScene] = after;
    save();
    updateGrid();
    say(message);
  }

  function place(row, col, clipId, source, copy) {
    const clip = byId.get(clipId);
    if (clip.track !== tracks[row].id) {
      say(`${clip.name} belongs on the ${tracks.find(track => track.id === clip.track).name} track.`);
      return;
    }
    if (source?.row === row && source.col === col) return;
    const moving = source && !copy;
    const existing = currentGrid()[row][col];
    picked = null;
    selected = { row, col };
    mutateGrid(grid => {
      if (moving) grid[source.row][source.col] = existing;
      grid[row][col] = clipId;
    }, `${clip.name} ${moving ? "moved to" : "placed in"} bar ${col + 1}.`);
    updateSounds();
    updateGrid();
  }

  function remove(row, col) {
    const clip = byId.get(currentGrid()[row][col]);
    if (!clip) return;
    selected = null;
    mutateGrid(grid => { grid[row][col] = null; }, `Removed ${clip.name} from bar ${col + 1}.`);
    cells[row][col].cell.focus({ preventScroll: true });
  }

  function selectCell(row, col) {
    if (picked) {
      place(row, col, picked);
      return;
    }
    const id = currentGrid()[row][col];
    selected = { row, col };
    updateTargeting();
    say(id ? `Selected ${byId.get(id).name} in bar ${col + 1}.` : "Choose a loop from the library to fill this bar.");
  }

  function addSlot(lane, row, col) {
    const slot = document.createElement("div");
    slot.className = "slot";
    const cell = button("cell");
    const removeButton = button("clip-remove", null, `Remove clip from ${tracks[row].name}, bar ${col + 1}`, "close");
    removeButton.tabIndex = -1;
    removeButton.addEventListener("click", () => remove(row, col));
    cell.addEventListener("click", () => selectCell(row, col));
    cell.addEventListener("keydown", event => {
      const delta = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[event.key];
      if (delta) {
        event.preventDefault();
        const target = cells[row + delta[0]]?.[col + delta[1]];
        target?.cell.focus();
      }
      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        event.stopPropagation();
        remove(row, col);
      }
    });
    cell.addEventListener("dragstart", event => {
      const id = currentGrid()[row][col];
      if (!id) return;
      beginDrag(event, { id, row, col });
    });
    cell.addEventListener("dragend", endDrag);
    slot.addEventListener("dragover", event => {
      if (!drag || byId.get(drag.id).track !== tracks[row].id) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = !Number.isInteger(drag.row) || event.ctrlKey || event.metaKey ? "copy" : "move";
      if (slot !== dropTarget) {
        dropTarget?.classList.remove("drop-target");
        dropTarget = slot;
        slot.classList.add("drop-target");
      }
    });
    slot.addEventListener("dragleave", event => {
      if (slot.contains(event.relatedTarget)) return;
      slot.classList.remove("drop-target");
      if (dropTarget === slot) dropTarget = null;
    });
    slot.addEventListener("drop", event => {
      if (!drag) return;
      event.preventDefault();
      const source = Number.isInteger(drag.row) ? drag : null;
      place(row, col, drag.id, source, event.ctrlKey || event.metaKey);
      endDrag();
    });
    slot.append(cell, removeButton);
    lane.append(slot);
    return { slot, cell, removeButton, id: undefined };
  }

  function renderTimeline() {
    const board = document.createElement("div");
    board.className = "board";
    const ruler = document.createElement("div");
    ruler.className = "ruler grid-row";
    ruler.append(span("track-head", "Tracks / bars"));
    for (let bar = 0; bar < BAR_COUNT; bar += 1) {
      const header = button("bar", String(bar + 1).padStart(2, "0"), `Cue bar ${bar + 1}`);
      header.addEventListener("click", async () => {
        const wasPlaying = player.running;
        player.cue(project.selectedScene, bar);
        if (wasPlaying) await start();
        else drawTransport();
        say(`Cued bar ${bar + 1}.`);
      });
      headers.push(header);
      ruler.append(header);
    }
    board.append(ruler);

    for (const [row, track] of tracks.entries()) {
      const lane = document.createElement("div");
      lane.className = "lane grid-row";
      lane.style.setProperty("--track", track.color);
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
          project.lanes[row][field] = !project.lanes[row][field];
          mixChanged();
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
      fader.addEventListener("input", () => {
        project.lanes[row].volume = Number(fader.value);
        mixChanged();
      });
      actions.append(fader);
      label.append(name, actions);
      lane.append(label);
      channelControls.push({ lane, mute: actions.children[0], solo: actions.children[1], fader });
      cells.push(Array.from({ length: BAR_COUNT }, (_, col) => addSlot(lane, row, col)));
      board.append(lane);
    }
    $("timeline").append(board);
  }

  function updateGrid() {
    const grid = currentGrid();
    const count = countClips(grid);
    for (const [row, lane] of cells.entries()) {
      for (const [col, item] of lane.entries()) {
        const id = grid[row][col];
        if (id === item.id) continue;
        item.id = id;
        const clip = byId.get(id);
        item.cell.draggable = Boolean(clip);
        item.slot.classList.toggle("filled", Boolean(clip));
        item.removeButton.hidden = !clip;
        item.cell.setAttribute("aria-label", `${tracks[row].name}, bar ${col + 1}, ${clip?.name ?? "empty"}`);
        item.cell.replaceChildren();
        if (clip) item.cell.append(span("clip-name", clip.name), waveCanvas(clip, true));
        else item.cell.append(span("empty-dot"));
      }
    }
    $("clip-count").textContent = `${count} ${count === 1 ? "clip" : "clips"}`;
    $("undo").disabled = undoStack.length === 0;
    $("redo").disabled = redoStack.length === 0;
    $("clear").disabled = count === 0;
    $("remix").disabled = count === 0;
    const order = exportOrder(project);
    const exportBars = order.length * BAR_COUNT;
    $("export").disabled = !order.some(hasClips) || $("export").dataset.busy === "true";
    $("export").title = project.chain ? `Export the ${exportBars}-bar scene chain` : "Export this scene";
    renderSceneState();
    updateTargeting();
  }

  function updateTargeting() {
    const target = byId.get(drag?.id ?? picked);
    for (const [row, lane] of cells.entries()) {
      const matching = target?.track === tracks[row].id;
      channelControls[row].lane.classList.toggle("matching", matching);
      for (const [col, item] of lane.entries()) {
        const focused = selected?.row === row && selected?.col === col;
        item.cell.setAttribute("aria-pressed", String(focused));
        item.slot.classList.toggle("selected", focused);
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
  }

  function mixChanged() {
    save();
    player.updateMix();
    updateChannels();
  }

  async function start() {
    if (starting) return;
    starting = true;
    try { await player.play(); }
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
    const beat = Math.floor(progress * 4) + 1;
    const position = `${String(bar + 1).padStart(2, "0")}.${beat}`;
    if ($("position").value !== position) $("position").value = position;
    const highlightedBar = scene === project.selectedScene ? bar : -1;
    if (currentBar !== highlightedBar) {
      for (const header of headers) header.classList.remove("current");
      for (const lane of cells) {
        if (currentBar >= 0) lane[currentBar].slot.classList.remove("current");
        if (highlightedBar >= 0) lane[highlightedBar].slot.classList.add("current");
      }
      if (highlightedBar >= 0) headers[highlightedBar].classList.add("current");
      currentBar = highlightedBar;
    }
    if (highlightedBar >= 0) headers[highlightedBar].style.setProperty("--progress", player.running ? progress : 0);
    const playing = player.running;
    const queued = player.queued;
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
  }

  function togglePlay() {
    if (player.running || starting) {
      player.pause();
      drawTransport();
      return;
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
    save();
  }

  function useHistory(from, to, direction) {
    const entry = from.pop();
    if (!entry) return;
    to.push(entry);
    selected = null;
    picked = null;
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
    selected = null;
    picked = null;
    player.cue(project.selectedScene);
    player.stopPreview();
    $("bpm").value = project.bpm;
    $("volume").value = project.volume;
    if (persist) save();
    player.updateMix();
    updateChannels();
    updateGrid();
    drawTransport();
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
    player.cue(project.selectedScene);
    player.stopPreview();
    drawTransport();
  });
  $("bpm-down").addEventListener("click", () => setTempo(project.bpm - 1));
  $("bpm-up").addEventListener("click", () => setTempo(project.bpm + 1));
  $("bpm").addEventListener("change", event => setTempo(event.target.valueAsNumber));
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
    const next = starterScene(project.selectedScene);
    mutateGrid(grid => next.forEach((lane, row) => { grid[row] = lane; }), "Starter mix loaded for this scene.");
  });
  $("chain").addEventListener("click", () => {
    project.chain = !project.chain;
    save();
    updateGrid();
    say(project.chain ? "Filled scenes play and export in order." : "The playing scene will loop.");
  });
  for (const { id, name } of [{ id: "all", name: "All packs" }, ...packs]) {
    $("pack").add(new Option(name, id));
  }
  $("pack").addEventListener("change", event => {
    pack = event.target.value;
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
      const name = snapshot.chain ? "scene-chain" : sceneNames[snapshot.selectedScene].toLowerCase();
      download(blob, `axiomixer-${name}.wav`);
      say(`Exported ${exportOrder(snapshot).length * BAR_COUNT} bars to WAV.`);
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
      const next = readProject(JSON.parse(await file.text()));
      remember({ before: readProject(project), after: next });
      applyProject(readProject(next));
      $("project-dialog").close();
      say("Project opened. Undo to get back to your previous project.");
    } catch {
      $("project-status").textContent = "Choose a valid Axiomixer project file.";
    }
  });
  document.addEventListener("keydown", event => {
    if ($("help").open || $("project-dialog").open || event.target.matches("input, textarea, select, [contenteditable]")) return;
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
      updateGrid();
      updateSounds();
      say("Drop loops into their matching tracks.");
    }
  });
  document.addEventListener("dragend", endDrag);
  renderFilters();
  renderSounds();
  renderScenes();
  renderTimeline();
  applyProject(project, false);
  setInterval(drawTransport, 40);
})();
