#!/usr/bin/env python3
"""Recorta las fotos de la carta impresa a /img (.webp) y rellena `img` en data/carta.json.

Uso: .venv/bin/python scripts/extraer-fotos.py
Lee scripts/recortes.json (coordenadas). Si cambia la carta, edita ese archivo y repite.
Productos sin recorte propio usan la foto de su categoría.
"""
import io, json, re, unicodedata
from pathlib import Path

import pymupdf
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
MAX_LADO, MAX_BYTES = 720, 150 * 1024


def slug(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def renderizar(pdf, pagina):
    p = pdf[pagina - 1]
    info = p.get_images()
    # resolución nativa de la imagen incrustada: no se pierde ni se inventa detalle
    escala = (info[0][2] / p.rect.width) if info else 2.0
    pm = p.get_pixmap(matrix=pymupdf.Matrix(escala, escala))
    return Image.open(io.BytesIO(pm.tobytes("png"))).convert("RGB")


def guardar_webp(im, ruta):
    im.thumbnail((MAX_LADO, MAX_LADO), Image.LANCZOS)
    for q in (82, 76, 70, 64, 58, 50):
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=q, method=6)
        if buf.tell() <= MAX_BYTES:
            break
    ruta.write_bytes(buf.getvalue())


def main():
    cfg = json.loads((RAIZ / "scripts/recortes.json").read_text())
    carta_ruta = RAIZ / "data/carta.json"
    carta = json.loads(carta_ruta.read_text())
    (RAIZ / "img").mkdir(exist_ok=True)
    pdfs, paginas = {}, {}

    def recorte(ref, destino):
        pg = cfg["paginas"][ref["pagina"]]
        key = ref["pagina"]
        if key not in paginas:
            pdf = pdfs.setdefault(pg["pdf"], pymupdf.open(RAIZ / "carta-original" / pg["pdf"]))
            paginas[key] = renderizar(pdf, pg["pagina"])
        im = paginas[key]
        fx, fy = im.width / pg["ref"][0], im.height / pg["ref"][1]
        x0, y0, x1, y1 = ref["caja"]
        guardar_webp(im.crop((round(x0 * fx), round(y0 * fy), round(x1 * fx), round(y1 * fy))), RAIZ / destino)
        return destino

    reales = json.loads((RAIZ / "scripts/fotos-reales.json").read_text())  # fotos del local: no se pisan con las del PDF
    hechas = {}
    for c in carta["categorias"]:
        ref_cat = cfg["categorias"].get(c["id"])
        if ref_cat and c["id"] in reales["categorias"]:
            hechas[("cat", c["id"])] = f"img/cat-{c['id']}.webp"
        if ref_cat and ("cat", c["id"]) not in hechas:
            hechas[("cat", c["id"])] = recorte(ref_cat, f"img/cat-{c['id']}.webp")
        for p in c["productos"]:
            ref = cfg["productos"].get(f"{c['id']}/{p['nombre']}")
            if f"{c['id']}/{p['nombre']}" in reales["productos"]:
                p["img"] = reales["productos"][f"{c['id']}/{p['nombre']}"]
            elif ref:
                p["img"] = recorte(ref, f"img/{c['id']}-{slug(p['nombre'])}.webp")
            elif ref_cat:
                p["img"] = hechas[("cat", c["id"])]
            else:
                p["img"] = ""
                print(f"SIN FOTO: {c['id']}/{p['nombre']}")
    carta_ruta.write_text(json.dumps(carta, ensure_ascii=False, indent=2) + "\n")
    print(f"{sum(1 for c in carta['categorias'] for p in c['productos'] if p['img'])} productos con foto")


if __name__ == "__main__":
    main()
