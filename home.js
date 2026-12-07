/* OTOCASA home: hero scenes + particle field, smart-house cutaway, theatre. Illustrative demos. */
(function () {
  var d = document, reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };

  /* ---------- hero: scene chips drive the device cards ---------- */
  var hero = $(".hero2");
  if (hero) {
    var S = {
      morning: { acc: "244,181,74", l: ["Living room lights", "70%", 70], c: ["Bedroom AC", "26 °C"], k: ["Main door", "Unlocked"], s: ["Active scene", "Good morning"] },
      movie:   { acc: "124,156,255", l: ["Living room lights", "12%", 12], c: ["Bedroom AC", "24 °C"], k: ["Main door", "Locked"], s: ["Active scene", "Movie night"] },
      night:   { acc: "170,150,255", l: ["Living room lights", "4%", 4], c: ["Bedroom AC", "27 °C sleep"], k: ["Main door", "Locked"], s: ["Active scene", "Goodnight"] },
      away:    { acc: "62,224,143", l: ["Living room lights", "Off", 0], c: ["Bedroom AC", "Off"], k: ["Main door", "Locked, armed"], s: ["Active scene", "Away"] }
    };
    var order = ["morning", "movie", "night", "away"], idx = 0, auto = true, chips = $$(".chip[data-scene]", hero);
    var setTxt = function (sel, a) { var el = $(sel, hero); if (!el) return; $("small", el).textContent = a[0]; $("b", el).textContent = a[1]; };
    var apply = function (k) {
      var s = S[k]; if (!s) return;
      hero.style.setProperty("--acc", s.acc);
      setTxt(".d1", s.l); setTxt(".d2", s.c); setTxt(".d3", s.k); setTxt(".d4", s.s);
      var bar = $(".d1 .bar i", hero); if (bar) bar.style.width = Math.max(s.l[2], 3) + "%";
      chips.forEach(function (c) { c.setAttribute("aria-pressed", c.getAttribute("data-scene") === k ? "true" : "false"); });
      hero.setAttribute("data-scene", k);
    };
    chips.forEach(function (c) { c.addEventListener("click", function () { auto = false; apply(c.getAttribute("data-scene")); }); });
    apply("morning");
    if (!reduce) setInterval(function () { if (!auto || d.hidden) return; idx = (idx + 1) % order.length; apply(order[idx]); }, 4200);

    // particle field
    var cv = $("#heroFx"); 
    if (cv && cv.getContext && !reduce) {
      var ctx = cv.getContext("2d"), W = 0, H = 0, P = [], mouse = { x: -999, y: -999 }, dpr = Math.min(window.devicePixelRatio || 1, 2), run = true;
      var size = function () { var r = hero.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var n = Math.round(Math.min(90, W * H / 14000)); P = []; for (var i = 0; i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .6, g: Math.random() < .28 }); };
      size(); window.addEventListener("resize", size);
      hero.addEventListener("pointermove", function (e) { var r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
      hero.addEventListener("pointerleave", function () { mouse.x = mouse.y = -999; });
      new IntersectionObserver(function (es) { run = es[0].isIntersecting; if (run) loop(); }).observe(hero);
      var loop = function () {
        if (!run) return; ctx.clearRect(0, 0, W, H);
        var acc = getComputedStyle(hero).getPropertyValue("--acc").trim() || "244,181,74";
        for (var i = 0; i < P.length; i++) {
          var p = P[i]; p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
          var dx = p.x - mouse.x, dy = p.y - mouse.y, dd = dx * dx + dy * dy; if (dd < 14000) { p.x += dx * .004; p.y += dy * .004; }
          for (var j = i + 1; j < P.length; j++) { var q = P[j], ex = p.x - q.x, ey = p.y - q.y, e2 = ex * ex + ey * ey;
            if (e2 < 17000) { ctx.strokeStyle = "rgba(" + (p.g ? acc : "120,150,255") + "," + (0.22 * (1 - e2 / 17000)) + ")"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } }
          ctx.fillStyle = p.g ? "rgba(" + acc + ",.95)" : "rgba(170,190,255,.8)"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        }
        requestAnimationFrame(loop);
      };
      loop();
    }
  }

  /* ---------- smart-house cutaway ---------- */
  var house = $("#house");
  if (house) {
    var R = ["bed", "theatre", "living", "kitchen", "entrance"];
    var SC = {
      morning: { name: "Good morning", l: { bed: .8, theatre: 0, living: .95, kitchen: 1, entrance: .25 }, cur: 0, ac: 0, lock: 0, cam: 0, scr: 0, sun: 1,
        log: ["Curtains open slowly", "Lights rise to a warm glow", "Kitchen lights on for breakfast", "AC eases to the daytime setting"] },
      movie: { name: "Movie night", l: { bed: 0, theatre: .22, living: .12, kitchen: 0, entrance: .1 }, cur: 1, ac: 1, lock: 1, cam: 0, scr: 1, sun: 0,
        log: ["Curtains close", "Lights dim to a low glow", "Projector and sound start", "Door stays locked"] },
      night: { name: "Goodnight", l: { bed: .18, theatre: 0, living: 0, kitchen: 0, entrance: .3 }, cur: 1, ac: 1, lock: 1, cam: 1, scr: 0, sun: 0,
        log: ["Lights fade, a soft path stays on", "Doors lock", "Bedroom AC moves to sleep mode", "Cameras and sensors armed"] },
      away: { name: "Away", l: { bed: 0, theatre: 0, living: 0, kitchen: 0, entrance: .12 }, cur: 1, ac: 0, lock: 1, cam: 1, scr: 0, sun: 0,
        log: ["Every light off", "AC off in every room", "Door locked, sensors armed", "Cameras live on your phone"] }
    };
    var btns = $$(".sc-btn", house.closest(".house-card")), logEl = $("#houseLog"), cur = "morning", light = {};
    var paint = function () {
      R.forEach(function (r) { var el = $('.lt[data-r="' + r + '"]', house); if (el) el.style.opacity = light[r]; var g = $('.hs-room[data-room="' + r + '"]', house); if (g) g.setAttribute("aria-pressed", light[r] > .05 ? "true" : "false"); });
    };
    var scene = function (k) {
      var s = SC[k]; cur = k; R.forEach(function (r) { light[r] = s.l[r]; });
      $$(".cur", house).forEach(function (c) { c.style.transform = "scaleY(" + (s.cur ? 1 : .06) + ")"; });
      var ac = $(".ac-air", house); if (ac) ac.style.opacity = s.ac ? 1 : 0;
      var lk = $(".lock-c", house); if (lk) lk.setAttribute("fill", s.lock ? "#3EE08F" : "#FF7A7A");
      house.classList.toggle("armed", !!s.cam); var cd = $(".cam-dot", house); if (cd) cd.setAttribute("fill", s.cam ? "#FF4D4D" : "#58627D");
      var sc = $(".scr", house); if (sc) sc.style.opacity = s.scr ? 1 : 0; var bm = $(".beam", house); if (bm) bm.style.opacity = s.scr ? 1 : 0;
      var sun = $(".sunr", house); if (sun) sun.style.opacity = s.sun; var moon = $(".moonr", house); if (moon) moon.style.opacity = s.sun ? 0 : 1;
      btns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-s") === k ? "true" : "false"); });
      if (logEl) { logEl.innerHTML = ""; s.log.forEach(function (t, i) { var li = d.createElement("li"); li.textContent = t; li.style.animationDelay = (i * 0.18) + "s"; logEl.appendChild(li); }); }
      paint();
    };
    btns.forEach(function (b) { b.addEventListener("click", function () { scene(b.getAttribute("data-s")); }); });
    $$(".hs-room", house).forEach(function (g) {
      var go = function () { var r = g.getAttribute("data-room"); light[r] = light[r] > .05 ? 0 : .8; paint(); btns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); }); };
      g.addEventListener("click", go); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
    scene("morning");
  }

  /* ---------- theatre ---------- */
  var th = $("#theatre");
  if (th) {
    var bL = $("#thLights"), bP = $("#thPlay"), dark = false, play = false;
    var upd = function () { th.classList.toggle("is-dark", dark || play); th.classList.toggle("is-play", play); bL.setAttribute("aria-pressed", dark || play ? "true" : "false"); bP.setAttribute("aria-pressed", play ? "true" : "false"); bL.textContent = (dark || play) ? "Lights down" : "Lights up"; bP.textContent = play ? "Pause" : "Play"; };
    bL.addEventListener("click", function () { if (play) { play = false; dark = false; } else dark = !dark; upd(); });
    bP.addEventListener("click", function () { play = !play; if (!play) dark = false; upd(); });
    upd();
  }

  /* ---------- steps line ---------- */
  var st = $(".steps");
  if (st && "IntersectionObserver" in window) { new IntersectionObserver(function (es, o) { es.forEach(function (e) { if (e.isIntersecting) { st.classList.add("in"); o.disconnect(); } }); }, { threshold: .3 }).observe(st); } else if (st) st.classList.add("in");
})();

/* landing: space-type tabs for curtains, blinds and screens */
(function () {
  var d = document;
  [].slice.call(d.querySelectorAll(".ptabs")).forEach(function (box) {
    var tabs = [].slice.call(box.querySelectorAll('[role="tab"]')), panels = [].slice.call(box.querySelectorAll('[role="tabpanel"]'));
    var pick = function (i, focus) {
      tabs.forEach(function (t, j) { t.setAttribute("aria-selected", j === i ? "true" : "false"); t.tabIndex = j === i ? 0 : -1; if (j === i && focus) t.focus(); });
      panels.forEach(function (p, j) { p.hidden = j !== i; });
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(i); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, n = tabs.length;
        if (k === "ArrowRight") { e.preventDefault(); pick((i + 1) % n, true); }
        else if (k === "ArrowLeft") { e.preventDefault(); pick((i - 1 + n) % n, true); }
        else if (k === "Home") { e.preventDefault(); pick(0, true); }
        else if (k === "End") { e.preventDefault(); pick(n - 1, true); }
      });
    });
  });
})();
