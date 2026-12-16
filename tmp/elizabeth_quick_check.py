import paramiko, time

host = "100.122.105.127"
user = "aristotle_admin"
password = "HermesTemp!2026-07-23"

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(host, username=user, password=password, timeout=15, look_for_keys=False, allow_agent=False)

def run(cmd, timeout=15):
    chan = client.get_transport().open_session()
    chan.exec_command(cmd)
    out = b""
    deadline = time.time() + timeout
    while time.time() < deadline:
        if chan.recv_ready(): out += chan.recv(65536)
        if chan.exit_status_ready(): break
        time.sleep(0.3)
    return out.decode('utf-8', errors='replace')

# Quick status
print(run('powershell -Command "Get-ChildItem E:\\ -Recurse -File | Measure-Object -Property Length -Sum | ForEach-Object {Write-Host (\'Total: \' + [math]::Round($_.Sum/1MB,0) + \'MB in \' + $_.Count + \' files\')}"'))
print(run('powershell -Command "Get-ChildItem E:\\ -Recurse -File | Sort-Object Length -Descending | Select-Object -First 5 | Select-Object Name,@{N=\'MB\';E={[math]::Round($_.Length/1MB,1)}} | Format-Table"'))
print(run('powershell -Command "Get-Content E:\\_ADMIN\\dl_log.txt -ErrorAction SilentlyContinue | Select-Object -Last 5"'))
print(run('powershell -Command "Get-Process aria2c -ErrorAction SilentlyContinue | Measure-Object | Select-Object Count"'))

client.close()
