(function () {
  "use strict";
  var V = window.VIVERO;

  // Llena enlaces y textos con los datos de config.js
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    a.href = FLG.waLink("Hola, quiero información sobre las plantas del vivero.");
  });
  document.querySelectorAll("[data-tel]").forEach(function (a) { a.href = "tel:+" + V.whatsapp; });
  document.querySelectorAll("[data-maps-dir]").forEach(function (a) { a.href = V.mapsComoLlegar; });
  document.querySelectorAll("[data-ig]").forEach(function (a) { a.href = V.instagram; });
  document.querySelectorAll("[data-vivero]").forEach(function (n) {
    var v = V[n.getAttribute("data-vivero")];
    if (v) n.textContent = v;
  });
  var anio = document.getElementById("anio");
  if (anio) anio.textContent = new Date().getFullYear();

  // Menú en celular
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("menu");
  btn.addEventListener("click", function () {
    var abierto = nav.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", abierto);
  });
  nav.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () {
      nav.classList.remove("is-open");
      btn.setAttribute("aria-expanded", false);
    });
  });
})();
