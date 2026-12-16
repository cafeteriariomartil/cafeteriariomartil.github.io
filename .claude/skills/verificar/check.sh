#!/bin/bash
# Evidencia de verificación. Sale con 1 si algo falla.
cd "$(dirname "$0")/../../.." || exit 1
fallo=0
echo "## 1. Esquema de carta.json"
node scripts/validar-carta.mjs || fallo=1
echo; echo "## 2. Playwright"
if [ -f index.html ]; then
  npx playwright test 2>&1 | tail -25; [ "${PIPESTATUS[0]}" -eq 0 ] || fallo=1
else
  echo "(sin index.html todavía: tests omitidos)"
fi
echo; echo "## 3. Capturas"
ls -la screenshots/*.png 2>/dev/null || echo "(ninguna)"
echo; echo "## 4. Diff (archivos)"
git status --short; git diff HEAD --stat | tail -15
echo; echo "## 5. Tests debilitados"
base=$(git rev-parse HEAD 2>/dev/null)
d=$(git diff ${VERIFICAR_BASE:-HEAD} -- tests/ )
just=$(grep -vE '^(#|[[:space:]]*$)' "$(dirname "$0")/sustituciones.txt" 2>/dev/null | sort -u)
perdidos=$(comm -23 <(echo "$d" | grep -E '^-[^-].*expect\(' | sed -E 's/^-[[:space:]]*//' | sort -u) <(echo "$d" | grep -E '^\+[^+]' | sed -E 's/^\+[[:space:]]*//' | sort -u))
# quita solo las líneas exactas justificadas en sustituciones.txt
[ -n "$just" ] && perdidos=$(comm -23 <(echo "$perdidos" | sort -u) <(echo "$just"))
if [ -n "$perdidos" ]; then echo "AVISO: expect(...) eliminados de tests/:"; echo "$perdidos"; fallo=1; fi
if echo "$d" | grep -E '^\+.*(test\.skip|\.only\(|test\.fixme|xtest)' >/dev/null; then echo "AVISO: skip/only/fixme añadido"; fallo=1; fi
[ $fallo -eq 0 ] && echo "ninguno"
echo; [ $fallo -eq 0 ] && echo "VERIFICAR: OK" || echo "VERIFICAR: FALLOS"
exit $fallo
