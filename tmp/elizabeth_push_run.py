import paramiko, time

host = "100.122.105.127"
user = "aristotle_admin"
password = "HermesTemp!2026-07-23"

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(host, username=user, password=password, timeout=15, look_for_keys=False, allow_agent=False)

def run(cmd, timeout=60):
    chan = client.get_transport().open_session()
    chan.exec_command(cmd)
    out = b""
    deadline = time.time() + timeout
    while time.time() < deadline:
        if chan.recv_ready(): out += chan.recv(65536)
        if chan.exit_status_ready(): break
        time.sleep(0.3)
    return out.decode('utf-8', errors='replace')

# Step 1: Upload the download script via SFTP
print("Uploading DOWNLOAD_COMMANDS.ps1 to Elizabeth's machine...")
sftp = client.open_sftp()

# Read the script and modify it for E:\ destination
with open(r'C:\Users\aaron\clawd-aristotle\projects\gobag-1tb-family-stick\DOWNLOAD_COMMANDS.ps1', 'r', encoding='utf-8') as f:
    script = f.read()

# Replace destination D:\GoBag\_STAGING\1TB with E:\ (the Corsair)
# Also replace aria2c path to use our local E:\aria2c.exe
script = script.replace(
    'D:\\GoBag\\_STAGING\\1TB',
    'E:\\'
)
script = script.replace(
    '"D:\\GoBag\\_STAGING\\1TB"',
    '"E:\\"'
)
# Point aria2c to the one we downloaded
script = 'E:\\aria2c.exe' + '\n' + script if '& aria2c' in script else script
# Fix aria2c reference
script = script.replace('aria2c ', 'E:\\aria2c.exe ')
script = script.replace('& aria2c', '& E:\\aria2c.exe')

# Write to temp file
with sftp.open('/C:/Windows/Temp/gobag_download.ps1', 'w') as f:
    f.write(script)
sftp.close()
print("Script uploaded to C:\\Windows\\Temp\\gobag_download.ps1")

# Step 2: Also upload to E:\ so it lives on the drive
run('powershell -Command "Copy-Item C:\\Windows\\Temp\\gobag_download.ps1 E:\\_ADMIN\\DOWNLOAD_COMMANDS.ps1 -Force"')
print("Script saved to E:\\_ADMIN\\DOWNLOAD_COMMANDS.ps1")

# Step 3: Check current download status before launching more
print("\n=== CURRENT E: STATUS ===")
print(run('powershell -Command "Get-ChildItem E:\\ -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum | Select-Object Count,@{N=\'TotalMB\';E={[math]::Round($_.Sum/1MB,1)}}"'))
print(run('powershell -Command "Get-Process aria2c -ErrorAction SilentlyContinue | Select-Object Id,@{N=\'CpuPct\';E={$_.CPU}} | Format-Table"'))

# Step 4: Launch the full download script in background
print("\n=== LAUNCHING FULL DOWNLOAD SCRIPT ===")
launch = (
    'powershell -Command "'
    'Start-Process powershell -ArgumentList \'-ExecutionPolicy Bypass -File C:\\Windows\\Temp\\gobag_download.ps1\' '
    '-WindowStyle Hidden -PassThru | Select-Object -ExpandProperty Id"'
)
pid = run(launch, timeout=20).strip()
print(f"Full download script running: PID {pid}")

time.sleep(15)
print("\n=== POST-LAUNCH CHECK ===")
print(run('powershell -Command "Get-Process aria2c -ErrorAction SilentlyContinue | Measure-Object | Select-Object Count"'))
print(run('powershell -Command "Get-ChildItem E:\\ -Recurse -File -ErrorAction SilentlyContinue | Select-Object DirectoryName,Name,@{N=\'MB\';E={[math]::Round($_.Length/1MB,1)}} | Sort-Object MB -Descending | Select-Object -First 10 | Format-Table"'))

client.close()
print("Done. Full download script running on Elizabeth's machine to E: (Corsair)")
