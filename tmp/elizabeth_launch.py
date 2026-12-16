import paramiko, time

host = "100.122.105.127"
user = "aristotle_admin"
password = "HermesTemp!2026-07-23"

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(host, username=user, password=password, timeout=15, look_for_keys=False, allow_agent=False)

def run(cmd, timeout=120):
    chan = client.get_transport().open_session()
    chan.exec_command(cmd)
    out = b""
    deadline = time.time() + timeout
    while time.time() < deadline:
        if chan.recv_ready():
            out += chan.recv(65536)
        if chan.exit_status_ready():
            break
        time.sleep(0.5)
    return out.decode('utf-8', errors='replace')

# Step 1: Download aria2 to E:\
print("Downloading aria2c binary...")
aria2_dl = (
    'powershell -Command "'
    '$url = \'https://github.com/aria2/aria2/releases/download/release-1.37.0/aria2-1.37.0-win-64bit-build1.zip\'; '
    '$zip = \'C:\\Windows\\Temp\\aria2.zip\'; '
    '$dir = \'C:\\Windows\\Temp\\aria2\'; '
    'Invoke-WebRequest -Uri $url -OutFile $zip -UseBasicParsing; '
    'Expand-Archive -Path $zip -DestinationPath $dir -Force; '
    '$exe = Get-ChildItem $dir -Recurse -Filter aria2c.exe | Select-Object -First 1; '
    'Copy-Item $exe.FullName E:\\aria2c.exe; '
    'Write-Host aria2_ready"'
)
print(run(aria2_dl, timeout=60))

# Step 2: Launch downloads as background PowerShell jobs
print("Launching downloads...")

downloads = [
    ("Wikipedia nopic 49GB", "E:\\06_EDUCATION", "https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_nopic_2026-06.zim"),
    ("WikiMed 1.5GB", "E:\\02_MEDICAL", "https://download.kiwix.org/zim/other/mdwiki_en_all_2025-09.zim"),
    ("iFixit 3.3GB", "E:\\03_SURVIVAL", "https://download.kiwix.org/zim/ifixit/ifixit_en_all_2025-12.zim"),
    ("MedlinePlus 1.8GB", "E:\\02_MEDICAL", "https://download.kiwix.org/zim/zimit/medlineplus.gov_en_all_2025-01.zim"),
]

for name, dest, url in downloads:
    launch_cmd = (
        f'powershell -Command "'
        f'Start-Process -FilePath E:\\\\aria2c.exe '
        f'-ArgumentList \'--continue=true -x8 -s8 --dir={dest} {url}\' '
        f'-WindowStyle Hidden -PassThru | Select-Object -ExpandProperty Id"'
    )
    pid = run(launch_cmd, timeout=20).strip()
    print(f"  {name}: PID {pid}")
    time.sleep(2)

# Step 3: Check after 20 seconds
time.sleep(20)
print("\n=== DOWNLOAD CHECK ===")
progress = run(
    'powershell -Command "Get-ChildItem E:\\06_EDUCATION,E:\\02_MEDICAL,E:\\03_SURVIVAL -Recurse -File -ErrorAction SilentlyContinue '
    '| Select-Object Name,@{N=\'MB\';E={[math]::Round($_.Length/1MB,1)}} | Format-Table"',
    timeout=20
)
print(progress)

procs = run('powershell -Command "Get-Process aria2c -ErrorAction SilentlyContinue | Select-Object Id,CPU | Format-Table"', timeout=15)
print("aria2c processes:", procs)

client.close()
print("All downloads launched. They run independently on elizabeth2026.")
