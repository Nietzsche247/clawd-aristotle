import paramiko, time

host = "100.122.105.127"
user = "aristotle_admin"
password = "HermesTemp!2026-07-23"

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(host, username=user, password=password, timeout=15, look_for_keys=False, allow_agent=False)

def run(cmd, timeout=60):
    stdin, stdout, stderr = client.exec_command(cmd, timeout=timeout)
    out = stdout.read().decode('utf-8', errors='replace')
    err = stderr.read().decode('utf-8', errors='replace')
    return out + err

# Check E: drive format
print("=== DRIVE STATUS ===")
print(run('powershell -Command "Get-Volume | Where-Object {$_.DriveLetter -eq \'E\'} | Select-Object DriveLetter,FileSystem,FileSystemLabel,@{N=\'SizeGB\';E={[math]::Round($_.Size/1GB,1)}},@{N=\'FreeGB\';E={[math]::Round($_.SizeRemaining/1GB,1)}} | Format-List"'))

# Install aria2 if not present
print("=== CHECKING ARIA2 ===")
print(run('where aria2c 2>&1 || winget install aria2.aria2 --silent --accept-package-agreements --accept-source-agreements', timeout=120))

# Copy inventory CSV to drive
print("=== INVENTORY TO DRIVE ===")
# Write inventory marker so the agent knows what's planned
inv_marker = '''ItemName,Status\r\nDOWNLOAD_IN_PROGRESS,Wikipedia nopic 49GB started\r\n'''
print(run(f'powershell -Command "Set-Content -Path E:\\_ADMIN\\DOWNLOAD_STATUS.txt -Value \'Download started: {time.strftime(\"%Y-%m-%d %H:%M\")}\' -Encoding UTF8"'))

# Start Tier 1 downloads in background
print("=== STARTING T1 DOWNLOADS (BACKGROUND) ===")

# T1.1 Wikipedia nopic (49GB) - most critical
wiki_cmd = 'powershell -Command "Start-Process -FilePath \'aria2c\' -ArgumentList \'--continue=true -x8 -s8 -d E:\\06_EDUCATION https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_nopic_2026-06.zim\' -WindowStyle Hidden"'
print("Wikipedia:", run(wiki_cmd, timeout=15))

# T1.2 WikiMed medical (~1.5GB)  
wikimed_cmd = 'powershell -Command "Start-Process -FilePath \'aria2c\' -ArgumentList \'--continue=true -x4 -s4 -d E:\\02_MEDICAL https://download.kiwix.org/zim/other/mdwiki_en_all_2025-09.zim\' -WindowStyle Hidden"'
print("WikiMed:", run(wikimed_cmd, timeout=15))

# Check what's running
time.sleep(5)
print(run('powershell -Command "Get-Process aria2c -ErrorAction SilentlyContinue | Select-Object Id,CPU,WorkingSet | Format-Table"'))

# Check initial download progress
time.sleep(10)
print(run('powershell -Command "Get-ChildItem E:\\06_EDUCATION,E:\\02_MEDICAL -Recurse -File -ErrorAction SilentlyContinue | Select-Object Name,@{N=\'MB\';E={[math]::Round($_.Length/1MB,1)}} | Format-Table"'))

client.close()
print("Downloads started in background on Elizabeth's machine")
