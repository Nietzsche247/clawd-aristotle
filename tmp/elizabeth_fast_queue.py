import paramiko, time, sys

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

# Quick status
files_raw = run('dir /s /b E:\\ 2>&1 | findstr ".zim$"', t=8)
total_raw = run('powershell -Command "(Get-ChildItem E:\\ -Recurse -File -EA SilentlyContinue | Measure-Object Length -Sum).Sum / 1GB"', t=10)
procs = run('tasklist 2>&1 | findstr aria2', t=8)
print(f"Total: {float(total_raw.strip() or 0):.1f} GB")
print("aria2c running:", "yes" if "aria2c" in procs else "NO")
print("ZIM files:", [f.split("\\")[-1] for f in files_raw.strip().split("\n") if ".zim" in f])

# If aria2c not running, start remaining small files then Wikipedia
if "aria2c" not in procs:
    remaining = [
        ("E:\\03_SURVIVAL",       "https://download.kiwix.org/zim/stack_exchange/cooking.stackexchange.com_en_all_2026-02.zim"),
        ("E:\\05_INFRASTRUCTURE", "https://download.kiwix.org/zim/stack_exchange/electronics.stackexchange.com_en_all_2026-02.zim"),
        ("E:\\06_EDUCATION",      "https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_nopic_2026-06.zim"),
        ("E:\\08_DEVELOPMENT",    "https://download.kiwix.org/zim/stack_exchange/stackoverflow.com_en_all_2023-11.zim"),
        ("E:\\10_CULTURE",        "https://download.kiwix.org/zim/gutenberg/gutenberg_en_all_2025-11.zim"),
    ]
    for dest, url in remaining:
        fname = url.split("/")[-1]
        if fname in files_raw:
            print(f"SKIP: {fname}")
            continue
        print(f"Starting: {fname}")
        chan = client.get_transport().open_session()
        chan.exec_command(f'E:\\aria2c.exe --continue=true --file-allocation=none -x8 -s8 --dir="{dest}" "{url}"')
        # Read for up to 3 min per small file, 45s for Wikipedia (just confirm start)
        limit = 45 if "wikipedia" in fname or "stackoverflow" in fname else 180
        start = time.time()
        while time.time()-start < limit:
            if chan.recv_ready():
                data = chan.recv(4096).decode("utf-8", errors="replace")
                for line in data.split("\n"):
                    if any(x in line for x in ["DL:", "NOTICE", "ERROR", "complete"]):
                        print(f"  {line.strip()}")
            if chan.exit_status_ready():
                print(f"  Done: {fname}")
                break
            time.sleep(0.5)
        if "wikipedia" in fname or "stackoverflow" in fname:
            print(f"  {fname} running in background")
            break  # Leave Wikipedia/SO running, don't wait

client.close()
print("Done")
