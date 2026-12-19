(function () {
  "use strict";

  var V = window.VIVERO;
  var CSV_URL = "data/plantas.csv";
  var STORAGE_KEY = "flg-lista";

  // ---------- Utilidades ----------
  function normalizar(texto) {
    return (texto || "")
      .toString()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function waLink(mensaje) {
    return "https://wa.me/" + V.whatsapp + (mensaje ? "?text=" + encodeURIComponent(mensaje) : "");
  }

  function el(tag, clase, texto) {
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  }

  // Lector de CSV: acepta comas o punto y coma (Excel en español guarda con ";"),
  // campos entre comillas y la marca BOM que agrega Excel.
  function leerCSV(texto) {
    texto = texto.replace(/^\uFEFF/, "");
    var primera = texto.split(/\r?\n/)[0] || "";
    var sep = (primera.match(/;/g) || []).length > (primera.match(/,/g) || []).length ? ";" : ",";
    var filas = [], fila = [], campo = "", comillas = false;
    for (var i = 0; i < texto.length; i++) {
      var c = texto[i];
      if (comillas) {
        if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
        else if (c === '"') comillas = false;
        else campo += c;
      } else if (c === '"') comillas = true;
      else if (c === sep) { fila.push(campo); campo = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && texto[i + 1] === "\n") i++;
        fila.push(campo); filas.push(fila); fila = []; campo = "";
      } else campo += c;
    }
    if (campo || fila.length) { fila.push(campo); filas.push(fila); }

    var encabezados = (filas.shift() || []).map(function (h) {
      return normalizar(h).replace(/\s+/g, "_");
    });
    return filas
      .filter(function (f) { return f.some(function (v) { return v.trim(); }); })
      .map(function (f) {
        var o = {};
        encabezados.forEach(function (h, j) { o[h] = (f[j] || "").trim(); });
        return o;
      });
  }

  // ---------- Datos de contacto ----------
  function pintarContacto() {
    document.querySelectorAll("[data-wa]").forEach(function (a) { a.href = waLink("Hola, quiero información sobre las plantas del vivero."); });
    document.querySelectorAll("[data-tel]").forEach(function (a) { a.href = "tel:+" + V.whatsapp; });
    document.querySelectorAll("[data-maps-dir]").forEach(function (a) { a.href = V.mapsComoLlegar; });
    document.querySelectorAll("[data-ig]").forEach(function (a) { a.href = V.instagram; });
    document.querySelectorAll("[data-vivero]").forEach(function (n) {
      var v = V[n.getAttribute("data-vivero")];
      if (v) n.textContent = v;
    });
    var anio = document.getElementById("anio");
    if (anio) anio.textContent = new Date().getFullYear();
  }

  // ---------- Lista de pedido ----------
  var lista = {};
  try { lista = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch (e) { lista = {}; }

  function guardarLista() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(lista)); } catch (e) {}
    pintarLista();
  }

  function clave(p) { return normalizar(p.nombre_comun + "|" + p.nombre_cientifico); }

  function mensajePedido() {
    var items = Object.keys(lista).map(function (k) { return lista[k]; });
    var lineas = ["Hola, quiero cotizar estas plantas:"];
    items.forEach(function (it) {
      lineas.push("• " + it.cantidad + " × " + it.nombre + (it.cientifico ? " (" + it.cientifico + ")" : ""));
    });
    var ciudad = document.getElementById("pedido-ciudad").value.trim();
    if (ciudad) lineas.push("", "Ciudad de entrega: " + ciudad);
    return lineas.join("\n");
  }

  function pintarLista() {
    var claves = Object.keys(lista);
    var btn = document.getElementById("pedido-btn");
    var panel = document.getElementById("pedido");
    document.getElementById("pedido-n").textContent = claves.length;
    btn.hidden = claves.length === 0;
    if (!claves.length) panel.hidden = true;

    var ul = document.getElementById("pedido-items");
    ul.innerHTML = "";
    claves.forEach(function (k) {
      var it = lista[k];
      var li = el("li", "cart__item");
      var nombre = el("div", "cart__name");
      nombre.appendChild(el("strong", null, it.nombre));
      if (it.cientifico) nombre.appendChild(el("em", null, it.cientifico));
      var cant = el("input", "cart__qty");
      cant.type = "number"; cant.min = "1"; cant.value = it.cantidad;
      cant.setAttribute("aria-label", "Cantidad de " + it.nombre);
      cant.addEventListener("change", function () {
        it.cantidad = Math.max(1, parseInt(cant.value, 10) || 1);
        guardarLista();
      });
      var quitar = el("button", "cart__remove", "✕");
      quitar.setAttribute("aria-label", "Quitar " + it.nombre);
      quitar.addEventListener("click", function () { delete lista[k]; guardarLista(); pintarCatalogo(); });
      li.appendChild(nombre); li.appendChild(cant); li.appendChild(quitar);
      ul.appendChild(li);
    });
    document.getElementById("pedido-enviar").href = waLink(mensajePedido());
  }

  function iniciarLista() {
    var btn = document.getElementById("pedido-btn");
    var panel = document.getElementById("pedido");
    btn.addEventListener("click", function () { panel.hidden = !panel.hidden; });
    panel.querySelector(".cart__close").addEventListener("click", function () { panel.hidden = true; });
    document.getElementById("pedido-ciudad").addEventListener("input", function () {
      document.getElementById("pedido-enviar").href = waLink(mensajePedido());
    });
    document.getElementById("pedido-vaciar").addEventListener("click", function () {
      lista = {}; guardarLista(); pintarCatalogo();
    });
    pintarLista();
  }

  // ---------- Catálogo ----------
  var plantas = [];
  var filtro = { texto: "", cat: "" };

  function coincide(p) {
    if (filtro.cat && normalizar(p.categoria).indexOf(filtro.cat) !== 0) return false;
    if (!filtro.texto) return true;
    var palabras = filtro.texto.split(/\s+/);
    var heno = p._busqueda;
    return palabras.every(function (w) { return heno.indexOf(w) !== -1; });
  }

  function tarjeta(p) {
    var li = el("li", "plant");
    if (p.foto) {
      var img = el("img", "plant__img");
      img.src = p.foto; img.alt = p.nombre_comun; img.loading = "lazy";
      li.appendChild(img);
    }
    var cuerpo = el("div", "plant__body");
    if (p.categoria) cuerpo.appendChild(el("span", "tag tag--" + normalizar(p.categoria), p.categoria));
    cuerpo.appendChild(el("h3", "plant__name", p.nombre_comun));
    if (p.nombre_cientifico) cuerpo.appendChild(el("p", "plant__sci", p.nombre_cientifico));
    if (p.notas && !/^ejemplo/i.test(p.notas)) cuerpo.appendChild(el("p", "plant__notes", p.notas));
    li.appendChild(cuerpo);

    var acciones = el("div", "plant__actions");
    var k = clave(p);
    var agregar = el("button", "btn btn--small" + (lista[k] ? " is-added" : ""), lista[k] ? "✓ En la lista" : "+ Agregar");
    agregar.addEventListener("click", function () {
      if (lista[k]) delete lista[k];
      else lista[k] = { nombre: p.nombre_comun, cientifico: p.nombre_cientifico, cantidad: 1 };
      guardarLista();
      agregar.className = "btn btn--small" + (lista[k] ? " is-added" : "");
      agregar.textContent = lista[k] ? "✓ En la lista" : "+ Agregar";
    });
    var preguntar = el("a", "link-btn", "Preguntar");
    preguntar.href = waLink("Hola, ¿tienen disponible " + p.nombre_comun + (p.nombre_cientifico ? " (" + p.nombre_cientifico + ")" : "") + "?");
    preguntar.target = "_blank"; preguntar.rel = "noopener";
    acciones.appendChild(agregar); acciones.appendChild(preguntar);
    li.appendChild(acciones);
    return li;
  }

  function pintarCatalogo() {
    var ul = document.getElementById("lista");
    var visibles = plantas.filter(coincide);
    ul.innerHTML = "";
    var frag = document.createDocumentFragment();
    visibles.forEach(function (p) { frag.appendChild(tarjeta(p)); });
    ul.appendChild(frag);
    document.getElementById("conteo").textContent =
      visibles.length === plantas.length
        ? plantas.length + " plantas en el catálogo"
        : visibles.length + " de " + plantas.length + " plantas";
    var vacio = document.getElementById("vacio");
    vacio.hidden = visibles.length > 0;
    vacio.querySelector("[data-wa-consulta]").href = waLink("Hola, ¿tienen disponible " + (document.getElementById("buscar").value.trim() || "una planta") + "?");
  }

  function iniciarCatalogo() {
    var buscar = document.getElementById("buscar");
    var t;
    buscar.addEventListener("input", function () {
      clearTimeout(t);
      t = setTimeout(function () { filtro.texto = normalizar(buscar.value); pintarCatalogo(); }, 120);
    });
    document.querySelectorAll("#filtros .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll("#filtros .chip").forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
        filtro.cat = b.getAttribute("data-cat");
        pintarCatalogo();
      });
    });

    fetch(CSV_URL, { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (texto) {
        plantas = leerCSV(texto)
          .filter(function (p) { return p.nombre_comun; })
          .map(function (p) {
            p._busqueda = normalizar(p.nombre_comun + " " + p.nombre_cientifico + " " + (p.categoria || ""));
            return p;
          })
          .sort(function (a, b) { return a.nombre_comun.localeCompare(b.nombre_comun, "es"); });
        pintarCatalogo();
      })
      .catch(function () {
        document.getElementById("conteo").textContent =
          "No se pudo cargar el catálogo. Escríbanos por WhatsApp y le contamos qué plantas tenemos.";
      });
  }

  // ---------- Menú móvil ----------
  function iniciarMenu() {
    var btn = document.querySelector(".menu-btn");
    var nav = document.getElementById("menu");
    btn.addEventListener("click", function () {
      var abierto = nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", abierto);
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { nav.classList.remove("is-open"); btn.setAttribute("aria-expanded", false); });
    });
  }

  // Oculta las fotos de la galería que no existan todavía.
  function iniciarGaleria() {
    document.querySelectorAll(".gallery img").forEach(function (img) {
      img.addEventListener("error", function () { img.remove(); });
    });
  }

  pintarContacto();
  iniciarMenu();
  iniciarGaleria();
  iniciarLista();
  iniciarCatalogo();
})();
