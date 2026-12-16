import paramiko, sys

host = "100.122.105.127"
user = "aristotle_admin"
password = "HermesTemp!2026-07-23"

try:
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(host, username=user, password=password, timeout=15, look_for_keys=False, allow_agent=False)
    
    stdin, stdout, stderr = client.exec_command("hostname && whoami && powershell -Command \"Get-Disk | Select-Object Number,FriendlyName,@{N='SizeGB';E={[math]::Round($_.Size/1GB,1)}},PartitionStyle | Format-Table -AutoSize\"")
    out = stdout.read().decode('utf-8', errors='replace')
    err = stderr.read().decode('utf-8', errors='replace')
    print("OUT:", out)
    if err: print("ERR:", err)
    client.close()
except Exception as e:
    print(f"FAILED: {e}")
