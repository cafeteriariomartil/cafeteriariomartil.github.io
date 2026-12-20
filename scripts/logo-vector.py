#!/usr/bin/env python3
"""Vectoriza el logo original en negro: fotos-local/LOGORIOMARTIL.jpg → print/logo-rio-martil-negro.svg.
El fondo (cuadriculado gris/blanco poco saturado) se descarta por saturación, igual que en img/logo-rio-martil.png;
el dorado se convierte en silueta negra y se traza con potrace (paquete `potracer`).
Uso: .venv/bin/python scripts/logo-vector.py"""
from pathlib import Path
import numpy as np
import potrace
from PIL import Image, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
a = np.asarray(Image.open(RAIZ / "fotos-local/LOGORIOMARTIL.jpg").convert("RGB")).astype(np.float32)
mx, mn = a.max(2), a.min(2)
sat = (mx - mn) / np.maximum(mx, 1)
loc = np.asarray(Image.fromarray((sat * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))).astype(np.float32) / 255
al = np.clip(sat / np.clip(loc, 0.55, 1.0), 0, 1)
masa = (al > 0.30) & (sat >= 0.07)
# brillos blancos dentro del dorado: se rellenan si están rodeados de dorado
den = np.asarray(Image.fromarray((masa * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(6))).astype(np.float32) / 255
masa |= den > 0.72
bm = potrace.Bitmap(~masa)  # potracer traza los píxeles False: se invierte la máscara
curvas = bm.trace(turdsize=12, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY, alphamax=1.0, opticurve=True, opttolerance=0.4)
h, w = masa.shape
d = []
for c in curvas:
    s = c.start_point
    p = [f"M{s.x:.1f} {s.y:.1f}"]
    for seg in c.segments:
        if seg.is_corner:
            p.append(f"L{seg.c.x:.1f} {seg.c.y:.1f}L{seg.end_point.x:.1f} {seg.end_point.y:.1f}")
        else:
            p.append(f"C{seg.c1.x:.1f} {seg.c1.y:.1f} {seg.c2.x:.1f} {seg.c2.y:.1f} {seg.end_point.x:.1f} {seg.end_point.y:.1f}")
    d.append("".join(p) + "Z")
# recorte al contenido
ys, xs = np.where(masa)
x0, y0, x1, y1 = xs.min() - 6, ys.min() - 6, xs.max() + 6, ys.max() + 6
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0} {y0} {x1 - x0} {y1 - y0}" role="img" aria-label="Cafetería Río Martil · Tetería">'
       f'<path fill="#000" fill-rule="evenodd" d="{"".join(d)}"/></svg>\n')
destino = RAIZ / "print/logo-rio-martil-negro.svg"
destino.write_text(svg)
print(destino, f"{len(svg) // 1024} KB, {len(curvas)} contornos")
