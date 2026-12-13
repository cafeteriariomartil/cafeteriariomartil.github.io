#!/bin/bash
# PostToolUse (Edit|Write|MultiEdit): si se tocó data/carta.json, valida el esquema.
f=$(python3 -I -c 'import sys,json;print(json.load(sys.stdin).get("tool_input",{}).get("file_path",""))' 2>/dev/null)
case "$f" in
  */data/carta.json|data/carta.json)
    cd "$(dirname "$0")/../.." && node scripts/validar-carta.mjs >&2 || exit 2 ;;
esac
exit 0
