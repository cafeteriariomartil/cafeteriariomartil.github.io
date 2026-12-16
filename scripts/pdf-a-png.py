#!/usr/bin/env python3
"""Rasteriza cada página de un PDF a PNG (150 ppp) y escribe el texto del PDF. Uso: pdf-a-png.py salida_dir pdf..."""
import sys
from pathlib import Path
import fitz  # PyMuPDF

out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
for f in sys.argv[2:]:
    doc = fitz.open(f)
    for i, page in enumerate(doc):
        page.get_pixmap(dpi=150).save(out / f"{Path(f).stem}-p{i + 1}.png")
    (out / f"{Path(f).stem}.txt").write_text("".join(p.get_text() for p in doc))
