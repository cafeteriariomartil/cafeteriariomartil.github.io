#!/usr/bin/env node
// Genera los archivos de imprenta del QR en print/:
//   qr-rio-martil.svg / .png (≥2000 px, corrección de errores H)
//   tarjeta-mesa-A6.{html,pdf,png}   tarjeta A6 (105×148 mm) para mesa
//   qr/index.html + copia de los archivos de descarga (la web publica <url>/qr/)
//   hoja-A4-imprenta.{html,pdf,png}  4 tarjetas A6 con sangrado de 3 mm y marcas de corte (ver nota en ENTREGA.md sobre el tamaño de la hoja)
// La URL de la carta está en UN solo sitio: config/url.json. Para cambiarla: edita ese archivo y ejecuta `npm run qr`.
// La tarjeta solo lleva logo, QR y «Escanea para ver la carta» (sin URL en texto); la página /qr sí muestra la URL.
// Comprobación de todos los archivos: `npm run qr:comprobar`.
const QRCode = require('qrcode');
const fs = require('node:fs');
const path = require('node:path');

const URL_FINAL = require('../config/url.json').url;
if (!/^https:\/\/[^\s]+$/.test(URL_FINAL)) throw new Error('config/url.json: url debe empezar por https://');
const salida = path.join(__dirname, '..', 'print');
const colores = { dark: '#2a170a', light: '#fbf3de' };
const SANGRADO = 3;            // mm por lado
const MARCA = { desde: 3, largo: 4 }; // marcas de corte: empiezan a 3 mm del corte (en el sangrado) y miden 4 mm
const HOJA = { w: 240, h: 326, margen: 8, canal: 14 }; // mm: 2×2 tarjetas A6 + sangrado + marcas

const FUENTES = `
@font-face{font-family:"Playfair Display";font-weight:700;src:url(../css/fonts/playfair-display-latin-700-normal.woff2) format("woff2")}
@font-face{font-family:"Lora";font-weight:400;font-style:italic;src:url(../css/fonts/lora-latin-400-italic.woff2) format("woff2")}
@font-face{font-family:"Lora";font-weight:400;src:url(../css/fonts/lora-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:"Lobster";src:url(../css/fonts/lobster-latin-400-normal.woff2) format("woff2")}`;
const FLORON = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="floron" viewBox="0 0 240 24"><g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M4 12h86M150 12h86"/><path d="M90 12c8 0 10-8 18-8 6 0 8 5 12 5s6-5 12-5c8 0 10 8 18 8"/><path d="M90 12c8 0 10 8 18 8 6 0 8-5 12-5s6 5 12 5c8 0 10-8 18-8"/></g><path d="M120 6.5l4 5.5-4 5.5-4-5.5z" fill="currentColor"/></symbol></svg>`;
const ESTILO_TARJETA = `
*{box-sizing:border-box}
html,body{margin:0}
body{font-family:Lora,Georgia,serif;color:#3a2212;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.tarjeta{position:relative;width:105mm;height:148mm;padding:9mm 8mm;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:space-between}
.tarjeta .fondo{position:absolute;inset:-${SANGRADO}mm;z-index:-1;background:radial-gradient(120% 60% at 50% 0,rgba(255,250,235,.8),transparent 70%),#f4e7c8}
.tarjeta::before{content:"";position:absolute;inset:4mm;border:.35mm solid #b8893a}
.tarjeta::after{content:"";position:absolute;inset:5.5mm;border:.18mm solid #b8893a;opacity:.7}
.logo{font:400 15mm/1 Lobster,cursive;transform:rotate(-3deg);margin-top:2mm}
.tipo{font:700 3mm/1.2 "Playfair Display",serif;letter-spacing:.35mm;text-transform:uppercase;margin-top:1.5mm}
.flor{width:38mm;height:3.4mm;color:#b8893a;margin:2mm auto 0}
.marco{padding:2mm;background:#fbf3de;border:.5mm solid #3a2212;box-shadow:0 0 0 1mm #fbf3de,0 0 0 1.35mm #b8893a;border-radius:1mm}
.qr{display:block;width:56mm;height:56mm}
.escanea{font:700 4.6mm/1.2 "Playfair Display",serif;letter-spacing:.3mm;text-transform:uppercase}
.ca{font:italic 400 3.4mm/1.2 Lora,serif;color:#5a3a20;margin-top:.8mm}
.centro{display:flex;flex-direction:column;align-items:center}`;

function tarjeta(svgInline) {
  return `<div class="tarjeta"><div class="fondo"></div>
  <div class="centro"><div class="logo">Río Martil</div><div class="tipo">Cafetería · Tetería</div><svg class="flor"><use href="#floron"/></svg></div>
  <div class="marco">${svgInline}</div>
  <div class="centro"><div class="escanea">Escanea para ver la carta</div><div class="ca" lang="ca">Escaneja per veure la carta</div></div>
</div>`;
}

function marcas(x0, y0) { // x0,y0: esquina superior izquierda del corte de una tarjeta
  const out = [];
  const w = 105, h = 148, { desde, largo } = MARCA;
  for (const cx of [x0, x0 + w]) for (const cy of [y0, y0 + h]) {
    const sx = cx === x0 ? -1 : 1, sy = cy === y0 ? -1 : 1;
    // horizontal (junto a la esquina, fuera del sangrado) y vertical
    out.push(`<i class="m" style="left:${(sx < 0 ? cx - desde - largo : cx + desde).toFixed(2)}mm;top:${cy}mm;width:${largo}mm;height:.15mm"></i>`);
    out.push(`<i class="m" style="left:${cx}mm;top:${(sy < 0 ? cy - desde - largo : cy + desde).toFixed(2)}mm;width:.15mm;height:${largo}mm"></i>`);
  }
  return out.join('');
}

const PAGINA_QR = (svgInline) => `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>QR de la carta · Río Martil</title>
<style>${FUENTES.replace(/\.\.\/css\//g, '/css/')}
*{box-sizing:border-box}
html,body{margin:0}
body{min-height:100vh;min-height:100dvh;font-family:Lora,Georgia,serif;color:#3a2212;background:radial-gradient(120% 60% at 50% 0,rgba(255,250,235,.8),transparent 70%),#f4e7c8;display:flex;justify-content:center;-webkit-print-color-adjust:exact;print-color-adjust:exact}
main{width:100%;max-width:30rem;padding:1.5rem 1.25rem 2rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:1.1rem}
.logo{font:400 clamp(3rem,16vw,4.6rem)/1 Lobster,cursive;transform:rotate(-3deg);margin:.4rem 0 0}
.tipo{font:700 .85rem/1.2 "Playfair Display",serif;letter-spacing:.14em;text-transform:uppercase;margin-top:-.5rem}
.marco{padding:.6rem;background:#fbf3de;border:2px solid #3a2212;box-shadow:0 0 0 4px #fbf3de,0 0 0 5px #b8893a;border-radius:6px;width:min(82vw,24rem)}
.marco svg{display:block;width:100%;height:auto}
.escanea{font:700 clamp(1.15rem,5.2vw,1.5rem)/1.2 "Playfair Display",serif;letter-spacing:.04em;text-transform:uppercase;margin:.3rem 0 0}
.ca{font:italic 400 1rem/1.2 Lora,serif;color:#5a3a20;margin:-.7rem 0 0}
.url{font:400 1.05rem/1.2 Lora,serif;color:#7a5618;margin:-.4rem 0 0;word-break:break-all}
.acciones{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;width:100%;margin-top:.8rem}
.acciones a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.1rem;min-height:3.25rem;padding:.5rem;border:1px solid #b8893a;border-radius:10px;background:#3a2212;color:#fbf3de;text-decoration:none;font:700 .95rem/1.2 "Playfair Display",serif;letter-spacing:.03em}
.acciones a small{font:400 .75rem/1.2 Lora,serif;opacity:.85}
.acciones a:focus-visible{outline:3px solid #b8893a;outline-offset:2px}
@media (prefers-reduced-motion:no-preference){.acciones a{transition:transform .15s ease-out}.acciones a:active{transform:scale(.97)}}
@media print{
  @page{size:A4;margin:15mm}
  body{background:#fff;min-height:0;display:block}
  main{max-width:none;padding:0;gap:6mm}
  .acciones{display:none}
  .logo{font-size:30mm}
  .marco{width:120mm;padding:4mm}
  .escanea{font-size:8mm}.ca{font-size:5mm}.tipo{font-size:4mm}
}
</style></head><body>
<main>
  <div class="logo">Río Martil</div>
  <div class="tipo">Cafetería · Tetería</div>
  <div class="marco">${svgInline}</div>
  <p class="escanea">Escanea para ver la carta</p>
  <p class="ca" lang="ca">Escaneja per veure la carta</p>
  <p class="url">${URL_FINAL}</p>
  <nav class="acciones" aria-label="Descargas">
    <a href="/qr/qr-rio-martil.png" download>PNG<small>2400 × 2400 px</small></a>
    <a href="/qr/qr-rio-martil.svg" download>SVG<small>vectorial</small></a>
    <a href="/qr/tarjeta-mesa-A6.pdf" download>PDF tarjeta A6<small>para mesa</small></a>
    <a href="/qr/hoja-A4-imprenta.pdf" download>PDF imprenta<small>4 tarjetas, sangrado y marcas</small></a>
  </nav>
</main>
</body></html>
`;

(async () => {
  fs.mkdirSync(salida, { recursive: true });
  const opciones = { errorCorrectionLevel: 'H', margin: 4, color: colores };
  const svg = await QRCode.toString(URL_FINAL, { ...opciones, type: 'svg' });
  fs.writeFileSync(path.join(salida, 'qr-rio-martil.svg'), svg);
  await QRCode.toFile(path.join(salida, 'qr-rio-martil.png'), URL_FINAL, { ...opciones, type: 'png', width: 2400 });
  const svgInline = svg.replace(/<\?xml[^>]*\?>/, '').replace('<svg ', '<svg class="qr" role="img" aria-label="Código QR de la carta" ');

  const htmlA6 = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Tarjeta de mesa · Río Martil</title>
<style>${FUENTES}
@page{size:105mm 148mm;margin:0}
body{width:105mm;height:148mm;overflow:hidden}
.tarjeta .fondo{inset:0}${ESTILO_TARJETA.replace('.tarjeta .fondo{position:absolute;inset:-' + SANGRADO + 'mm;', '.tarjeta .fondo{position:absolute;')}
</style></head><body>${FLORON}
${tarjeta(svgInline)}
</body></html>
`;
  const rutaA6 = path.join(salida, 'tarjeta-mesa-A6.html');
  fs.writeFileSync(rutaA6, htmlA6);

  // Hoja de imprenta: 2×2 tarjetas con canal entre ellas para el sangrado y las marcas.
  const { w, h, margen, canal } = HOJA;
  const origenes = [0, 1].flatMap(r => [0, 1].map(c => [margen + c * (105 + canal), margen + r * (148 + canal)]));
  const celdas = origenes.map(([x, y]) => `<div class="celda" style="left:${x}mm;top:${y}mm">${tarjeta(svgInline)}</div>`).join('');
  const htmlHoja = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Hoja de imprenta · Río Martil</title>
<style>${FUENTES}
@page{size:${w}mm ${h}mm;margin:0}
body{width:${w}mm;height:${h}mm;position:relative;overflow:hidden;background:#fff}
${ESTILO_TARJETA}
.celda{position:absolute;width:105mm;height:148mm}
.m{position:absolute;background:#000;display:block}
</style></head><body>${FLORON}
${celdas}
${origenes.map(([x, y]) => marcas(x, y)).join('')}
</body></html>
`;
  const rutaHoja = path.join(salida, 'hoja-A4-imprenta.html');
  fs.writeFileSync(rutaHoja, htmlHoja);

  const { chromium } = require('@playwright/test');
  const b = await chromium.launch();
  const mm = v => v * 96 / 25.4;
  // Tarjeta A6: PDF vectorial y PNG a 300 ppp (1240×1748 px)
  let p = await b.newPage({ viewport: { width: Math.ceil(mm(105)), height: Math.ceil(mm(148)) }, deviceScaleFactor: 300 / 96 });
  await p.goto('file://' + rutaA6);
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.join(salida, 'tarjeta-mesa-A6.pdf'), width: '105mm', height: '148mm', printBackground: true });
  await p.screenshot({ path: path.join(salida, 'tarjeta-mesa-A6.png') });
  await p.close();
  // Hoja: PDF vectorial y PNG a 300 ppp
  p = await b.newPage({ viewport: { width: Math.ceil(mm(w)), height: Math.ceil(mm(h)) }, deviceScaleFactor: 300 / 96 });
  await p.goto('file://' + rutaHoja);
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.join(salida, 'hoja-A4-imprenta.pdf'), width: `${w}mm`, height: `${h}mm`, printBackground: true });
  await p.screenshot({ path: path.join(salida, 'hoja-A4-imprenta.png') });
  await b.close();
  // Página /qr: copia de los archivos que ofrece para descargar + index.html con el QR en línea
  const dirQr = path.join(__dirname, '..', 'qr');
  fs.mkdirSync(dirQr, { recursive: true });
  for (const f of ['qr-rio-martil.png', 'qr-rio-martil.svg', 'tarjeta-mesa-A6.pdf', 'hoja-A4-imprenta.pdf']) fs.copyFileSync(path.join(salida, f), path.join(dirQr, f));
  fs.writeFileSync(path.join(dirQr, 'index.html'), PAGINA_QR(svg.replace(/<\?xml[^>]*\?>/, '').replace('<svg ', '<svg role="img" aria-label="Código QR de la carta" ')));
  console.log('QR para', URL_FINAL, '→ print/qr-rio-martil.{svg,png}, print/tarjeta-mesa-A6.{html,pdf,png}, print/hoja-A4-imprenta.{html,pdf,png}');
})();
