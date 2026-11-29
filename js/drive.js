/* ==========================================================================
   CAREER CITY: drive a car around a small 2.5D city and walk into every
   office Ashwani has worked in. Generated from js/data.js. Vanilla canvas.
   ========================================================================== */
(function () {
  "use strict";

  var D = window.PORTFOLIO;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var stage = $("#driveStage"), canvas = $("#driveCanvas");
  if (!D || !stage || !canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d"), root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem("at-drive-" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("at-drive-" + k, JSON.stringify(v)); } catch (e) {} }
  };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var mix = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  var rgb = function (c, a) { return "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + (a === undefined ? 1 : a) + ")"; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function rng(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function angDiff(a, b) { var d = a - b; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; return d; }

  /* ---------------------------------------------------------------------
     City layout: 3x3 road grid, 4 blocks, 6 building slots per block
     --------------------------------------------------------------------- */
  var WORLD = { w: 2800, h: 2200 };
  var RH = [[200, 400], [1000, 1200], [1800, 2000]], RV = [[200, 400], [1300, 1500], [2400, 2600]];
  var RX0 = 200, RX1 = 2600, RY0 = 200, RY1 = 2000;
  var BL = [
    { x0: 400, x1: 1300, y0: 400, y1: 1000 }, { x0: 1500, x1: 2400, y0: 400, y1: 1000 },
    { x0: 400, x1: 1300, y0: 1200, y1: 1800 }, { x0: 1500, x1: 2400, y0: 1200, y1: 1800 }
  ];
  var K = 0.42; // oblique height factor

  function slot(b, side, i, span) {
    var B = BL[b], w = span === 2 ? 520 : 230, cx = B.x0 + 150 + i * 300 + (span === 2 ? 150 : 0), d = 190;
    var y0 = side === "top" ? B.y0 + 45 : B.y1 - 45 - d;
    return { x0: cx - w / 2, x1: cx + w / 2, y0: y0, y1: y0 + d, side: side, cx: cx, B: B,
      door: { x: cx, y: side === "top" ? B.y0 - 52 : B.y1 + 52 } };
  }
  var SLOT = {};
  ["A", "B", "C", "D"].forEach(function (nm, b) {
    ["t", "b"].forEach(function (s) { for (var i = 0; i < 3; i++) SLOT[nm + "-" + s + "-" + i] = slot(b, s === "t" ? "top" : "bottom", i, 1); });
  });
  SLOT["B-t-12"] = slot(1, "top", 1, 2);

  var COLORS = [[255, 120, 90], [255, 181, 71], [70, 200, 230], [111, 210, 140], [150, 130, 255], [255, 130, 170], [90, 160, 255], [240, 200, 80], [255, 90, 78]];
  var EXP_KEYS = ["C-b-0", "C-b-1", "C-b-2", "D-b-0", "D-b-1", "D-b-2", "D-t-2", "B-b-2", "D-t-1", "D-t-0", "B-b-1", "B-b-0", "C-t-1", "C-t-2", "A-b-1"];
  var places = [], used = { "B-t-1": 1, "B-t-2": 1 }, exps = D.experience, nExp = exps.length;
  var R = rng(21);

  function mk(p) {
    var s = SLOT[p.key];
    p.x0 = s.x0; p.x1 = s.x1; p.y0 = s.y0; p.y1 = s.y1; p.side = s.side; p.cx = s.cx; p.B = s.B; p.door = s.door;
    p.lit = []; for (var i = 0; i < 400; i++) p.lit.push(R() < 0.55);
    used[p.key] = 1;
    return p;
  }
  exps.forEach(function (e, i) {
    var last = i === nExp - 1, key = last ? "B-t-12" : EXP_KEYS[i];
    if (!key) return;
    places.push(mk({ kind: "exp", exp: e, idx: i, key: key, name: e.company.replace(/\s*\(.*?\)\s*/g, " ").trim(),
      color: COLORS[i % COLORS.length], h: 70 + (i / Math.max(nExp - 1, 1)) * 200, big: last, icon: "🏢" }));
  });
  places.push(mk({ kind: "edu", key: "C-t-0", name: "Campus", icon: "🎓", color: [150, 130, 255], h: 80 }));
  places.push(mk({ kind: "skills", key: "A-b-0", name: "Skills Garage", icon: "🔧", color: [255, 181, 71], h: 55 }));
  places.push(mk({ kind: "contact", key: "A-t-0", name: "Post Office", icon: "✉️", color: [255, 90, 78], h: 70 }));
  places.push(mk({ kind: "cv", key: "A-t-1", name: "CV Print Shop", icon: "📄", color: [70, 200, 230], h: 60 }));

  var decor = [], parks = [];
  Object.keys(SLOT).forEach(function (k) {
    if (used[k] || k === "B-t-12") return;
    var s = SLOT[k];
    if (k === "A-b-2" || k === "C-t-2" || k === "D-t-0") { parks.push(s); return; }
    var lit = []; for (var i = 0; i < 400; i++) lit.push(R() < 0.4);
    decor.push({ kind: "decor", x0: s.x0 + 15, x1: s.x1 - 15, y0: s.y0 + 10, y1: s.y1 - 10, h: 50 + R() * 110, tone: R(), lit: lit, side: s.side });
  });
  var solids = places.concat(decor);

  // trees: block alleys, parks, city border
  var trees = [];
  BL.forEach(function (B) {
    var ya = B.y0 + 235, yb = B.y1 - 235;
    for (var x = B.x0 + 40; x < B.x1 - 30; x += 70 + R() * 40) trees.push({ x: x, y: (ya + yb) / 2 + (R() - 0.5) * 50, r: 15 + R() * 8 });
  });
  parks.forEach(function (s) {
    for (var i = 0; i < 7; i++) {
      var tx = s.x0 + 20 + R() * (s.x1 - s.x0 - 40), ty = s.y0 + 20 + R() * (s.y1 - s.y0 - 40);
      if (Math.abs(tx - s.cx) < 55 && Math.abs(ty - (s.y0 + s.y1) / 2) < 40) continue;
      trees.push({ x: tx, y: ty, r: 16 + R() * 10 });
    }
  });
  for (var bx = 40; bx < WORLD.w; bx += 110 + R() * 40) {
    trees.push({ x: bx, y: 90 + R() * 60, r: 18 + R() * 10 });
    trees.push({ x: bx, y: WORLD.h - 90 - R() * 60, r: 18 + R() * 10 });
  }
  for (var by = 260; by < WORLD.h - 200; by += 110 + R() * 40) {
    trees.push({ x: 90 + R() * 60, y: by, r: 18 + R() * 10 });
    trees.push({ x: WORLD.w - 90 - R() * 60, y: by, r: 18 + R() * 10 });
  }

  // street lamps along the roads
  var lamps = [];
  RH.forEach(function (r, ri) { for (var x = 470; x < 2400; x += 300) { if (ri > 0) lamps.push({ x: x, y: r[0] - 6 }); if (ri < 2) lamps.push({ x: x + 150, y: r[1] + 10 }); } });

  // traffic: NPC cars looping around blocks
  var NPC_COLORS = [[90, 160, 255], [240, 240, 245], [255, 181, 71], [111, 210, 140], [150, 130, 255], [60, 64, 80]];
  var npcs = [];
  BL.forEach(function (B, i) {
    [1, -1].forEach(function (dir, j) {
      if (j === 1 && i % 2) return;
      var m = dir > 0 ? 50 : 150;
      npcs.push({ rect: { x0: B.x0 - m, y0: B.y0 - m, x1: B.x1 + m, y1: B.y1 + m }, t: R(), dir: dir, sp: 0.00005 + R() * 0.00003, c: NPC_COLORS[(i * 2 + j) % NPC_COLORS.length], x: 0, y: 0, a: 0 });
    });
  });
  function npcPos(n) {
    var r = n.rect, w = r.x1 - r.x0, h = r.y1 - r.y0, per = 2 * (w + h), d = ((n.t % 1) + 1) % 1 * per, x, y, a;
    if (d < w) { x = r.x0 + d; y = r.y0; a = 0; }
    else if (d < w + h) { x = r.x1; y = r.y0 + d - w; a = Math.PI / 2; }
    else if (d < 2 * w + h) { x = r.x1 - (d - w - h); y = r.y1; a = Math.PI; }
    else { x = r.x0; y = r.y1 - (d - 2 * w - h); a = -Math.PI / 2; }
    if (n.dir < 0) a += Math.PI;
    n.x = x; n.y = y; n.a = a;
  }

  function isRoad(x, y) {
    for (var i = 0; i < 3; i++) {
      if (y >= RH[i][0] && y <= RH[i][1] && x >= RX0 && x <= RX1) return true;
      if (x >= RV[i][0] && x <= RV[i][1] && y >= RY0 && y <= RY1) return true;
    }
    return false;
  }

  /* ---------------------------------------------------------------------
     Theme palettes (day for light theme, night for dark theme)
     --------------------------------------------------------------------- */
  var PAL, night = false;
  function readTheme() {
    night = root.getAttribute("data-theme") !== "light";
    PAL = night ? {
      grass: [22, 38, 34], grass2: [28, 48, 40], walk: [52, 56, 70], road: [28, 31, 42], line: [190, 175, 120], curb: [70, 74, 90],
      roofBase: [44, 48, 66], wallDark: 0.55, tree: [26, 70, 52], tree2: [36, 92, 66], water: [24, 52, 80], shadow: "rgba(0,0,0,0.45)"
    } : {
      grass: [140, 196, 120], grass2: [124, 182, 106], walk: [222, 218, 206], road: [74, 78, 90], line: [250, 236, 190], curb: [196, 192, 182],
      roofBase: [236, 236, 242], wallDark: 0.72, tree: [74, 150, 84], tree2: [98, 176, 98], water: [110, 180, 230], shadow: "rgba(20,30,40,0.22)"
    };
  }
  readTheme();
  document.addEventListener("themechange", readTheme);

  /* ---------------------------------------------------------------------
     State
     --------------------------------------------------------------------- */
  var W = 0, H = 0, S = 1, dpr = 1, camX = 300, camY = 1900;
  var car = { x: 300, y: 1880, a: 0, v: 0 };
  var mode = "attract"; // attract | drive | office
  var full = false, running = false, visible = false, last = 0, time = 0;
  var keys = { u: 0, d: 0, l: 0, r: 0 }, ptr = { on: false, x: 0, y: 0 };
  var skids = [], smoke = [], near = null, bump = 0, wp = 0;
  var visited = store.get("visited", []);
  var WP = [[300, 1900], [1400, 1900], [2500, 1900], [2500, 1100], [2500, 300], [1400, 300], [300, 300], [300, 1100]];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    S = full ? clamp(Math.min(W / 1050, H / 720), 0.5, 1.25) : clamp(Math.min(W / 1150, H / 640), 0.42, 1.05);
  }

  /* ---------------------------------------------------------------------
     Engine sound (tiny synth, after first click, mutable)
     --------------------------------------------------------------------- */
  var Snd = {
    ac: null, osc: null, gain: null, on: store.get("sound", true),
    init: function () {
      if (this.ac) { if (this.ac.state === "suspended") this.ac.resume(); return; }
      try {
        var ac = this.ac = new (window.AudioContext || window.webkitAudioContext)();
        var o = this.osc = ac.createOscillator(), f = ac.createBiquadFilter(), g = this.gain = ac.createGain();
        o.type = "sawtooth"; f.type = "lowpass"; f.frequency.value = 520; g.gain.value = 0;
        o.connect(f); f.connect(g); g.connect(ac.destination); o.start();
      } catch (e) { this.ac = null; }
    },
    engine: function (v, active) {
      if (!this.ac) return;
      var t = this.ac.currentTime;
      this.osc.frequency.setTargetAtTime(38 + Math.abs(v) * 160, t, 0.08);
      this.gain.gain.setTargetAtTime(this.on && active ? 0.018 + Math.abs(v) * 0.03 : 0, t, 0.1);
    },
    blip: function (f, d) {
      if (!this.ac || !this.on) return;
      var t = this.ac.currentTime, o = this.ac.createOscillator(), g = this.ac.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(this.ac.destination); o.start(t); o.stop(t + d + 0.02);
    }
  };

  /* ---------------------------------------------------------------------
     UI
     --------------------------------------------------------------------- */
  var ui = {
    intro: $("#drIntro"), hud: $("#drHud"), visited: $("#drVisited"), total: $("#drTotal"), next: $("#drNext"),
    prompt: $("#drPrompt"), promptName: $("#drPromptName"), office: $("#drOffice"), card: $("#drOfficeCard"), hint: $("#drHint")
  };
  ui.total.textContent = nExp;
  if ($("#drIntroTitle")) $("#drIntroTitle").textContent = nExp + " offices. 14 years. One car.";

  function nextTarget() {
    for (var i = 0; i < places.length; i++) if (places[i].kind === "exp" && visited.indexOf(places[i].idx) < 0) return places[i];
    return null;
  }
  function hud() {
    var n = 0;
    places.forEach(function (p) { if (p.kind === "exp" && visited.indexOf(p.idx) > -1) n++; });
    ui.visited.textContent = n;
    var t = nextTarget();
    ui.next.textContent = t ? "Next stop: " + t.name + " (" + t.exp.year + ")" : "All offices visited 🎉";
  }

  function start() {
    Snd.init();
    full = true; mode = "drive";
    stage.classList.add("full");
    document.body.classList.add("no-scroll", "questing");
    ui.intro.hidden = true; ui.hud.hidden = false;
    // every drive starts at the beginning of the story: outside IIT Bombay, 2012
    car.x = 300; car.y = 1880; car.a = 0; car.v = 0; skids.length = 0;
    resize(); hud();
    camX = car.x + 200; camY = car.y - 120;
    ui.hint.classList.add("show");
    setTimeout(function () { ui.hint.classList.remove("show"); }, 5500);
    canvas.focus({ preventScroll: true });
    ensureRunning();
  }
  function exit() {
    full = false; mode = "attract";
    stage.classList.remove("full");
    document.body.classList.remove("no-scroll", "questing");
    ui.intro.hidden = false; ui.hud.hidden = true; ui.office.hidden = true; ui.prompt.hidden = true;
    keys.u = keys.d = keys.l = keys.r = 0; ptr.on = false;
    var best = 0, bd = 1e9;
    WP.forEach(function (p, i) { var d = Math.hypot(p[0] - car.x, p[1] - car.y); if (d < bd) { bd = d; best = i; } });
    wp = best;
    resize();
    Snd.engine(0, false);
  }

  function projectHTML(id) {
    var p = (D.projects || []).filter(function (x) { return x.id === id; })[0];
    if (!p) return "";
    return '<details class="of-proj"><summary><strong>' + esc(p.title) + "</strong><span>" + esc(p.highlight) + "</span></summary>" +
      "<ul>" + p.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul>" +
      '<div class="of-tech">' + p.tech.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</div>" +
      (p.links ? '<div class="of-links">' + p.links.map(function (l) { return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + " ↗</a>"; }).join("") + "</div>" : "") +
      "</details>";
  }

  function openPlace(p) {
    mode = "office"; car.v = 0; ui.prompt.hidden = true;
    Snd.blip(660, 0.12); setTimeout(function () { Snd.blip(990, 0.16); }, 90);
    var html = "", c = rgb(p.color), P = D.profile;
    if (p.kind === "exp") {
      var first = visited.indexOf(p.idx) < 0;
      if (first) { visited.push(p.idx); store.set("visited", visited); }
      var e = p.exp;
      html = '<div class="of-head" style="--c:' + c + '"><span class="of-badge">Office ' + (p.idx + 1) + " of " + nExp + (e.current ? " · current" : "") + "</span>" +
        "<h3>" + esc(e.company) + '</h3><p class="of-meta">' + esc(e.period) + " · " + esc(e.role) + "</p></div>" +
        '<p class="of-sum">' + esc(e.summary) + "</p>" +
        '<p class="of-label">Projects on the wall · tap to open</p>' + e.projects.map(projectHTML).join("");
    } else if (p.kind === "edu") {
      html = '<div class="of-head" style="--c:' + c + '"><span class="of-badge">Campus</span><h3>Education</h3><p class="of-meta">Where it started</p></div>' +
        D.education.map(function (x) { return '<div class="of-row"><strong>' + esc(x.degree) + "</strong><span>" + esc(x.school) + " · " + esc(x.period) + " · " + esc(x.score) + "</span></div>"; }).join("");
    } else if (p.kind === "skills") {
      html = '<div class="of-head" style="--c:' + c + '"><span class="of-badge">Skills Garage</span><h3>The toolbox</h3><p class="of-meta">What I build with</p></div>' +
        D.skills.map(function (g) { return '<div class="of-row"><strong>' + esc(g.group) + '</strong><div class="of-tech">' + g.items.map(function (i) { return "<span>" + esc(i) + "</span>"; }).join("") + "</div></div>"; }).join("");
    } else if (p.kind === "contact") {
      html = '<div class="of-head" style="--c:' + c + '"><span class="of-badge">Post Office</span><h3>Send me a message</h3><p class="of-meta">' + esc(P.location) + "</p></div>" +
        '<div class="of-actions"><a class="btn btn-primary" href="mailto:' + esc(P.email) + '">✉ ' + esc(P.email) + "</a>" +
        '<a class="btn btn-ghost" href="' + esc(P.linkedin) + '" target="_blank" rel="noopener">LinkedIn ↗</a>' +
        '<a class="btn btn-ghost" href="tel:' + esc(P.phoneRaw) + '">☎ ' + esc(P.phone) + "</a></div>";
    } else if (p.kind === "cv") {
      html = '<div class="of-head" style="--c:' + c + '"><span class="of-badge">CV Print Shop</span><h3>Take a copy with you</h3><p class="of-meta">' + esc(P.title) + "</p></div>" +
        '<p class="of-sum">' + esc(P.summary) + '</p><div class="of-actions"><a class="btn btn-primary" href="' + esc(P.cv) + '" download>Download my CV (PDF)</a></div>';
    }
    var nt = nextTarget(), done = !nt && p.kind === "exp";
    html += '<div class="of-foot">' +
      (done ? '<p class="of-done">🎉 You\'ve visited every office: 14 years, ' + nExp + " companies. Thanks for the tour!</p>" +
        '<a class="btn btn-ghost" href="mailto:' + esc(P.email) + "?subject=" + encodeURIComponent("Took the Career City tour. Let's talk!") + '">Let\'s talk ✉</a>'
        : nt ? '<p class="of-next">Next stop: <strong>' + esc(nt.name) + "</strong> · follow the arrow</p>" : "") +
      '<button class="btn btn-primary" id="drBack" type="button">Back to the car 🚗</button></div>';
    ui.card.innerHTML = html;
    ui.card.style.setProperty("--c", c);
    ui.office.hidden = false;
    ui.card.scrollTop = 0;
    $("#drBack").addEventListener("click", closePlace);
    $("#drBack").focus({ preventScroll: true });
    hud();
    if (done) for (var i = 0; i < 60; i++) puff(car.x, car.y, COLORS[i % COLORS.length], 1, 0.4);
  }
  function closePlace() {
    ui.office.hidden = true; mode = "drive";
    canvas.focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------------------
     Input
     --------------------------------------------------------------------- */
  var KEYMAP = { ArrowUp: "u", w: "u", W: "u", ArrowDown: "d", s: "d", S: "d", ArrowLeft: "l", a: "l", A: "l", ArrowRight: "r", d: "r", D: "r" };
  window.addEventListener("keydown", function (e) {
    if (!full) return;
    if (e.key === "Escape") { e.preventDefault(); if (mode === "office") closePlace(); else exit(); return; }
    if (mode === "office") return;
    if (KEYMAP[e.key]) { keys[KEYMAP[e.key]] = 1; e.preventDefault(); }
    else if ((e.key === "Enter" || e.key === " " || e.key === "e" || e.key === "E") && near) { e.preventDefault(); openPlace(near); }
  });
  window.addEventListener("keyup", function (e) { if (KEYMAP[e.key]) keys[KEYMAP[e.key]] = 0; });
  canvas.addEventListener("pointerdown", function (e) {
    if (!full) { start(); return; }
    if (mode !== "drive") return;
    ptr.on = true; ptr.x = e.clientX; ptr.y = e.clientY;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  });
  canvas.addEventListener("pointermove", function (e) { ptr.x = e.clientX; ptr.y = e.clientY; });
  var up = function () { ptr.on = false; };
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  ui.prompt.addEventListener("click", function () { if (near && mode === "drive") openPlace(near); });

  /* ---------------------------------------------------------------------
     Update
     --------------------------------------------------------------------- */
  function puff(x, y, c, n, sp) {
    if (reduce) return;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.28, s = (sp || 0.05) * Math.random();
      smoke.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, c: c, r: 4 + Math.random() * 6 });
    }
  }

  function update(dt) {
    time += dt;
    npcs.forEach(function (n) { n.t += n.sp * dt * n.dir; npcPos(n); });
    for (var i = smoke.length - 1; i >= 0; i--) {
      var s = smoke[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 0.01; s.life -= dt / 900;
      if (s.life <= 0) smoke.splice(i, 1);
    }
    for (i = skids.length - 1; i >= 0; i--) { skids[i].life -= dt / 6000; if (skids[i].life <= 0) skids.splice(i, 1); }
    if (bump > 0) bump -= dt;
    if (mode === "office") { Snd.engine(0, false); return; }

    var thr = 0, turn = 0;
    if (mode === "attract") {
      var t = WP[wp], dx = t[0] - car.x, dy = t[1] - car.y;
      if (Math.hypot(dx, dy) < 120) wp = (wp + 1) % WP.length;
      var da = angDiff(Math.atan2(dy, dx), car.a);
      turn = clamp(da * 2.2, -1, 1); thr = Math.abs(da) > 0.8 ? 0.35 : 0.7;
    } else {
      thr = keys.u ? 1 : keys.d ? -0.8 : 0;
      turn = keys.r - keys.l;
      if (ptr.on) {
        var r = canvas.getBoundingClientRect();
        var wx = camX + (ptr.x - r.left - W / 2) / S, wy = camY + (ptr.y - r.top - H / 2) / S;
        var pa = angDiff(Math.atan2(wy - car.y, wx - car.x), car.a);
        turn = clamp(pa * 2.4, -1, 1);
        thr = Math.hypot(wx - car.x, wy - car.y) > 50 ? (Math.abs(pa) > 2.3 ? 0.4 : 1) : 0;
      }
    }

    var onRoad = isRoad(car.x, car.y), max = onRoad ? 0.52 : 0.26;
    car.v += thr * (thr > 0 ? 0.00085 : 0.0012) * dt;
    car.v -= car.v * (thr === 0 ? 0.0022 : 0.0009) * dt;
    if (car.v > max) car.v -= (car.v - max) * 0.004 * dt;
    car.v = clamp(car.v, -0.22, 0.6);
    var grip = clamp(Math.abs(car.v) / 0.22, 0, 1);
    car.a += turn * 0.0034 * dt * grip * (car.v >= 0 ? 1 : -1);

    var nx = car.x + Math.cos(car.a) * car.v * dt, ny = car.y + Math.sin(car.a) * car.v * dt;
    // collisions with buildings (circle vs box)
    var rad = 19, hit = false;
    solids.forEach(function (b) {
      var cx = clamp(nx, b.x0, b.x1), cy = clamp(ny, b.y0, b.y1), ddx = nx - cx, ddy = ny - cy, d2 = ddx * ddx + ddy * ddy;
      if (d2 < rad * rad) {
        var d = Math.sqrt(d2) || 0.01;
        nx = cx + (ddx / d) * rad; ny = cy + (ddy / d) * rad; hit = true;
      }
    });
    trees.forEach(function (t) {
      var ddx = nx - t.x, ddy = ny - t.y, rr = 10 + rad;
      if (Math.abs(ddx) < rr && Math.abs(ddy) < rr) {
        var d = Math.hypot(ddx, ddy);
        if (d < rr) { nx = t.x + (ddx / (d || 1)) * rr; ny = t.y + (ddy / (d || 1)) * rr; hit = true; }
      }
    });
    npcs.forEach(function (n) {
      var ddx = nx - n.x, ddy = ny - n.y, d = Math.hypot(ddx, ddy);
      if (d < 38) { nx = n.x + (ddx / (d || 1)) * 38; ny = n.y + (ddy / (d || 1)) * 38; hit = true; }
    });
    if (hit && Math.abs(car.v) > 0.12 && bump <= 0) { bump = 350; puff(nx, ny, [200, 200, 210], 8, 0.08); Snd.blip(120, 0.15); }
    if (hit) car.v *= 0.82;
    car.x = clamp(nx, 30, WORLD.w - 30); car.y = clamp(ny, 30, WORLD.h - 30);

    // skid marks + drift smoke
    if (!reduce && Math.abs(turn) > 0.55 && Math.abs(car.v) > 0.3) {
      var ca = Math.cos(car.a), sa = Math.sin(car.a);
      [-1, 1].forEach(function (side) {
        skids.push({ x: car.x - ca * 16 - sa * 9 * side, y: car.y - sa * 16 + ca * 9 * side, life: 1 });
      });
      if (Math.random() < 0.3) puff(car.x - ca * 22, car.y - sa * 22, [210, 210, 220], 1, 0.03);
      if (skids.length > 900) skids.splice(0, 40);
    }

    // which door are we at?
    near = null;
    if (mode === "drive") {
      for (var k = 0; k < places.length; k++) {
        var p = places[k];
        if (Math.hypot(car.x - p.door.x, car.y - p.door.y) < 85) { near = p; break; }
      }
      if (near) { ui.promptName.textContent = near.name; ui.prompt.hidden = false; }
      else ui.prompt.hidden = true;
      Snd.engine(car.v, true);
    }

    // camera with look-ahead
    var lx = car.x + Math.cos(car.a) * car.v * 260, ly = car.y + Math.sin(car.a) * car.v * 260;
    camX += (lx - camX) * Math.min(1, dt * 0.006); camY += (ly - camY) * Math.min(1, dt * 0.006);
  }

  /* ---------------------------------------------------------------------
     Draw
     --------------------------------------------------------------------- */
  function rr(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function drawGround(vx0, vy0, vx1, vy1) {
    ctx.fillStyle = rgb(PAL.grass); ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
    // blocks: sidewalk ring + lawn
    BL.forEach(function (B) {
      ctx.fillStyle = rgb(PAL.walk); ctx.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
      ctx.fillStyle = rgb(PAL.grass2); ctx.fillRect(B.x0 + 18, B.y0 + 18, B.x1 - B.x0 - 36, B.y1 - B.y0 - 36);
    });
    // parks
    parks.forEach(function (s) {
      ctx.fillStyle = rgb(mix(PAL.grass2, PAL.tree2, 0.25)); rr(s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0, 30); ctx.fill();
      ctx.fillStyle = rgb(PAL.water); ctx.beginPath(); ctx.ellipse(s.cx, (s.y0 + s.y1) / 2, 50, 30, 0, 0, 6.283); ctx.fill();
      ctx.strokeStyle = rgb(PAL.walk); ctx.lineWidth = 5; ctx.stroke();
    });
    // walkways from curb to each place's entrance
    places.forEach(function (p) {
      ctx.fillStyle = rgb(PAL.walk);
      if (p.side === "top") ctx.fillRect(p.cx - 22, p.B.y0, 44, p.y0 - p.B.y0);
      else ctx.fillRect(p.cx - 22, p.y1, 44, p.B.y1 - p.y1);
    });
    // roads
    ctx.fillStyle = rgb(PAL.road);
    RH.forEach(function (r) { ctx.fillRect(RX0, r[0], RX1 - RX0, r[1] - r[0]); });
    RV.forEach(function (r) { ctx.fillRect(r[0], RY0, r[1] - r[0], RY1 - RY0); });
    // lane markings (skip intersections)
    ctx.fillStyle = rgb(PAL.line, 0.8);
    RH.forEach(function (r) {
      var y = (r[0] + r[1]) / 2 - 2;
      for (var x = RX0; x < RX1; x += 60) { var mid = x + 15; if (RV.some(function (v) { return mid > v[0] - 10 && mid < v[1] + 10; })) continue; ctx.fillRect(x, y, 30, 4); }
    });
    RV.forEach(function (r) {
      var x = (r[0] + r[1]) / 2 - 2;
      for (var y = RY0; y < RY1; y += 60) { var mid = y + 15; if (RH.some(function (h) { return mid > h[0] - 10 && mid < h[1] + 10; })) continue; ctx.fillRect(x, y, 4, 30); }
    });
    // crosswalks at intersections
    ctx.fillStyle = rgb(PAL.line, 0.55);
    RH.forEach(function (h) {
      RV.forEach(function (v) {
        for (var k = 0; k < 6; k++) {
          ctx.fillRect(v[0] + 22 + k * 28, h[0] - 34, 14, 26); ctx.fillRect(v[0] + 22 + k * 28, h[1] + 8, 14, 26);
          ctx.fillRect(v[0] - 34, h[0] + 22 + k * 28, 26, 14); ctx.fillRect(v[1] + 8, h[0] + 22 + k * 28, 26, 14);
        }
      });
    });
    // lamp light pools at night
    if (night) lamps.forEach(function (l) {
      if (l.x < vx0 - 120 || l.x > vx1 + 120 || l.y < vy0 - 120 || l.y > vy1 + 120) return;
      var g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, 110);
      g.addColorStop(0, "rgba(255,214,140,0.22)"); g.addColorStop(1, "rgba(255,214,140,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.x, l.y, 110, 0, 6.283); ctx.fill();
    });
    // skid marks
    ctx.fillStyle = night ? "rgba(0,0,0,0.5)" : "rgba(30,30,40,0.35)";
    skids.forEach(function (s) { ctx.globalAlpha = s.life; ctx.fillRect(s.x - 2.5, s.y - 2.5, 5, 5); });
    ctx.globalAlpha = 1;
    // parking/door markers
    places.forEach(function (p) {
      var vis = p.kind === "exp" && visited.indexOf(p.idx) > -1, pulse = 0.5 + 0.5 * Math.sin(time * 0.004 + p.cx);
      ctx.strokeStyle = vis ? "rgba(111,220,140,0.9)" : rgb(p.color, 0.6 + 0.4 * pulse); ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.arc(p.door.x, p.door.y, 44 + pulse * 4, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = vis ? "rgba(111,220,140,0.16)" : rgb(p.color, 0.14); ctx.beginPath(); ctx.arc(p.door.x, p.door.y, 44, 0, 6.283); ctx.fill();
    });
  }

  function drawBuilding(b) {
    var x0 = b.x0, x1 = b.x1, y0 = b.y0, y1 = b.y1, w = x1 - x0, d = y1 - y0, hh = b.h * K;
    var isPlace = b.kind !== "decor", col = isPlace ? b.color : null;
    var roof = isPlace ? mix(PAL.roofBase, col, night ? 0.38 : 0.32) : mix(PAL.roofBase, night ? [70, 80, 110] : [150, 160, 180], 0.35 + b.tone * 0.3);
    var wall = [roof[0] * PAL.wallDark, roof[1] * PAL.wallDark, roof[2] * PAL.wallDark];
    // fade when the car is behind it
    var behind = car.x > x0 - 10 && car.x < x1 + 10 && car.y < y1 && car.y > y0 - hh - 20;
    ctx.globalAlpha = behind ? 0.45 : 1;
    // shadow
    ctx.fillStyle = PAL.shadow;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + hh * 0.5, y1 - hh * 0.25); ctx.lineTo(x1 + hh * 0.5, y0 - hh * 0.25 + 10); ctx.lineTo(x1, y0); ctx.closePath(); ctx.fill();
    // front (south) wall
    ctx.fillStyle = rgb(wall); ctx.fillRect(x0, y1 - hh, w, hh);
    var cols = Math.max(1, Math.floor((w - 16) / 24)), rows = Math.max(1, Math.floor((hh - 14) / 20));
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var lit = night ? (b.lit[(r * cols + c) % b.lit.length]) : false;
      ctx.fillStyle = lit ? "rgba(255,214,140,0.9)" : night ? "rgba(10,14,26,0.6)" : "rgba(190,220,250,0.55)";
      ctx.fillRect(x0 + 10 + c * 24, y1 - hh + 9 + r * 20, 12, 10);
    }
    if (isPlace && b.side === "bottom") {
      ctx.fillStyle = rgb(col); ctx.fillRect(b.cx - 26, y1 - 30, 52, 6);
      ctx.fillStyle = night ? "rgba(255,214,140,0.85)" : "rgba(40,44,60,0.85)"; ctx.fillRect(b.cx - 16, y1 - 24, 32, 24);
    }
    // roof
    ctx.fillStyle = rgb(roof); ctx.fillRect(x0, y0 - hh, w, d);
    ctx.strokeStyle = rgb(wall, 0.9); ctx.lineWidth = 3; ctx.strokeRect(x0 + 6, y0 - hh + 6, w - 12, d - 12);
    if (isPlace) {
      ctx.fillStyle = rgb(col); ctx.fillRect(x0, y0 - hh, w, 7);
      if (b.big) {
        ctx.strokeStyle = rgb(col); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x1 - 70, y0 - hh + 70, 34, 0, 6.283); ctx.stroke();
        ctx.fillStyle = rgb(col); ctx.font = "700 34px 'Space Grotesk', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("H", x1 - 70, y0 - hh + 72);
        var pulse = 0.5 + 0.5 * Math.sin(time * 0.005);
        ctx.fillStyle = "rgba(255,90,78," + pulse + ")"; ctx.beginPath(); ctx.arc(x0 + 30, y0 - hh + 30, 7, 0, 6.283); ctx.fill();
      }
    } else {
      ctx.fillStyle = rgb(wall, 0.8); ctx.fillRect(x0 + 20 + b.tone * 60, y0 - hh + 30, 30, 22); ctx.fillRect(x1 - 60, y1 - hh - 50, 24, 18);
    }
    ctx.globalAlpha = 1;
  }

  function drawSign(b) {
    var hh = b.h * K, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2 - hh;
    var vis = b.kind === "exp" && visited.indexOf(b.idx) > -1;
    var label = (vis ? "✓ " : "") + b.name, sub = b.kind === "exp" ? b.exp.year : b.icon;
    ctx.font = "700 " + (b.big ? 22 : 17) + "px 'Space Grotesk', sans-serif";
    var tw = ctx.measureText(label).width, maxW = b.x1 - b.x0 - 16, sc = Math.min(1, maxW / (tw + 28));
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
    ctx.fillStyle = "rgba(12,14,24,0.88)"; rr(-(tw + 28) / 2, -22, tw + 28, 44, 12); ctx.fill();
    ctx.strokeStyle = vis ? "rgba(111,220,140,0.95)" : rgb(b.color); ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(label, 0, -3);
    ctx.font = "600 11px 'JetBrains Mono', monospace"; ctx.fillStyle = vis ? "#6fdc8c" : rgb(b.color); ctx.fillText(sub, 0, 13);
    ctx.restore();
  }

  function drawTree(t) {
    ctx.fillStyle = PAL.shadow; ctx.beginPath(); ctx.ellipse(t.x + 8, t.y + 4, t.r, t.r * 0.55, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = night ? "#2b2420" : "#6b4b32"; ctx.fillRect(t.x - 3, t.y - 18, 6, 18);
    ctx.fillStyle = rgb(PAL.tree); ctx.beginPath(); ctx.arc(t.x, t.y - 22, t.r, 0, 6.283); ctx.fill();
    ctx.fillStyle = rgb(PAL.tree2); ctx.beginPath(); ctx.arc(t.x - t.r * 0.3, t.y - 26, t.r * 0.6, 0, 6.283); ctx.fill();
  }
  function drawLamp(l) {
    ctx.strokeStyle = night ? "#3a3f52" : "#5b6070"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(l.x, l.y - 46); ctx.stroke();
    ctx.fillStyle = night ? "rgba(255,220,150,1)" : "#e8e4d8"; ctx.beginPath(); ctx.arc(l.x, l.y - 48, 5, 0, 6.283); ctx.fill();
    if (night) { ctx.fillStyle = "rgba(255,214,140,0.25)"; ctx.beginPath(); ctx.arc(l.x, l.y - 48, 14, 0, 6.283); ctx.fill(); }
  }
  function drawCar(x, y, a, color, me) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    if (night) {
      var g = ctx.createLinearGradient(20, 0, 170, 0);
      g.addColorStop(0, "rgba(255,240,200,0.35)"); g.addColorStop(1, "rgba(255,240,200,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(22, -8); ctx.lineTo(170, -60); ctx.lineTo(170, 60); ctx.lineTo(22, 8); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "rgba(0,0,0,0.3)"; rr(-22, -11, 48, 26, 8); ctx.fill();
    ctx.fillStyle = "#15171f"; ctx.fillRect(-16, -14, 10, 4); ctx.fillRect(8, -14, 10, 4); ctx.fillRect(-16, 10, 10, 4); ctx.fillRect(8, 10, 10, 4);
    var body = ctx.createLinearGradient(0, -12, 0, 12);
    if (me) { body.addColorStop(0, "#ffb547"); body.addColorStop(1, "#ff5a4e"); }
    else { body.addColorStop(0, rgb(mix(color, [255, 255, 255], 0.25))); body.addColorStop(1, rgb(color)); }
    ctx.fillStyle = body; rr(-24, -12, 48, 24, 8); ctx.fill();
    ctx.fillStyle = night ? "rgba(20,26,40,0.9)" : "rgba(30,40,60,0.75)"; rr(-6, -9, 18, 18, 4); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.25)"; rr(-16, -9, 9, 18, 3); ctx.fill();
    ctx.fillStyle = "#fff6d8"; ctx.fillRect(21, -10, 3, 5); ctx.fillRect(21, 5, 3, 5);
    ctx.fillStyle = "#ff3b30"; ctx.fillRect(-24, -10, 2, 5); ctx.fillRect(-24, 5, 2, 5);
    if (me) { ctx.fillStyle = "#fff"; ctx.font = "700 8px 'Space Grotesk', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.rotate(Math.PI / 2); ctx.fillText("AT", 0, 11); }
    ctx.restore();
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = rgb(PAL.grass); ctx.fillRect(0, 0, W, H);
    var vx0 = camX - W / 2 / S, vy0 = camY - H / 2 / S, vx1 = camX + W / 2 / S, vy1 = camY + H / 2 / S;
    var sh = bump > 0 && !reduce ? (Math.random() - 0.5) * 6 : 0;
    ctx.setTransform(dpr * S, 0, 0, dpr * S, (W / 2 - camX * S + sh) * dpr, (H / 2 - camY * S) * dpr);
    drawGround(vx0 - 50, vy0 - 50, vx1 + 50, vy1 + 50);

    // depth-sorted objects
    var list = [];
    solids.forEach(function (b) { if (b.x1 > vx0 - 100 && b.x0 < vx1 + 100 && b.y1 > vy0 - 50 && b.y0 - b.h * K < vy1 + 50) list.push({ y: b.y1, f: drawBuilding, o: b }); });
    trees.forEach(function (t) { if (t.x > vx0 - 50 && t.x < vx1 + 50 && t.y > vy0 - 20 && t.y < vy1 + 60) list.push({ y: t.y, f: drawTree, o: t }); });
    lamps.forEach(function (l) { if (l.x > vx0 - 20 && l.x < vx1 + 20 && l.y > vy0 && l.y < vy1 + 60) list.push({ y: l.y, f: drawLamp, o: l }); });
    npcs.forEach(function (n) { list.push({ y: n.y, f: function (o) { drawCar(o.x, o.y, o.a, o.c, false); }, o: n }); });
    list.push({ y: car.y, f: function () { drawCar(car.x, car.y, car.a, null, true); }, o: car });
    list.sort(function (a, b) { return a.y - b.y; });
    list.forEach(function (it) { it.f(it.o); });

    smoke.forEach(function (s) { ctx.fillStyle = rgb(s.c, s.life * 0.45); ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill(); });
    places.forEach(function (p) { if (p.x1 > vx0 - 200 && p.x0 < vx1 + 200) drawSign(p); });

    // map pins over each door + arrow to the next office
    places.forEach(function (p) {
      var bob = Math.sin(time * 0.005 + p.cx) * 5, vis = p.kind === "exp" && visited.indexOf(p.idx) > -1;
      ctx.font = "22px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = vis ? "#6fdc8c" : rgb(p.color);
      ctx.beginPath(); ctx.arc(p.door.x, p.door.y - 34 + bob, 17, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.moveTo(p.door.x - 8, p.door.y - 22 + bob); ctx.lineTo(p.door.x + 8, p.door.y - 22 + bob); ctx.lineTo(p.door.x, p.door.y - 10 + bob); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.fillText(vis ? "✓" : p.icon, p.door.x, p.door.y - 33 + bob);
    });
    var nt = full ? nextTarget() : null;
    if (nt && Math.hypot(nt.door.x - car.x, nt.door.y - car.y) > 260) {
      var aa = Math.atan2(nt.door.y - car.y, nt.door.x - car.x);
      ctx.save(); ctx.translate(car.x, car.y); ctx.rotate(aa);
      ctx.fillStyle = "rgba(255,181,71,0.95)"; ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(46, -11); ctx.lineTo(46, 11); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    if (full) drawMinimap();
  }

  function drawMinimap() {
    var small = W < 600, mw = small ? 116 : 170, sc = mw / WORLD.w, mh = WORLD.h * sc, mx = W - mw - 14, my = small ? H - mh - 100 : 84;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "rgba(10,12,20,0.72)"; rr(mx - 6, my - 6, mw + 12, mh + 12, 12); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    RH.forEach(function (r) { ctx.fillRect(mx + RX0 * sc, my + r[0] * sc, (RX1 - RX0) * sc, (r[1] - r[0]) * sc); });
    RV.forEach(function (r) { ctx.fillRect(mx + r[0] * sc, my + RY0 * sc, (r[1] - r[0]) * sc, (RY1 - RY0) * sc); });
    var nt = nextTarget();
    places.forEach(function (p) {
      var vis = p.kind === "exp" && visited.indexOf(p.idx) > -1;
      ctx.fillStyle = vis ? "#6fdc8c" : p === nt ? "#ffb547" : rgb(p.color, 0.8);
      ctx.fillRect(mx + p.x0 * sc, my + p.y0 * sc, (p.x1 - p.x0) * sc, (p.y1 - p.y0) * sc);
    });
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(mx + car.x * sc, my + car.y * sc, 4, 0, 6.283); ctx.fill();
    ctx.strokeStyle = "#ff5a4e"; ctx.lineWidth = 2; ctx.stroke();
  }

  /* ---------------------------------------------------------------------
     Loop & lifecycle
     --------------------------------------------------------------------- */
  function frame(now) {
    if (!running) return;
    var dt = Math.min(now - last, 40); last = now;
    update(dt); draw();
    if (!full && reduce) { running = false; return; }
    if (full || (visible && !document.hidden)) requestAnimationFrame(frame);
    else running = false;
  }
  function ensureRunning() {
    if (running) return;
    running = true; last = performance.now(); requestAnimationFrame(frame);
  }

  resize(); hud();
  npcs.forEach(npcPos);
  car.x = 300; car.y = 1880; camX = car.x; camY = car.y;
  window.addEventListener("resize", function () { resize(); if (!running) draw(); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && (visible || full)) ensureRunning(); else Snd.engine(0, false); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) ensureRunning(); }, { rootMargin: "100px" }).observe(stage);
  } else { visible = true; ensureRunning(); }

  var on = function (id, fn) { var el = $(id); if (el) el.addEventListener("click", fn); };
  on("#drStart", start);
  on("#drExit", exit);
  var mute = $("#drMute");
  var paint = function () { mute.textContent = Snd.on ? "🔊" : "🔇"; };
  if (mute) { paint(); mute.addEventListener("click", function () { Snd.on = !Snd.on; store.set("sound", Snd.on); paint(); canvas.focus({ preventScroll: true }); }); }
  ui.office.addEventListener("click", function (e) { if (e.target === ui.office) closePlace(); });

  window.Drive = { start: start, exit: exit };
})();
