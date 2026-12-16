import paramiko, time

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect('100.122.105.127', username='aristotle_admin', password='HermesTemp!2026-07-23', timeout=15, look_for_keys=False, allow_agent=False)

def run(cmd, t=12):
    chan = client.get_transport().open_session()
    chan.exec_command(cmd)
    out = b""
    dl = time.time()+t
    while time.time()<dl:
        if chan.recv_ready(): out += chan.recv(65536)
        if chan.exit_status_ready(): break
        time.sleep(0.2)
    return out.decode('utf-8', errors='replace')

def dl(dest, url, wait=300):
    fname = url.split("/")[-1]
    files = run('dir /s /b E:\\ 2>&1 | findstr ".zim$"', t=8)
    if fname in files:
        print(f"SKIP: {fname} already done"); return True
    print(f"DL: {fname}")
    chan = client.get_transport().open_session()
    chan.exec_command(f'E:\\aria2c.exe --continue=true --file-allocation=none -x8 -s8 --dir="{dest}" "{url}"')
    start = time.time()
    while time.time()-start < wait:
        if chan.recv_ready():
            for line in chan.recv(4096).decode("utf-8", errors="replace").split("\n"):
                if any(x in line for x in ["DL:", "NOTICE", "Download complete", "ERROR"]):
                    sys.stdout.write(f"\r  {line.strip()[:80]}         ")
                    sys.stdout.flush()
        if chan.exit_status_ready():
            print(f"\n  DONE: {fname}"); return True
        time.sleep(0.5)
    print(f"\n  TIMEOUT: {fname}")
    return False

import sys

# Wait for current download to finish
print("Waiting for DIY SE to finish...")
for i in range(60):
    procs = run('tasklist 2>&1 | findstr aria2', t=8)
    if "aria2c" not in procs: break
    time.sleep(5)
print("aria2c free - starting queue")

# Run remaining small files
dl("E:\\03_SURVIVAL",       "https://download.kiwix.org/zim/stack_exchange/cooking.stackexchange.com_en_all_2026-02.zim")
dl("E:\\05_INFRASTRUCTURE", "https://download.kiwix.org/zim/stack_exchange/electronics.stackexchange.com_en_all_2026-02.zim")

# Start Wikipedia - run for 45s to confirm, then leave running
print("\nStarting Wikipedia 49GB (background)...")
wp_chan = client.get_transport().open_session()
wp_chan.exec_command('E:\\aria2c.exe --continue=true --file-allocation=none -x8 -s8 --dir="E:\\06_EDUCATION" "https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_nopic_2026-06.zim"')
start = time.time()
while time.time()-start < 45:
    if wp_chan.recv_ready():
        for line in wp_chan.recv(4096).decode("utf-8",errors="replace").split("\n"):
            if any(x in line for x in ["DL:", "NOTICE", "ERROR"]):
                print(f"  {line.strip()}")
    if wp_chan.exit_status_ready(): break
    time.sleep(1)

# Final tally
print("\n=== FINAL STATUS ===")
total = run('powershell -Command "(Get-ChildItem E:\\ -Recurse -File -EA SilentlyContinue | Measure-Object Length -Sum).Sum / 1GB"', t=10)
files = run('dir /s /b E:\\ 2>&1 | findstr ".zim$"', t=8)
print(f"Total: {float(total.strip() or 0):.1f} GB")
print("ZIM files done:", len([f for f in files.strip().split("\n") if ".zim" in f and ".aria2" not in f and ".meta" not in f]))

client.close()
