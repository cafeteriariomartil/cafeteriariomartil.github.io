# Entrega · Carta digital Río Martil

Estado a 2026-12-20 (entrega final). La carta está en https://cafeteriariomartil.com/ (dominio propio; `www` y `cafeteriariomartil.github.io` redirigen a él). `index.html` ya no lleva `noindex`; solo la página `/qr` sigue con `noindex`.

## Resultado
- Web estática en `index.html` (HTML + CSS + JS vanilla, sin build). Todo el contenido sale de `data/carta.json` (24 categorías, 134 productos, sin tocar nombres ni precios) y `data/secciones.json` (5 secciones).
- Portada con el logo de imagen (`img/logo-rio-martil*.png`), lema e Instagram; navegación fija con sección activa; buscador (por nombre, categoría, descripción y opciones, sin tildes); chips, badges, "desde", notas de categoría, "Agotado"; leyenda de alérgenos preparada.
- 69 fotos `.webp` ≤150 KB, una por hueco (16 principales de categoría + 53 de producto; `principal-bocadillos` y `principal-pancakes` no están en el PDF), `data/huecos-foto.json`): 37 son fotos reales del local (retocadas con la skill `editar-fotos`) y el resto recortes de tus PDFs (`scripts/extraer-fotos.py` + `scripts/recortes.json`). Los productos sin hueco no llevan foto.
- QR e imprenta en `print/`: `qr-rio-martil.svg` y `.png` (2400 px, corrección de errores H), `tarjeta-mesa-A6.pdf` y `hoja-A4-imprenta.pdf` (ver «Instrucciones para la imprenta»). Se regeneran con `npm run qr`.

## Evidencia
| Comprobación | Resultado |
|---|---|
| `node scripts/validar-carta.mjs` | OK: 24 categorías, 134 productos |
| `npx playwright test` | 50 tests pasan (consola limpia, 24 categorías, 134 productos, 0 fotos rotas, buscador, nav, Agotado, info condicional, reduced-motion, sin desbordamiento horizontal, barra compacta en móvil con y sin reduced-motion, 20 casos del hook de `git push`) |
| Lighthouse móvil (`npm run lighthouse`) | Performance 100 · Accessibility 100 · Best practices 100 · SEO 100 sin `noindex` (LCP 0,8 s, CLS 0) |
| QR | `node scripts/leer-qr.js` (jsQR) decodifica exactamente la URL de `config/url.json` (ahora `https://cafeteriariomartil.com/`; `npm run qr:comprobar`: 12 QR decodificados + 2 comprobaciones de que los PDF no llevan la URL escrita) en el PNG, el SVG, la tarjeta A6 (PNG y PDF) y las 4 tarjetas de la hoja (PNG y PDF) |
| Revisión de un subagente sin contexto (móvil + escritorio) | 15 hallazgos; corregidos los de gravedad alta y la mayoría de media/baja (ver abajo) |

Capturas (en `entrega/`):
- Móvil 375 px: ![móvil](entrega/movil-375.png)
- Escritorio 1280 px: ![portada](entrega/escritorio-1280-portada.png) ![carta](entrega/escritorio-1280-carta.png)
- Barra compacta en móvil (50 px, 6 % de la pantalla): ![barra](entrega/movil-barra-compacta.png)

## Instrucciones para la imprenta
- **Tarjeta de mesa**: `print/tarjeta-mesa-A6.pdf`, A6 vertical (105 × 148 mm), sin sangrado. Para impresión casera o en copistería.
- **Hoja de imprenta**: `print/hoja-A4-imprenta.pdf`, 4 tarjetas A6 por hoja, con 3 mm de sangrado y marcas de corte. Es vectorial (texto y QR sin píxeles; el PNG de comprobación está a 300 ppp). Aviso: 4 A6 con sangrado y marcas **no caben en un A4** (hacen falta 240 × 326 mm), así que la hoja mide 240 × 326 mm y se imprime en SRA3 o A3. Si la imprenta pide A4 exacto, dile que imprima la tarjeta A6 suelta con sangrado propio, o pídeme una versión de 2 tarjetas.
- **Papel recomendado**: cartulina mate de 300–350 g (el laminado mate se limpia mejor en mesa). Evita el brillo: refleja y dificulta leer el QR.
- **Tamaño del QR**: no escalar por debajo de **3 × 3 cm** (en la tarjeta mide unos 5,6 × 5,6 cm con margen). No recortar la zona blanca alrededor del QR ni cambiar los colores (marrón oscuro sobre crema); con corrección de errores H aguanta arañazos y manchas pequeñas, pero no tamaños menores.
- **Antes de imprimir toda la tirada**: pide una prueba, imprime una y escanéala con dos móviles distintos.
- Archivos sueltos del QR (para otros usos): `print/qr-rio-martil.svg` (vectorial) y `print/qr-rio-martil.png`.
- La tarjeta lleva solo logo, QR y «Escanea para ver la carta» (sin la URL escrita). La URL en texto solo se ve en la página `/qr`.

## Cambiar la URL de la carta (dominio propio)
Ya hecho el 2026-12-20: `config/url.json` = `https://cafeteriariomartil.com/`, QR e imprenta regenerados. **Reimprime las tarjetas** si ya habías impreso alguna con la URL de github.io (siguen funcionando por la redirección mientras el dominio esté activo).
La URL vive en **un solo sitio**: `config/url.json` (`{"url": "https://…/"}`). La usan el QR, la página `/qr`, la tarjeta, la hoja de imprenta y las comprobaciones. Para cambiarla:
```
# 1. edita config/url.json (la URL termina en /)
npm run qr             # regenera print/*, qr/* (PNG, SVG, PDF, página /qr)
npm run qr:comprobar   # lee el QR de cada archivo y exige la URL nueva (PNG, SVG, tarjeta, las 4 tarjetas de la hoja)
```
Después haz commit y push (la web publica `/qr` con los archivos nuevos) y vuelve a imprimir: los QR ya impresos siguen apuntando a la URL antigua.

### Conectar un dominio propio a GitHub Pages
1. Compra el dominio (por ejemplo `cartariomartil.es`). Decide si la carta irá en un subdominio (`carta.tudominio.es`, lo más sencillo) o en el dominio raíz.
2. En el panel DNS del registrador:
   - **Subdominio** (`carta.tudominio.es`): un registro `CNAME` de `carta` a `cafeteriariomartil.github.io`.
   - **Dominio raíz** (`tudominio.es`): cuatro registros `A` a `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (y, si quieres IPv6, cuatro `AAAA` a `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`). Si quieres también `www`, añade un `CNAME` de `www` a `cafeteriariomartil.github.io`.
3. En el repo: Settings → Pages → **Custom domain** → escribe el dominio → Save. GitHub comprueba el DNS (puede tardar de minutos a unas horas).
   - **Caso que aplica ahora:** Pages despliega con **GitHub Actions** (`build_type: "workflow"`, cambiado el 2026-12-16). Con Actions **no se crea ningún commit ni archivo `CNAME`** y no hace falta: basta el ajuste Custom domain. Por tanto **no hay que hacer `git pull`** al poner el dominio.
   - Nota, solo si algún día vuelve a «Deploy from a branch» (`legacy`): guardar el dominio crearía un commit con un `CNAME` en la raíz de `main` (que debe quedarse en el repo) y habría que hacer `git pull` justo después, antes del siguiente commit o push, para no pisarlo. Además esa opción publicaría el repo entero (scripts, tests, print, carta-original…), por eso no se usa.
4. Cuando termine la comprobación, marca **Enforce HTTPS** (el certificado lo emite GitHub gratis).
5. Edita `config/url.json` con la URL nueva, ejecuta `npm run qr` y `npm run qr:comprobar`, haz commit y push.
6. Comprueba la carta y `/qr` en el dominio nuevo, y reimprime las tarjetas.

**Aviso:** al activar un dominio propio, la URL `https://cafeteriariomartil.github.io/` **redirige al dominio nuevo**. Por eso las tarjetas ya impresas con la URL de github.io seguirán funcionando mientras el dominio esté activo y pagado. Si el dominio caduca o se quita del ajuste de Pages, esa redirección deja de existir (el github.io vuelve a servir la carta directamente, pero un dominio caducado deja de abrir). Para no depender de la redirección, imprime las tarjetas nuevas con la URL del dominio.

## Lo que tienes que hacer tú (GitHub Pages)
1. Crea la organización gratuita `cafeteriariomartil` en GitHub.
2. En la organización, crea un repositorio **público** llamado `cafeteriariomartil.github.io`, vacío (sin README ni .gitignore). Público es necesario para Pages gratis.
3. En esta carpeta del proyecto:
   ```
   git remote add origin https://github.com/cafeteriariomartil/cafeteriariomartil.github.io.git
   git push -u origin main
   ```
   (El hook de este proyecto pedirá tu confirmación al hacer push a `main`.)
4. En el repo: Settings → Pages → Build and deployment → Source: **GitHub Actions**. (Ya está así: se comprobó con `gh api repos/cafeteriariomartil/cafeteriariomartil.github.io/pages` → `build_type: "workflow"`.)
5. Pestaña Actions: espera a que termine "Publicar carta" (valida `carta.json`, publica solo `index.html`, `css/`, `js/`, `img/`, `data/carta.json`, `data/secciones.json` y `qr/` con sus descargas, y falla si se cuela algo más como `scripts/`, `tests/`, `print/`, `carta-original/`, `config/` o `fotos-local/`).
6. Abre https://cafeteriariomartil.github.io/ en el móvil y comprueba. Después imprime `print/tarjeta-mesa-A6.pdf` y prueba el QR con otro móvil.
7. Si `carta-original/Menu_Cafeteria_Martil_sin_margenes.pdf` (53 MB) da aviso al hacer push: es solo un aviso (el límite duro es 100 MB). Si prefieres no subirlo, avísame y lo sacamos del repo.

Para cambiar la carta en el futuro: edita `data/carta.json`, haz commit y push; la web se republica sola.

## Pendientes para pedir al local
- **TikTok**: falta el enlace (`info.tiktok` está vacío y oculto). Cuando lo tengan, rellenar con el usuario o la URL.
- **Dirección, teléfono, WhatsApp y horario**: vacíos en `info`; se muestran solos al rellenarlos.
- **Alérgenos**: los 134 productos tienen `alergenos: []`. Pedir la lista por plato (ids admitidos en `js/app.js`: gluten, crustaceos, huevos, pescado, cacahuetes, soja, lacteos, frutos-de-cascara, apio, mostaza, sesamo, sulfitos, altramuces, moluscos).
- **Fotos propias** de bocadillos, tortillas, saludables, crepes, gofres, cafés, tés, zumos, smoothies, hamburguesas, tacos, nuggets, pizzas y Cap Salón: hoy usan una foto de categoría (banner único). Las fotos de la carta impresa son de ~1086 px de ancho, así que no admiten más resolución.
- **Dudas de precios/textos**: contrasté los precios de las 24 categorías con las imágenes de los PDFs y no vi discrepancias; no contrasté la página 3 antigua (sustituida por los PDFs de croissants). Para confirmar con el local: `nombre_ca` del JSON sin algunos acentos catalanes que sí salen en la carta impresa ("Crep Nutella" frente a "Crép Nutella"); "Croque Monsieur" aparece como croissant salado y como tortilla.

## Revisión independiente: qué se corrigió y qué queda
Corregido: fotos de categoría repetidas (ahora un banner por categoría, sin 11 miniaturas iguales); recortes con rótulos o marcas (bola de helado, nuggets, hamburguesas, Bladi); búsqueda por "croissant"/"crepe"/"té" (ahora incluye categoría, descripción y opciones); enlace directo `/#bebidas`; barra opaca; objetivos táctiles de 44 px; badges más grandes; el buscador lleva a los resultados si estás más abajo.
Después, a tu petición: la barra fija se compacta en móvil al bajar (una fila con los nombres de sección y una lupa que abre el buscador, 50 px ≈ 6 % de la pantalla; vuelve a su tamaño arriba del todo, respetando `prefers-reduced-motion`) y se quitó la descripción duplicada de Cuscús (queda la etiqueta "Solo viernes").
Queda: Cap Salón es una foto de baja resolución (única que hay).

## Decisiones tomadas por la noche (detalle en `BACKLOG.md`)
Servidor de pruebas en Node (el de Python daba errores intermitentes), puerto 8123 (el 8080 lo usa otro proceso tuyo); hook Stop activo solo cuando existe `index.html`; el hook de `git push` pide confirmación si hay un `git push` en cualquier segmento de la cadena de comandos (fuera de comillas); despliegue con GitHub Actions para no publicar los PDFs; solo una skill de Emil (`emil-design-eng`) y Scroll Craft no encontrado; no ejecuté el binario `impeccable` (descarga código).
`/hooks` no se puede abrir desde una sesión autónoma: ábrelo tú y confirma que aparecen los 4 hooks de `.claude/settings.json` (los probé a mano).

## Archivos fuera del plan
`entrega/` (capturas), `.claude/hooks/pre-bash.py`, `scripts/servidor.mjs`, `scripts/lighthouse.mjs`, `README.md`, `.github/workflows/pages.yml` y las 3 skills de diseño copiadas en `.claude/skills/` (4,7 MB).
