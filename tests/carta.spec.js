const { test, expect } = require('@playwright/test');
const carta = require('../data/carta.json');

const total = carta.categorias.reduce((n, c) => n + c.productos.length, 0);

test('carga sin errores de consola y pinta toda la carta', async ({ page }) => {
  const errores = [];
  page.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
  page.on('pageerror', (e) => errores.push(e.message));
  await page.goto('/');
  await expect(page.locator('[data-categoria]')).toHaveCount(carta.categorias.length);
  await expect(page.locator('[data-producto]')).toHaveCount(total);
  expect(errores).toEqual([]);
});
