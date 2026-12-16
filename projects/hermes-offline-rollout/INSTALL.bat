@echo off
:: HERMES INSTALLER — Auto-detects drive letter
net session >nul 2>&1
if %errorlevel% neq 0 (
    powershell -Command "Start-Process cmd -ArgumentList '/c cd /d \""%~dp0"\" && powershell -ExecutionPolicy Bypass -File INSTALL-WINDOWS.ps1' -Verb RunAs -Wait"
    exit /b
)
cd /d "%~dp0"
echo.
echo [Hermes Installer] Running from: %~dp0
echo [Hermes Installer] Drive letter: %~d0
echo.
powershell -ExecutionPolicy Bypass -File "INSTALL-WINDOWS.ps1"
echo.
echo [Hermes Installer] Done. Press any key to close.
pause >nul
