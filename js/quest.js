/* ==========================================================================
   CAREER QUEST: an original side-scrolling run through Ashwani's career.
   - In the hero it plays itself ("attract mode") as a living background.
   - ▶ Play turns it fullscreen: jump, collect projects (cards pop up),
     grab skill gems, stomp bugs, pass company gates, reach "Now".
   Everything is generated from js/data.js. No libraries, no images.
   ========================================================================== */
(function () {
  "use strict";

  var D = window.PORTFOLIO;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var quest = $("#quest"), canvas = $("#questCanvas");
  if (!D || !quest || !canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var hero = $("#hero");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem("at-quest-" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("at-quest-" + k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------------------------------------------------------------------
     Look & feel: the sky moves from dawn (2012) to night (Now)
     --------------------------------------------------------------------- */
  var PAL = [
    { top: [28, 36, 72], bot: [246, 166, 122], far: [96, 86, 124], mid: [62, 54, 92], gnd: [42, 38, 60], gtop: [255, 140, 100], night: 0.3 },
    { top: [84, 150, 214], bot: [196, 228, 246], far: [146, 178, 210], mid: [96, 126, 168], gnd: [56, 72, 96], gtop: [120, 200, 140], night: 0 },
    { top: [70, 140, 220], bot: [210, 236, 250], far: [136, 172, 214], mid: [88, 120, 164], gnd: [52, 70, 92], gtop: [110, 195, 130], night: 0 },
    { top: [58, 140, 230], bot: [222, 242, 255], far: [118, 170, 140], mid: [78, 128, 100], gnd: [66, 80, 58], gtop: [150, 205, 90], night: 0 },
    { top: [62, 118, 196], bot: [255, 214, 160], far: [140, 150, 190], mid: [92, 100, 150], gnd: [56, 60, 84], gtop: [255, 190, 110], night: 0 },
    { top: [118, 98, 168], bot: [255, 188, 120], far: [168, 120, 140], mid: [108, 80, 110], gnd: [60, 46, 70], gtop: [255, 160, 90], night: 0.08 },
    { top: [72, 48, 110], bot: [255, 120, 84], far: [128, 70, 110], mid: [80, 44, 84], gnd: [46, 32, 58], gtop: [255, 110, 80], night: 0.3 },
    { top: [34, 30, 76], bot: [180, 80, 120], far: [76, 50, 100], mid: [48, 34, 74], gnd: [32, 26, 50], gtop: [210, 90, 150], night: 0.62 },
    { top: [8, 10, 28], bot: [30, 40, 92], far: [26, 32, 70], mid: [18, 22, 48], gnd: [16, 18, 34], gtop: [255, 90, 78], night: 1 }
  ];
  var TAG = {
    health: { e: "🏥", c: [70, 211, 230] }, citizen: { e: "🏛️", c: [255, 90, 78] }, field: { e: "🌱", c: [111, 220, 140] },
    enterprise: { e: "💼", c: [164, 139, 255] }, edtech: { e: "🎓", c: [255, 181, 71] }
  };
  var GROUP = { arch: [255, 90, 78], backend: [255, 181, 71], data: [70, 211, 230], cloud: [164, 139, 255], front: [111, 220, 140], lead: [255, 130, 170] };
  // Rough order in which the skills were picked up across the career
  var SKILL_ORDER = ["PostgreSQL", "Linux", "PHP · Yii2", "MySQL", "jQuery", "Git", "CodeIgniter", "REST APIs",
    "JavaScript ES6+", "Offline-first Sync", "Mobile-Web Bridge", "Laravel", "MongoDB", "SRS / FRS", "Agile / Scrum",
    "Python · Django", "AWS", "Azure", "ETL", "React", "Apache Superset", "GCP", "System Design", "HLD / LLD",
    "Microservices", "API-First", "Serverless", "Stakeholders", "Tech Roadmaps"];

  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var rgb = function (c, a) { return "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + (a === undefined ? 1 : a) + ")"; };
  function palAt(f) {
    f = clamp(f, 0, PAL.length - 1);
    var i = Math.min(Math.floor(f), PAL.length - 2), t = f - i, A = PAL[i], B = PAL[i + 1], o = {};
    for (var k in A) o[k] = typeof A[k] === "number" ? lerp(A[k], B[k], t) : [lerp(A[k][0], B[k][0], t), lerp(A[k][1], B[k][1], t), lerp(A[k][2], B[k][2], t)];
    return o;
  }
  function rng(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------------------------------------------------------------------
     Sound: tiny WebAudio synth (starts only after a click)
     --------------------------------------------------------------------- */
  var Sound = {
    ac: null, on: store.get("sound", true),
    init: function () {
      if (this.ac) { if (this.ac.state === "suspended") this.ac.resume(); return; }
      try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
    },
    tone: function (f, dur, type, vol, slide, delay) {
      if (!this.on || !this.ac) return;
      var t = this.ac.currentTime + (delay || 0), o = this.ac.createOscillator(), g = this.ac.createGain();
      o.type = type || "square";
      o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(vol || 0.04, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.ac.destination);
      o.start(t); o.stop(t + dur + 0.02);
    },
    jump: function () { this.tone(380, 0.14, "square", 0.03, 760); },
    dbl: function () { this.tone(560, 0.12, "square", 0.03, 1100); },
    gem: function () { this.tone(1180, 0.07, "triangle", 0.05, 1760); },
    orb: function () { this.tone(660, 0.09, "triangle", 0.06); this.tone(990, 0.16, "triangle", 0.06, null, 0.08); },
    stomp: function () { this.tone(220, 0.12, "square", 0.05, 70); },
    hit: function () { this.tone(140, 0.28, "sawtooth", 0.05, 50); },
    gate: function () { var s = this; [523, 659, 784].forEach(function (f, i) { s.tone(f, 0.18, "triangle", 0.045, null, i * 0.07); }); },
    win: function () { var s = this; [523, 659, 784, 1046, 784, 1046].forEach(function (f, i) { s.tone(f, 0.22, "triangle", 0.05, null, i * 0.12); }); }
  };

  /* ---------------------------------------------------------------------
     Level: built from data.js (zones = jobs, orbs = projects, gems = skills)
     --------------------------------------------------------------------- */
  var projById = {};
  D.projects.forEach(function (p) { projById[p.id] = p; });
  var skills = [];
  D.skills.forEach(function (g) { g.items.forEach(function (n) { skills.push({ name: n, c: GROUP[g.id] || [255, 255, 255] }); }); });
  var order = function (s) { var i = SKILL_ORDER.indexOf(s.name); return i < 0 ? 999 : i; };
  skills.sort(function (a, b) { return order(a) - order(b); });

  var L;
  function build() {
    var ents = [], zones = [], x = 520, n = D.experience.length, per = skills.length / n, sk = 0, orbs = 0;
    D.experience.forEach(function (exp, zi) {
      zones.push({ x: x, exp: exp });
      ents.push({ t: "gate", x: x, zi: zi });
      x += 440;
      exp.projects.forEach(function (id, pi) {
        var p = projById[id];
        if (!p) return;
        orbs++;
        var kind = (zi + pi) % 3;
        if (kind === 0) ents.push({ t: "orb", x: x, yo: 70, p: p });
        else if (kind === 1) ents.push({ t: "orb", x: x, yo: 160, p: p });
        else { ents.push({ t: "plat", x: x - 150, w: 300, yo: 120 }); ents.push({ t: "orb", x: x + 40, yo: 172, p: p }); }
        x += 320;
        if (zi > 0 || pi > 0) ents.push({ t: "bug", x: x, x0: x, yo: 0 });
        x += 260;
      });
      var take = Math.round(per * (zi + 1)) - Math.round(per * zi);
      for (var k = 0; k < take && sk < skills.length; k++, sk++) {
        var u = take === 1 ? 0.5 : k / (take - 1);
        ents.push({ t: "gem", x: x + k * 74, yo: 38 + Math.sin(u * Math.PI) * 118, s: skills[sk] });
      }
      x += take * 74 + 360;
    });
    var finishX = x + 260;
    ents.push({ t: "finish", x: finishX });
    var r = rng(7), props = [];
    for (var px = -400; px < finishX + 1800; px += 150 + r() * 260) props.push({ x: px, k: r() });
    L = { ents: ents, zones: zones, finishX: finishX, props: props, orbs: orbs, gems: Math.min(sk, skills.length) };
  }

  // Scenery generated once
  var SKY = (function () {
    var r = rng(11), stars = [], clouds = [], bld = [], x = 0;
    for (var i = 0; i < 90; i++) stars.push({ x: r(), y: r() * 0.62, r: r() * 1.4 + 0.4, tw: r() * 6.28 });
    for (i = 0; i < 9; i++) clouds.push({ x: r() * 2600, y: 0.08 + r() * 0.26, s: 0.6 + r() * 0.9 });
    while (x < 2800) {
      var w = 46 + r() * 90, h = 50 + r() * 190, cols = Math.max(1, Math.floor((w - 10) / 15)), rows = Math.max(1, Math.floor((h - 14) / 20)), lit = [];
      for (var j = 0; j < cols * rows; j++) lit.push(r() < 0.42);
      bld.push({ x: x, w: w, h: h, cols: cols, rows: rows, lit: lit, ant: r() < 0.25 });
      x += w + 6 + r() * 26;
    }
    return { stars: stars, clouds: clouds, bld: bld, span: x };
  })();

  /* ---------------------------------------------------------------------
     State
     --------------------------------------------------------------------- */
  var W = 0, H = 0, S = 1, WW = 0, HW = 0, GY = 0, dpr = 1;
  var G = 0.0032, JV = 1.06;
  var state = "attract"; // attract | play | card | pause | end
  var full = false, running = false, visible = true, last = 0, time = 0, playStart = 0;
  var P, camX = 0, parts = [], floats = [], zoneIdx = -1, stats, ending = 0, shake = 0, hintT = 0;

  function resetPlayer() {
    P = { x: 200, h: 0, vh: 0, onGround: true, plat: null, jumps: 2, phase: 0, squash: 0, stun: 0, coyote: 0, buffer: 0, blink: 0 };
    camX = P.x - WW * anchor();
    parts = []; floats = []; zoneIdx = -1; ending = 0; shake = 0;
    stats = { orbs: 0, gems: 0, bugs: 0, hits: 0 };
  }
  function anchor() { return full ? (WW < 600 ? 0.24 : 0.3) : (W < 820 ? 0.3 : 0.62); }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    S = Math.min(clamp(H / 640, 0.7, 1.45), W / 520);
    WW = W / S; HW = H / S;
    GY = HW - clamp(HW * 0.13, 72, 110);
  }

  /* ---------------------------------------------------------------------
     Input
     --------------------------------------------------------------------- */
  var inputLock = 0;
  function jump(auto) {
    if (P.onGround || P.coyote > 0) {
      P.vh = JV; P.onGround = false; P.plat = null; P.jumps = 1; P.coyote = 0; P.squash = -1;
      if (!auto) Sound.jump();
    } else if (P.jumps > 0) {
      P.vh = JV * 0.92; P.jumps = 0; P.squash = -1;
      puff(P.x, P.h, [255, 255, 255], 8);
      if (!auto) Sound.dbl();
    } else P.buffer = 130;
  }

  window.addEventListener("keydown", function (e) {
    if (!full) return;
    var k = e.key;
    if (k === " " || k === "ArrowUp" || k === "w" || k === "W" || k === "Enter") {
      e.preventDefault();
      if (state === "play" && time > inputLock && k !== "Enter") jump();
      else if (state === "card") closeCard();
    } else if (k === "p" || k === "P" || k === "Escape") {
      e.preventDefault();
      if (state === "play") pause(); else if (state === "pause") resume(); else if (state === "card" && k === "Escape") closeCard();
    }
  });
  canvas.addEventListener("pointerdown", function (e) {
    if (!full) { start(); return; }
    if (state === "play") { e.preventDefault(); jump(); }
    else if (state === "card") closeCard();
  });

  /* ---------------------------------------------------------------------
     Game flow
     --------------------------------------------------------------------- */
  var ui = {
    hud: $("#qHud"), year: $("#qYear"), company: $("#qCompany"), role: $("#qRole"), bar: $("#qBar"), ticks: $("#qTicks"),
    proj: $("#qProj"), projT: $("#qProjT"), skill: $("#qSkill"), skillT: $("#qSkillT"), bugs: $("#qBugs"),
    banner: $("#qBanner"), hint: $("#qHint"), card: $("#qCard"), pauseS: $("#qPauseScreen"), end: $("#qEnd")
  };

  function start() {
    Sound.init();
    full = true;
    quest.classList.add("full");
    document.body.classList.add("no-scroll", "questing");
    build(); resize(); resetPlayer();
    state = "play"; playStart = time; inputLock = time + 250;
    ui.hud.hidden = false; ui.card.hidden = true; ui.pauseS.hidden = true; ui.end.hidden = true;
    ui.projT.textContent = L.orbs; ui.skillT.textContent = L.gems;
    ui.ticks.innerHTML = L.zones.map(function (z) {
      return '<i style="left:' + (progressOf(z.x) * 100).toFixed(2) + '%" title="' + z.exp.year + '"></i>';
    }).join("");
    hud();
    ui.hint.classList.add("show"); hintT = time + 4500;
    canvas.focus({ preventScroll: true });
    ensureRunning();
  }
  function exit() {
    full = false; state = "attract";
    quest.classList.remove("full");
    document.body.classList.remove("no-scroll", "questing");
    ui.hud.hidden = true; ui.card.hidden = true; ui.pauseS.hidden = true; ui.end.hidden = true;
    ui.banner.classList.remove("show"); ui.hint.classList.remove("show");
    build(); resize(); resetPlayer();
    ensureRunning();
  }
  function pause() { if (state !== "play") return; state = "pause"; ui.pauseS.hidden = false; $("#qResume").focus(); }
  function resume() { if (state !== "pause") return; state = "play"; ui.pauseS.hidden = true; inputLock = time + 150; canvas.focus({ preventScroll: true }); }

  function openCard(p) {
    state = "card";
    ui.banner.classList.remove("show");
    stats.orbs++;
    $("#qCardKicker").textContent = "Project unlocked · " + stats.orbs + "/" + L.orbs;
    $("#qCardTitle").textContent = p.title;
    $("#qCardClient").textContent = p.client + " · " + p.role;
    $("#qCardHl").textContent = p.highlight;
    $("#qCardList").innerHTML = "";
    p.bullets.slice(0, 2).forEach(function (b) {
      var li = document.createElement("li"); li.textContent = b; $("#qCardList").appendChild(li);
    });
    $("#qCardTech").innerHTML = "";
    p.tech.forEach(function (t) {
      var s = document.createElement("span"); s.textContent = t; $("#qCardTech").appendChild(s);
    });
    ui.card.hidden = false;
    $("#qCardGo").focus({ preventScroll: true });
    hud();
  }
  function closeCard() {
    if (state !== "card") return;
    ui.card.hidden = true; state = "play"; inputLock = time + 180;
    canvas.focus({ preventScroll: true });
  }

  function enterZone(zi) {
    if (zi === zoneIdx) return;
    zoneIdx = zi;
    var e = L.zones[zi].exp;
    if (!full) return;
    Sound.gate();
    ui.year.textContent = e.year; ui.company.textContent = e.company; ui.role.textContent = e.role;
    ui.banner.innerHTML = "";
    var y = document.createElement("b"); y.textContent = e.period;
    var c = document.createElement("strong"); c.textContent = e.company;
    var r = document.createElement("span"); r.textContent = e.role;
    var s = document.createElement("p"); s.textContent = e.summary;
    [y, c, r, s].forEach(function (n) { ui.banner.appendChild(n); });
    ui.banner.classList.remove("show"); void ui.banner.offsetWidth; ui.banner.classList.add("show");
    clearTimeout(enterZone.t);
    enterZone.t = setTimeout(function () { ui.banner.classList.remove("show"); }, 4200);
    for (var i = 0; i < 3; i++) firework(L.zones[zi].x + 120 + i * 90, 240 + i * 30);
  }

  function finish() {
    ending = time; Sound.win();
    for (var i = 0; i < 7; i++) (function (i) { setTimeout(function () { firework(L.finishX + 60 + Math.random() * 360, 200 + Math.random() * 160); }, i * 260); })(i);
    setTimeout(showEnd, 2300);
  }
  function showEnd() {
    if (!full) return;
    state = "end";
    var secs = Math.round((time - playStart) / 1000);
    var pct = (stats.orbs / L.orbs + stats.gems / L.gems) / 2;
    var rank = pct >= 0.999 ? "Chief Architect 👑" : pct >= 0.75 ? "Principal Explorer" : pct >= 0.45 ? "Senior Explorer" : "Explorer";
    var best = store.get("best", null);
    if (!best || pct > best) store.set("best", pct);
    $("#qEndTitle").textContent = rank;
    var missed = L.orbs - stats.orbs;
    $("#qEndText").textContent = "You just ran 14 years of " + D.profile.name.split(" ")[0] + "'s career, from IIT Bombay in 2012 to " + D.profile.company + " today." +
      (missed > 0 ? " " + missed + " project" + (missed > 1 ? "s are" : " is") + " still hidden. Replay to find them, or browse them all below." : " You found every project. Impressive!");
    var rows = [
      ["📦", stats.orbs + "/" + L.orbs, "projects discovered"],
      ["💎", stats.gems + "/" + L.gems, "skills collected"],
      ["🐞", stats.bugs, "bugs squashed"],
      ["⏱", Math.floor(secs / 60) + ":" + ("0" + (secs % 60)).slice(-2), "run time"]
    ];
    $("#qEndStats").innerHTML = "";
    rows.forEach(function (r) {
      var d = document.createElement("div");
      d.innerHTML = '<span aria-hidden="true">' + r[0] + "</span><b></b><small></small>";
      d.querySelector("b").textContent = r[1]; d.querySelector("small").textContent = r[2];
      $("#qEndStats").appendChild(d);
    });
    $("#qMail").href = "mailto:" + D.profile.email + "?subject=" + encodeURIComponent("Played your Career Quest. Let's talk!");
    ui.hud.hidden = true; ui.end.hidden = false;
    $("#qReplay").focus({ preventScroll: true });
  }

  function hud() {
    if (!full) return;
    ui.proj.textContent = stats.orbs; ui.skill.textContent = stats.gems; ui.bugs.textContent = stats.bugs;
  }
  function progressOf(x) { return clamp((x - 200) / (L.finishX - 200), 0, 1); }

  /* ---------------------------------------------------------------------
     Effects
     --------------------------------------------------------------------- */
  function puff(x, h, c, n) {
    if (reduce) return;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.28, s = 0.04 + Math.random() * 0.14;
      parts.push({ x: x, h: h, vx: Math.cos(a) * s, vh: Math.abs(Math.sin(a)) * s, life: 1, c: c, r: 2 + Math.random() * 2.5, g: 0.0004 });
    }
  }
  function firework(x, h) {
    if (reduce) return;
    var cols = [[255, 90, 78], [255, 181, 71], [70, 211, 230], [164, 139, 255], [111, 220, 140]], c = cols[(Math.random() * cols.length) | 0];
    for (var i = 0; i < 34; i++) {
      var a = (i / 34) * 6.28, s = 0.12 + Math.random() * 0.12;
      parts.push({ x: x, h: h, vx: Math.cos(a) * s, vh: Math.sin(a) * s, life: 1.3, c: c, r: 2.4, g: 0.00018 });
    }
  }
  function floatText(x, h, text, c) { floats.push({ x: x, h: h, text: text, c: c, life: 1 }); }

  /* ---------------------------------------------------------------------
     Update
     --------------------------------------------------------------------- */
  function autopilot() {
    for (var i = 0; i < L.ents.length; i++) {
      var e = L.ents[i], d = e.x - P.x;
      if (d < -40) continue;
      if (d > 220) break;
      if (e.done || e.aj) continue;
      if ((e.t === "bug" && d < 150 && d > 118) ||
          ((e.t === "orb" || e.t === "gem") && e.yo > 80 && d < 92 && d > 62) ||
          (e.t === "plat" && d < 78 && d > 48)) { e.aj = true; jump(true); return; }
    }
  }

  function update(dt) {
    time += dt;
    if (state === "card" || state === "pause" || state === "end") { stepFx(dt); return; }

    var prog = progressOf(P.x);
    var speed = state === "attract" ? 0.23 : 0.3 + 0.06 * prog;
    if (P.stun > 0) { P.stun -= dt; speed *= 0.45; }
    if (ending) speed = Math.max(0, (L.finishX + 250 - P.x) * 0.004);
    P.x += speed * dt;
    P.phase += speed * dt * 0.055;
    if (state === "attract") autopilot();

    // vertical physics (h = height above ground, up is positive)
    var prevH = P.h;
    if (P.onGround && P.plat && (P.x < P.plat.x - 4 || P.x > P.plat.x + P.plat.w + 4)) { P.onGround = false; P.plat = null; P.coyote = 90; }
    if (!P.onGround) {
      P.vh -= G * dt; P.h += P.vh * dt;
      if (P.coyote > 0) P.coyote -= dt;
      if (P.vh <= 0) {
        for (var i = 0; i < L.ents.length; i++) {
          var pl = L.ents[i];
          if (pl.t !== "plat" || pl.x > P.x + 20) continue;
          if (prevH >= pl.yo - 1 && P.h <= pl.yo && P.x >= pl.x - 6 && P.x <= pl.x + pl.w + 6) { land(pl.yo, pl); break; }
        }
        if (!P.onGround && P.h <= 0) land(0, null);
      }
    }
    if (P.buffer > 0) P.buffer -= dt;
    P.squash *= 0.86;

    // entities
    for (var j = 0; j < L.ents.length; j++) {
      var e = L.ents[j], d = e.x - P.x;
      if (d > 900) break;
      if (e.done) continue;
      if (e.t === "bug" && d < 700 && d > -200) { e.x -= 0.035 * dt; e.step = (e.step || 0) + dt * 0.02; d = e.x - P.x; }
      if (d < -400) continue;
      if (e.t === "gate" && d <= 0) { e.done = true; enterZone(e.zi); }
      else if (e.t === "finish" && d <= 0 && !ending) { e.done = true; if (state === "play") finish(); else { build(); resetPlayer(); return; } }
      else if (e.t === "orb" && Math.abs(d) < 32 && e.yo + 18 > P.h && e.yo - 18 < P.h + 56) {
        e.done = true; puff(e.x, e.yo, (TAG[e.p.tags[0]] || TAG.citizen).c, 22);
        if (state === "play") { Sound.orb(); openCard(e.p); return; }
      }
      else if (e.t === "gem" && Math.abs(d) < 24 && e.yo + 10 > P.h && e.yo - 10 < P.h + 56) {
        e.done = true; puff(e.x, e.yo, e.s.c, 10);
        if (state === "play") { stats.gems++; Sound.gem(); floatText(e.x, e.yo + 20, "+" + e.s.name, e.s.c); hud(); }
      }
      else if (e.t === "bug" && Math.abs(d) < 28 && P.h < 22 && !e.hit) {
        if (P.vh < 0 && prevH > 6) {
          e.done = true; e.squashT = time; P.vh = 0.62; P.onGround = false; P.jumps = 1;
          puff(e.x, 6, [255, 90, 78], 14);
          if (state === "play") { stats.bugs++; Sound.stomp(); floatText(e.x, 50, "bug squashed!", [255, 181, 71]); hud(); }
        } else if (state === "play") {
          e.hit = true; P.stun = 650; P.blink = 650; shake = 280; stats.hits++;
          Sound.hit(); floatText(P.x, 80, "ouch! hotfix…", [255, 90, 78]);
        }
      }
    }

    // camera
    var target = P.x - WW * anchor();
    camX += (target - camX) * Math.min(1, dt * 0.01);
    if (full) {
      ui.bar.style.width = (progressOf(P.x) * 100).toFixed(2) + "%";
      if (hintT && time > hintT) { ui.hint.classList.remove("show"); hintT = 0; }
    }
    stepFx(dt);
  }

  function land(h, pl) {
    if (!P.onGround && P.vh < -0.5) { P.squash = 1; puff(P.x, h, [255, 255, 255], 5); }
    P.h = h; P.vh = 0; P.onGround = true; P.plat = pl; P.jumps = 2;
    if (P.buffer > 0) { P.buffer = 0; jump(state === "attract"); }
  }

  function stepFx(dt) {
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.x += p.vx * dt; p.h += p.vh * dt; p.vh -= p.g * dt; p.life -= dt / 900;
      if (p.life <= 0) parts.splice(i, 1);
    }
    for (i = floats.length - 1; i >= 0; i--) {
      floats[i].h += dt * 0.04; floats[i].life -= dt / 1300;
      if (floats[i].life <= 0) floats.splice(i, 1);
    }
    if (shake > 0) shake -= dt;
    if (P.blink > 0) P.blink -= dt;
  }

  /* ---------------------------------------------------------------------
     Draw
     --------------------------------------------------------------------- */
  function zoneFloat(x) {
    var z = L.zones, n = z.length;
    if (x < z[0].x) return 0;
    for (var i = 0; i < n; i++) {
      var end = i < n - 1 ? z[i + 1].x : L.finishX;
      if (x < end) return i + clamp((x - z[i].x) / (end - z[i].x), 0, 1) * 0.999;
    }
    return n - 1;
  }

  function draw() {
    ctx.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
    var zf = zoneFloat(camX + WW * 0.5), n = L.zones.length;
    var pal = palAt(n > 1 ? (zf / (n - 1)) * (PAL.length - 1) : 0), night = pal.night;
    var sx = 0, sy = 0;
    if (shake > 0 && !reduce) { sx = (Math.random() - 0.5) * 8; sy = (Math.random() - 0.5) * 6; }
    ctx.save(); ctx.translate(sx, sy);

    // sky
    var g = ctx.createLinearGradient(0, 0, 0, GY);
    g.addColorStop(0, rgb(pal.top)); g.addColorStop(1, rgb(pal.bot));
    ctx.fillStyle = g; ctx.fillRect(-10, -10, WW + 20, GY + 20);

    // stars
    if (night > 0.05) {
      SKY.stars.forEach(function (s) {
        ctx.fillStyle = "rgba(255,255,255," + (night * (0.5 + 0.5 * Math.sin(time * 0.002 + s.tw))).toFixed(3) + ")";
        ctx.fillRect(s.x * WW, s.y * GY, s.r, s.r);
      });
    }

    // sun & moon travel across the sky as the career progresses
    var dayP = clamp(zf / Math.max(n - 1.6, 1), 0, 1);
    var sunX = WW * (0.12 + 0.76 * dayP), sunY = GY * 0.9 - Math.sin(dayP * Math.PI) * GY * 0.7;
    if (night < 0.95) {
      var sg = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 90);
      sg.addColorStop(0, "rgba(255,240,200," + (1 - night) + ")"); sg.addColorStop(0.25, "rgba(255,210,140," + (0.5 * (1 - night)) + ")"); sg.addColorStop(1, "rgba(255,200,120,0)");
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sunX, sunY, 90, 0, 6.283); ctx.fill();
      ctx.fillStyle = "rgba(255,246,220," + (1 - night) + ")"; ctx.beginPath(); ctx.arc(sunX, sunY, 26, 0, 6.283); ctx.fill();
    }
    if (night > 0.4) {
      var mx = WW * 0.8, my = GY * 0.2, ma = (night - 0.4) / 0.6;
      ctx.fillStyle = "rgba(240,236,220," + ma + ")"; ctx.beginPath(); ctx.arc(mx, my, 22, 0, 6.283); ctx.fill();
      ctx.fillStyle = rgb(pal.top, ma); ctx.beginPath(); ctx.arc(mx + 9, my - 6, 19, 0, 6.283); ctx.fill();
    }

    // clouds
    if (night < 0.9) {
      ctx.fillStyle = "rgba(255,255,255," + (0.55 * (1 - night)).toFixed(3) + ")";
      SKY.clouds.forEach(function (c) {
        var x = (((c.x - camX * 0.18 - time * 0.008) % 2600) + 2600) % 2600 - 250, y = c.y * GY, s = c.s;
        ctx.beginPath();
        ctx.ellipse(x, y, 46 * s, 16 * s, 0, 0, 6.283); ctx.ellipse(x + 30 * s, y - 10 * s, 30 * s, 18 * s, 0, 0, 6.283); ctx.ellipse(x - 28 * s, y - 4 * s, 26 * s, 13 * s, 0, 0, 6.283);
        ctx.fill();
      });
    }

    // far hills
    ctx.fillStyle = rgb(pal.far);
    ctx.beginPath(); ctx.moveTo(-10, GY);
    for (var hx = -10; hx <= WW + 20; hx += 16) {
      var wx = hx + camX * 0.14;
      ctx.lineTo(hx, GY - 70 - Math.sin(wx * 0.0042) * 34 - Math.sin(wx * 0.011 + 1.3) * 18 - Math.max(0, Math.sin(wx * 0.0017)) * 40);
    }
    ctx.lineTo(WW + 20, GY); ctx.closePath(); ctx.fill();

    // city skyline
    SKY.bld.forEach(function (b) {
      var x = (((b.x - camX * 0.4) % SKY.span) + SKY.span) % SKY.span - 160;
      if (x > WW + 10 || x + b.w < -10) return;
      var top = GY - b.h;
      ctx.fillStyle = rgb(pal.mid); ctx.fillRect(x, top, b.w, b.h);
      if (b.ant) { ctx.fillRect(x + b.w / 2 - 1, top - 22, 2, 22); if (night > 0.3) { ctx.fillStyle = "rgba(255,90,78," + (0.5 + 0.5 * Math.sin(time * 0.004 + b.x)) * night + ")"; ctx.fillRect(x + b.w / 2 - 2, top - 25, 4, 4); } }
      if (night > 0.12) {
        ctx.fillStyle = "rgba(255,214,140," + (night * 0.85).toFixed(3) + ")";
        for (var r = 0; r < b.rows; r++) for (var c = 0; c < b.cols; c++) {
          if (b.lit[r * b.cols + c]) ctx.fillRect(x + 7 + c * 15, top + 10 + r * 20, 6, 8);
        }
      }
    });

    // giant year numerals behind each zone
    ctx.font = "700 150px 'Space Grotesk', sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    L.zones.forEach(function (z) {
      var x = (z.x + 180 - camX) * 0.72 + WW * 0.12;
      if (x < -500 || x > WW + 50) return;
      ctx.fillStyle = "rgba(255,255,255," + (0.12 + night * 0.04) + ")";
      ctx.fillText(z.exp.year, x, GY - 18);
    });

    // ground
    var gg = ctx.createLinearGradient(0, GY, 0, HW);
    gg.addColorStop(0, rgb(pal.gnd)); gg.addColorStop(1, rgb([pal.gnd[0] * 0.6, pal.gnd[1] * 0.6, pal.gnd[2] * 0.6]));
    ctx.fillStyle = gg; ctx.fillRect(-10, GY, WW + 20, HW - GY + 20);
    ctx.fillStyle = rgb(pal.gtop); ctx.fillRect(-10, GY, WW + 20, 5);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    for (var dx = -((camX % 90) + 90) % 90; dx < WW; dx += 90) ctx.fillRect(dx, GY + 34, 40, 4);

    // props: trees by day, street lamps by night
    L.props.forEach(function (p) {
      var x = p.x - camX;
      if (x < -60 || x > WW + 60) return;
      if (night < 0.45) {
        var th = 30 + p.k * 26, cr = 16 + p.k * 12;
        ctx.fillStyle = rgb([pal.gnd[0] * 0.8, pal.gnd[1] * 0.7, pal.gnd[2] * 0.6]); ctx.fillRect(x - 3, GY - th, 6, th);
        ctx.fillStyle = rgb([lerp(pal.mid[0], 70, 0.5), lerp(pal.mid[1], 150, 0.5), lerp(pal.mid[2], 90, 0.5)]);
        ctx.beginPath(); ctx.arc(x, GY - th - cr * 0.6, cr, 0, 6.283); ctx.arc(x - cr * 0.7, GY - th - cr * 0.1, cr * 0.7, 0, 6.283); ctx.arc(x + cr * 0.7, GY - th - cr * 0.15, cr * 0.75, 0, 6.283); ctx.fill();
      } else {
        ctx.fillStyle = "rgba(20,22,40,0.9)"; ctx.fillRect(x - 2, GY - 78, 4, 78); ctx.fillRect(x - 2, GY - 78, 16, 4);
        var lg = ctx.createRadialGradient(x + 12, GY - 72, 2, x + 12, GY - 72, 60);
        lg.addColorStop(0, "rgba(255,214,140," + 0.7 * night + ")"); lg.addColorStop(1, "rgba(255,214,140,0)");
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x + 12, GY - 72, 60, 0, 6.283); ctx.fill();
      }
    });

    // entities
    for (var i = 0; i < L.ents.length; i++) {
      var e = L.ents[i], ex = e.x - camX;
      if (ex > WW + 400) break;
      if (ex < -420) continue;
      drawEnt(e, ex, pal, night);
    }

    drawPlayer(P.x - camX, GY - P.h);

    parts.forEach(function (p) {
      ctx.fillStyle = rgb(p.c, Math.min(1, p.life));
      ctx.beginPath(); ctx.arc(p.x - camX, GY - p.h, p.r, 0, 6.283); ctx.fill();
    });
    ctx.textAlign = "center"; ctx.font = "600 14px 'Space Grotesk', sans-serif";
    floats.forEach(function (f) {
      ctx.lineWidth = 4; ctx.strokeStyle = "rgba(10,12,20," + f.life * 0.7 + ")";
      ctx.strokeText(f.text, f.x - camX, GY - f.h); ctx.fillStyle = rgb(f.c, f.life); ctx.fillText(f.text, f.x - camX, GY - f.h);
    });
    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function drawEnt(e, x, pal, night) {
    var y;
    if (e.t === "plat") {
      y = GY - e.yo;
      ctx.fillStyle = "rgba(18,22,36,0.92)"; roundRect(x, y, e.w, 18, 6); ctx.fill();
      ctx.fillStyle = rgb(pal.gtop); ctx.fillRect(x + 4, y, e.w - 8, 3);
      for (var k = 0; k < e.w / 22 - 1; k++) {
        ctx.fillStyle = (k + Math.floor(time / 300)) % 4 === 0 ? "rgba(111,220,140,0.95)" : "rgba(111,220,140,0.35)";
        ctx.fillRect(x + 12 + k * 22, y + 9, 4, 4);
      }
    } else if (e.t === "orb" && !e.done) {
      var tg = TAG[e.p.tags[0]] || TAG.citizen;
      y = GY - e.yo + Math.sin(time * 0.004 + e.x) * 5;
      var og = ctx.createRadialGradient(x, y, 4, x, y, 42);
      og.addColorStop(0, rgb(tg.c, 0.55)); og.addColorStop(1, rgb(tg.c, 0));
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(x, y, 42, 0, 6.283); ctx.fill();
      ctx.fillStyle = "rgba(12,14,24,0.85)"; ctx.beginPath(); ctx.arc(x, y, 19, 0, 6.283); ctx.fill();
      ctx.strokeStyle = rgb(tg.c); ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]); ctx.lineDashOffset = -time * 0.02;
      ctx.beginPath(); ctx.arc(x, y, 23, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = "18px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(tg.e, x, y + 1);
      ctx.font = "600 10px 'JetBrains Mono', monospace"; ctx.fillStyle = "#fff"; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(10,12,20,0.7)";
      ctx.strokeText("PROJECT", x, y - 34); ctx.fillText("PROJECT", x, y - 34);
      ctx.textBaseline = "alphabetic";
    } else if (e.t === "gem" && !e.done) {
      y = GY - e.yo + Math.sin(time * 0.005 + e.x * 0.1) * 3;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(time * 0.003 + e.x) * 0.25);
      ctx.shadowColor = rgb(e.s.c); ctx.shadowBlur = 12;
      ctx.fillStyle = rgb(e.s.c); ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(9, 0); ctx.lineTo(0, 11); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(4, -2); ctx.lineTo(-4, -2); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.font = "600 11px 'Space Grotesk', sans-serif"; ctx.textAlign = "center";
      ctx.lineWidth = 3; ctx.strokeStyle = "rgba(10,12,20,0.6)"; ctx.strokeText(e.s.name, x, y - 18);
      ctx.fillStyle = "#fff"; ctx.fillText(e.s.name, x, y - 18);
    } else if (e.t === "bug") {
      if (e.done) {
        var a = 1 - (time - e.squashT) / 700;
        if (a > 0) { ctx.fillStyle = "rgba(255,90,78," + a + ")"; ctx.beginPath(); ctx.ellipse(x, GY - 3, 18, 4, 0, 0, 6.283); ctx.fill(); }
        return;
      }
      y = GY - 12;
      var st = Math.sin(e.step || 0) * 3;
      ctx.strokeStyle = "#ff5a4e"; ctx.lineWidth = 2;
      for (var l = -1; l <= 1; l++) {
        ctx.beginPath(); ctx.moveTo(x - 6, y + l * 4); ctx.lineTo(x - 15, y + l * 6 + (l === 0 ? st : -st) + 6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 6, y + l * 4); ctx.lineTo(x + 15, y + l * 6 + (l === 0 ? -st : st) + 6); ctx.stroke();
      }
      ctx.fillStyle = e.hit ? "rgba(255,90,78,0.45)" : "#ff5a4e"; ctx.beginPath(); ctx.ellipse(x, y, 13, 10, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = "#2a0d0b"; ctx.fillRect(x - 1, y - 9, 2, 18);
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x - 9, y - 6, 3, 0, 6.283); ctx.arc(x - 3, y - 8, 3, 0, 6.283); ctx.fill();
      ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(x - 10, y - 6, 1.4, 0, 6.283); ctx.arc(x - 4, y - 8, 1.4, 0, 6.283); ctx.fill();
      ctx.font = "600 9px 'JetBrains Mono', monospace"; ctx.textAlign = "center"; ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fillText("BUG", x, y - 18);
    } else if (e.t === "gate") {
      var exp = L.zones[e.zi].exp;
      ctx.font = "600 15px 'Space Grotesk', sans-serif";
      var tw = Math.max(ctx.measureText(exp.company).width, 120) + 36, top = GY - 168;
      ctx.fillStyle = "rgba(14,16,28,0.88)"; ctx.fillRect(x - tw / 2 + 8, top + 40, 8, 128); ctx.fillRect(x + tw / 2 - 16, top + 40, 8, 128);
      roundRect(x - tw / 2, top, tw, 54, 10); ctx.fill();
      ctx.strokeStyle = rgb(pal.gtop); ctx.lineWidth = 2; roundRect(x - tw / 2, top, tw, 54, 10); ctx.stroke();
      ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.fillText(exp.company, x, top + 24);
      ctx.font = "500 10px 'JetBrains Mono', monospace"; ctx.fillStyle = rgb(pal.gtop); ctx.fillText(exp.period.toUpperCase(), x, top + 42);
      // waving flag
      var fx = x + tw / 2 - 12, fy = top - 36, wv = Math.sin(time * 0.006 + e.x) * 4;
      ctx.fillStyle = "rgba(14,16,28,0.9)"; ctx.fillRect(fx - 1, fy, 2, 36);
      ctx.fillStyle = rgb(pal.gtop); ctx.beginPath(); ctx.moveTo(fx + 1, fy); ctx.quadraticCurveTo(fx + 14, fy + 4 + wv, fx + 28, fy + 6); ctx.lineTo(fx + 1, fy + 16); ctx.closePath(); ctx.fill();
    } else if (e.t === "finish") {
      var tH = 300, tW = 150, tx = x + 120, ty = GY - tH;
      var tg2 = ctx.createLinearGradient(tx, ty, tx + tW, ty);
      tg2.addColorStop(0, "#1a1f33"); tg2.addColorStop(1, "#0e111d");
      ctx.fillStyle = tg2; ctx.fillRect(tx, ty, tW, tH);
      for (var r2 = 0; r2 < 13; r2++) for (var c2 = 0; c2 < 6; c2++) {
        ctx.fillStyle = (r2 * 7 + c2 * 3) % 5 === 0 ? "rgba(255,90,78,0.9)" : "rgba(255,214,140," + (0.35 + 0.45 * night) + ")";
        ctx.fillRect(tx + 14 + c2 * 22, ty + 54 + r2 * 18, 10, 9);
      }
      ctx.fillStyle = "#ff5a4e"; roundRect(tx - 20, ty + 8, tW + 40, 34, 8); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "700 14px 'Space Grotesk', sans-serif"; ctx.textAlign = "center";
      ctx.fillText(D.profile.company.toUpperCase(), tx + tW / 2, ty + 30);
      var pulse = 0.5 + 0.5 * Math.sin(time * 0.005);
      ctx.fillStyle = "rgba(255,90,78," + pulse + ")"; ctx.beginPath(); ctx.arc(tx + tW / 2, ty - 18, 6, 0, 6.283); ctx.fill();
      ctx.fillStyle = "#1a1f33"; ctx.fillRect(tx + tW / 2 - 1.5, ty - 18, 3, 18);
      ctx.font = "700 12px 'JetBrains Mono', monospace"; ctx.fillStyle = "#ffb547";
      ctx.fillText("● NOW · SR. SYSTEM MANAGER", tx + tW / 2, ty - 32);
      // finish line
      for (var q = 0; q < 8; q++) { ctx.fillStyle = q % 2 ? "#fff" : "#111"; ctx.fillRect(x - 6, GY - 8 * (q + 1), 12, 8); }
    }
  }

  function drawPlayer(x, y) {
    if (P.blink > 0 && Math.floor(P.blink / 80) % 2) return;
    var air = !P.onGround, sw = air ? 0.5 : Math.sin(P.phase) * 0.75;
    var sq = P.squash, sY = 1 - sq * 0.16, sX = 1 + sq * 0.12;
    // shadow
    ctx.fillStyle = "rgba(0,0,0," + (0.28 * clamp(1 - P.h / 260, 0.2, 1)) + ")";
    ctx.beginPath(); ctx.ellipse(x, GY + 2, 16 * clamp(1 - P.h / 400, 0.5, 1), 4, 0, 0, 6.283); ctx.fill();

    ctx.save(); ctx.translate(x, y); ctx.scale(sX, sY);
    ctx.lineCap = "round";
    // legs
    ctx.strokeStyle = "#1d2233"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-4, -20); ctx.lineTo(-4 + Math.sin(sw) * 12, air ? -8 : -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -20); ctx.lineTo(4 - Math.sin(sw) * 12, air ? -12 : -2); ctx.stroke();
    ctx.fillStyle = "#f4f4f6";
    ctx.beginPath(); ctx.ellipse(-4 + Math.sin(sw) * 12 + 2, air ? -7 : -1, 5, 3, 0, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4 - Math.sin(sw) * 12 + 2, air ? -11 : -1, 5, 3, 0, 0, 6.283); ctx.fill();
    // back arm
    ctx.strokeStyle = "#c9402f"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(-Math.sin(sw) * 11, air ? -50 : -26); ctx.stroke();
    // hoodie body
    var bg = ctx.createLinearGradient(-12, -44, 12, -18);
    bg.addColorStop(0, "#ff5a4e"); bg.addColorStop(1, "#ffb547");
    ctx.fillStyle = bg; roundRect(-12, -46, 24, 28, 8); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "700 8px 'Space Grotesk', sans-serif"; ctx.textAlign = "center"; ctx.fillText("AT", 0, -29);
    // laptop bag strap
    ctx.strokeStyle = "rgba(20,22,36,0.7)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, -44); ctx.lineTo(9, -22); ctx.stroke();
    // front arm
    ctx.strokeStyle = "#ffb547"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(Math.sin(sw) * 11, air ? -52 : -26); ctx.stroke();
    // head
    ctx.fillStyle = "#e3a77c"; ctx.beginPath(); ctx.arc(1, -55, 10, 0, 6.283); ctx.fill();
    ctx.fillStyle = "#1b1b22"; ctx.beginPath(); ctx.arc(0, -58, 10.5, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
    ctx.fillRect(-10, -60, 5, 7);
    // glasses
    ctx.strokeStyle = "#1b1b22"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(5, -55, 3.2, 0, 6.283); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -55); ctx.lineTo(11, -55); ctx.stroke();
    ctx.restore();
  }

  /* ---------------------------------------------------------------------
     Loop & lifecycle
     --------------------------------------------------------------------- */
  function frame(now) {
    if (!running) return;
    var dt = Math.min(now - last, 40); last = now;
    update(dt);
    draw();
    if (!full && reduce) { running = false; return; } // still image for reduced-motion users
    if (full || (visible && !document.hidden)) requestAnimationFrame(frame);
    else running = false;
  }
  function ensureRunning() {
    if (running) return;
    running = true; last = performance.now();
    requestAnimationFrame(frame);
  }

  build(); resize(); resetPlayer();
  ensureRunning();

  window.addEventListener("resize", function () { resize(); if (!running) draw(); });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { if (state === "play") pause(); }
    else ensureRunning();
  });
  if ("IntersectionObserver" in window && hero) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) ensureRunning(); }).observe(hero);
  }

  // Buttons
  var on = function (id, fn) { var el = $(id); if (el) el.addEventListener("click", fn); };
  on("#playBtn", start);
  on("#qCardGo", closeCard);
  on("#qPause", pause);
  on("#qResume", resume);
  on("#qQuit", exit);
  on("#qExit", exit);
  on("#qReplay", start);
  on("#qExplore", function () { exit(); var a = $("#about"); if (a) a.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); });
  var muteBtn = $("#qMute");
  var paintMute = function () { muteBtn.textContent = Sound.on ? "🔊" : "🔇"; muteBtn.setAttribute("aria-pressed", String(!Sound.on)); };
  if (muteBtn) {
    paintMute();
    muteBtn.addEventListener("click", function () { Sound.on = !Sound.on; store.set("sound", Sound.on); paintMute(); Sound.init(); canvas.focus({ preventScroll: true }); });
  }

  window.Quest = { start: start, exit: exit };
})();
