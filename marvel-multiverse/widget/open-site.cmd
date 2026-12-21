@echo off
rem Opens a page of your Marvel site, starting the site first if it is not running yet.
rem Used by the desktop widget. You can also double-click it.
cd /d "%~dp0.."
set PAGE=%~1
if "%PAGE%"=="" set PAGE=today
curl -s -o nul http://localhost:5173/ && goto open
start "Marvel site - close this window to stop the site" /min cmd /c npm run dev
set /a tries=0
:wait
timeout /t 2 /nobreak >nul
set /a tries+=1
curl -s -o nul http://localhost:5173/ && goto open
if %tries% lss 45 goto wait
:open
start "" "http://localhost:5173/#/%PAGE%"
