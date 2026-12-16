#!/usr/bin/env node
// Comprueba que el QR de CADA archivo generado decodifica exactamente la URL de config/url.json
// (PNG, SVG, tarjeta A6 PDF/PNG, las 4 tarjetas de la hoja PDF/PNG, y las copias de qr/) y que las tarjetas no llevan la URL en texto.
// Uso: npm run qr:comprobar   (sale con 1 si algo falla)
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { PNG } = require('pngjs');
const jsQR = require('jsqr');

const raiz = path.join(__dirname, '..');
const URL_CARTA = require('../config/url.json').url;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qrcheck-'));
let fallos = 0;

function leer(nombre, png, cuadrante) {
  let { width: w, height: h, data } = png;
  if (cuadrante !== undefined) { // 0..3 → recorta la mitad correspondiente (hoja 2×2)
    // mitad de la hoja sin el 10 % exterior (marcas de corte y bordes), que despistan al lector
    const cw = Math.floor(w * 0.4), ch = Math.floor(h * 0.4), ox = Math.floor(w * (cuadrante % 2 ? 0.55 : 0.05)), oy = Math.floor(h * (cuadrante >> 1 ? 0.55 : 0.05));
    const sub = Buffer.alloc(cw * ch * 4);
    for (let y = 0; y < ch; y++) data.copy(sub, y * cw * 4, ((oy + y) * w + ox) * 4, ((oy + y) * w + ox + cw) * 4);
    data = sub; w = cw; h = ch;
  }
  const r = jsQR(new Uint8ClampedArray(data), w, h);
  const ok = r && r.data === URL_CARTA;
  if (!ok) fallos++;
  console.log(`${ok ? 'OK   ' : 'FALLO'} ${nombre} → ${r ? JSON.stringify(r.data) : 'no se detecta QR'}`);
}
const png = (f) => PNG.sync.read(fs.readFileSync(f));

(async () => {
  console.log('URL esperada (config/url.json):', URL_CARTA);
  for (const dir of ['print', 'qr']) {
    const d = path.join(raiz, dir);
    if (dir === 'qr') for (const f of ['qr-rio-martil.png', 'qr-rio-martil.svg', 'tarjeta-mesa-A6.pdf', 'hoja-A4-imprenta.pdf'])
      if (!fs.readFileSync(path.join(d, f)).equals(fs.readFileSync(path.join(raiz, 'print', f)))) { fallos++; console.log('FALLO qr/' + f + ' difiere de print/' + f); }
    if (dir === 'print') {
      leer('print/qr-rio-martil.png', png(path.join(d, 'qr-rio-martil.png')));
      leer('print/tarjeta-mesa-A6.png', png(path.join(d, 'tarjeta-mesa-A6.png')));
      const hoja = png(path.join(d, 'hoja-A4-imprenta.png'));
      for (let i = 0; i < 4; i++) leer(`print/hoja-A4-imprenta.png (tarjeta ${i + 1})`, hoja, i);
    }
  }
  // SVG → PNG con Chromium
  const { chromium } = require('@playwright/test');
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 900, height: 900 } });
  await p.goto('file://' + path.join(raiz, 'qr', 'qr-rio-martil.svg'));
  leer('qr/qr-rio-martil.svg', PNG.sync.read(await p.screenshot()));
  await b.close();
  // PDFs → PNG y texto con PyMuPDF
  execFileSync(path.join(raiz, '.venv/bin/python'), [path.join(__dirname, 'pdf-a-png.py'), tmp, path.join(raiz, 'qr/tarjeta-mesa-A6.pdf'), path.join(raiz, 'qr/hoja-A4-imprenta.pdf')]);
  leer('qr/tarjeta-mesa-A6.pdf', png(path.join(tmp, 'tarjeta-mesa-A6-p1.png')));
  const hojaPdf = png(path.join(tmp, 'hoja-A4-imprenta-p1.png'));
  for (let i = 0; i < 4; i++) leer(`qr/hoja-A4-imprenta.pdf (tarjeta ${i + 1})`, hojaPdf, i);
  // Las tarjetas no llevan la URL en texto
  const host = new URL(URL_CARTA).host;
  for (const t of ['tarjeta-mesa-A6', 'hoja-A4-imprenta']) {
    const txt = fs.readFileSync(path.join(tmp, t + '.txt'), 'utf8');
    const ok = !txt.includes(host) && txt.toLowerCase().includes('escanea para ver la carta');
    if (!ok) fallos++;
    console.log(`${ok ? 'OK   ' : 'FALLO'} ${t}.pdf: sin URL en texto y con «Escanea para ver la carta»`);
  }
  process.exit(fallos ? 1 : 0);
})();
