---
name: verificar
description: Verifica una tarea terminada de la carta Río Martil: valida carta.json, corre Playwright, revisa el diff y comprueba que no se debilitaron tests. Úsala al acabar cada tarea, antes de marcarla hecha.
---

# Verificar

1. Ejecuta `bash .claude/skills/verificar/check.sh`. Imprime evidencia: validación del JSON, salida de Playwright, capturas generadas, archivos del diff y avisos.
2. Lee el diff (`git diff` y `git diff --cached`) y no te fíes solo de tu resumen.
3. Si el script avisa de tests debilitados (expects borrados, `skip`, `.only`), restaura el test o justifícalo en BACKLOG.md y añade la línea exacta del expect a `sustituciones.txt` (con el test que lo sustituye y por qué cubre lo mismo o más). Solo esas líneas exactas se toleran; el resto de expects eliminados sigue marcando FALLOS. `VERIFICAR_BASE=<commit>` compara contra otro commit.
4. Informa con evidencia: salida del script y rutas de `screenshots/*.png`. Si algo falla, di qué y no marques la tarea como hecha.
5. Avisa de cualquier archivo tocado fuera del plan de BACKLOG.md.
