# Forest Land Garden · Página web

Página web y catálogo del vivero **Forest Land Garden** (Mariquita, Tolima): plantas forestales y ornamentales, asesoría técnica para jardinería y paisajismo, envíos a casi todo el país y venta a otros viveros.

Es un sitio estático (HTML, CSS y JavaScript), sin compilación ni dependencias.

## Estructura

```
index.html        Página principal
catalogo.html     Página del catálogo de plantas
css/base.css      Estilos generales (colores, tipografía, encabezado, portada, pie)
js/config.js      Datos de contacto del vivero y utilidades compartidas
js/main.js        Menú en celular y datos de contacto en la página
css/catalogo.css  Estilos del catálogo
js/catalogo.js    Lee la lista de plantas, buscador y filtro por uso
data/plantas.csv  Lista de plantas del catálogo
css/pedido.css    Estilos de la lista de pedido
js/pedido.js      Lista de pedido con cantidades que se envía por WhatsApp
css/contacto.css  Estilos de "Cómo pedir" y Contacto (con el mapa de Google Maps)
css/galeria.css   Estilos de la galería de fotos y el visor
js/galeria.js     Visor de fotos en grande
img/galeria/      Fotos del vivero (tomadas de su ficha de Google Maps, con autorización del dueño)
img/              Logo (logo.svg, redibujado del letrero del vivero), íconos y fotos
```

## Cómo actualizar la lista de plantas

1. Abra `data/plantas.csv` en Excel o Google Sheets.
2. Deje la primera fila (encabezados) y llene una planta por fila:

   | Columna | Ejemplo |
   |---|---|
   | `nombre_comun` | Guayacán amarillo |
   | `nombre_cientifico` | Handroanthus chrysanthus |
   | `uso` | Maderable, Ornamental |
   | `tamano_bolsa` | 15 x 20 cm |

   Si una planta tiene varios usos, sepárelos con comas. Los botones de filtro por uso se arman solos a partir de esta columna.
3. Guarde como CSV (sirve con coma o con punto y coma) y súbalo al repositorio.

> Las plantas que trae ahora el archivo son **de ejemplo**: hay que reemplazarlas con la lista real del vivero.

## Cambiar las fotos de la galería

Copie las fotos en `img/galeria/` y agregue o cambie los `<button class="galeria__item">` en la sección `#vivero` de `index.html`. La primera foto (con `galeria__item--grande`) sale más grande; use una foto horizontal y de buena resolución.

## Cambiar datos de contacto

Todo está en `js/config.js`. El número de WhatsApp va en formato internacional sin `+` (ej. `573204974295`).

## Ver la página en su computador

El catálogo se carga desde el CSV, así que la página debe abrirse con un servidor local (con doble clic en `index.html` el catálogo no carga):

- VS Code: extensión **Live Server** → clic derecho en `index.html` → *Open with Live Server*.
- O en una terminal dentro de la carpeta: `python -m http.server 8000` y abrir http://localhost:8000

## Publicar

Sirve en cualquier hosting estático (Cloudflare Pages, GitHub Pages): se conecta el repositorio, sin comando de compilación y con la carpeta raíz como salida.
