/* ============================================================
   StylishWear Daily — script.js
   Header, mobile nav, reveals, counters, before/after slider,
   lookbook lightbox, cookie consent (Consent Mode v2), form UX
   ============================================================ */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Sticky header ---------- */
  var header = document.querySelector(".site-header");
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Before / After slider ---------- */
  document.querySelectorAll(".ba-slider").forEach(function (slider) {
    var frame = slider.querySelector(".ba-frame");
    var topWrap = slider.querySelector(".ba-top");
    var topImg = topWrap ? topWrap.querySelector("img") : null;

    function sizeTopImg() {
      if (topImg && frame) topImg.style.width = frame.getBoundingClientRect().width + "px";
    }
    sizeTopImg();
    window.addEventListener("resize", sizeTopImg);

    function setSplit(clientX) {
      var r = slider.getBoundingClientRect();
      var pct = ((clientX - r.left) / r.width) * 100;
      pct = Math.max(4, Math.min(96, pct));
      slider.style.setProperty("--split", pct.toFixed(2) + "%");
    }

    var dragging = false;
    slider.addEventListener("pointerdown", function (e) {
      dragging = true;
      slider.setPointerCapture(e.pointerId);
      setSplit(e.clientX);
    });
    slider.addEventListener("pointermove", function (e) {
      if (dragging) setSplit(e.clientX);
    });
    slider.addEventListener("pointerup", function () { dragging = false; });
    slider.addEventListener("pointercancel", function () { dragging = false; });

    /* keyboard support */
    slider.setAttribute("tabindex", "0");
    slider.setAttribute("role", "slider");
    slider.setAttribute("aria-label", "Before and after comparison — use arrow keys");
    slider.setAttribute("aria-valuemin", "0");
    slider.setAttribute("aria-valuemax", "100");
    slider.setAttribute("aria-valuenow", "50");
    slider.addEventListener("keydown", function (e) {
      var cur = parseFloat((slider.style.getPropertyValue("--split") || "50%")) || 50;
      if (e.key === "ArrowLeft") { cur -= 4; e.preventDefault(); }
      else if (e.key === "ArrowRight") { cur += 4; e.preventDefault(); }
      else return;
      cur = Math.max(4, Math.min(96, cur));
      slider.style.setProperty("--split", cur + "%");
      slider.setAttribute("aria-valuenow", String(Math.round(cur)));
    });
  });

  /* ---------- Lookbook lightbox ---------- */
  var lightbox = document.querySelector(".lightbox");
  if (lightbox) {
    var lbImg = lightbox.querySelector("img");
    var lbCaption = lightbox.querySelector(".lightbox-caption");
    var looks = Array.prototype.slice.call(document.querySelectorAll(".look"));
    var current = 0;
    var lastFocus = null;

    function openLB(i) {
      current = (i + looks.length) % looks.length;
      var look = looks[current];
      var img = look.querySelector("img");
      if (lbImg) {
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt || "";
      }
      if (lbCaption) lbCaption.textContent = look.getAttribute("data-caption") || "";
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";
      lastFocus = document.activeElement;
      var closeBtn = lightbox.querySelector(".lb-close");
      if (closeBtn) closeBtn.focus();
    }
    function closeLB() {
      lightbox.classList.remove("open");
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }

    looks.forEach(function (look, i) {
      look.addEventListener("click", function () { openLB(i); });
    });
    var closeBtn = lightbox.querySelector(".lb-close");
    var prevBtn = lightbox.querySelector(".lb-prev");
    var nextBtn = lightbox.querySelector(".lb-next");
    if (closeBtn) closeBtn.addEventListener("click", closeLB);
    if (prevBtn) prevBtn.addEventListener("click", function () { openLB(current - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { openLB(current + 1); });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLB();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLB();
      else if (e.key === "ArrowLeft") openLB(current - 1);
      else if (e.key === "ArrowRight") openLB(current + 1);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.13, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Counters ---------- */
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-count") || "0");
    var suffix = el.getAttribute("data-suffix") || "";
    var dur = 1700;
    var start = null;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = target * eased;
      el.textContent = (target % 1 === 0 ? Math.round(val) : val.toFixed(1)) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    if (prefersReduced) {
      el.textContent = target + suffix;
    } else {
      requestAnimationFrame(tick);
    }
  }
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          animateCounter(e.target);
          cio.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- Card tilt ---------- */
  if (!prefersReduced && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll("[data-tilt]").forEach(function (card) {
      card.addEventListener("mousemove", function (ev) {
        var r = card.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width - 0.5;
        var y = (ev.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          "translateY(-7px) rotateX(" + (-y * 4) + "deg) rotateY(" + (x * 4) + "deg)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* ---------- Contact form (validate on blur) ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    function validateField(field) {
      var input = field.querySelector("input, textarea, select");
      if (!input) return true;
      var ok = input.checkValidity();
      field.classList.toggle("invalid", !ok);
      return ok;
    }
    form.querySelectorAll(".field").forEach(function (field) {
      var input = field.querySelector("input, textarea, select");
      if (input) {
        input.addEventListener("blur", function () { validateField(field); });
        input.addEventListener("input", function () {
          if (field.classList.contains("invalid")) validateField(field);
        });
      }
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var allOk = true;
      form.querySelectorAll(".field").forEach(function (field) {
        if (!validateField(field)) allOk = false;
      });
      if (!allOk) return;
      var success = form.querySelector(".form-success");
      if (success) success.style.display = "block";
      form.querySelectorAll("input, textarea, select, button").forEach(function (el) {
        el.disabled = true;
      });
      if (typeof gtag === "function") {
        gtag("event", "generate_lead", { form_id: "contact-form" });
      }
    });
  }

  /* ---------- Back to top ---------- */
  var toTop = document.querySelector(".to-top");
  if (toTop) {
    window.addEventListener("scroll", function () {
      toTop.classList.toggle("show", window.scrollY > 600);
    }, { passive: true });
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
  }

  /* ---------- Cookie consent (Google Consent Mode v2) ---------- */
  var CONSENT_KEY = "swd_cookie_consent";
  var banner = document.querySelector(".cookie-banner");

  function applyConsent(granted) {
    if (typeof gtag === "function") {
      gtag("consent", "update", {
        analytics_storage: granted ? "granted" : "denied",
        ad_storage: granted ? "granted" : "denied",
        ad_user_data: granted ? "granted" : "denied",
        ad_personalization: granted ? "granted" : "denied"
      });
    }
  }

  var stored = null;
  try { stored = localStorage.getItem(CONSENT_KEY); } catch (e) {}

  if (stored === "all") {
    applyConsent(true);
  } else if (stored === "necessary") {
    applyConsent(false);
  } else if (banner) {
    setTimeout(function () { banner.classList.add("show"); }, 1200);
  }

  if (banner) {
    var acceptBtn = banner.querySelector("[data-consent='all']");
    var necessaryBtn = banner.querySelector("[data-consent='necessary']");
    function choose(value) {
      try { localStorage.setItem(CONSENT_KEY, value); } catch (e) {}
      applyConsent(value === "all");
      banner.classList.remove("show");
    }
    if (acceptBtn) acceptBtn.addEventListener("click", function () { choose("all"); });
    if (necessaryBtn) necessaryBtn.addEventListener("click", function () { choose("necessary"); });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
