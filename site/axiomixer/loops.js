"use strict";

window.AxiomLoops = (() => {
  const BAR_COUNT = 8;
  const DEFAULT_BPM = 124;
  const MIN_BPM = 75;
  const MAX_BPM = 155;
  const tracks = [
    { id: "drums", name: "Drums", icon: "drums", color: "#b8efa1", pan: 0 },
    { id: "bass", name: "Bass", icon: "bass", color: "#f3a97e", pan: 0 },
    { id: "chords", name: "Chords", icon: "chords", color: "#94dacd", pan: -0.22 },
    { id: "lead", name: "Lead", icon: "lead", color: "#c7b7f3", pan: 0.22 },
    { id: "fx", name: "FX", icon: "fx", color: "#edc77f", pan: 0.14 },
    { id: "percussion", name: "Percussion", icon: "drums", color: "#c5db82", pan: 0.16, extra: true },
    { id: "texture", name: "Texture", icon: "chords", color: "#82bccb", pan: -0.28, extra: true },
    { id: "counter", name: "Countermelody", icon: "lead", color: "#e0a8d6", pan: 0.28, extra: true },
  ];

  // Generated from GameDev Studio interaction presets via make gamedev-sync.
  const studioTones = {
    "studio-guide-beep": {"label":"Selection tone","hz":530,"duration":0.11,"gain":0.095,"harmonics":0.15},
    "studio-guide-confirm": {"label":"Order tone","hz":330,"duration":0.16,"gain":0.13,"harmonics":0.15},
    "studio-goal-chime": {"label":"Success chime","hz":660,"duration":0.95,"gain":0.2,"harmonics":0.15},
    "studio-depth-impact": {"label":"Water impact","hz":94,"duration":0.34,"gain":0.19,"harmonics":0.15},
    "studio-depth-alarm": {"label":"Submerged tone","hz":131,"duration":0.45,"gain":0.16,"harmonics":0.15},
    "studio-hazard-warning": {"label":"Alarm","hz":213,"duration":0.37,"gain":0.17,"harmonics":0.15},
    "studio-hazard-bell": {"label":"Timeout tone","hz":72,"duration":0.62,"gain":0.22,"harmonics":0.15},
    "studio-engage-chime": {"label":"Switch tone","hz":717,"duration":0.24,"gain":0.15,"harmonics":0.15},
  };
  const instruments = {
    ...Object.fromEntries(Object.entries(studioTones).map(([id, tone]) => [id, tone.label])),
    kick: "Kick", clap: "Clap", hat: "Hi-hat", tick: "Tick", shaker: "Shaker", metal: "Metal hit",
    rise: "Noise rise", wash: "Noise wash", dust: "Dust hit",
    sub: "Sine sub", acid: "Acid bass", rubber: "FM bass", keys: "Electric keys", pad: "Soft pad",
    glass: "Glass synth", pluck: "Pluck", mallet: "Mallet",
  };
  const pitchedInstruments = ["sub", "acid", "rubber", "keys", "pad", "glass", "pluck", "mallet"];
  const packs = [
    { id: "afterhours", name: "Afterhours" },
    { id: "daybreak", name: "Daybreak" },
    { id: "subway", name: "Subway" },
    { id: "studio", name: "Studio signals" },
  ];
  const clips = [];
  function add(id, track, name, detail, events, pack = "afterhours", bars = 1) {
    clips.push({ id, track, name, detail, events, pack, bars, seed: clips.length + 41 });
  }
  function drum(voice, steps, velocity) {
    return steps.map((step, index) => ({
      voice, step, length: 3, velocity: velocity * (index % 2 === 0 ? 1 : 0.79),
    }));
  }
  function kit(kicks, claps, hats, extras = []) {
    return [
      ...drum("kick", kicks, 1), ...drum("clap", claps, 0.7),
      ...drum("hat", hats, 0.55), ...extras,
    ];
  }
  function notes(voice, pattern, velocity = 1) {
    return pattern.flatMap(([step, length, pitches, accent = 1]) =>
      [].concat(pitches).map(note => ({ voice, step, length, note, velocity: velocity * accent })));
  }

  add("floor", "drums", "Floor Driver", "Four on the floor",
    kit([0, 4, 8, 12], [4, 12], [2, 6, 10, 14], drum("tick", [7, 15], 0.35)));
  add("moon", "drums", "Moon Break", "Syncopated break",
    kit([0, 3, 7, 10, 14], [4, 12], [0, 2.12, 6.12, 8, 10.12, 14.12]));
  add("pulse", "drums", "Late Pulse", "Deep club kit",
    kit([0, 4, 8, 12, 15], [4, 12], [2, 6, 10, 14], drum("tick", [3, 9, 11, 15], 0.43)));
  add("glass", "drums", "Glass Hats", "Shuffled percussion",
    [...drum("hat", [2.1, 6.1, 10.1, 14.1], 0.74), ...drum("tick", [0, 1.15, 3.15, 4, 7.15, 8, 11.15, 12, 15.15], 0.52)]);
  add("neon", "drums", "Neon Stomp", "Half-time punch",
    kit([0, 5, 8, 10], [8], [2, 6, 11, 14, 15.2], drum("tick", [4, 12], 0.42)));

  add("velvet", "bass", "Velvet Sub", "Warm offbeats",
    notes("sub", [[2, 1.6, 38], [6, 1.6, 38], [10, 1.6, 38], [14, 1.35, 45]]));
  add("rubber", "bass", "Rubberline", "Bouncy acid bass",
    notes("acid", [[0, 1.1, 38], [2.25, 1.5, 50], [5, 1.7, 38], [7.5, 1, 41], [10, 1.2, 38], [12.5, 1, 45], [14.5, 1, 48]]));
  add("low", "bass", "Low Signal", "Long rolling sub",
    notes("sub", [[0, 3.8, 38], [4.5, 2.2, 38, 0.8], [8, 3, 38], [12, 1.5, 41], [14, 1.6, 45, 0.83]]));
  add("coil", "bass", "Coil Bass", "Tight octave pulses",
    notes("acid", [[0, 0.85, 38], [1.5, 0.8, 50], [3, 0.7, 38], [5.5, 1, 38], [8, 1.1, 38], [10, 0.8, 50], [11.5, 0.7, 48], [14, 1.3, 45]], 0.87));
  add("deep", "bass", "Underpass", "Wide spaced groove",
    notes("sub", [[0, 2.2, 38], [3, 1.1, 50, 0.7], [7, 0.88, 45], [9.5, 2.4, 38], [13, 2.2, 36, 0.82]]));

  add("chrome", "chords", "Chrome Keys", "Dusty house stabs",
    notes("keys", [[1.5, 2.1, [53, 57, 60, 62]], [6, 1.65, [53, 57, 60, 62], 0.78], [10, 2.6, [53, 57, 60, 62], 0.91], [14, 1.45, [55, 57, 60, 65], 0.73]]));
  add("silk", "chords", "Silk Pad", "Soft analog wash",
    notes("pad", [[0, 7.7, [53, 57, 60, 62]], [8, 7.7, [55, 57, 60, 65], 0.88]]));
  add("lobby", "chords", "Lobby Lights", "Electric keys",
    notes("keys", [[0, 3.4, [50, 57, 60, 65]], [4.5, 2.7, [53, 57, 62, 65], 0.73], [9, 2.3, [52, 57, 60, 65]], [13, 2.8, [53, 57, 60, 62], 0.89]]));
  add("haze", "chords", "Rose Haze", "Floating minor texture",
    notes("pad", [[0, 15.7, [50, 57, 64, 65], 0.9]]));
  add("night", "chords", "Night Stabs", "Bright chord hits",
    notes("keys", [[0.5, 1.2, [53, 60, 62, 69]], [3.5, 1.65, [53, 60, 62, 69], 0.8], [8.5, 1.2, [53, 60, 62, 67]], [11.5, 1.5, [53, 60, 62, 67], 0.8], [14.5, 1.1, [55, 60, 62, 65], 0.72]]));

  add("laser", "lead", "Laser Flute", "Airy pentatonic hook",
    notes("glass", [[0.75, 1.9, 74], [4.5, 1.6, 77, 0.9], [7, 1.4, 79, 0.8], [10.5, 2, 81], [14, 1.2, 77, 0.65]]));
  add("orbit", "lead", "Orbit Plucks", "Echoing sequence",
    notes("pluck", [[0, 1.1, 69], [2.5, 1.2, 72, 0.78], [5.5, 1.5, 74], [8, 1, 77], [10.5, 1.1, 74, 0.82], [13.5, 1.5, 72, 0.76]]));
  add("spark", "lead", "Static Spark", "Bright syncopation",
    notes("pluck", [[1.5, 0.85, 74], [3, 0.8, 81, 0.8], [6, 0.8, 79], [8.5, 0.9, 77], [11, 0.8, 72, 0.75], [13, 1.15, 74]]));
  add("violet", "lead", "Violet Rain", "Glass bell motif",
    notes("glass", [[0, 2.7, 81], [3.5, 2.2, 84, 0.73], [8.5, 2.4, 77], [12, 2.6, 74, 0.88]]));
  add("velour", "lead", "Velour Arp", "Quick octave arpeggio",
    notes("pluck", [[0, 0.9, 62], [2, 0.8, 69], [4, 0.8, 72], [6, 0.8, 74], [8, 0.8, 65], [10, 0.8, 72], [12, 0.8, 77], [14, 0.8, 81]], 0.78));

  add("airlock", "fx", "Airlock", "Rising noise sweep",
    [{ voice: "rise", step: 5, length: 10.9, velocity: 0.95 }]);
  add("comet", "fx", "Comet Tail", "Soft downlifter",
    [{ voice: "wash", step: 0, length: 13, velocity: 1 }]);
  add("arcade", "fx", "Arcade Ping", "Tiny space bleeps",
    notes("glass", [[0, 1.15, 86], [0.6, 1.5, 89], [11.5, 1.25, 84]], 0.63));
  add("dust", "fx", "Tape Dust", "Warm vinyl texture",
    [{ voice: "dust", step: 0, length: 16, velocity: 1 }]);
  add("shard", "fx", "Silver Shard", "A soft transition hit",
    [{ voice: "wash", step: 12, length: 4, velocity: 0.86 },
      ...notes("pluck", [[12, 2, 84, 0.7], [12.25, 2.3, 81, 0.77]], 0.76)]);

  const daybreak = "daybreak";
  add("day-bounce", "drums", "Day Bounce", "Swinging house kit",
    kit([0, 4, 8, 12], [4, 12], [2, 6.24, 10, 14.24], drum("shaker", [3.24, 7.24, 11.24, 15.24], 0.7)), daybreak);
  add("day-skate", "drums", "Sidewalk Skip", "Light broken beat",
    kit([0, 5.5, 9, 12], [4, 12], [2, 7.2, 10, 14], drum("shaker", [3.2, 11.2, 15.2], 0.67)), daybreak);
  add("day-bloom", "bass", "Bloom Bass", "Rounded octave bass",
    notes("rubber", [[0, 1.3, 38], [3.25, 1.7, 50, 0.73], [6, 1.1, 45], [8, 1.4, 38], [11.25, 1.15, 41], [14, 1.6, 48]]), daybreak);
  add("day-wave", "bass", "Soft Current", "Unhurried sub",
    notes("sub", [[0, 4, 38], [5, 2.35, 38, 0.8], [8.5, 2.7, 45], [12.8, 2.8, 38]]), daybreak);
  add("day-window", "chords", "Window Keys", "Warm piano chords",
    notes("keys", [[0, 3.6, [53, 57, 62, 64]], [5.5, 2.3, [53, 57, 60, 65]], [9, 3.3, [55, 57, 60, 64]], [13.5, 2.1, [53, 57, 60, 62], 0.8]]), daybreak);
  add("day-horizon", "chords", "Open Horizon", "Slow bright pad",
    notes("pad", [[0, 8, [50, 57, 60, 65]], [8, 7.75, [53, 60, 62, 67], 0.9]]), daybreak);
  add("day-dew", "lead", "Dew Drops", "Syncopated mallets",
    notes("mallet", [[1, 1.8, 77], [3.75, 1.4, 81, 0.75], [6.75, 1.4, 84], [9, 1.4, 81], [12, 1.4, 79, 0.9], [14.75, 1.1, 74]]), daybreak);
  add("day-sun", "lead", "Sunlit Steps", "Sparse mallet melody",
    notes("mallet", [[0.5, 2, 74], [4, 1.9, 69], [7.5, 1.8, 72, 0.77], [11.5, 2, 77], [14.5, 1.2, 76, 0.7]]), daybreak);
  add("day-wind", "fx", "Window Air", "Light noise lift",
    [{ voice: "rise", step: 9, length: 6.9, velocity: 0.58 }, ...notes("glass", [[13, 2.9, 86]], 0.5)], daybreak);
  add("day-chime", "fx", "Morning Ping", "Descending chime",
    notes("mallet", [[0, 2, 86], [0.6, 2, 81, 0.8], [1.2, 2.2, 77, 0.65]], 0.69), daybreak);

  const subway = "subway";
  add("subway-track", "drums", "Track Four", "Driving industrial kit",
    kit([0, 4, 8, 12], [4, 12], [2, 6, 10, 14], drum("metal", [3, 7, 10.5, 15], 0.6)), subway);
  add("subway-bridge", "drums", "Under the Bridge", "Lurching broken beat",
    kit([0, 3.5, 6.25, 8, 11, 15.25], [4, 12], [2, 7, 10, 14], drum("metal", [8.5, 13.5, 15.5], 0.6)), subway);
  add("subway-tunnel", "bass", "Tunnel Motor", "Pulsed FM bass",
    notes("rubber", [[0, 1.5, 38], [2.5, 1, 38], [4.5, 1.3, 50], [6.75, 0.9, 45], [8, 1.5, 38], [10.75, 1, 41], [13, 2.25, 38]]), subway);
  add("subway-switch", "bass", "Switchyard", "Broken acid pattern",
    notes("acid", [[1, 1.85, 38], [4, 1.6, 45], [6, 1.1, 48], [9, 1.9, 38], [12, 1.5, 38], [14.5, 1.1, 41]]), subway);
  add("subway-iron", "chords", "Iron Stabs", "Close electric voicing",
    notes("keys", [[0.5, 1.4, [50, 57, 60, 65]], [3.5, 1.2, [50, 57, 60, 65], 0.81], [8.5, 2.1, [53, 57, 60, 62]], [13, 1.2, [55, 57, 62, 65], 0.75]]), subway);
  add("subway-concrete", "chords", "Concrete Sky", "Low suspense pad",
    notes("pad", [[0, 11.75, [50, 53, 57, 64]], [12, 3.8, [50, 55, 60, 65], 0.82]]), subway);
  add("subway-terminal", "lead", "Terminal Tone", "Short metallic call",
    notes("pluck", [[0.5, 1.05, 74], [2.5, 1.05, 74, 0.7], [6.5, 1.3, 77], [9.5, 1.3, 81], [12.5, 1.05, 79], [14.5, 1.05, 74]]), subway);
  add("subway-rail", "lead", "Third Rail", "Rippling minor figure",
    notes("mallet", [[1, 1, 62], [2.5, 1, 69], [5, 1, 65], [7.25, 1.3, 72], [9, 1.05, 62], [12, 1.05, 67], [14, 1.55, 74, 0.75]], 0.83), subway);
  add("subway-doors", "fx", "Doors Closing", "Short lift and toll",
    [{ voice: "rise", step: 10, length: 5.8, velocity: 0.85 },
      ...notes("glass", [[10, 2.4, 81], [11.35, 2.3, 84, 0.74]], 0.56)], subway);
  add("subway-brake", "fx", "Air Brake", "Sharp noise release",
    [{ voice: "wash", step: 0, length: 6.75, velocity: 0.96 }, ...drum("metal", [0, 1.5], 0.65)], subway);

  add("after-double", "drums", "Double Take", "Beat with a turnaround",
    kit([0, 4, 8, 12, 16, 20, 24, 27.5, 30], [4, 12, 20, 28], [2, 6, 10, 14, 18, 22, 26, 29, 31],
      drum("tick", [7, 15, 23, 30.5, 31.5], 0.48)), "afterhours", 2);
  add("after-orbit", "lead", "Outer Orbit", "Call and response",
    notes("pluck", [
      [0, 1.4, 74], [3.5, 1.4, 77], [8, 2, 81], [14, 1.5, 79],
      [19.5, 1.4, 77], [24, 1.5, 72], [28.5, 2.5, 74], [34, 1.5, 77],
      [40, 2.75, 84], [47, 1.8, 81], [51, 1.6, 79], [56.5, 1.4, 77], [60.5, 2.8, 74],
    ]), "afterhours", 4);
  add("after-blue", "chords", "Blue Hour", "Shifting minor pads",
    notes("pad", [[0, 19.5, [50, 57, 60, 65]], [16, 16.5, [46, 57, 60, 65], 0.78],
      [32, 17, [48, 55, 62, 65], 0.88], [48, 15.7, [45, 57, 60, 64], 0.85]]), "afterhours", 4);
  add("after-comet", "fx", "Rising Comet", "Slow lift into a fall",
    [{voice: "rise", step: 4, length: 17, velocity: 0.83}, {voice: "wash", step: 21, length: 10.9, velocity: 0.95}],
    "afterhours", 2);

  add("day-turn", "drums", "Daybreak Fill", "Swing with a late fill",
    kit([0, 4, 8, 12, 16, 20, 24, 29], [4, 12, 20, 28, 30.4], [2, 6.2, 10, 14, 18, 22, 26, 31.2],
      drum("shaker", [3.2, 7, 11, 15.2, 19.2, 23, 27, 29.7, 31.6], 0.67)), daybreak, 2);
  add("day-longlight", "lead", "Long Light", "Mallet melody",
    notes("mallet", [[1, 2, 77], [4, 2, 81], [10, 2, 84], [16.75, 2, 81], [22.5, 2, 79],
      [28, 2.75, 77], [33, 2.4, 74], [38.5, 2, 76], [43, 2, 81], [49, 2.25, 79], [54, 2, 77], [60, 3.75, 74]],
    0.85), daybreak, 4);
  add("day-breathe", "chords", "Daybreak Chords", "A four-chord progression",
    notes("keys", [[0, 9, [50, 57, 60, 65]], [11, 5, [50, 53, 57, 64], 0.75],
      [16, 13, [48, 55, 62, 64]], [32, 13, [46, 53, 57, 60]], [48, 9, [45, 55, 60, 64]],
      [59, 4.8, [45, 55, 57, 64], 0.76]]), daybreak, 4);

  add("subway-trains", "drums", "Passing Trains", "Two-stage industrial beat",
    kit([0, 4, 8, 12, 16, 20, 23.5, 27, 30], [4, 12, 20, 28], [2, 6, 10, 14, 18, 22, 26, 30.75],
      drum("metal", [3, 7, 11, 15, 19, 23, 25.5, 29.5, 31.5], 0.65)), subway, 2);
  add("subway-signal", "bass", "Tunnel Signal", "FM bass with an answer",
    notes("rubber", [[0, 1.5, 38], [3, 1.2, 50], [5, 2, 38], [9, 1.5, 41], [12, 3, 38],
      [16, 2, 38], [19.5, 1.25, 48], [22, 1.7, 45], [25, 1.9, 41], [29, 2.8, 38]], 0.9), subway, 2);
  add("subway-coils", "bass", "Copper Coils", "Acid call and response",
    notes("acid", [[0, 2.5, 38], [4.5, 1.2, 50], [7, 1, 45], [10, 1.5, 38], [13.5, 1.2, 41],
      [17, 1.7, 38], [20, 1, 50], [22.5, 0.9, 48], [26.5, 2, 45], [30.5, 1.3, 38]], 0.87), subway, 2);

  add("studio-ping", "fx", "Switchboard", "GameDev · signal bells", [
    ...drum("studio-guide-confirm", [2, 10], 0.8), ...drum("studio-guide-beep", [6, 7.5], 0.75),
    ...drum("studio-goal-chime", [12], 0.6),
  ], "studio");
  add("studio-tide", "drums", "Undertow", "GameDev · sonar beat", [
    ...drum("studio-hazard-bell", [0, 6, 8, 11], 1.1), ...drum("studio-depth-impact", [4, 12], 1),
    ...drum("studio-depth-alarm", [3, 14], 0.5), ...drum("studio-hazard-warning", [7, 15], 0.5),
    ...drum("studio-engage-chime", [2, 10], 0.48),
  ], "studio");

  const classicalScore = Object.fromEntries(
    window.AxiomClassics.score(notes, kit, drum).map(clip => [clip.id, clip]));

  const starter = [
    ["floor", "floor", "floor", "pulse", "floor", "floor", "pulse", "pulse"],
    [null, "velvet", "velvet", "velvet", "rubber", "velvet", "velvet", "rubber"],
    ["chrome", "chrome", "chrome", "silk", "chrome", "chrome", "silk", "chrome"],
    [null, null, "orbit", null, "laser", "orbit", "laser", null],
    [null, null, null, "airlock", "comet", null, null, "airlock"],
  ];
  const byId = new Map(clips.map(clip => [clip.id, clip]));
  return { BAR_COUNT, DEFAULT_BPM, MIN_BPM, MAX_BPM, tracks, instruments, studioTones, pitchedInstruments, packs, clips, byId, starter, classicalScore };
})();
