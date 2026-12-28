@echo off
title DU Works x Mediccon Service Portal - Full 24/7 Production Hosting
color 0A
cd /d "%~dp0"

echo ===============================================================================
echo   DU WORKS x MEDICCON SERVICE PORTAL - FULL PRODUCTION HOSTING
echo ===============================================================================
echo.
echo [1/3] Building production bundle...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Build failed!
    pause
    exit /b 1
)

echo [2/3] Opening Windows Firewall Port 5175...
netsh advfirewall firewall add rule name="DU Mediccon Service Portal (5175)" dir=in action=allow protocol=TCP localport=5175 >nul 2>&1

echo [3/3] Starting PM2 24/7 Service (du-mediccon-service-portal)...
call pm2 delete du-mediccon-service-portal >nul 2>&1
call pm2 start server.js --name du-mediccon-service-portal
call pm2 save

echo.
echo ===============================================================================
echo   FULL SYSTEM HOSTED AND RUNNING 24/7 ON PORT 5175!
echo   Check URLs with: pm2 logs du-mediccon-service-portal --lines 10
echo ===============================================================================
pause