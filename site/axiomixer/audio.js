"use strict";

window.AxiomAudio = (() => {
  const { BAR_COUNT, tracks, byId } = window.AxiomLoops;
  const { nextScene, exportOrder } = window.AxiomProject;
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
    const samples = new Float32Array(Math.ceil(16 * stepSeconds * RATE));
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
    master.connect(destination);
    const lanes = tracks.map(track => {
      const gain = context.createGain();
      const pan = context.createStereoPanner();
      pan.pan.value = track.pan;
      gain.connect(pan);
      pan.connect(master);
      return gain;
    });
    return { master, lanes };
  }

  function applyMix(graph, project, now, smooth = false) {
    function set(gain, value) {
      if (smooth) gain.setTargetAtTime(value, now, 0.015);
      else gain.value = value;
    }
    const soloing = project.lanes.some(lane => lane.solo);
    for (const [row, lane] of project.lanes.entries()) {
      set(graph.lanes[row].gain, lane.mute || (soloing && !lane.solo) ? 0 : lane.volume / 100);
    }
    set(graph.master.gain, project.volume * 0.0087);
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

  function createPlayer(readProject, onPreviewEnd) {
    let context;
    let mixer;
    let analyser;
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
    const buffers = new Map();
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
        buffers.clear();
      }
      if (!buffers.has(clip.id)) buffers.set(clip.id, createBuffer(context, clip, bpm));
      return buffers.get(clip.id);
    }

    function prepareScene(project, index) {
      for (const id of new Set(project.scenes[index].flat())) {
        const clip = byId.get(id);
        if (clip) getBuffer(clip, project.bpm);
      }
    }

    function tick() {
      const now = context.currentTime;
      const project = readProject();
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
        } else if (nextBar === BAR_COUNT) {
          if (project.chain) scene = nextScene(project.scenes, scene);
          nextBar = 0;
        }
        const seconds = barSeconds(project.bpm);
        const offset = seconds * initialProgress;
        const start = Math.max(nextTime, now);
        const end = start + seconds - offset;
        timing.push({ scene, launched, bar: nextBar, start: start - offset, end, seconds });
        for (const [row, lane] of project.scenes[scene].entries()) {
          const clip = byId.get(lane[nextBar]);
          if (clip) {
            const source = schedule(context, getBuffer(clip, project.bpm), mixer.lanes[row], start, offset, seconds - offset);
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

    return {
      play, pause, position, preview, stopPreview,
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
        paused = { scene: target, bar, progress: 0 };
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
    };
  }

  async function exportMix(project) {
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Offline) throw new Error("WAV export is unavailable in this browser.");
    const sampleRate = 44100;
    const seconds = barSeconds(project.bpm);
    const order = exportOrder(project);
    const audio = new Offline(2, Math.round(order.length * BAR_COUNT * seconds * sampleRate), sampleRate);
    const graph = connectMixer(audio, audio.destination);
    const buffers = new Map();
    applyMix(graph, project, 0);
    for (const [index, grid] of order.entries()) {
      for (const [row, lane] of grid.entries()) {
        for (const [bar, id] of lane.entries()) {
          const clip = byId.get(id);
          if (!clip) continue;
          if (!buffers.has(id)) buffers.set(id, createBuffer(audio, clip, project.bpm));
          const time = (index * BAR_COUNT + bar) * seconds;
          schedule(audio, buffers.get(id), graph.lanes[row], time, 0, seconds);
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
