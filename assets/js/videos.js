/* Monta a grade de vídeos do Instagram a partir de videos-lista.js */
(function () {
  "use strict";
  var grid = document.getElementById("reels");
  if (!grid) return;
  var list = (window.TECHSS_VIDEOS || []).filter(Boolean);
  var empty = document.getElementById("reelsEmpty");

  /* aceita /reel/, /reels/, /p/ e /tv/; remove parâmetros como ?igsh=... */
  function clean(url) {
    var m = String(url).match(/instagram\.com\/(?:[^\/]+\/)?(reels?|p|tv)\/([A-Za-z0-9_-]+)/);
    if (!m) return null;
    var type = m[1] === "reels" ? "reel" : m[1];
    return "https://www.instagram.com/" + type + "/" + m[2] + "/";
  }

  var urls = list.map(function (u) { return clean(typeof u === "string" ? u : u.url); }).filter(Boolean);

  if (!urls.length) {
    if (empty) empty.hidden = false;
    grid.hidden = true;
    return;
  }

  urls.forEach(function (url) {
    var card = document.createElement("div");
    card.className = "reel";
    card.innerHTML =
      '<blockquote class="instagram-media" data-instgrm-permalink="' + url + '?utm_source=ig_embed" data-instgrm-version="14">' +
        '<a class="reel-fallback" href="' + url + '" target="_blank" rel="noopener">' +
          '<span class="reel-play" aria-hidden="true"></span>' +
          '<span class="reel-text" data-i18n="videos.loading">Carregando vídeo…</span>' +
          '<span class="reel-link" data-i18n="videos.open">Assistir no Instagram ↗</span>' +
        "</a>" +
      "</blockquote>";
    grid.appendChild(card);
  });

  /* o script oficial do Instagram só é baixado quando a grade chega perto da tela */
  var loaded = false;
  function loadEmbed() {
    if (loaded) return;
    loaded = true;
    if (window.instgrm && window.instgrm.Embeds) { window.instgrm.Embeds.process(); return; }
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.instagram.com/embed.js";
    s.onload = function () { if (window.instgrm) window.instgrm.Embeds.process(); };
    s.onerror = function () { grid.classList.add("embed-failed"); };
    document.body.appendChild(s);
  }
  if ("IntersectionObserver" in window) {
    var o = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { loadEmbed(); o.disconnect(); }
    }, { rootMargin: "400px 0px" });
    o.observe(grid);
  } else loadEmbed();
})();
