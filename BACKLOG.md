# BACKLOG — Carta digital QR, Cafetería Río Martil

Plan aprobado el 2026-12-13. Cada tarea termina con la skill `verificar`.

## Decisiones tomadas
- `data/carta.json` es la fuente de verdad (copiado tal cual de `~/Downloads/carta.json`): 24 categorías, 134 productos (125 desde 2026-12-22: el dueño quitó 9). No se cambian nombres ni precios.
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

## Tareas 2026-12-16 (fotos reales y QR de imprenta)
- [x] 24. Identificar las 30 fotos del local (`fotos-local/identificacion.csv`, `fotos-local/revisar.html`): 9 alta, 13 media, 8 baja. Solo las de alta se usan.
- [x] 25. Editar las 9 de alta con la skill `editar-fotos` (preset comida, 4:3). 6 a la primera ronda (variante A); pollo-y-mostaza, milhojas y croque-monsieur salían azuladas (gray-world con mesa de madera) y se arreglaron con `balance_blancos: 0`. Ninguna descartada. Master en `~/Fotos-clientes/rio-martil/editadas/`, ajustes en `~/Fotos-clientes/rio-martil/ajustes.json`.
- [x] 26. `img` de carta.json con las 9 fotos reales + `scripts/fotos-reales.json` (que `extraer-fotos.py` respeta). Fotos de categoría `cat-*` de gofres, tortillas, croissants-salados, croissants-dulces, desayunos-marroquies y pasteleria sustituidas por la foto real.
- [x] 27. QR con corrección H, `tarjeta-mesa-A6.pdf`, `hoja-A4-imprenta.pdf` (4×A6, 3 mm sangrado, marcas de corte; ver nota abajo), `scripts/leer-qr.js` (jsQR): decodifica la URL exacta en PNG, SVG, PDF A6 y los 4 QR de la hoja.
- [x] 28. Push a main (74b1cbd) y comprobación en producción con Playwright a 375 px: las 9 fotos nuevas cargan, 0 imágenes rotas, 0 errores de consola, `noindex` presente.

## Decisiones 2026-12-16
- `index.html` NO tenía `<meta name="robots" content="noindex">` aunque se pidió «mantenerlo»; lo añadí. Consecuencia: Lighthouse SEO baja a 63 (`is-crawlable`); Performance 100, Accesibilidad 100. Meta quitado el 2026-12-20 (entrega final): SEO 100.
- La hoja de imprenta no cabe en A4 con sangrado + marcas: 2×2 A6 con 3 mm de sangrado y marcas necesita 240 × 326 mm. El PDF tiene ese tamaño (imprimir en SRA3/A3). Anotado en ENTREGA.md.
- `fotos-local/` añadido a `.gitignore` (30 fotos originales, el repo es público).
- Fotos dudosas (media/baja) sin usar hasta que Adam confirme en `fotos-local/revisar.html`.

## (Obsoleto desde el cambio a huecos) Productos sin foto real — ver `data/huecos-foto.json`
- **desayunos-marroquies** (4/6): Desayuno Especial de Casa, Desayuno Bladi, Tajine Baysar, Desayuno Fasi
- **desayunos-internacionales** (5/5): Desayuno Español, Desayuno Francés, Desayuno Belga, Desayuno Turco, Desayuno Noruego
- **bocadillos** (3/3): Bocadillo de atún, Bocadillo de pavo y queso, Bocadillo de queso y huevo
- **croissants-salados** (5/8): Atún y Aguacate, Croque Monsieur, Pavo y Queso, Salmón y Huevas de Salmón, Pollo BBQ
- **croissants-dulces** (7/8): Fresa y Crema, Chocolate y Avellanas, Pistacho, Oreo, Frutos Rojos y Almendras, Arándanos, Kinder
- **tortillas** (4/5): Tortilla francesa, Tortilla de atún, Tortilla de pavo, Croque Madame
- **pastella** (4/4): Pastella marisco / pollo, Briwat, Dulces árabes, Baklawa
- **saludables** (8/8): Yogur con granola y frutas, Avena con frutas y miel, Panqueques de avena y plátano, Ensalada de frutas, Wraps de pavo y aguacate, Bagel de chocolate y plátano, Bagel de salmón ahumado y queso crema y brotes, Bagel de queso, pavo y huevo
- **crepes** (9/9): Crepe Nutella, Crepe Plátano y Nutella, Crepe Fresa y Nutella, Crepe Plátano, Fresa y Nutella, Crepe Kinder Bueno, Crepe Chocolate, Crepe Dulce de Leche, Crepe de Lotus, Crepe Relleno con Helado
- **gofres** (5/6): Gofre Nutella, Gofre Plátano y Nutella, Gofre Fresa y Nutella, Gofre con Helado, Gofre Nata y Chocolate
- **pancakes** (5/5): Pancake Nutella, Pancake Miel y Almendras, Pancake con Helado, Pancake Fresa y Plátano, Pancakes Clásicos
- **pasteleria** (4/5): Cheesecake, Pasteles a elegir, Medio polo, Bollería
- **cafes** (11/11): Espresso, Doble espresso, Americano, Cortado, Café con leche, Cappuccino, Latte macchiato, Café bombón, Affogato, Café frappé, Café con leche vegetal o sin lactosa
- **tes** (4/4): Té moruno, Té americano, Infusiones a elegir, Matcha latte
- **zumos** (11/11): Zumo de naranja natural, Aguacate, Frambuesa, Mango, Papaya, Piña, Leche y almendras, Panaché, Fresa y plátano, Fresa, Plátano y manzana
- **smoothies** (4/4): Smoothie de plátano y fresa, Smoothie de mango y coco, Smoothie de aguacate, miel y almendras, Smoothie de dátil y leche
- **especial-casa** (5/5): Aguacate, banana y pistacho, Aguacate, almendras y miel, Aguacate, mango y anacardos, Zaazaa pequeño, Zaazaa grande
- **copas** (8/8): Copa Mango, Copa Menta Chips, Copa Brownie, Banana Split, Copa Tropical, Copa Speculoos, Copa Dubái, Copa Frutos Rojos
- **milkshakes** (1/1): Milkshake
- **helados** (3/3): Cookie con helado, La berlina con helado, Bola de helado
- **hamburguesas-tacos** (5/5): Hamburguesa de pollo, Hamburguesa de ternera, Taco de pollo, Taco de ternera, Taco mixto
- **nuggets** (5/5): Nuggets de pollo, Fingers de pollo, Cuscús, Panini de atún, Panini de pollo / carne picada
- **pizza** (4/4): Pizza margarita, Pizza de atún, Pizza carne picada, Pizza marisco
- **cap-salon** (1/1): Cap Salón

## Cambio de enfoque 2026-12-16: fotos por huecos
- [x] 29. Huecos de foto contados desde los PDFs (`data/huecos-foto.json`): **14 principales + 53 de producto = 67, no 68** (cerrado el 2026-12-20: el 68 era `principal-bocadillos`, ver abajo). Diferencia de 1 con lo pedido: no inventé un hueco. Principales: milkshakes, pastella, tortillas, saludables, cafés ×2 (dos óvalos), tés, crepes, gofres, zumos+smoothies (misma foto), hamburguesas-tacos, pizza, cap salón, bolas de helado (rejilla de 10; la cuento como 1). Productos: marroquíes 6, internacionales 5, croissants dulces 8, salados 8, pancakes 5, pastelería 5, copas 8, cookie con helado, la berlina, especial de casa 5, cuscús = 53. Posibles causas de la diferencia (a decidir con Adam): la rejilla de bolas (1 foto o varias), el cuscús (producto o foto de «Nuggets & más»), o un hueco que Adam cuente y yo no vea. Páginas sin fotos: portada (p.1); p.3 (obsoleta, croissants viejos) ignorada.
- [x] 30. `carta.json`: foto principal en `img` de la categoría (`img_extra` en cafés), solo 53 productos con `img`; el resto sin campo `img`. Render (banners por categoría, miniatura solo si hay `img`), `validar-carta.mjs` (esquema + coherencia con huecos + existencia de ficheros) y tests (43) adaptados. `scripts/fotos-reales.json` eliminado (fusionado en los huecos). `extraer-fotos.py` ahora parte de los huecos y borra imágenes sin hueco.
- [x] 31. Las 9 fotos publicadas recolocadas: 7 en hueco de producto (Lotus, Huevo y Queso, Pavo y Huevo, Pollo y Mostaza, Chamali, Maghribi, Milhojas) y 2 en hueco principal (gofres ← Gofre Plátano y Fresa; tortillas ← Croque Monsieur). Esos dos productos ya no llevan miniatura (tienen banner de categoría).
- [x] 32. `fotos-local/revisar.html` rehecho por huecos (30 fotos, 2–3 candidatos + desplegable de 67 + «No usar», aviso de hueco repetido, contador y lista de vacíos, «Copiar resultado» → `{archivo: hueco_id | "no-usar"}`).
- Cambia el comportamiento visible: bocadillos, tortillas (salvo banner), saludables, crepes, cafés, zumos… dejan de mostrar la foto de categoría en cada producto; las categorías sin hueco (marroquíes, internacionales, bocadillos, croissants, pancakes, pastelería, copas, especial de casa, nuggets) no llevan banner.
- Tests tocados a propósito (el aviso de `verificar` por expects eliminados es esto): `cafes .banner` pasa de 1 a 2 (dos óvalos) y `rutas.has('') === false` se sustituye por comprobar que solo hay `img` en los huecos (más tests nuevos). Ningún test debilitado.
- No hecho (pedido: sin push): subir estos cambios a `main`.

- [x] 33. Resultado de `revisar.html` aplicado (2026-12-16): 15 fotos nuevas editadas con `editar-fotos` (preset comida; sin quemadas ni dominantes) y asignadas a su hueco → **23 de 67 huecos con foto real**. Cambios sobre lo publicado: `f9bd4053` pasa de Pavo y Huevo a **Pavo y Queso**, y `62bff760` ocupa Pavo y Huevo. 5 fotos verticales (frutos rojos, zaazaa grande y pequeño, copa Dubái, aguacate-mango-anacardos) a 3:4 en vez de 4:3 porque a 4:3 cortaban el vaso. `ajustes.json` en `~/Fotos-clientes/rio-martil/`.
- Sin usar: `00509504`, `19ccb3cc`, `a8ae6fe0`, `c0b0841c` (marcadas «no usar») y `e883f04a`, `7da986fe`, `d85627b9` (sin decidir en el JSON).
- Avisos: las fotos de banner `cat-crepes` y `cat-helados-bolas` son verticales; el banner 16:9 muestra solo la franja central. `cat-pastella` es la bandeja de baklawa y dulces árabes (no briwat/pastela de marisco). La foto asignada a Zaazaa pequeño (`89c0c319`) es la copa de nata, fresa y plátano.

- [x] 34. Correcciones previas al push: `89c0c319` (copa de nata, fresa y plátano) fuera de Zaazaa pequeño (vuelve al recorte del PDF) y puesta en **Copa Banana Split** (encaja: nata, fresa y plátano; no se ve helado de tres sabores, así que es un encaje aproximado). La foto de baklawa/dulces árabes ya era solo la foto principal de «Pastella y dulces árabes» (ningún producto lleva `img`). Banners de crepes y helados re-editados a 3:4 y mostrados enteros: nuevo campo opcional `img_vertical` en la categoría (viene de `vertical: true` en el hueco); revisado a 375 px. Un primer intento con detección al cargar la imagen provocaba saltos de layout y rompía el test de navegación; ahora el tamaño se conoce de antemano. 24 de 67 huecos con foto real.

## Tareas 2026-12-16 (noche): página /qr y encuadre por caja de comida
- Hecho: página `/qr` (`qr/index.html`, generada por `npm run qr`, noindex, sin enlace desde la carta, descargas PNG/SVG/PDF) y `tests/qr.spec.js` (decodifica la URL exacta).
- Hecho: `data/foco-fotos.json` con la caja de la comida de las 23 fotos reales; recortadas de nuevo con `editar-fotos` (foco = centro de la caja, zoom para ~60–75 %); `img_ratio` e `img_pos` en `carta.json` (los escribe `extraer-fotos.py`); banner y miniatura con la proporción del recorte, así no se corta la comida; `img_vertical` eliminado. `fotos-local/foco.html` para revisar.
- Fotos donde la comida ocupa más del 75 % o no se puede centrar porque no hay más imagen alrededor (marcadas con ⚠ en la nota de `foco-fotos.json`): Desayuno Turco, Pasteles a elegir, Bollería, Chamali, Maghribi, Pollo BBQ, Pollo y Mostaza.
- Test sustituido (tests/funciones.spec.js, «fotos solo en los huecos…»): antes comprobaba que solo crepes y helados tenían `.banner.vertical` y `height=640` (`expect(verticales.sort()).toEqual(['crepes','helados'])` y el `toHaveAttribute('height','640')`). Ahora comprueba que todo `.banner` y `.foto` se muestra con la proporción de su recorte (`img_ratio`, tolerancia 0,05, imágenes cargadas). Cubre lo mismo (las verticales siguen 3:4) y más: todas las categorías y productos con foto, banners y miniaturas, no solo dos categorías; `img_vertical` ya no existe. `verificar` tolera solo esas dos líneas exactas (`.claude/skills/verificar/sustituciones.txt`); el resto de expects eliminados sigue marcando FALLOS.
- Nota: son 23 huecos con foto real (no 24 como decía el resumen anterior).

## Datos del local 2026-12-16
- Hecho: `info.direccion` "Plaça Constitució, 5, 08191 Rubí, Barcelona" con enlace a Google Maps (nuevo campo opcional `info.maps`, validado como URL https; si está vacío la dirección sale como texto) e `info.telefono` "617 05 60 41" (enlace `tel:+34617056041`; la web añade +34 si el número no lleva prefijo). Comprobado a 375 y 320 px: sin desbordes.
- Pendiente: `info.whatsapp` vacío hasta que Adam confirme que ese número tiene WhatsApp.
- Pendiente: `info.tiktok` vacío. El enlace que se tiene es una página de búsqueda de TikTok, no el perfil: pedir el @ a los dueños.
- Pendiente: `info.horario` vacío.
- Test: el de «Instagram visible, TikTok y datos vacíos ocultos» ahora mockea una carta con los datos vacíos (mismos expects) y hay un test nuevo para teléfono y dirección reales.

## QR: sin URL en la tarjeta y URL centralizada 2026-12-16
- Hecho: la tarjeta A6 y la hoja de imprenta solo llevan logo, QR y «Escanea para ver la carta» (sin URL en texto); `/qr` conserva la URL en texto.
- Hecho: la URL está solo en `config/url.json`; la leen `scripts/qr.js` (QR, `/qr`, PDFs), `scripts/leer-qr.js` y `tests/qr.spec.js`. Cambiarla + `npm run qr` regenera todo (probado con una URL de prueba y restaurado).
- Hecho: `npm run qr:comprobar` (`scripts/comprobar-qr.js`, `scripts/pdf-a-png.py`) decodifica el QR de 14 sitios con la URL actual (PNG, SVG, tarjeta PNG y PDF, 4 tarjetas de la hoja en PNG y PDF) y comprueba que los PDF no llevan la URL escrita. Las 14 comprobaciones dan OK.
- Hecho: ENTREGA.md documenta el comando y los pasos para conectar un dominio propio (CNAME/A en el DNS, Custom domain en Settings → Pages, HTTPS) y el aviso de que github.io redirige al dominio.
- Sin imprimir nada todavía.

## Pages: despliegue desde rama 2026-12-16
- Comprobado con `gh api …/pages`: `build_type: "legacy"`, fuente `main` `/` (no GitHub Actions como decía ENTREGA.md). Además corre el workflow `Publicar carta`. El sitio en producción sirve hoy todo el repo (200 en `scripts/qr.js`, `tests/qr.spec.js`, `print/*`, `data/huecos-foto.json`, `config/url.json`, `carta-original/…pdf` de 53 MB); `.md` y `.github/` dan 404. El repo ya es público, así que no es una fuga nueva, pero no es lo que el workflow pretendía.
- Decisión pendiente de Adam: cambiar Settings → Pages → Source a «GitHub Actions» (o `gh api -X PUT repos/cafeteriariomartil/cafeteriariomartil.github.io/pages -f build_type=workflow`). No se ha tocado.
- ENTREGA.md: dominio propio documentado para el caso actual (rama: Settings crea un commit con `CNAME` en `main` → `git pull` antes del siguiente push) y para el caso Actions (no hace falta `CNAME`).

- Hecho 2026-12-16: Pages pasado a GitHub Actions (`gh api -X PUT …/pages -f build_type=workflow` → `build_type: "workflow"`). Workflow `Publicar carta` ajustado: publica solo `index.html css js img qr` + `data/carta.json` + `data/secciones.json` (lo único que carga `js/app.js`; favicon en `img/`); un paso nuevo falla si se cuela `scripts/ tests/ print/ carta-original/ config/ fotos-local/ entrega/` o los `.md`, o si falta algo necesario. ENTREGA.md: ahora aplica el caso Actions (sin `CNAME` ni `git pull`); el de rama queda como nota.

## Fotos: asignación manual (asignar.html) 2026-12-20
- Hecho: `scripts/asignar-html.py` → `fotos-local/asignar.html` (buscador de huecos, aviso de duplicados, contador X/67, huecos vacíos, progreso en localStorage, «Copiar resultado»). Adam lo rellenó y pasó el JSON.
- Hecho: `5cc34795` (Pollo y Mostaza) girada 90° horario desde el original, re-editada (aspecto original, zoom 1) y su caja recalculada. Ninguna otra foto (publicadas ni nuevas) está girada ni lleva EXIF de orientación (revisado en hoja de contacto de las 44 de `fotos-local/`).
- Hecho: 13 fotos nuevas editadas (editar-fotos, preset comida) y colocadas, con su caja en `foco-fotos.json`; 5 publicadas movidas de hueco (Maghribi→Bladi, Pavo y Huevo→Desayuno Francés, Copa Frutos Rojos→Zaazaa grande, Zaazaa grande→Copa Tropical, Banana Split→Zaazaa pequeño); quitadas 3 (`140c0d49` y `65118a63`, sustituidas por fotos nuevas en banner de crepes y de zumos, y `87ba3dbb` Copa Dubái).
- Huecos liberados (vuelven al recorte del PDF): Banana Split, Copa Dubái, Copa Frutos Rojos, Pavo y Huevo, Desayuno Maghribi.
- Resultado: 33/67 huecos con foto real (23 antes). Sin asignar a propósito: `PHOTO-2026-12-19-19-05-47 2.jpg` (omelette con tostadas y ensalada).
- Verificación: `npm test` 50/50, `npm run validar` OK, Lighthouse móvil Performance 100 / Accesibilidad 100 (SEO 63 por `noindex`), capturas a 375 px de las categorías afectadas.
- Avisos de encuadre (`⚠` en `foco-fotos.json`): varias fotos ocupan >75 % del encuadre porque la comida llena la foto (Fasi, Belga, Berlina…); la de Cap Salón y la de Especial de la Casa usan aspecto `original` para no cortar la comida.

## Entrega final: dominio propio 2026-12-20
- `gh api …/pages`: `cname: cafeteriariomartil.com`, `build_type: workflow`, `protected_domain_state: verified`, **`https_enforced: false`** (aviso a Adam: marcar «Enforce HTTPS» en Settings → Pages).
- Hecho: `config/url.json` = `https://cafeteriariomartil.com/`; `npm run qr` regenerado; `npm run qr:comprobar` OK (12 QR + 2 comprobaciones de texto).
- Hecho: quitado `<meta name="robots" content="noindex">` de `index.html` (`/qr` lo conserva).
- Verificación local: tests 50/50, validar OK, Lighthouse móvil Performance 100 / Accesibilidad 100 / Best practices 100 / SEO 100.

## Producción tras el push 2026-12-20 (ea0e7a2)
- Workflow `Publicar carta` OK. Por http en cafeteriariomartil.com: carta 200 sin `noindex`, `/qr/` y las 4 descargas 200, `scripts/qr.js` y `tests/qr.spec.js` 404, foto nueva 200. `http://cafeteriariomartil.github.io/` da 301 a `http://cafeteriariomartil.com/`.
- **Falla HTTPS:** `https://cafeteriariomartil.com` da «no alternative certificate subject name» (`https_certificate: null`, `https_enforced: false`): GitHub aún no ha emitido el certificado. El DNS del apex es correcto (4 IP de Pages) y el CAA permite letsencrypt.
- **Falla `www`:** `www.cafeteriariomartil.com` no resuelve (sin registro DNS; probado con 8.8.8.8 y 1.1.1.1). Falta el CNAME `www` → `cafeteriariomartil.github.io`.
- Sin comprobar aún por falta de HTTPS: https en los tres dominios y que el QR de `/qr` decodifica la URL nueva desde producción.

## Fotos: pizza, cheesecake de pistacho y bocadillos 2026-12-20
- Hecho: 3 fotos nuevas editadas (editar-fotos, preset comida) con su caja en `foco-fotos.json`: `principal-pizza` (4:3, ocupa 100 % porque la pizza llena la altura), `producto-pasteleria-cheesecake` (3:4 por ser vertical, 70 %) y el nuevo `principal-bocadillos` (aspecto `original`, 72 %: en 4:3 la comida ocupaba el 96 %).
- Hecho: **hueco 68 cerrado**: `principal-bocadillos` (tipo principal, categoría bocadillos, sin hueco en el PDF) creado en `huecos-foto.json` con la foto del bocadillo de atún; ahora 15 principales + 53 de producto = 68. Test `imagenes.spec.js` actualizado a 15 (justificado en `sustituciones.txt`); `asignar-html.py` espera 68.
- Resultado: **36/68 huecos con foto real** (33/67 antes).

## Logo, cheesecake de frutos rojos y pancakes 2026-12-20
- Hecho: `img/logo-rio-martil.png` (400 px, 33 KB) y `@2x` (800 px, 101 KB) con el fondo de cuadriculado quitado por saturación; `img/apple-touch-icon.png` (180 px sobre marrón). Cabecera de la carta con el logo de imagen (sin medallón ni «Cafetería · Tetería» aparte: el logo ya lo lleva). `favicon.svg` se mantiene: el logo no se lee a 32 px.
- (Aclarado después por Adam: el logo de imagen **sí** va en tarjeta, hoja y `/qr`; mi reversión fue una mala lectura, no un problema técnico.) Ver sección siguiente.
- Hecho: vector negro del logo original `print/logo-rio-martil-negro.svg` (`scripts/logo-vector.py`, potracer; 45 contornos, 49 KB).
- Hecho: `producto-pasteleria-cheesecake` con la foto de frutos rojos (3:4, 70 %); la de pistacho sale de la carta (el original sigue en `fotos-local/`). Nuevo hueco `principal-pancakes` (banner de Pancakes, 4:3, 70 %, «foto real sin hueco en el PDF»): 16 principales + 53 de producto = 69. Test `imagenes.spec.js` a 16 (justificado en `sustituciones.txt`).
- Resultado: **37/69 huecos con foto real**.

## Logo en tarjeta A6, hoja de imprenta y /qr 2026-12-20
- Hecho: `scripts/qr.js` usa `img/logo-rio-martil@2x.png` (tarjeta/hoja: 47 mm de ancho ≈ 367 ppp; `/qr`: 15 rem, 70 mm al imprimir) en lugar del logo tipográfico. `npm run qr` regenerado; `npm run qr:comprobar`: 14 OK. `tests/qr.spec.js` comprueba el `alt` y que la imagen cargó (justificado en `sustituciones.txt`). El QR no cambió.
- Push de cdb609d (logo en cabecera, fotos) hecho; workflow OK. Certificado HTTPS: `https_certificate.state = approved` (dominios `cafeteriariomartil.com` y `www`), `https_enforced` sigue `false`.

## 2026-12-22 · Foto de Pastella y botón de WhatsApp
- `principal-pastella` = `7fea463c…JPG` (bandejas de pastelas, briwats y pastella) en lugar de la baklawa `77fa9ab7…`. Original completo (sin personas), `carta_recortada`, sin refuerzo de color (ya viene saturada).
- `info.whatsapp` = 617 05 60 41 (cierra el pendiente): botón «WhatsApp …» con icono (Simple Icons, CC0) a `wa.me/34617056041`. Se quita el enlace `tel:`; `info.telefono` se conserva en el JSON sin mostrarse.
- Test de portada ajustado (justificado en `sustituciones.txt`).
- Aviso: Lighthouse marca `label-content-name-mismatch` (el nombre accesible pedido no contiene literalmente el texto visible); accesibilidad sigue en 100.
- Aviso de `npm run fotos`: `croissants-salados-pollo-y-mostaza.jpg` usa una copia distinta del original (ya pasaba; imagen sin cambios).

>RESUME HERE
Pendiente: Adam crea el CNAME `www` y espera/fuerza el certificado (Settings → Pages: quitar y volver a poner el dominio) y marca «Enforce HTTPS». Luego repetir en producción: https en los tres dominios (redirigen a la carta), `/qr` carga y su QR decodifica la URL nueva, 4 descargas 200. Después: reimprimir tarjetas; que Adam asigne los 23 huecos con recorte del PDF (40 de 63 con foto real); decidir si el logo de imagen va también en la tarjeta/`/qr` (hoy no); @ de TikTok y horario.
**Repetir foto** (sin gente al fondo; el recorte para quitarla se come parte del plato o de la bebida):
- Desayuno Francés (parte de arriba del croissant).
- Pollo BBQ (parte de arriba del croissant).
- Bocadillos, foto principal (parte de arriba del pan).
- Cafés, foto principal (sin asa ni bordes del plato).
- Smoothies, foto principal (solo queda un vaso).
- Zaazaa pequeño (bordes de la fruta; foto muy estrecha).
Hecho 2026-12-22: fotos de la carta sin personas; Copa Tropical vuelve al recorte del PDF (decisión de Adam: de momento no se pide foto real; el recorte mide 144×108 px).
Hecho 2026-12-22: foto nueva de Bollería (resuelve su ⚠ de encuadre sin fondo) y foto real de Tés. La tetera refleja la silueta (sin cara) de quien hizo la foto.
Hecho 2026-12-22 (visor sin clientes): grandes recortadas a la comida, `npm run fotos`. Las fotos de la carta también quedaron sin personas.
Hecho 2026-12-22 (visor): tocar una foto la abre en grande (40 versiones en `img/grande/`). Pendiente: probar en un iPhone y un Android reales (pellizco, deslizar, «atrás»).
Hecho 2026-12-22 (cambios del dueño): 9 productos fuera (125 productos, 63 huecos); cheesecake de pistacho; zumos (naranja) y smoothies (batidos de fresa) con hueco propio; cafés solo con la foto real; Desayuno Noruego con foto real.
