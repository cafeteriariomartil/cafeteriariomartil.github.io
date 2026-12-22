#!/usr/bin/env python3
"""Recorta a /img (.webp) las fotos de la carta impresa para los huecos de data/huecos-foto.json
y sincroniza `img` de data/carta.json con ese archivo.

Uso: .venv/bin/python scripts/extraer-fotos.py
- Los huecos con foto_actual "real" (foto del local) no se tocan. `img_pos` (object-position) sale de data/foco-fotos.json: «las fotos se encuadran por la caja de la comida».
- Las cajas de recorte están en scripts/recortes.json, por id de hueco.
- Solo las categorías con hueco principal llevan `img` (y `img_extra` si tienen más de uno; `img_vertical` si el hueco es `vertical`: el banner se muestra entero en 3:4);
  solo los productos con hueco propio llevan `img` (+ `img_ratio`, y `img_pos` si hay caja en foco-fotos.json). El resto no lleva foto.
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


def guardar_webp(im, ruta, lado=MAX_LADO, limite=MAX_BYTES):
    im = im.copy()
    im.thumbnail((lado, lado), Image.LANCZOS)
    for q in (82, 76, 70, 64, 58, 50):
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=q, method=6)
        if buf.tell() <= limite:
            break
    ruta.write_bytes(buf.getvalue())


def ratio(img):
    """Proporción ancho/alto del recorte final: la web muestra cada foto entera (sin recortar la comida)."""
    with Image.open(RAIZ / img) as im:
        return round(im.width / im.height, 2)


def main():
    cfg = json.loads((RAIZ / "scripts/recortes.json").read_text())
    huecos = json.loads((RAIZ / "data/huecos-foto.json").read_text())["huecos"]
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
        trozo = im.crop((round(x0 * fx), round(y0 * fy), round(x1 * fx), round(y1 * fy)))
        guardar_webp(trozo, RAIZ / destino)
        # versión grande para el visor, solo si el recorte del PDF da más de lo que ya usa la carta
        grande = RAIZ / "img/grande" / Path(destino).name
        if max(trozo.size) > MAX_LADO:
            grande.parent.mkdir(exist_ok=True)
            guardar_webp(trozo, grande, 1600, 350 * 1024)
        else:
            grande.unlink(missing_ok=True)

    for h in huecos:
        if h["foto_actual"] == "real":
            assert (RAIZ / h["img"]).exists(), f"falta la foto real {h['img']}"
        elif h["foto_actual"] == "PDF":
            recorte(cfg["huecos"][h["id"]], h["img"])

    focos = {f["hueco"]: f for f in json.loads((RAIZ / "data/foco-fotos.json").read_text())["fotos"]}
    recortadas = {h["id"] for h in huecos if h.get("carta_recortada")}
    pos = lambda hid: "%g%% %g%%" % tuple(focos[hid]["centro_en_recorte_pct"]) if hid in focos and hid not in recortadas else None
    por_cat, por_prod, pos_cat, pos_prod = {}, {}, {}, {}
    for h in huecos:
        if h["tipo"] == "principal":
            for c in [h["categoria"], *h.get("categorias_extra", [])]:
                por_cat.setdefault(c, []).append(h["img"])
            if pos(h["id"]):
                for c in [h["categoria"], *h.get("categorias_extra", [])]:
                    pos_cat[c] = pos(h["id"])
        elif h["foto_actual"] != "vacía":
            por_prod[(h["categoria"], h["producto"])] = h["img"]
            if pos(h["id"]):
                pos_prod[(h["categoria"], h["producto"])] = pos(h["id"])

    def grande(img):
        g = f"img/grande/{Path(img).name}"
        return g if (RAIZ / g).exists() else None

    nuevas = []
    for c in carta["categorias"]:
        d = {}
        for k, v in c.items():
            if k in ("img", "img_extra", "img_ratio", "img_pos", "img_vertical", "img_extra_ratio", "img_grande"):
                continue
            d[k] = v
            if k == "subtitulo" or (k == "nombre" and "subtitulo" not in c):
                fotos = por_cat.get(c["id"], [])
                if fotos:
                    d["img"] = fotos[0]
                    d["img_ratio"] = ratio(fotos[0])
                    if grande(fotos[0]):
                        d["img_grande"] = grande(fotos[0])
                if c["id"] in pos_cat:
                    d["img_pos"] = pos_cat[c["id"]]
                if len(fotos) > 1:
                    d["img_extra"] = fotos[1:]
                    d["img_extra_ratio"] = [ratio(f) for f in fotos[1:]]
        prods = []
        for p in c["productos"]:
            q = {}
            for k, v in p.items():
                if k in ("img", "img_pos", "img_ratio", "img_grande"):
                    continue
                if k == "alergenos" and (c["id"], p["nombre"]) in por_prod:
                    q["img"] = por_prod[(c["id"], p["nombre"])]
                    q["img_ratio"] = ratio(q["img"])
                    if grande(q["img"]):
                        q["img_grande"] = grande(q["img"])
                    if (c["id"], p["nombre"]) in pos_prod:
                        q["img_pos"] = pos_prod[(c["id"], p["nombre"])]
                q[k] = v
            prods.append(q)
        d["productos"] = prods
        nuevas.append(d)
    carta["categorias"] = nuevas
    carta_ruta.write_text(json.dumps(carta, ensure_ascii=False, indent=2) + "\n")

    usadas = {h["img"] for h in huecos if h["foto_actual"] != "vacía"}
    for f in sorted((RAIZ / "img").glob("*.webp")):
        if f"img/{f.name}" not in usadas:
            f.unlink()
            print("borrada sin uso:", f.name)
    for f in sorted((RAIZ / "img/grande").glob("*.webp")):
        if f"img/{f.name}" not in usadas:
            f.unlink()
            print("borrada sin uso: grande/", f.name)
    print(f"{sum(1 for h in huecos if h['tipo']=='principal')} huecos principales, {sum(1 for h in huecos if h['tipo']=='producto')} de producto; reales: {sum(1 for h in huecos if h['foto_actual']=='real')}")


if __name__ == "__main__":
    main()
