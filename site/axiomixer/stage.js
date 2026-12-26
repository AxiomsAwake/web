"use strict";

window.AxiomStage = (() => {
  const { keys, colors, modes, destinations, createRun, keep } = window.AxiomFlight;
  const { tracks, instruments } = window.AxiomLoops;
  const { noteName } = window.AxiomRoll;
  const $ = name => document.getElementById("flight-" + name);

  function mount({ player, getProject, commit }) {
    const dialog = document.getElementById("flight");
    const sky = window.AxiomSkyline.create($("view"), $("pads"));
    window.AxiomSkyline.poster($("poster"));
    const status = message => { $("feedback").textContent = message; };
    let state, mode = 0, seed, slots, selected, challenge, run, session, animation, generation = 0;
    let paused = false, replay = null, lastBeat, saved = false, ghosts = [];
    const pads = keys.map((key, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.style.setProperty("--lane", colors[index]);
      button.dataset.lane = index;
      button.innerHTML = "<b>" + key + "</b><span></span>";
      button.addEventListener("pointerdown", event => {
        if (event.button !== 0) return;
        event.preventDefault();
        press(index);
      });
      button.addEventListener("click", event => { if (event.detail === 0) press(index); });
      $("pads").append(button);
      return button;
    });
    const modeButtons = modes.map(({ title }, i) => {
      const b = document.createElement("button");
      b.textContent = title;
      b.onclick = () => { mode = i; prepare(); };
      $("modes").append(b);
      return b;
    });
    for (const id of ["mallet", "glass", "pluck", "keys", "acid", "rubber"]) $("voice").add(new Option(instruments[id], id));
    for (let note = 60; note < 72; note++) $("root").add(new Option(noteName(note).slice(0, -1) + " minor", note));
    $("root").value = 62;

    function setState(value) {
      state = value;
      dialog.dataset.state = state;
      const ready = state === "ready";
      const result = state === "result" || state === "replay";
      const live = state === "live";
      for (const id of ["brief", "start"]) $(id).hidden = !ready;
      $("modes").hidden = $("options").hidden = !ready || Boolean(challenge);
      $("shuffle").hidden = !ready || Boolean(challenge) || run.loop;
      $("listen").hidden = !ready || !challenge;
      $("tempo").hidden = !ready && !result;
      $("stop").hidden = !live;
      $("undo").hidden = !live || !run.loop;
      $("undo").disabled = !run.count;
      $("pause").hidden = !live;
      $("hud").hidden = !live;
      for (const id of ["result", "again", "keep"]) $(id).hidden = !result;
      for (const [i,pad] of pads.entries()) {
        pad.disabled = result || state === "loading" || !run.pads[i];
        pad.classList.remove("pressed", "approaching", "on-time");
      }
      $("replay").textContent = state === "replay" ? "■ Stop replay" : "▶ Hear take";
      $("pause").textContent = "Pause";
      paused = false;
      lastBeat = undefined;
      sky.resize(challenge ? 1 : mode);
    }

    function reset() {
      generation++;
      cancelAnimationFrame(animation);
      player.pause();
      player.stopPreview();
      session = null;
      replay = null;
    }
    function bestKey() { return "axiomixer.flight.best." + mode + "." + selected.bars; }
    function best() {
      try { return Number(localStorage.getItem(bestKey())) || 0; } catch { return 0; }
    }
    function prepare() {
      reset();
      const project = getProject();
      selected = challenge ?? slots[Number($("track").value)];
      const free = !challenge && !modes[mode].rhythms.length;
      const bars = selected?.bars ?? 4;
      ghosts = [];
      run = createRun({ mode, seed, bars, bpm: project.bpm, root: Number($("root").value), voice: $("voice").value,
        source: challenge?.source });
      modeButtons.forEach((b,i) => b.setAttribute("aria-pressed", i === mode));
      pads.forEach((button,i) => {
        labelPad(button, i, run.pads[i]);
      });
      setState("ready");
      $("goal").textContent = challenge ? challenge.source.name : free ? "Build a loop" : "Catch the lights";
      $("instructions").textContent = free ? "Play the pads. Add new notes on each pass." :
        "Tap or press the matching key at the white line.";
      const record = selected && !free && !challenge ? best() : 0;
      $("best").textContent = (record ? "Best " + record + "%  ·  " : "") + bars + (bars === 1 ? " bar" : " bars") +
        (free ? "  ·  Loops until stopped" : "  ·  " + run.targets.length + " lights") + "  ·  4-beat count-in";
      $("tempo").textContent = project.bpm + " BPM";
      const lane = selected && project.lanes[selected.row];
      $("start").disabled = $("listen").disabled = !lane || !project.volume || !lane.volume ||
        lane.mute || (!lane.solo && project.lanes.some(other => other.solo));
      if (!$("start").disabled) {
        status(project.sectionNames[project.selectedScene] + (challenge ?
          "  /  Each light plays one hit or chord from your clip." : "  /  Try the keys, then start your take."));
      } else status("Check master volume, mute and solo in the studio to play this track.");
      sky.paint(run, -4, 0, null, true);
    }
    function newRoute() {
      seed = 1 + Math.floor(Math.random() * 999999);
      prepare();
    }
    function labelPad(button, index, pad) {
      const first = pad?.events[0];
      const name = first ? (first.note === undefined ? instruments[first.voice] : noteName(first.note)) +
        (pad.events.length > 1 ? "+" : "") : "–";
      const label = button.querySelector("span");
      if (label.textContent !== name) {
        label.textContent = name;
        button.setAttribute("aria-label", "Play " + name + " (" + keys[index] + ")");
      }
    }
    function open(target) {
      if (dialog.open) return;
      challenge = target;
      const project = getProject();
      slots = destinations(project);
      $("track").replaceChildren(...slots.map(({ row, col, bars, replace }, i) => new Option(
        (replace ? "Replace " : "") + (tracks[row].id === "counter" ? "Counter" : tracks[row].name) +
        " · " + (col+1) + (bars > 1 ? "–" + (col+bars) : ""), i)));
      $("metro").checked = !project.scenes[project.selectedScene][0].some(Boolean) || challenge?.row === 0;
      saved = false;
      dialog.showModal();
      newRoute();
      $("start").focus({ preventScroll: true });
    }
    function updateLoop(lane) {
      const { events } = run.score();
      session.updateLoop(lane, events.filter(e => e.note === run.notes[lane]));
      ghosts = events.map(event => ({ step: event.step, lane: run.notes.indexOf(event.note) }));
      $("undo").disabled = !run.count;
    }
    function press(lane) {
      if (!dialog.open || paused || !["ready", "live"].includes(state) || !run.pads[lane]) return;
      if (state === "ready") {
        player.stopPreview();
        player.preview(run.pads[lane]).catch(err => status(err.message));
      } else {
        const step = session.step();
        if (step >= run.limit && !run.loop) return;
        const hit = run.strike(lane, step);
        session.strike(hit?.pad ?? run.pads[lane]);
        if (run.loop && hit) updateLoop(lane);
        if (run.count === 256) status("Pattern full. Undo a note or end the take.");
      }
      const pad = pads[lane];
      pad.classList.add("pressed");
      clearTimeout(pad.release);
      pad.release = setTimeout(() => pad.classList.remove("pressed"), 115);
    }

    function showResult() {
      reset();
      setState("result");
      const stats = run.result();
      const guided = stats.total > 0;
      const record = !challenge && guided && stats.accuracy > best();
      if (record) {
        try { localStorage.setItem(bestKey(), String(stats.accuracy)); } catch {}
      }
      $("stars").textContent = guided ? "★".repeat(stats.stars) + "☆".repeat(3 - stats.stars) : "✦  ✦  ✦";
      $("heading").textContent = stats.count === 0 ? "Ready for another run?" :
        guided ? (record ? "New best · " : "Flight complete · ") + stats.accuracy + "%" : "Take complete";
      $("stats").textContent = (guided ? stats.hits + "/" + stats.total + " lights  ·  " + stats.perfect +
        " perfect  ·  " + stats.longest + " best streak  ·  " : "") + stats.count + (stats.count === 1 ? " note" : " notes");
      $("phrase").replaceChildren(...run.sequence().map(({ lane, step, pad }) => {
        const mark = document.createElement("i");
        mark.style.left = (100 * step / run.limit) + "%";
        mark.style.bottom = (lane * 16 + 3) + "%";
        mark.style.background = colors[lane];
        mark.style.width = (100 * pad.events[0].length / run.limit) + "%";
        return mark;
      }));
      $("phrase").style.setProperty("--playhead", "-5%");
      $("replay").disabled = $("keep").disabled = !stats.count;
      $("keep").textContent = selected.replace ? "Replace & keep" : "Keep take";
      const slot = challenge ? "Replace this clip only" : $("track").selectedOptions[0].textContent;
      status(stats.count ? slot + "  /  Keep as editable notes. Undo restores the mix." : "Try the pads or keys A S D J K L during the run.");
      sky.paint(run, run.limit, 0, [], true);
      if (stats.count) $("replay").focus({ preventScroll: true });
      else $("retry").focus({ preventScroll: true });
    }
    function draw() {
      if (!session || paused) return;
      const elapsed = session.step();
      const looping = run.loop && !replay;
      if (elapsed >= run.limit && !looping) { showResult(); return; }
      const step = looping ? elapsed % run.limit : elapsed;
      if (replay) {
        $("phrase").style.setProperty("--playhead", Math.max(0, 100*step/run.limit) + "%");
        pads.forEach((b, lane) => b.classList.toggle("pressed",
          replay.some(n => n.lane === lane && n.step <= step && step - n.step < 1)));
      } else {
        run.advance(step);
        const guided = run.targets.length > 0;
        const beat = Math.max(-4, Math.floor(step / 4));
        if (beat !== lastBeat) {
          $("section").textContent = beat < 0 ? "COUNT IN" : looping ? "PASS " + (1 + Math.floor(elapsed/run.limit)) : "RECORDING";
          $("bar").textContent = beat < 0 ? -beat : "Bar " + (1 + Math.floor(beat / 4)) + " / " + selected.bars;
          [...$("beats").children].forEach((el,i) => el.classList.toggle("on", i === (beat+4)%4));
          lastBeat = beat;
        }
        if (guided) {
          const cue = run.targets.find(t => !t.hit && t.step >= step - 0.5);
          if (challenge && cue) labelPad(pads[cue.lane], cue.lane, cue.pad);
          pads.forEach((b, lane) => {
            b.classList.toggle("approaching", lane === cue?.lane && cue.step - step < 4);
            b.classList.toggle("on-time", lane === cue?.lane && Math.abs(cue.step - step) < 0.65);
          });
        }
        const hits = guided ? run.result().hits + "/" + run.targets.length : String(run.count);
        const combo = guided ? String(run.combo) : noteName(run.notes[run.last?.lane] ?? run.notes[0]);
        if ($("hits").textContent !== hits) $("hits").textContent = hits;
        if ($("combo").textContent !== combo) $("combo").textContent = combo;
      }
      sky.paint(run, step, player.level(), replay, false, ghosts);
      animation = requestAnimationFrame(draw);
    }
    async function begin(listen = false) {
      if (!selected || state === "loading") return;
      if (!listen) prepare();
      else reset();
      const token = generation;
      setState("loading");
      status("Tuning up…");
      try {
        const phrase = listen ? run.score() : null;
        const audio = await player.perform({ ...selected, pads: run.pads, phrase, metronome: $("metro").checked, loop: run.loop && !listen });
        if (!audio || token !== generation) return;
        session = audio;
        replay = listen ? run.sequence() : null;
        setState(listen ? "replay" : "live");
        $("stat").textContent = run.targets.length ? "HITS" : "NOTES";
        $("chain").textContent = run.targets.length ? "STREAK" : "PITCH";
        status(listen ? "Playing your take over the mix" : run.targets.length ?
          "Play at the white line. Add your own notes between lights." : "Notes repeat next pass. Add a harmony or end your take.");
        draw();
      } catch (error) {
        if (token !== generation) return;
        if (listen) showResult(); else prepare();
        status(error.message);
      }
    }
    async function pause() {
      if (!session || state !== "live") return;
      const current = session;
      if (!paused) {
        paused = true;
        cancelAnimationFrame(animation);
        $("pause").textContent = "Resume";
        status("Paused · Resume to keep playing.");
        try { await current.suspend(); } catch { if (current === session) showResult(); }
      } else {
        try { await current.resume(); } catch (error) { status(error.message); return; }
        if (current !== session) return;
        paused = false;
        $("pause").textContent = "Pause";
        status("Recording your take");
        draw();
      }
    }
    $("open").onclick = () => open();
    $("listen").onclick = async () => {
      reset();
      const token = generation;
      try {
        const audio = await player.perform({ ...selected, pads: run.pads, phrase: challenge.source });
        if (!audio || generation !== token) return;
        session = audio;
        status("Playing the original clip with its backing.");
        function audition() {
          if (generation !== token) return;
          const step = session.step();
          if (step >= run.limit) { prepare(); return; }
          sky.paint(run, step, player.level(), run.targets);
          animation = requestAnimationFrame(audition);
        }
        audition();
      } catch (error) { if (generation === token) status(error.message); }
    };
    $("close").onclick = () => dialog.close();
    dialog.addEventListener("close", reset);
    $("start").onclick = () => begin();
    $("retry").onclick = () => begin();
    $("again").onclick = () => {
      if (challenge) {
        const project = getProject();
        challenge = null;
        $("metro").checked = !project.scenes[project.selectedScene][0].some(Boolean);
      }
      newRoute();
    };
    $("shuffle").onclick = newRoute;
    $("stop").onclick = showResult;
    $("undo").onclick = () => {
      const removed = run.undoNote();
      if (removed) {
        updateLoop(removed.lane);
        status("Last note removed from the next pass.");
      }
    };
    $("replay").onclick = () => state === "replay" ? showResult() : begin(true);
    $("pause").onclick = pause;
    for (const id of ["track", "voice", "root"]) $(id).onchange = prepare;
    $("keep").onclick = () => {
      if (saved || !run.count) return;
      try {
        const next = keep(getProject(), selected, run.score());
        saved = true;
        reset();
        dialog.close();
        commit(next, selected.row, selected.col);
      } catch (error) { status(error.message); }
    };
    document.addEventListener("keydown", event => {
      if (!dialog.open || event.metaKey || event.ctrlKey || event.altKey || event.target.closest("select")) return;
      const index = keys.indexOf(event.key.toUpperCase());
      if (index >= 0) {
        event.preventDefault();
        if (!event.repeat) press(index);
      } else if (event.code === "Space" && state === "live") {
        event.preventDefault();
        if (!event.repeat) pause();
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) return;
      if (!dialog.open) { player.pause(); player.stopPreview(); }
      else if (state === "live") { if (!paused) pause(); }
      else if (state === "replay") showResult();
      else if (state === "loading") { if (run.count) showResult(); else prepare(); }
      else if (state === "ready") prepare();
    });
    new ResizeObserver(() => {
      if (!dialog.open) return;
      sky.resize(challenge ? 1 : mode);
      if (!session || paused) sky.paint(run, session?.step() ?? -4, 0, state === "result" ? [] : replay, true);
    }).observe($("view"));
    return {
      openClip(row, col) {
        const p = getProject();
        const target = window.AxiomProject.patternTarget(p, p.selectedScene, row, col);
        if (target.source) open({ ...target, replace: true, bars: target.source.bars });
      },
    };
  }
  return { mount };
})();
