/* ==========================================================================
   Sawa portfolio — interactions
   ========================================================================== */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Screenshot data (demo screens, synthetic data) ---------- */
  var SHOTS = [
    { f: "splash",            t: "Brand splash",            c: "onboarding" },
    { f: "welcome",           t: "Welcome / onboarding",    c: "onboarding" },
    { f: "login",             t: "Employee sign-in",        c: "onboarding" },
    { f: "home-dashboard",    t: "Home dashboard",          c: "attendance" },
    { f: "check-out",         t: "Swipe to check out",      c: "attendance" },
    { f: "attendance-log",    t: "Attendance details log",  c: "attendance" },
    { f: "payroll-overview",  t: "Payroll overview",        c: "payroll" },
    { f: "payroll-filter",    t: "Payroll month filter",    c: "payroll" },
    { f: "payroll-breakdown", t: "Salary breakdown",        c: "payroll" },
    { f: "profile",           t: "Profile home",            c: "profile" },
    { f: "personal-info",     t: "Personal information",    c: "profile" },
    { f: "professional-info", t: "Professional information",c: "profile" },
    { f: "settings",          t: "Settings & preferences",  c: "profile" },
    { f: "org-chart",         t: "Organization chart",      c: "hierarchy" },
    { f: "change-password",   t: "Change password",         c: "security" },
    { f: "privacy-policy",    t: "Privacy policy",          c: "security" },
    { f: "terms",             t: "Terms & conditions",      c: "security" },
    { f: "help-support",      t: "Help & support",          c: "security" },
    { f: "about",             t: "About the company",       c: "security" }
  ];

  /* ---------- Build gallery ---------- */
  var gallery = document.getElementById("galleryGrid");
  if (gallery) {
    var html = "";
    SHOTS.forEach(function (s, i) {
      html +=
        '<figure class="shot" data-cat="' + s.c + '" data-i="' + i + '" tabindex="0" role="button" aria-label="Open ' + s.t + '">' +
        '<div class="device"><img src="assets/screenshots/' + s.f + '.png" alt="' + s.t + ' — El Sewedy In Sawa demo screen" loading="lazy" /></div>' +
        '<figcaption class="cap">' + s.t + '</figcaption>' +
        "</figure>";
    });
    gallery.innerHTML = html;
  }

  /* ---------- Filters ---------- */
  var filters = document.getElementById("filters");
  if (filters) {
    filters.addEventListener("click", function (e) {
      var btn = e.target.closest(".filter-btn");
      if (!btn) return;
      filters.querySelectorAll(".filter-btn").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var cat = btn.dataset.filter;
      gallery.querySelectorAll(".shot").forEach(function (sh) {
        sh.classList.toggle("hide", cat !== "all" && sh.dataset.cat !== cat);
      });
    });
  }

  /* ---------- Lightbox ---------- */
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbCap = document.getElementById("lbCap");
  var current = -1;

  function visibleShots() {
    return Array.prototype.filter.call(
      gallery.querySelectorAll(".shot"),
      function (s) { return !s.classList.contains("hide"); }
    );
  }
  function openAt(shotEl) {
    var vis = visibleShots();
    current = vis.indexOf(shotEl);
    render(vis);
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
    document.getElementById("lbClose").focus();
  }
  function render(vis) {
    if (current < 0 || current >= vis.length) return;
    var idx = parseInt(vis[current].dataset.i, 10);
    lbImg.src = "assets/screenshots/" + SHOTS[idx].f + ".png";
    lbImg.alt = SHOTS[idx].t;
    lbCap.textContent = SHOTS[idx].t + "  ·  " + (current + 1) + " / " + vis.length;
  }
  function step(d) {
    var vis = visibleShots();
    current = (current + d + vis.length) % vis.length;
    render(vis);
  }
  function close() {
    lb.classList.remove("open");
    document.body.style.overflow = "";
    if (current > -1) { var v = visibleShots(); if (v[current]) v[current].focus(); }
  }
  if (gallery) {
    gallery.addEventListener("click", function (e) {
      var sh = e.target.closest(".shot"); if (sh) openAt(sh);
    });
    gallery.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("shot")) {
        e.preventDefault(); openAt(e.target);
      }
    });
  }
  document.getElementById("lbClose").addEventListener("click", close);
  document.getElementById("lbNext").addEventListener("click", function () { step(1); });
  document.getElementById("lbPrev").addEventListener("click", function () { step(-1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
  });

  /* ---------- Header scroll state ---------- */
  var header = document.getElementById("header");
  var toTop = document.getElementById("toTop");
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle("scrolled", y > 12);
    toTop.classList.toggle("show", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ---------- Mobile nav ---------- */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");
  navToggle.addEventListener("click", function () {
    var open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  navLinks.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------- Theme toggle ---------- */
  var root = document.documentElement;
  var themeToggle = document.getElementById("themeToggle");
  var themeIcon = document.getElementById("themeIcon");
  var sunPath = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  var moonPath = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
  function applyTheme(mode) {
    root.setAttribute("data-theme", mode);
    themeIcon.innerHTML = mode === "dark" ? moonPath : sunPath;
    try { localStorage.setItem("sawa-theme", mode); } catch (e) {}
  }
  var stored;
  try { stored = localStorage.getItem("sawa-theme"); } catch (e) {}
  if (!stored) stored = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  applyTheme(stored);
  themeToggle.addEventListener("click", function () {
    applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  /* ---------- Scroll reveal ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (r) { r.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (r) { io.observe(r); });
  }

  /* ---------- Counters ---------- */
  var counters = document.querySelectorAll("[data-count]");
  function animateCount(el) {
    var target = parseFloat(el.dataset.count);
    var suffix = el.dataset.suffix || "";
    if (reduceMotion) { el.textContent = target + suffix; return; }
    var dur = 1300, start = null;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { animateCount(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  } else {
    counters.forEach(function (c) { c.textContent = c.dataset.count + (c.dataset.suffix || ""); });
  }

  /* ---------- Demo video play buttons ---------- */
  Array.prototype.forEach.call(document.querySelectorAll(".video-item"), function (item) {
    var video = item.querySelector("video");
    var playBtn = item.querySelector(".video-play");
    if (!video || !playBtn) return;
    playBtn.addEventListener("click", function () {
      // pause any other playing demo video first
      Array.prototype.forEach.call(document.querySelectorAll(".promo-video"), function (v) {
        if (v !== video) v.pause();
      });
      video.play();
    });
    video.addEventListener("play", function () { playBtn.classList.add("hidden"); });
    video.addEventListener("pause", function () { playBtn.classList.remove("hidden"); });
    video.addEventListener("ended", function () { playBtn.classList.remove("hidden"); });
  });

  /* ---------- Year ---------- */
  // (footer year kept static 2026 per current date)
})();
