# SNAPSHOT (2026-12-22)

## Estado
Tareas 1-27 hechas. Web publicada en https://cafeteriariomartil.com/ (GitHub Pages, sin `noindex`, QR con esa URL) con fotos reales y el QR de imprenta (commit 74b1cbd, verificado en producción; desde 2026-12-22 hay 40 de 63 huecos con foto real y 125 productos; cabecera con el logo de imagen). Lighthouse móvil: Performance 100, Accesibilidad 100 (SEO 63 por el `noindex`, a propósito). Pendiente: que Adam asigne las fotos que faltan en `fotos-local/asignar.html` y datos del local.

## Archivos
- `data/carta.json`: fuente de verdad (24 categorías, 125 productos).
- `carta-original/`: 3 PDFs de la carta impresa (la p.3 del menú grande está obsoleta).
- `.claude/skills/`: `design-taste-frontend`, `emil-design-eng`, `impeccable` (copiadas de xbuyer-web), `verificar` (vacía, tarea 8).
- `tests/carta.spec.js`, `playwright.config.js`: test E2E (servidor en :8123).
- `.venv/` + `requirements.txt`: PyMuPDF, Pillow.
- `scripts/validar-carta.mjs`, `scripts/recortes.json`, `scripts/extraer-fotos.py`; `img/` (63 .webp de huecos: 40 reales + `logo-rio-martil(.@2x).png`, `apple-touch-icon.png` del local + recortes del PDF; `cat-*` = foto principal de categoría).
- `.claude/settings.json` + `.claude/hooks/*`: PostToolUse (carta.json), PreToolUse (`pre-bash.sh` → `pre-bash.py`: `git push` en cualquier segmento de la cadena, fuera de comillas), Stop (tests), SessionStart compact.
- `index.html` (carcasa sin texto de producto), `css/estilos.css`, `css/fonts/*.woff2`, `js/app.js` (un solo archivo: render, buscador, nav activa), `data/secciones.json` (agrupación en 5 secciones).
- Visor de fotos: `<dialog id="visor">` + `js/app.js`; `img/grande/` (`npm run fotos`; recorte a la comida, sin personas; `grande_caja` por hueco), campo `img_grande` en `carta.json`; `tests/visor.spec.js`.
- `scripts/servidor.mjs`: servidor estático (puerto 8123).
- `tests/`: `carta.spec.js` (carga + capturas + fotos sin romper), `funciones.spec.js` (precios, chips, badges, Agotado, buscador, nav, info, reduced-motion, barra compacta móvil), `imagenes.spec.js`, `hook-pre-bash.spec.js` (20 casos del hook). Total 69 tests.
- `scripts/qr.js` (`npm run qr`) → `print/qr-rio-martil.{svg,png}` (ECC H, 2400 px), `print/tarjeta-mesa-A6.{html,pdf,png}`, `print/hoja-A4-imprenta.{html,pdf,png}` (4×A6, sangrado 3 mm, marcas; hoja de 240×326 mm). `scripts/leer-qr.js` comprueba con jsQR que el QR decodifica la URL exacta.
- Fotos por huecos: `data/huecos-foto.json` (16 principales + 47 de producto = 63; `foto_actual` real/PDF/vacía; fuente de verdad de qué lleva foto). `scripts/recortes.json` = cajas por id de hueco. `extraer-fotos.py` recorta los PDF y sincroniza `img` de `carta.json`. Originales en `fotos-local/` (ignorado por git; `asignar.html` lo genera `scripts/asignar-html.py`; `identificacion.csv` y `revisar.html` son el flujo anterior). Masters editados en `~/Fotos-clientes/rio-martil/` (skill `editar-fotos`). `scripts/lighthouse.mjs` (`npm run lighthouse`).

## Esquema de carta.json
`info{nombre, subtitulo, lema, lema_ca, valores, moneda, instagram, tiktok, direccion, maps?, telefono, whatsapp, horario}` +
`categorias[{id, nombre, subtitulo?, extras?, productos[{nombre, nombre_ca?, precio, descripcion?, desde?, opciones?, etiquetas?, img, img_grande?, alergenos[], disponible}]}]`

Cabecera: `info.whatsapp` pinta el botón «WhatsApp …» (wa.me, icono SVG); `telefono` no se muestra (sin enlace `tel:`).

## Despliegue
GitHub Pages con GitHub Actions (`build_type=workflow`, solo se publica la web: index.html, css, js, img, qr, data/carta.json y secciones.json),  repo `cafeteriariomartil.github.io` en la org `cafeteriariomartil`. URL del QR: https://cafeteriariomartil.github.io/

## Otros
- `entrega/`: capturas para ENTREGA.md. `ENTREGA.md`: resumen, pendientes y pasos de Pages. `.github/workflows/pages.yml`: despliegue (solo index.html, css, js, data, img).
- URL de la carta: solo `config/url.json` → `npm run qr` regenera QR, /qr y PDFs; `npm run qr:comprobar` decodifica el QR de cada archivo. La tarjeta no lleva URL en texto.
- `/qr`: `qr/index.html` (+ png/svg/pdf) la genera `npm run qr`; noindex; Pages la copia con `cp -r … qr`.
- Encuadre: `data/foco-fotos.json` (caja de comida por foto real) → recorte con editar-fotos; `img_ratio` (proporción del recorte) e `img_pos` (object-position) en `carta.json`; `scripts/foco-html.py` → `fotos-local/foco.html`.
- Categorías sin foto propia: `img` apunta a `img/cat-<id>.webp` y la web las muestra como banner único (no miniaturas).
