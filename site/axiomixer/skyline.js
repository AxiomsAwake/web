"use strict";

window.AxiomSkyline = (() => {
  const { colors, keys } = window.AxiomFlight;
  const palettes = [
    ["#080a20", "#29205f", "#994889", "#ff9374", "#ffdc83", "#ff487f", "#74e4ff"],
    ["#050f22", "#05365c", "#067e95", "#7de6c6", "#d7ffb2", "#00d9d1", "#81fcde"],
    ["#100722", "#471458", "#bf3262", "#ff9958", "#fff1b8", "#ff4832", "#ff938d"],
    ["#080c2b", "#182469", "#734cca", "#f495bf", "#fff2bd", "#d082fa", "#89ecff"],
  ];
  function gradient(c, y, end, ...stops) {
    const g = c.createLinearGradient(0, y, 0, end);
    stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
    return g;
  }
  function polygon(c, fill, ...points) {
    c.fillStyle = fill;
    c.beginPath();
    c.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
    c.closePath();
    c.fill();
  }
  function glow(c, x, y, size, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, size);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = g;
    c.fillRect(x - size, y - size, size * 2, size * 2);
  }
  function star(c, x, y, r, color) {
    polygon(c, color, [x, y-r], [x+r*0.19, y-r*0.2], [x+r*0.78, y], [x+r*0.19, y+r*0.2],
      [x, y+r], [x-r*0.19, y+r*0.2], [x-r*0.78, y], [x-r*0.19, y-r*0.2]);
  }

  // Build the skyline once per viewport and sky. Only the road, lights and player feedback move.
  function city(c, w, h, horizon, center, mode, poster) {
    let seed = 38474;
    const random = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
    const [night, blue, violet, dusk, sun, pink, mint] = palettes[mode];
    const radius = Math.min(w * (poster ? 0.16 : 0.19), horizon * (poster ? 0.5 : 0.285));
    const cy = horizon - radius * 0.82;
    c.fillStyle = gradient(c, 0, horizon, night, blue, violet, dusk);
    c.fillRect(0, 0, w, h);
    glow(c, center, cy, radius * 3.7, pink + "75");
    glow(c, center, cy, radius * 1.8, sun + "73");
    for (let i = 0; i < w * horizon / 1000; ++i) {
      const x = random() * w, y = random() * horizon * 0.85;
      c.fillStyle = random() > 0.35 ? "#d0efffa0" : "#ffffff50";
      if (random() > 0.957) star(c, x, y, 1.5 + random() * 3.4, "#fff8dcce");
      else c.fillRect(x, y, random() * 1.7, 1.2);
    }
    c.lineWidth = 0.9;
    for (const factor of [1.14, 1.21, 1.98, 2.02, 3.6]) {
      c.beginPath();
      c.arc(center, cy, radius * factor, 0, Math.PI * 2);
      c.strokeStyle = sun + (factor < 1.4 ? "53" : "26");
      c.stroke();
    }
    c.save();
    c.beginPath();
    c.arc(center, cy, radius, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = gradient(c, cy - radius, cy + radius, sun, dusk, pink);
    c.fillRect(center-radius, cy-radius, 2*radius, 0.92*radius);
    for (let i = 0; i < 12; i++) {
      c.fillRect(center-radius, cy-radius*0.08+i*radius*0.092, 2*radius, radius * (0.087 - i*0.005));
    }
    c.restore();
    for (let i = 0; i < 44; i++) {
      const x = random() * w, y = horizon * (0.5 + 0.43 * random());
      const r = (0.2 + random()) * w * 0.08;
      polygon(c, random() < 0.5 ? dusk+"39" : sun+"24", [x-r, y], [x+r, y-1], [x+0.08*r, y-2.8]);
    }
    // Layered ridges, then three depths of towers with warm edges facing the sun.
    for (let layer = 0; layer < 3; layer++) {
      const path = [[0, horizon]];
      for (let i = 0; i <= 116; i++) {
        const x = w * i / 116, distance = Math.abs(x-center)/w;
        const contour = Math.sin(x*0.017+layer)*0.03 + Math.sin(x*0.048)*0.02;
        path.push([x, horizon - (0.09 + distance * 0.53 + contour + 0.055*random() - layer*0.022)*horizon]);
      }
      polygon(c, [violet+"b0", blue+"71", blue+"be"][layer], ...path, [w, horizon]);
    }
    for (let depth = 0; depth < 3; ++depth) {
      const scale = (poster ? 0.63 : 1) * (0.48 + 0.43 * depth);
      for (let x = -10; x < w;) {
        const width = (8 + random() * 24) * scale;
        const outer = Math.min(1, Math.abs(x + width/2 - center) / (w*0.46));
        const height = horizon * (0.018 + (0.06 + 0.19*depth)*outer**1.55 + 0.045*depth) * (0.3 + random());
        const mid = Math.abs(x + width/2 - center) < radius*0.8;
        const y = horizon - height * (mid ? 0.32 : 1);
        c.fillStyle = [blue+"b8", "#17173e", "#0b1028"][depth];
        c.fillRect(x, y, width+0.5, horizon-y+1);
        const side = x < center ? x + width - 2 : x;
        c.fillStyle = pink + (depth === 2 ? "96" : "55");
        c.fillRect(side, y, 1.45, (horizon-y)*0.7);
        if (depth && random() > 0.60) {
          const ax = x + width/2, tip = y - 5 - random()*horizon*0.12;
          c.fillStyle = "#11132a";
          c.fillRect(x+width*0.23, y-4, width*0.5, 4);
          c.fillRect(ax, tip, 1.5, y-tip);
          c.fillStyle = "#ffac95";
          c.fillRect(ax, tip, 2, 2);
          glow(c, ax, tip, 5, pink+"a0");
        }
        if (depth) {
          const hue = random() < 0.5 ? mint : dusk;
          for (let wy = y+4; wy < horizon-1; wy += 5*scale) {
            for (let wx = x+2; wx < x+width-3; wx += 4.6*scale) {
              if (random() > 0.35) continue;
              c.fillStyle = hue + (random() > 0.64 ? "bb" : "54");
              c.fillRect(wx, wy, 2.1*scale, 1.25*scale);
            }
          }
          if (height > 0.22*horizon && random() > 0.46) {
            c.fillStyle = hue;
            c.fillRect(x + width*0.26, y + 4, 2, height * 0.4);
            glow(c, x+width*0.26, y+6, 10, hue+"78");
          }
        }
        x += Math.max(2, width - random()*3);
      }
    }
    c.fillStyle = gradient(c, horizon, h, blue, "#10112c", "#050819", "#050812");
    c.fillRect(0, horizon, w, h-horizon);
    for (let i = 0; i < 1400; ++i) {
      const distance = random() ** 2;
      const x = random() * w, y = horizon + (h-horizon) * distance;
      const hue = Math.abs(x-center) < radius*(0.55 + distance) ? dusk : (i%2 ? mint : pink);
      c.globalAlpha = (1-distance) * random() * 0.42;
      c.fillStyle = hue;
      c.fillRect(x, y, (0.3 + distance)*random()*32, 0.5+distance);
    }
    c.globalAlpha = 1;
    c.fillStyle = dusk+"9c";
    c.fillRect(0, horizon, w, 1);
    if (poster) {
      const shade = c.createLinearGradient(0, 0, w*0.72, 0);
      shade.addColorStop(0, "#0b1024fc");
      shade.addColorStop(0.56, "#0b0e26c9");
      shade.addColorStop(1, "#130d2600");
      c.fillStyle = shade;
      c.fillRect(0, 0, w, h);
    }
  }

  function fit(canvas, w, h) {
    const dpr = Math.min(1.75, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const c = canvas.getContext("2d");
    c.scale(dpr, dpr);
    return c;
  }
  function poster(canvas) {
    const observer = new ResizeObserver(() => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (w && h) city(fit(canvas, w, h), w, h, h * 0.81, w * 0.715, 0, true);
    });
    observer.observe(canvas);
  }

  function create(canvas, pads) {
    const backdrop = document.createElement("canvas");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let w, h, horizon, line, width, c, size;
    function resize(mode) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;
      line = pads.getBoundingClientRect().top - canvas.getBoundingClientRect().top;
      width = pads.offsetWidth;
      const signature = [mode, w, h, line, width, window.devicePixelRatio].join("/");
      if (signature === size) return;
      size = signature;
      horizon = line * (w < 600 ? 0.56 : 0.55);
      c = fit(canvas, w, h);
      city(fit(backdrop, w, h), w, h, horizon, w/2, mode, false);
    }
    function paint(run, step, energy, replay, warming = false, ghosts = []) {
      if (!c) return;
      c.drawImage(backdrop, 0, 0, w, h);
      const pulse = reduced.matches ? 0 : energy;
      const mid = w / 2;
      const y = z => horizon + (line - horizon) * z;
      const x = (lane, z) => mid + (lane / 6 - 0.5) * width * (0.055 + 0.945 * z);
      glow(c, mid, horizon, 64 + pulse * 120, "#ff998b68");
      for (let i = 0; i < 6; i++) {
        const color = colors[i];
        polygon(c, "#080c20ef", [x(i,0),horizon], [x(i+1,0),horizon], [x(i+1,1),line], [x(i,1),line]);
        polygon(c, gradient(c,horizon,line,color+"05",color+"28"), [x(i,0),horizon], [x(i+1,0),horizon], [x(i+1,1),line], [x(i,1),line]);
        const a = x(i,0), b = x(i,1);
        polygon(c, color+"79", [a,horizon], [a+0.65,horizon], [b+2,line], [b,line]);
        if (i === 5) polygon(c, color+"79", [x(6,0),horizon], [x(6,1),line], [x(6,1)+2,line]);
      }
      const position = reduced.matches ? 0 : ((step % 4) + 4) % 4;
      for (let i = 0; i < 6; ++i) {
        const z = ((i + position / 4) / 6) ** 2;
        c.fillStyle = "#c3e6ff39";
        c.fillRect(x(0,z),y(z), x(6,z)-x(0,z),0.6+z);
      }
      c.fillStyle = "#f8f9ff";
      c.fillRect(mid-width/2,line-3,width,2);
      const cues = replay || (run.loop ? ghosts : run.targets);
      for (let i = cues.length - 1; i >= 0; --i) {
        const t = cues[i];
        let away = (t.step - step) / 16;
        if (run.loop && !replay && away < 0) away += run.limit/16;
        if (t.hit || away > 1 || away < -0.07) continue;
        const z = Math.min(1, (1 - away) ** 1.6);
        const lane = t.lane, color = colors[lane];
        const cx = x(lane+0.5,z), cy = y(z) - 6;
        const r = Math.min(46, width / 16) * (0.23 + z * 0.77);
        glow(c,cx,cy,r*2.3,color+"8f");
        c.fillStyle = color;
        c.beginPath();
        c.roundRect(cx-r,cy-r*0.25,r*2,r*0.5,r*0.15);
        c.fill();
        c.fillStyle = "#ffffffde";
        c.fillRect(cx-r*0.84,cy-r*0.21,r*1.68,Math.max(1,r*0.09));
        if (r > 10) {
          c.fillStyle = "#0d1328";
          c.textAlign = "center";
          c.font = "900 " + Math.round(Math.min(15, Math.max(9, r*0.47))) + "px sans-serif";
          c.fillText(keys[lane],cx,cy+r*0.16);
        }
      }
      if (run.last && !warming && !replay) {
        const dt = (step-run.last.step) / 4;
        if (dt >= 0 && dt < 1) {
          const { lane, label, miss } = run.last;
          const hue = miss ? "#ffbabe" : colors[lane];
          const cx = x(lane+0.5,1);
          c.globalAlpha = 1 - dt**2;
          if (!miss && !reduced.matches) {
            glow(c,cx,line,95*(1-dt)+10,hue+"a0");
            for (let i = 0; i < 12; ++i) {
              const a = i * 2.4;
              star(c,cx+Math.cos(a)*68*dt,line-(70+Math.sin(a)*43)*dt,5*(1-dt),hue);
            }
          }
          c.textAlign = "center";
          c.fillStyle = hue;
          c.font = "bold " + (w < 600 ? 14 : 22) + "px sans-serif";
          c.shadowColor = "#090b1e";
          c.shadowBlur = 5;
          c.fillText(label, Math.max(38, Math.min(w-38,cx)), line-34-(reduced.matches ? 0 : 48*dt));
          c.shadowBlur = 0;
          c.globalAlpha = 1;
        }
      }
    }
    return { resize, paint };
  }

  return { poster, create };
})();
