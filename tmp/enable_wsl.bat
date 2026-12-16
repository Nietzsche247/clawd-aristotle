dism /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart
wsl --set-default-version 2 2>&1
echo WSL_ENABLED > C:\Users\mjbak\wsl_status.txt