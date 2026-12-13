# SNAPSHOT (2026-12-13)

## Estado
Tareas 1-23 hechas + 3 arreglos (hook, Cuscús, barra compacta). Web completa, QR, Lighthouse 100/100/100/100, ENTREGA.md. Pendiente: publicar (lo hace Adam) y datos del local.

## Archivos
- `data/carta.json`: fuente de verdad (24 categorías, 134 productos).
- `carta-original/`: 3 PDFs de la carta impresa (la p.3 del menú grande está obsoleta).
- `.claude/skills/`: `design-taste-frontend`, `emil-design-eng`, `impeccable` (copiadas de xbuyer-web), `verificar` (vacía, tarea 8).
- `tests/carta.spec.js`, `playwright.config.js`: test E2E (servidor en :8123).
- `.venv/` + `requirements.txt`: PyMuPDF, Pillow.
- `scripts/validar-carta.mjs`, `scripts/recortes.json`, `scripts/extraer-fotos.py`; `img/` (77 .webp, `cat-*` = foto de categoría).
- `.claude/settings.json` + `.claude/hooks/*`: PostToolUse (carta.json), PreToolUse (`pre-bash.sh` → `pre-bash.py`: `git push` en cualquier segmento de la cadena, fuera de comillas), Stop (tests), SessionStart compact.
- `index.html` (carcasa sin texto de producto), `css/estilos.css`, `css/fonts/*.woff2`, `js/app.js` (un solo archivo: render, buscador, nav activa), `data/secciones.json` (agrupación en 5 secciones).
- `scripts/servidor.mjs`: servidor estático (puerto 8123).
- `tests/`: `carta.spec.js` (carga + capturas + fotos sin romper), `funciones.spec.js` (precios, chips, badges, Agotado, buscador, nav, info, reduced-motion, barra compacta móvil), `imagenes.spec.js`, `hook-pre-bash.spec.js` (20 casos del hook). Total 40 tests.
- `scripts/qr.js` → `print/qr.svg`, `print/qr.png` (2400 px), `print/tarjeta-mesa.{html,pdf,png}` (A6). `scripts/lighthouse.mjs` (`npm run lighthouse`).

## Esquema de carta.json
`info{nombre, subtitulo, lema, lema_ca, valores, moneda, instagram, tiktok, direccion, telefono, whatsapp, horario}` +
`categorias[{id, nombre, subtitulo?, extras?, productos[{nombre, nombre_ca?, precio, descripcion?, desde?, opciones?, etiquetas?, img, alergenos[], disponible}]}]`

## Despliegue
GitHub Pages, repo `cafeteriariomartil.github.io` en la org `cafeteriariomartil`. URL del QR: https://cafeteriariomartil.github.io/

## Otros
- `entrega/`: capturas para ENTREGA.md. `ENTREGA.md`: resumen, pendientes y pasos de Pages. `.github/workflows/pages.yml`: despliegue (solo index.html, css, js, data, img).
- Categorías sin foto propia: `img` apunta a `img/cat-<id>.webp` y la web las muestra como banner único (no miniaturas).
