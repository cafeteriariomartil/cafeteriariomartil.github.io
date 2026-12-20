const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const { PNG } = require('pngjs');
const jsQR = require('jsqr');

const URL_CARTA = require('../config/url.json').url;

for (const ruta of ['/qr', '/qr/']) {
  test(`${ruta} carga y su QR decodifica exactamente la URL de la carta`, async ({ page }) => {
    const errores = [];
    page.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
    const r = await page.goto(ruta);
    expect(r.status()).toBe(200);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.logo')).toHaveAttribute('alt', /Río Martil/);
    expect(await page.locator('.logo').evaluate((i) => i.complete && i.naturalWidth > 0)).toBe(true);
    await expect(page.locator('.escanea')).toHaveText('Escanea para ver la carta');
    await expect(page.locator('.url')).toHaveText(URL_CARTA);
    const png = PNG.sync.read(await page.locator('.marco').screenshot());
    const lectura = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
    expect(lectura && lectura.data).toBe(URL_CARTA);
    expect(errores).toEqual([]);
  });
}

test('/qr: noindex, 4 descargas que existen, y sin botones al imprimir', async ({ page, request }) => {
  await page.goto('/qr/');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
  const enlaces = await page.locator('.acciones a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  expect(enlaces.map((h) => h.split('.').pop()).sort()).toEqual(['pdf', 'pdf', 'png', 'svg']);
  for (const h of enlaces) {
    const r = await request.get(h);
    expect(r.status(), h).toBe(200);
    expect((await r.body()).length, h).toBeGreaterThan(1000);
    expect(fs.existsSync(path.join(__dirname, '..', h)), h).toBe(true);
  }
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.acciones')).toBeHidden();
  await expect(page.locator('.marco')).toBeVisible();
});

test('/qr en móvil: sin desbordamiento horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/qr/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('la carta no enlaza a /qr', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('a[href*="qr"]').count()).toBe(0);
  expect(fs.readFileSync(path.join(__dirname, '..', 'js/app.js'), 'utf8')).not.toMatch(/\/qr/);
});

test('la tarjeta de mesa y la hoja de imprenta no llevan la URL en texto (solo logo, QR y «Escanea para ver la carta»)', async () => {
  for (const f of ['tarjeta-mesa-A6.html', 'hoja-A4-imprenta.html']) {
    const html = fs.readFileSync(path.join(__dirname, '..', 'print', f), 'utf8');
    expect(html).not.toContain('class="url"');
    expect(html.replace(/<svg class="qr"[\s\S]*?<\/svg>/g, '')).not.toContain(new URL(URL_CARTA).host);
    expect(html).toContain('Escanea para ver la carta');
  }
});
