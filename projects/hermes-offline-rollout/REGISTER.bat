@echo off
:: REGISTER WITH FLEET — Auto-detects drive letter
net session >nul 2>&1
if %errorlevel% neq 0 (
    powershell -Command "Start-Process cmd -ArgumentList '/c cd /d \""%~dp0"\" && powershell -ExecutionPolicy Bypass -File REGISTER-WITH-FLEET.ps1' -Verb RunAs -Wait"
    exit /b
)
cd /d "%~dp0"
echo.
echo [Fleet Registration] Running from: %~dp0
echo.
powershell -ExecutionPolicy Bypass -File "REGISTER-WITH-FLEET.ps1"
pause
