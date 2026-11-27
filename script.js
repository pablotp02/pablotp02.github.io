/* Portfolio de Pablo Tovar Pareja: tema claro/oscuro, menú móvil, galería y sección activa. */

var EN = document.documentElement.lang === "en";
var TXT = EN
  ? { toLight: "Switch to light theme", toDark: "Switch to dark theme", closeMenu: "Close menu", openMenu: "Open menu", of: " of ", viewer: "Enlarged image", closeViewer: "Close enlarged image", enlarge: "Enlarge image: " }
  : { toLight: "Cambiar a tema claro", toDark: "Cambiar a tema oscuro", closeMenu: "Cerrar menú", openMenu: "Abrir menú", of: " de ", viewer: "Imagen ampliada", closeViewer: "Cerrar imagen ampliada", enlarge: "Ampliar imagen: " };

(function () {
  "use strict";

  var root = document.documentElement;
  var prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

  /* ---------- Tema ---------- */
  // Sin elección guardada, manda el navegador; con elección, manda el botón.
  function currentTheme() {
    var forced = root.getAttribute("data-theme");
    if (forced === "light" || forced === "dark") return forced;
    return prefersDark.matches ? "dark" : "light";
  }

  var themeBtn = document.getElementById("tema");

  function updateThemeLabel() {
    if (!themeBtn) return;
    themeBtn.setAttribute(
      "aria-label",
      currentTheme() === "dark" ? TXT.toLight : TXT.toDark
    );
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("tema", next); } catch (e) {}
      updateThemeLabel();
    });
    if (prefersDark.addEventListener) {
      prefersDark.addEventListener("change", updateThemeLabel);
    }
    updateThemeLabel();
  }

  /* ---------- Menú móvil ---------- */
  var header = document.querySelector(".site-header");
  var menuBtn = document.getElementById("menu-btn");
  var menu = document.getElementById("menu");

  function setMenu(open) {
    if (!header || !menuBtn) return;
    header.setAttribute("data-open", open ? "true" : "false");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? TXT.closeMenu : TXT.openMenu);
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
  }

  /* ---------- Sección activa en el menú (solo en la página principal) ---------- */
  var sections = document.querySelectorAll("main section[id]");
  var links = document.querySelectorAll('.nav a[href^="#"]');

  if (sections.length && links.length && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (a) {
            if (a.getAttribute("href") === "#" + entry.target.id) {
              a.setAttribute("aria-current", "true");
            } else {
              a.removeAttribute("aria-current");
            }
          });
        });
      },
      // Franja estrecha a un tercio de la pantalla: la sección que la cruza es la activa
      { rootMargin: "-35% 0px -60% 0px" }
    );
    sections.forEach(function (s) { observer.observe(s); });
  }
})();

/* ---------- Galería de imágenes (slider) ---------- */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll(".gallery").forEach(function (gallery) {
    var track = gallery.querySelector(".gallery-track");
    var slides = gallery.querySelectorAll(".gallery-slide");
    var prev = gallery.querySelector('[data-dir="-1"]');
    var next = gallery.querySelector('[data-dir="1"]');
    var count = gallery.querySelector(".gallery-count");
    if (!track || slides.length < 2 || !prev || !next || !count) return;
        
    slides.forEach(function (slide, i) {
      slide.setAttribute("aria-label", (i + 1) + TXT.of + slides.length);
    });

    function current() {
      return Math.round(track.scrollLeft / track.clientWidth);
    }

    function go(i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: i * track.clientWidth, behavior: reduced ? "auto" : "smooth" });
    }

    function update() {
      var i = current();
      count.textContent = (i + 1) + TXT.of + slides.length;
      prev.disabled = i === 0;
      next.disabled = i === slides.length - 1;
    }

    prev.addEventListener("click", function () { go(current() - 1); });
    next.addEventListener("click", function () { go(current() + 1); });
    track.addEventListener("scroll", update, { passive: true });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(current() - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(current() + 1); }
    });
    window.addEventListener("resize", update);

    gallery.classList.add("is-ready");
    update();
  });
})();

/* ---------- Ampliar las imágenes de la galería (visor) ---------- */
(function () {
  "use strict";

  var thumbs = document.querySelectorAll(".gallery-frame img");
  if (!thumbs.length || typeof HTMLDialogElement === "undefined") return;

  var root = document.documentElement;
  var viewer = document.createElement("dialog");
  viewer.className = "viewer";
  viewer.setAttribute("aria-label", TXT.viewer);
  viewer.innerHTML =
    '<div class="viewer-bar">' +
      '<p class="viewer-caption"></p>' +
      '<button class="icon-btn viewer-close" type="button" aria-label="' + TXT.closeViewer + '">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
      '</button>' +
    '</div>' +
    '<div class="viewer-stage"><img alt=""></div>';
  document.body.appendChild(viewer);

  var stage = viewer.querySelector(".viewer-stage");
  var big = stage.querySelector("img");
  var caption = viewer.querySelector(".viewer-caption");

  function open(img) {
    var fig = img.closest("figure");
    var cap = fig && fig.querySelector("figcaption");
    big.classList.remove("is-zoomed", "is-zoomable");
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    caption.textContent = cap ? cap.textContent : "";
    root.classList.add("viewer-open");
    viewer.showModal();
    stage.scrollTo(0, 0);
    // Solo se puede aumentar si la imagen original es mayor que lo que se ve
    function markZoomable() {
      if (big.naturalWidth > big.clientWidth + 1) big.classList.add("is-zoomable");
    }
    if (big.complete) markZoomable(); else big.onload = markZoomable;
  }

  thumbs.forEach(function (img) {
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", TXT.enlarge + img.alt);
    img.addEventListener("click", function () { open(img); });
    img.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(img); }
    });
  });

  big.addEventListener("click", function () {
    if (big.classList.contains("is-zoomed")) {
      big.classList.remove("is-zoomed");
    } else if (big.classList.contains("is-zoomable")) {
      big.classList.add("is-zoomed");
    }
    stage.scrollTo(0, 0);
  });

  // Clic en el fondo (fuera de la imagen) o en la X: cerrar
  stage.addEventListener("click", function (e) { if (e.target === stage) viewer.close(); });
  viewer.querySelector(".viewer-close").addEventListener("click", function () { viewer.close(); });
  viewer.addEventListener("close", function () { root.classList.remove("viewer-open"); });
})();