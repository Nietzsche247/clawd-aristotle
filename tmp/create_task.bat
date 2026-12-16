schtasks /delete /tn InstallHermes /f 2>nul
schtasks /create /tn InstallHermes /tr "powershell -EP Bypass -File C:\Windows\Temp\install_hermes.ps1" /sc ONCE /st 00:00 /ru SYSTEM /rl HIGHEST /f
schtasks /run /tn InstallHermes
echo Task started
