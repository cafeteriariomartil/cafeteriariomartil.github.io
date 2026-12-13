# BACKLOG — Carta digital QR, Cafetería Río Martil

Plan aprobado el 2026-12-13. Cada tarea termina con la skill `verificar`.

## Decisiones tomadas
- `data/carta.json` es la fuente de verdad (copiado tal cual de `~/Downloads/carta.json`): 24 categorías, 134 productos. No se cambian nombres ni precios.
- Extracción de PDFs con PyMuPDF (no hay `pdftoppm`).
- TikTok: sin enlace todavía, `info.tiktok` queda vacío y se oculta. Instagram: https://instagram.com/cafeteria_martil
- `milkshakes` (1 producto, 4,90 €, 8 sabores en `opciones`) y `cap-salon` (1 producto, etiqueta "Novedad") son así a propósito.
- Skills de diseño: copiadas de `~/xbuyer-web/.claude/skills` (`design-taste-frontend`, `impeccable`, `emil-design-eng`). Scroll Craft no está en el Mac.
- Skill de Emil elegida: ver "Diseño" más abajo.

## Agrupación (5 secciones)
| Sección | Categorías |
|---|---|
| Desayunos y croissants | desayunos-marroquies, desayunos-internacionales, bocadillos, croissants-salados, croissants-dulces, tortillas, saludables |
| Dulces | pastella, crepes, gofres, pancakes, pasteleria |
| Bebidas | cafes, tes, zumos, smoothies, especial-casa |
| Helados y batidos | helados, copas, milkshakes |
| Comidas | hamburguesas-tacos, nuggets, pizza, cap-salon |

## Tareas
### Entorno
- [x] 1. `git init`, `.gitignore`, carpetas, copiar `carta.json`, primer commit.
- [x] 2. `package.json` (devDeps: Playwright, generador de QR, Lighthouse) + `npx playwright install chromium`.
- [x] 3. `.venv` con PyMuPDF y Pillow + `requirements.txt`.
- [x] 4. `CLAUDE.md`, `BACKLOG.md`, `SNAPSHOT.md`; comando de servidor local.
- [x] 5. `scripts/validar-carta.mjs` + hook PostToolUse sobre `data/carta.json`.
- [x] 6. `tests/carta.spec.js` (consola limpia, 24 categorías, 134 productos, capturas 375/1280 px) + hook Stop.
- [x] 7. Hooks PreToolUse (push a main pide confirmación) y SessionStart `compact`.
- [x] 8. Skill `verificar` (`SKILL.md` + `check.sh`); comprobar hooks con `/hooks`.
### Imágenes
- [x] 9. Renderizar páginas de los PDFs a `/screenshots` y localizar fotos.
- [x] 10. `scripts/recortes.json` + `scripts/extraer-fotos.py`, primera mitad de categorías; rellenar `img`.
- [x] 11. Resto de categorías; foto de categoría donde no haya foto individual.
- [x] 12. Optimizar a `.webp` ≤150 KB; test que lo compruebe.
### Web
- [x] 13. Tokens de diseño desde el PDF (pergamino, marrón, dorado, serif en mayúsculas, logo script, ornamentos).
- [x] 14. Portada + `info` condicional.
- [x] 15. Render de categorías y productos (`desde`, `opciones`, `extras`, `etiquetas`, Agotado, `nombre_ca`, precio `4,50 €`).
- [x] 16. Navegación fija de 5 secciones, scroll suave, sección activa.
- [x] 17. Buscador por nombre.
- [x] 18. Estructura y leyenda de alérgenos (vacía).
- [x] 19. Animaciones discretas + `prefers-reduced-motion`.
- [x] 20. Lighthouse móvil ≥95 Performance y Accessibility.
### QR y despliegue
- [x] 21. `scripts/qr.js` (SVG + PNG) y plantilla A6 en `/print`.
- [x] 22. Preparar Pages (`.nojekyll`, README) y lista de pasos para Adam.
- [x] 23. Segunda opinión de subagente sin contexto (móvil y ordenador).

## Pendiente de pedir / decidir
- [ ] Alérgenos: pedir al local la lista por producto (los campos `alergenos` están vacíos).
- [ ] TikTok: falta el enlace real.
- [ ] `direccion`, `telefono`, `whatsapp`, `horario`: vacíos en `info`, pedir al local.
- [ ] Scroll Craft: no encontrado en el Mac; Adam pasará las URLs si lo quiere usar.

## Diseño
- Solo existe una skill de Emil en el Mac (`emil-design-eng`); es la que uso. Razones: (1) curvas `ease-out` propias y animaciones solo en lo que no se repite mil veces (botones `:active` con `scale(.97)`, cambio de color de la píldora activa); (2) nada de animar al buscar ni al hacer scroll (uso frecuente); (3) `prefers-reduced-motion`. Del criterio de Impeccable uso el modo "Operate/Read": restricción y legibilidad por encima del efecto. No ejecuté el binario `impeccable` (descarga código al primer uso).
- Taste: pergamino/chocolate/dorado tomados del PDF impreso; tipografías locales (Playfair Display 700 títulos, Lora texto, Lobster para el logo en script) para no depender de Google Fonts (rendimiento y privacidad).
- Sin animación de aparición al hacer scroll: rompía las capturas full page y no aporta en una carta que se consulta rápido.

## Decisiones nocturnas
- Hook Stop (`.claude/hooks/stop-tests.sh`): mientras no exista `index.html` solo avisa y sale con 0; desde que exista, bloquea (exit 2) si falla validar-carta o Playwright.
- Hook PreToolUse (`.claude/hooks/pre-bash.sh` → `pre-bash.py`): pide confirmación (`permissionDecision: ask`) si algún segmento de la cadena (separado por `&&`, `||`, `;`, `|`, `&`, saltos de línea; solo fuera de comillas) es un `git push` a main/master o estando en main. `echo "git push"` o mensajes de commit no saltan. Cubierto por `tests/hook-pre-bash.spec.js` (20 casos). No se ha hecho push.
- Puerto 8123 (el 8080 lo ocupa otro proceso).
- `/hooks` no se puede ejecutar de forma autónoma: Adam debe abrir `/hooks` y confirmar que aparecen los 4 hooks (están en `.claude/settings.json`; probados a mano con scripts).

- Fotos: las páginas del PDF son una sola imagen (~1086 px de ancho), así que cada recorte es de resolución limitada (máx. ~720 px de lado, webp ≤150 KB). `scripts/recortes.json` tiene las cajas; `scripts/extraer-fotos.py` regenera `/img` y los `img` del JSON.
- Productos sin foto propia (usan la foto de su categoría): bocadillos (usa la del desayuno francés), tortillas, pastella, saludables, crepes, gofres, cafés, tés, zumos, smoothies, hamburguesas-tacos, nuggets (usa las patatas con salsas), pizza, cap-salón, milkshakes, bolas de helado, panes. Anotado también como mejora futura: pedir fotos reales de estos productos.
- Cafés: la carta impresa tiene 3 óvalos; solo uso el primero (café) para los cafés y el tercero (té) para los tés.

- Servidor local: `scripts/servidor.mjs` (Node, sin dependencias) en vez de `python -m http.server`, que con la cola de 5 conexiones daba `ERR_SOCKET_NOT_CONNECTED` intermitente en los tests.
- `info.tiktok` puesto a `""` en carta.json (decisión de Adam).
- Las secciones se definen en `data/secciones.json`; categorías no listadas caen en una sección "Más".
- Transcripción: en la carta impresa pone "Crép Nutella", "Gofre Plàtan i Nutella", etc.; el JSON tiene `nombre_ca` sin algunos acentos catalanes (p. ej. "Crep Nutella"). No lo toqué (carta.json es fuente de verdad): revisar con el local.

- Despliegue: workflow `.github/workflows/pages.yml` (Pages con GitHub Actions) que publica solo la web y valida el JSON antes. Así no se publican `carta-original/` (53 MB de PDF), `.claude/` ni `print/`. Requiere que Adam ponga Settings → Pages → Source = "GitHub Actions" (ver ENTREGA.md).
- `carta-original/Menu_Cafeteria_Martil_sin_margenes.pdf` pesa 53 MB: GitHub avisa por encima de 50 MB (el límite duro es 100 MB). El push funciona; si molesta, mover los PDFs a Releases o a Git LFS.

- Revisión del subagente (tarea 23): corregido banner por categoría en vez de miniaturas repetidas, recortes sin rótulos/marcas, búsqueda por categoría/descripción/opciones, hash a sección tras pintar, barra opaca, toques de 44 px, scroll a resultados. Después, a petición de Adam: barra fija compacta en móvil y borrada la descripción duplicada de Cuscús. No corregido: foto de Cap Salón (baja resolución, única disponible).

- Barra fija móvil: al bajar (barra ya pegada arriba) pasa a una sola fila de secciones (~50 px = 6 % de 812 px) con una lupa que abre el buscador; vuelve a su tamaño con scroll ≤4 px (arriba del todo). Transiciones de 180 ms desactivadas por `prefers-reduced-motion`. Si el buscador tiene texto, se queda visible. En escritorio no cambia.
- `data/carta.json`: Cuscús sin `descripcion` (solo etiqueta "Solo viernes"), por petición de Adam.

## Bugs / ideas futuras
- Pedir al local fotos propias de bocadillos, crepes, gofres, cafés, zumos y smoothies para sustituir las fotos de categoría.
_(vacío)_

>RESUME HERE
Tareas 1-23 hechas y los 3 arreglos posteriores (hook pre-bash con parser de cadenas, Cuscús sin descripción, barra compacta en móvil). 40 tests Playwright OK; Lighthouse móvil 100/100/100/100. `ENTREGA.md` actualizado.
Siguiente (cuando Adam vuelva): abrir `/hooks` y confirmar los 4 hooks; seguir los pasos de ENTREGA.md para publicar; rellenar TikTok/dirección/horario/alérgenos cuando el local los dé.
