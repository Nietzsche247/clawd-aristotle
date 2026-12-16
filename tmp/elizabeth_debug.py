import paramiko, time

host = "100.122.105.127"
user = "aristotle_admin"
password = "HermesTemp!2026-07-23"

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(host, username=user, password=password, timeout=15, look_for_keys=False, allow_agent=False)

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

# Kill stuck processes
print("Killing stuck processes...")
run('powershell -Command "Stop-Process -Name aria2c -Force -ErrorAction SilentlyContinue; Stop-Process -Id 16660,20280,41412 -Force -ErrorAction SilentlyContinue"', timeout=10)
time.sleep(3)

# Test: Can aria2c reach internet?
print("Testing aria2c internet connectivity...")
test = run('powershell -Command "& E:\\aria2c.exe --dry-run https://download.kiwix.org/zim/ifixit/ifixit_en_all_2025-12.zim 2>&1"', timeout=15)
print("Dry run:", test[:300])

# Test direct small download
print("\nTesting small direct download...")
small_test = run('powershell -Command "& E:\\aria2c.exe --continue=true -x4 -s4 --dir=E:\\_ADMIN --out=test.zim https://download.kiwix.org/zim/other/mdwiki_en_all_2025-09.zim 2>&1 | Select-Object -First 10"', timeout=25)
print("Small test:", small_test[:400])

# Check if test file started
time.sleep(5)
files = run('powershell -Command "Get-ChildItem E:\\_ADMIN -File | Select-Object Name,@{N=\'MB\';E={[math]::Round($_.Length/1MB,2)}} | Format-Table"', timeout=10)
print("Admin files:", files)

client.close()
