/* Mostafa Abdelwahed — portfolio redesign
   Language switch, reveal on scroll, service panels, flow animation */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var LANG_KEY = "ma-lang";
  var lang = "ar";

  try {
    lang = localStorage.getItem(LANG_KEY) || "ar";
  } catch (e) {
    lang = "ar";
  }

  /* ---------------- language ---------------- */
  function applyLang(next) {
    lang = next === "en" ? "en" : "ar";
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-ar]").forEach(function (el) {
      var value = el.getAttribute("data-" + lang);
      if (value != null) el.textContent = value;
    });

    document.querySelectorAll("[data-aria-ar]").forEach(function (el) {
      var value = el.getAttribute("data-aria-" + lang);
      if (value) el.setAttribute("aria-label", value);
    });

    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch (e) {
      /* ignore */
    }
  }

  var langToggle = document.getElementById("langToggle");
  if (langToggle) {
    langToggle.addEventListener("click", function () {
      applyLang(lang === "ar" ? "en" : "ar");
      updateFlowLabels();
    });
  }
  applyLang(lang);

  /* ---------------- reveal on scroll ---------------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("in");
    });
  }

  /* ---------------- service panels ---------------- */
  var panel = document.getElementById("panel");
  var panelCard = document.getElementById("panelCard");
  var views = Array.prototype.slice.call(document.querySelectorAll(".panel-view"));
  var nodes = Array.prototype.slice.call(document.querySelectorAll(".node"));
  var lastFocused = null;

  function viewFor(id) {
    for (var i = 0; i < views.length; i++) {
      if (views[i].getAttribute("data-view") === id) return views[i];
    }
    return null;
  }

  function replay() {
    if (!panelCard) return;
    panelCard.classList.remove("play");
    /* force reflow so the animation restarts on every open */
    void panelCard.offsetWidth;
    panelCard.classList.add("play");
  }

  function openPanel(id, pushHash) {
    var view = viewFor(id);
    if (!view || !panel) return;

    views.forEach(function (v) {
      v.hidden = v !== view;
    });

    lastFocused = document.activeElement;
    panel.classList.add("is-open");
    panel.setAttribute("aria-hidden", "false");
    document.body.classList.add("locked");
    panelCard.scrollTop = 0;
    replay();

    if (pushHash !== false && history.replaceState) {
      try {
        history.replaceState(null, "", "#" + id);
      } catch (e) {
        /* file:// previews cannot rewrite history */
      }
    }

    var closeBtn = panel.querySelector(".panel-close");
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closePanel() {
    if (!panel || !panel.classList.contains("is-open")) return;
    panel.classList.remove("is-open");
    panel.setAttribute("aria-hidden", "true");
    document.body.classList.remove("locked");
    if (history.replaceState) {
      try {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      } catch (e) {
        /* file:// previews cannot rewrite history */
      }
    }
    if (lastFocused && lastFocused.focus) lastFocused.focus({ preventScroll: true });
  }

  nodes.forEach(function (node) {
    node.addEventListener("click", function () {
      openPanel(node.getAttribute("data-panel"));
    });
  });

  if (panel) {
    panel.addEventListener("click", function (event) {
      if (event.target.closest("[data-close]")) closePanel();
    });

    /* thumbnail switching */
    panel.addEventListener("click", function (event) {
      var thumb = event.target.closest(".pv-thumb");
      if (!thumb) return;
      var view = thumb.closest(".panel-view");
      if (!view) return;

      var mainImg = view.querySelector(".pv-main img");
      var caption = view.querySelector(".pv-cap");
      var src = thumb.getAttribute("data-src");

      if (mainImg && src) {
        var pre = new Image();
        pre.onload = function () {
          mainImg.style.opacity = "0";
          mainImg.src = src;
          mainImg.alt = thumb.getAttribute("data-alt") || "";
          mainImg.style.opacity = "1";
        };
        pre.src = src;
      }

      view.querySelectorAll(".pv-thumb").forEach(function (btn) {
        btn.classList.toggle("is-active", btn === thumb);
      });

      if (caption) {
        var ar = thumb.getAttribute("data-cap-ar");
        var en = thumb.getAttribute("data-cap-en");
        if (ar) caption.setAttribute("data-ar", ar);
        if (en) caption.setAttribute("data-en", en);
        caption.textContent = caption.getAttribute("data-" + lang) || caption.textContent;
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (!panel || !panel.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closePanel();
      return;
    }

    if (event.key === "Tab") {
      var focusables = panel.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  window.addEventListener("hashchange", function () {
    var id = window.location.hash.replace("#", "");
    if (id && viewFor(id)) openPanel(id, false);
  });

  var initialHash = window.location.hash.replace("#", "");
  if (initialHash && viewFor(initialHash)) {
    openPanel(initialHash, false);
  }

  /* ---------------- flow animation ---------------- */
  var stage = document.getElementById("systemStage");
  var canvas = document.getElementById("systemCanvas");

  if (!stage || !canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var width = 0;
  var height = 0;
  var links = [];
  var particles = [];
  var rafId = null;
  var lastTime = 0;
  var inView = true;
  var nodeEls = Array.prototype.slice.call(stage.querySelectorAll(".node"));
  var hubEl = stage.querySelector(".system-hub");

  var FLOW_LABELS = {
    ar: ["طلب جديد", "موعد محجوز", "فاتورة", "تذكير", "عميل جديد"],
    en: ["New order", "Slot booked", "Invoice", "Reminder", "New customer"]
  };

  function flowLabels() {
    return FLOW_LABELS[lang] || FLOW_LABELS.ar;
  }

  function updateFlowLabels() {
    particles.forEach(function (p) {
      if (p.label) p.label = flowLabels()[p.labelIndex % flowLabels().length];
    });
  }

  function stageRect() {
    return stage.getBoundingClientRect();
  }

  function boxOf(el) {
    var r = el.getBoundingClientRect();
    var s = stageRect();
    return {
      x: r.left - s.left,
      y: r.top - s.top,
      w: r.width,
      h: r.height,
      cx: r.left - s.left + r.width / 2,
      cy: r.top - s.top + r.height / 2
    };
  }

  function buildLinks() {
    links = [];
    var boxes = nodeEls.map(boxOf);
    var narrow = width < 760;

    if (narrow) {
      for (var i = 0; i < boxes.length - 1; i++) {
        var a = boxes[i];
        var b = boxes[i + 1];
        links.push({
          p0: { x: a.cx, y: a.y + a.h },
          p1: { x: a.cx, y: (a.y + a.h + b.y) / 2 },
          p2: { x: b.cx, y: b.y }
        });
      }
      return;
    }

    var hub = hubEl ? boxOf(hubEl) : { cx: width / 2, cy: height / 2 };
    boxes.forEach(function (b, index) {
      var dx = hub.cx - b.cx;
      var dy = hub.cy - b.cy;
      /* stop the wire exactly at the card edge, not inside it */
      var scale = Math.min(
        dx === 0 ? Infinity : Math.abs(b.w / 2 / dx),
        dy === 0 ? Infinity : Math.abs(b.h / 2 / dy)
      );
      var start = { x: b.cx + dx * scale * 1.02, y: b.cy + dy * scale * 1.02 };
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var radius = (hub.w / 2) * 1.08;
      var end = { x: hub.cx - (dx / len) * radius, y: hub.cy - (dy / len) * radius };
      var side = b.cx > hub.cx ? 1 : -1;
      links.push({
        p0: start,
        p1: {
          x: (start.x + hub.cx) / 2 + side * 26,
          y: (start.y + hub.cy) / 2 + (b.cy > hub.cy ? 26 : -26)
        },
        p2: end
      });
    });
  }

  /* labels only belong in the empty space between cards and the hub */
  function labelRange(link, boxes) {
    var range = null;
    for (var i = 0; i <= 48; i++) {
      var t = i / 48;
      var p = pointOn(link, t);
      var inside = false;
      for (var b = 0; b < boxes.length; b++) {
        var box = boxes[b];
        if (
          p.x > box.x - 12 &&
          p.x < box.x + box.w + 12 &&
          p.y > box.y - 12 &&
          p.y < box.y + box.h + 12
        ) {
          inside = true;
          break;
        }
      }
      if (!inside) {
        if (!range) range = [t, t];
        else range[1] = t;
      }
    }
    return range;
  }

  function newParticle(seed) {
    var labelIndex = Math.floor(Math.random() * flowLabels().length);
    var useLabel = Math.random() < 0.62;
    return {
      link: Math.floor(Math.random() * links.length),
      t: seed ? Math.random() : 0,
      speed: 0.16 + Math.random() * 0.2,
      radius: 1.3 + Math.random() * 1.6,
      cyan: Math.random() < 0.3,
      labelIndex: labelIndex,
      label: useLabel ? flowLabels()[labelIndex] : null
    };
  }

  function pointOn(link, t) {
    var mt = 1 - t;
    return {
      x: mt * mt * link.p0.x + 2 * mt * t * link.p1.x + t * t * link.p2.x,
      y: mt * mt * link.p0.y + 2 * mt * t * link.p1.y + t * t * link.p2.y
    };
  }

  function measure() {
    var rect = stageRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    var dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    buildLinks();

    var boxes = nodeEls.map(boxOf);
    var labelBoxes = boxes.slice();
    if (hubEl && width >= 760) labelBoxes.push(boxOf(hubEl));
    links.forEach(function (link) {
      link.labelRange = labelRange(link, labelBoxes);
    });

    var count = reduceMotion.matches ? 0 : width < 760 ? 7 : 20;
    particles = [];
    for (var i = 0; i < count; i++) particles.push(newParticle(true));

    if (reduceMotion.matches) drawStatic();
  }

  function drawStatic() {
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 1;
    links.forEach(function (link) {
      ctx.beginPath();
      ctx.moveTo(link.p0.x, link.p0.y);
      ctx.quadraticCurveTo(link.p1.x, link.p1.y, link.p2.x, link.p2.y);
      ctx.strokeStyle = "rgba(47,227,176,0.13)";
      ctx.stroke();
    });
  }

  function frame(now) {
    if (!lastTime) lastTime = now;
    var dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    ctx.clearRect(0, 0, width, height);

    /* wires with a slow travelling dash */
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 16]);
    ctx.lineDashOffset = -(now / 45) % 18;
    links.forEach(function (link) {
      ctx.beginPath();
      ctx.moveTo(link.p0.x, link.p0.y);
      ctx.quadraticCurveTo(link.p1.x, link.p1.y, link.p2.x, link.p2.y);
      ctx.strokeStyle = "rgba(47,227,176,0.2)";
      ctx.stroke();
    });
    ctx.setLineDash([]);

    /* packets of data moving along the wires */
    particles.forEach(function (p) {
      var link = links[p.link];
      if (!link) return;

      p.t += p.speed * dt;
      if (p.t >= 1) {
        p.link = Math.floor(Math.random() * links.length);
        p.t = 0;
        p.labelIndex = Math.floor(Math.random() * flowLabels().length);
        p.label = Math.random() < 0.62 ? flowLabels()[p.labelIndex] : null;
      }

      var pos = pointOn(link, p.t);
      var rgb = p.cyan ? "53,200,232" : "47,227,176";
      var glow = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, p.radius * 5);
      glow.addColorStop(0, "rgba(" + rgb + ",0.9)");
      glow.addColorStop(1, "rgba(" + rgb + ",0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, p.radius * 5, 0, Math.PI * 2);
      ctx.fill();

      if (p.label && link.labelRange && p.t > link.labelRange[0] && p.t < link.labelRange[1]) {
        var fade = Math.sin((Math.PI * (p.t - link.labelRange[0])) / Math.max(0.001, link.labelRange[1] - link.labelRange[0]));
        ctx.globalAlpha = Math.max(0, Math.min(1, fade)) * 0.9;
        ctx.font = '500 11px "IBM Plex Sans Arabic", "Segoe UI", sans-serif';
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(214,246,236,0.92)";
        ctx.fillText(p.label, pos.x, pos.y - 10);
        ctx.globalAlpha = 1;
      }
    });

    rafId = window.requestAnimationFrame(frame);
  }

  function start() {
    if (reduceMotion.matches) {
      drawStatic();
      return;
    }
    if (rafId != null || !inView || document.hidden) return;
    lastTime = 0;
    rafId = window.requestAnimationFrame(frame);
  }

  function stop() {
    if (rafId != null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(measure, 160);
  });

  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(measure, 160);
    });
    ro.observe(stage);
  }

  if ("IntersectionObserver" in window) {
    var stageObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          inView = entry.isIntersecting;
          if (inView) start();
          else stop();
        });
      },
      { rootMargin: "120px" }
    );
    stageObserver.observe(stage);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else start();
  });

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener("change", measure);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      measure();
      start();
    });
  }

  measure();
  start();
})();
