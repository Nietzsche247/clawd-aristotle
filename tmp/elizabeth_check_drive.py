import paramiko

host = "100.122.105.127"
user = "aristotle_admin"
password = "HermesTemp!2026-07-23"

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(host, username=user, password=password, timeout=15, look_for_keys=False, allow_agent=False)

def run(cmd, timeout=30):
    stdin, stdout, stderr = client.exec_command(cmd, timeout=timeout)
    return stdout.read().decode('utf-8', errors='replace')

# Check drive status
print(run('powershell -Command "Get-Volume -FileSystemLabel GOBAG-1TB | Select-Object DriveLetter,FileSystem,FileSystemLabel,@{N=\'SizeGB\';E={[math]::Round($_.Size/1GB,1)}},@{N=\'FreeGB\';E={[math]::Round($_.SizeRemaining/1GB,1)}} | Format-List"'))

# Check folders created
print(run('powershell -Command "Get-ChildItem E:\\ | Select-Object Name | Format-Table"'))

# Check internet speed (quick test for downloads)
print(run('powershell -Command "curl.exe -s -o NUL -w \"%{speed_download}\" https://download.kiwix.org/ 2>&1"'))

client.close()
