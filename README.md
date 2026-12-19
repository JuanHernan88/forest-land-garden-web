# Forest Land Garden · Página web

Página web y catálogo del vivero **Forest Land Garden** (Mariquita, Tolima): plantas forestales y ornamentales, asesoría técnica para jardinería y paisajismo, envíos a casi todo el país y venta a otros viveros.

Es un sitio estático (HTML, CSS y JavaScript), sin compilación ni dependencias.

## Estructura

```
index.html        Página principal
css/base.css      Estilos generales (colores, tipografía, encabezado, portada, pie)
js/config.js      Datos de contacto del vivero y utilidades compartidas
js/main.js        Menú en celular y datos de contacto en la página
img/              Logo (logo.svg, redibujado del letrero del vivero), íconos y fotos
```

## Cambiar datos de contacto

Todo está en `js/config.js`. El número de WhatsApp va en formato internacional sin `+` (ej. `573204974295`).

## Ver la página en su computador

Abra la carpeta con un servidor local:

- VS Code: extensión **Live Server** → clic derecho en `index.html` → *Open with Live Server*.
- O en una terminal dentro de la carpeta: `python -m http.server 8000` y abrir http://localhost:8000

## Publicar

Sirve en cualquier hosting estático (Cloudflare Pages, GitHub Pages): se conecta el repositorio, sin comando de compilación y con la carpeta raíz como salida.
