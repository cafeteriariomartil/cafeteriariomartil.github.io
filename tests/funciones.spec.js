const { test, expect } = require('@playwright/test');
const carta = require('../data/carta.json');

test('precios en formato español y notas de categoría', async ({ page }) => {
  await page.goto('/');
  const bladi = page.locator('[data-producto]', { hasText: 'Desayuno Bladi' });
  await expect(bladi.locator('.precio')).toHaveText(/^7,00\s€$/);
  await expect(page.locator('[data-categoria="desayunos-marroquies"] .cat-extras')).toContainText('Añade zumo natural +2,00');
  await expect(page.locator('[data-producto]', { hasText: 'Briwat' }).locator('.precio')).toContainText('desde');
});

test('opciones como chips, etiquetas como badges y nombre_ca en cursiva', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-categoria="milkshakes"] .chips li')).toHaveCount(8);
  await expect(page.locator('[data-categoria="cap-salon"] .badge')).toHaveText('Novedad');
  await expect(page.locator('[data-producto]', { hasText: 'Cuscús' }).locator('.badge')).toHaveText('Solo viernes');
  const ca = page.locator('[data-producto]', { hasText: 'Crepe Nutella' }).first().locator('.nombre-ca');
  await expect(ca).toHaveText('Crep Nutella');
  expect(await ca.evaluate((n) => getComputedStyle(n).fontStyle)).toBe('italic');
});

test('disponible=false muestra Agotado', async ({ page }) => {
  const copia = JSON.parse(JSON.stringify(carta));
  copia.categorias[0].productos[0].disponible = false;
  await page.route('**/data/carta.json', (r) => r.fulfill({ json: copia }));
  await page.goto('/');
  await expect(page.locator('[data-producto]').first().locator('.badge.agotado')).toHaveText('Agotado');
  await expect(page.locator('.badge.agotado')).toHaveCount(1);
});

test('portada: Instagram visible, TikTok y datos vacíos ocultos', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#enlaces a[href="https://instagram.com/cafeteria_martil"]')).toBeVisible();
  await expect(page.locator('#enlaces a[href*="tiktok"]')).toHaveCount(0);
  await expect(page.locator('#enlaces li')).toHaveCount(1);
});

test('portada: con datos en info aparecen WhatsApp, dirección y horario', async ({ page }) => {
  const copia = JSON.parse(JSON.stringify(carta));
  Object.assign(copia.info, { whatsapp: '+34 600 000 000', direccion: 'Calle Prueba 1', horario: '8:00–22:00', tiktok: 'cafeteria_martil' });
  await page.route('**/data/carta.json', (r) => r.fulfill({ json: copia }));
  await page.goto('/');
  await expect(page.locator('#enlaces a[href="https://wa.me/34600000000"]')).toBeVisible();
  await expect(page.locator('#enlaces a[href="https://www.tiktok.com/@cafeteria_martil"]')).toBeVisible();
  await expect(page.locator('#enlaces')).toContainText('Calle Prueba 1');
  await expect(page.locator('#enlaces')).toContainText('8:00–22:00');
});

test('5 secciones en la navegación y cubren las 24 categorías', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#nav-secciones a')).toHaveCount(5);
  expect(await page.locator('[data-seccion] [data-categoria]').count()).toBe(carta.categorias.length);
});

test('navegación: clic lleva a la sección y la resalta', async ({ page }) => {
  await page.goto('/');
  await page.locator('#nav-secciones a[data-nav="bebidas"]').click();
  await expect(page.locator('#nav-secciones a[data-nav="bebidas"]')).toHaveAttribute('aria-current', 'true', { timeout: 5000 });
  await expect(page.locator('#bebidas .seccion-titulo')).toBeInViewport();
});

test('buscador filtra por nombre, sin tildes, y muestra mensaje sin resultados', async ({ page }) => {
  await page.goto('/');
  await page.fill('#q', 'cafe bombon');
  await expect(page.locator('[data-producto]:not([hidden])')).toHaveCount(1);
  await expect(page.locator('[data-producto]:not([hidden])')).toContainText('Café bombón');
  await page.fill('#q', 'zzzz');
  await expect(page.locator('#sin-resultados')).toBeVisible();
  await page.fill('#q', '');
  await expect(page.locator('[data-producto]:not([hidden])')).toHaveCount(carta.categorias.reduce((n, c) => n + c.productos.length, 0));
  await expect(page.locator('#sin-resultados')).toBeHidden();
});

test('leyenda de alérgenos preparada', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#leyenda-lista li')).toHaveCount(14);
});

test('prefers-reduced-motion desactiva el scroll suave', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
});

test('sin desbordamiento horizontal en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('buscador encuentra por categoría y por descripción', async ({ page }) => {
  await page.goto('/');
  await page.fill('#q', 'croissant');
  await expect(page.locator('[data-producto]:not([hidden])')).toHaveCount(16);
  await page.fill('#q', 'tajin');
  await expect(page.locator('[data-producto]:not([hidden])').first()).toContainText('Desayuno Especial de Casa');
});

test('enlace directo a una sección hace scroll tras pintar', async ({ page }) => {
  await page.goto('/#bebidas');
  await expect(page.locator('#bebidas .seccion-titulo')).toBeInViewport({ timeout: 5000 });
});

test('categorías sin foto propia usan un banner y no miniaturas repetidas', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-categoria="cafes"] .banner')).toHaveCount(1);
  await expect(page.locator('[data-categoria="cafes"] .foto')).toHaveCount(0);
  await expect(page.locator('[data-categoria="copas"] .foto')).toHaveCount(8);
});
