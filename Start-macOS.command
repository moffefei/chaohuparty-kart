#!/bin/sh
cd "$(dirname "$0")" || exit 1
if command -v python3 >/dev/null 2>&1 && python3 -c 'import http.server' 2>/dev/null; then
  exec python3 play.py
fi
echo "Python 3 is needed only for the optional server. Please see HELP.txt."
open HELP.txt
