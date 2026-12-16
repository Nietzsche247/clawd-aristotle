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

def get_drive_files():
    return run('dir /s /b E:\\ 2>&1 | findstr ".zim$"', t=10)

def file_done(name):
    files = get_drive_files()
    return name in files and '.aria2' not in files

# Check current state
print("=== CURRENT E: STATUS ===")
done = get_drive_files()
print(done)
print(run('dir E:\\ /s 2>&1 | findstr "bytes"', t=10))

# Queue: run each in sequence, skip if already done
queue = [
    ("TruePrepper survival",   "E:\\03_SURVIVAL",       "https://download.kiwix.org/zim/other/trueprepper.com_en_all_2026-05.zim"),
    ("Energypedia solar/wind", "E:\\05_INFRASTRUCTURE", "https://download.kiwix.org/zim/other/energypedia_en_all_nopic_2026-06.zim"),
    ("DIY StackExchange",      "E:\\03_SURVIVAL",       "https://download.kiwix.org/zim/stack_exchange/diy.stackexchange.com_en_all_2026-02.zim"),
    ("Cooking StackExchange",  "E:\\03_SURVIVAL",       "https://download.kiwix.org/zim/stack_exchange/cooking.stackexchange.com_en_all_2026-02.zim"),
    ("Electronics SE",         "E:\\05_INFRASTRUCTURE", "https://download.kiwix.org/zim/stack_exchange/electronics.stackexchange.com_en_all_2026-02.zim"),
]

# Run small files synchronously first
for name, dest, url in queue:
    fname = url.split('/')[-1]
    if fname in done:
        print(f"SKIP (done): {name}")
        continue
    print(f"\nDOWNLOADING: {name} ({fname})")
    # Run and wait up to 5 min per file (small files)
    chan = client.get_transport().open_session()
    chan.exec_command(f'E:\\aria2c.exe --continue=true --file-allocation=none -x8 -s8 --dir="{dest}" "{url}"')
    start = time.time()
    while time.time()-start < 300:
        if chan.recv_ready():
            data = chan.recv(4096).decode('utf-8', errors='replace')
            for line in data.split('\n'):
                if 'DL:' in line or 'Download complete' in line or 'ERROR' in line:
                    print(line.strip())
        if chan.exit_status_ready():
            print(f"  Finished: {name}")
            break
        time.sleep(1)

# Now start Wikipedia (49GB) in background and leave running
print("\n=== STARTING WIKIPEDIA (49GB) - BACKGROUND ===")
wiki_chan = client.get_transport().open_session()
wiki_chan.exec_command('E:\\aria2c.exe --continue=true --file-allocation=none -x8 -s8 --dir="E:\\06_EDUCATION" "https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_nopic_2026-06.zim"')

# Monitor for 45 seconds to confirm it starts
for i in range(45):
    if wiki_chan.recv_ready():
        data = wiki_chan.recv(4096).decode('utf-8', errors='replace')
        for line in data.split('\n'):
            if any(x in line for x in ['DL:', 'NOTICE', 'ERROR', 'wikipedia']):
                print(line.strip())
    if wiki_chan.exit_status_ready():
        print("Wikipedia process ended early")
        break
    time.sleep(1)

# Final drive status
print("\n=== FINAL E: STATUS ===")
print(run('dir /s /b E:\\ 2>&1 | findstr ".zim"', t=10))
total = run('powershell -Command "Get-ChildItem E:\\ -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum | ForEach-Object {Write-Host ([math]::Round($_.Sum/1GB,2)+ \'GB in \' + $_.Count + \' files\')}"', t=15)
print("Total:", total)

client.close()
