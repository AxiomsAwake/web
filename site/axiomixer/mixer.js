"use strict";

window.AxiomMixer = (() => {
  const tracks = window.AxiomLoops.tracks;
  const controls = [
    ["volume", "Level", 0, 100, 1], ["pan", "Pan", -100, 100, 1],
    ["tone", "Tone", 0, 100, 1], ["echo", "Echo", 0, 100, 1], ["room", "Room", 0, 100, 1],
  ];
  const defaults = { volume: 86, pan: 0, tone: 100, echo: 0, room: 0 };

  function mount({ root, getProject, changeMix, player }) {
    root.innerHTML = `<section class="axm" aria-label="Track mixer">
      <button class="axm__toggle" type="button" aria-expanded="false" aria-controls="mixer-controls"><span>Mixer</span><b aria-hidden="true">+</b></button>
      <div class="axm__body" id="mixer-controls" hidden>
        <div class="axm__master"><strong>Master output</strong><canvas class="axm__visual" width="320" height="50" role="img" aria-label="Reactive master sound visualizer"></canvas></div>
        <div class="axm__strips"></div>
        <p class="axm__note">Tone darkens a sound. Echo adds repeats. Room adds a soft space.</p>
      </div>
    </section>`;
    const panel = root.querySelector(".axm__body");
    const toggle = root.querySelector(".axm__toggle");
    const strips = root.querySelector(".axm__strips");
    const canvas = root.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const rows = tracks.map((track, row) => {
      const element = document.createElement("section");
      element.className = "axm__strip";
      element.style.setProperty("--track", track.color);
      element.setAttribute("aria-label", `${track.name} mixer controls`);
      const sliders = controls.map(([field, label, min, max, step]) => `<label class="axm__control"><span>${label}<output data-value="${field}"></output></span><input type="range" data-field="${field}" min="${min}" max="${max}" step="${step}" aria-label="${track.name} ${label.toLowerCase()}"></label>`).join("");
      element.innerHTML = `<header><strong>${track.name}</strong><div class="axm__meter" role="meter" aria-label="${track.name} audio level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div></header><div class="axm__buttons"><button type="button" data-field="mute" aria-pressed="false" aria-label="Mute ${track.name}">M</button><button type="button" data-field="solo" aria-pressed="false" aria-label="Solo ${track.name}">S</button></div>${sliders}`;
      strips.append(element);
      for (const input of element.querySelectorAll("input")) {
        input.addEventListener("input", () => {
          const value = Number(input.value);
          element.querySelector(`[data-value="${input.dataset.field}"]`).value = `${value}${input.dataset.field === "pan" ? "" : "%"}`;
          changeMix(row, input.dataset.field, value);
        });
      }
      for (const button of element.querySelectorAll("button")) button.addEventListener("click", () => {
        const lane = getProject().lanes[row] || {};
        const field = button.dataset.field;
        changeMix(row, field, !lane[field]);
        refresh();
      });
      return element;
    });
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
      toggle.querySelector("b").textContent = open ? "−" : "+";
    });

    function refresh() {
      const project = getProject();
      strips.style.setProperty("--tracks", project.expanded ? tracks.length : tracks.filter(track => !track.extra).length);
      for (const [row, element] of rows.entries()) {
        element.hidden = tracks[row].extra === true && !project.expanded;
        const lane = project.lanes[row] || {};
        for (const [field] of controls) {
          const input = element.querySelector(`[data-field="${field}"]`);
          input.value = lane[field] ?? defaults[field];
          element.querySelector(`[data-value="${field}"]`).value = `${input.value}${field === "pan" ? "" : "%"}`;
        }
        for (const field of ["mute", "solo"]) {
          const button = element.querySelector(`[data-field="${field}"]`);
          button.setAttribute("aria-pressed", String(lane[field] === true));
          button.classList.toggle("is-on", lane[field] === true);
        }
      }
    }

    function draw() {
      if (panel.hidden) return;
      const levels = player.trackLevels?.() || [];
      rows.forEach((element, row) => {
        const level = Math.max(0, Math.min(1, levels[row] || 0));
        const meter = element.querySelector(".axm__meter");
        meter.style.setProperty("--level", `${level * 100}%`);
        meter.setAttribute("aria-valuenow", String(Math.round(level * 100)));
      });
      const master = Math.min(1, (player.level?.() || 0));
      const width = canvas.width;
      ctx.clearRect(0, 0, width, canvas.height);
      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, "#b8efa1"); gradient.addColorStop(0.52, "#71d4bc"); gradient.addColorStop(1, "#c7b7f3");
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const mix = levels.length ? levels.reduce((sum, value) => sum + value, 0) / levels.length : master;
      const envelope = Math.max(master, mix * 1.2);
      const phase = performance.now() * 0.003;
      for (let x = 0; x < width; x += 2) {
        const wave = (Math.sin(x * 0.085 + phase) * 0.52 + Math.sin(x * 0.031 - phase * 0.6) * 0.3) * envelope;
        const y = canvas.height / 2 + wave * canvas.height * 0.42;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = `rgba(113,212,188,${0.08 + master * 0.17})`;
      ctx.fillRect(0, canvas.height - 2, width * master, 2);
    }

    refresh();
    return { refresh, draw };
  }

  return { mount };
})();
