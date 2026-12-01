<p align="center">
  <img src="Banner.png" alt="CapiCafe, creador de menús o cartas para tu negocio" width="100%">
</p>

# CapiCafe ☕

Creador de menús personalizados. Edita secciones y productos con vista previa en vivo, compártelos por enlace o QR y expórtalos a PDF con tres plantillas profesionales. Pensado para funcionar en GitHub Pages, con Firebase como backend para el QR permanente.

## Interfaz

Diseño moderno y responsivo: **barra superior** con las acciones principales (tutorial, ajustes, guardar, PDF y compartir), **sidebar de editor** a la izquierda (colapsable con `‹`) y **vista previa** a la derecha. El panel de configuración se abre como un **drawer deslizante** desde la derecha con ⚙. En móvil se alterna entre editor y vista previa con los botones 👁 / ✎.

## Cómo usarlo

Abre `index.html` en un navegador moderno, o sírvelo por HTTP:

```bash
python -m http.server 8000
# abre http://localhost:8000
```
## Demo

https://tessyto.github.io/CapiCafe/

## Capturas

![Editor de menús](overview.png)

## Funcionalidades

- **Editor por secciones**: nombre, color (🎨), colapso, reordenación por arrastre (`☰`) o flechas, duplicado (⧉) y borrado con **Deshacer**.
- **Productos**: nombre, descripción, precio, tiempo, ingredientes, alérgenos, etiquetas e imagen opcional por URL o archivo (optimizada a 1200 px / JPEG).
- **Moneda configurable**: símbolo, código y posición (antes/después del precio).
- **Tres plantillas** (Clásico, Moderno, Minimal) aplicadas tanto al PDF como a la vista previa.
- **Panel de diseño**: 6 tipografías, color de fondo y acento con paletas rápidas, logo del local (tamaño/posición) y marca de agua con opacidad. El estilo del menú **no afecta** a la interfaz del editor.
- **PDF**: fondo completo en todas las páginas, numeración, evita cortar productos y contraste automático con fondos oscuros.
- **Enlace compartible**: tres modos en **🔗 Enlace / QR**: **Permanente** (recomendado, se actualiza solo al editar gracias a Firebase), **Estable** (requiere subir `menu-data.json`) y **Copia** (comprime el menú en el hash con `lz-string`). Todos generan un QR descargable.
- **Menú digital + QR**: `menu.html` muestra una carta pública, responsivo e imprimible. El editor genera su URL y un QR descargable.
- **Biblioteca de menús**: guarda varios menús con nombre en IndexedDB, cárgalos o elimínalos desde ⚙.
- **Persistencia automática** en IndexedDB (incluye imágenes) con espejo en `localStorage`.
- **Menú publicado con QR estable**: `menu.html` lee `menu-data.json` del repo. Pulsa **📤Publicar (JSON)**, descarga el archivo y reemplázalo en el repo: tu QR seguirá vigente y mostrará la carta actualizada. El service worker pide ese JSON siempre a la red.
- **Validación**: **✓ Revisar menú** (o el propio botón PDF) detecta precios no numéricos, tiempos inválidos, secciones sin nombre/vacías y menús vacíos, marcando los campos en rojo. Se puede exportar igualmente.
- **Datos del local**: nombre, dirección, teléfono, WhatsApp, Instagram, horario y web, con pie de contacto y QR en el PDF y en el menú digital.
- **Estilos guardados y ES/EN**: guarda presets de tipografía/colores/logo/marca de agua y cambia el idioma de la interfaz y del tutorial.
- **PWA**: `manifest.webmanifest` + `sw.js` permiten instalar la app y usarla offline (las librerías están vendorizadas en el repo).
- **Tutorial**: aparece sólo la primera vez (y una vez tras cada cambio de versión); se puede volver a ver desde **⚙ → Repetir tutorial**.
- **Importar / exportar JSON**, "Nuevo menú", tutorial interactivo, diseño responsive y accesibilidad (aria, foco visible, teclado).

## Atajos de teclado

| Atajo | Acción |
| --- | --- |
| `Ctrl/Cmd + S` | Guardar el menú |
| `Esc` | Salir del tutorial |
| `→` / `Enter` | Siguiente paso del tutorial (fuera de campos de texto) |

## Desplegar en GitHub Pages

1. Sube **todos** los archivos de esta carpeta a la raíz del repo.
2. En el repo: **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `/ (root)` → Save**.
3. La URL será `https://TU-USUARIO.github.io/TU-REPO/`. El menú digital queda en `.../menu.html`.
4. Si usas dominio propio, crea un archivo `CNAME` con el dominio (por ejemplo `menu.tudominio.com`) y apunta el DNS según la documentación de GitHub.
5. Edita `sitemap.xml` y reemplaza `USUARIO` y `REPO` por tus valores.
6. Para actualizar la carta usa el modo **Permanente** (se sincroniza con Firebase automáticamente al editar). Si prefieres no usar Firebase, pulsa **📤 Publicar (JSON)**, sube el `menu-data.json` descargado y usa la opción **Estable** en 🔗 Enlace/QR. Para publicar el menú de otra persona configura `firestore.rules` en tu proyecto de Firebase.

Todo usa rutas relativas, así que funciona tanto en la raíz como en una subcarpeta (`/TU-REPO/`). El service worker se registra con `new URL('sw.js', location.href)` para respetar esa subcarpeta.

## Estructura

```
index.html               → editor, ajustes, modal de compartir, tutorial
menu.html / menu.js      → carta pública generada desde el enlace
style.css                → diseño, plantillas, responsive, impresión y PWA
script.js                → editor, persistencia, biblioteca, compartir/QR y PDF
tutorial.js              → motor del tutorial
firebase-config.js       → credenciales del proyecto Firebase
cloud.js                 → conexión Firestore (QR permanente)
firestore.rules          → reglas de seguridad de Firestore
sw.js                    → cache offline
manifest.webmanifest     → datos de instalación
favicon.svg, icon-*.png  → iconos
html2pdf.bundle.min.js   → generación de PDF (vendorizado)
lz-string.min.js         → compresión del enlace (vendorizado)
qrcode.min.js            → generación de QR (vendorizado)
404.html, robots.txt, sitemap.xml
```

## Notas

- El contenido introducido se escapa antes de renderizarse en el DOM y en el PDF.
- Las imágenes por URL requieren CORS del servidor para aparecer en el PDF.
- El enlace compartido incluye imágenes por URL, pero **no** las subidas desde archivo; para esas usa Exportar JSON. El logo se incluye si es pequeño.
- "Guardar" guarda el borrador en el navegador. El QR **Permanente** usa Firebase (Firestore + sesión anónima) para sincronizar la carta entre dispositivos; los modos Estable y Copia son 100 % estáticos.
