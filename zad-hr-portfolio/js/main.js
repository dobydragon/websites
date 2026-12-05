/* ZAD HR — landing interactions: nav, reveal, counters, gallery, lightbox, faq */
(function () {
  "use strict";

  /* ---- Navbar scroll state + progress ---- */
  var nav = document.querySelector(".nav");
  var progress = document.querySelector(".progress");
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle("scrolled", y > 40);
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Mobile nav toggle ---- */
  var toggle = document.querySelector(".nav__toggle");
  var links = document.querySelector(".nav__links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      links.classList.toggle("mobile-open");
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { links.classList.remove("mobile-open"); });
    });
  }

  /* ---- Scroll reveal ---- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- Animated counters ---- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var decimals = (el.getAttribute("data-decimals") | 0);
    var dur = 1600, start = null;
    function frame(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = target * eased;
      el.textContent = (decimals ? val.toFixed(decimals) : Math.round(val).toLocaleString()) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  var counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); co.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* ---- Gallery filter ---- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var shots = document.querySelectorAll(".shot");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var cat = btn.getAttribute("data-filter");
      shots.forEach(function (s) {
        var show = cat === "all" || s.getAttribute("data-cat") === cat;
        s.style.display = show ? "" : "none";
      });
    });
  });

  /* ---- Lightbox ---- */
  var lb = document.querySelector(".lightbox");
  var lbImg = document.querySelector(".lightbox__img");
  var lbCount = document.querySelector(".lightbox__count");
  var visibleShots = [];
  var current = 0;

  function openLightbox(index) {
    visibleShots = Array.prototype.filter.call(shots, function (s) { return s.style.display !== "none"; });
    current = index;
    render();
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function render() {
    if (!visibleShots.length) return;
    var img = visibleShots[current].querySelector("img");
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    if (lbCount) lbCount.textContent = (current + 1) + " / " + visibleShots.length;
  }
  function move(dir) {
    current = (current + dir + visibleShots.length) % visibleShots.length;
    render();
  }
  function closeLightbox() { lb.classList.remove("open"); document.body.style.overflow = ""; }

  shots.forEach(function (s) {
    s.addEventListener("click", function () {
      var vis = Array.prototype.filter.call(shots, function (x) { return x.style.display !== "none"; });
      openLightbox(vis.indexOf(s));
    });
  });
  if (lb) {
    lb.querySelector(".lightbox__close").addEventListener("click", closeLightbox);
    lb.querySelector(".lightbox__nav.prev").addEventListener("click", function () { move(-1); });
    lb.querySelector(".lightbox__nav.next").addEventListener("click", function () { move(1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") move(-1);
      if (e.key === "ArrowRight") move(1);
    });
  }

  /* ---- FAQ accordion ---- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    item.querySelector(".faq-q").addEventListener("click", function () {
      var isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item").forEach(function (i) { i.classList.remove("open"); });
      if (!isOpen) item.classList.add("open");
    });
  });

  /* ---- Demo video: muted autoplay on scroll, tap to toggle sound ---- */
  var demoVideo = document.getElementById("demoVideo");
  var demoPlay = document.getElementById("demoPlay");
  var demoFrame = demoVideo ? demoVideo.closest(".video-frame") : null;
  if (demoVideo && demoFrame) {
    function startVideo() {
      demoVideo.play().then(function () {
        demoFrame.classList.add("playing");
      }).catch(function () { /* autoplay blocked; user can tap */ });
    }
    // Autoplay muted when the video scrolls into view; pause when it leaves.
    if ("IntersectionObserver" in window) {
      var vo = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { startVideo(); }
          else { demoVideo.pause(); }
        });
      }, { threshold: 0.4 });
      vo.observe(demoVideo);
    }
    if (demoPlay) {
      demoPlay.addEventListener("click", function () {
        demoVideo.muted = false;
        startVideo();
      });
    }
    // Tapping the video toggles sound (stays muted-friendly).
    demoVideo.addEventListener("click", function () {
      if (demoVideo.paused) { startVideo(); return; }
      demoVideo.muted = !demoVideo.muted;
    });
  }

  /* ---- Footer year ---- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
