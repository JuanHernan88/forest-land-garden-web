(function () {
  "use strict";

  // Lista de pedido: el cliente agrega plantas del catálogo, pone cantidades
  // y envía la lista por WhatsApp. Se guarda en el navegador (localStorage).
  var CLAVE = "flg-lista-pedido";
  var lista = [];
  try { lista = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch (e) { lista = []; }

  var boton = document.getElementById("pedido-btn");
  var panel = document.getElementById("pedido");
  var items = document.getElementById("pedido-items");
  var ciudad = document.getElementById("pedido-ciudad");
  var enviar = document.getElementById("pedido-enviar");

  function id(p) { return FLG.normalizar(p.nombre_comun + "|" + p.nombre_cientifico); }
  function buscar(clave) {
    for (var i = 0; i < lista.length; i++) if (lista[i].id === clave) return i;
    return -1;
  }

  function mensaje() {
    var lineas = ["Hola, quiero cotizar estas plantas:", ""];
    lista.forEach(function (it) {
      var detalle = [it.cientifico, it.bolsa ? "bolsa " + it.bolsa : ""].filter(Boolean).join(", ");
      lineas.push("- " + it.cantidad + " x " + it.nombre + (detalle ? " (" + detalle + ")" : ""));
    });
    if (ciudad.value.trim()) lineas.push("", "Ciudad de entrega: " + ciudad.value.trim());
    return lineas.join("\n");
  }

  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(lista)); } catch (e) {}
    pintar();
    if (typeof FLG.repintarCatalogo === "function") FLG.repintarCatalogo();
  }

  function pintar() {
    document.getElementById("pedido-n").textContent = lista.length;
    boton.hidden = lista.length === 0;
    if (!lista.length) cerrar();

    items.innerHTML = "";
    lista.forEach(function (it) {
      var li = document.createElement("li");
      li.className = "pedido__item";

      var nombre = document.createElement("div");
      nombre.className = "pedido__nombre";
      var n = document.createElement("strong");
      n.textContent = it.nombre;
      nombre.appendChild(n);
      if (it.bolsa) {
        var b = document.createElement("span");
        b.textContent = "Bolsa " + it.bolsa;
        nombre.appendChild(b);
      }

      var cantidad = document.createElement("input");
      cantidad.type = "number";
      cantidad.min = "1";
      cantidad.inputMode = "numeric";
      cantidad.className = "pedido__cantidad";
      cantidad.value = it.cantidad;
      cantidad.setAttribute("aria-label", "Cantidad de " + it.nombre);
      cantidad.addEventListener("change", function () {
        it.cantidad = Math.max(1, parseInt(cantidad.value, 10) || 1);
        cantidad.value = it.cantidad;
        try { localStorage.setItem(CLAVE, JSON.stringify(lista)); } catch (e) {}
        enviar.href = FLG.waLink(mensaje());
      });

      var quitar = document.createElement("button");
      quitar.type = "button";
      quitar.className = "pedido__quitar";
      quitar.textContent = "Quitar";
      quitar.setAttribute("aria-label", "Quitar " + it.nombre + " de la lista");
      quitar.addEventListener("click", function () {
        lista.splice(buscar(it.id), 1);
        guardar();
      });

      li.appendChild(nombre);
      li.appendChild(cantidad);
      li.appendChild(quitar);
      items.appendChild(li);
    });
    enviar.href = FLG.waLink(mensaje());
  }

  function abrir() { panel.hidden = false; boton.setAttribute("aria-expanded", true); }
  function cerrar() { panel.hidden = true; boton.setAttribute("aria-expanded", false); }

  // El catálogo llama esta función para cada planta y aquí se agrega el botón.
  FLG.accionesPlanta = function (p, contenedor) {
    var clave = id(p);
    var enLista = buscar(clave) !== -1;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn btn--small btn--agregar" + (enLista ? " is-added" : "");
    b.textContent = enLista ? "En la lista" : "Agregar";
    b.setAttribute("aria-pressed", enLista);
    b.addEventListener("click", function () {
      var i = buscar(clave);
      if (i === -1) {
        lista.push({ id: clave, nombre: p.nombre_comun, cientifico: p.nombre_cientifico, bolsa: p.tamano_bolsa, cantidad: 1 });
      } else {
        lista.splice(i, 1);
      }
      guardar();
    });
    contenedor.appendChild(b);
  };

  boton.addEventListener("click", function () { panel.hidden ? abrir() : cerrar(); });
  panel.querySelector(".pedido__cerrar").addEventListener("click", cerrar);
  ciudad.addEventListener("input", function () { enviar.href = FLG.waLink(mensaje()); });
  document.getElementById("pedido-vaciar").addEventListener("click", function () {
    lista = [];
    guardar();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrar(); });

  pintar();
})();
