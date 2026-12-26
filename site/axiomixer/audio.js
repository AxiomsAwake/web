"use strict";

window.AxiomAudio = (() => {
  const { BAR_COUNT, tracks, studioTones } = window.AxiomLoops;
  const { nextScene, exportOrder, clipAt, resolveClip } = window.AxiomProject;
  const RATE = 32000;
  const TAU = Math.PI * 2;
  const barSeconds = bpm => 240 / bpm;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  function randomGenerator(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2147483648 - 1;
    };
  }

  function percussion(samples, start, duration, event, random) {
    const { voice, velocity } = event;
    const tone = studioTones[voice];
    if (tone) {
      const count = Math.min(samples.length - start, Math.ceil(tone.duration * RATE));
      for (let i = 0; i < count; i++) {
        const t = i / RATE;
        const phase = TAU * tone.hz * t;
        const ring = Math.sin(phase * 1.5) * 0.65 + Math.sin(phase * 1.5 * 2.13) * 0.35;
        const wave = Math.sin(phase) * Math.exp(-3.2 * t / tone.duration) +
          tone.harmonics * ring * Math.exp(-5.6 * t / tone.duration);
        samples[start + i] += wave * velocity * tone.gain * Math.min(1, t / 0.003, (count - i - 1) / 160);
      }
      return;
    }
    const maxLength = { kick: 0.4, clap: 0.22, hat: 0.16, tick: 0.057, shaker: 0.135, metal: 0.21,
      rise: duration, wash: duration, dust: duration }[voice];
    const count = Math.min(samples.length - start, Math.ceil(maxLength * RATE));
    let low = 0;
    for (let i = 0; i < count; i += 1) {
      const t = i / RATE;
      const progress = i / count;
      const noise = random();
      low += (noise - low) * 0.11;
      const high = noise - low;
      let wave;
      switch (voice) {
        case "kick": {
          const phase = TAU * (48 * t + 122 * (1 - Math.exp(-40 * t)) / 40);
          wave = 0.57 * Math.tanh(1.32 * Math.sin(phase)) * Math.exp(-12 * t)
            + 0.08 * high * Math.exp(-160 * t);
          break;
        }
        case "clap": {
          const onset = [0, 0.011, 0.024].reduce((result, delay) =>
            t >= delay ? result + Math.exp(-108 * (t - delay)) : result, 0);
          wave = (0.14 * onset + 0.13 * Math.exp(-19 * t)) * (high + low * 0.7)
            + 0.065 * Math.sin(TAU * 174 * t) * Math.exp(-38 * t);
          break;
        }
        case "hat":
        case "tick": {
          const decay = voice === "hat" ? 25 : 83;
          const metal = Math.sin(TAU * 7913 * t) * Math.sin(TAU * 5437 * t);
          wave = (high * 0.17 + metal * 0.035) * Math.exp(-decay * t);
          break;
        }
        case "rise":
          wave = (0.11 * high + 0.27 * low) * progress ** 2.3 * Math.min(1, (1 - progress) * 30);
          break;
        case "wash":
          wave = (high * 0.075 + low * 0.32) * Math.exp(-4.8 * progress);
          break;
        case "shaker":
          wave = (high * 0.16 + low * 0.05) * Math.sin(Math.PI * progress) * Math.exp(-2.9 * progress);
          break;
        case "metal":
          wave = (0.091 * Math.sin(TAU * 327 * t) * Math.sin(TAU * 713 * t)
            + 0.078 * high * Math.exp(-16 * t)) * Math.exp(-27 * t);
          break;
        case "dust":
          wave = 0.061 * low + 0.033 * (Math.abs(noise) > 0.990 ? noise : 0);
          break;
      }
      const edge = Math.min(1, i / 45, (count - i - 1) / 74);
      samples[start + i] += wave * velocity * edge;
    }
  }

  function pitched(samples, start, duration, event, stepSeconds) {
    const { voice, note, velocity } = event;
    const frequency = 440 * 2 ** ((note - 69) / 12);
    const count = Math.min(samples.length - start, Math.ceil(duration * RATE));
    const attack = voice === "pad" ? 0.115 : 0.006;
    const release = voice === "pad" ? 0.22 : Math.min(0.075, duration * 0.38);
    const echoOffset = Math.round(stepSeconds * 3 * RATE);
    const hasEcho = voice === "glass" || voice === "pluck" || voice === "mallet";
    for (let i = 0; i < count; i += 1) {
      const t = i / RATE;
      const phase = TAU * frequency * t;
      const envelope = Math.min(1, t / attack, (count - i - 1) / RATE / release);
      let wave;
      switch (voice) {
        case "sub":
          wave = (0.235 * Math.sin(phase) + 0.047 * Math.sin(phase * 2)) * (0.62 + 0.38 * Math.exp(-15 * t));
          break;
        case "acid": {
          const bite = Math.exp(-10 * t);
          wave = 0.19 * Math.tanh(Math.sin(phase) * 1.5 + Math.sin(2 * phase) * 0.7 * bite
            + Math.sin(3 * phase) * 0.48 * bite) + 0.035 * Math.sin(phase * 0.5);
          break;
        }
        case "rubber":
          wave = 0.19 * Math.sin(phase + 1.8 * Math.sin(phase * 2) * Math.exp(-9 * t))
            + 0.055 * Math.sin(phase * 0.5);
          break;
        case "keys":
          wave = 0.077 * Math.sin(phase + 0.66 * Math.sin(phase * 2) * Math.exp(-8 * t))
            * (0.24 + 0.76 * Math.exp(-4 * t)) + 0.016 * Math.sin(phase * 1.003);
          break;
        case "pad":
          wave = 0.035 * (Math.sin(phase) + 0.49 * Math.sin(phase * 1.004)
            + 0.22 * Math.sin(phase * 2 * 0.997)) * (0.86 + 0.14 * Math.sin(t * 6));
          break;
        case "glass":
          wave = (0.102 * Math.sin(phase + 0.37 * Math.sin(TAU * 4.7 * t))
            + 0.030 * Math.sin(phase * 2.01) * Math.exp(-4 * t)) * Math.exp(-3.3 * t);
          break;
        case "pluck":
          wave = 0.145 * Math.sin(phase + 1.45 * Math.sin(phase * 2) * Math.exp(-17 * t)) * Math.exp(-13 * t);
          break;
        case "mallet":
          wave = 0.146 * Math.sin(phase) * Math.exp(-6 * t)
            + 0.054 * Math.sin(phase * 4.02) * Math.exp(-38 * t);
          break;
      }
      const sound = wave * velocity * envelope;
      const index = start + i;
      samples[index] += sound;
      if (hasEcho && index + echoOffset < samples.length) {
        samples[index + echoOffset] += sound * 0.23;
      }
      if (hasEcho && index + 2 * echoOffset < samples.length) {
        samples[index + 2 * echoOffset] += sound * 0.10;
      }
    }
  }

  function synthesize(clip, bpm) {
    const stepSeconds = barSeconds(bpm) / 16;
    const samples = new Float32Array(Math.ceil(clip.bars * 16 * stepSeconds * RATE));
    const random = randomGenerator(clip.seed);
    for (const event of clip.events) {
      const start = Math.round(event.step * stepSeconds * RATE);
      const duration = event.length * stepSeconds;
      if (event.note !== undefined) pitched(samples, start, duration, event, stepSeconds);
      else percussion(samples, start, duration, event, random);
    }
    // Notes and echoes end cleanly even when a clip meets different audio at the next bar.
    for (let offset = 0; offset < 160; offset += 1) {
      samples[offset] *= offset / 160;
      samples[samples.length - 1 - offset] *= offset / 160;
    }
    return samples;
  }

  function waveform(clip, columns = 48) {
    const samples = synthesize(clip, 124);
    const peaks = [];
    let largest = 0;
    for (let column = 0; column < columns; column += 1) {
      let energy = 0;
      const start = Math.floor(column * samples.length / columns);
      const end = Math.floor((column + 1) * samples.length / columns);
      for (let i = start; i < end; i += 1) energy += samples[i] ** 2;
      const peak = Math.sqrt(energy / (end - start));
      peaks.push(peak);
      largest = Math.max(largest, peak);
    }
    return peaks.map(peak => Math.round(10 + 90 * (peak / largest) ** 0.65));
  }

  function connectMixer(context, destination) {
    const master = context.createGain();
    const song = context.createGain();
    song.connect(master);
    // Leave room before the final compressor so a busy mix stays clean in both
    // the live player and the offline renderer.
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -5;
    limiter.knee.value = 0;
    limiter.ratio.value = 16;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.12;
    master.connect(limiter);
    limiter.connect(destination);
    const lanes = tracks.map((track, row) => {
      const gain = context.createGain();
      const tone = context.createBiquadFilter();
      tone.type = "lowpass";
      tone.frequency.value = 18000;
      const echoSend = context.createGain();
      const echo = context.createDelay(1.2);
      const echoFeedback = context.createGain();
      const echoReturn = context.createGain();
      echo.delayTime.value = 0.28;
      echoFeedback.gain.value = 0.22;
      echo.connect(echoFeedback);
      echoFeedback.connect(echo);
      echo.connect(echoReturn);
      const roomSend = context.createGain();
      const room = context.createConvolver();
      const roomReturn = context.createGain();
      const irLength = Math.floor(context.sampleRate * 0.62);
      const impulse = context.createBuffer(2, irLength, context.sampleRate);
      for (let channel = 0; channel < 2; channel += 1) {
        const data = impulse.getChannelData(channel);
        let seed = 801 + channel * 977 + row;
        for (let i = 0; i < data.length; i += 1) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          data[i] = (seed / 2147483648 - 1) * (1 - i / data.length) ** 3.4;
        }
      }
      room.buffer = impulse;
      const pan = context.createStereoPanner();
      pan.pan.value = track.pan;
      const output = context.createGain();
      const meter = context.createAnalyser();
      meter.fftSize = 256;
      gain.connect(tone);
      tone.connect(pan);
      tone.connect(echoSend);
      echoSend.connect(echo);
      echoReturn.connect(pan);
      tone.connect(roomSend);
      roomSend.connect(room);
      room.connect(roomReturn);
      roomReturn.connect(pan);
      pan.connect(output);
      output.connect(meter);
      meter.connect(song);
      return { input: gain, output, pan, tone, echo, echoSend, echoReturn, roomSend, roomReturn, meter };
    });
    return { master, song, lanes };
  }

  function applyMix(graph, project, now, smooth = false) {
    function set(gain, value) {
      if (smooth) gain.setTargetAtTime(value, now, 0.015);
      else gain.value = value;
    }
    const soloing = project.lanes.some(lane => lane.solo);
    for (const [row, lane] of project.lanes.entries()) {
      const chain = graph.lanes[row];
      const enabled = !lane.mute && (!soloing || lane.solo);
      set(chain.input.gain, enabled ? clamp((lane.volume ?? 86) / 100, 0, 1) : 0);
      set(chain.output.gain, enabled ? 1 : 0);
      set(chain.pan.pan, clamp((lane.pan ?? (tracks[row].pan ?? 0) * 100) / 100, -1, 1));
      const tone = clamp(lane.tone ?? 100, 0, 100) / 100;
      set(chain.tone.frequency, 280 + tone * tone * 17720);
      const echo = clamp(lane.echo ?? 0, 0, 100) / 100;
      set(chain.echo.delayTime, 45 / project.bpm);
      set(chain.echoSend.gain, echo * 0.62);
      set(chain.echoReturn.gain, echo * 0.42);
      const room = clamp(lane.room ?? 0, 0, 100) / 100;
      set(chain.roomSend.gain, room * 0.85);
      set(chain.roomReturn.gain, room * 0.5);
    }
    set(graph.master.gain, (project.volume ?? 82) * 0.0087);
  }

  function createBuffer(context, clip, bpm) {
    const samples = synthesize(clip, bpm);
    const buffer = context.createBuffer(1, samples.length, RATE);
    buffer.copyToChannel(samples, 0);
    return buffer;
  }

  function schedule(context, buffer, destination, time, offset = 0, duration = buffer.duration - offset) {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(destination);
    source.start(time, offset, duration);
    return source;
  }

  function createPlayer(readProject, onPreviewEnd, onSongEnd) {
    let context;
    let mixer;
    let analyser;
    let laneAnalysers = [];
    let laneSamples = [];
    let audioSamples;
    let previewBus;
    let previewSource;
    let previewIntent = 0;
    let running = false;
    let paused = { scene: 0, bar: 0, progress: 0 };
    let timer;
    let scene;
    let queuedScene = null;
    let nextBar;
    let nextTime;
    let initialProgress;
    let timing = [];
    let bpmCached;
    let intent = 0;
    let buffers = new WeakMap();
    const playing = new Set();

    async function unlock() {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) throw new Error("This browser has no Web Audio support.");
        context = new Audio();
        analyser = context.createAnalyser();
        analyser.fftSize = 256;
        audioSamples = new Float32Array(analyser.fftSize);
        mixer = connectMixer(context, analyser);
        mixer.song.gain.value = 0;
        laneAnalysers = mixer.lanes.map(chain => chain.meter);
        laneSamples = laneAnalysers.map(meter => new Float32Array(meter.fftSize));
        previewBus = context.createGain();
        previewBus.gain.value = 0.75;
        previewBus.connect(mixer.master);
        analyser.connect(context.destination);
        applyMix(mixer, readProject(), context.currentTime);
      }
      if (context.state !== "running") await context.resume();
    }

    function getBuffer(clip, bpm) {
      if (bpmCached !== bpm) {
        bpmCached = bpm;
        buffers = new WeakMap();
      }
      if (!buffers.has(clip)) buffers.set(clip, createBuffer(context, clip, bpm));
      return buffers.get(clip);
    }

    function prepareScene(project, index) {
      for (const id of new Set(project.scenes[index].flat())) {
        const clip = resolveClip(id, project.patterns);
        if (clip) getBuffer(clip, project.bpm);
      }
    }

    function tick() {
      const now = context.currentTime;
      const project = readProject();
      const length = project.scenes[scene][0].length;
      if (queuedScene === null && nextBar >= length && !project.repeat &&
          (!project.chain || nextScene(project.scenes, scene, false) === null)) {
        if (now >= nextTime) {
          pause();
          paused = { scene, bar: length - 1, progress: 0.9999 };
          onSongEnd?.();
        }
        return;
      }
      if (nextTime < now - 0.2) {
        // Resume on a bar boundary after a long timer stall, with no catch-up burst.
        nextTime = now + 0.03;
        initialProgress = 0;
      }
      timing = timing.filter(mark => mark.end > now - 0.2);
      while (nextTime < now + 0.135) {
        const launched = queuedScene !== null;
        if (launched) {
          scene = queuedScene;
          queuedScene = null;
          nextBar = 0;
          initialProgress = 0;
        } else if (nextBar >= (project.scenes[scene]?.[0]?.length || BAR_COUNT)) {
          if (project.chain) scene = nextScene(project.scenes, scene, project.repeat);
          nextBar = 0;
          initialProgress = 0;
        }
        const seconds = barSeconds(project.bpm);
        const offset = seconds * initialProgress;
        const start = Math.max(nextTime, now);
        const end = start + seconds - offset;
        timing.push({ scene, launched, bar: nextBar, start: start - offset, end, seconds });
        for (const [row, lane] of project.scenes[scene].entries()) {
          const placement = clipAt(lane, nextBar, project.patterns);
          if (placement) {
            const buffer = getBuffer(placement.clip, project.bpm);
            const phraseOffset = (nextBar - placement.start) * seconds + offset;
            const source = schedule(context, buffer, mixer.lanes[row].input, start, phraseOffset, seconds - offset);
            playing.add(source);
            source.onended = () => playing.delete(source);
          }
        }
        nextTime = end;
        nextBar += 1;
        initialProgress = 0;
      }
    }

    function position() {
      if (!running) return paused;
      const now = context.currentTime;
      const current = timing.findLast(mark => mark.start <= now);
      if (!current) return paused;
      return { scene: current.scene, bar: current.bar, progress: clamp((now - current.start) / current.seconds, 0, 0.9999) };
    }

    async function play() {
      if (running) return;
      const request = ++intent;
      await unlock();
      if (request !== intent) return;
      prepareScene(readProject(), paused.scene);
      running = true;
      mixer.song.gain.setTargetAtTime(1, context.currentTime, 0.01);
      scene = paused.scene;
      nextBar = paused.bar;
      initialProgress = paused.progress;
      nextTime = context.currentTime + 0.050;
      tick();
      timer = setInterval(tick, 24);
    }

    function pause() {
      intent += 1;
      paused = position();
      running = false;
      if (mixer) mixer.song.gain.setTargetAtTime(0, context.currentTime, 0.008);
      clearInterval(timer);
      for (const source of playing) source.stop();
      playing.clear();
      timing = [];
      queuedScene = null;
    }

    function stopPreview() {
      previewIntent += 1;
      if (previewSource) {
        previewSource.onended = null;
        previewSource.stop();
        previewSource = undefined;
      }
      onPreviewEnd();
    }

    async function preview(clip) {
      const request = ++previewIntent;
      await unlock();
      if (request !== previewIntent) return;
      const buffer = getBuffer(clip, readProject().bpm);
      previewSource = schedule(context, buffer, previewBus, context.currentTime + 0.015);
      previewSource.onended = () => {
        previewSource = undefined;
        onPreviewEnd();
      };
    }

    // A short, bounded take uses the same graph, clip offsets and device clock as the transport.
    // Schedule the backing before the count-in so drawing a frame never starts a beat.
    async function perform({ row, col, bars, pads, phrase, metronome, loop }) {
      pause();
      stopPreview();
      const request = intent;
      await unlock();
      if (request !== intent) return null;
      const project = readProject();
      const seconds = barSeconds(project.bpm);
      const grid = project.scenes[project.selectedScene];
      const backing = [];
      for (let bar = 0; bar < bars; bar++) {
        grid.forEach((lane, index) => {
          if (index === row) return;
          const part = clipAt(lane, col + bar, project.patterns);
          if (!part) return;
          const buffer = getBuffer(part.clip, project.bpm);
          backing.push({ buffer, index, bar, offset: (col + bar - part.start) * seconds });
        });
      }
      for (const pad of pads) if (pad) getBuffer(pad, project.bpm);
      const take = phrase && getBuffer(phrase, project.bpm);
      const cycle = seconds * bars;
      const stems = new Map();
      if (loop) {
        // Stitch only the requested bars, including a start inside a longer source phrase.
        for (const { buffer, index, bar, offset } of backing) {
          if (!stems.has(index)) stems.set(index, context.createBuffer(1, Math.ceil(cycle * RATE), RATE));
          const from = Math.round(offset * RATE);
          const start = Math.round(bar * seconds * RATE);
          const count = Math.round((bar + 1) * seconds * RATE) - start;
          stems.get(index).copyToChannel(buffer.getChannelData(0).subarray(from, from + count), 0, start);
        }
      }
      const click = getBuffer({ bars: 1, seed: 7, events: [0, 4, 8, 12].map(step => ({
        voice: step ? "studio-guide-confirm" : "studio-guide-beep", step, length: 1, velocity: step ? 0.7 : 1,
      })) }, project.bpm);
      const start = context.currentTime + 0.065;
      const downbeat = start + (take ? 0 : seconds);
      mixer.song.gain.setTargetAtTime(1, context.currentTime, 0.01);
      function own(source) {
        playing.add(source);
        source.onended = () => playing.delete(source);
        return source;
      }
      function sound(...args) { return own(schedule(context, ...args)); }
      function repeat(buffer, bus, time) {
        const source = own(context.createBufferSource());
        source.buffer = buffer;
        source.loop = true;
        source.loopEnd = cycle;
        source.connect(bus);
        source.start(time);
        return source;
      }
      if (!take) sound(click, previewBus, start);
      if (loop) {
        for (const [index, stem] of stems) repeat(stem, mixer.lanes[index].input, downbeat);
        if (metronome) {
          const clicks = context.createBuffer(1, Math.ceil(cycle * RATE), RATE);
          for (let i = 0; i < bars; ++i) clicks.copyToChannel(click.getChannelData(0), 0, Math.round(i * seconds * RATE));
          repeat(clicks, previewBus, downbeat);
        }
      } else if (metronome && !take) {
        for (let i = 0; i < bars; i++) sound(click, previewBus, downbeat + i * seconds);
      }
      if (!loop) for (const { buffer, index, bar, offset } of backing) {
        sound(buffer, mixer.lanes[index].input, downbeat + bar * seconds, offset, seconds);
      }
      const input = mixer.lanes[row].input;
      if (take) sound(take, input, downbeat);
      // One sparse loop per played key. Schedule only its next pass, leaving the first hit immediate.
      const loops = new Map();
      function updateLoop(index, events) {
        const buffer = events.length ? getBuffer({ bars, seed: 1, events }, project.bpm) : null;
        const elapsed = Math.max(0, context.currentTime - downbeat);
        const boundary = downbeat + (1 + Math.floor(elapsed / cycle)) * cycle;
        const prior = loops.get(index);
        // Don't cut off previously recorded notes later in this pass during an overdub.
        if (prior) prior.source.stop(prior.start >= boundary ? context.currentTime : boundary);
        loops.delete(index);
        if (buffer) loops.set(index, { start: boundary, source: repeat(buffer, input, boundary) });
      }
      return {
        step: () => (context.currentTime - downbeat) * 16 / seconds,
        strike(pad) {
          if (request === intent) sound(getBuffer(pad, project.bpm), input, context.currentTime);
        },
        updateLoop,
        suspend: () => context.suspend(),
        resume: () => context.resume(),
      };
    }

    return {
      play, pause, position, preview, stopPreview, perform,
      get running() { return running; },
      get queued() {
        return queuedScene ?? timing.find(mark => mark.launched && mark.start > context.currentTime)?.scene ?? null;
      },
      launch(target) {
        queuedScene = target;
        prepareScene(readProject(), target);
      },
      cue(target, bar = 0) {
        pause();
        const length = readProject().scenes[target]?.[0]?.length || BAR_COUNT;
        paused = { scene: clamp(Math.floor(target), 0, readProject().scenes.length - 1), bar: clamp(Math.floor(bar), 0, length - 1), progress: 0 };
      },
      updateMix() {
        if (mixer) applyMix(mixer, readProject(), context.currentTime, true);
      },
      level() {
        if (!analyser) return 0;
        analyser.getFloatTimeDomainData(audioSamples);
        let energy = 0;
        for (const value of audioSamples) energy += value * value;
        return Math.min(1, Math.sqrt(energy / audioSamples.length) * 5);
      },
      trackLevels() {
        if (!running) return [];
        return laneAnalysers.map((meter, index) => {
          meter.getFloatTimeDomainData(laneSamples[index]);
          let energy = 0;
          for (const value of laneSamples[index]) energy += value * value;
          return Math.min(1, Math.sqrt(energy / laneSamples[index].length) * 5);
        });
      },
    };
  }

  async function exportMix(project) {
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Offline) throw new Error("WAV export is unavailable in this browser.");
    const sampleRate = 44100;
    const seconds = barSeconds(project.bpm);
    const order = exportOrder(project);
    const sceneOffsets = [];
    let totalBars = 0;
    for (const grid of order) {
      sceneOffsets.push(totalBars);
      totalBars += grid[0]?.length || BAR_COUNT;
    }
    const audio = new Offline(2, Math.round(totalBars * seconds * sampleRate), sampleRate);
    const renderDuration = audio.length / audio.sampleRate;
    const endFade = audio.createGain();
    endFade.connect(audio.destination);
    endFade.gain.setValueAtTime(1, renderDuration - 0.025);
    endFade.gain.linearRampToValueAtTime(0, renderDuration);
    const graph = connectMixer(audio, endFade);
    const buffers = new Map();
    applyMix(graph, project, 0);
    for (const [index, grid] of order.entries()) {
      for (const [row, lane] of grid.entries()) {
        for (const [bar, id] of lane.entries()) {
          const clip = resolveClip(id, project.patterns);
          if (!clip) continue;
          if (!buffers.has(id)) buffers.set(id, createBuffer(audio, clip, project.bpm));
          const time = (sceneOffsets[index] + bar) * seconds;
          const duration = Math.min(clip.bars * seconds, renderDuration - time);
          if (duration > 0) schedule(audio, buffers.get(id), graph.lanes[row].input, time, 0, duration);
        }
      }
    }
    return encodeWav(await audio.startRendering());
  }

  function encodeWav(audio) {
    const frames = audio.length;
    const channels = [audio.getChannelData(0), audio.getChannelData(1)];
    const dataBytes = frames * 4;
    const view = new DataView(new ArrayBuffer(44 + dataBytes));
    function ascii(offset, value) {
      for (let i = 0; i < value.length; i += 1) view.setUint8(offset + i, value.charCodeAt(i));
    }
    ascii(0, "RIFF");
    view.setUint32(4, 36 + dataBytes, true);
    ascii(8, "WAVE");
    ascii(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 2, true);
    view.setUint32(24, audio.sampleRate, true);
    view.setUint32(28, audio.sampleRate * 4, true);
    view.setUint16(32, 4, true);
    view.setUint16(34, 16, true);
    ascii(36, "data");
    view.setUint32(40, dataBytes, true);
    for (let frame = 0; frame < frames; frame += 1) {
      for (let channel = 0; channel < channels.length; channel += 1) {
        const value = clamp(channels[channel][frame], -1, 1);
        view.setInt16(44 + frame * 4 + channel * 2, Math.round(value * 32767), true);
      }
    }
    return new Blob([view], { type: "audio/wav" });
  }

  return { waveform, createPlayer, exportMix };
})();
