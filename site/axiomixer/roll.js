"use strict";

window.AxiomRoll = (() => {
  const { tracks, instruments, pitchedInstruments } = window.AxiomLoops;
  const { patternTarget, nextPatternId, normalizePattern, editPattern } = window.AxiomProject;
  const pitches = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const noteName = note => pitches[note % 12] + (Math.floor(note / 12) - 1);
  const isPitched = voice => pitchedInstruments.includes(voice);
  const $ = id => document.getElementById(id);
  const format = (events, voice) => events.map(e => [
    e.step, e.length, e.note === undefined ? "-" : noteName(e.note), e.velocity,
    e.voice === voice ? "" : e.voice,
  ].join(" ").trimEnd()).join("\n");

  function parse(text, voice) {
    return text.split(/\n/).filter(line => line.trim()).map(line => {
      const [at, duration, pitch, strength, instrument = voice, ...tail] = line.trim().split(/\s+/);
      const match = /^([A-G]#?)(-?\d)$/i.exec(pitch ?? "");
      if (tail.length || (match && !pitches.includes(match[1].toUpperCase()))) throw new Error("Use a note such as C4 or F#4.");
      const event = { voice: instrument, step: Number(at), length: Number(duration), velocity: Number(strength) };
      if (pitch !== "-" && pitch !== "–") event.note = match
        ? (Number(match[2]) + 1) * 12 + pitches.indexOf(match[1].toUpperCase()) : Number(pitch);
      return event;
    });
  }

  // Group by the containing sixteenth. Moving a note preserves its offset, dynamics and length.
  function drawNote(events, step, pitch, voice, bars, stack) {
    const result = [...events];
    const inCell = e => Math.floor(e.step) === step;
    const match = result.findIndex(e => inCell(e) && (pitch === undefined ? e.voice === voice : e.note === pitch));
    if (match >= 0) {
      result.splice(match, 1);
      return { events: result };
    }
    const column = result.filter(e => inCell(e) && e.note !== undefined);
    let added;
    if (pitch !== undefined && !stack && column.length === 1) {
      added = { ...column[0], note: pitch };
      result[result.indexOf(column[0])] = added;
    } else {
      added = { step, voice, velocity: 0.9, length: Math.min(2, bars * 16 - step) };
      if (pitch !== undefined) added.note = pitch;
      result.push(added);
    }
    return { events: result, added };
  }

  function mount({ player, getProject, commit }) {
    const dialog = $("pattern-dialog");
    const score = $("pattern-events");
    const sound = $("pattern-sound");
    const bars = $("pattern-bars");
    const scope = $("roll-scope");
    const status = $("pattern-status");
    const grid = $("roll");
    let target, pattern, base, bar, melodic;
    const history = [];
    const showError = error => { status.textContent = error.message; };
    function read(events = parse(score.value, sound.value)) {
      return normalizePattern(pattern.id, { ...pattern, name: $("pattern-name").value, bars: Number(bars.value), events });
    }
    function button(text, title, click) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = text;
      b.setAttribute("aria-label", title);
      b.title = title;
      b.addEventListener("click", click);
      return b;
    }
    async function listen(clip, message) {
      try {
        player.stopPreview();
        await player.preview(clip);
        status.textContent = message;
      } catch (error) { showError(error); }
    }
    function audition(event) {
      void listen({ ...pattern, bars: 1, events: [{ ...event, step: 0 }] },
        event.note === undefined ? instruments[event.voice] : noteName(event.note));
    }
    function change(step, pitch, voice, focus) {
      try {
        const events = score.value.trim() ? read().events : [];
        const next = drawNote(events, step, pitch, voice, Number(bars.value), $("roll-chords").checked);
        if (next.events.length) read(next.events);
        history.push(score.value);
        if (history.length > 64) history.shift();
        score.value = format(next.events, sound.value);
        if (next.added) audition(next.added);
        else { player.stopPreview(); status.textContent = "Removed hit from step " + (step + 1) + "."; }
        render(focus);
      } catch (error) { showError(error); }
    }
    function render(focus) {
      let events;
      try {
        events = score.value.trim() ? read().events : [];
      } catch (error) { showError(error); return; }
      const size = Number(bars.value);
      bar = Math.min(bar, size - 1);
      $("roll-bars").replaceChildren(...Array.from({ length: size }, (_, i) => {
        const b = button("Bar " + (i + 1), "Edit bar " + (i + 1), () => { bar = i; render(); });
        b.setAttribute("aria-pressed", i === bar);
        return b;
      }));
      $("roll-undo").disabled = !history.length;
      $("roll-lower").disabled = base === 0;
      $("roll-higher").disabled = base === 115;
      const rows = melodic ? Array.from({ length: 13 }, (_, i) => base + 12 - i) :
        [...new Set([...events.map(e => e.voice), ...Object.keys(instruments)].filter(id => !isPitched(id)))];
      const nodes = [document.createElement("span")];
      for (let step = 0; step < 16; ++step) {
        const number = document.createElement("span");
        number.textContent = step + 1;
        nodes.push(number);
      }
      const first = bar * 16;
      for (const row of rows) {
        const pitch = melodic ? row : undefined;
        const voice = melodic ? sound.value : row;
        const label = melodic ? noteName(row) : instruments[row];
        const key = button(label, "Play " + label, () => audition({ note: pitch, voice, length: 2, velocity: 0.9 }));
        key.className = "roll-label";
        nodes.push(key);
        const rowEvents = events.filter(e => melodic ? e.note === row : e.voice === row);
        for (let i = 0; i < 16; i++) {
          const step = first + i;
          const index = nodes.length;
          const item = rowEvents.find(e => Math.floor(e.step) === step);
          const cell = button("", label + ", step " + (step + 1), () => change(step, pitch, voice, index));
          cell.setAttribute("aria-pressed", Boolean(item));
          if (!item && melodic && rowEvents.some(e => e.step < step && e.step + e.length > step)) cell.className = "roll-tail";
          if (i % 4 === 0) cell.classList.add("downbeat");
          cell.tabIndex = index === (focus ?? 18) ? 0 : -1;
          nodes.push(cell);
        }
      }
      grid.replaceChildren(...nodes);
      if (focus !== undefined) nodes[focus].focus({ preventScroll: true });
      const hidden = events.filter(e => e.step >= first && e.step < first + 16 &&
        !rows.includes(melodic ? e.note : e.voice)).length;
      $("roll-guide").textContent = (melodic
        ? "Tap to add, move or erase a note. Turn on Chords to stack notes."
        : "Tap a square to toggle a hit. Scroll down for more sounds.") +
        (hidden ? " " + hidden + " outside this view. See fine timing." : "");
    }
    grid.addEventListener("keydown", e => {
      const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -17, ArrowDown: 17 }[e.key];
      if (!delta) return;
      e.preventDefault();
      const next = grid.children[[...grid.children].indexOf(e.target) + delta];
      if (next?.matches("button")) next.focus();
    });
    function open(row, col) {
      const project = getProject();
      player.pause();
      player.stopPreview();
      target = patternTarget(project, project.selectedScene, row, col);
      const { source, uses, scene } = target;
      const track = tracks[row].id;
      const drum = ["drums", "fx", "percussion"].includes(track);
      const voice = source?.events[0].voice ?? (drum ? (track === "fx" ? "rise" : "kick") : (track === "bass" ? "sub" : "keys"));
      melodic = isPitched(voice);
      const events = source ? source.events.map(e => ({ ...e, length: Math.min(e.length, source.bars * 16 - e.step) }))
        : [{ voice, step: 0, length: 3, velocity: 0.8, ...(drum ? {} : { note: track === "bass" ? 38 : 62 }) }];
      pattern = { track, seed: 201, bars: 1, name: "New pattern", ...source, id: nextPatternId(project), events };
      base = Math.max(0, Math.min(115, 12 * Math.floor((events[0].note ?? 60) / 12)));
      bar = Math.max(0, col - target.col);
      history.length = 0;
      dialog.style.setProperty("--track", tracks[row].color);
      $("pattern-title").textContent = tracks[row].name + " · " + (source ? "Edit notes" : "New pattern");
      $("pattern-name").value = pattern.name;
      sound.replaceChildren(...Object.entries(instruments).filter(([id]) => isPitched(id) === melodic)
        .map(([id, name]) => new Option(name, id)));
      sound.value = voice;
      bars.value = pattern.bars;
      bars.disabled = Boolean(source);
      score.value = format(events, voice);
      $("roll-details").open = false;
      $("roll-chords").checked = false;
      for (const id of ["roll-lower", "roll-higher", "roll-stack"]) $(id).hidden = !melodic;
      const local = uses.filter(use => use.scene === scene);
      scope.replaceChildren(new Option("Only bar " + (target.col + 1), "one"));
      if (local.length > 1 && local.length < uses.length) scope.add(new Option(local.length + " uses in this scene", "scene"));
      if (uses.length > 1) scope.add(new Option("All " + uses.length + " uses in this project", "project"));
      if (uses.length > 1 && Object.hasOwn(project.patterns, source.id)) scope.value = "project";
      $("roll-apply").hidden = uses.length < 2;
      $("pattern-original").hidden = !source;
      status.textContent = source ? project.sectionNames[scene] + " · Bars " + local.map(use => use.col + 1).join(", ") : "";
      render();
      dialog.showModal();
      grid.parentElement.scrollTo(0, 0);
    }
    $("roll-lower").onclick = () => { base = Math.max(0, base - 12); render(); };
    $("roll-higher").onclick = () => { base = Math.min(115, base + 12); render(); };
    $("roll-undo").onclick = () => { score.value = history.pop(); status.textContent = ""; render(); };
    score.oninput = () => { history.length = 0; status.textContent = ""; render(); };
    sound.onchange = bars.onchange = () => { status.textContent = ""; render(); };
    $("pattern-original").onclick = () => listen(target.source, "Playing original.");
    $("pattern-preview").onclick = () => {
      try { void listen(read(), "Playing your pattern."); } catch (error) { showError(error); }
    };
    $("pattern-close").onclick = () => dialog.close();
    dialog.onclose = () => player.stopPreview();
    $("pattern-form").onsubmit = event => {
      event.preventDefault();
      try {
        const next = editPattern(getProject(), target, read(), scope.value);
        dialog.close();
        commit(next, target.row, target.col);
      } catch (error) { showError(error); }
    };
    return { open };
  }
  return { mount, drawNote, noteName };
})();
