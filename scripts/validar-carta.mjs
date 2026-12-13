// Valida data/carta.json contra el esquema de la carta. Uso: node scripts/validar-carta.mjs [ruta]
import { readFileSync } from 'node:fs';

const ruta = process.argv[2] || new URL('../data/carta.json', import.meta.url).pathname;
const errores = [];
const err = (donde, msg) => errores.push(`${donde}: ${msg}`);
const esTexto = (v) => typeof v === 'string' && v.trim() !== '';
const esNum = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;

let d;
try {
  d = JSON.parse(readFileSync(ruta, 'utf8'));
} catch (e) {
  console.error(`JSON inválido en ${ruta}: ${e.message}`);
  process.exit(2);
}

const INFO_TXT = ['nombre', 'subtitulo', 'lema', 'lema_ca', 'valores', 'moneda', 'instagram', 'tiktok', 'direccion', 'telefono', 'whatsapp', 'horario'];
if (typeof d.info !== 'object' || d.info === null) err('info', 'falta el objeto info');
else for (const k of INFO_TXT) if (typeof d.info[k] !== 'string') err(`info.${k}`, 'debe ser texto (puede ser "")');

if (!Array.isArray(d.categorias) || d.categorias.length === 0) err('categorias', 'debe ser un array no vacío');
const ids = new Set();
for (const [i, c] of (d.categorias || []).entries()) {
  const dc = `categorias[${i}]${c?.id ? ` (${c.id})` : ''}`;
  if (!esTexto(c.id) || !/^[a-z0-9-]+$/.test(c.id)) err(dc, 'id obligatorio (a-z, 0-9, guiones)');
  else if (ids.has(c.id)) err(dc, 'id duplicado');
  else ids.add(c.id);
  if (!esTexto(c.nombre)) err(dc, 'nombre obligatorio');
  if ('subtitulo' in c && !esTexto(c.subtitulo)) err(dc, 'subtitulo debe ser texto no vacío');
  if ('extras' in c) {
    if (!Array.isArray(c.extras)) err(dc, 'extras debe ser array');
    else c.extras.forEach((x, j) => { if (!esTexto(x.nombre) || !esNum(x.precio)) err(`${dc}.extras[${j}]`, 'requiere nombre y precio'); });
  }
  if (!Array.isArray(c.productos) || c.productos.length === 0) { err(dc, 'productos debe ser array no vacío'); continue; }
  for (const [j, p] of c.productos.entries()) {
    const dp = `${dc}.productos[${j}]${p?.nombre ? ` (${p.nombre})` : ''}`;
    if (!esTexto(p.nombre)) err(dp, 'nombre obligatorio');
    if (!esNum(p.precio)) err(dp, 'precio debe ser número ≥ 0');
    for (const k of ['nombre_ca', 'descripcion']) if (k in p && !esTexto(p[k])) err(dp, `${k} debe ser texto no vacío`);
    if ('desde' in p && typeof p.desde !== 'boolean') err(dp, 'desde debe ser booleano');
    if (typeof p.disponible !== 'boolean') err(dp, 'disponible debe ser booleano');
    if (typeof p.img !== 'string') err(dp, 'img debe ser texto (puede ser "")');
    if (!Array.isArray(p.alergenos) || !p.alergenos.every(esTexto)) err(dp, 'alergenos debe ser array de textos');
    for (const k of ['opciones', 'etiquetas']) if (k in p && (!Array.isArray(p[k]) || !p[k].every(esTexto))) err(dp, `${k} debe ser array de textos`);
  }
}

if (errores.length) {
  console.error(`carta.json no cumple el esquema (${errores.length} errores):\n- ` + errores.join('\n- '));
  process.exit(2);
}
const n = d.categorias.reduce((a, c) => a + c.productos.length, 0);
console.log(`carta.json OK: ${d.categorias.length} categorías, ${n} productos`);
