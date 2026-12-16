# Carta digital · Cafetería Río Martil

Carta estática (HTML + CSS + JS vanilla, sin build) que se abre desde un QR en las mesas.
URL final: https://cafeteriariomartil.github.io/

## Editar la carta
Todo sale de `data/carta.json`. Para cambiar un precio, marcar algo como agotado (`"disponible": false`) o añadir una etiqueta, edita solo ese archivo. Las secciones del menú de navegación están en `data/secciones.json`.

```
npm install              # una vez (solo herramientas de desarrollo)
npm run validar          # comprueba que carta.json cumple el esquema
npm run serve            # http://localhost:8123/
npm test                 # tests de Playwright (+ capturas en /screenshots)
npm run lighthouse       # Lighthouse móvil
npm run qr               # regenera print/qr-rio-martil.{svg,png}, la tarjeta A6 y la hoja de imprenta
```

## Fotos
`.venv/bin/python scripts/extraer-fotos.py` recorta las fotos de `carta-original/*.pdf` según `scripts/recortes.json` y rellena `img` en el JSON.

## Despliegue
Cada push a `main` ejecuta `.github/workflows/pages.yml`: valida `carta.json` y publica solo `index.html`, `css`, `js`, `data` e `img`.
