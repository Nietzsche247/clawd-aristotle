import paramiko, time

host = "100.122.105.127"
user = "aristotle_admin"
password = "HermesTemp!2026-07-23"

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(host, username=user, password=password, timeout=15, look_for_keys=False, allow_agent=False)

def run(cmd, timeout=60):
    stdin, stdout, stderr = client.exec_command(cmd, timeout=timeout)
    return stdout.read().decode('utf-8', errors='replace') + stderr.read().decode('utf-8', errors='replace')

# Check drive
print("=== E: DRIVE ===")
print(run("powershell -Command \"Get-Volume | Where-Object {$_.DriveLetter -eq 'E'} | Format-List\""))

# Install aria2
print("=== ARIA2 ===")
aria_check = run("where aria2c 2>&1")
if "aria2c" not in aria_check:
    print("Installing aria2...")
    print(run("winget install aria2.aria2 --silent --accept-package-agreements --accept-source-agreements", timeout=180))
else:
    print("aria2c already installed:", aria_check.strip())

# Write download status marker
ts = time.strftime("%Y-%m-%d %H:%M")
run(f'powershell -Command "Set-Content E:\\_ADMIN\\DOWNLOAD_STATUS.txt -Value \'Download started: {ts}\'"')

# Start Wikipedia (T1 - most critical, 49GB)
wiki_url = "https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_nopic_2026-06.zim"
wiki_cmd = f'cmd /c start /b aria2c --continue=true -x8 -s8 --dir="E:\\06_EDUCATION" "{wiki_url}"'
print("Starting Wikipedia 49GB:", run(wiki_cmd, timeout=15))

# Start WikiMed (T1 medical, 1.5GB)
wikimed_url = "https://download.kiwix.org/zim/other/mdwiki_en_all_2025-09.zim"
wmed_cmd = f'cmd /c start /b aria2c --continue=true -x4 -s4 --dir="E:\\02_MEDICAL" "{wikimed_url}"'
print("Starting WikiMed:", run(wmed_cmd, timeout=15))

# Start iFixit (T1 repair guides, 3.3GB)
ifix_url = "https://download.kiwix.org/zim/ifixit/ifixit_en_all_2025-12.zim"
ifix_cmd = f'cmd /c start /b aria2c --continue=true -x4 -s4 --dir="E:\\03_SURVIVAL" "{ifix_url}"'
print("Starting iFixit:", run(ifix_cmd, timeout=15))

# Wait and check progress
time.sleep(15)
print("=== DOWNLOAD PROGRESS ===")
print(run('powershell -Command "Get-ChildItem E:\\06_EDUCATION,E:\\02_MEDICAL,E:\\03_SURVIVAL -Recurse -File -ErrorAction SilentlyContinue | Select-Object Name,@{N=\'MB\';E={[math]::Round($_.Length/1MB,1)}} | Format-Table"'))
print(run("powershell -Command \"Get-Process aria2c -ErrorAction SilentlyContinue | Measure-Object | Select-Object Count\""))

client.close()
print("Downloads running in background on E: (GOBAG-1TB)")
