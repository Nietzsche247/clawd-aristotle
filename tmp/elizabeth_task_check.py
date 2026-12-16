import paramiko, time

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect('100.122.105.127', username='aristotle_admin', password='HermesTemp!2026-07-23', timeout=15, look_for_keys=False, allow_agent=False)

def run(cmd, t=15):
    chan = client.get_transport().open_session()
    chan.exec_command(cmd)
    out = b""
    dl = time.time()+t
    while time.time()<dl:
        if chan.recv_ready(): out += chan.recv(65536)
        if chan.exit_status_ready(): break
        time.sleep(0.3)
    return out.decode('utf-8', errors='replace')

# Check task status
print("Task status:")
print(run('schtasks /query /tn GoBagQueue /fo LIST 2>&1', t=10))

# Check all processes
print("Processes:")
print(run('tasklist | findstr /i "aria2 pow cmd" 2>&1', t=10))

# Check E: drive directly
print("E: drive files:")
print(run('dir E:\\ /s /b 2>&1 | findstr /v ".bat .ps1 .txt .exe .meta .aria2" | head', t=10))

# Run aria2c DIRECTLY for WikiMed (will persist as child of sshd)
print("Starting WikiMed directly...")
chan = client.get_transport().open_session()
chan.exec_command('E:\\aria2c.exe --continue=true -x8 -s8 --dir="E:\\02_MEDICAL" "https://download.kiwix.org/zim/other/mdwiki_en_all_2025-11.zim"')
# Read for 25 sec to get past disk allocation
for i in range(50):
    if chan.recv_ready():
        data = chan.recv(4096).decode('utf-8', errors='replace')
        for line in data.split('\n'):
            if 'DL:' in line or 'Alloc' in line or 'NOTICE' in line or 'ERROR' in line:
                print(line.strip())
    if chan.exit_status_ready():
        print("aria2c exited")
        break
    time.sleep(0.5)

# Final check
time.sleep(5)
print("\n=== FILES ON E: ===")
print(run('dir /s /b E:\\ 2>&1 | findstr ".zim"', t=10))

client.close()
