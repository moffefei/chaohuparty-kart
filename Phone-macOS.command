#!/bin/sh
cd "$(dirname "$0")" || exit 1
if command -v python3 >/dev/null 2>&1 && python3 -c 'import sys; sys.exit(sys.version_info < (3,8))' 2>/dev/null; then
  exec python3 phone.py "$@"
fi
echo "Phone mode needs Python 3.8 or later. Please see HELP.txt."
open HELP.txt
