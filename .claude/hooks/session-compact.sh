#!/bin/bash
# SessionStart (matcher compact): reinyecta estado del repo y el bloque >RESUME HERE.
cd "$(dirname "$0")/../.." || exit 0
echo "== git status --short =="
git status --short
echo "== BACKLOG.md: >RESUME HERE =="
awk '/^>RESUME HERE/{f=1} f' BACKLOG.md
exit 0
