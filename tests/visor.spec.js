const { test, expect } = require('@playwright/test');
const carta = require('../data/carta.json');

const cheesecake = carta.categorias.flatMap((c) => c.productos).find((p) => p.nombre === 'Cheesecake');
const boton = (page) => page.getByRole('button', { name: 'Ampliar foto de Cheesecake' });
const visor = (page) => page.getByRole('dialog');
const y = (page) => page.evaluate(() => Math.round(scrollY));

async function abrir(page) {
  await page.goto('/');
  await boton(page).scrollIntoViewIfNeeded();
  await boton(page).click();
  await expect(visor(page)).toBeVisible();
}

for (const [nombre, width, height] of [['móvil', 375, 812], ['escritorio', 1280, 800]]) {
  test.describe(`visor ${nombre}`, () => {
    test.use({ viewport: { width, height } });

    test('la imagen grande solo se pide al abrir', async ({ page }) => {
      const pedidas = [];
      page.on('request', (r) => { if (r.url().includes('/img/grande/')) pedidas.push(new URL(r.url()).pathname); });
      await page.goto('/');
      await page.evaluate(async () => {
        for (let p = 0; p < document.body.scrollHeight; p += 400) { scrollTo(0, p); await new Promise((r) => setTimeout(r, 5)); }
      });
      await page.waitForLoadState('networkidle');
      expect(pedidas).toEqual([]);
      await boton(page).click();
      await expect.poll(() => pedidas).toEqual([`/${cheesecake.img_grande}`]);
    });

    test('muestra la foto entera con nombre y precio, sin ampliarla, con la X visible', async ({ page }) => {
      await abrir(page);
      const foto = visor(page).getByRole('img', { name: 'Cheesecake' });
      await expect.poll(() => foto.evaluate((i) => i.naturalWidth)).toBeGreaterThan(0);
      await expect(visor(page).getByRole('heading')).toHaveText('Cheesecake');
      await expect(visor(page).locator('#visor-precio')).toHaveText(/^4,00\s€$/);
      const m = await foto.evaluate((i) => { const r = i.getBoundingClientRect(); return { w: r.width, h: r.height, nw: i.naturalWidth, nh: i.naturalHeight, b: r.bottom, pie: document.querySelector('.visor-pie').getBoundingClientRect().top }; });
      expect(m.w).toBeLessThanOrEqual(m.nw);
      expect(Math.abs(m.w / m.h - m.nw / m.nh)).toBeLessThan(0.02);
      expect(m.b).toBeLessThanOrEqual(m.pie);
      await expect(visor(page).getByRole('button', { name: 'Cerrar' })).toBeInViewport();
    });

    for (const [como, cerrar] of [
      ['la X', (page) => page.getByRole('button', { name: 'Cerrar' }).click()],
      ['Esc', (page) => page.keyboard.press('Escape')],
      ['atrás', (page) => page.goBack()],
      ['tocar fuera', (page) => page.mouse.click(5, 100)],
    ]) {
      test(`cierra con ${como}: sigue en la carta, mismo scroll y foco en la foto`, async ({ page }) => {
        await abrir(page);
        const antes = await y(page);
        const url = page.url();
        await cerrar(page);
        await expect(visor(page)).toBeHidden();
        await expect(boton(page)).toBeFocused();
        await expect.poll(() => page.evaluate(() => history.state)).toBeNull();
        expect(page.url()).toBe(url);
        expect(Math.abs((await y(page)) - antes)).toBeLessThanOrEqual(1);
        // se puede volver a abrir y el scroll sigue libre
        await boton(page).click();
        await expect(visor(page)).toBeVisible();
        await page.keyboard.press('Escape');
        await page.mouse.wheel(0, 300);
        await expect.poll(() => y(page)).toBeGreaterThan(antes);
      });
    }

    test('el foco no sale del visor y el fondo no hace scroll', async ({ page }) => {
      await abrir(page);
      const antes = await y(page);
      for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: 'Cerrar' })).toBeFocused();
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(150);
      expect(await y(page)).toBe(antes);
    });

    test('el banner de categoría abre solo con el nombre, sin precio', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('button', { name: 'Ampliar foto de Zumos' }).click();
      await expect(visor(page).getByRole('heading')).toHaveText('Zumos');
      await expect(visor(page).locator('#visor-precio')).toBeEmpty();
      await expect(visor(page).locator('#visor-precio')).toBeHidden();
    });
  });
}

test.describe('gestos en móvil', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  async function tocar(page, pasos) {
    const cdp = await page.context().newCDPSession(page);
    const puntos = (p) => p.map(([x, yy], id) => ({ x, y: yy, id }));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: puntos(pasos[0]) });
    for (const p of pasos.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: puntos(p) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  test('dos dedos amplían la foto y no cierran; la página no hace zoom', async ({ page }) => {
    await abrir(page);
    await tocar(page, [[[160, 350], [220, 350]], [[130, 350], [250, 350]], [[100, 350], [280, 350]]]);
    await expect.poll(() => page.locator('#visor-foto').evaluate((i) => new DOMMatrix(getComputedStyle(i).transform).a)).toBeGreaterThan(2);
    await expect(visor(page)).toBeVisible();
    expect(await page.evaluate(() => visualViewport.scale)).toBe(1);
  });

  test('deslizar hacia abajo cierra', async ({ page }) => {
    await abrir(page);
    await tocar(page, [[[187, 300]], [[187, 360]], [[187, 430]], [[187, 500]]]);
    await expect(visor(page)).toBeHidden();
    await expect.poll(() => page.evaluate(() => history.state)).toBeNull();
  });
});
