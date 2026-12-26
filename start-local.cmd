@echo off
chcp 65001 >nul
echo ============================================
echo   Kalaland Local Server (Fast HTTP/1.1 Mode)
echo ============================================
echo Opening admin.html in browser...
start "" http://127.0.0.1:8082/admin.html
where node >nul 2>nul
if %errorlevel%==0 (
  node "%~dp0server.js" 8082 "%~dp0"
) else (
  python -m http.server 8082 --bind 127.0.0.1
)
pause
