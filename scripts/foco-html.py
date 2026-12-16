#!/usr/bin/env python3
"""Genera fotos-local/foco.html: cada foto real con su caja de comida dibujada sobre el original,
el recorte final y cómo se ve en miniatura y banner. Uso: .venv/bin/python scripts/foco-html.py"""
import json, html
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw

RAIZ = Path(__file__).resolve().parent.parent
F = json.loads((RAIZ / "data/foco-fotos.json").read_text())["fotos"]
(RAIZ / "fotos-local/foco").mkdir(parents=True, exist_ok=True)
cards = []
for f in sorted(F, key=lambda f: ("⚠" not in f["nota"], f["hueco"])):
    p = f["archivo"][:8]
    im = ImageOps.exif_transpose(Image.open(RAIZ / "fotos-local" / f["archivo"])).convert("RGB")
    im.thumbnail((800, 800)); w, h = im.size
    d = ImageDraw.Draw(im)
    v = f["ventana"]; d.rectangle([v[0] * w, v[1] * h, v[2] * w - 1, v[3] * h - 1], outline=(255, 235, 0), width=3)
    b = f["caja"]; d.rectangle([b[0] * w, b[1] * h, b[2] * w, b[3] * h], outline=(255, 40, 40), width=4)
    x, y = f["centro"][0] * w, f["centro"][1] * h
    d.line([x - 14, y, x + 14, y], fill=(255, 40, 40), width=3); d.line([x, y - 14, x, y + 14], fill=(255, 40, 40), width=3)
    im.save(RAIZ / f"fotos-local/foco/{p}.jpg", quality=82)
    pos = "%g%% %g%%" % tuple(f["centro_en_recorte_pct"])
    r = Image.open(RAIZ / f["img"]).size
    sq = min(1.5, max(0.75, r[0] / r[1]))
    warn = " warn" if "⚠" in f["nota"] else ""
    cards.append(f'''<section class="f{warn}"><div class="im"><img src="foco/{p}.jpg" alt=""><small>Original · caja roja = comida, marco amarillo = zona recortada</small></div>
<div class="im"><img src="../{f['img']}" alt=""><small>Recorte final ({f['aspecto']}, zoom {f['zoom']}, comida al {f['ocupa_pct']} % del encuadre)</small></div>
<div class="pv"><div class="sq" style="aspect-ratio:{sq}"><img src="../{f['img']}" style="object-position:{pos}" alt=""></div><small>Miniatura en la web</small><div class="bn" style="aspect-ratio:{min(2.7, max(0.75, r[0] / r[1]))}"><img src="../{f['img']}" style="object-position:{pos}" alt=""></div><small>Banner en la web (proporción del recorte)</small></div>
<div class="tx"><h3>{html.escape(f['hueco'])}</h3><p>{html.escape(f['nota'])}</p><code>caja {f['caja']} · centro {f['centro']} · object-position {pos}</code></div></section>''')
(RAIZ / "fotos-local/foco.html").write_text(f'''<!DOCTYPE html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Foco de las fotos</title>
<style>body{{font:15px/1.4 system-ui;margin:0;padding:16px;background:#f4e7c8;color:#2a170a}}h1{{margin:0 0 4px}}.f{{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) 190px minmax(0,1fr);gap:14px;background:#fff;border-radius:10px;padding:12px;margin:0 0 14px;border-left:8px solid #3a8a4a}}.f.warn{{border-color:#e6a100}}
.im img{{width:100%;height:auto;display:block;border-radius:6px;max-height:70vh;object-fit:contain;background:#eee}}small{{display:block;color:#6b5238;font-size:12px;margin:3px 0 8px}}
.sq{{width:88px;border-radius:10px;overflow:hidden;border:1px solid #b8893a}}.bn{{width:100%;max-height:260px;border-radius:10px;overflow:hidden;border:1px solid #b8893a}}.sq img,.bn img{{width:100%;height:100%;object-fit:cover;display:block}}
h3{{margin:0 0 6px;font-size:14px}}p{{margin:0 0 8px}}code{{font-size:11px;color:#555;word-break:break-all}}.warn p{{color:#8a4b00}}@media(max-width:900px){{.f{{grid-template-columns:1fr 1fr}}}}</style>
<h1>Foco de las fotos</h1><p>Primero las que tienen aviso (borde naranja). Caja roja = comida; marco amarillo = lo que queda en el recorte; a la derecha, cómo se ve en miniatura y en banner.</p>{"".join(cards)}</html>''')
print(len(cards), "fotos → fotos-local/foco.html")
