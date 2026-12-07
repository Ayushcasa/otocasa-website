/* OTOCASA effects: reveal on scroll, header state, card glow. Everything degrades to plain content. */
(function () {
  var d = document, de = d.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hd = d.querySelector("header.site");
  var onScroll = function () { if (hd) hd.classList.toggle("scrolled", window.scrollY > 24); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // mark reveal targets
  var sel = ".sec-head,.card,.item,.num-list>li,.solve a,.tile,.step,.fit>div,.note-box,.calc,.formbox,.ph,.faq,.tblwrap,.g-sec>h2,.reveal";
  var els = [].slice.call(d.querySelectorAll(sel));
  if ("IntersectionObserver" in window && !reduce) {
    els.forEach(function (el, i) {
      if (el.closest(".hero,.no-rv")) return;
      el.classList.add("rv");
      var sib = el.parentNode ? [].indexOf.call(el.parentNode.children, el) : 0;
      el.style.setProperty("--d", Math.min(sib * 0.07, 0.42) + "s");
    });
    var show = function (el) { if (el.classList.contains("in")) return; el.classList.add("in"); setTimeout(function () { el.classList.remove("rv", "in"); el.style.removeProperty("--d"); }, 1400 + (parseFloat(el.style.getPropertyValue("--d")) || 0) * 1000); };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });
    d.querySelectorAll(".rv").forEach(function (el) { io.observe(el); });
    // fallback for fast scrolling: reveal anything the viewport has already passed or reached
    var tick = false;
    var sweep = function () { tick = false; var h = innerHeight; d.querySelectorAll(".rv:not(.in)").forEach(function (el) { if (el.getBoundingClientRect().top < h * 1.02) show(el); }); };
    window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(sweep); } }, { passive: true });
    setTimeout(sweep, 1200);
  }

  // card glow follows the pointer
  d.addEventListener("pointermove", function (e) {
    var c = e.target.closest && e.target.closest(".card");
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty("--mx", (e.clientX - r.left) + "px");
    c.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });
})();
