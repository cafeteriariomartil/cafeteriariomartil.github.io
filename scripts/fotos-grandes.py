#!/usr/bin/env python3
"""Versiones grandes (img/grande/, ≤1600 px) de las fotos reales, para el visor de la carta.

Uso: .venv/bin/python scripts/fotos-grandes.py && .venv/bin/python scripts/extraer-fotos.py
Mismos ajustes de color que la foto de la carta, pero con la foto entera (aspecto original, sin zoom).
Un hueco con "grande_recortada": true conserva su encuadre (p. ej. para no sacar a una persona).
Nunca amplía. Regenera todas y apunta en el hueco de qué original salió (`grande_de`).
"""
import hashlib, io, json, shutil, subprocess, tempfile
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
CLIENTE = Path.home() / "Fotos-clientes/rio-martil"
EDITOR = Path.home() / ".claude/skills/editar-fotos"
MAX_LADO, MAX_BYTES = 1600, 350 * 1024

md5 = lambda f: hashlib.md5(f.read_bytes()).hexdigest()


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
            if not h.get("grande_recortada"):
                a.pop("foco", None)
                a.update(aspecto="original", zoom=1.0)
            propios[nombre] = a
        Path(tmp, "ajustes.json").write_text(json.dumps(propios))
        subprocess.run([EDITOR / ".venv/bin/python", EDITOR / "scripts/editar.py", ent, sal,
                        "--preset", "comida", "--ajustes", Path(tmp, "ajustes.json")], check=True)
        for h in reales:
            nombre = Path(h["img"]).stem
            im = Image.open(sal / f"{nombre}.jpg").convert("RGB")
            im.thumbnail((MAX_LADO, MAX_LADO), Image.LANCZOS)
            for q in (82, 76, 70, 64, 58, 50, 42):
                buf = io.BytesIO()
                im.save(buf, "WEBP", quality=q, method=6)
                if buf.tell() <= MAX_BYTES:
                    break
            (destino / f"{nombre}.webp").write_bytes(buf.getvalue())
            h["grande_de"] = h["origen_real"]
    ruta.write_text(json.dumps(datos, ensure_ascii=False, indent=1) + "\n")
    print(f"{len(reales)} fotos grandes en img/grande/")


if __name__ == "__main__":
    main()
