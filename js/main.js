/* ==========================================================================
   Ashwani Tayal: Portfolio interactions (vanilla JS, no dependencies)
   ========================================================================== */
(function () {
  "use strict";

  var D = window.PORTFOLIO;
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  /* ---------- Icons (inline SVG paths) ---------- */
  var ICONS = {
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    landmark: '<line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>'
  };
  var icon = function (name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + "</svg>"; };

  var projectById = {};
  D.projects.forEach(function (p) { projectById[p.id] = p; });

  /* ======================================================================
     THEME
     ====================================================================== */
  $("#themeBtn").addEventListener("click", function () {
    setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    try { localStorage.setItem("at-theme", t); } catch (e) {}
    document.dispatchEvent(new Event("themechange"));
  }

  /* ======================================================================
     STATIC RENDERING
     ====================================================================== */
  function renderHero() {
    var nameEl = $("#heroName");
    var text = nameEl.textContent.trim();
    var idx = 0;
    nameEl.setAttribute("aria-label", text);
    nameEl.innerHTML = text.split(" ").map(function (word) {
      var chars = word.split("").map(function (c) {
        return '<span class="ch" aria-hidden="true" style="--i:' + (idx++) + '">' + esc(c) + "</span>";
      }).join("");
      idx++;
      return '<span style="display:inline-block;white-space:nowrap">' + chars + "</span>";
    }).join(" ");

    $("#heroSub").textContent = D.profile.summary;

    $("#stats").innerHTML = D.stats.map(function (s) {
      return '<div class="stat"><dt>' +
        (s.prefix ? '<span class="unit">' + esc(s.prefix) + "</span>" : "") +
        '<span class="num" data-to="' + s.value + '">' + (reduce ? s.value : 0) + "</span>" +
        (s.suffix ? '<span class="unit">' + esc(s.suffix) + "</span>" : "") +
        "</dt><dd>" + esc(s.label) + "</dd></div>";
    }).join("");
  }

  function renderAbout() {
    $("#highlights").innerHTML = D.highlights.map(function (h, i) {
      return '<article class="hl-card reveal" style="transition-delay:' + (i * 80) + 'ms">' +
        '<div class="hl-icon">' + icon(h.icon) + "</div>" +
        "<h3>" + esc(h.title) + "</h3><p>" + esc(h.text) + "</p></article>";
    }).join("");

    var items = D.orgs.map(function (o) { return "<span>" + esc(o) + "</span>"; }).join("");
    // Duplicate once so the CSS loop is seamless (hidden from screen readers)
    $("#marquee").innerHTML = items + (reduce ? "" : '<div style="display:contents" aria-hidden="true">' + items + "</div>");
  }

  function renderEducation() {
    $("#eduGrid").innerHTML = D.education.map(function (e, i) {
      return '<article class="edu-card reveal" style="transition-delay:' + (i * 100) + 'ms">' +
        '<span class="yr">' + esc(e.period) + "</span>" +
        "<h3>" + esc(e.degree) + "</h3><p>" + esc(e.school) + "</p>" +
        '<p style="margin-top:10px;color:var(--text);font-weight:600">' + esc(e.score) + "</p>" +
        '<span class="edu-score" aria-hidden="true">' + esc(e.score) + "</span></article>";
    }).join("");
  }

  function renderContact() {
    var p = D.profile;
    var links = [
      { icon: "mail", label: "Email", value: p.email, href: "mailto:" + p.email },
      { icon: "linkedin", label: "LinkedIn", value: "in/ashwanitayal", href: p.linkedin, ext: true },
      { icon: "phone", label: "Phone", value: p.phone, href: "tel:" + p.phoneRaw },
      { icon: "github", label: "GitHub", value: "ashwanitayal1", href: p.github, ext: true },
      { icon: "file", label: "CV · PDF", value: "Download my CV", href: p.cv, dl: true }
    ];
    $("#contactLinks").innerHTML = links.map(function (l) {
      return '<a class="c-link magnetic" href="' + esc(l.href) + '"' +
        (l.ext ? ' target="_blank" rel="noopener"' : "") + (l.dl ? " download" : "") + ">" +
        icon(l.icon) + "<span><small>" + esc(l.label) + "</small><strong>" + esc(l.value) + "</strong></span></a>";
    }).join("");
    $("#year").textContent = new Date().getFullYear();
  }

  /* ======================================================================
     PRELOADER & INTRO
     ====================================================================== */
  var introStarted = false;
  function startIntro() {
    if (introStarted) return;
    introStarted = true;
    $("#preloader").classList.add("done");
    document.body.classList.add("loaded");
    startTyper();
    setTimeout(function () { $$("#stats .num").forEach(countUp); }, reduce ? 0 : 1400);
    openFromHash();
  }

  function countUp(el) {
    var to = +el.getAttribute("data-to");
    if (reduce) { el.textContent = to; return; }
    var start = performance.now(), dur = 1600;
    (function frame(now) {
      var t = clamp((now - start) / dur, 0, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(frame);
    })(start);
  }

  function startTyper() {
    var el = $("#typed"), words = D.roles;
    if (reduce) { el.textContent = words[0]; return; }
    var w = 0, i = words[0].length, deleting = true; // first phrase is already in the HTML
    function tick() {
      var word = words[w];
      if (!deleting) {
        el.textContent = word.slice(0, ++i);
        if (i === word.length) { deleting = true; return setTimeout(tick, 1900); }
        setTimeout(tick, 40 + Math.random() * 60);
      } else {
        el.textContent = word.slice(0, --i);
        if (i === 0) { deleting = false; w = (w + 1) % words.length; return setTimeout(tick, 350); }
        setTimeout(tick, 22);
      }
    }
    el.textContent = words[0];
    setTimeout(tick, 2600);
  }

  /* ======================================================================
     SCROLL: progress bar, nav state, reveal, active links
     ====================================================================== */
  function initScrollUI() {
    var nav = $("#nav"), bar = $(".scroll-progress"), ticking = false;
    var listeners = [];
    window.onScrollFrame = function (fn) { listeners.push(fn); };

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
        nav.classList.toggle("scrolled", y > 20);
        listeners.forEach(function (fn) { fn(); });
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    // Reveal on enter
    if ("IntersectionObserver" in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            var t = e.target;
            t.classList.add("in"); io.unobserve(t);
            // drop stagger delay afterwards so hover transitions stay snappy
            setTimeout(function () { t.style.transitionDelay = ""; }, 1400);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      $$(".reveal").forEach(function (el) { io.observe(el); });
    } else {
      $$(".reveal").forEach(function (el) { el.classList.add("in"); });
    }

    // Active nav link
    var links = $$(".nav-links a");
    if ("IntersectionObserver" in window) {
      var secIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id); });
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      $$("main section[id]").forEach(function (s) { secIO.observe(s); });
    }

    // Mobile menu
    var menuBtn = $("#menuBtn"), navLinks = $("#navLinks");
    menuBtn.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open);
    });
    links.forEach(function (a) {
      a.addEventListener("click", function () {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ======================================================================
     POINTER EFFECTS: cursor glow, magnetic buttons, card spotlight
     ====================================================================== */
  function initPointer() {
    if (!finePointer || reduce) return;
    var glow = $(".cursor-glow");
    var tx = innerWidth / 2, ty = innerHeight / 2, cx = tx, cy = ty, moving = false;

    window.addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY;
      document.body.classList.add("has-pointer");
      if (!moving) { moving = true; requestAnimationFrame(follow); }
    }, { passive: true });
    function follow() {
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      glow.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
      if (Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5) requestAnimationFrame(follow);
      else moving = false;
    }

    document.addEventListener("mousemove", function (e) {
      var m = e.target.closest && e.target.closest(".magnetic");
      if (m) {
        var r = m.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        m.style.transform = "translate(" + dx * 0.18 + "px," + dy * 0.3 + "px)";
      }
      var card = e.target.closest && e.target.closest(".hl-card");
      if (card) {
        var cr = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - cr.left + "px");
        card.style.setProperty("--my", e.clientY - cr.top + "px");
      }
    }, { passive: true });
    document.addEventListener("mouseout", function (e) {
      var m = e.target.closest && e.target.closest(".magnetic");
      if (m && !m.contains(e.relatedTarget)) m.style.transform = "";
    });
  }

  /* ======================================================================
     HERO NETWORK CANVAS: nodes drift, link up, and pass data packets
     ====================================================================== */
  function initNetwork() {
    var canvas = $("#net"), hero = $("#hero");
    if (!canvas || !canvas.getContext) return; // hero now hosts the Career Quest instead
    var ctx = canvas.getContext("2d");
    var w = 0, h = 0, nodes = [], packets = [], running = false, visible = true;
    var mouse = { x: -1e4, y: -1e4 };
    var LINK = 140, col = {};

    function readColors() {
      var cs = getComputedStyle(root);
      col.a = cs.getPropertyValue("--accent-rgb").trim() || "255,90,78";
      col.b = cs.getPropertyValue("--accent-3-rgb").trim() || "70,211,230";
      col.dot = root.getAttribute("data-theme") === "light" ? "20,22,32" : "236,238,243";
      col.linkAlpha = root.getAttribute("data-theme") === "light" ? 0.22 : 0.3;
    }

    function build() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      LINK = w < 600 ? 110 : 140;
      var n = Math.round(clamp((w * h) / 15000, 26, 95));
      nodes = [];
      for (var i = 0; i < n; i++) {
        nodes.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.32, vy: (Math.random() - 0.5) * 0.32,
          r: Math.random() * 1.5 + 0.9, hub: Math.random() < 0.1
        });
      }
      packets = [];
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      var i, j, a, b, dx, dy, d;

      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        if (!reduce) {
          a.x += a.vx; a.y += a.vy;
          if (a.x < 0 || a.x > w) a.vx *= -1;
          if (a.y < 0 || a.y > h) a.vy *= -1;
          dx = mouse.x - a.x; dy = mouse.y - a.y; d = Math.sqrt(dx * dx + dy * dy);
          if (d < 200 && d > 30) { a.x += (dx / d) * 0.25; a.y += (dy / d) * 0.25; }
        }
      }

      ctx.lineWidth = 0.8;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j];
          dx = a.x - b.x; dy = a.y - b.y;
          if (Math.abs(dx) > LINK || Math.abs(dy) > LINK) continue;
          d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) {
            ctx.strokeStyle = "rgba(" + col.a + "," + ((1 - d / LINK) * col.linkAlpha).toFixed(3) + ")";
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        dx = a.x - mouse.x; dy = a.y - mouse.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d < 200) {
          ctx.strokeStyle = "rgba(" + col.b + "," + ((1 - d / 200) * 0.5).toFixed(3) + ")";
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }

      // Data packets hop between connected nodes
      if (!reduce && packets.length < 16 && Math.random() < 0.08) {
        a = nodes[(Math.random() * nodes.length) | 0];
        for (j = 0; j < nodes.length; j++) {
          b = nodes[(Math.random() * nodes.length) | 0];
          if (b !== a && Math.hypot(a.x - b.x, a.y - b.y) < LINK) {
            packets.push({ a: a, b: b, t: 0, s: 0.01 + Math.random() * 0.014, c: Math.random() < 0.6 ? col.a : col.b });
            break;
          }
          if (j > 8) break;
        }
      }
      for (i = packets.length - 1; i >= 0; i--) {
        var p = packets[i];
        p.t += p.s;
        if (p.t >= 1) { packets.splice(i, 1); continue; }
        var px = p.a.x + (p.b.x - p.a.x) * p.t, py = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.fillStyle = "rgba(" + p.c + ",0.18)";
        ctx.beginPath(); ctx.arc(px, py, 6, 0, 6.283); ctx.fill();
        ctx.fillStyle = "rgba(" + p.c + ",1)";
        ctx.beginPath(); ctx.arc(px, py, 2.2, 0, 6.283); ctx.fill();
      }

      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        ctx.fillStyle = a.hub ? "rgba(" + col.a + ",0.95)" : "rgba(" + col.dot + ",0.45)";
        ctx.beginPath(); ctx.arc(a.x, a.y, a.hub ? a.r + 1.4 : a.r, 0, 6.283); ctx.fill();
      }
    }

    function loop() {
      if (!running) return;
      draw();
      requestAnimationFrame(loop);
    }
    function setRunning(on) {
      if (reduce) { draw(); return; }
      if (on && !running) { running = true; requestAnimationFrame(loop); }
      else if (!on) running = false;
    }

    readColors(); build(); setRunning(true);

    var lastW = w, lastH = h;
    window.addEventListener("resize", function () {
      // Ignore small height changes from mobile URL-bar show/hide
      if (hero.clientWidth !== lastW || Math.abs(hero.clientHeight - lastH) > 120) {
        build(); lastW = w; lastH = h; if (reduce) draw();
      }
    });
    hero.addEventListener("mousemove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener("mouseleave", function () { mouse.x = mouse.y = -1e4; });
    document.addEventListener("themechange", function () { readColors(); if (reduce) draw(); });
    document.addEventListener("visibilitychange", function () { setRunning(!document.hidden && visible); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; setRunning(visible); }).observe(hero);
    }
  }

  /* ======================================================================
     SKILLS ORBIT: chips orbit a core on tilted rings, drag to spin
     ====================================================================== */
  function initOrbit() {
    var el = $("#orbit"), panel = $("#skillPanel");
    var RINGS = [0.24, 0.36, 0.48];         // radius as a fraction of width
    var SPEED = [0.00026, -0.00018, 0.00012]; // radians per ms (signs alternate direction)
    var base = [0, 1.2, 2.4];
    var chips = [], rings = [], W = 0, H = 0, tilt = 0.6, targetTilt = 0.6;
    var rot = 0, vel = 0, hoverChip = false, hovering = false, dragging = false, running = false;
    var narrow = window.matchMedia("(max-width: 600px)");

    // Panel
    panel.innerHTML = D.skills.map(function (g) {
      return '<button class="skill-group" type="button" aria-pressed="false" data-group="' + g.id + '" style="--c:' + g.color + '">' +
        "<h3>" + esc(g.group) + "<small>" + g.items.length + "</small></h3>" +
        "<p>" + g.items.map(esc).join(" · ") + "</p></button>";
    }).join("");

    panel.addEventListener("click", function (e) {
      var btn = e.target.closest(".skill-group");
      if (!btn) return;
      var on = btn.getAttribute("aria-pressed") !== "true";
      $$(".skill-group", panel).forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
      btn.setAttribute("aria-pressed", String(on));
      el.classList.toggle("filtering", on);
      chips.forEach(function (c) { c.el.classList.toggle("lit", on && c.group === btn.getAttribute("data-group")); });
    });

    function build() {
      $$(".orb-chip, .orbit-ring", el).forEach(function (n) { n.remove(); });
      chips = []; rings = [];
      RINGS.forEach(function () {
        var r = document.createElement("div");
        r.className = "orbit-ring";
        el.appendChild(r);
        rings.push(r);
      });
      var perRing = [[], [], []];
      var limit = narrow.matches ? 3 : 99; // fewer chips on phones so they don't overlap
      D.skills.forEach(function (g) {
        g.items.slice(0, limit).forEach(function (item) {
          perRing[g.ring].push({ label: item, group: g.id, color: g.color });
        });
      });
      perRing.forEach(function (list, ri) {
        list.forEach(function (s, i) {
          var c = document.createElement("span");
          c.className = "orb-chip";
          c.textContent = s.label;
          c.style.setProperty("--c", s.color);
          c.addEventListener("mouseenter", function () { hoverChip = true; });
          c.addEventListener("mouseleave", function () { hoverChip = false; });
          el.appendChild(c);
          chips.push({ el: c, ring: ri, angle: (i / list.length) * Math.PI * 2, group: s.group });
        });
      });
      var active = $(".skill-group[aria-pressed='true']", panel);
      if (active) chips.forEach(function (c) { c.el.classList.toggle("lit", c.group === active.getAttribute("data-group")); });
      measure();
    }

    function measure() { W = el.clientWidth; H = el.clientHeight; }

    var last = performance.now();
    function frame(now) {
      if (!running) return;
      var dt = Math.min(now - last, 50); last = now;
      var mul = reduce ? 0 : hoverChip ? 0 : hovering ? 0.35 : 1;
      if (!dragging) { rot += vel * dt; vel *= 0.94; }
      tilt += (targetTilt - tilt) * 0.08;
      for (var r = 0; r < 3; r++) base[r] += SPEED[r] * dt * mul;
      render();
      requestAnimationFrame(frame);
    }

    function render() {
      var cx = W / 2, cy = H / 2;
      rings.forEach(function (ring, i) {
        var R = RINGS[i] * W;
        ring.style.width = R * 2 + "px";
        ring.style.height = R * 2 * tilt + "px";
      });
      for (var k = 0; k < chips.length; k++) {
        var c = chips[k];
        var R = RINGS[c.ring] * W;
        var a = c.angle + base[c.ring] + rot;
        var s = Math.sin(a);
        var x = cx + R * Math.cos(a), y = cy + R * s * tilt;
        var depth = (s + 1) / 2; // 0 = back, 1 = front
        c.el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) translate(-50%,-50%) scale(" + (0.74 + 0.36 * depth).toFixed(3) + ")";
        c.el.style.opacity = (0.38 + 0.62 * depth).toFixed(3);
        c.el.style.zIndex = 10 + Math.round(depth * 80);
      }
    }

    // Drag to spin (horizontal drags only; vertical still scrolls the page)
    var lastX = 0, lastT = 0;
    el.addEventListener("pointerdown", function (e) {
      dragging = true; lastX = e.clientX; lastT = performance.now(); vel = 0;
      el.classList.add("dragging");
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
    });
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      targetTilt = 0.5 + ((e.clientY - r.top) / r.height) * 0.25;
      if (!dragging) return;
      var now = performance.now(), dx = e.clientX - lastX;
      rot += dx * 0.006;
      vel = clamp((dx * 0.006) / Math.max(now - lastT, 1), -0.02, 0.02);
      lastX = e.clientX; lastT = now;
      if (reduce) render();
    });
    var endDrag = function () { dragging = false; el.classList.remove("dragging"); };
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);
    el.addEventListener("mouseenter", function () { hovering = true; });
    el.addEventListener("mouseleave", function () { hovering = false; targetTilt = 0.6; });

    build();
    if (window.ResizeObserver) new ResizeObserver(measure).observe(el);
    else window.addEventListener("resize", measure);
    if (narrow.addEventListener) narrow.addEventListener("change", build);

    var start = function () { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) start(); else running = false;
      }).observe(el);
    } else start();
  }

  /* ======================================================================
     JOURNEY TIMELINE: an orb travels down the line as you scroll
     ====================================================================== */
  function initTimeline() {
    var tl = $("#timeline"), fill = $("#tlFill"), orb = $("#tlOrb"), label = $("#tlYear");
    var old = $(".tl-items", tl);
    if (old) tl.removeChild(old); // drop the prerendered copy
    var wrap = document.createElement("div");
    wrap.className = "tl-items";
    wrap.innerHTML = D.experience.map(function (x) {
      return '<article class="tl-item' + (x.current ? " current" : "") + '" data-year="' + esc(x.year) + '">' +
        '<div class="tl-card">' +
        '<span class="tl-period">' + esc(x.period) + "</span>" +
        "<h3>" + esc(x.company) + (x.current ? '<span class="now-badge">● now</span>' : "") + "</h3>" +
        '<div class="tl-role">' + esc(x.role) + "</div>" +
        "<p>" + esc(x.summary) + "</p>" +
        '<div class="tl-projects">' + x.projects.map(function (id) {
          var p = projectById[id];
          return p ? '<button type="button" class="tl-proj" data-open="' + id + '">' + esc(p.title) + "</button>" : "";
        }).join("") + "</div></div></article>";
    }).join("");
    tl.appendChild(wrap);
    var items = $$(".tl-item", wrap);

    function update() {
      var rect = tl.getBoundingClientRect();
      var y = clamp(window.innerHeight * 0.55 - rect.top, 0, rect.height);
      fill.style.height = y + "px";
      orb.style.transform = "translateY(" + y + "px)";
      var current = items[0];
      items.forEach(function (it) {
        var top = it.getBoundingClientRect().top - rect.top + 32;
        var on = top <= y;
        it.classList.toggle("active", on);
        if (on) current = it;
      });
      label.textContent = current.getAttribute("data-year");
    }
    window.onScrollFrame(update);
    window.addEventListener("resize", update);
    update();
  }

  /* ======================================================================
     PROJECTS: filter, 3D tilt cards
     ====================================================================== */
  var ordered = D.projects.filter(function (p) { return p.featured; })
    .concat(D.projects.filter(function (p) { return !p.featured; }));

  function initProjects() {
    var grid = $("#projectGrid"), filters = $("#filters");
    var count = function (id) {
      if (id === "all") return D.projects.length;
      if (id === "featured") return D.projects.filter(function (p) { return p.featured; }).length;
      return D.projects.filter(function (p) { return p.tags.indexOf(id) > -1; }).length;
    };

    filters.innerHTML = D.filters.map(function (f, i) {
      return '<button class="filter" role="tab" type="button" data-filter="' + f.id + '" aria-selected="' + (i === 0) + '">' +
        esc(f.label) + '<span class="count">' + count(f.id) + "</span></button>";
    }).join("");

    grid.innerHTML = ordered.map(function (p) {
      var tags = p.tags.concat(p.featured ? ["featured"] : []).join(" ");
      return '<article class="p-card' + (p.featured ? " featured" : "") + '" data-open="' + p.id + '" data-tags="' + tags + '" tabindex="0" role="button" aria-haspopup="dialog" aria-label="' + esc(p.title) + ': view details">' +
        '<div class="p-top"><span class="p-client">' + esc(p.client) + "</span>" + (p.featured ? '<span class="p-star">★ Featured</span>' : "") + "</div>" +
        "<h3>" + esc(p.title) + "</h3>" +
        '<p class="p-hl">' + esc(p.highlight) + "</p>" +
        '<div class="p-tech">' + p.tech.slice(0, 4).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</div>" +
        '<span class="p-more" aria-hidden="true">' + icon("plus") + "</span></article>";
    }).join("");

    var cards = $$(".p-card", grid);
    filters.addEventListener("click", function (e) {
      var btn = e.target.closest(".filter");
      if (!btn) return;
      $$(".filter", filters).forEach(function (b) { b.setAttribute("aria-selected", String(b === btn)); });
      var f = btn.getAttribute("data-filter"), n = 0;
      cards.forEach(function (c) {
        var show = f === "all" || c.getAttribute("data-tags").split(" ").indexOf(f) > -1;
        c.classList.toggle("hide", !show);
        c.classList.remove("pop");
        if (show && !reduce) {
          c.style.setProperty("--i", n++);
          void c.offsetWidth; // restart animation
          c.classList.add("pop");
        }
      });
    });
    grid.addEventListener("animationend", function (e) { e.target.classList.remove("pop"); });

    grid.addEventListener("keydown", function (e) {
      var card = e.target.closest(".p-card");
      if (card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openModal(card.getAttribute("data-open")); }
    });

    if (finePointer && !reduce) {
      cards.forEach(function (card) {
        card.addEventListener("mousemove", function (e) {
          var r = card.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = "rotateX(" + (-py * 9).toFixed(2) + "deg) rotateY(" + (px * 11).toFixed(2) + "deg) translateY(-4px)";
          card.style.setProperty("--mx", e.clientX - r.left + "px");
          card.style.setProperty("--my", e.clientY - r.top + "px");
        });
        card.addEventListener("mouseleave", function () { card.style.transform = ""; });
      });
    }
  }

  /* ======================================================================
     PROJECT MODAL (deep-linkable via #p/<id>)
     ====================================================================== */
  var modal = $("#modal"), modalBody = $("#modalBody"), modalCard = $(".modal-card", modal), lastFocus = null;

  function openModal(id) {
    var p = projectById[id];
    if (!p) return;
    var i = ordered.indexOf(p);
    var prev = ordered[(i - 1 + ordered.length) % ordered.length], next = ordered[(i + 1) % ordered.length];
    modalBody.innerHTML =
      '<p class="m-client">' + esc(p.client) + (p.client.indexOf(p.company) > -1 ? "" : " · " + esc(p.company)) + "</p>" +
      '<h3 id="modalTitle">' + esc(p.title) + "</h3>" +
      '<p class="m-role">' + esc(p.role) + "</p>" +
      '<p class="m-hl">' + esc(p.highlight) + "</p>" +
      '<ul class="m-list">' + p.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul>" +
      '<div class="m-tech">' + p.tech.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</div>" +
      (p.links ? '<div class="m-links">' + p.links.map(function (l) {
        return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + icon("external") + "</a>";
      }).join("") + "</div>" : "") +
      '<div class="m-nav"><button type="button" data-open="' + prev.id + '">← ' + esc(prev.title) + '</button>' +
      '<button type="button" data-open="' + next.id + '">' + esc(next.title) + " →</button></div>";

    if (modal.hidden) {
      lastFocus = document.activeElement;
      modal.hidden = false;
      document.body.classList.add("no-scroll");
    }
    modalCard.scrollTop = 0;
    modalCard.focus();
    try { history.replaceState(null, "", "#p/" + id); } catch (e) {}
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("no-scroll");
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function openFromHash() {
    var m = location.hash.match(/^#p\/([\w-]+)/);
    if (m && projectById[m[1]]) openModal(m[1]);
  }

  // Any element with data-open opens that project (timeline chips, cards, modal nav)
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-open]");
    if (t) { openModal(t.getAttribute("data-open")); return; }
    if (e.target.closest("[data-close]")) closeModal();
  });

  modal.addEventListener("keydown", function (e) {
    if (e.key !== "Tab") return;
    var f = $$("button, a[href]", modal).filter(function (n) { return n.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], lastEl = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === modalCard)) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  });

  /* ======================================================================
     TERMINAL: a tiny shell to explore the profile
     ====================================================================== */
  function initTerminal() {
    var term = $("#terminal"), body = $("#termBody"), form = $("#termForm"), input = $("#termInput");
    var hist = [], hIdx = 0, greeted = false;

    function line(text, cls) {
      var d = document.createElement("div");
      d.className = "line" + (cls ? " " + cls : "");
      d.textContent = text;
      body.appendChild(d);
      return d;
    }
    function link(text, href, ext) {
      var d = document.createElement("div"), a = document.createElement("a");
      d.className = "line";
      a.href = href; a.textContent = text;
      if (ext) { a.target = "_blank"; a.rel = "noopener"; }
      d.appendChild(a); body.appendChild(d);
    }
    function scrollToSection(id) {
      var s = document.getElementById(id);
      if (s) s.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    }

    var sections = ["hero", "about", "skills", "journey", "projects", "drive", "education", "contact"];
    var CMDS = {
      help: function () {
        [
          ["whoami", "who is this?"], ["about", "profile summary"], ["skills", "tech stack by category"],
          ["experience", "career timeline"], ["projects", "list all projects"], ["open <id>", "open a project, e.g. open divyang"],
          ["play", "play my career (the game!)"], ["drive", "drive around Career City"], ["contact", "ways to reach me"], ["cv", "download my CV"], ["goto <section>", sections.join(" | ")],
          ["theme [dark|light]", "switch colour theme"], ["clear", "clear the screen"], ["exit", "close terminal"]
        ].forEach(function (r) { line("  " + (r[0] + "                          ").slice(0, 26) + r[1], "dim"); });
        line("  psst… try 'sudo hire ashwani'", "warn");
      },
      whoami: function () { line(D.profile.name, "acc"); line(D.profile.title + " @ " + D.profile.company + " · " + D.profile.location); },
      about: function () { line(D.profile.summary); },
      skills: function () { D.skills.forEach(function (g) { line(g.group.toUpperCase(), "acc"); line("  " + g.items.join(", ")); }); },
      experience: function () {
        D.experience.slice().reverse().forEach(function (x) { line((x.period + "                    ").slice(0, 22) + x.company, x.current ? "ok" : ""); line("                      " + x.role, "dim"); });
      },
      projects: function () {
        ordered.forEach(function (p) { line("  " + (p.id + "            ").slice(0, 12) + p.title + (p.featured ? "  ★" : ""), p.featured ? "" : "dim"); });
        line("→ type 'open <id>' for details", "warn");
      },
      open: function (arg) {
        if (!arg || !projectById[arg]) { line("usage: open <id>   (see 'projects')", "warn"); return; }
        line("opening " + projectById[arg].title + " …", "ok");
        setTimeout(function () { openModal(arg); }, 250);
      },
      contact: function () {
        link("✉  " + D.profile.email, "mailto:" + D.profile.email);
        link("☎  " + D.profile.phone, "tel:" + D.profile.phoneRaw);
        link("in " + D.profile.linkedin, D.profile.linkedin, true);
        link("gh " + D.profile.github, D.profile.github, true);
      },
      cv: function () {
        line("fetching CV …", "ok");
        var a = document.createElement("a"); a.href = D.profile.cv; a.download = ""; document.body.appendChild(a); a.click(); a.remove();
      },
      goto: function (arg) {
        var id = arg === "home" ? "hero" : arg === "profile" ? "about" : arg;
        if (sections.indexOf(id) < 0) { line("usage: goto <" + sections.join("|") + ">", "warn"); return; }
        line("navigating to #" + id, "ok"); scrollToSection(id);
      },
      theme: function (arg) {
        var t = arg === "dark" || arg === "light" ? arg : (root.getAttribute("data-theme") === "dark" ? "light" : "dark");
        setTheme(t); line("theme → " + t, "ok");
      },
      play: function () {
        if (!window.Quest) { line("game not loaded", "warn"); return; }
        line("loading Career Quest … 🏃", "ok");
        setTimeout(function () { toggle(false); window.Quest.start(); }, 400);
      },
      drive: function () {
        if (!window.Drive) { line("Career City not loaded", "warn"); return; }
        line("starting the engine … 🚗", "ok");
        setTimeout(function () { toggle(false); document.getElementById("drive").scrollIntoView(); window.Drive.start(); }, 400);
      },
      clear: function () { body.innerHTML = ""; },
      exit: function () { toggle(false); },
      date: function () { line(new Date().toString()); },
      ls: function () { line(sections.join("  "), "acc"); },
      sudo: function (arg, raw) {
        if (/hire/.test(raw)) {
          line("[sudo] verifying credentials … ✓ 14+ years", "ok");
          line("[sudo] checking track record … ✓ 20 platforms, millions of citizens", "ok");
          line("[sudo] permission granted. Opening a line to Ashwani …", "warn");
          setTimeout(function () { location.href = "mailto:" + D.profile.email + "?subject=" + encodeURIComponent("Let's talk"); }, 1200);
        } else line("nice try 😄  this incident will be reported.", "warn");
      }
    };
    CMDS.game = CMDS.games = CMDS.play; CMDS.exp = CMDS.experience; CMDS.cd = CMDS.goto; CMDS.cls = CMDS.clear; CMDS.hire = function () { CMDS.sudo("", "hire"); };

    function run(raw) {
      raw = raw.trim();
      line(raw, "cmd");
      if (!raw) return;
      hist.push(raw); hIdx = hist.length;
      var parts = raw.split(/\s+/), cmd = parts[0].toLowerCase(), arg = (parts[1] || "").toLowerCase();
      if (CMDS.hasOwnProperty(cmd)) CMDS[cmd](arg, raw.toLowerCase());
      else line("command not found: " + cmd + "  (try 'help')", "warn");
      body.scrollTop = body.scrollHeight;
    }

    function toggle(open) {
      if (open === undefined) open = term.hidden;
      term.hidden = !open;
      if (open) {
        if (!greeted) {
          greeted = true;
          line("ashwani.sh v" + new Date().getFullYear() + "  ·  interactive profile shell", "acc");
          line("Type 'help' to see what I can do.", "dim");
        }
        setTimeout(function () { input.focus(); }, 30);
      }
    }

    form.addEventListener("submit", function (e) { e.preventDefault(); run(input.value); input.value = ""; });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp" && hIdx > 0) { input.value = hist[--hIdx]; e.preventDefault(); }
      else if (e.key === "ArrowDown") { hIdx = Math.min(hIdx + 1, hist.length); input.value = hist[hIdx] || ""; e.preventDefault(); }
      else if (e.key === "Tab") {
        e.preventDefault();
        var v = input.value.toLowerCase();
        var match = Object.keys(CMDS).filter(function (k) { return k.indexOf(v) === 0; });
        if (match.length === 1) input.value = match[0] + " ";
      }
    });
    $("#termBtn").addEventListener("click", function () { toggle(); });
    $("#termClose").addEventListener("click", function () { toggle(false); });

    document.addEventListener("keydown", function (e) {
      var typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
      if (e.key === "Escape") {
        if (!modal.hidden) closeModal();
        else if (!term.hidden) toggle(false);
      } else if ((e.key === "`" && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        toggle();
      }
    });
  }

  /* ======================================================================
     BOOT
     ====================================================================== */
  renderHero();
  renderAbout();
  renderEducation();
  renderContact();
  initScrollUI();
  initPointer();
  initNetwork();
  initOrbit();
  initTimeline();
  initProjects();
  initTerminal();

  // Start as soon as web fonts are ready (no need to wait for every asset),
  // capped so a slow font CDN never holds the page hostage.
  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise(function (r) { setTimeout(r, 1500); })])
    .then(function () { setTimeout(startIntro, 250); });
  setTimeout(startIntro, 3500); // safety net
})();
