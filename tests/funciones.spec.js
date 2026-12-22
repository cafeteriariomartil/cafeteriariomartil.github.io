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
  const vacia = JSON.parse(JSON.stringify(carta));
  Object.assign(vacia.info, { tiktok: '', direccion: '', maps: '', telefono: '', whatsapp: '', horario: '' });
  await page.route('**/data/carta.json', (r) => r.fulfill({ json: vacia }));
  await page.goto('/');
  await expect(page.locator('#enlaces a[href="https://instagram.com/cafeteria_martil"]')).toBeVisible();
  await expect(page.locator('#enlaces a[href*="tiktok"]')).toHaveCount(0);
  await expect(page.locator('#enlaces li')).toHaveCount(1);
});

test('portada: WhatsApp y dirección reales (wa.me y Maps), sin tel:/TikTok/horario', async ({ page }) => {
  await page.goto('/');
  const wa = page.locator('#enlaces a[href="https://wa.me/34617056041"]');
  await expect(wa).toHaveText('WhatsApp 617 05 60 41');
  await expect(wa).toHaveAccessibleName('WhatsApp 617 05 60 41, abre un chat con el local');
  await expect(wa).toHaveAttribute('target', '_blank');
  await expect(wa).toHaveAttribute('rel', 'noopener');
  await expect(wa.locator('svg[aria-hidden="true"]')).toBeVisible();
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  const dir = page.locator('#enlaces a', { hasText: 'Plaça Constitució, 5, 08191 Rubí, Barcelona' });
  await expect(dir).toHaveAttribute('href', carta.info.maps);
  await expect(dir).toHaveAttribute('href', /google\.com\/maps\/search\/\?api=1&query=Cafeter%C3%ADa\+R%C3%ADo\+Martil/);
  await expect(page.locator('#enlaces a[href*="tiktok"]')).toHaveCount(0);
  expect(carta.info.whatsapp).toBe('617 05 60 41');
  expect(carta.info.tiktok + carta.info.horario).toBe('');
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
  await expect(page.locator('[data-producto]:not([hidden])')).toHaveCount(10);
  await page.fill('#q', 'tajin');
  await expect(page.locator('[data-producto]:not([hidden])').first()).toContainText('Desayuno Especial de Casa');
});

test('enlace directo a una sección hace scroll tras pintar', async ({ page }) => {
  await page.goto('/#bebidas');
  await expect(page.locator('#bebidas .seccion-titulo')).toBeInViewport({ timeout: 5000 });
});

test('fotos solo en los huecos: banner por categoría con foto principal y miniatura solo en productos con foto propia', async ({ page }) => {
  const carta = require('../data/carta.json');
  await page.goto('/');
  await expect(page.locator('[data-categoria="cafes"] .banner')).toHaveCount(1); // solo la foto real del local
  await expect(page.locator('[data-categoria="cafes"] .foto')).toHaveCount(0);
  await expect(page.locator('[data-categoria="copas"] .banner')).toHaveCount(0);
  await expect(page.locator('[data-categoria="copas"] .foto')).toHaveCount(8);
  // productos sin foto: sin miniatura, sin placeholder
  await expect(page.locator('[data-categoria="bocadillos"] .foto')).toHaveCount(0); // sus 3 productos no tienen hueco propio
  await expect(page.locator('[data-categoria="bocadillos"] .banner')).toHaveCount(1); // hueco 68: principal-bocadillos
  await expect(page.locator('[data-categoria="crepes"] .foto')).toHaveCount(0);
  await expect(page.locator('[data-categoria="crepes"] .banner')).toHaveCount(1);
  const conFoto = carta.categorias.flatMap((c) => c.productos).filter((p) => p.img).length;
  const banners = carta.categorias.reduce((n, c) => n + (c.img ? 1 : 0) + (c.img_extra || []).length, 0);
  await expect(page.locator('.producto .foto')).toHaveCount(conFoto);
  await expect(page.locator('.banner')).toHaveCount(banners);
  // ninguna foto se recorta: cada banner y cada miniatura se ve con la proporción de su recorte (img_ratio)
  await page.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }));
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  const desv = await page.evaluate(() => [...document.querySelectorAll('.banner, .foto')].map((i) => {
    const r = i.getBoundingClientRect();
    const nat = i.naturalWidth / i.naturalHeight;
    const esperado = i.classList.contains('banner') ? Math.min(2.7, Math.max(0.75, nat)) : Math.min(1.5, Math.max(0.75, nat));
    return { src: i.getAttribute('src'), dif: Math.abs(r.width / r.height - esperado) };
  }).filter((x) => x.dif > 0.05));
  expect(desv).toEqual([]);
});

test.describe('barra fija en móvil', () => {
  test.use({ viewport: { width: 375, height: 812 } });
  const alto = (page) => page.locator('#barra').evaluate((n) => n.getBoundingClientRect().height);

  for (const movimiento of ['no-preference', 'reduce']) {
    test(`se compacta al bajar (≤8 % de la pantalla) y se expande arriba del todo (${movimiento})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: movimiento });
      await page.goto('/');
      expect(await alto(page)).toBeGreaterThan(812 * 0.08);
      await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 3000); });
      await expect(page.locator('#barra')).toHaveClass(/compacta/);
      await expect.poll(() => alto(page)).toBeLessThanOrEqual(812 * 0.08);
      await expect(page.locator('#barra .buscador')).toBeHidden();
      await expect(page.locator('#nav-secciones a')).toHaveCount(5);
      await page.evaluate(() => scrollTo(0, 0));
      await expect(page.locator('#barra')).not.toHaveClass(/compacta/);
      await expect(page.locator('#barra .buscador')).toBeVisible();
    });
  }

  test('en modo compacto la lupa abre el buscador y filtra', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 3000); });
    await expect(page.locator('#barra')).toHaveClass(/compacta/);
    await page.locator('#lupa').click();
    await expect(page.locator('#q')).toBeFocused();
    await page.fill('#q', 'pizza');
    await expect(page.locator('[data-producto]:not([hidden])')).toHaveCount(4);
    await page.evaluate(() => scrollTo(0, 3000));
    await expect(page.locator('#q')).toBeVisible();
  });
});
