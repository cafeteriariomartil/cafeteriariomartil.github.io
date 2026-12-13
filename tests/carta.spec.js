const { test, expect } = require('@playwright/test');
const carta = require('../data/carta.json');

const total = carta.categorias.reduce((n, c) => n + c.productos.length, 0);

for (const [nombre, width, height] of [['movil', 375, 812], ['escritorio', 1280, 800]]) {
  test(`carga sin errores y pinta la carta completa (${nombre} ${width}px)`, async ({ page }) => {
    const errores = [];
    page.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
    page.on('pageerror', (e) => errores.push(e.message));
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.locator('[data-categoria]')).toHaveCount(carta.categorias.length);
    await expect(page.locator('[data-producto]')).toHaveCount(total);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `screenshots/${nombre}-${width}.png`, fullPage: true });
    expect(errores).toEqual([]);
  });
}
