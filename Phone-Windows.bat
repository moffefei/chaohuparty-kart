@echo off
setlocal
pushd "%~dp0" || exit /b 1
py -3 -c "import sys; sys.exit(sys.version_info < (3,8))" >nul 2>&1
if not errorlevel 1 (
  py -3 phone.py %*
  goto done
)
python -c "import sys; sys.exit(sys.version_info < (3,8))" >nul 2>&1
if not errorlevel 1 (
  python phone.py %*
  goto done
)
echo Phone mode needs Python 3.8 or later. Please see HELP.txt.
start "" "HELP.txt"
:done
popd
pause
