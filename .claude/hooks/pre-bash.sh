#!/bin/bash
# PreToolUse (Bash): pide confirmación antes de cualquier git push a main/master (o desde main).
cmd=$(python3 -I -c 'import sys,json;print(json.load(sys.stdin).get("tool_input",{}).get("command",""))' 2>/dev/null)
if echo "$cmd" | grep -Eq '(^|[;&|[:space:]])git[[:space:]]+(-C[[:space:]]+[^[:space:]]+[[:space:]]+)?push'; then
  rama=$(git -C "$(dirname "$0")/../.." rev-parse --abbrev-ref HEAD 2>/dev/null)
  if echo "$cmd" | grep -Eq '\b(main|master)\b' || { [ "$rama" = "main" ] || [ "$rama" = "master" ]; }; then
    echo '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"ask","permissionDecisionReason":"git push a main: requiere confirmación de Adam"}}'
  fi
fi
exit 0
