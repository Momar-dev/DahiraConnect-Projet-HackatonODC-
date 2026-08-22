@echo off
title DahiraConnect
echo ============================================
echo   DahiraConnect - Demarrage
echo ============================================
echo.
echo Nettoyage des anciens processus...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3001 " ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173 " ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5174 " ^| findstr "LISTENING"') do taskkill /F /PID %%a >nul 2>&1
timeout /t 2 /nobreak >nul
echo.
echo Lancement de DahiraConnect...
echo Ne fermez pas cette fenetre pendant l'utilisation !
echo.
npm run dev
pause
