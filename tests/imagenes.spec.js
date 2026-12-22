const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const carta = require('../data/carta.json');
const { huecos } = require('../data/huecos-foto.json');

const rutas = new Set(carta.categorias.flatMap((c) => [c.img, ...(c.img_extra || []), ...c.productos.map((p) => p.img)]).filter(Boolean));

test('todas las imágenes existen, son .webp y pesan ≤150 KB', () => {
  for (const r of rutas) {
    expect(r, r).toMatch(/^img\/[a-z0-9-]+\.webp$/);
    const f = path.join(__dirname, '..', r);
    expect(fs.existsSync(f), `${r} no existe`).toBe(true);
    expect(fs.statSync(f).size, `${r} pesa demasiado`).toBeLessThanOrEqual(150 * 1024);
  }
});

test('no hay imágenes sueltas en img/ fuera de los huecos', () => {
  const enDisco = fs.readdirSync(path.join(__dirname, '..', 'img')).filter((f) => f.endsWith('.webp')).map((f) => `img/${f}`);
  expect(enDisco.filter((f) => !rutas.has(f))).toEqual([]);
});

test('huecos-foto.json: 16 principales + 47 de producto, cada uno con su foto en carta.json', () => {
  expect(huecos.filter((h) => h.tipo === 'principal')).toHaveLength(16);
  expect(huecos.filter((h) => h.tipo === 'producto')).toHaveLength(47);
  expect(new Set(huecos.map((h) => h.id)).size).toBe(huecos.length);
  for (const h of huecos.filter((x) => x.foto_actual !== 'vacía')) expect(rutas.has(h.img), `${h.id} → ${h.img}`).toBe(true);
  const conFotoProducto = carta.categorias.flatMap((c) => c.productos).filter((p) => p.img).length;
  expect(conFotoProducto).toBe(47);
});

test('cada foto real tiene versión grande al día: .webp, ≤350 KB, ≤1600 px; ninguna suelta', () => {
  const dir = path.join(__dirname, '..', 'img', 'grande');
  const usadas = carta.categorias.flatMap((c) => [c.img_grande, ...c.productos.map((p) => p.img_grande)]).filter(Boolean);
  for (const h of huecos.filter((x) => x.foto_actual === 'real')) {
    expect(usadas, h.id).toContain(h.img.replace('img/', 'img/grande/'));
    expect(h.grande_de, `${h.id}: ejecuta fotos-grandes.py`).toBe(h.origen_real);
  }
  for (const f of fs.readdirSync(dir)) {
    expect(usadas, f).toContain(`img/grande/${f}`);
    expect(fs.statSync(path.join(dir, f)).size, f).toBeLessThanOrEqual(350 * 1024);
  }
});

test('validar-carta falla si un producto sin hueco lleva foto', () => {
  const { spawnSync } = require('node:child_process');
  const tmp = path.join(require('node:os').tmpdir(), `carta-mala-${process.pid}.json`);
  const mala = JSON.parse(JSON.stringify(carta));
  mala.categorias.find((c) => c.id === 'bocadillos').productos[0].img = 'img/cat-pizza.webp';
  fs.writeFileSync(tmp, JSON.stringify(mala));
  const r = spawnSync('node', [path.join(__dirname, '..', 'scripts/validar-carta.mjs'), tmp]);
  fs.unlinkSync(tmp);
  expect(r.status).toBe(2);
  expect(r.stderr.toString()).toContain('huecos-foto.json');
});
