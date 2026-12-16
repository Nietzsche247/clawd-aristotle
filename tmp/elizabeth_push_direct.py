import paramiko, time

host = "100.122.105.127"
user = "aristotle_admin"
password = "HermesTemp!2026-07-23"

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(host, username=user, password=password, timeout=15, look_for_keys=False, allow_agent=False)
sftp = client.open_sftp()

def run(cmd, timeout=30):
    chan = client.get_transport().open_session()
    chan.exec_command(cmd)
    out = b""
    deadline = time.time() + timeout
    while time.time() < deadline:
        if chan.recv_ready(): out += chan.recv(65536)
        if chan.exit_status_ready(): break
        time.sleep(0.3)
    return out.decode('utf-8', errors='replace')

# Kill any stale aria2c or stuck ps scripts
run('powershell -Command "Stop-Process -Name aria2c -ErrorAction SilentlyContinue; Stop-Process -Name powershell -ErrorAction SilentlyContinue"', timeout=10)
time.sleep(2)

# Upload the direct download script
print("Uploading direct download script...")
sftp.put(
    r'C:\Users\aaron\clawd-aristotle\tmp\gobag_direct_download.ps1',
    '/C:/Windows/Temp/gobag_direct.ps1'
)
# Also put on the drive
run('powershell -Command "Copy-Item C:\\Windows\\Temp\\gobag_direct.ps1 E:\\_ADMIN\\GOBAG_DOWNLOAD.ps1 -Force"')
print("Script on E:\\_ADMIN\\GOBAG_DOWNLOAD.ps1")

# Launch it in background via Start-Process
print("Launching in background...")
pid = run(
    'powershell -Command "Start-Process powershell -ArgumentList \'-ExecutionPolicy Bypass -File C:\\Windows\\Temp\\gobag_direct.ps1\' -WindowStyle Hidden -PassThru | Select-Object -ExpandProperty Id"',
    timeout=20
).strip()
print(f"Download script running: PID {pid}")

# Wait and verify
time.sleep(20)
print("\n=== STATUS AFTER 20 SECONDS ===")

# Check aria2c procs
procs = run('powershell -Command "Get-Process aria2c,powershell -ErrorAction SilentlyContinue | Select-Object Name,Id | Format-Table"', timeout=15)
print("Processes:", procs)

# Check files downloading
files = run('powershell -Command "Get-ChildItem E:\\ -Recurse -File -ErrorAction SilentlyContinue | Select-Object Name,@{N=\'MB\';E={[math]::Round($_.Length/1MB,2)}} | Sort-Object MB -Descending | Select-Object -First 8 | Format-Table"', timeout=15)
print("Files on E:", files)

# Check log
loglines = run('powershell -Command "Get-Content E:\\_ADMIN\\download_log.txt -Tail 5 -ErrorAction SilentlyContinue"', timeout=10)
print("Download log:", loglines)

sftp.close()
client.close()
print("Script is running on Elizabeth's machine.")
