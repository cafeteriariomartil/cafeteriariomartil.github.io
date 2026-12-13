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
- [ ] 9. Renderizar páginas de los PDFs a `/screenshots` y localizar fotos.
- [ ] 10. `scripts/recortes.json` + `scripts/extraer-fotos.py`, primera mitad de categorías; rellenar `img`.
- [ ] 11. Resto de categorías; foto de categoría donde no haya foto individual.
- [ ] 12. Optimizar a `.webp` ≤150 KB; test que lo compruebe.
### Web
- [ ] 13. Tokens de diseño desde el PDF (pergamino, marrón, dorado, serif en mayúsculas, logo script, ornamentos).
- [ ] 14. Portada + `info` condicional.
- [ ] 15. Render de categorías y productos (`desde`, `opciones`, `extras`, `etiquetas`, Agotado, `nombre_ca`, precio `4,50 €`).
- [ ] 16. Navegación fija de 5 secciones, scroll suave, sección activa.
- [ ] 17. Buscador por nombre.
- [ ] 18. Estructura y leyenda de alérgenos (vacía).
- [ ] 19. Animaciones discretas + `prefers-reduced-motion`.
- [ ] 20. Lighthouse móvil ≥95 Performance y Accessibility.
### QR y despliegue
- [ ] 21. `scripts/qr.js` (SVG + PNG) y plantilla A6 en `/print`.
- [ ] 22. Preparar Pages (`.nojekyll`, README) y lista de pasos para Adam.
- [ ] 23. Segunda opinión de subagente sin contexto (móvil y ordenador).

## Pendiente de pedir / decidir
- [ ] Alérgenos: pedir al local la lista por producto (los campos `alergenos` están vacíos).
- [ ] TikTok: falta el enlace real.
- [ ] `direccion`, `telefono`, `whatsapp`, `horario`: vacíos en `info`, pedir al local.
- [ ] Scroll Craft: no encontrado en el Mac; Adam pasará las URLs si lo quiere usar.

## Diseño
Elección de la skill de Emil: _(pendiente de estudiar en la tarea 13)_.

## Decisiones nocturnas
- Hook Stop (`.claude/hooks/stop-tests.sh`): mientras no exista `index.html` solo avisa y sale con 0; desde que exista, bloquea (exit 2) si falla validar-carta o Playwright.
- Hook PreToolUse: `git push` a main/master (o estando en main) devuelve `permissionDecision: ask`. De noche no se hace push.
- Puerto 8123 (el 8080 lo ocupa otro proceso).
- `/hooks` no se puede ejecutar de forma autónoma: Adam debe abrir `/hooks` y confirmar que aparecen los 4 hooks (están en `.claude/settings.json`; probados a mano con scripts).

## Bugs / ideas futuras
_(vacío)_

>RESUME HERE
Paso 1 hecho (tareas 1-4). Siguiente: tarea 5 (`scripts/validar-carta.mjs` + hook PostToolUse), luego 6, 7, 8.
Nota: el puerto 8080 lo ocupa otro proceso de Adam; este proyecto usa 8123.
