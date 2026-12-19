(function () {
  "use strict";

  var CSV_URL = "data/plantas.csv";
  var normalizar = FLG.normalizar;

  // Nombres de columna aceptados para cada campo (por si la lista viene con otros encabezados).
  var COLUMNAS = {
    nombre_comun: ["nombre_comun", "nombre", "nombre_comun_"],
    nombre_cientifico: ["nombre_cientifico", "cientifico"],
    uso: ["uso", "usos"],
    tamano_bolsa: ["tamano_bolsa", "tamano_de_bolsa", "bolsa", "tamano"],
  };

  // Lector de CSV: acepta coma o punto y coma (Excel en español guarda con ";"),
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
      return normalizar(h).replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    });
    var indice = {};
    Object.keys(COLUMNAS).forEach(function (campo) {
      indice[campo] = encabezados.findIndex(function (h) { return COLUMNAS[campo].indexOf(h) !== -1; });
    });
    return filas
      .filter(function (f) { return f.some(function (v) { return v.trim(); }); })
      .map(function (f) {
        var p = {};
        Object.keys(indice).forEach(function (campo) {
          p[campo] = indice[campo] >= 0 ? (f[indice[campo]] || "").trim() : "";
        });
        return p;
      });
  }

  function separarUsos(uso) {
    return (uso || "").split(/[,;\/]| y /).map(function (u) { return u.trim(); }).filter(Boolean);
  }

  var plantas = [];
  var filtro = { texto: "", uso: "" };

  function coincide(p) {
    if (filtro.uso && p._usos.indexOf(filtro.uso) === -1) return false;
    if (!filtro.texto) return true;
    return filtro.texto.split(/\s+/).every(function (w) { return p._busqueda.indexOf(w) !== -1; });
  }

  function celda(clase, etiqueta, texto) {
    var d = document.createElement("div");
    d.className = "planta__dato " + clase;
    if (etiqueta) {
      var e = document.createElement("span");
      e.className = "planta__etiqueta";
      e.textContent = etiqueta;
      d.appendChild(e);
    }
    var v = document.createElement("span");
    v.textContent = texto || "—";
    d.appendChild(v);
    return d;
  }

  function fila(p) {
    var li = document.createElement("li");
    li.className = "planta";
    li.appendChild(celda("planta__nombre", null, p.nombre_comun));
    li.appendChild(celda("planta__cientifico", "Nombre científico", p.nombre_cientifico));
    li.appendChild(celda("planta__uso", "Uso", p.uso));
    li.appendChild(celda("planta__bolsa", "Bolsa", p.tamano_bolsa));

    var acciones = document.createElement("div");
    acciones.className = "planta__acciones";
    // Otras partes de la página (ej. la lista de pedido) pueden agregar botones aquí.
    if (typeof FLG.accionesPlanta === "function") FLG.accionesPlanta(p, acciones);
    var preguntar = document.createElement("a");
    preguntar.className = "link-btn";
    preguntar.textContent = "Preguntar";
    preguntar.href = FLG.waLink("Hola, ¿tienen disponible " + p.nombre_comun +
      (p.nombre_cientifico ? " (" + p.nombre_cientifico + ")" : "") + "?");
    preguntar.target = "_blank";
    preguntar.rel = "noopener";
    acciones.appendChild(preguntar);
    li.appendChild(acciones);
    return li;
  }

  function pintar() {
    var ul = document.getElementById("lista");
    var visibles = plantas.filter(coincide);
    var frag = document.createDocumentFragment();
    visibles.forEach(function (p) { frag.appendChild(fila(p)); });
    ul.innerHTML = "";
    ul.appendChild(frag);

    document.getElementById("conteo").textContent =
      visibles.length === plantas.length
        ? plantas.length + " especies"
        : visibles.length + " de " + plantas.length + " especies";

    var vacio = document.getElementById("vacio");
    vacio.hidden = visibles.length > 0;
    var buscado = document.getElementById("buscar").value.trim();
    vacio.querySelector("a").href = FLG.waLink("Hola, ¿tienen disponible " + (buscado || "una planta") + "?");
  }

  function pintarFiltros() {
    var usos = {};
    plantas.forEach(function (p) {
      p._usosTexto.forEach(function (u) { usos[normalizar(u)] = usos[normalizar(u)] || u; });
    });
    var cont = document.getElementById("filtros");
    var claves = Object.keys(usos).sort(function (a, b) { return a.localeCompare(b, "es"); });
    if (!claves.length) { cont.hidden = true; return; }
    [""].concat(claves).forEach(function (k) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (k === "" ? " is-active" : "");
      b.textContent = k === "" ? "Todos los usos" : usos[k];
      b.setAttribute("aria-pressed", k === "");
      b.addEventListener("click", function () {
        cont.querySelectorAll(".chip").forEach(function (x) {
          x.classList.remove("is-active");
          x.setAttribute("aria-pressed", false);
        });
        b.classList.add("is-active");
        b.setAttribute("aria-pressed", true);
        filtro.uso = k;
        pintar();
      });
      cont.appendChild(b);
    });
  }

  var buscar = document.getElementById("buscar");
  var espera;
  buscar.addEventListener("input", function () {
    clearTimeout(espera);
    espera = setTimeout(function () { filtro.texto = normalizar(buscar.value); pintar(); }, 120);
  });

  FLG.repintarCatalogo = pintar;

  fetch(CSV_URL, { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (texto) {
      plantas = leerCSV(texto)
        .filter(function (p) { return p.nombre_comun; })
        .map(function (p) {
          p._usosTexto = separarUsos(p.uso);
          p._usos = p._usosTexto.map(normalizar);
          p._busqueda = normalizar([p.nombre_comun, p.nombre_cientifico, p.uso].join(" "));
          return p;
        })
        .sort(function (a, b) { return a.nombre_comun.localeCompare(b.nombre_comun, "es"); });
      pintarFiltros();
      pintar();
    })
    .catch(function () {
      document.getElementById("conteo").textContent =
        "No se pudo cargar el catálogo. Escríbanos por WhatsApp y le contamos qué plantas tenemos.";
    });
})();
