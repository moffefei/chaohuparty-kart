@echo off
setlocal
pushd "%~dp0" || exit /b 1
py -3 -c "import http.server" >nul 2>&1
if not errorlevel 1 (
  py -3 play.py
  goto done
)
python -c "import http.server" >nul 2>&1
if not errorlevel 1 (
  python play.py
  goto done
)
echo Python 3 is needed only for the optional server.
echo Open drive.html directly in Chrome or Edge. More information in HELP.txt.
start "" "HELP.txt"
:done
popd
pause
