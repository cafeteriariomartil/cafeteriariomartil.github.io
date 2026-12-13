#!/usr/bin/env node
// Genera el QR (SVG + PNG alta resolución) y la tarjeta de mesa A6 (HTML + PDF + PNG de vista previa).
// Uso: node scripts/qr.js [url]   (por defecto, la URL final de GitHub Pages)
const QRCode = require('qrcode');
const fs = require('node:fs');
const path = require('node:path');

const URL_FINAL = process.argv[2] || 'https://cafeteriariomartil.github.io/';
const salida = path.join(__dirname, '..', 'print');
const colores = { dark: '#2a170a', light: '#fbf3de' };

(async () => {
  fs.mkdirSync(salida, { recursive: true });
  const opciones = { errorCorrectionLevel: 'Q', margin: 2, color: colores };
  const svg = await QRCode.toString(URL_FINAL, { ...opciones, type: 'svg' });
  fs.writeFileSync(path.join(salida, 'qr.svg'), svg);
  await QRCode.toFile(path.join(salida, 'qr.png'), URL_FINAL, { ...opciones, type: 'png', width: 2400 });

  const svgInline = svg.replace(/<\?xml[^>]*\?>/, '').replace('<svg ', '<svg class="qr" role="img" aria-label="Código QR de la carta" ');
  const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8">
<title>Tarjeta de mesa · Río Martil</title>
<style>
@font-face{font-family:"Playfair Display";font-weight:700;src:url(../css/fonts/playfair-display-latin-700-normal.woff2) format("woff2")}
@font-face{font-family:"Lora";font-weight:400;font-style:italic;src:url(../css/fonts/lora-latin-400-italic.woff2) format("woff2")}
@font-face{font-family:"Lora";font-weight:400;src:url(../css/fonts/lora-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:"Lobster";src:url(../css/fonts/lobster-latin-400-normal.woff2) format("woff2")}
@page{size:105mm 148mm;margin:0}
*{box-sizing:border-box}
html,body{margin:0}
body{width:105mm;height:148mm;font-family:Lora,Georgia,serif;color:#3a2212;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.tarjeta{position:relative;width:105mm;height:148mm;padding:9mm 8mm;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:space-between;
  background:radial-gradient(120% 60% at 50% 0,rgba(255,250,235,.8),transparent 70%),#f4e7c8}
.tarjeta::before{content:"";position:absolute;inset:4mm;border:.35mm solid #b8893a}
.tarjeta::after{content:"";position:absolute;inset:5.5mm;border:.18mm solid #b8893a;opacity:.7}
.logo{font:400 15mm/1 Lobster,cursive;transform:rotate(-3deg);margin-top:2mm}
.tipo{font:700 3mm/1.2 "Playfair Display",serif;letter-spacing:.35mm;text-transform:uppercase;margin-top:1.5mm}
.flor{width:38mm;height:3.4mm;color:#b8893a;margin:2mm auto 0}
.marco{padding:3mm;background:#fbf3de;border:.5mm solid #3a2212;box-shadow:0 0 0 1mm #fbf3de,0 0 0 1.35mm #b8893a;border-radius:1mm}
.qr{display:block;width:50mm;height:50mm}
.escanea{font:700 4.6mm/1.2 "Playfair Display",serif;letter-spacing:.3mm;text-transform:uppercase}
.ca{font:italic 400 3.4mm/1.2 Lora,serif;color:#5a3a20;margin-top:.8mm}
.url{font:400 2.9mm/1.2 Lora,serif;color:#7a5618;margin-top:1.5mm;letter-spacing:.1mm}
.centro{display:flex;flex-direction:column;align-items:center}
</style></head><body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="floron" viewBox="0 0 240 24"><g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M4 12h86M150 12h86"/><path d="M90 12c8 0 10-8 18-8 6 0 8 5 12 5s6-5 12-5c8 0 10 8 18 8"/><path d="M90 12c8 0 10 8 18 8 6 0 8-5 12-5s6 5 12 5c8 0 10-8 18-8"/></g><path d="M120 6.5l4 5.5-4 5.5-4-5.5z" fill="currentColor"/></symbol></svg>
<div class="tarjeta">
  <div class="centro"><div class="logo">Río Martil</div><div class="tipo">Cafetería · Tetería</div><svg class="flor"><use href="#floron"/></svg></div>
  <div class="marco">${svgInline}</div>
  <div class="centro"><div class="escanea">Escanea para ver la carta</div><div class="ca" lang="ca">Escaneja per veure la carta</div><div class="url">${URL_FINAL.replace(/^https?:\/\//, '')}</div></div>
</div>
</body></html>
`;
  const ruta = path.join(salida, 'tarjeta-mesa.html');
  fs.writeFileSync(ruta, html);

  try {
    const { chromium } = require('@playwright/test');
    const b = await chromium.launch();
    const p = await b.newPage({ viewport: { width: 397, height: 560 }, deviceScaleFactor: 4 });
    await p.goto('file://' + ruta);
    await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: path.join(salida, 'tarjeta-mesa.pdf'), width: '105mm', height: '148mm', printBackground: true });
    await p.screenshot({ path: path.join(salida, 'tarjeta-mesa.png') });
    await b.close();
  } catch (e) {
    console.warn('PDF/PNG de la tarjeta omitidos:', e.message);
  }
  console.log('QR para', URL_FINAL, '→ print/qr.svg, print/qr.png, print/tarjeta-mesa.{html,pdf,png}');
})();
