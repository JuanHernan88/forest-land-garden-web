(function () {
  "use strict";

  // Visor de fotos: al tocar una foto de la galería se abre en grande.
  var fotos = Array.prototype.slice.call(document.querySelectorAll(".galeria__item"));
  var visor = document.getElementById("visor");
  if (!fotos.length || !visor || typeof visor.showModal !== "function") return;

  var img = visor.querySelector(".visor__foto");
  var texto = visor.querySelector(".visor__texto");
  var actual = 0;

  function mostrar(i) {
    actual = (i + fotos.length) % fotos.length;
    var miniatura = fotos[actual].querySelector("img");
    img.src = miniatura.src;
    img.alt = miniatura.alt;
    texto.textContent = miniatura.alt + " · " + (actual + 1) + " de " + fotos.length;
  }

  fotos.forEach(function (boton, i) {
    boton.addEventListener("click", function () { mostrar(i); visor.showModal(); });
  });
  visor.querySelector("[data-anterior]").addEventListener("click", function () { mostrar(actual - 1); });
  visor.querySelector("[data-siguiente]").addEventListener("click", function () { mostrar(actual + 1); });
  visor.querySelector("[data-cerrar]").addEventListener("click", function () { visor.close(); });
  visor.addEventListener("click", function (e) { if (e.target === visor) visor.close(); });
  visor.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") mostrar(actual - 1);
    if (e.key === "ArrowRight") mostrar(actual + 1);
  });
})();
