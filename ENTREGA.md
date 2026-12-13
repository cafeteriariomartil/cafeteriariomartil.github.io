# Entrega · Carta digital Río Martil

Estado a 2026-12-13. Todo está en commits locales; no se ha hecho push ni se ha creado nada en GitHub.

## Resultado
- Web estática en `index.html` (HTML + CSS + JS vanilla, sin build). Todo el contenido sale de `data/carta.json` (24 categorías, 134 productos, sin tocar nombres ni precios) y `data/secciones.json` (5 secciones).
- Portada con logo, lema e Instagram; navegación fija con sección activa; buscador (por nombre, categoría, descripción y opciones, sin tildes); chips, badges, "desde", notas de categoría, "Agotado"; leyenda de alérgenos preparada.
- 77 fotos `.webp` ≤150 KB recortadas de tus PDFs (`scripts/extraer-fotos.py` + `scripts/recortes.json`, repetible).
- QR (SVG + PNG 2400 px) y tarjeta A6 imprimible: `print/qr.svg`, `print/qr.png`, `print/tarjeta-mesa.pdf`.

## Evidencia
| Comprobación | Resultado |
|---|---|
| `node scripts/validar-carta.mjs` | OK: 24 categorías, 134 productos |
| `npx playwright test` | 17 tests pasan (consola limpia, 24 categorías, 134 productos, 0 fotos rotas, buscador, nav, Agotado, info condicional, reduced-motion, sin desbordamiento horizontal) |
| Lighthouse móvil (`npm run lighthouse`) | Performance 100 · Accessibility 100 · Best practices 100 · SEO 100 (LCP 0,8 s, CLS 0) |
| QR | decodifica a `https://cafeteriariomartil.github.io/` |
| Revisión de un subagente sin contexto (móvil + escritorio) | 15 hallazgos; corregidos los de gravedad alta y la mayoría de media/baja (ver abajo) |

Capturas (en `entrega/`):
- Móvil 375 px: ![móvil](entrega/movil-375.png)
- Escritorio 1280 px: ![portada](entrega/escritorio-1280-portada.png) ![carta](entrega/escritorio-1280-carta.png)
- Tarjeta de mesa: ![tarjeta](entrega/tarjeta-mesa.png)

## Lo que tienes que hacer tú (GitHub Pages)
1. Crea la organización gratuita `cafeteriariomartil` en GitHub.
2. En la organización, crea un repositorio **público** llamado `cafeteriariomartil.github.io`, vacío (sin README ni .gitignore). Público es necesario para Pages gratis.
3. En esta carpeta del proyecto:
   ```
   git remote add origin https://github.com/cafeteriariomartil/cafeteriariomartil.github.io.git
   git push -u origin main
   ```
   (El hook de este proyecto pedirá tu confirmación al hacer push a `main`.)
4. En el repo: Settings → Pages → Build and deployment → Source: **GitHub Actions**.
5. Pestaña Actions: espera a que termine "Publicar carta" (valida `carta.json` y publica solo la web).
6. Abre https://cafeteriariomartil.github.io/ en el móvil y comprueba. Después imprime `print/tarjeta-mesa.pdf` (A6) y prueba el QR con otro móvil.
7. Si `carta-original/Menu_Cafeteria_Martil_sin_margenes.pdf` (53 MB) da aviso al hacer push: es solo un aviso (el límite duro es 100 MB). Si prefieres no subirlo, avísame y lo sacamos del repo.

Para cambiar la carta en el futuro: edita `data/carta.json`, haz commit y push; la web se republica sola.

## Pendientes para pedir al local
- **TikTok**: falta el enlace (`info.tiktok` está vacío y oculto). Cuando lo tengan, rellenar con el usuario o la URL.
- **Dirección, teléfono, WhatsApp y horario**: vacíos en `info`; se muestran solos al rellenarlos.
- **Alérgenos**: los 134 productos tienen `alergenos: []`. Pedir la lista por plato (ids admitidos en `js/app.js`: gluten, crustaceos, huevos, pescado, cacahuetes, soja, lacteos, frutos-de-cascara, apio, mostaza, sesamo, sulfitos, altramuces, moluscos).
- **Fotos propias** de bocadillos, tortillas, saludables, crepes, gofres, cafés, tés, zumos, smoothies, hamburguesas, tacos, nuggets, pizzas y Cap Salón: hoy usan una foto de categoría (banner único). Las fotos de la carta impresa son de ~1086 px de ancho, así que no admiten más resolución.
- **Dudas de precios/textos**: contrasté los precios de las 24 categorías con las imágenes de los PDFs y no vi discrepancias; no contrasté la página 3 antigua (sustituida por los PDFs de croissants). Para confirmar con el local: `nombre_ca` del JSON sin algunos acentos catalanes que sí salen en la carta impresa ("Crep Nutella" frente a "Crép Nutella"); Cuscús tiene a la vez etiqueta "Solo viernes" y descripción "Solo los viernes."; "Croque Monsieur" aparece como croissant salado y como tortilla.

## Revisión independiente: qué se corrigió y qué queda
Corregido: fotos de categoría repetidas (ahora un banner por categoría, sin 11 miniaturas iguales); recortes con rótulos o marcas (bola de helado, nuggets, hamburguesas, Bladi); búsqueda por "croissant"/"crepe"/"té" (ahora incluye categoría, descripción y opciones); enlace directo `/#bebidas`; barra opaca; objetivos táctiles de 44 px; badges más grandes; el buscador lleva a los resultados si estás más abajo.
Queda: Cap Salón es una foto de baja resolución (única que hay); la barra fija ocupa ~13 % de la pantalla en móvil (decisión: se queda, es lo que mantiene la navegación y la búsqueda siempre a mano); duplicado "Solo viernes" en Cuscús (dato del JSON, no se tocó).

## Decisiones tomadas por la noche (detalle en `BACKLOG.md`)
Servidor de pruebas en Node (el de Python daba errores intermitentes), puerto 8123 (el 8080 lo usa otro proceso tuyo); hook Stop activo solo cuando existe `index.html`; `git push` a main devuelve "preguntar"; despliegue con GitHub Actions para no publicar los PDFs; solo una skill de Emil (`emil-design-eng`) y Scroll Craft no encontrado; no ejecuté el binario `impeccable` (descarga código).
`/hooks` no se puede abrir desde una sesión autónoma: ábrelo tú y confirma que aparecen los 4 hooks de `.claude/settings.json` (los probé a mano).

## Archivos fuera del plan
`entrega/` (capturas), `scripts/servidor.mjs`, `scripts/lighthouse.mjs`, `README.md`, `.github/workflows/pages.yml` y las 3 skills de diseño copiadas en `.claude/skills/` (4,7 MB).
