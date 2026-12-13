// Lighthouse móvil sobre la carta local. Uso: node scripts/lighthouse.mjs [url]
// Usa el Chromium de Playwright. Sale con 1 si Performance o Accessibility < 95.
import { chromium } from '@playwright/test';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const url = process.argv[2] || 'http://localhost:8123/';
const servidor = process.argv[2] ? null : spawn('node', ['scripts/servidor.mjs', '8123'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));

const chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox'] });
let resultado;
try {
  resultado = await lighthouse(url, { port: chrome.port, output: 'json', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'], formFactor: 'mobile', screenEmulation: { mobile: true, width: 375, height: 812, deviceScaleFactor: 2, disabled: false } });
} finally {
  await chrome.kill();
  servidor?.kill();
}
const c = resultado.lhr.categories;
const nota = Object.fromEntries(Object.entries(c).map(([k, v]) => [k, Math.round(v.score * 100)]));
mkdirSync('screenshots', { recursive: true });
writeFileSync('screenshots/lighthouse.json', JSON.stringify(resultado.lhr, null, 1));
console.log('Lighthouse móvil:', nota);
const m = resultado.lhr.audits;
console.log(`LCP ${m['largest-contentful-paint'].displayValue} · CLS ${m['cumulative-layout-shift'].displayValue} · TBT ${m['total-blocking-time'].displayValue} · FCP ${m['first-contentful-paint'].displayValue}`);
for (const [k, v] of Object.entries(resultado.lhr.audits)) if (v.score !== null && v.score < 0.9 && v.scoreDisplayMode !== 'informative') console.log(' -', k, v.score, v.displayValue || '');
process.exit(nota.performance >= 95 && nota.accessibility >= 95 ? 0 : 1);
