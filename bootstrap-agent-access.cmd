@echo off
setlocal
REM Windows Agent Access Bootstrap launcher
REM Right-click this file and choose "Run as administrator".

net session >nul 2>&1
if %errorlevel% neq 0 (
  echo Requesting Administrator privileges...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0bootstrap-agent-access.ps1" %*
pause
