/* OTOCASA guides: planning calculators + table-of-contents highlight. Estimates only. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var num = function (id, d) { var el = $(id); var v = el ? parseFloat(el.value) : NaN; return isFinite(v) && v > 0 ? v : d; };
  var fmt = function (n, d) { return n.toLocaleString("en-IN", { maximumFractionDigits: d == null ? 0 : d }); };
  var bind = function (ids, fn) {
    ids.forEach(function (i) { var el = $(i); if (el) { el.addEventListener("input", fn); el.addEventListener("change", fn); } });
    fn();
  };

  // Lighting: lumen method, area (m2) x lux / 0.5 utilisation
  if ($("calc-lumens")) {
    bind(["lm-l", "lm-w", "lm-t", "lm-f"], function () {
      var area = num("lm-l", 14) * num("lm-w", 12) * 0.0929;
      var lux = num("lm-t", 150), per = num("lm-f", 900);
      var total = area * lux / 0.5;
      var n = Math.max(1, Math.ceil(total / per));
      $("lm-out").innerHTML = "Room area about <b>" + fmt(area, 1) + " m&sup2;</b> (" + fmt(area / 0.0929) + " sq ft). " +
        "You need roughly <b>" + fmt(total) + " lumens</b> in total, which is about <b>" + n + " fixture" + (n > 1 ? "s" : "") +
        "</b> of " + fmt(per) + " lm each. Spread them evenly, then add task and accent light.";
      drawLight(num("lm-l", 14), num("lm-w", 12), n, per);
    });
  }

  // CCTV storage
  if ($("calc-cctv")) {
    bind(["cv-n", "cv-r", "cv-d", "cv-h"], function () {
      var n = num("cv-n", 8), r = num("cv-r", 3), d = num("cv-d", 30), h = Math.min(24, num("cv-h", 24));
      var tb = n * r * 3600 * h * d / 8 / 1e6 * 1.2;
      var disks = Math.max(1, Math.ceil(tb / 8));
      $("cv-out").innerHTML = "About <b>" + fmt(tb, 1) + " TB</b> of recording space for " + n + " camera" + (n > 1 ? "s" : "") +
        " over " + d + " days (including 20% headroom). That is about <b>" + disks + " &times; 8 TB</b> surveillance disk" + (disks > 1 ? "s" : "") +
        ". Total stream into the recorder: about <b>" + fmt(n * r, 1) + " Mbps</b>. Recording on motion only can cut this a lot.";
    });
  }

  // Home theatre planner
  if ($("calc-theatre")) {
    bind(["th-l", "th-w", "th-r", "th-s", "th-d", "th-t"], function () {
      var L = num("th-l", 22), W = num("th-w", 20), rows = parseInt($("th-r").value, 10) || 2;
      var seat = num("th-s", 3), d = num("th-d", 11), tr = num("th-t", 1.4);
      var wMin = 0.536 * d, wMax = 0.65 * d, wRec = 0.6 * d;
      var diag = wRec * Math.sqrt(1 + 81 / 256) * 12;
      var perRow = Math.max(0, Math.floor((W - 4.5) / seat));
      var seats = perRow * rows;
      var need = 1 + d + (rows - 1) * 6 + 3.5;
      var area = L * W;
      var msg = "Room area about <b>" + fmt(area) + " sq ft</b>. ";
      msg += "Suggested picture width <b>" + fmt(wMin, 1) + " to " + fmt(wMax, 1) + " ft</b> (about " + fmt(wRec, 1) + " ft, or a " + fmt(diag) + " inch 16:9 diagonal). ";
      msg += "Projector lens about <b>" + fmt(tr * wRec, 1) + " ft</b> from the screen at a " + tr + " throw ratio. ";
      msg += "Seating: <b>" + perRow + " per row, " + seats + " seat" + (seats === 1 ? "" : "s") + "</b> in " + rows + " row" + (rows > 1 ? "s" : "") + ". ";
      if (need <= L) msg += "Length check: needs about " + fmt(need, 1) + " ft, which fits.";
      else msg += '<span class="warn">Length check: needs about ' + fmt(need, 1) + " ft but the room is " + fmt(L, 1) + " ft. Reduce the viewing distance, use one row, or lengthen the room.</span>";
      if (wRec > W - 2) msg += ' <span class="warn">The screen is nearly as wide as the room, so reduce the viewing distance.</span>';
      $("th-out").innerHTML = msg;
      drawTheatre({ L: L, W: W, rows: rows, seat: seat, d: d, tr: tr, wRec: wRec, perRow: perRow, need: need });
    });
  }


  /* ---------- visual planners (illustrative) ---------- */
  function NS(w, h, inner) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Plan view">' + inner + "</svg>"; }
  function T(x, y, t, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" fill="' + (o.c || "#8D96AB") + '" font-size="' + (o.s || 11) + '" font-weight="' + (o.w || 600) + '" text-anchor="' + (o.a || "start") + '" font-family="Inter,sans-serif">' + t + "</text>"; }

  function drawLight(L, W, n, per) {
    var host = $("lm-viz"); if (!host) return;
    var s = Math.min(460 / W, 280 / L), rw = W * s, rh = L * s, x0 = 30, y0 = 24;
    var cols = Math.max(1, Math.round(Math.sqrt(Math.min(n, 60) * W / L))), rows = Math.ceil(Math.min(n, 60) / cols), out = "";
    out += '<defs><radialGradient id="lmg"><stop offset="0" stop-color="#FFD98F" stop-opacity=".95"/><stop offset=".6" stop-color="#F4B54A" stop-opacity=".25"/><stop offset="1" stop-color="#F4B54A" stop-opacity="0"/></radialGradient></defs>';
    out += '<rect x="' + x0 + '" y="' + y0 + '" width="' + rw + '" height="' + rh + '" rx="8" fill="#101728" stroke="#2F3C62" stroke-width="2"/>';
    var cw = rw / cols, ch = rh / rows, r = Math.min(cw, ch) * 0.95, k = 0;
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) { if (k++ >= Math.min(n, 60)) break;
      var cx = x0 + cw * (i + .5), cy = y0 + ch * (j + .5);
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#lmg)"/><circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#FFF3D1"/>'; }
    out += T(x0 + rw / 2, y0 + rh + 18, fmt(W, 1) + " ft", { a: "middle" }) + T(x0 - 8, y0 + rh / 2, fmt(L, 1) + " ft", { a: "end" });
    host.innerHTML = NS(x0 + rw + 20, y0 + rh + 28, out);
  }

  function drawTheatre(o) {
    var host = $("th-viz"); if (!host) return;
    var s = Math.min(460 / o.W, 330 / o.L), rw = o.W * s, rh = o.L * s, x0 = 34, y0 = 24, g = "";
    g += '<rect x="' + x0 + '" y="' + y0 + '" width="' + rw + '" height="' + rh + '" rx="6" fill="#101728" stroke="#2F3C62" stroke-width="2"/>';
    var sw = Math.min(o.wRec, o.W - 1) * s, sx = x0 + (rw - sw) / 2, sy = y0 + 1 * s;
    g += '<rect x="' + sx + '" y="' + (sy - 4) + '" width="' + sw + '" height="8" rx="3" fill="#6E8FFF"/>' + T(x0 + rw / 2, sy - 9, "SCREEN " + fmt(o.wRec, 1) + " ft", { a: "middle", c: "#9DB4FF", s: 10 });
    var eyeY = y0 + (1 + o.d) * s, usable = o.W - 4.5, startX = x0 + (rw - o.perRow * o.seat * s) / 2, seatH = 3 * s * .85;
    for (var r = 0; r < o.rows; r++) { var ey = eyeY + r * 6 * s;
      for (var i = 0; i < o.perRow; i++) g += '<rect x="' + (startX + i * o.seat * s + 2) + '" y="' + (ey - seatH / 2) + '" width="' + (o.seat * s - 4) + '" height="' + seatH + '" rx="8" fill="#F4B54A" opacity="' + (r ? .75 : .95) + '"/>';
    }
    var cx = startX + (o.perRow * o.seat * s) / 2;
    g += '<path d="M' + sx + " " + sy + " L" + cx + " " + eyeY + " L" + (sx + sw) + " " + sy + '" fill="rgba(110,143,255,.12)" stroke="rgba(157,180,255,.6)" stroke-dasharray="5 5"/>';
    var py = y0 + (1 + o.tr * o.wRec) * s, ok = py < y0 + rh;
    g += '<path d="M' + cx + " " + Math.min(py, y0 + rh - 4) + " L" + sx + " " + sy + " M" + cx + " " + Math.min(py, y0 + rh - 4) + " L" + (sx + sw) + " " + sy + '" stroke="rgba(255,217,143,.45)" stroke-width="1"/>';
    g += '<rect x="' + (cx - 7) + '" y="' + (Math.min(py, y0 + rh - 4) - 5) + '" width="14" height="10" rx="3" fill="' + (ok ? "#FFD98F" : "#FF6B6B") + '"/>' + T(cx + 12, Math.min(py, y0 + rh - 4) + 4, "projector", { s: 10 });
    if (o.need > o.L) { var ny = y0 + o.need * s; g += '<line x1="' + x0 + '" x2="' + (x0 + rw) + '" y1="' + Math.min(ny, y0 + rh + 22) + '" y2="' + Math.min(ny, y0 + rh + 22) + '" stroke="#FF6B6B" stroke-dasharray="6 5"/>' + T(x0 + rw, Math.min(ny, y0 + rh + 22) - 5, "needs " + fmt(o.need, 1) + " ft", { a: "end", c: "#FF8A8A" }); }
    g += T(x0 + rw / 2, y0 + rh + 18, fmt(o.W, 1) + " ft", { a: "middle" }) + T(x0 - 8, y0 + rh / 2, fmt(o.L, 1) + " ft", { a: "end" });
    host.innerHTML = NS(x0 + rw + 20, y0 + rh + 36, g);
  }

  // network layouts (normalised 0..1 inside a 440x240 plan)
  var NET = {
    "2bhk": { n: "1 to 2", rooms: [[0, 0, .5, .58, "Living"], [.5, 0, .5, .5, "Bedroom 1"], [.5, .5, .5, .5, "Bedroom 2"], [0, .58, .5, .42, "Kitchen"]], aps: [[.42, .5]], rack: [.04, .9], t: "One ceiling access point near the centre often covers a compact flat. Cat6 to each main room, a small wall rack." },
    "3bhk": { n: "2 to 3", rooms: [[0, 0, .4, .6, "Living"], [.4, 0, .3, .5, "Bedroom 1"], [.7, 0, .3, .5, "Bedroom 2"], [.7, .5, .3, .5, "Bedroom 3"], [0, .6, .4, .4, "Kitchen"], [.4, .5, .3, .5, "Study"]], aps: [[.28, .42], [.8, .36]], rack: [.04, .9], t: "One access point in the living area, one near the bedrooms. Cat6 to every bedroom, study and TV point, rack in the utility or passage." },
    "4bhk": { n: "3 to 4", rooms: [[0, 0, .34, .55, "Living"], [.34, 0, .22, .5, "Dining"], [.56, 0, .22, .5, "Bed 1"], [.78, 0, .22, .5, "Bed 2"], [0, .55, .34, .45, "Kitchen"], [.34, .5, .22, .5, "Study"], [.56, .5, .22, .5, "Bed 3"], [.78, .5, .22, .5, "Bed 4"]], aps: [[.28, .35], [.6, .5], [.86, .5], [.2, .85]], rack: [.04, .95], t: "One per wing or floor, plus balcony or terrace cover if needed. A managed PoE switch in the rack, structured cabling to every room." },
    villa: { n: "At least 1 per floor + outdoor", rooms: [[0, 0, .6, .46, "First floor"], [.6, 0, .4, .46, "Terrace"], [0, .54, .6, .46, "Ground floor"], [.6, .54, .4, .46, "Garden / parking"]], aps: [[.3, .22], [.82, .22], [.3, .78], [.82, .78]], rack: [.04, .94], t: "A central rack with risers between floors. Outdoor access points for the terrace, garden and parking, on their own network." },
    office: { n: "By seats and density", rooms: [[0, 0, .5, .5, "Open desks"], [.5, 0, .5, .5, "Open desks"], [0, .5, .3, .5, "Meeting"], [.3, .5, .3, .5, "Cabin"], [.6, .5, .4, .5, "Server / rack"]], aps: [[.25, .25], [.75, .25], [.3, .75]], rack: [.8, .8], t: "Roughly one per 1,000 to 1,500 sq ft of open area, more for video-heavy use. Two data points per desk. Guest Wi-Fi on a separate network." },
    shop: { n: "1 to several", rooms: [[0, 0, .65, 1, "Shop floor"], [.65, 0, .35, .55, "Counter / POS"], [.65, .55, .35, .45, "Stock"]], aps: [[.32, .5]], rack: [.9, .9], t: "Cabling for the POS, cameras and signage, with a small rack. A guest network, and POS traffic kept separate." }
  };
  function drawNet(k) {
    var P = NET[k], host = $("net-viz"), out = $("net-out"); if (!P || !host) return;
    var W = 440, H = 240, x0 = 10, y0 = 10, g = "";
    P.rooms.forEach(function (r) { g += '<rect x="' + (x0 + r[0] * W) + '" y="' + (y0 + r[1] * H) + '" width="' + (r[2] * W) + '" height="' + (r[3] * H) + '" fill="#121A2E" stroke="#2F3C62" stroke-width="2"/>' + T(x0 + r[0] * W + 8, y0 + r[1] * H + 16, r[4].toUpperCase(), { s: 9 }); });
    var rx = x0 + P.rack[0] * W, ry = y0 + P.rack[1] * H;
    P.aps.forEach(function (a, i) { var ax = x0 + a[0] * W, ay = y0 + a[1] * H;
      g += '<line x1="' + rx + '" y1="' + ry + '" x2="' + ax + '" y2="' + ay + '" stroke="rgba(244,181,74,.4)" stroke-dasharray="4 5"/>';
      g += '<circle cx="' + ax + '" cy="' + ay + '" r="14" fill="none" stroke="#6E8FFF" class="wf"/><circle cx="' + ax + '" cy="' + ay + '" r="14" fill="none" stroke="#6E8FFF" class="wf w2"/><circle cx="' + ax + '" cy="' + ay + '" r="6" fill="#F4B54A"/>'; });
    g += '<rect x="' + (rx - 8) + '" y="' + (ry - 8) + '" width="16" height="16" rx="3" fill="#3563EE"/>' + T(rx, ry - 12, "RACK", { a: "middle", c: "#9DB4FF", s: 9 });
    host.innerHTML = NS(W + 20, H + 20, g);
    out.innerHTML = "Typical access points: <b>" + P.n + "</b>. " + P.t + " A survey sets the final design.";
  }

  var DRV = {
    flat: { on: ["phase", "zb", "ble"], t: "Phase-cut dimmers or Zigbee modules, with RF + BLE for single rooms. No chasing of walls; fits behind existing switches." },
    room: { on: ["ble", "rf"], t: "RF + BLE is a simple fit for one room: app control, groups and scenes without any wiring changes." },
    villa: { on: ["dali"], t: "DALI or KNX, with scenes from wall panels. Cabling is planned, results last decades and scenes run on a local controller." },
    office: { on: ["dali"], t: "DALI-2 with presence and daylight sensors. Zoning by fixture, dimming and energy saving from sensors." },
    mall: { on: ["dali"], t: "DALI-2 plus a building controller. Scale, monitoring and emergency lighting." },
    outdoor: { on: ["dmx", "dali"], t: "DMX or DALI with surge protection. Effects, schedules and many outdoor fixtures." }
  };
  function drv(k) {
    var P = DRV[k]; if (!P) return;
    [].forEach.call(document.querySelectorAll("#drv-strip span"), function (s) { s.classList.toggle("on", P.on.indexOf(s.getAttribute("data-d")) > -1); });
    $("drv-out").textContent = P.t;
  }
  function pick(id, fn) {
    var box = $(id); if (!box) return;
    var btns = [].slice.call(box.querySelectorAll(".opts button"));
    btns.forEach(function (b) { b.addEventListener("click", function () { btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); fn(b.getAttribute("data-k")); }); });
    var cur = btns.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; })[0] || btns[0]; fn(cur.getAttribute("data-k"));
  }
  pick("net-picker", drawNet); pick("drv-picker", drv);

  // Table of contents highlight: last section whose top has passed 30% of the viewport
  var toc = document.querySelector(".toc");
  if (toc) {
    var secs = [].slice.call(document.querySelectorAll(".g-sec"));
    var links = {};
    toc.querySelectorAll("a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var tick = false;
    var update = function () {
      tick = false;
      var cur = null, y = window.innerHeight * 0.3;
      secs.forEach(function (s) { if (s.getBoundingClientRect().top <= y) cur = s.id; });
      Object.keys(links).forEach(function (k) { links[k].classList.toggle("on", k === cur); });
    };
    window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }
})();
