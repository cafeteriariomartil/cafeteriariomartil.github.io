// Valida data/carta.json contra el esquema de la carta. Uso: node scripts/validar-carta.mjs [ruta]
import { readFileSync, existsSync } from 'node:fs';

const ruta = process.argv[2] || new URL('../data/carta.json', import.meta.url).pathname;
const errores = [];
const err = (donde, msg) => errores.push(`${donde}: ${msg}`);
const esTexto = (v) => typeof v === 'string' && v.trim() !== '';
const RAIZ = new URL('../', import.meta.url).pathname;
const esImg = (v) => typeof v === 'string' && /^img\/[a-z0-9-]+\.webp$/.test(v);
const esGrande = (v) => typeof v === 'string' && /^img\/grande\/[a-z0-9-]+\.webp$/.test(v);
const esRatio = (v) => typeof v === 'number' && v >= 0.3 && v <= 4;
const esPos = (v) => typeof v === 'string' && /^\d{1,3}(\.\d)?% \d{1,3}(\.\d)?%$/.test(v);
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
else if ('maps' in d.info && (typeof d.info.maps !== 'string' || (d.info.maps !== '' && !/^https:\/\//.test(d.info.maps)))) err('info.maps', 'debe ser "" o una URL https');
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
  if ('img' in c && !esImg(c.img)) err(dc, 'img debe ser img/<nombre>.webp');
  if ('img_grande' in c && (!esGrande(c.img_grande) || !('img' in c) || !existsSync(RAIZ + c.img_grande))) err(dc, 'img_grande debe ser un img/grande/<nombre>.webp existente y requiere img');
  if ('img_extra' in c && (!('img' in c) || !Array.isArray(c.img_extra) || !c.img_extra.every(esImg))) err(dc, 'img_extra debe ser array de img/<nombre>.webp y requiere img');
  if ('img_extra_ratio' in c && (!Array.isArray(c.img_extra_ratio) || !Array.isArray(c.img_extra) || c.img_extra_ratio.length !== c.img_extra.length || !c.img_extra_ratio.every(esRatio))) err(dc, 'img_extra_ratio debe tener un número por cada img_extra');
  if ('img_pos' in c && (!esPos(c.img_pos) || !('img' in c))) err(dc, 'img_pos debe ser "x% y%" y requiere img');
  if ('img_ratio' in c && (!esRatio(c.img_ratio) || !('img' in c))) err(dc, 'img_ratio debe ser un número (ancho/alto) y requiere img');
  for (const f of [c.img, ...(c.img_extra || [])]) if (esImg(f) && !existsSync(RAIZ + f)) err(dc, `no existe ${f}`);
  if (!Array.isArray(c.productos) || c.productos.length === 0) { err(dc, 'productos debe ser array no vacío'); continue; }
  for (const [j, p] of c.productos.entries()) {
    const dp = `${dc}.productos[${j}]${p?.nombre ? ` (${p.nombre})` : ''}`;
    if (!esTexto(p.nombre)) err(dp, 'nombre obligatorio');
    if (!esNum(p.precio)) err(dp, 'precio debe ser número ≥ 0');
    for (const k of ['nombre_ca', 'descripcion']) if (k in p && !esTexto(p[k])) err(dp, `${k} debe ser texto no vacío`);
    if ('desde' in p && typeof p.desde !== 'boolean') err(dp, 'desde debe ser booleano');
    if (typeof p.disponible !== 'boolean') err(dp, 'disponible debe ser booleano');
    if ('img' in p && !esImg(p.img)) err(dp, 'img (solo si tiene foto propia) debe ser img/<nombre>.webp');
    if ('img_grande' in p && (!esGrande(p.img_grande) || !('img' in p) || !existsSync(RAIZ + p.img_grande))) err(dp, 'img_grande debe ser un img/grande/<nombre>.webp existente y requiere img');
    if ('img_ratio' in p && (!esRatio(p.img_ratio) || !('img' in p))) err(dp, 'img_ratio debe ser un número (ancho/alto) y requiere img');
    if ('img_pos' in p && (!esPos(p.img_pos) || !('img' in p))) err(dp, 'img_pos debe ser "x% y%" y requiere img');
    if (esImg(p.img) && !existsSync(RAIZ + p.img)) err(dp, `no existe ${p.img}`);
    if (!Array.isArray(p.alergenos) || !p.alergenos.every(esTexto)) err(dp, 'alergenos debe ser array de textos');
    for (const k of ['opciones', 'etiquetas']) if (k in p && (!Array.isArray(p[k]) || !p[k].every(esTexto))) err(dp, `${k} debe ser array de textos`);
  }
}

// Coherencia con data/huecos-foto.json: la foto de cada hueco está en carta.json y no hay fotos fuera de los huecos.
try {
  const hu = JSON.parse(readFileSync(new URL('../data/huecos-foto.json', import.meta.url).pathname, 'utf8')).huecos;
  const idsH = new Set();
  const fotosCat = {}, fotosProd = {};
  for (const h of hu) {
    if (idsH.has(h.id)) err(`hueco ${h.id}`, 'id duplicado'); idsH.add(h.id);
    if (!['principal', 'producto'].includes(h.tipo)) err(`hueco ${h.id}`, 'tipo debe ser principal o producto');
    if (!['real', 'PDF', 'vacía'].includes(h.foto_actual)) err(`hueco ${h.id}`, 'foto_actual debe ser real, PDF o vacía');
    const cat = d.categorias.find((c) => c.id === h.categoria);
    if (!cat) { err(`hueco ${h.id}`, `categoría ${h.categoria} no existe`); continue; }
    if (h.foto_actual === 'vacía') continue;
    if (h.tipo === 'principal') for (const c of [h.categoria, ...(h.categorias_extra || [])]) (fotosCat[c] ||= []).push(h.img);
    else {
      if (!cat.productos.some((p) => p.nombre === h.producto)) err(`hueco ${h.id}`, `producto ${h.producto} no existe`);
      fotosProd[`${h.categoria}/${h.producto}`] = h.img;
    }
  }
  for (const c of d.categorias) {
    const esp = fotosCat[c.id] || [];
    const real = [c.img, ...(c.img_extra || [])].filter(Boolean);
    if (JSON.stringify(esp) !== JSON.stringify(real)) err(`categoría ${c.id}`, `fotos ${JSON.stringify(real)} no coinciden con huecos-foto.json ${JSON.stringify(esp)}`);
    if (!!c.img && !c.img_ratio) err(`categoría ${c.id}`, 'falta img_ratio (ejecuta extraer-fotos.py)');
    for (const p of c.productos) if (p.img && !p.img_ratio) err(`${c.id}/${p.nombre}`, 'falta img_ratio (ejecuta extraer-fotos.py)');
    for (const p of c.productos) if ((p.img || undefined) !== fotosProd[`${c.id}/${p.nombre}`]) err(`${c.id}/${p.nombre}`, 'img no coincide con huecos-foto.json (solo los huecos de producto llevan foto)');
  }
} catch (e) { err('data/huecos-foto.json', e.message); }

if (errores.length) {
  console.error(`carta.json no cumple el esquema (${errores.length} errores):\n- ` + errores.join('\n- '));
  process.exit(2);
}
const n = d.categorias.reduce((a, c) => a + c.productos.length, 0);
console.log(`carta.json OK: ${d.categorias.length} categorías, ${n} productos`);
