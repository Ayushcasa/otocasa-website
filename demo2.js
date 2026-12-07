/* OTOCASA — interactive demos, part 2: building dashboard, parking, DALI, topology, layers, chooser */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  function mk(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function h(tag, cls, html, parent) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    if (parent) parent.appendChild(n);
    return n;
  }
  function hex(c) { return "#" + c.map(function (v) { return ("0" + Math.round(v).toString(16)).slice(-2); }).join(""); }
  function hx(s) { return [1, 3, 5].map(function (i) { return parseInt(s.substr(i, 2), 16); }); }
  function mix(a, b, t) { var A = hx(a), B = hx(b); return hex(A.map(function (v, i) { return lerp(v, B[i], t); })); }
  function pad(n) { return ("0" + n).slice(-2); }

  /* =====================================================================
     1. BUILDING DASHBOARD  (illustrative loads and occupancy)
     ===================================================================== */
  function P(r) { var a = [], i, j; for (i = 0; i < 24; i++) a.push(0); r.forEach(function (x) { for (j = x[0]; j < x[1]; j++) a[j] = x[2]; }); return a; }
  var DUSK = { b: P([[0, 6, 1], [18, 24, 1]]), a: P([[0, 5, .4], [18, 23, 1], [23, 24, .4]]) };
  var PRE = {
    office: { label: "Office floor", note: "", sched: [8, 20], zones: [
      { n: "Open workspace", L: 18, A: 40, dl: .5, occ: P([[8, 9, .35], [9, 13, .85], [13, 14, .45], [14, 18, .85], [18, 19, .4], [19, 20, .1]]) },
      { n: "Meeting rooms", L: 4, A: 10, dl: .2, occ: P([[9, 12, .5], [14, 17, .55]]) },
      { n: "Reception and lobby", L: 3, A: 6, dl: .6, occ: P([[8, 19, .6]]) },
      { n: "Corridors and washrooms", L: 5, A: 0, min: .25, occ: P([[8, 19, .4]]) },
      { n: "Server room", L: .5, A: 8, fixed: true, sched: [0, 24], occ: P([[0, 24, 1]]) }] },
    mall: { label: "Shopping mall", sched: [9, 23], zones: [
      { n: "Atrium and common areas", L: 40, A: 90, dl: .5, min: .3, occ: P([[9, 10, .2], [10, 12, .6], [12, 14, .8], [14, 17, .6], [17, 21, .9], [21, 22, .5], [22, 23, .15]]) },
      { n: "Retail units", L: 60, A: 80, dl: .1, min: .7, occ: P([[9, 10, .2], [10, 12, .5], [12, 14, .7], [14, 17, .55], [17, 21, .85], [21, 22, .5]]) },
      { n: "Food court", L: 20, A: 40, dl: .3, occ: P([[11, 12, .3], [12, 15, .8], [15, 19, .35], [19, 22, .85], [22, 23, .2]]), sched: [10, 23] },
      { n: "Parking levels", L: 15, A: 0, min: .2, sched: [0, 24], occ: P([[0, 6, .05], [6, 9, .2], [9, 22, .5], [22, 24, .15]]) },
      { n: "Back of house", L: 8, A: 10, occ: P([[8, 22, .4]]), sched: [8, 22] }] },
    hotel: { label: "Hotel", note: " Guest rooms assume lights and AC are left running in about 70% of rooms, as happens without key-card control.", sched: [0, 24], zones: [
      { n: "Guest rooms", L: 30, A: 120, dl: .1, bf: .7, occ: P([[0, 6, .75], [6, 9, .55], [9, 17, .3], [17, 19, .5], [19, 24, .8]]) },
      { n: "Lobby and public areas", L: 8, A: 20, dl: .5, min: .3, occ: P([[0, 6, .2], [6, 10, .6], [10, 17, .45], [17, 22, .7], [22, 24, .3]]) },
      { n: "Restaurant", L: 8, A: 18, occ: P([[7, 10, .6], [12, 15, .7], [19, 23, .8]]), sched: [6, 23] },
      { n: "Banquet and conference", L: 12, A: 30, occ: P([[10, 13, .3], [18, 23, .6]]), sched: [9, 23] },
      { n: "Corridors", L: 12, A: 0, min: .3, occ: P([[0, 24, .3]]) },
      { n: "Back of house", L: 6, A: 10, occ: P([[6, 22, .5]]), sched: [6, 22] }] },
    health: { label: "Hospital", sched: [0, 24], zones: [
      { n: "OPD and clinics", L: 12, A: 30, dl: .3, occ: P([[9, 13, .8], [13, 14, .3], [14, 17, .7]]), sched: [8, 18] },
      { n: "Wards", L: 20, A: 40, dl: .2, min: .3, occ: P([[0, 6, .6], [6, 22, .85], [22, 24, .6]]) },
      { n: "OT and ICU (critical)", L: 10, A: 35, fixed: true, occ: P([[0, 24, 1]]) },
      { n: "Corridors and waiting", L: 10, A: 8, dl: .3, min: .5, occ: P([[0, 24, .5]]) },
      { n: "Administration", L: 5, A: 12, occ: P([[9, 13, .8], [13, 14, .4], [14, 17, .8]]), sched: [9, 18] }] },
    gov: { label: "Government building", sched: [9, 18], zones: [
      { n: "Offices", L: 25, A: 55, dl: .5, occ: P([[9, 10, .4], [10, 13, .8], [13, 14, .4], [14, 17, .8], [17, 18, .3]]) },
      { n: "Public counters", L: 8, A: 15, occ: P([[10, 13, .7], [13, 14, .3], [14, 16, .6]]), sched: [9, 17] },
      { n: "Conference and auditorium", L: 12, A: 35, occ: P([[11, 13, .4], [15, 17, .3]]) },
      { n: "Corridors and stairs", L: 8, A: 0, min: .3, occ: P([[9, 18, .35]]), sched: [8, 19] },
      { n: "Records and server room", L: 1, A: 10, fixed: true, sched: [0, 24], occ: P([[0, 24, 1]]) },
      { n: "Facade and campus lighting", L: 10, A: 0, ext: DUSK, occ: P([]) }] },
    tower: { label: "Residential tower (common areas)", note: " Common-area lighting and amenities only. Conventional assumes corridor, lobby and basement lights stay fully on all night, as in many existing buildings.", sched: [0, 24], zones: [
      { n: "Lobbies and lift lobbies", L: 20, A: 0, dl: .3, min: .4, occ: P([[0, 5, .1], [5, 10, .5], [10, 17, .25], [17, 23, .5], [23, 24, .15]]) },
      { n: "Corridors and staircases", L: 25, A: 0, min: .25, occ: P([[0, 6, .05], [6, 10, .3], [10, 17, .1], [17, 23, .3], [23, 24, .05]]) },
      { n: "Amenities (gym, clubhouse)", L: 10, A: 30, occ: P([[5, 9, .5], [9, 16, .1], [16, 22, .6]]), sched: [5, 22] },
      { n: "Pumps and services", L: 3, A: 12, fixed: true, occ: P([[0, 24, 1]]) },
      { n: "Basement parking", L: 25, A: 0, min: .2, occ: P([[0, 6, .05], [6, 10, .4], [10, 17, .15], [17, 23, .45], [23, 24, .1]]) },
      { n: "Facade and landscape", L: 15, A: 0, ext: DUSK, occ: P([]) }] }
  };
  var SETBACK = .35;
  function dayF(hr) { return Math.max(0, Math.sin(Math.PI * (hr + .5 - 6) / 12)); }
  function inSched(z, def, hr) { var s = z.sched || def; return hr >= s[0] && hr < s[1]; }
  function zoneAt(z, def, hr) {
    var o = z.occ[hr], r = { occ: o, bL: 0, bA: 0, aL: 0, aA: 0, state: "off", lights: 0, ac: "AC off" };
    if (z.ext) {
      r.bL = z.L * z.ext.b[hr]; r.aL = z.L * z.ext.a[hr];
      r.lights = Math.round(100 * z.ext.a[hr]); r.state = r.aL > 0 ? (z.ext.a[hr] < 1 ? "dim" : "on") : "off"; r.ac = "";
      return r;
    }
    var on = inSched(z, def, hr) || o > .05, bf = z.bf || 1;
    if (z.fixed) { r.bL = r.aL = z.L; r.bA = r.aA = z.A; r.state = "fixed"; r.lights = 100; r.ac = "AC as normal"; return r; }
    r.bL = on ? z.L * bf : 0; r.bA = on ? z.A * bf : 0;
    var eff = on ? Math.max(o, z.min || 0) : 0, dfs = 1 - (z.dl || 0) * .6 * dayF(hr);
    r.aL = Math.min(z.L * eff * dfs, r.bL);
    r.aA = on ? Math.min(z.A * (SETBACK + (1 - SETBACK) * o), r.bA) : 0;
    r.lights = Math.round(100 * eff * dfs);
    if (o > .05) { r.state = "occ"; r.ac = z.A ? "AC on" : ""; }
    else if (on && eff > 0) { r.state = "stand"; r.ac = z.A ? "AC set back" : ""; }
    else if (on) { r.state = "stand"; r.ac = z.A ? "AC set back" : ""; }
    else { r.state = "off"; r.ac = z.A ? "AC off" : ""; }
    if (r.aL === 0 && r.aA === 0) r.state = "off";
    return r;
  }

  function initBuilding(root) {
    var def = PRE[root.getAttribute("data-key")] || PRE.office, Z = def.zones, hr = 10, playing = false, timer = null;
    var per = [], tB = 0, tA = 0, mx = 0, i, z;
    for (i = 0; i < 24; i++) {
      var b = 0, a = 0;
      Z.forEach(function (zz) { var r = zoneAt(zz, def.sched, i); b += r.bL + r.bA; a += r.aL + r.aA; });
      per.push({ b: b, a: a }); tB += b; tA += a; mx = Math.max(mx, b, a);
    }
    var saved = tB ? Math.round(100 * (tB - tA) / tB) : 0;
    root.innerHTML = "";
    var top = h("div", "bd-top", "", root);
    var cards = [["bd-b", "Conventional", "lights and AC at full during operating hours"], ["bd-a", "With automation", "lights follow presence and daylight, AC sets back"], ["bd-s", "Saving today", ""]];
    cards.forEach(function (c) { h("div", "bd-card " + c[0], "<span>" + c[1] + "</span><b></b><small>" + c[2] + "</small>", top); });
    var ctl = h("div", "bd-ctl", "", root);
    var play = h("button", "chip", "Play the day", ctl); play.type = "button";
    var lab = h("label", "bd-time", "Time <output></output>", ctl); lab.setAttribute("for", "bd-hr");
    var rng = h("input", "", null, ctl); rng.type = "range"; rng.id = "bd-hr"; rng.min = 0; rng.max = 23; rng.step = 1; rng.value = hr;
    rng.setAttribute("aria-label", "Hour of the day");
    var out = lab.querySelector("output");
    var zones = h("div", "bd-zones", "", root);
    var tiles = Z.map(function (zz) {
      var t = h("div", "bd-zone", "<h4>" + zz.n + "</h4><div class='bar'><i></i></div><p class='st'></p><p class='kw'></p>", zones);
      return t;
    });
    var chartBox = h("div", "bd-chart", "", root);
    var W = 720, H = 190, L = 46, R = 12, T = 14, B = 28, cw = W - L - R, ch = H - T - B;
    var svg = mk("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Power through the day, conventional compared with automated" }, chartBox);
    var X = function (v) { return L + cw * v / 24; }, Y = function (v) { return T + ch * (1 - v / (mx * 1.08 || 1)); };
    [0, .5, 1].forEach(function (f) {
      var v = mx * 1.08 * f; mk("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: "#2B313B" }, svg);
      var t = mk("text", { x: L - 8, y: Y(v) + 4, "text-anchor": "end", "class": "ax" }, svg); t.textContent = Math.round(v);
    });
    [0, 6, 12, 18, 24].forEach(function (v) { var t = mk("text", { x: X(v), y: H - 8, "text-anchor": v === 24 ? "end" : v === 0 ? "start" : "middle", "class": "ax" }, svg); t.textContent = pad(v) + ":00"; });
    var ut = mk("text", { x: L + 6, y: 11, "class": "ax" }, svg); ut.textContent = "kW";
    function stepPath(key) {
      var d = "M" + X(0) + " " + Y(per[0][key]);
      for (var k = 0; k < 24; k++) d += " L" + X(k) + " " + Y(per[k][key]) + " L" + X(k + 1) + " " + Y(per[k][key]);
      return d;
    }
    var pb = stepPath("b"), pa = stepPath("a");
    mk("path", { d: pb + " L" + X(24) + " " + Y(0) + " L" + X(0) + " " + Y(0) + " Z", fill: "#8a8f98", opacity: .16 }, svg);
    mk("path", { d: pa + " L" + X(24) + " " + Y(0) + " L" + X(0) + " " + Y(0) + " Z", fill: "#3ecf7a", opacity: .22 }, svg);
    mk("path", { d: pb, fill: "none", stroke: "#9aa0aa", "stroke-width": 2 }, svg);
    mk("path", { d: pa, fill: "none", stroke: "#5b8bff", "stroke-width": 2.4 }, svg);
    var mark = mk("line", { y1: T, y2: T + ch, stroke: "#fff", "stroke-width": 1.5, "stroke-dasharray": "4 4" }, svg);
    var lg = h("p", "bd-leg", "<i style='background:#9aa0aa'></i>Conventional <i style='background:#5b8bff'></i>With automation <i style='background:#3ecf7a;opacity:.6'></i>Energy avoided", chartBox);
    h("p", "demo-note", "Illustrative loads and occupancy for a typical " + def.label.toLowerCase() + ", not measurements. Conventional means lights and AC run at their normal level through operating hours. " + (def.note || "") + " Real results depend on how the building is used; we measure them with energy monitoring.", root);

    function fmt(v) { return v >= 100 ? Math.round(v) : v.toFixed(1); }
    function render() {
      out.textContent = pad(hr) + ":00";
      rng.value = hr;
      Z.forEach(function (zz, j) {
        var r = zoneAt(zz, def.sched, hr), t = tiles[j];
        t.className = "bd-zone s-" + r.state;
        t.querySelector(".bar i").style.width = (zz.ext ? r.lights : Math.round(100 * r.occ)) + "%";
        var st = zz.ext ? (r.state === "off" ? "Off (daylight)" : r.state === "dim" ? "Dimmed after midnight schedule" : "On, dusk to late evening")
               : r.state === "fixed" ? "Critical: never set back"
               : r.state === "occ" ? "Occupied · lights " + r.lights + "%"
               : r.state === "stand" ? "Empty · lights " + r.lights + "%" : "Closed · off";
        t.querySelector(".st").textContent = st + (r.ac && !zz.ext ? " · " + r.ac : "");
        t.querySelector(".kw").textContent = fmt(r.aL + r.aA) + " kW now (conventional " + fmt(r.bL + r.bA) + ")";
      });
      var c = per[hr];
      top.querySelector(".bd-b b").textContent = fmt(c.b) + " kW";
      top.querySelector(".bd-a b").textContent = fmt(c.a) + " kW";
      top.querySelector(".bd-s b").textContent = saved + "%";
      top.querySelector(".bd-s small").textContent = "about " + Math.round(tB - tA) + " kWh of " + Math.round(tB) + " kWh over the day";
      var xv = X(hr + .5); mark.setAttribute("x1", xv); mark.setAttribute("x2", xv);
    }
    rng.addEventListener("input", function () { hr = +this.value; render(); });
    function stop() { playing = false; clearInterval(timer); play.textContent = "Play the day"; play.setAttribute("aria-pressed", "false"); }
    play.setAttribute("aria-pressed", "false");
    play.addEventListener("click", function () {
      if (playing) { stop(); return; }
      playing = true; play.textContent = "Pause"; play.setAttribute("aria-pressed", "true");
      timer = setInterval(function () { hr = (hr + 1) % 24; render(); }, 650);
    });
    render();
  }

  /* =====================================================================
     2. SMART PARKING
     ===================================================================== */
  function initParking(root) {
    root.innerHTML = "";
    var COLS = 8, BW = 70, X0 = 120, TOPY = 56, BOTY = 250, BH = 66;
    var bays = [], occ = [], i, r;
    var order = [];
    for (i = 0; i < COLS; i++) { order.push(i); order.push(COLS + i); }
    var stats = h("div", "pk-stats", "", root);
    var S = [["pk-free", "Free bays"], ["pk-occ", "Occupied"], ["pk-a", "Zone A free"], ["pk-b", "Zone B free"], ["pk-w", "Lighting now"]];
    S.forEach(function (s) { h("div", s[0], "<b></b><span>" + s[1] + "</span>", stats); });
    var box = h("div", "pk-view", "", root);
    var svg = mk("svg", { viewBox: "0 0 720 340", role: "img", "aria-label": "Car park with bay sensors, guidance lights, zone counters and presence-based lighting" }, box);
    mk("rect", { width: 720, height: 340, fill: "#171b22" }, svg);
    var seg = [];
    for (i = 0; i < 4; i++) seg.push({ x: X0 + i * 2 * BW, w: 2 * BW, until: 0, lvl: .2, el: null, glow: null });
    seg.forEach(function (s) {
      s.el = mk("rect", { x: s.x, y: 122, width: s.w, height: 76, fill: "#ffe3a3", opacity: .08 }, svg);
    });
    mk("rect", { x: 0, y: 122, width: X0, height: 76, fill: "#1f242d" }, svg);
    mk("path", { d: "M0 160H" + (X0 + COLS * BW), stroke: "#3a4150", "stroke-dasharray": "10 10" }, svg);
    var path = mk("path", { d: "", fill: "none", stroke: "#3ecf7a", "stroke-width": 5, "stroke-linecap": "round", "stroke-dasharray": "2 12", opacity: 0 }, svg);
    var enter = mk("text", { x: 14, y: 146, "class": "pk-t", fill: "#8E8B84" }, svg); enter.textContent = "ENTRY →";
    /* bays */
    for (i = 0; i < 2 * COLS; i++) {
      var col = i % COLS, top = i < COLS, bx = X0 + col * BW, by = top ? TOPY : BOTY;
      var g = mk("g", { tabindex: 0, role: "button", "aria-pressed": "false", "aria-label": "Bay " + (i + 1) + ", free. Press to park or remove a car." }, svg);
      mk("rect", { x: bx + 3, y: by, width: BW - 6, height: BH, fill: "#222833", stroke: "#4a5262", "stroke-width": 1.5 }, g);
      var car = mk("g", { opacity: 0 }, g);
      mk("rect", { x: bx + 14, y: by + 8, width: BW - 28, height: BH - 16, rx: 9, fill: "#7a8497" }, car);
      mk("rect", { x: bx + 19, y: by + (top ? 18 : 12), width: BW - 38, height: 14, rx: 3, fill: "#2d3442" }, car);
      var led = mk("circle", { cx: bx + BW / 2, cy: top ? by + BH + 10 : by - 10, r: 5.5, fill: "#3ecf7a" }, g);
      var lab = mk("text", { x: bx + BW / 2, y: top ? by - 8 : by + BH + 18, "text-anchor": "middle", "class": "pk-t", fill: "#8E8B84" }, g); lab.textContent = i + 1;
      bays.push({ g: g, car: car, led: led, i: i, col: col, top: top, bx: bx, by: by });
      occ.push(false);
      (function (idx) {
        g.addEventListener("click", function () { toggle(idx, true); });
        g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(idx, true); } });
      })(i);
    }
    /* signs */
    function sign(x, y, wd, id, txt) {
      var g = mk("g", {}, svg);
      mk("rect", { x: x, y: y, width: wd, height: 28, rx: 4, fill: "#0b0e13", stroke: "#3a4150" }, g);
      var t = mk("text", { x: x + wd / 2, y: y + 20, "text-anchor": "middle", "class": "pk-s", id: id }, g); t.textContent = txt;
      return t;
    }
    var sA = sign(X0 + 2 * BW - 52, 165, 104, "sgA", ""), sB = sign(X0 + 6 * BW - 52, 165, 104, "sgB", "");
    var sE = sign(10, 160, 100, "sgE", "");
    var msg = h("div", "pk-msg", "", root); msg.setAttribute("role", "status"); msg.setAttribute("aria-live", "polite");
    var ctl = h("div", "pk-ctl", "", root);
    var btnIn = h("button", "chip", "A car arrives", ctl), btnOut = h("button", "chip", "A car leaves", ctl);
    var btnFill = h("button", "chip", "Fill the lot", ctl), btnClr = h("button", "chip", "Empty the lot", ctl);
    [btnIn, btnOut, btnFill, btnClr].forEach(function (b) { b.type = "button"; });
    h("p", "demo-note", "Click or press any bay to park or remove a car. Each bay has a sensor and an indicator: green is free, red is taken. Lighting idles at a low level and rises where there is activity. Lighting figures are illustrative.", root);

    var SEG_W = 40, SEG_IDLE = .2;
    function segOf(bay) { return Math.floor(bay.col / 2); }
    function toggle(idx, user) {
      occ[idx] = !occ[idx];
      var b = bays[idx];
      activity(segOf(b));
      if (occ[idx]) { say("Bay " + label(idx) + " taken. The counters updated and the lights above it came up."); }
      else say("Bay " + label(idx) + " free again.");
      draw();
    }
    function label(idx) { return String(idx + 1); }
    function activity(s) { seg[s].until = Date.now() + 7000; }
    function say(t) { msg.textContent = t; }
    function nearestFree() { for (var k = 0; k < order.length; k++) if (!occ[order[k]]) return order[k]; return -1; }
    btnIn.addEventListener("click", function () {
      var idx = nearestFree();
      if (idx < 0) { say("Lot full. The entry sign shows FULL."); return; }
      var b = bays[idx];
      path.setAttribute("d", "M20 160H" + (b.bx + BW / 2) + "V" + (b.top ? b.by + BH : b.by));
      path.setAttribute("opacity", 1);
      for (var s = 0; s <= segOf(b); s++) activity(s);
      setTimeout(function () { occ[idx] = true; path.setAttribute("opacity", 0); draw(); say("Guided to bay " + label(idx) + ", the nearest free bay."); }, 1600);
      say("Guidance lights lead the car to bay " + label(idx) + ".");
      draw();
    });
    btnOut.addEventListener("click", function () {
      var o = []; occ.forEach(function (v, k) { if (v) o.push(k); });
      if (!o.length) { say("No cars to remove."); return; }
      toggle(o[Math.floor(Math.random() * o.length)]);
    });
    btnFill.addEventListener("click", function () { occ = occ.map(function () { return true; }); seg.forEach(function (_, s) { activity(s); }); say("All bays taken. The entry sign shows FULL."); draw(); });
    btnClr.addEventListener("click", function () { occ = occ.map(function () { return false; }); say("Lot empty. Lights idle at a low level."); draw(); });

    function zoneFree(z) { var n = 0; bays.forEach(function (b, k) { if (!occ[k] && (b.col < 4) === (z === "A")) n++; }); return n; }
    function draw() {
      var free = occ.filter(function (v) { return !v; }).length;
      bays.forEach(function (b, k) {
        b.car.setAttribute("opacity", occ[k] ? 1 : 0);
        b.led.setAttribute("fill", occ[k] ? "#ff5c4d" : "#3ecf7a");
        b.g.setAttribute("aria-pressed", occ[k] ? "true" : "false");
        b.g.setAttribute("aria-label", "Bay " + label(k) + ", " + (occ[k] ? "taken" : "free") + ". Press to " + (occ[k] ? "remove the car." : "park a car."));
      });
      var fa = zoneFree("A"), fb = zoneFree("B");
      sA.textContent = "A  " + fa; sB.textContent = "B  " + fb; sE.textContent = free ? "FREE " + free : "FULL";
      sE.setAttribute("fill", free ? "#3ecf7a" : "#ff5c4d");
      [sA, sB].forEach(function (t, k) { t.setAttribute("fill", (k ? fb : fa) ? "#3ecf7a" : "#ff5c4d"); });
      root.querySelector(".pk-free b").textContent = free;
      root.querySelector(".pk-occ b").textContent = 2 * COLS - free;
      root.querySelector(".pk-a b").textContent = fa;
      root.querySelector(".pk-b b").textContent = fb;
      light();
    }
    function light() {
      var now = Date.now(), w = 0;
      seg.forEach(function (s) {
        s.lvl = now < s.until ? 1 : SEG_IDLE;
        s.el.setAttribute("opacity", (.07 + .33 * s.lvl).toFixed(2));
        w += SEG_W * s.lvl;
      });
      root.querySelector(".pk-w b").textContent = Math.round(w) + " W";
      root.querySelector(".pk-w span").textContent = "always-on: " + SEG_W * seg.length + " W";
    }
    [0, 3, 4, 9, 10, 13].forEach(function (k) { occ[k] = true; });
    draw(); say("Click a bay, or press “A car arrives”.");
    setInterval(light, 500);
  }

  /* =====================================================================
     3. DALI
     ===================================================================== */
  function initDali(root) {
    root.innerHTML = "";
    var ROWS = 4, COLS = 6, rowNames = "ABCD", FW = 84, FH = 16;
    var fx = [], sel = {}, groups = [[], [], []], GC = ["#F5A524", "#2BB5A0", "#A07BFF"];
    var state = { day: true, dl: 60 };
    var f, r, c;
    var wrap = h("div", "dl-wrap", "", root);
    var view = h("div", "dl-view", "", wrap);
    var svg = mk("svg", { viewBox: "0 0 700 330", role: "group", "aria-label": "Office ceiling with 24 addressable fixtures in four rows" }, view);
    mk("rect", { width: 700, height: 330, fill: "#171b22" }, svg);
    var win = mk("rect", { x: 30, y: 8, width: 640, height: 20, fill: "#8FC4F5", opacity: .5 }, svg);
    var wt = mk("text", { x: 350, y: 22, "text-anchor": "middle", "class": "pk-t", fill: "#0c1018" }, svg); wt.textContent = "WINDOWS";
    for (r = 0; r < ROWS; r++) {
      var rl = mk("text", { x: 10, y: 79 + r * 70, "class": "pk-t", fill: "#8E8B84" }, svg); rl.textContent = rowNames[r];
      for (c = 0; c < COLS; c++) {
        var x = 50 + c * 105, y = 60 + r * 70, id = r * COLS + c;
        var g = mk("g", { tabindex: 0, role: "button", "aria-pressed": "false", "aria-label": "Fixture " + rowNames[r] + pad(c + 1) }, svg);
        var glow = mk("rect", { x: x - 8, y: y - 6, width: FW + 16, height: FH + 12, rx: 8, fill: "#ffe9b8", opacity: 0 }, g);
        var body = mk("rect", { x: x, y: y, width: FW, height: FH, rx: 4, fill: "#3a3f48", stroke: "#586070", "stroke-width": 1.5 }, g);
        var ring = mk("rect", { x: x - 4, y: y - 4, width: FW + 8, height: FH + 8, rx: 7, fill: "none", stroke: "#5b8bff", "stroke-width": 2.5, opacity: 0 }, g);
        var gd = mk("rect", { x: x, y: y + FH + 3, width: FW, height: 4, rx: 2, fill: "none" }, g);
        var tt = mk("text", { x: x + FW / 2, y: y + FH + 20, "text-anchor": "middle", "class": "pk-t", fill: "#9aa0aa" }, g); tt.textContent = rowNames[r] + pad(c + 1);
        fx.push({ r: r, c: c, lvl: 100, g: g, body: body, glow: glow, ring: ring, gd: gd, grp: -1 });
        (function (k) {
          g.addEventListener("click", function () { sel[k] = !sel[k]; render(); });
          g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sel[k] = !sel[k]; render(); } });
        })(id);
      }
    }
    var stats = h("div", "dl-stats", "<div class='d-addr'><b></b><span>Addresses on this DALI line</span></div><div class='d-pw'><b></b><span>Power now</span></div><div class='d-sv'><b></b><span>Compared with all on</span></div>", view);
    var ui = h("div", "ui", "", wrap);
    ui.innerHTML = "<div><h4>Select fixtures</h4><div class='scenes' id='dl-sel'></div></div>" +
      "<div><h4>Dim the selection</h4><div class='ctl'><label for='dl-dim'>Level <output id='dl-v'></output></label><input id='dl-dim' type='range' min='0' max='100' step='1' value='100'></div><p class='small' id='dl-n' style='margin-top:6px;color:#8E8B84'></p></div>" +
      "<div><h4>Groups</h4><div class='row2'><select id='dl-g' aria-label='Group'><option value='0'>Group 1</option><option value='1'>Group 2</option><option value='2'>Group 3</option></select><button class='chip' id='dl-as' type='button'>Assign selected</button></div><div class='scenes' id='dl-gc' style='margin-top:10px'></div></div>" +
      "<div><h4>Scenes</h4><div class='scenes' id='dl-sc'></div></div>" +
      "<div><h4>Daylight</h4><button class='sw' id='dl-day' role='switch' aria-checked='true' type='button'><span>Daylight dimming</span><span class='t'></span></button><div class='ctl' style='margin-top:10px'><label for='dl-dl'>Daylight outside <output id='dl-dv'></output></label><input id='dl-dl' type='range' min='0' max='100' step='1' value='60'></div></div>";
    function chip(parent, text, fn) { var b = h("button", "chip", text, parent); b.type = "button"; b.addEventListener("click", fn); return b; }
    var selBox = $("#dl-sel", ui);
    chip(selBox, "All", function () { fx.forEach(function (_, k) { sel[k] = true; }); render(); });
    for (r = 0; r < ROWS; r++) (function (rr) { chip(selBox, "Row " + rowNames[rr], function () { sel = {}; fx.forEach(function (f, k) { if (f.r === rr) sel[k] = true; }); render(); }); })(r);
    chip(selBox, "Clear", function () { sel = {}; render(); });
    var SC = {
      "All on": function () { return [100, 100, 100, 100]; },
      "Presentation": function () { return [15, 15, 40, 40]; },
      "Cleaning": function () { return [100, 100, 100, 100]; },
      "Night": function () { return [10, 10, 10, 10]; }
    };
    Object.keys(SC).forEach(function (n) { chip($("#dl-sc", ui), n, function () { var v = SC[n](); fx.forEach(function (f) { f.lvl = v[f.r]; }); render(); }); });
    var dim = $("#dl-dim", ui);
    dim.addEventListener("input", function () { fx.forEach(function (f, k) { if (sel[k]) f.lvl = +dim.value; }); render(true); });
    $("#dl-as", ui).addEventListener("click", function () {
      var g = +$("#dl-g", ui).value;
      fx.forEach(function (f, k) { if (sel[k]) f.grp = g; });
      render();
    });
    var dayBtn = $("#dl-day", ui);
    dayBtn.addEventListener("click", function () { state.day = !state.day; render(); });
    var dlr = $("#dl-dl", ui);
    dlr.addEventListener("input", function () { state.dl = +dlr.value; render(); });
    var FACT = [.85, .55, .3, .1], WATT = 40;
    function eff(f) { return state.day ? f.lvl * (1 - state.dl / 100 * FACT[f.r]) : f.lvl; }
    function render(keepDim) {
      var p = 0, any = 0, cnt = 0;
      fx.forEach(function (f, k) {
        var e = eff(f), t = e / 100;
        f.body.setAttribute("fill", mix("#3a3f48", "#fff1cc", t));
        f.glow.setAttribute("opacity", (t * .55).toFixed(2));
        f.ring.setAttribute("opacity", sel[k] ? 1 : 0);
        f.g.setAttribute("aria-pressed", sel[k] ? "true" : "false");
        f.gd.setAttribute("fill", f.grp >= 0 ? GC[f.grp] : "none");
        p += WATT * t; if (sel[k]) { cnt++; if (!any) any = f.lvl; }
      });
      if (!keepDim && cnt) { dim.value = any; }
      $("#dl-v", ui).textContent = (cnt ? (+dim.value) + "%" : "–");
      $("#dl-n", ui).textContent = cnt ? cnt + " selected" : "Click fixtures on the ceiling, or use the buttons above.";
      dim.disabled = !cnt;
      dayBtn.setAttribute("aria-checked", state.day ? "true" : "false");
      $("#dl-dv", ui).textContent = state.dl + "%";
      win.setAttribute("opacity", (.15 + .6 * state.dl / 100).toFixed(2));
      var gc = $("#dl-gc", ui); gc.innerHTML = "";
      [0, 1, 2].forEach(function (g) {
        var m = []; fx.forEach(function (f, k) { if (f.grp === g) m.push(k); });
        if (!m.length) return;
        var b = chip(gc, "Group " + (g + 1) + " · " + m.length, function () { sel = {}; m.forEach(function (k) { sel[k] = true; }); render(); });
        b.style.borderColor = GC[g];
      });
      root.querySelector(".d-addr b").textContent = fx.length + " of 64";
      root.querySelector(".d-pw b").textContent = Math.round(p) + " W";
      var full = WATT * fx.length;
      root.querySelector(".d-sv b").textContent = Math.round(100 * (1 - p / full)) + "% lower";
    }
    render();
  }

  /* =====================================================================
     4. TOPOLOGY: wireless mesh vs wired bus
     ===================================================================== */
  function initTopo(root) {
    root.innerHTML = "";
    var grid = h("div", "tp-grid", "", root);
    /* wireless */
    var wbox = h("div", "tp-box", "<h4>Wireless mesh</h4><p class='small'>Click a device to switch it off.</p>", grid);
    var ws = mk("svg", { viewBox: "0 0 430 300", role: "group", "aria-label": "Wireless mesh network" }, wbox);
    var N = [
      { id: "G", x: 40, y: 150, t: "g", n: "Controller" },
      { id: "R1", x: 130, y: 70, t: "r", n: "Mains-powered switch" }, { id: "R2", x: 135, y: 235, t: "r", n: "Mains-powered switch" },
      { id: "R3", x: 245, y: 150, t: "r", n: "Mains-powered switch" }, { id: "R4", x: 335, y: 70, t: "r", n: "Mains-powered switch" },
      { id: "R5", x: 340, y: 235, t: "r", n: "Mains-powered switch" },
      { id: "R6", x: 240, y: 228, t: "r", n: "Mains-powered switch" }, { id: "R7", x: 240, y: 72, t: "r", n: "Mains-powered switch" },
      { id: "E1", x: 185, y: 28, t: "e", n: "Battery sensor" }, { id: "E2", x: 215, y: 280, t: "e", n: "Battery sensor" },
      { id: "E3", x: 400, y: 150, t: "e", n: "Battery sensor" }, { id: "E4", x: 60, y: 245, t: "e", n: "Battery sensor" },
      { id: "E5", x: 295, y: 125, t: "e", n: "Battery sensor" }
    ];
    var RANGE = 135, dead = {}, wLinks = [], i, j, a, b;
    for (i = 0; i < N.length; i++) for (j = i + 1; j < N.length; j++) {
      a = N[i]; b = N[j];
      if (a.t === "e" && b.t === "e") continue;
      if (Math.hypot(a.x - b.x, a.y - b.y) <= RANGE) wLinks.push([a, b, mk("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: "#7d8798", "stroke-width": 1.5 }, ws)]);
    }
    N.forEach(function (n) {
      var g = mk("g", { tabindex: n.t === "g" ? -1 : 0, role: n.t === "g" ? "img" : "button", "aria-pressed": "false", "aria-label": n.n + " " + n.id, style: n.t === "g" ? "" : "cursor:pointer" }, ws);
      if (n.t === "g") mk("rect", { x: n.x - 16, y: n.y - 16, width: 32, height: 32, rx: 5, fill: "#fff" }, g);
      else if (n.t === "r") mk("circle", { cx: n.x, cy: n.y, r: 13, fill: "#1B4EE4", stroke: "#fff", "stroke-width": 2 }, g);
      else mk("circle", { cx: n.x, cy: n.y, r: 8, fill: "#fff", stroke: "#8E8B84", "stroke-width": 2 }, g);
      n.el = g; n.mark = mk("path", { d: "M" + (n.x - 7) + " " + (n.y - 7) + "l14 14M" + (n.x + 7) + " " + (n.y - 7) + "l-14 14", stroke: "#ff5c4d", "stroke-width": 3, "stroke-linecap": "round", opacity: 0 }, g);
      if (n.t !== "g") {
        var tg = function () { dead[n.id] = !dead[n.id]; wRender(); };
        g.addEventListener("click", tg);
        g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tg(); } });
      }
    });
    var lw = mk("text", { x: 40, y: 182, "text-anchor": "middle", "class": "pk-t", fill: "#8E8B84" }, ws); lw.textContent = "Controller";
    h("p", "tp-key", "<i class='k1'></i>Mains-powered (relays) <i class='k2'></i>Battery sensor", wbox);
    var wmsg = h("p", "tp-msg", "", wbox); wmsg.setAttribute("role", "status"); wmsg.setAttribute("aria-live", "polite");
    var wreset = h("button", "chip", "Reset", wbox); wreset.type = "button";
    wreset.addEventListener("click", function () { dead = {}; wRender(); });
    function wRender() {
      var alive = {}, reach = { G: true }, q = ["G"], k;
      N.forEach(function (n) { alive[n.id] = !dead[n.id]; });
      while (q.length) {
        var cur = q.shift();
        wLinks.forEach(function (l) {
          var o = l[0].id === cur ? l[1] : l[1].id === cur ? l[0] : null;
          if (!o || reach[o.id] || !alive[o.id]) return;
          reach[o.id] = true;
          if (o.t !== "e") q.push(o.id);       /* only mains-powered nodes relay */
        });
      }
      var off = 0, cnt = 0, lost = 0;
      N.forEach(function (n) {
        if (n.t === "g") return; cnt++;
        var ok = reach[n.id] && alive[n.id];
        n.mark.setAttribute("opacity", dead[n.id] ? 1 : 0);
        n.el.setAttribute("aria-pressed", dead[n.id] ? "true" : "false");
        n.el.style.opacity = dead[n.id] ? .45 : (ok ? 1 : .35);
        if (!ok) { lost++; if (!dead[n.id]) n.el.style.opacity = .35; }
        if (dead[n.id]) off++;
      });
      wLinks.forEach(function (l) {
        var ok = alive[l[0].id] && alive[l[1].id] && reach[l[0].id] && reach[l[1].id];
        l[2].setAttribute("stroke", ok ? "#7d8798" : "#3a4150"); l[2].setAttribute("stroke-dasharray", ok ? "" : "3 5");
      });
      var strand = lost - off;
      wmsg.innerHTML = off === 0 ? "All " + cnt + " devices online."
        : strand <= 0 ? "<b>" + (cnt - lost) + " of " + cnt + " devices online.</b> The mesh found another route around the failed device."
        : "<b>" + (cnt - lost) + " of " + cnt + " devices online.</b> " + strand + " device" + (strand > 1 ? "s lost their" : " lost its") + " only route. Enough mains-powered relays are part of the design.";
    }
    /* wired */
    var xbox = h("div", "tp-box", "<h4>Wired bus (KNX)</h4><p class='small'>Click a cable segment to cut it.</p>", grid);
    var xs = mk("svg", { viewBox: "0 0 430 300", role: "group", "aria-label": "Wired bus network" }, xbox);
    var cut = {}, E = [], D = [];
    function node(id, x, y, kind, label) { var o = { id: id, x: x, y: y, kind: kind, label: label }; D.push(o); return o; }
    var ctl = node("C", 40, 50, "c"), l1 = node("L1", 150, 50, "k"), l2 = node("L2", 290, 50, "k");
    function edge(id, p, q) { var o = { id: id, p: p, q: q }; E.push(o); return o; }
    edge("B1", ctl, l1); edge("B2", l1, l2);
    var ys = [105, 160, 215, 270];
    [[l1, "a"], [l2, "b"]].forEach(function (pair) {
      var prev = pair[0];
      ys.forEach(function (y, k) {
        var d = node(pair[1] + k, pair[0].x, y, "d");
        edge(pair[1] + "s" + k, prev, d); prev = d;
      });
    });
    var drawn = {};
    E.forEach(function (e) {
      e.el = mk("line", { x1: e.p.x, y1: e.p.y, x2: e.q.x, y2: e.q.y, stroke: "#c9a24a", "stroke-width": 3 }, xs);
      var hit = mk("line", { x1: e.p.x, y1: e.p.y, x2: e.q.x, y2: e.q.y, stroke: "transparent", "stroke-width": 22, tabindex: 0, role: "button", "aria-pressed": "false", "aria-label": "Cable segment " + e.id, style: "cursor:pointer" }, xs);
      e.hit = hit;
      var tg = function () { cut[e.id] = !cut[e.id]; xRender(); };
      hit.addEventListener("click", tg);
      hit.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); tg(); } });
      e.mark = mk("path", { d: "M" + ((e.p.x + e.q.x) / 2 - 7) + " " + ((e.p.y + e.q.y) / 2 - 7) + "l14 14M" + ((e.p.x + e.q.x) / 2 + 7) + " " + ((e.p.y + e.q.y) / 2 - 7) + "l-14 14", stroke: "#ff5c4d", "stroke-width": 3, "stroke-linecap": "round", opacity: 0, "pointer-events": "none" }, xs);
    });
    D.forEach(function (n) {
      if (n.kind === "c") { mk("rect", { x: n.x - 22, y: n.y - 14, width: 44, height: 28, rx: 4, fill: "#fff" }, xs); var t = mk("text", { x: n.x, y: n.y + 32, "text-anchor": "middle", "class": "pk-t", fill: "#8E8B84" }, xs); t.textContent = "Controller"; }
      else if (n.kind === "k") { mk("rect", { x: n.x - 16, y: n.y - 11, width: 32, height: 22, rx: 3, fill: "#1B4EE4" }, xs); var t2 = mk("text", { x: n.x, y: n.y - 17, "text-anchor": "middle", "class": "pk-t", fill: "#8E8B84" }, xs); t2.textContent = n.id === "L1" ? "Line 1" : "Line 2"; }
      else { n.el = mk("rect", { x: n.x - 9, y: n.y - 9, width: 18, height: 18, rx: 3, fill: "#fff", stroke: "#8E8B84", "stroke-width": 2 }, xs); }
    });
    h("p", "tp-key", "<i class='k3'></i>Bus cable <i class='k1'></i>Line coupler <i class='k2'></i>Device (powered from the bus)", xbox);
    var xmsg = h("p", "tp-msg", "", xbox); xmsg.setAttribute("role", "status"); xmsg.setAttribute("aria-live", "polite");
    var xreset = h("button", "chip", "Reset", xbox); xreset.type = "button";
    xreset.addEventListener("click", function () { cut = {}; xRender(); });
    function xRender() {
      var reach = { C: true }, q = [ctl], changed = true;
      while (changed) {
        changed = false;
        E.forEach(function (e) { if (!cut[e.id] && reach[e.p.id] && !reach[e.q.id]) { reach[e.q.id] = true; changed = true; } });
      }
      var tot = 0, ok = 0;
      D.forEach(function (n) { if (n.kind !== "d") return; tot++; var on = !!reach[n.id]; if (on) ok++; n.el.style.opacity = on ? 1 : .3; });
      E.forEach(function (e) {
        var on = !cut[e.id] && reach[e.q.id];
        e.el.setAttribute("stroke", cut[e.id] ? "#3a4150" : (on ? "#c9a24a" : "#5a5030"));
        e.el.setAttribute("stroke-dasharray", cut[e.id] ? "3 6" : "");
        e.mark.setAttribute("opacity", cut[e.id] ? 1 : 0); e.hit.setAttribute("aria-pressed", cut[e.id] ? "true" : "false");
      });
      var n1 = 0, n2 = 0; D.forEach(function (n) { if (n.kind === "d" && !reach[n.id]) { if (n.id.charAt(0) === "a") n1++; else n2++; } });
      xmsg.innerHTML = !Object.keys(cut).some(function (k) { return cut[k]; }) ? "All " + tot + " devices online."
        : "<b>" + ok + " of " + tot + " devices online.</b> " + (n1 + n2) + " lost power and signal. " + (n1 && !n2 ? "Line 2 is unaffected. " : n2 && !n1 ? "Line 1 is unaffected. " : "") + "This is why KNX is planned in lines, so one fault stays local.";
    }
    wRender(); xRender();
  }

  /* =====================================================================
     5. LAYER DIAGRAM (how automation works)
     ===================================================================== */
  function initLayers() {
    var box = document.getElementById("lay"), det = document.getElementById("lay-detail");
    if (!box || !det) return;
    var btns = box.querySelectorAll(".lt-b");
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        det.innerHTML = "<h4></h4><p></p>";
        det.querySelector("h4").textContent = b.getAttribute("data-n");
        det.querySelector("p").textContent = b.getAttribute("data-d");
      });
    });
  }

  /* =====================================================================
     6. CHOOSER (wireless vs wired)
     ===================================================================== */
  function initChooser() {
    var root = document.getElementById("chooser"); if (!root) return;
    var q1 = $("#q1", root), q2 = $("#q2", root), q3 = $("#q3", root), out = $("#q-out", root);
    var TYPE = { apt: ["Apartment", "apartments.html", "your apartment"], villa: ["Home / Villa", "villas.html", "your villa"], com: ["Office", "offices.html", "your building"], big: ["Other", "solutions.html", "your building"] };
    function rec() {
      var t = q1.value, s = q2.value, p = q3.value, title, text;
      if (t === "apt") {
        if (s === "fin") { title = "Wireless (Zigbee) retrofit"; text = "A finished flat rarely justifies bus cable. Wireless modules fit behind existing switch plates, give you scenes, AC and lock control, and need little or no wall work."; }
        else { title = "Wireless, or hybrid for a premium flat"; text = "Wireless is enough for most flats. If this is a large or high-end flat, a wired lighting core with wireless add-ons is worth discussing while the walls are open."; }
      } else if (t === "villa") {
        if (s === "new") { title = "Wired (KNX), with wireless add-ons"; text = "A new villa is the best moment for KNX. Plan bus, speaker and network cabling before plastering, and use wireless where a cable is not practical."; }
        else if (s === "ren") { title = "Hybrid: KNX where walls are open, wireless elsewhere"; text = "Run bus cable in the areas being opened up, and use wireless for rooms you are not touching."; }
        else { title = "Mostly wireless, with wired where the walls allow"; text = "A lived-in villa is usually a wireless project. Wired control is possible in areas that are already open, such as a new theatre room or an extension."; }
      } else if (t === "com") {
        if (s === "fin") { title = "Wired DALI or KNX where ceilings are open; wireless for add-ons"; text = "Lighting zones can often be upgraded with DALI-capable fixtures, and wireless can fill gaps without opening ceilings."; }
        else { title = "Wired (DALI and KNX), with gateways to the AC"; text = "Commercial buildings benefit from wired lighting control, serviceable for years, with Modbus or BACnet gateways to HVAC and energy meters."; }
      } else {
        title = s === "fin" ? "Wired for common areas, wireless for add-ons" : "Wired (KNX and DALI) with a supervisory layer";
        text = "Large buildings need a dependable backbone, central monitoring and gateways to HVAC, access and metering. Wireless fits where retrofit is unavoidable.";
      }
      var pt = p === "dis" ? "You said least disruption matters most, so we would lean wireless wherever it is sound." : p === "life" ? "You said long life and expandability matter most, which favours open, wired standards wherever the building allows." : "To control first cost, wired control goes only where it matters most, and wireless is used elsewhere.";
      var ty = TYPE[t];
      out.innerHTML = "<h4></h4><p></p><p></p><div class='row'><a class='btn' href=''>Talk to us</a><a class='tlink' href=''>See the solution page</a></div>";
      out.querySelector("h4").textContent = title;
      var ps = out.querySelectorAll("p"); ps[0].textContent = text; ps[1].textContent = pt + " This is a starting point; a site visit confirms it.";
      var as = out.querySelectorAll("a"); as[0].href = "contact.html?t=" + encodeURIComponent(ty[0]) + "#enquiry"; as[1].href = ty[1];
    }
    [q1, q2, q3].forEach(function (s) { s.addEventListener("change", rec); });
    rec();
  }

  /* boot */
  var B = document.getElementById("bld"); if (B) initBuilding(B);
  var K = document.getElementById("pk"); if (K) initParking(K);
  var Dl = document.getElementById("dali"); if (Dl) initDali(Dl);
  var T = document.getElementById("topo"); if (T) initTopo(T);
  initLayers(); initChooser();
})();
