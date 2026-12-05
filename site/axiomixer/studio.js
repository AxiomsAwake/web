"use strict";

window.AxiomStudio = (() => {
  // Lanes repeat their authored pattern to the section boundary. A null after a
  // longer clip reserves its continuation. Other nulls are intentional space.
  function section(name, bars, ...parts) {
    return { name, bars, parts };
  }

  const demos = [
    ...window.AxiomClassics.demos(section),
    {
      title: "Velvet City", genre: "Deep house", bpm: 118,
      note: "A warm sub, dusky keys and a hook that comes in after the lift.",
      mix: { chords: { room: 30 }, lead: { echo: 32 } },
      sections: [
        section("Nightfall", 4, ["floor"], [null, "velvet", "velvet", "velvet"],
          ["after-blue", null, null, null], [], [null, null, null, "airlock"]),
        section("Streetlights", 8, ["floor", "pulse"], ["velvet", "velvet", "rubber", "velvet"],
          ["chrome", "chrome", "silk", "chrome"], [null, null, "orbit", null], [null, null, null, "comet"]),
        section("Velvet Room", 12, ["after-double", null, "floor", "pulse"], ["rubber", "velvet"],
          ["chrome", "silk", "chrome", "night"], ["after-orbit", null, null, null, "laser", null, "orbit", null],
          [null, null, null, "airlock", "comet", null, null, null]),
        section("Last Light", 8, ["floor", "pulse", "floor", "glass", "glass", "glass", null, null],
          ["velvet", "velvet", "low", "velvet", "low", "velvet", null, null],
          ["after-blue", null, null, null, "haze", "silk", "haze", "silk"],
          ["orbit", null, "laser", null, "violet", null, null, null], [null, null, null, "comet", "dust", null, null, null]),
      ],
    },
    {
      title: "Sunroom Radio", genre: "Organic house", bpm: 112,
      note: "Swinging drums, mallet melodies and a soft landing.",
      mix: { chords: { room: 34 }, lead: { room: 35, pan: 35 } },
      sections: [
        section("Sunrise", 8, ["day-skate", "day-bounce"], [null, "day-wave", "day-wave", "day-bloom"],
          ["day-breathe", null, null, null, "day-window", "day-window", "day-horizon", "day-window"],
          [null, null, "day-dew", null], ["day-chime", null, null, null, null, null, null, "day-wind"]),
        section("Open Windows", 16, ["day-turn", null, "day-bounce", "day-bounce"],
          ["day-bloom", "day-bloom", "day-wave", "day-bloom"], ["day-breathe", null, null, null],
          ["day-longlight", null, null, null, "day-dew", null, "day-sun", null],
          [null, null, null, null, null, null, null, "day-wind"]),
        section("Golden Hour", 8, ["day-bounce", "day-skate", "day-bounce", "glass"],
          ["day-wave", "day-wave", "day-bloom", "day-wave"], ["day-window", "day-horizon", "day-window", "day-horizon"],
          ["day-sun", null, "day-dew", null], ["day-chime", null, null, null]),
        section("Goodnight", 4, ["day-skate", "glass", null, null], ["day-wave", "day-wave", null, null],
          ["day-horizon", "day-horizon", "day-horizon", "haze"], ["day-sun", null, null, null], [null, null, "day-chime", null]),
      ],
    },
    {
      title: "Last Train", genre: "Industrial electro", bpm: 126,
      note: "A lurching tunnel beat, metallic replies and a long build.",
      mix: { lead: { echo: 28, tone: 78 }, fx: { room: 24 } },
      sections: [
        section("Departure", 12, ["subway-track", "subway-bridge", "subway-track", "subway-track"],
          ["subway-signal", null, "subway-tunnel", "subway-switch"],
          ["subway-concrete", "subway-concrete", "subway-iron", "subway-concrete"],
          [null, null, "subway-rail", null], [null, null, null, "subway-brake", null, null, null, "subway-doors"]),
        section("Tunnel", 8, ["subway-trains", null, "subway-bridge", "subway-track"], ["subway-coils", null, "subway-signal", null],
          ["subway-concrete", "subway-iron", "subway-iron", "subway-concrete"],
          ["subway-terminal", null, "subway-rail", null], [null, null, "after-comet", null]),
        section("Full Speed", 16, ["subway-trains", null, "subway-track", "subway-bridge"], ["subway-signal", null, "subway-coils", null],
          ["subway-iron", "subway-concrete", "subway-iron", "subway-iron"],
          ["subway-terminal", "subway-rail", "subway-terminal", null],
          ["subway-brake", null, null, null, null, null, null, "subway-doors"]),
        section("Empty Platform", 8, ["subway-track", "subway-bridge", "subway-track", "glass", "glass", null, null, null],
          ["subway-tunnel", "subway-switch", "subway-tunnel", "subway-switch", null, null, null, null],
          ["subway-concrete", "subway-concrete", "subway-iron", "subway-concrete"],
          ["subway-terminal", null, "subway-rail", null, null, null, null, null], ["subway-brake", null, null, null, null, null, null, null]),
      ],
    },
  ];
  const templates = [
    { title: "Find the Pocket", genre: "House", bpm: 122, note: "Start with kick and bass. Add keys or a hook.",
      first: section("Groove", 8, ["floor"], [null, "velvet"]) },
    { title: "Leave Some Room", genre: "Ambient", bpm: 92, note: "A moving pad with room for a slow bass or mallet line.",
      first: section("Drift", 8, [], ["day-wave", null, null, null], ["after-blue", null, null, null]) },
    { title: "Build the Machine", genre: "Electro", bpm: 128, note: "Layer a metallic reply over a broken beat and acid bass.",
      first: section("Machine", 8, ["neon", "subway-bridge"], ["subway-coils", null]) },
  ];
  const lessons = [
    { title: "Make a groove", steps: [
      ["Preview a drum loop using the triangle in the sound library.", event => event.type === "preview" && event.track === "drums"],
      ["Drag a drum loop into the Drums lane, or select it and choose a bar.", event => event.type === "place" && event.track === "drums"],
      ["Press Play mix and listen for your beat.", event => event.type === "play"],
    ] },
    { title: "Change the energy", steps: [
      ["Choose a different scene pad to hear where the arrangement can go.", event => event.type === "cue"],
      ["Mute a track with its M button to make some space.", event => event.type === "mute" && event.value],
      ["Tap M again to bring that track back.", event => event.type === "mute" && !event.value],
    ] },
    { title: "Play with effects", steps: [
      ["Press Play mix. If it is already playing, pause and start again.", event => event.type === "play"],
      ["Open Mixer and turn down a Tone slider to hear the change.", event => event.type === "effect" && event.field === "tone" && event.value < 100],
      ["Add some Echo or Room on a track you can hear.", event =>
        event.type === "effect" && ["echo", "room"].includes(event.field) && event.value > 0],
    ] },
  ];

  function projectFor(item, demo) {
    const project = window.AxiomProject.createProject();
    const sections = demo ? item.sections : [
      item.first, section("Lift", 8), section("Peak", 12), section("Afterglow", 4),
    ];
    project.bpm = item.bpm;
    project.chain = demo;
    project.expanded = item.expanded === true;
    if (item.mix) window.AxiomLoops.tracks.forEach((track, row) => {
      Object.assign(project.lanes[row], item.mix[track.id]);
    });
    project.sectionNames = sections.map(part => part.name);
    project.scenes = sections.map(({ bars, parts }) => window.AxiomLoops.tracks.map((_, row) => {
      const pattern = parts[row];
      return Array.from({ length: bars }, (_, bar) => pattern?.length ? pattern[bar % pattern.length] : null);
    }));
    if (item.credit) {
      const { classicalScore } = window.AxiomLoops;
      for (const id of new Set(project.scenes.flat(2))) {
        if (Object.hasOwn(classicalScore, id)) project.patterns[id] = classicalScore[id];
      }
    }
    return project;
  }

  function mount({ root, getProject, loadProject }) {
    root.innerHTML = `
      <section class="axs" aria-label="Studio starts">
        <div class="axs-toolbar">
          <button type="button" class="button" data-studio="demos">Demo songs</button>
          <button type="button" class="button" data-studio="templates">Genre templates</button>
          <button type="button" class="button" data-studio="lessons">Tutorials</button>
        </div>
        <section class="axs-lesson" aria-label="Active tutorial" hidden>
          <div aria-live="polite"><strong></strong><p></p></div>
          <button type="button" class="button axs-dismiss" aria-label="Close tutorial">End lesson</button>
        </section>
        <dialog class="axs-dialog" aria-labelledby="axs-dialog-title">
          <form method="dialog" class="dialog-heading">
            <h2 id="axs-dialog-title"></h2><button type="submit" class="button">Close</button>
          </form>
          <p class="axs-load-note">Undo takes you back to your previous mix when you open a demo or template.</p>
          <div class="axs-options"></div>
        </dialog>
      </section>`;

    const dialog = root.querySelector("dialog");
    const options = root.querySelector(".axs-options");
    const lessonPanel = root.querySelector(".axs-lesson");
    let activeLesson = null;
    let stepIndex = 0;

    function paintLesson() {
      const lesson = lessons[activeLesson];
      const step = lesson.steps[stepIndex];
      lessonPanel.hidden = false;
      lessonPanel.querySelector("strong").textContent = step
        ? `${lesson.title} · ${stepIndex + 1}/${lesson.steps.length}` : `${lesson.title} complete`;
      lessonPanel.querySelector("p").textContent = step ? step[0] : "Keep remixing, or try another tutorial.";
      lessonPanel.querySelector(".axs-dismiss").textContent = step ? "End lesson" : "Done";
    }

    function openShelf(kind) {
      const songShelf = kind === "demos";
      const teaching = kind === "lessons";
      const entries = teaching ? lessons : songShelf ? demos : templates;
      root.querySelector("h2").textContent = teaching ? "Tutorials" : songShelf ? "Demo songs" : "Genre templates";
      root.querySelector(".axs-load-note").hidden = teaching;
      options.replaceChildren();
      entries.forEach((item, index) => {
        const card = document.createElement("article");
        card.className = `axs-card axs-color-${index % 3}`;
        const heading = document.createElement("h3");
        heading.textContent = item.title;
        const info = document.createElement("p");
        if (!teaching) {
          const chips = document.createElement("span");
          chips.className = "axs-meta";
          const length = songShelf ? ` · ${item.sections.reduce((sum, part) => sum + part.bars, 0)} bars` : "";
          chips.textContent = `${item.genre} · ${item.bpm} BPM${length}`;
          card.append(chips);
        }
        const action = document.createElement("button");
        action.type = "button";
        action.className = "button axs-open";
        action.textContent = teaching ? "Start tutorial" : songShelf ? "Open & edit" : "Use template";
        action.setAttribute("aria-label", `${action.textContent} ${item.title}`);
        info.textContent = teaching ? item.steps[0][0] : item.note;
        card.append(heading);
        if (item.credit) {
          const credit = document.createElement("p");
          credit.className = "axs-credit";
          credit.textContent = `${item.credit} · Axiomixer arrangement`;
          card.append(credit);
        }
        card.append(info, action);
        action.addEventListener("click", () => {
          if (teaching) {
            activeLesson = index;
            stepIndex = 0;
            paintLesson();
            dialog.close();
            return;
          }
          const previous = getProject();
          loadProject(projectFor(item, songShelf), item.title);
          dialog.close();
          if (getProject() !== previous) document.getElementById("play")?.focus();
        });
        options.append(card);
      });
      dialog.showModal();
    }

    for (const control of root.querySelectorAll("[data-studio]")) {
      control.addEventListener("click", () => openShelf(control.dataset.studio));
    }
    root.querySelector(".axs-dismiss").addEventListener("click", () => {
      activeLesson = null;
      lessonPanel.hidden = true;
      root.querySelector('[data-studio="lessons"]').focus();
    });
    document.addEventListener("axiomixer:action", ({ detail }) => {
      if (activeLesson === null) return;
      const step = lessons[activeLesson].steps[stepIndex];
      if (step?.[1](detail)) {
        stepIndex += 1;
        paintLesson();
      }
    });
  }

  return { mount, demos, templates, projectFor };
})();
