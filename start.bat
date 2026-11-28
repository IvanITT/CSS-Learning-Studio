@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Node.js no esta instalado o no esta en PATH.
  echo   Instala Node.js 20 o superior desde https://nodejs.org
  echo   Tambien puedes servir la carpeta con:
  echo     python -m http.server 4173 --bind 127.0.0.1
  echo.
  pause
  exit /b 1
)

echo.
echo   CSS Learning Studio
echo   Iniciando servidor local...
echo.

node server\serve.mjs %*

if errorlevel 1 (
  echo.
  echo   El servidor termino con un error.
  pause
)
endlocal
