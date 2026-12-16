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

# Kill any stuck processes
run('powershell -Command "Stop-Process -Name aria2c -Force -ErrorAction SilentlyContinue"', timeout=10)
time.sleep(2)

# Upload verified script
print("Uploading verified download script...")
sftp.put(r'C:\Users\aaron\clawd-aristotle\tmp\gobag_fixed_downloads.ps1',
         '/C:/Windows/Temp/gobag_fixed.ps1')
run('powershell -Command "Copy-Item C:\\Windows\\Temp\\gobag_fixed.ps1 E:\\_ADMIN\\GOBAG_DOWNLOAD_FIXED.ps1 -Force"')
sftp.close()
print("Script uploaded and saved to E:\\_ADMIN\\GOBAG_DOWNLOAD_FIXED.ps1")

# Test first URL before launching full script
print("\nVerifying first URL works...")
test = run('powershell -Command "& E:\\aria2c.exe --dry-run https://download.kiwix.org/zim/ifixit/ifixit_en_all_2025-12.zim 2>&1 | Select-Object -First 6"', timeout=20)
print("URL test:", test[:300])

if "Resource not found" in test or "ERROR" in test:
    print("URL still failing - may be network issue on Elizabeth's machine")
else:
    # Launch the full script
    print("\nLaunching full download script...")
    pid = run('powershell -Command "Start-Process powershell -ArgumentList \'-ExecutionPolicy Bypass -File C:\\Windows\\Temp\\gobag_fixed.ps1\' -WindowStyle Hidden -PassThru | Select-Object -ExpandProperty Id"', timeout=15).strip()
    print(f"Running: PID {pid}")
    
    time.sleep(25)
    print("\n=== 25 SECOND CHECK ===")
    print(run('powershell -Command "Get-ChildItem E:\\ -Recurse -File -ErrorAction SilentlyContinue | Select-Object Name,@{N=\'MB\';E={[math]::Round($_.Length/1MB,1)}} | Sort-Object MB -Descending | Select-Object -First 6 | Format-Table"', timeout=15))
    print(run('powershell -Command "Get-Content E:\\_ADMIN\\dl_log.txt -ErrorAction SilentlyContinue"', timeout=10))

client.close()
