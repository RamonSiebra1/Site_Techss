(function () {
  "use strict";
  var doc = document.documentElement;
  var I18N = window.TECHSS_I18N || { en: {}, pt: {} };

  /* ---------- idioma ---------- */
  var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-i18n]"));
  nodes.forEach(function (n) { n.dataset.pt = n.textContent; });
  var ptTitle = document.title;
  var lang = "pt";
  try { lang = localStorage.getItem("techss-lang") || (navigator.language || "pt").slice(0, 2); } catch (e) {}
  if (lang !== "en") lang = "pt";

  function t(key) {
    return (I18N[lang] && I18N[lang][key]) || null;
  }
  function setLang(l) {
    lang = l;
    doc.lang = l === "en" ? "en" : "pt-BR";
    nodes.forEach(function (n) {
      var k = n.getAttribute("data-i18n");
      n.textContent = l === "en" && I18N.en[k] ? I18N.en[k] : n.dataset.pt;
    });
    var tKey = document.body.getAttribute("data-page") === "videos" ? "_title_videos" : "_title";
    document.title = l === "en" ? I18N.en[tKey] : ptTitle;
    document.querySelectorAll(".lang button").forEach(function (b) {
      b.classList.toggle("is-active", b.dataset.lang === l);
      b.setAttribute("aria-pressed", b.dataset.lang === l);
    });
    try { localStorage.setItem("techss-lang", l); } catch (e) {}
    window.dispatchEvent(new CustomEvent("techss:lang", { detail: l }));
  }
  document.querySelectorAll(".lang button").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.dataset.lang); });
  });
  window.TECHSS_LANG = function () { return lang; };
  setLang(lang);

  /* ---------- header / menu ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 30); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var toggle = document.querySelector(".menu-toggle");
  toggle.addEventListener("click", function () {
    var open = document.body.classList.toggle("menu-open");
    toggle.setAttribute("aria-expanded", open);
  });
  document.querySelectorAll(".nav a").forEach(function (a) {
    a.addEventListener("click", function () {
      document.body.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });

  /* logo: volta suave ao topo (o cabeçalho é fixo, então a âncora sozinha não rola) */
  var brand = document.querySelector(".brand");
  if (brand && brand.getAttribute("href").charAt(0) === "#") {
    brand.addEventListener("click", function (e) {
      e.preventDefault();
      document.body.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    });
  }

  /* seção atual no menu */
  var links = {};
  document.querySelectorAll(".nav a").forEach(function (a) {
    var h = a.getAttribute("href");
    if (h.charAt(0) === "#") links[h.slice(1)] = a;
  });
  if ("IntersectionObserver" in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && links[e.target.id]) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove("is-current"); });
          links[e.target.id].classList.add("is-current");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) secObs.observe(s); });
  }

  /* ---------- vídeo do hero ----------
     Só carrega em telas grandes, sem economia de dados e sem conexão lenta.
     No celular nenhum byte do vídeo é baixado: fica a animação em código. */
  var hero = document.querySelector(".hero");
  var video = document.getElementById("heroVideo");
  if (video) {
    var conn = navigator.connection || {};
    var slow = conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "");
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var big = window.matchMedia("(min-width: 900px)").matches;
    if (big && !slow && !reduceMotion) {
      [["webm", "video/webm"], ["mp4", "video/mp4"]].forEach(function (s) {
        var src = video.getAttribute("data-" + s[0]);
        if (!src) return;
        var el = document.createElement("source");
        el.src = src; el.type = s[1];
        video.appendChild(el);
      });
      var showVideo = function () {
        hero.classList.add("has-video");
        window.dispatchEvent(new Event("techss:video"));
        var p = video.play(); if (p && p.catch) p.catch(function () {});
      };
      video.addEventListener("canplay", showVideo, { once: true });
      var srcs = video.querySelectorAll("source"), failed = 0;
      srcs.forEach(function (s) {
        s.addEventListener("error", function () { failed++; if (failed === srcs.length) video.remove(); });
      });
      video.muted = true;
      video.preload = "auto";
      video.load();
    } else {
      video.remove();
    }
  }

  /* ---------- abas de ensaio ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { select(i); });
    tab.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { select((i + 1) % tabs.length); tabs[(i + 1) % tabs.length].focus(); }
      if (e.key === "ArrowLeft") { var p = (i - 1 + tabs.length) % tabs.length; select(p); tabs[p].focus(); }
    });
  });
  function select(i) {
    tabs.forEach(function (tb, j) {
      var on = i === j;
      tb.classList.toggle("is-active", on);
      tb.setAttribute("aria-selected", on);
      tb.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(tb.getAttribute("aria-controls"));
      panel.hidden = !on;
      panel.classList.toggle("is-active", on);
      if (on && tb.scrollIntoView && tb.parentNode.scrollWidth > tb.parentNode.clientWidth) {
        tb.parentNode.scrollTo({ left: tb.offsetLeft - 20, behavior: "smooth" });
      }
    });
  }

  /* ---------- reveal ---------- */
  var revealEls = document.querySelectorAll(".section h2, .section .label, .about-text, .notice, .steps li, .tunnel-art, .norms, .form, .contact-list, .cred");
  revealEls.forEach(function (el) { if (!el.classList.contains("tunnel-art")) el.classList.add("reveal"); });
  if ("IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); obs.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { obs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- formulário ---------- */
  var form = document.getElementById("contactForm");
  var status = document.getElementById("formStatus");
  function msg(key, cls) {
    status.textContent = t(key) || I18N.pt[key];
    status.className = "form-status " + (cls || "");
  }
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    ["nome", "email", "mensagem"].forEach(function (name) {
      var f = form.elements[name];
      var valid = f.value.trim() !== "" && (name !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
      f.parentNode.classList.toggle("invalid", !valid);
      if (!valid) ok = false;
    });
    if (!ok) { msg("form.invalid", "err"); return; }
    var btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    msg("form.sending");
    var data = new FormData(form);
    data.append("lang", lang);
    fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res && res.ok) {
          msg("form.ok", "ok");
          form.reset();
        } else { msg("form.err", "err"); }
      })
      .catch(function () { msg("form.err", "err"); })
      .finally(function () { btn.disabled = false; });
  });

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

/* túnel: foto opcional + desenho ao entrar na tela */
(function () {
  var art = document.querySelector(".tunnel-art");
  if (!art) return;
  var photo = art.querySelector(".tunnel-photo");
  if (photo) {
    var ok = function () { art.classList.add("has-photo"); };
    var fail = function () { photo.remove(); };
    /* a foto carrega sob demanda (loading="lazy"): só vira visível quando termina de baixar */
    if (photo.complete && photo.naturalWidth) ok();
    else { photo.addEventListener("load", ok); photo.addEventListener("error", fail); }
    var setAlt = function () {
      var en = window.TECHSS_LANG && window.TECHSS_LANG() === "en";
      photo.alt = en ? "TECHSS ballistic tunnel for vehicle testing" : "Túnel balístico do TECHSS para ensaios em veículos";
    };
    setAlt();
    window.addEventListener("techss:lang", setAlt);
  }
  if (!("IntersectionObserver" in window)) { art.classList.add("in"); return; }
  var o = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { art.classList.add("in"); o.disconnect(); } });
  }, { threshold: 0.35 });
  o.observe(art);
})();
