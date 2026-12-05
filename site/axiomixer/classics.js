"use strict";

window.AxiomClassics = (() => {
  const pack = { id: "classics", name: "Classical Remixes" };

  // MIDI pitches and sixteenth-note durations. Each line is one 4/4 bar.
  const joyOpening = [[69, 4], [69, 4], [70, 4], [72, 4]];
  const joyDescent = [[72, 4], [70, 4], [69, 4], [67, 4]];
  const joyLift = [[65, 4], [65, 4], [67, 4], [69, 4]];
  const joyQuestion = [joyOpening, joyDescent, joyLift, [[69, 6], [67, 2], [67, 8]]];
  const joyAnswer = [joyOpening, joyDescent, joyLift, [[67, 6], [65, 2], [65, 8]]];
  const joyBridge = [
    [[67, 4], [67, 4], [69, 4], [65, 4]],
    [[67, 4], [69, 2], [70, 2], [69, 4], [65, 4]],
    [[67, 4], [69, 2], [70, 2], [69, 4], [67, 4]],
    [[65, 4], [67, 4], [60, 8]],
  ];

  const hallAscent = [[62, 2], [64, 2], [65, 2], [67, 2], [69, 2], [65, 2], [69, 4]];
  const hallTheme = [
    hallAscent,
    [[68, 2], [64, 2], [68, 4], [67, 2], [63, 2], [67, 4]],
    [[62, 2], [64, 2], [65, 2], [67, 2], [69, 2], [65, 2], [69, 2], [74, 2]],
    [[72, 2], [69, 2], [65, 2], [69, 2], [72, 8]],
  ];
  const hallReply = [
    [[57, 2], [59, 2], [61, 2], [62, 2], [64, 2], [61, 2], [64, 4]],
    [[65, 2], [61, 2], [65, 4], [64, 2], [61, 2], [64, 4]],
    [[57, 2], [59, 2], [61, 2], [62, 2], [64, 2], [61, 2], [64, 4]],
    [[65, 2], [61, 2], [65, 4], [64, 8]],
  ];

  function melody(bars, gate, transpose = 0) {
    return bars.flatMap((bar, index) => {
      let step = index * 16;
      return bar.map(([pitch, duration], note) => {
        const event = [step, duration * gate, pitch + transpose, note === 0 ? 1 : 0.85];
        step += duration;
        return event;
      });
    });
  }

  function addClips(add, notes, kit, drum) {
    const f = [53, 57, 60];
    const bb = [53, 58, 62];
    const c7 = [52, 55, 58, 60];
    const dm = [53, 57, 62];
    const a7 = [52, 55, 57, 61];

    add("joy-theme", "lead", "Joy · Opening", "F major · Beethoven's first phrase",
      notes("keys", melody(joyQuestion, 0.94), 1.3), pack.id, 4);
    add("joy-answer", "lead", "Joy · Answer", "F major · Beethoven's resolving phrase",
      notes("keys", melody(joyAnswer, 0.94), 1.3), pack.id, 4);
    add("joy-bridge", "lead", "Joy · Bridge", "F major · Beethoven's contrasting phrase",
      notes("keys", melody(joyBridge, 0.94), 1.3), pack.id, 4);
    add("joy-keys", "chords", "Joy · House Keys", "F major · Offbeat stabs",
      notes("keys", [[2, 3, f], [10, 4, f], [18, 3, bb], [26, 4, c7],
        [34, 3, f], [42, 4, f], [50, 3, c7], [58, 5, f]], 0.66), pack.id, 4);
    add("joy-home", "chords", "Joy · Home Chord", "F major · Resolving stabs",
      notes("keys", [[2, 4, bb], [8, 3, c7], [12, 3, f]], 0.72), pack.id);
    add("joy-bass", "bass", "Joy · Bouncing Sub", "F major · F and C",
      notes("sub", [[2, 1.5, 41], [6, 1.5, 41], [10, 1.5, 36], [14, 1.5, 41]], 0.85), pack.id);
    add("joy-turn", "bass", "Joy · Turnaround", "F major · B-flat, C and F",
      notes("sub", [[2, 1.7, 34], [6, 1.7, 36], [10, 1.7, 41], [14, 1.7, 41]], 0.85), pack.id);
    add("joy-rise", "fx", "Joy · Soft Lift", "Two-bar filtered swell",
      [{ voice: "rise", step: 9, length: 22.5, velocity: 0.57 }], pack.id, 2);

    add("hall-theme", "lead", "Hall · March", "D minor · Grieg's main motif",
      notes("mallet", melody(hallTheme, 0.65), 1), pack.id, 4);
    add("hall-reply", "lead", "Hall · Reply", "D minor · Grieg's dominant-key answer",
      notes("mallet", melody(hallReply, 0.73), 1.08), pack.id, 4);
    add("hall-peak", "lead", "Hall · High March", "D minor · Main motif an octave up",
      notes("keys", melody(hallTheme, 0.86, 12), 1.35), pack.id, 4);
    add("hall-bass", "bass", "Hall · Low March", "D minor · Alternating low steps",
      notes("rubber", [[0, 2, 38], [6, 1.6, 45], [8, 2, 38], [14, 1.6, 45],
        [16, 2.3, 37], [22, 1.5, 44], [24, 2, 36], [30, 1.7, 43]], 0.72), pack.id, 2);
    add("hall-dominant", "bass", "Hall · Tension Bass", "D minor · A pedal",
      notes("acid", [[0, 2.1, 33], [6, 1.4, 45], [8, 2.2, 33], [12, 1.5, 40], [14, 1.6, 45]], 0.73), pack.id);
    add("hall-strings", "chords", "Hall · Dark Strings", "D minor · Descending tension",
      notes("pad", [[0, 15.8, dm], [16, 7.8, [52, 55, 61]], [24, 7.8, [51, 55, 60]],
        [32, 15.8, dm], [48, 7.8, [53, 57, 60]], [56, 7.8, [52, 57, 60]]], 0.77), pack.id, 4);
    add("hall-tension", "chords", "Hall · Tension Stabs", "D minor · A7 with a passing flat ninth",
      notes("keys", [[4, 1.9, a7], [12, 1.9, a7], [20, 1.9, [53, 57, 61]], [28, 2.9, a7]], 0.81), pack.id, 2);
    add("hall-beat", "drums", "Hall · Iron March", "Stomps with a late two-bar fill",
      kit([0, 7, 10, 16, 20, 24, 26, 29], [4, 12, 20, 28], [2, 6, 10, 14, 18, 22, 26, 30, 31],
        drum("metal", [5, 13, 21, 25, 29.5, 31.4], 0.54)), pack.id, 2);
  }

  function demos(section) {
    return [
      {
        title: "Ode to Joy", genre: "Piano house · F major", bpm: 116, credit: "Ludwig van Beethoven",
        note: "The Ninth Symphony’s famous theme over warm house keys and a bouncing sub.",
        mix: { drums: { volume: 68 }, bass: { volume: 69 }, chords: { room: 24, volume: 74 },
          lead: { volume: 96, pan: 12, room: 27, echo: 8 } },
        sections: [
          section("First Light", 8, ["glass", "glass", null, null], [],
            ["joy-keys", null, null, null, "joy-home", null, "joy-home", "joy-home"],
            ["joy-theme", null, null, null, "joy-answer", null, null, null], [null, null, "joy-rise", null]),
          section("Full Dance", 16, ["floor", "floor", "floor", "pulse"],
            ["joy-bass", "joy-bass", "joy-bass", "joy-turn"],
            ["joy-keys", null, null, null],
            ["joy-theme", null, null, null, "joy-answer", null, null, null, "joy-bridge", null, null, null, "joy-answer", null, null, null],
            [null, null, null, "comet"]),
          section("Break of Day", 12, ["glass", "glass", "day-turn", null], [null, null, "joy-bass", "joy-turn"],
            ["joy-keys", null, null, null],
            ["joy-bridge", null, null, null, "joy-theme", null, null, null, "joy-answer", null, null, null]),
          section("Joy Reprise", 12, ["floor", "floor", "floor", "pulse", "floor", "floor", "floor", "pulse", "glass", "glass"],
            ["joy-bass", "joy-bass", "joy-bass", "joy-turn", "joy-bass", "joy-bass", "joy-bass", "joy-turn", null],
            ["joy-keys", null, null, null, "joy-keys", null, null, null, "joy-home", null, "joy-home", "joy-home"],
            ["joy-theme", null, null, null, "joy-bridge", null, null, null, "joy-answer", null, null, null]),
        ],
      },
      {
        title: "In the Hall of the Mountain King", genre: "Industrial electro · D minor",
        bpm: 144, credit: "Edvard Grieg",
        note: "Grieg’s Peer Gynt march climbs from mallets and shadows to an industrial finale.",
        mix: { drums: { volume: 77, tone: 82 }, bass: { volume: 70 }, chords: { volume: 76, room: 35 },
          lead: { volume: 98, pan: 18, room: 24, echo: 12 }, fx: { volume: 64 } },
        sections: [
          section("Into the Hall", 16, [null, null, "glass", null, "neon", "glass", "neon", "glass"],
            [null, null, null, null, "hall-bass", null, "hall-bass", null],
            ["hall-strings", null, null, null, "hall-strings", null, null, null,
              "hall-tension", null, "hall-tension", null, "hall-tension", null, "hall-tension", null],
            ["hall-theme", null, null, null, "hall-theme", null, null, null, "hall-reply", null, null, null, "hall-reply", null, null, null],
            [null, null, null, null, null, null, null, "airlock"]),
          section("The Trolls Stir", 16, ["hall-beat", null, "neon", "glass"],
            ["hall-bass", null, "hall-bass", null, "hall-bass", null, "hall-bass", null,
              "hall-dominant", "hall-dominant", "hall-dominant", "hall-dominant",
              "hall-dominant", "hall-dominant", "hall-dominant", "hall-dominant"],
            ["hall-strings", null, null, null, "hall-strings", null, null, null, "hall-tension", null, "hall-tension", null,
              "hall-tension", null, "hall-tension", null],
            ["hall-theme", null, null, null, "hall-theme", null, null, null, "hall-reply", null, null, null, "hall-reply", null, null, null],
            [null, null, null, "comet"]),
          section("Chase", 16, ["hall-beat", null], ["hall-bass", null, "hall-bass", null,
            "hall-dominant", "hall-dominant", "hall-dominant", "hall-dominant"],
            ["hall-strings", null, null, null, "hall-tension", null, "hall-tension", null],
            ["hall-peak", null, null, null, "hall-reply", null, null, null, "hall-peak", null, null, null, "hall-reply", null, null, null],
            [null, null, null, null, null, null, "after-comet", null]),
          section("Escape", 16, ["hall-beat", null, "hall-beat", null, "hall-beat", null, "neon", null,
            "hall-beat", null, "hall-beat", null, "neon", "glass", null, null],
            ["hall-bass", null, "hall-bass", null, "hall-dominant", "hall-dominant", "hall-dominant", "hall-dominant",
              "hall-bass", null, "hall-bass", null, "hall-bass", null, null, null],
            ["hall-strings", null, null, null, "hall-tension", null, "hall-tension", null, "hall-strings", null, null, null, "hall-strings", null, null, null],
            ["hall-peak", null, null, null, "hall-reply", null, null, null, "hall-peak", null, null, null, "hall-theme", null, null, null],
            [null, null, null, "comet", null, null, null, "comet", null, null, null, "comet", null, null, null, "subway-brake"]),
        ],
      },
    ];
  }

  return { pack, addClips, demos };
})();
