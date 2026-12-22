#!/usr/bin/env python3
"""Versiones grandes (img/grande/, ≤1600 px) de las fotos reales, para el visor de la carta.

Uso: npm run fotos (este script y después extraer-fotos.py)
Mismos ajustes de color que la foto de la carta. Encuadre: la caja de la comida de data/foco-fotos.json
con un margen del 17,5 % por lado, para no sacar el local ni a los clientes. Si con eso aún sale alguien,
el hueco lleva "grande_caja": [x0, y0, x1, y1] (0–1) y se usa tal cual.
Con "carta_recortada": true la foto de la carta (img/) sale del mismo encuadre sin personas, en lugar
del recorte de ajustes.json. Para darle proporción solo se amplía hacia abajo (la gente está arriba).
Nunca amplía. Regenera todas y apunta en el hueco de qué original salió (`grande_de`).
"""
import hashlib, io, json, shutil, subprocess, tempfile
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
CLIENTE = Path.home() / "Fotos-clientes/rio-martil"
EDITOR = Path.home() / ".claude/skills/editar-fotos"
MAX_LADO, MAX_BYTES = 1600, 350 * 1024
MARGEN = 0.175

md5 = lambda f: hashlib.md5(f.read_bytes()).hexdigest()


def guardar(im, ruta, lado, limite):
    im = im.copy()
    im.thumbnail((lado, lado), Image.LANCZOS)
    while True:
        for q in (82, 76, 70, 64, 58, 50):
            buf = io.BytesIO()
            im.save(buf, "WEBP", quality=q, method=6)
            if buf.tell() <= limite:
                ruta.write_bytes(buf.getvalue())
                return
        im.thumbnail((int(im.width * 0.9), int(im.height * 0.9)), Image.LANCZOS)


def recorte_carta(im, caja, max_ratio):
    """Si la caja es más ancha que lo que muestra la web, crece hacia abajo y, si no basta, se estrecha."""
    x0, y0, x1, y1 = caja
    y1 = max(y1, min(im.height, y0 + round((x1 - x0) / max_ratio)))
    ancho = min(x1 - x0, round((y1 - y0) * max_ratio))
    x0 += (x1 - x0 - ancho) // 2
    return im.crop((x0, y0, x0 + ancho, y1))


def main():
    ruta = RAIZ / "data/huecos-foto.json"
    datos = json.loads(ruta.read_text())
    ajustes = json.loads((CLIENTE / "ajustes.json").read_text())
    # la clave de ajustes.json es el nombre de la copia en entrada/: se localiza por contenido
    copias = {}
    for f in sorted((CLIENTE / "entrada").iterdir()):
        if f.name in ajustes:
            copias[md5(f)] = f.name
    reales = [h for h in datos["huecos"] if h["foto_actual"] == "real"]
    destino = RAIZ / "img/grande"
    cajas = {f["hueco"]: f["caja"] for f in json.loads((RAIZ / "data/foco-fotos.json").read_text())["fotos"]}
    destino.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        ent, sal = Path(tmp, "entrada"), Path(tmp, "editadas")
        ent.mkdir()
        propios = {"*": ajustes.get("*", {})}
        for h in reales:
            original = RAIZ / "fotos-local" / h["origen_real"]
            nombre = Path(h["img"]).stem + ".jpg"
            shutil.copy(original, ent / nombre)
            # si la copia de entrada/ no es idéntica (p. ej. se giró a mano), manda la copia: es la publicada
            clave = copias.get(md5(original))
            if not clave and nombre in ajustes and (CLIENTE / "entrada" / nombre).exists():
                clave = nombre
                shutil.copy(CLIENTE / "entrada" / nombre, ent / nombre)
                print("copia distinta del original (revisar):", nombre)
            assert clave, f"sin ajustes para {h['id']} ({h['origen_real']})"
            a = dict(ajustes[clave])
            a.pop("foco", None)
            a.update(aspecto="original", zoom=1.0)
            propios[nombre] = a
        Path(tmp, "ajustes.json").write_text(json.dumps(propios))
        subprocess.run([EDITOR / ".venv/bin/python", EDITOR / "scripts/editar.py", ent, sal,
                        "--preset", "comida", "--ajustes", Path(tmp, "ajustes.json")], check=True)
        for h in reales:
            nombre = Path(h["img"]).stem
            im = Image.open(sal / f"{nombre}.jpg").convert("RGB")
            caja = h.get("grande_caja")
            if not caja:
                x0, y0, x1, y1 = cajas[h["id"]]
                mx, my = (x1 - x0) * MARGEN, (y1 - y0) * MARGEN
                caja = [max(0, x0 - mx), max(0, y0 - my), min(1, x1 + mx), min(1, y1 + my)]
            entera = im
            px = [round(v * (im.width if i % 2 == 0 else im.height)) for i, v in enumerate(caja)]
            im = im.crop(tuple(px))
            if h.get("carta_recortada"):
                guardar(recorte_carta(entera, px, 1.5 if h["tipo"] == "producto" else 2.7),
                        RAIZ / h["img"], 960, 150 * 1024)
            guardar(im, destino / f"{nombre}.webp", MAX_LADO, MAX_BYTES)
            h["grande_de"] = h["origen_real"]
    ruta.write_text(json.dumps(datos, ensure_ascii=False, indent=1) + "\n")
    print(f"{len(reales)} fotos grandes en img/grande/")


if __name__ == "__main__":
    main()
