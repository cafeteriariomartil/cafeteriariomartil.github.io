#!/usr/bin/env node
// Lee el QR de cada PNG con jsQR y comprueba que apunta EXACTAMENTE a la URL esperada.
// Uso: node scripts/leer-qr.js [--url URL] archivo.png [...]   (sale con 1 si alguno falla)
const fs = require('node:fs');
const { PNG } = require('pngjs');
const jsQR = require('jsqr');

const args = process.argv.slice(2);
let url = require('../config/url.json').url; // URL actual de la carta (config/url.json)
if (args[0] === '--url') { url = args[1]; args.splice(0, 2); }
let fallos = 0;
for (const f of args) {
  const png = PNG.sync.read(fs.readFileSync(f));
  const r = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  const ok = r && r.data === url;
  if (!ok) fallos++;
  console.log(`${ok ? 'OK ' : 'FALLO'} ${f} (${png.width}×${png.height}) → ${r ? JSON.stringify(r.data) : 'no se detecta QR'}`);
}
process.exit(fallos ? 1 : 0);
