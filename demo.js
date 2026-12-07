/* OTOCASA — interactive demo: living-room simulator + floor plans */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- colour helpers ---------- */
  function cctRgb(k) {
    var t = k / 100, r, g, b;
    if (t <= 66) { r = 255; g = 99.4708025861 * Math.log(t) - 161.1195681661; b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307; }
    else { r = 329.698727446 * Math.pow(t - 60, -0.1332047592); g = 288.1221695283 * Math.pow(t - 60, -0.0755148492); b = 255; }
    return [r, g, b].map(function (v) { return Math.round(clamp(v, 0, 255)); });
  }
  function hex(c) { return "#" + c.map(function (v) { return ("0" + Math.round(v).toString(16)).slice(-2); }).join(""); }
  function hx(s) { return [1, 3, 5].map(function (i) { return parseInt(s.substr(i, 2), 16); }); }
  function mix(a, b, t) { var A = hx(a), B = hx(b); return hex(A.map(function (v, i) { return lerp(v, B[i], t); })); }

  /* =====================================================================
     1. LIVING-ROOM SIMULATOR
     ===================================================================== */
  var simEl = $("#sim");
  if (simEl) {
    var S = { dim: 70, cct: 3000, curt: 0, time: 17.75, ac: true, set: 24, day: true, pres: true, person: true, temp: 28, vacantIn: null, vacant: false };
    var el = function (id) { return document.getElementById(id); };
    var cones = simEl.querySelectorAll(".cone"), pools = simEl.querySelectorAll(".pool"), glows = simEl.querySelectorAll(".glow");
    var FIX_W = 12, FIX_N = 5;

    function dayFactor(t) { return Math.max(0, Math.sin(Math.PI * (t - 6) / 12)); }

    function model() {
      var dayF = dayFactor(S.time);
      var dl = 520 * dayF * (1 - 0.92 * S.curt / 100);           /* daylight reaching the room, lux */
      var userDim = S.dim, eff = userDim, note = "";
      if (S.day) {
        var need = clamp((350 - dl) / 3.2, 0, 100);
        if (need < userDim) { eff = need; if (userDim > 0) note = "daylight"; }
      }
      var occupied = S.person || !S.pres;
      var vacantNow = !S.person && S.pres && S.vacant;
      var effNoPres = eff;
      if (vacantNow) eff = 0;
      var art = eff * 3.2;
      var lightsW = FIX_N * FIX_W * eff / 100;
      var lightsWNoPres = FIX_N * FIX_W * effNoPres / 100;
      var setEff = vacantNow ? Math.min(S.set + 4, 30) : S.set;
      var cooling = S.ac && S.temp > setEff + 0.3;
      var acW = S.ac ? (cooling ? 900 : 120) : 0;
      var acWNoPres = S.ac ? (S.temp > S.set + 0.3 ? 900 : 120) : 0;
      return { dayF: dayF, dl: dl, eff: eff, art: art, lux: dl + art, lightsW: lightsW, acW: acW, total: lightsW + acW,
               totalNoPres: lightsWNoPres + acWNoPres, vacantNow: vacantNow, setEff: setEff, note: note, cooling: cooling, occupied: occupied };
    }

    function timeLabel(t) {
      var h = Math.floor(t), m = Math.round((t - h) * 60); if (m === 60) { h++; m = 0; }
      var part = t < 6.5 ? "Dawn" : t < 11.5 ? "Morning" : t < 15.5 ? "Afternoon" : t < 18 ? "Late afternoon" : t < 19.5 ? "Dusk" : "Evening";
      return { hm: ("0" + h).slice(-2) + ":" + ("0" + m).slice(-2), part: part };
    }
    function cctName(k) { return k < 3200 ? "Warm white" : k < 4500 ? "Neutral white" : k < 5600 ? "Cool white" : "Daylight"; }

    function render() {
      var M = model(), tl = timeLabel(S.time);
      /* sky + sun */
      var dayF = M.dayF, nightF = 1 - clamp(dayF * 7, 0, 1);
      var warm = dayF > 0 && dayF < 0.5 ? (0.5 - dayF) * 2 : 0;
      el("skyTop").setAttribute("stop-color", mix(mix("#0b1530", "#7fb6ee", clamp(dayF * 2.2, 0, 1)), "#e9906a", warm * 0.35));
      el("skyBot").setAttribute("stop-color", mix(mix("#18284a", "#e0f0ff", clamp(dayF * 2.2, 0, 1)), "#ffb070", warm * 0.8));
      simEl.querySelector("#skyline").style.color = mix("#17203a", "#9fb3c9", clamp(dayF * 2.2, 0, 1));
      el("stars").setAttribute("opacity", nightF.toFixed(2));
      el("moon").setAttribute("opacity", nightF.toFixed(2));
      var p = (S.time - 6) / 12, sunVis = (S.time > 5.4 && S.time < 18.6) ? 1 : 0;
      var sx = 84 + 252 * p, sy = 306 - Math.sin(Math.PI * clamp(p, 0, 1)) * 205;
      var sunC = mix("#ff9a3c", "#fff3b0", clamp(dayF * 2, 0, 1));
      ["sun", "sunGlow"].forEach(function (id) { var s = el(id); s.setAttribute("cx", sx.toFixed(1)); s.setAttribute("cy", sy.toFixed(1)); s.setAttribute("fill", sunC); });
      el("sun").setAttribute("opacity", sunVis);
      el("sunGlow").setAttribute("opacity", (sunVis * 0.35).toFixed(2));
      /* floor sunlight patch */
      var open = 1 - S.curt / 100;
      var patch = el("patch"); var sh = (S.time - 12) * 16 + 40;
      patch.setAttribute("points", [110 + sh, 372, 330 + sh, 372, 380 + sh, 444, 70 + sh, 444].join(" "));
      patch.setAttribute("opacity", (clamp(dayF * 1.4, 0, 1) * open * 0.42).toFixed(2));
      /* curtains */
      var cw = lerp(40, 152, S.curt / 100);
      el("curtL").setAttribute("width", cw.toFixed(1)); el("curtLs").setAttribute("width", cw.toFixed(1));
      el("curtR").setAttribute("width", cw.toFixed(1)); el("curtR").setAttribute("x", (360 - cw).toFixed(1));
      el("curtRs").setAttribute("width", cw.toFixed(1)); el("curtRs").setAttribute("x", (360 - cw).toFixed(1));
      /* room darkness */
      var amb = clamp((M.dl + M.art) / 400, 0, 1);
      var dark = 0.82 * (1 - Math.pow(amb, 0.7));
      el("dark").setAttribute("opacity", dark.toFixed(2));
      el("curtLs").setAttribute("opacity", (dark * 0.75).toFixed(2));
      el("curtRs").setAttribute("opacity", (dark * 0.75).toFixed(2));
      /* artificial light */
      var col = hex(cctRgb(S.cct)), k = M.eff / 100;
      el("coneA").setAttribute("stop-color", col); el("coneB").setAttribute("stop-color", col);
      cones.forEach(function (c) { c.setAttribute("opacity", (k * 0.55).toFixed(2)); });
      pools.forEach(function (c) { c.setAttribute("fill", col); c.setAttribute("opacity", (k * 0.45).toFixed(2)); });
      glows.forEach(function (c) { c.setAttribute("fill", col); c.setAttribute("opacity", k.toFixed(2)); });
      el("tint").setAttribute("fill", col); el("tint").setAttribute("opacity", (k * 0.12).toFixed(3));
      /* people, sensor, ac, panel */
      el("person").setAttribute("opacity", S.person ? 1 : 0);
      el("sensLed").setAttribute("fill", S.person ? "#2fd16b" : "#8a8f98");
      el("acflow").setAttribute("opacity", (S.ac && M.cooling) ? 1 : (S.ac ? 0.25 : 0));
      el("acTxt").textContent = S.ac ? Math.round(M.setEff) + "°" : "off";
      el("acTxt").setAttribute("fill", S.ac ? "#7cc8ff" : "#8a8f98");
      el("panelScr").setAttribute("opacity", (0.45 + 0.5 * Math.max(k, 0.2)).toFixed(2));

      /* readouts */
      el("o-lux").textContent = Math.round(M.lux / 10) * 10;
      el("o-lux-s").textContent = M.dl > 15 ? "daylight " + Math.round(M.dl / 10) * 10 + " lx" : "artificial light";
      el("o-pw").textContent = Math.round(M.total) + " W";
      el("o-pw-s").textContent = "lights " + Math.round(M.lightsW) + " W · AC " + Math.round(M.acW) + " W";
      el("o-temp").textContent = S.temp.toFixed(1) + "°C";
      el("o-temp-s").textContent = S.ac ? (M.cooling ? "cooling to " + Math.round(M.setEff) + "°" : "holding " + Math.round(M.setEff) + "°") : "AC off";
      el("o-time").textContent = tl.hm; el("o-time-s").textContent = tl.part;

      /* controls labels */
      el("v-dim").textContent = S.dim + "%";
      el("v-cct").textContent = S.cct + "K · " + cctName(S.cct);
      el("v-curt").textContent = S.curt === 0 ? "Open" : S.curt === 100 ? "Closed" : S.curt + "% closed";
      el("v-time").textContent = tl.hm + " · " + tl.part;
      el("v-ac").textContent = S.set + "°";
      [["s-ac", S.ac], ["s-day", S.day], ["s-pres", S.pres], ["s-person", S.person]].forEach(function (a) { el(a[0]).setAttribute("aria-checked", a[1] ? "true" : "false"); });

      /* message */
      var msg = "";
      if (!S.person && S.pres && !S.vacant) msg = "No one detected. Lights and AC will set back in <i>" + Math.max(0, S.vacantIn) + "s</i> (shown in seconds; a real system waits a few minutes).";
      else if (M.vacantNow) msg = "Room is empty: lights off and AC set back to " + Math.round(M.setEff) + "°. <i>Saving about " + Math.max(0, Math.round(M.totalNoPres - M.total)) + " W right now.</i>";
      else if (!S.person && !S.pres) msg = "Presence control is off, so the lights and AC keep running in an empty room.";
      else if (M.note === "daylight" && S.dim > 0) msg = "Daylight dimming: enough natural light, so the lights are at <i>" + Math.round(M.eff) + "%</i> instead of " + S.dim + "%.";
      else if (S.dim === 0 && M.dl < 15) msg = "Lights are off. Try a scene, or raise the brightness.";
      else msg = "Everything responds together. Try a scene, move the sun, or leave the room.";
      el("o-msg").innerHTML = msg;
    }

    /* inputs */
    function bindRange(id, key, parse) {
      el(id).addEventListener("input", function () { S[key] = parse ? parse(this.value) : +this.value; clearScene(); render(); });
    }
    bindRange("c-dim", "dim"); bindRange("c-cct", "cct"); bindRange("c-curt", "curt"); bindRange("c-time", "time", parseFloat);
    function toggle(id, key, after) {
      el(id).addEventListener("click", function () { S[key] = !S[key]; if (after) after(); clearScene(); render(); });
    }
    toggle("s-ac", "ac"); toggle("s-day", "day");
    toggle("s-pres", "pres", resetVacancy); toggle("s-person", "person", resetVacancy);
    function resetVacancy() { S.vacant = false; S.vacantIn = (!S.person && S.pres) ? 5 : null; }
    el("ac-dn").addEventListener("click", function () { S.set = clamp(S.set - 1, 18, 30); clearScene(); render(); });
    el("ac-up").addEventListener("click", function () { S.set = clamp(S.set + 1, 18, 30); clearScene(); render(); });

    /* scenes */
    var SCENES = {
      morning: { dim: 60, cct: 4000, curt: 0, set: 25, ac: true, person: true },
      work:    { dim: 85, cct: 5000, curt: 20, set: 24, ac: true, person: true },
      dinner:  { dim: 35, cct: 2700, curt: 60, set: 24, ac: true, person: true },
      movie:   { dim: 8, cct: 2700, curt: 100, set: 23, ac: true, person: true },
      away:    { dim: 0, cct: 2700, curt: 100, set: 24, ac: false, person: false }
    };
    var chips = document.querySelectorAll("#scenes .chip"), raf = null;
    function clearScene() { chips.forEach(function (c) { c.setAttribute("aria-pressed", "false"); }); }
    function applyScene(name) {
      var T = SCENES[name]; if (!T) return;
      chips.forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.scene === name ? "true" : "false"); });
      var from = { dim: S.dim, cct: S.cct, curt: S.curt, set: S.set };
      S.ac = T.ac; S.person = T.person; S.vacant = false; S.vacantIn = (!S.person && S.pres) ? 5 : null;
      if (raf) cancelAnimationFrame(raf);
      if (reduce) { S.dim = T.dim; S.cct = T.cct; S.curt = T.curt; S.set = T.set; sync(); render(); return; }
      var t0 = performance.now(), dur = 700;
      (function step(now) {
        var t = clamp((now - t0) / dur, 0, 1), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        S.dim = Math.round(lerp(from.dim, T.dim, e)); S.cct = Math.round(lerp(from.cct, T.cct, e) / 100) * 100;
        S.curt = Math.round(lerp(from.curt, T.curt, e)); S.set = Math.round(lerp(from.set, T.set, e));
        sync(); render();
        if (t < 1) raf = requestAnimationFrame(step);
      })(t0);
    }
    function sync() { el("c-dim").value = S.dim; el("c-cct").value = S.cct; el("c-curt").value = S.curt; el("c-time").value = S.time; }
    chips.forEach(function (c) { c.addEventListener("click", function () { applyScene(c.dataset.scene); }); });

    /* physics + presence timer, twice a second */
    setInterval(function () {
      var M = model(), outside = 27 + 6 * M.dayF + 3 * M.dayF * (1 - S.curt / 100);
      if (S.ac) S.temp += (M.setEff - S.temp) * 0.06; else S.temp += (outside - S.temp) * 0.015;
      if (!S.person && S.pres && !S.vacant && S.vacantIn !== null) {
        S.vacantIn -= 0.5; if (S.vacantIn <= 0) { S.vacant = true; S.vacantIn = null; }
      }
      render();
    }, 500);
    render();
  }

  /* =====================================================================
     2. FLOOR PLANS
     ===================================================================== */
  var planSvg = $("#planSvg");
  if (planSvg) {
    var LAYERS = [
      { id: "lights", name: "Lighting", c: "#D49A00", desc: "Ceiling lights on dimmable circuits, grouped into scenes." },
      { id: "panels", name: "Switches & panels", c: "#1B4EE4", desc: "Wall controls at room entrances. Smart switches, or touch panels where you want scenes on the wall." },
      { id: "curtains", name: "Curtains", c: "#A9591A", desc: "Motorised curtain tracks on the main windows." },
      { id: "hvac", name: "Climate (AC)", c: "#0891B2", desc: "AC control per room, by IR controller or gateway, with scheduling." },
      { id: "sensors", name: "Sensors", c: "#7C3AED", desc: "Presence sensors for short-stay rooms, door contact at the entrance and a leak sensor in the kitchen." },
      { id: "security", name: "Door & security", c: "#D1342F", desc: "Smart lock and video door phone (VDP) at the main door." },
      { id: "network", name: "Network", c: "#0F9D58", desc: "Wi-Fi access points and the network cabinet." }
    ];
    var PLANS = {
      "1bhk": {
        W: 760, H: 520, ext: [30, 30, 730, 470],
        rooms: [
          { n: "Kitchen", x: 30, y: 30, w: 180, h: 120, L: [2, 1], sens: 1 },
          { n: "Bath", x: 210, y: 30, w: 100, h: 120, L: [1, 1], sens: 1 },
          { n: "Store", x: 310, y: 30, w: 100, h: 120, L: [1, 1] },
          { n: "Living", x: 30, y: 150, w: 380, h: 320, L: [3, 2], ac: "S" },
          { n: "Bedroom", x: 410, y: 30, w: 320, h: 260, L: [2, 2], ac: "E" },
          { n: "Study", x: 410, y: 290, w: 320, h: 180, L: [2, 1] }
        ],
        doors: [["h", 60, 470, 34, -1], ["h", 225, 150, 34, -1], ["h", 325, 150, 34, -1], ["v", 410, 190, 34, 1]],
        gaps: [["h", 60, 150, 120], ["v", 410, 330, 90]],
        windows: [["v", 30, 230, 410, "Living"], ["h", 60, 30, 170, "Kitchen"], ["h", 470, 30, 670, "Bedroom"], ["h", 260, 470, 370, "Living"], ["v", 730, 330, 430, "Study"]],
        curtains: ["Living", "Bedroom", "Study"],
        panels: [[150, 462], [200, 162], [428, 246], [600, 270]],
        hvacCtl: [], sensorsX: [],
        lock: [106, 463], vdp: [132, 440], contact: [44, 452], ap: [[300, 330]], cab: [360, 100],
        rec: { app: "Wireless (Zigbee) retrofit. For a flat this size, wireless modules behind the existing switch plates give you scenes, AC and lock control without breaking walls.", scope: "Lighting scenes, AC control in the living room and bedroom, curtain motors on the main windows, a smart lock, an optional video door phone and presence sensors in the bath and kitchen.", no: "KNX wiring in a finished flat, DALI lighting, and a rack-based network. They add cost without adding value at this size." }
      },
      "2bhk": {
        W: 760, H: 520, ext: [30, 30, 730, 470],
        rooms: [
          { n: "Kitchen", x: 30, y: 30, w: 180, h: 150, L: [2, 1], sens: 1 },
          { n: "Dining", x: 210, y: 30, w: 180, h: 150, L: [2, 1] },
          { n: "Living", x: 30, y: 180, w: 360, h: 290, L: [3, 2], ac: "S" },
          { n: "Master bedroom", x: 390, y: 30, w: 340, h: 180, L: [2, 2], ac: "E" },
          { n: "Passage", x: 390, y: 210, w: 340, h: 40, L: [3, 1], sens: 1 },
          { n: "Bath", x: 390, y: 250, w: 110, h: 110, L: [1, 1], sens: 1 },
          { n: "Store", x: 390, y: 360, w: 110, h: 110, L: [1, 1], sens: 1 },
          { n: "Bedroom 2", x: 500, y: 250, w: 230, h: 220, L: [2, 2], ac: "S" }
        ],
        doors: [["h", 60, 470, 34, -1], ["v", 390, 390, 34, -1], ["h", 440, 210, 34, -1], ["h", 600, 250, 34, 1], ["h", 410, 250, 34, -1]],
        gaps: [["v", 390, 215, 30], ["h", 210, 180, 180], ["h", 100, 180, 90]],
        windows: [["v", 30, 290, 410, "Living"], ["h", 70, 30, 150, "Kitchen"], ["h", 250, 30, 350, "Dining"], ["h", 470, 30, 650, "Master"], ["v", 730, 320, 440, "Bedroom 2"]],
        curtains: ["Living", "Dining", "Master", "Bedroom 2"],
        panels: [[150, 462], [186, 168], [452, 196], [615, 264], [436, 238]],
        hvacCtl: [[48, 330]],
        sensorsX: [[50, 70, "door"], [60, 40, "leak"]],
        lock: [106, 463], vdp: [132, 440], contact: [44, 452], ap: [[210, 330], [616, 230]], cab: [445, 415],
        rec: { app: "Wireless (Zigbee) retrofit. Smart switches fit behind existing plates, so no wall-breaking is needed in a finished flat.", scope: "Lighting scenes, AC control in three rooms, curtain motors in the living and bedrooms, smart lock, video door phone, presence sensors in the passage, bath and store, and a mesh Wi-Fi setup.", no: "Full KNX wiring in a finished flat, DALI lighting, and a dedicated multi-room audio system unless pre-wiring is possible." }
      },
      "3bhk": {
        W: 760, H: 520, ext: [30, 30, 730, 490],
        rooms: [
          { n: "Kitchen", x: 30, y: 30, w: 170, h: 150, L: [2, 1], sens: 1 },
          { n: "Dining", x: 200, y: 30, w: 190, h: 150, L: [2, 1], ac: "N" },
          { n: "Living", x: 30, y: 180, w: 360, h: 310, L: [3, 3], ac: "S" },
          { n: "Master bedroom", x: 390, y: 30, w: 340, h: 170, L: [3, 2], ac: "E" },
          { n: "Passage", x: 390, y: 200, w: 340, h: 40, L: [3, 1], sens: 1 },
          { n: "Bath 1", x: 390, y: 240, w: 100, h: 100, L: [1, 1], sens: 1 },
          { n: "Bath 2", x: 390, y: 340, w: 100, h: 80, L: [1, 1], sens: 1 },
          { n: "Store", x: 390, y: 420, w: 100, h: 70, L: [1, 1], sens: 1 },
          { n: "Bedroom 2", x: 490, y: 240, w: 120, h: 250, L: [2, 2], ac: "S" },
          { n: "Bedroom 3", x: 610, y: 240, w: 120, h: 250, L: [2, 2], ac: "E" }
        ],
        doors: [["h", 70, 490, 34, -1], ["h", 440, 200, 34, -1], ["h", 520, 240, 34, 1], ["h", 640, 240, 34, 1], ["h", 410, 240, 34, 1], ["v", 390, 360, 34, -1], ["v", 390, 440, 34, -1]],
        gaps: [["v", 390, 205, 30], ["h", 200, 180, 190], ["h", 100, 180, 90]],
        windows: [["v", 30, 300, 440, "Living"], ["h", 60, 30, 140, "Kitchen"], ["h", 240, 30, 340, "Dining"], ["h", 470, 30, 650, "Master"], ["h", 510, 490, 590, "Bedroom 2"], ["v", 730, 330, 430, "Bedroom 3"]],
        curtains: ["Living", "Dining", "Master", "Bedroom 2", "Bedroom 3"],
        panels: [[160, 482], [180, 168], [452, 186], [545, 252], [665, 252], [440, 252]],
        hvacCtl: [[48, 330]],
        sensorsX: [[50, 70, "door"], [60, 40, "leak"]],
        lock: [116, 483], vdp: [142, 460], contact: [54, 472], ap: [[210, 340], [616, 220]], cab: [440, 455],
        rec: { app: "Wireless for a finished home. In a new build, a hybrid works well: KNX for lighting, blinds and climate, with wireless sensors and add-ons.", scope: "Whole-home scenes, AC in four rooms, curtain motors in five windows, smart panels in living and bedrooms, smart lock and video door phone, presence sensors in service areas, structured network with two access points.", no: "Wireless as the only backbone if you plan multi-room audio, a theatre room or later expansion. Plan cabling before finishes in that case." }
      }
    };

    var cur = "2bhk", on = {}; LAYERS.forEach(function (l) { on[l.id] = true; });
    function mk(tag, attrs, parent) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }

    function drawPlan() {
      var P = PLANS[cur]; planSvg.innerHTML = ""; planSvg.setAttribute("viewBox", "0 0 " + P.W + " " + P.H);
      var counts = {}; LAYERS.forEach(function (l) { counts[l.id] = 0; });
      var g0 = mk("g", {}, planSvg);
      mk("rect", { x: P.ext[0], y: P.ext[1], width: P.ext[2] - P.ext[0], height: P.ext[3] - P.ext[1], fill: "#FBFAF7" }, g0);
      P.rooms.forEach(function (r) { mk("rect", { x: r.x, y: r.y, width: r.w, height: r.h, fill: "none", stroke: "#1B1F27", "stroke-width": 3 }, g0); });
      mk("rect", { x: P.ext[0], y: P.ext[1], width: P.ext[2] - P.ext[0], height: P.ext[3] - P.ext[1], fill: "none", stroke: "#1B1F27", "stroke-width": 6 }, g0);
      /* gaps (open plan) and doors */
      (P.gaps || []).forEach(function (g) { if (g[0] === "h") mk("line", { x1: g[1], y1: g[2], x2: g[1] + g[3], y2: g[2], stroke: "#FBFAF7", "stroke-width": 6 }, g0); else mk("line", { x1: g[1], y1: g[2], x2: g[1], y2: g[2] + g[3], stroke: "#FBFAF7", "stroke-width": 6 }, g0); });
      P.doors.forEach(function (d) {
        var o = d[0], x = d[1], y = d[2], L = d[3], s = d[4];
        if (o === "h") {
          mk("line", { x1: x, y1: y, x2: x + L, y2: y, stroke: "#FBFAF7", "stroke-width": 7 }, g0);
          mk("line", { x1: x, y1: y, x2: x, y2: y + s * L, stroke: "#1B1F27", "stroke-width": 1.5 }, g0);
          mk("path", { d: "M" + (x + L) + " " + y + " A" + L + " " + L + " 0 0 " + (s === 1 ? 1 : 0) + " " + x + " " + (y + s * L), fill: "none", stroke: "#9AA0AA", "stroke-width": 1 }, g0);
        } else {
          mk("line", { x1: x, y1: y, x2: x, y2: y + L, stroke: "#FBFAF7", "stroke-width": 7 }, g0);
          mk("line", { x1: x, y1: y, x2: x + s * L, y2: y, stroke: "#1B1F27", "stroke-width": 1.5 }, g0);
          mk("path", { d: "M" + x + " " + (y + L) + " A" + L + " " + L + " 0 0 " + (s === 1 ? 0 : 1) + " " + (x + s * L) + " " + y, fill: "none", stroke: "#9AA0AA", "stroke-width": 1 }, g0);
        }
      });
      /* windows */
      P.windows.forEach(function (w) {
        if (w[0] === "h") { var y = w[2]; mk("line", { x1: w[1], y1: y, x2: w[3], y2: y, stroke: "#FBFAF7", "stroke-width": 6 }, g0); mk("line", { x1: w[1], y1: y - 1.5, x2: w[3], y2: y - 1.5, stroke: "#6FA8D8", "stroke-width": 1.5 }, g0); mk("line", { x1: w[1], y1: y + 1.5, x2: w[3], y2: y + 1.5, stroke: "#6FA8D8", "stroke-width": 1.5 }, g0); }
        else { var x = w[1]; mk("line", { x1: x, y1: w[2], x2: x, y2: w[3], stroke: "#FBFAF7", "stroke-width": 6 }, g0); mk("line", { x1: x - 1.5, y1: w[2], x2: x - 1.5, y2: w[3], stroke: "#6FA8D8", "stroke-width": 1.5 }, g0); mk("line", { x1: x + 1.5, y1: w[2], x2: x + 1.5, y2: w[3], stroke: "#6FA8D8", "stroke-width": 1.5 }, g0); }
      });
      /* labels */
      P.rooms.forEach(function (r) {
        if (r.n === "Passage") return;
        var small = r.w <= 120;
        var t = mk("text", { x: r.x + 9, y: small ? r.y + r.h - (r.ac ? 26 : 8) : r.y + 20, "class": "rm", style: small ? "font-size:9px" : "" }, g0); t.textContent = r.n;
      });

      var layerG = {}; LAYERS.forEach(function (l) { layerG[l.id] = mk("g", { "data-layer": l.id, style: "display:" + (on[l.id] ? "block" : "none") }, planSvg); });
      function dot(layer, x, y, shape, label) {
        var l = LAYERS.filter(function (z) { return z.id === layer; })[0], g = mk("g", {}, layerG[layer]);
        var t = mk("title", {}, g); t.textContent = label;
        if (shape === "circle") { mk("circle", { cx: x, cy: y, r: 6, fill: "#fff", stroke: l.c, "stroke-width": 2 }, g); mk("circle", { cx: x, cy: y, r: 2, fill: l.c }, g); }
        else if (shape === "sq") { mk("rect", { x: x - 6, y: y - 8, width: 12, height: 16, rx: 2, fill: l.c }, g); mk("rect", { x: x - 3.5, y: y - 5.5, width: 7, height: 6, fill: "#fff", opacity: .85 }, g); }
        else if (shape === "dia") { mk("path", { d: "M" + x + " " + (y - 8) + "L" + (x + 8) + " " + y + "L" + x + " " + (y + 8) + "L" + (x - 8) + " " + y + "Z", fill: l.c }, g); mk("circle", { cx: x, cy: y, r: 2.5, fill: "#fff" }, g); }
        else if (shape === "rectH") { mk("rect", { x: x - 14, y: y - 5, width: 28, height: 10, rx: 3, fill: l.c }, g); }
        else if (shape === "rectV") { mk("rect", { x: x - 5, y: y - 14, width: 10, height: 28, rx: 3, fill: l.c }, g); }
        else if (shape === "wifi") { mk("circle", { cx: x, cy: y, r: 9, fill: "#fff", stroke: l.c, "stroke-width": 2 }, g); mk("path", { d: "M" + (x - 5) + " " + (y - 1) + "q5 -5 10 0M" + (x - 2.5) + " " + (y + 1.5) + "q2.5 -2.5 5 0", fill: "none", stroke: l.c, "stroke-width": 1.6, "stroke-linecap": "round" }, g); mk("circle", { cx: x, cy: y + 4, r: 1.3, fill: l.c }, g); }
        else if (shape === "cab") { mk("rect", { x: x - 9, y: y - 9, width: 18, height: 18, rx: 2, fill: l.c }, g); mk("path", { d: "M" + (x - 5) + " " + (y - 3) + "h10M" + (x - 5) + " " + (y + 1) + "h10M" + (x - 5) + " " + (y + 5) + "h10", stroke: "#fff", "stroke-width": 1.4 }, g); }
        counts[layer]++;
      }
      P.rooms.forEach(function (r) {
        var c = r.L[0], rw = r.L[1];
        for (var i = 0; i < c; i++) for (var j = 0; j < rw; j++) {
          var x = r.x + r.w * (i + 0.5) / c, y = r.y + r.h * (j + 0.5) / rw + (r.n === "Living" ? -10 : 0);
          if (r.n === "Passage") y = r.y + r.h / 2;
          dot("lights", x, y, "circle", r.n + ": dimmable ceiling light");
        }
        if (r.ac) {
          var ax = r.x + r.w / 2, ay = r.y + r.h / 2, sh = "rectH";
          if (r.ac === "S") { ay = r.y + r.h - 12; ax = r.x + r.w * 0.5; }
          if (r.ac === "N") { ay = r.y + 12; ax = r.x + r.w * 0.55; }
          if (r.ac === "E") { ax = r.x + r.w - 12; ay = r.y + r.h * 0.45; sh = "rectV"; }
          dot("hvac", ax, ay, sh, r.n + ": AC control");
        }
        if (r.sens) dot("sensors", r.n === "Passage" ? r.x + r.w * 0.33 : r.x + r.w / 2, r.y + r.h / 2 + (r.n === "Kitchen" ? 22 : 0), "dia", r.n + ": presence sensor");
      });
      P.panels.forEach(function (p) { dot("panels", p[0], p[1], "sq", "Smart switch / touch panel"); });
      P.hvacCtl.forEach(function (p) { /* central thermostat is a panel function; no extra marker */ });
      P.sensorsX.forEach(function (s) { /* door contact + leak, placed near entrance / kitchen */ });
      dot("sensors", P.contact[0], P.contact[1], "dia", "Door contact sensor");
      var kit = P.rooms[0]; dot("sensors", kit.x + 30, kit.y + kit.h - 18, "dia", "Kitchen: leak sensor");
      dot("security", P.lock[0], P.lock[1], "sq", "Smart door lock");
      dot("security", P.vdp[0], P.vdp[1], "sq", "Video door phone (indoor monitor)");
      P.ap.forEach(function (a) { dot("network", a[0], a[1], "wifi", "Wi-Fi access point"); });
      dot("network", P.cab[0], P.cab[1], "cab", "Network cabinet");
      /* curtains */
      P.windows.forEach(function (w) {
        if (P.curtains.indexOf(w[4]) < 0) return;
        var l = LAYERS[2], g = mk("g", {}, layerG.curtains), t = mk("title", {}, g); t.textContent = w[4] + ": motorised curtain";
        if (w[0] === "h") { var yy = w[2] + (w[2] < 100 ? 10 : -10); mk("line", { x1: w[1], y1: yy, x2: w[3], y2: yy, stroke: l.c, "stroke-width": 4, "stroke-dasharray": "7 4", "stroke-linecap": "round" }, g); }
        else { var xx = w[1] + (w[1] < 100 ? 10 : -10); mk("line", { x1: xx, y1: w[2], x2: xx, y2: w[3], stroke: l.c, "stroke-width": 4, "stroke-dasharray": "7 4", "stroke-linecap": "round" }, g); }
        counts.curtains++;
      });
      return counts;
    }

    function renderUI() {
      var counts = drawPlan(), P = PLANS[cur];
      var lw = $("#layers"); lw.innerHTML = "";
      LAYERS.forEach(function (l) {
        var b = document.createElement("button"); b.className = "lyr"; b.style.setProperty("--c", l.c); b.setAttribute("aria-pressed", on[l.id] ? "true" : "false");
        b.innerHTML = "<i></i>" + l.name + " <b>" + counts[l.id] + "</b>";
        b.addEventListener("click", function () { on[l.id] = !on[l.id]; b.setAttribute("aria-pressed", on[l.id] ? "true" : "false"); var g = planSvg.querySelector('[data-layer="' + l.id + '"]'); if (g) g.style.display = on[l.id] ? "block" : "none"; });
        lw.appendChild(b);
      });
      var lg = $("#legend"), total = 0; lg.innerHTML = "";
      LAYERS.forEach(function (l) { total += counts[l.id]; var d = document.createElement("div"); d.style.setProperty("--c", l.c); d.innerHTML = "<i></i><div>" + l.name + "<span>" + l.desc + "</span></div><b>" + counts[l.id] + "</b>"; lg.appendChild(d); });
      var t = document.createElement("div"); t.style.setProperty("--c", "#14171C"); t.innerHTML = "<i></i><div><b>Total placements</b></div><b>" + total + "</b>"; lg.appendChild(t);
      $("#rec-app").textContent = P.rec.app; $("#rec-scope").textContent = P.rec.scope; $("#rec-no").textContent = P.rec.no;
    }
    document.querySelectorAll(".tab").forEach(function (t) {
      t.addEventListener("click", function () {
        cur = t.dataset.plan; document.querySelectorAll(".tab").forEach(function (x) { x.setAttribute("aria-selected", x === t ? "true" : "false"); });
        renderUI();
      });
    });
    renderUI();
  }
})();
