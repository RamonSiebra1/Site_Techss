/* ==========================================================
   Animação provisória do hero: vista explodida em blueprint.
   Some sozinha quando existir assets/video/hero.mp4.
   ========================================================== */
(function () {
  "use strict";
  var canvas = document.getElementById("blueprint");
  if (!canvas || !canvas.getContext || typeof Path2D === "undefined") return;
  var ctx = canvas.getContext("2d");
  var hero = canvas.closest(".hero");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var LABELS = {
    pt: ["FERROLHO", "CANO", "MOLA RECUPERADORA", "ARMAÇÃO", "CARREGADOR", "VISTA EXPLODIDA", "FOLHA 01/01", "ESC. 1:1"],
    en: ["SLIDE", "BARREL", "RECOIL SPRING", "FRAME", "MAGAZINE", "EXPLODED VIEW", "SHEET 01/01", "SCALE 1:1"]
  };
  function L(i) {
    var lang = (window.TECHSS_LANG && window.TECHSS_LANG()) || "pt";
    return (LABELS[lang] || LABELS.pt)[i];
  }

  /* mola em zigue-zague */
  function spring(x0, x1, y, amp, n) {
    var d = "M" + x0 + " " + y, step = (x1 - x0) / n;
    for (var i = 1; i <= n; i++) d += " L" + (x0 + step * i - step / 2) + " " + (y + (i % 2 ? -amp : amp)) + " L" + (x0 + step * i) + " " + y;
    return d;
  }

  /* peças: contorno (main), detalhes (detail), deslocamento explodido (dx, dy),
     âncora do rótulo e posição do rótulo (relativas à peça já deslocada) */
  var parts = [
    { // ferrolho
      main: "M90 160 H590 V220 H90 Z",
      detail: "M570 160 v-8 h12 v8 M100 160 v-9 h18 v9 M340 164 h82 v20 h-82 Z M115 172 v38 M127 172 v38 M139 172 v38 M151 172 v38 M163 172 v38 M90 212 H590",
      dx: 0, dy: -125, delay: 0, anchor: [470, 160], label: [640, 6], li: 0
    },
    { // cano
      main: "M250 178 H597 V202 H250 Z",
      detail: "M250 172 H330 V208 H250 Z M300 208 L314 224 H334 L330 208 M330 186 H597 M330 194 H597 M597 182 v16",
      dx: 70, dy: -62, delay: .12, anchor: [597, 190], label: [720, 92], li: 1
    },
    { // mola + guia
      main: spring(345, 575, 226, 6, 22),
      detail: "M330 226 H588 M330 220 V232 M588 222 V230",
      dx: 120, dy: -20, delay: .22, anchor: [700, 206], label: [730, 262], li: 2
    },
    { // armação
      main: "M95 222 H588 V246 H430 Q425 296 380 298 H330 Q312 298 308 280 L304 246 H292 L238 414 Q234 424 222 424 H122 Q108 424 110 410 L150 244 Q118 240 88 232 Z",
      detail: "M322 246 V270 Q324 284 338 284 H376 Q408 282 414 246 M354 246 Q352 266 340 278 M166 300 L262 300 M156 340 L252 340 M146 380 L242 380",
      circles: [[360, 236, 4], [230, 236, 4], [505, 236, 3]],
      dx: 0, dy: 0, delay: 0, anchor: [588, 240], label: [690, 350], li: 3
    },
    { // carregador
      main: "M172 258 H270 L228 428 H130 Z M120 428 H238 V442 H120 Z",
      detail: "M188 258 Q220 244 252 258 M166 282 H262 M160 300 h70",
      dx: -10, dy: 120, delay: .08, anchor: [240, 380], label: [340, 520], li: 4
    }
  ];
  parts.forEach(function (p) {
    p.pMain = new Path2D(p.main);
    p.pDetail = new Path2D(p.detail);
  });

  var BOX_W = 850, BOX_H = 600;
  var W, H, dpr, scale, ox, oy, mobile;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    mobile = W < 900;
    var BW = BOX_W, BH = BOX_H;
    if (mobile) {
      scale = Math.min((W - 120) / BW, (H * 0.46) / BH);
      ox = 8 - 60 * scale;
      oy = Math.max(74, H * 0.1);
    } else {
      scale = Math.min((W * 0.47) / BW, (H * 0.66) / BH);
      ox = W - BW * scale - W * 0.03;
      oy = (H - BH * scale) / 2 - H * 0.03;
    }
  }

  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  var LIGHT = document.documentElement.classList.contains("theme-light");
  var BLUE = LIGHT ? "22,78,190" : "120,170,255";
  var GRID = LIGHT ? [.07, .14] : [.045, .09];
  var LEADER = LIGHT ? "rgba(10,26,51,.45)" : "rgba(200,215,235,.55)";
  var TEXT = LIGHT ? "rgba(10,26,51,.9)" : "rgba(225,233,245,.92)";
  var SCAN = LIGHT ? "rgba(26,86,201,.85)" : "rgba(160,200,255,.9)";

  function grid() {
    ctx.lineWidth = 1;
    var s = 24;
    ctx.strokeStyle = "rgba(" + BLUE + "," + GRID[0] + ")";
    ctx.beginPath();
    for (var x = (ox % s); x < W; x += s) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); }
    for (var y = (oy % s); y < H; y += s) { ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); }
    ctx.stroke();
    ctx.strokeStyle = "rgba(" + BLUE + "," + GRID[1] + ")";
    ctx.beginPath();
    for (x = (ox % (s * 5)); x < W; x += s * 5) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); }
    for (y = (oy % (s * 5)); y < H; y += s * 5) { ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); }
    ctx.stroke();
  }

  function titleBlock(alpha) {
    if (mobile) return;
    var w = 250, h = 58, x = W - w - W * 0.035, y = H - h - 90;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "rgba(" + BLUE + ",.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + .5, y + .5, w, h);
    ctx.beginPath();
    ctx.moveTo(x, y + 29.5); ctx.lineTo(x + w, y + 29.5);
    ctx.moveTo(x + 150.5, y + 29); ctx.lineTo(x + 150.5, y + h);
    ctx.stroke();
    ctx.fillStyle = "rgba(" + BLUE + ",.75)";
    ctx.font = "500 10px 'JetBrains Mono', monospace";
    ctx.textBaseline = "middle";
    ctx.fillText("TECHSS · " + L(5), x + 12, y + 15);
    ctx.fillText(L(6), x + 12, y + 44);
    ctx.fillText(L(7), x + 162, y + 44);
    ctx.restore();
  }

  function corners() {
    var m = 18, c = 14;
    ctx.strokeStyle = "rgba(" + BLUE + ",.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    var x0 = ox - m, y0 = oy - m, x1 = ox + BOX_W * scale + m, y1 = oy + BOX_H * scale + m;
    [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(function (k) {
      ctx.moveTo(k[0] + c * k[2], k[1]); ctx.lineTo(k[0], k[1]); ctx.lineTo(k[0], k[1] + c * k[3]);
    });
    ctx.stroke();
  }

  /* linha de cota sobre o conjunto montado */
  function dimension(alpha) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "rgba(" + BLUE + ",.5)";
    ctx.fillStyle = "rgba(" + BLUE + ",.8)";
    ctx.lineWidth = 1 / scale;
    var y = 438 + 20; // abaixo da armação
    ctx.beginPath();
    ctx.moveTo(88, y); ctx.lineTo(597, y);
    ctx.moveTo(88, y - 8); ctx.lineTo(88, y + 8);
    ctx.moveTo(597, y - 8); ctx.lineTo(597, y + 8);
    ctx.stroke();
    ctx.font = "500 " + (10 / scale) + "px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("REF. TX-01", 342, y - 8 / scale);
    ctx.restore();
  }

  function drawPart(p, k, labelAlpha) {
    var dx = p.dx * k, dy = p.dy * k;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.lineJoin = "round";
    ctx.fillStyle = "rgba(47,123,255,.06)";
    ctx.fill(p.pMain);
    ctx.strokeStyle = "rgba(" + BLUE + ",.95)";
    ctx.lineWidth = 1.4 / scale;
    ctx.stroke(p.pMain);
    ctx.strokeStyle = "rgba(" + BLUE + ",.45)";
    ctx.lineWidth = 1 / scale;
    ctx.stroke(p.pDetail);
    if (p.circles) {
      p.circles.forEach(function (c) {
        ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2); ctx.stroke();
      });
    }
    ctx.restore();

    if (labelAlpha > 0) {
      var a = [p.anchor[0] + (p.li === 2 ? 0 : dx), p.anchor[1] + (p.li === 2 ? 0 : dy)];
      if (p.li === 2) { a = [p.anchor[0] - 10, p.anchor[1]]; }
      var l = p.label;
      ctx.save();
      ctx.globalAlpha = labelAlpha;
      ctx.strokeStyle = LEADER;
      ctx.lineWidth = 1 / scale;
      ctx.beginPath();
      ctx.arc(a[0], a[1], 3 / scale, 0, Math.PI * 2);
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(l[0], l[1]);
      var right = l[0] >= a[0];
      ctx.lineTo(l[0] + (right ? 1 : -1) * 18, l[1]);
      ctx.stroke();
      ctx.fillStyle = TEXT;
      ctx.font = "500 " + (11 / scale) + "px 'JetBrains Mono', monospace";
      ctx.textBaseline = "middle";
      ctx.textAlign = right ? "left" : "right";
      var tx = l[0] + (right ? 24 : -24);
      ctx.fillText(L(p.li), tx, l[1]);
      ctx.fillStyle = "rgba(" + BLUE + ",.9)";
      ctx.fillText("0" + (p.li + 1), tx, l[1] - 16 / scale);
      ctx.restore();
    }
  }

  /* linha do tempo (s) */
  var T_SCAN = 2.6, T_HOLD1 = 1.2, T_EXP = 2.2, T_HOLD2 = 3.6, T_BACK = 2.0, T_HOLD3 = 1.0;
  var LOOP = T_HOLD1 + T_EXP + T_HOLD2 + T_BACK + T_HOLD3;
  var start = null, running = true, raf = null;

  function frame(now) {
    if (start === null) start = now;
    var t = (now - start) / 1000;
    render(t);
    if (running && !reduce) raf = requestAnimationFrame(frame);
  }

  function render(t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    grid();

    var scan = reduce ? 1 : clamp(t / T_SCAN);
    var e = 0; // fator de explosão 0..1
    var lt = reduce ? T_HOLD1 + T_EXP + 1 : (t < T_SCAN ? -1 : (t - T_SCAN) % LOOP);
    if (lt >= 0) {
      if (lt < T_HOLD1) e = 0;
      else if (lt < T_HOLD1 + T_EXP) e = (lt - T_HOLD1) / T_EXP;
      else if (lt < T_HOLD1 + T_EXP + T_HOLD2) e = 1;
      else if (lt < T_HOLD1 + T_EXP + T_HOLD2 + T_BACK) e = 1 - (lt - T_HOLD1 - T_EXP - T_HOLD2) / T_BACK;
      else e = 0;
    }
    var labelAlpha = clamp((e - .82) / .18);

    corners();
    titleBlock(scan);

    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);

    // varredura inicial: recorte da esquerda para a direita
    if (scan < 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-40, -200, 40 + 900 * scan, 900);
      ctx.clip();
    }
    dimension(1 - clamp(e * 3));
    parts.forEach(function (p) {
      var k = ease(clamp((e - p.delay * (1 - e * 0)) / (1 - p.delay)));
      drawPart(p, k, labelAlpha);
    });
    if (scan < 1) {
      ctx.restore();
      var sx = -40 + 900 * scan;
      var g = ctx.createLinearGradient(sx - 60, 0, sx, 0);
      g.addColorStop(0, "rgba(47,123,255,0)");
      g.addColorStop(1, LIGHT ? "rgba(47,123,255,.18)" : "rgba(47,123,255,.35)");
      ctx.fillStyle = g;
      ctx.fillRect(sx - 60, -200, 60, 900);
      ctx.strokeStyle = SCAN;
      ctx.lineWidth = 1.2 / scale;
      ctx.beginPath(); ctx.moveTo(sx, -200); ctx.lineTo(sx, 700); ctx.stroke();
    }
    ctx.restore();
  }

  function start_() {
    if (reduce) { render(0); return; }
    if (!raf) { running = true; raf = requestAnimationFrame(frame); }
  }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = null; }

  resize();
  window.addEventListener("resize", function () { resize(); if (reduce || !running) render(999); });
  window.addEventListener("techss:lang", function () { if (reduce) render(0); });
  window.addEventListener("techss:video", function () { setTimeout(stop, 1300); });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (hero.classList.contains("has-video")) return;
        if (en.isIntersecting) start_(); else stop();
      });
    }).observe(hero);
  } else start_();

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (reduce) render(0); });
})();
