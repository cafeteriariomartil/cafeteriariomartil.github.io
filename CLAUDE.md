# Carta digital Río Martil

- Todo el contenido sale de `data/carta.json`; nunca hay texto de productos en el HTML.
- No cambiar nombres ni precios de `data/carta.json` sin que Adam lo pida.
- HTML + CSS + JS vanilla. Sin frameworks ni build.
- Imágenes en `.webp` ≤150 KB con `loading="lazy"`.
- Precios con formato español: `4,50 €`.
- `disponible=false` muestra el badge "Agotado".
- Servidor local: `node scripts/servidor.mjs 8123` (o `npm run serve`).
- Tests: `npm test`. Validar JSON: `npm run validar`. Fotos: `.venv/bin/python scripts/extraer-fotos.py` (cajas en `scripts/recortes.json`).
- Python solo en `.venv` (`.venv/bin/python`); dependencias en `requirements.txt`.
- Skills de diseño en `.claude/skills/` (taste, impeccable, emil-design-eng).
- Al acabar cada tarea: skill `verificar`, actualizar `BACKLOG.md` (>RESUME HERE) y `SNAPSHOT.md`.
- No hacer push a `main` sin confirmación de Adam.
- Las secciones de la carta se editan en `data/secciones.json`; no hardcodear categorías en el JS.
- Animaciones solo en lo poco frecuente, con `ease-out` y respetando `prefers-reduced-motion`.
- Nunca usar `python -m http.server` en tests: usar `scripts/servidor.mjs`.
- QR y tarjeta: `npm run qr` (URL por defecto https://cafeteriariomartil.github.io/). Lighthouse: `npm run lighthouse` (debe dar ≥95 en Performance y Accessibility).
- Producto con `img` que empieza por `img/cat-` = foto de categoría: se muestra como banner, no como miniatura.
- Los recortes se ajustan en `scripts/recortes.json`; evitar rótulos y marcas visibles en las fotos.
