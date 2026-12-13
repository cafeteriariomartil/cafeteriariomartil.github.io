#!/bin/bash
# Stop: valida la carta y corre Playwright. Si falla: exit 2 y no se termina.
cd "$(dirname "$0")/../.." || exit 0
if [ ! -f index.html ]; then
  echo "stop-tests: aún no hay index.html; tests omitidos (se activan al crear la web)." >&2
  exit 0
fi
node scripts/validar-carta.mjs >&2 || exit 2
out=$(npx playwright test 2>&1) || { echo "$out" | tail -40 >&2; echo "Tests de Playwright fallan: no terminar." >&2; exit 2; }
exit 0
