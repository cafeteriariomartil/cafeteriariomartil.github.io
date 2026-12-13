#!/bin/bash
# PreToolUse (Bash): delega en pre-bash.py (parser de cadenas de comandos con comillas).
exec python3 -I "$(dirname "$0")/pre-bash.py"
