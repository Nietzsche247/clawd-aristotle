import paramiko, time

host = "100.122.105.127"
user = "aristotle_admin"
password = "HermesTemp!2026-07-23"

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(host, username=user, password=password, timeout=15, look_for_keys=False, allow_agent=False)

def run(cmd, timeout=20):
    chan = client.get_transport().open_session()
    chan.exec_command(cmd)
    out = b""
    deadline = time.time() + timeout
    while time.time() < deadline:
        if chan.recv_ready(): out += chan.recv(65536)
        if chan.exit_status_ready(): break
        time.sleep(0.3)
    return out.decode('utf-8', errors='replace')

time.sleep(180)  # Wait 3 minutes

print("=== ELIZABETH E: PROGRESS (3 min) ===")
all_files = run('powershell -Command "Get-ChildItem E:\\ -Recurse -File -ErrorAction SilentlyContinue | Select-Object DirectoryName,Name,@{N=\'MB\';E={[math]::Round($_.Length/1MB,1)}} | Sort-Object MB -Descending | Select-Object -First 12 | Format-Table -AutoSize"', timeout=20)
print(all_files)

total = run('powershell -Command "Get-ChildItem E:\\ -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum | ForEach-Object {Write-Host (\'Total: \' + [math]::Round($_.Sum/1MB,0) + \' MB in \' + $_.Count + \' files\')}"', timeout=15)
print(total)

log = run('powershell -Command "Get-Content E:\\_ADMIN\\dl_log.txt -ErrorAction SilentlyContinue"', timeout=10)
print("Log:", log[:600] if log else "empty")

procs = run('powershell -Command "Get-Process aria2c,powershell -ErrorAction SilentlyContinue | Select-Object Name,Id,@{N=\'CPU\';E={[math]::Round($_.CPU,0)}} | Format-Table"', timeout=10)
print("Processes:", procs)

client.close()
