@echo off
title DU Works x Mediccon Service Portal - Let's Encrypt & Certbot SSL Setup
color 0B

echo ===============================================================================
echo   DU WORKS x MEDICCON SERVICE PORTAL - LET'S ENCRYPT & CERTBOT SSL SETUP
echo   ACME v2 Production: https://acme-v02.api.letsencrypt.org/directory
echo   ACME v2 Staging:    https://acme-staging-v02.api.letsencrypt.org/directory
echo ===============================================================================
echo.

cd /d "%~dp0"

:: 1. Ensure Certbot directories exist
if not exist "C:\Certbot\live\mediccon-service-portal" mkdir "C:\Certbot\live\mediccon-service-portal" 2>nul
if not exist "C:\Certbot\www\.well-known\acme-challenge" mkdir "C:\Certbot\www\.well-known\acme-challenge" 2>nul

:: 2. Check if EFF Certbot CLI is installed; install via winget if missing
where certbot >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    if not exist "C:\Program Files\Certbot\bin\certbot.exe" (
        echo [INFO] Installing EFF Certbot CLI via winget...
        winget install -e --id EFF.Certbot --accept-package-agreements --accept-source-agreements
    )
)

set "CERTBOT_BIN=certbot"
if exist "C:\Program Files\Certbot\bin\certbot.exe" set "CERTBOT_BIN=C:\Program Files\Certbot\bin\certbot.exe"

:: 3. Register / verify Let's Encrypt ACME v2 account
echo [INFO] Registering / verifying Let's Encrypt ACME v2 account...
"%CERTBOT_BIN%" register --agree-tos --register-unsafely-without-email --non-interactive 2>nul

:: 4. Issue or copy certificate
if "%~1"=="" (
    if exist "C:\Certbot\live\mediccon-lis\fullchain.pem" (
        copy /Y "C:\Certbot\live\mediccon-lis\privkey.pem" "C:\Certbot\live\mediccon-service-portal\privkey.pem" >nul
        copy /Y "C:\Certbot\live\mediccon-lis\fullchain.pem" "C:\Certbot\live\mediccon-service-portal\fullchain.pem" >nul
        echo [OK] Synced Let's Encrypt certificate from C:\Certbot\live\mediccon-lis\
    ) else (
        echo [INFO] To issue a domain certificate, run:
        echo        SETUP_LETSENCRYPT_CERTBOT.bat your-domain.mediccon.lk
    )
) else (
    echo [INFO] Requesting Let's Encrypt certificate for %~1 via Certbot...
    "%CERTBOT_BIN%" certonly --standalone -d "%~1" --cert-name mediccon-service-portal --non-interactive --agree-tos --register-unsafely-without-email
)

:: 5. Register Windows Scheduled Task for 12-hour Certbot Auto-Renewal
echo [INFO] Registering Windows Scheduled Task (Mediccon_ServicePortal_Certbot_AutoRenew)...
schtasks /Create /F /TN "Mediccon_ServicePortal_Certbot_AutoRenew" /TR "\"%CERTBOT_BIN%\" renew --quiet" /SC HOURLY /MO 12 >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] Certbot 12-hour auto-renewal task registered.
)

echo.
echo ===============================================================================
echo   DONE! Vite will automatically serve HTTPS when certificates are present in:
echo   C:\Certbot\live\mediccon-service-portal\ (fullchain.pem + privkey.pem)
echo ===============================================================================
pause