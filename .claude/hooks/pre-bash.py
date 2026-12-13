#!/usr/bin/env python3
"""PreToolUse (Bash): pide confirmación si algún segmento de la cadena es un `git push` a main/master
(o estando en main/master). Los segmentos se separan por &&, ||, ;, |, & y saltos de línea,
pero solo fuera de comillas: `echo "git push"` o `git commit -m "x; git push"` no saltan."""
import json
import os
import re
import subprocess
import sys

SEPARADORES_DOBLES = ("&&", "||")
SEPARADORES = ";|&\n(){}`"


def segmentos(cmd):
    segs, act, comilla, i = [], [], None, 0
    while i < len(cmd):
        c = cmd[i]
        if comilla:
            act.append(c)
            if c == "\\" and comilla == '"' and i + 1 < len(cmd):
                act.append(cmd[i + 1])
                i += 2
                continue
            if c == comilla:
                comilla = None
        elif c in "'\"":
            comilla = c
            act.append(c)
        elif c == "\\" and i + 1 < len(cmd):
            act.append(c)
            act.append(cmd[i + 1])
            i += 2
            continue
        elif cmd.startswith(SEPARADORES_DOBLES, i):
            segs.append("".join(act))
            act = []
            i += 2
            continue
        elif c in SEPARADORES:
            segs.append("".join(act))
            act = []
        else:
            act.append(c)
        i += 1
    segs.append("".join(act))
    return [s.strip() for s in segs if s.strip()]


PUSH = re.compile(
    r"^(?:\w+=\S*\s+)*(?:(?:command|exec|time|sudo)\s+)*git(?:\s+(?:-C|-c)\s+\S+|\s+--\S+)*\s+push(?:\s|$)"
)


def main():
    try:
        cmd = json.load(sys.stdin).get("tool_input", {}).get("command", "")
    except Exception:
        return
    pushes = [s for s in segmentos(cmd) if PUSH.match(s)]
    if not pushes:
        return
    raiz = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
    rama = subprocess.run(["git", "-C", raiz, "rev-parse", "--abbrev-ref", "HEAD"],
                          capture_output=True, text=True).stdout.strip()
    if rama in ("main", "master") or any(re.search(r"\b(main|master)\b", s) for s in pushes):
        print(json.dumps({"hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "ask",
            "permissionDecisionReason": "git push a main: requiere confirmación de Adam"}}))


main()
