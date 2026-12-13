const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const carta = require('../data/carta.json');

test('todas las imágenes existen, son .webp y pesan ≤150 KB', () => {
  const rutas = new Set(carta.categorias.flatMap((c) => c.productos.map((p) => p.img)));
  expect(rutas.has('')).toBe(false);
  for (const r of rutas) {
    expect(r, r).toMatch(/^img\/[a-z0-9-]+\.webp$/);
    const f = path.join(__dirname, '..', r);
    expect(fs.existsSync(f), `${r} no existe`).toBe(true);
    expect(fs.statSync(f).size, `${r} pesa demasiado`).toBeLessThanOrEqual(150 * 1024);
  }
});
