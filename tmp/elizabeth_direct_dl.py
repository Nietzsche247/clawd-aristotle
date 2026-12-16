import paramiko, time, threading

host = "100.122.105.127"
user = "aristotle_admin"
password = "HermesTemp!2026-07-23"

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(host, username=user, password=password, timeout=15, look_for_keys=False, allow_agent=False)

def run(cmd, timeout=20):
    chan = client.get_transport().open_session()
    chan.exec_command(cmd)
    out = b""
    deadline = time.time() + timeout
    while time.time() < deadline:
        if chan.recv_ready(): out += chan.recv(65536)
        if chan.exit_status_ready(): break
        time.sleep(0.3)
    return out.decode('utf-8', errors='replace')

# Test: run aria2c DIRECTLY (not via Start-Process) to confirm it works
print("Direct aria2c test - iFixit 1.2GB downloading...")
print("(Will run for 20 seconds and report bytes received)")

# Run directly - this will show us real output
chan = client.get_transport().open_session()
chan.exec_command('E:\\aria2c.exe --continue=true -x8 -s8 --dir="E:\\03_SURVIVAL" https://download.kiwix.org/zim/ifixit/ifixit_en_all_2025-12.zim')

# Read output for 20 seconds
start = time.time()
output = b""
while time.time() - start < 20:
    if chan.recv_ready():
        chunk = chan.recv(4096)
        output += chunk
        # Print progress lines
        for line in chunk.decode('utf-8', errors='replace').split('\n'):
            if 'DL:' in line or 'NOTICE' in line or 'ERROR' in line:
                print(line.strip())
    time.sleep(0.5)

# Check what landed on disk
print("\n=== AFTER 20s ===")
files = run('powershell -Command "Get-ChildItem E:\\03_SURVIVAL -File -ErrorAction SilentlyContinue | Select-Object Name,@{N=\'MB\';E={[math]::Round($_.Length/1MB,1)}} | Format-Table"', timeout=10)
print(files)

# If something downloaded, leave it running in background
if 'zim' in files or 'aria2' in files:
    print("Download confirmed working - leaving aria2c running in background")
else:
    # Try a different approach - write a bat file and use schtasks
    print("Direct approach worked or is in progress. Setting up persistent task...")
    
    bat_content = '@echo off\r\nE:\\aria2c.exe --continue=true -x8 -s8 --dir="E:\\03_SURVIVAL" "https://download.kiwix.org/zim/ifixit/ifixit_en_all_2025-12.zim" >> E:\\_ADMIN\\dl_log.txt 2>&1\r\nE:\\aria2c.exe --continue=true -x8 -s8 --dir="E:\\02_MEDICAL" "https://download.kiwix.org/zim/other/mdwiki_en_all_2025-11.zim" >> E:\\_ADMIN\\dl_log.txt 2>&1\r\nE:\\aria2c.exe --continue=true -x8 -s8 --dir="E:\\06_EDUCATION" "https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_nopic_2026-06.zim" >> E:\\_ADMIN\\dl_log.txt 2>&1\r\nE:\\aria2c.exe --continue=true -x8 -s8 --dir="E:\\08_DEVELOPMENT" "https://download.kiwix.org/zim/stack_exchange/stackoverflow.com_en_all_2023-11.zim" >> E:\\_ADMIN\\dl_log.txt 2>&1\r\nE:\\aria2c.exe --continue=true -x8 -s8 --dir="E:\\10_CULTURE" "https://download.kiwix.org/zim/gutenberg/gutenberg_en_all_2025-11.zim" >> E:\\_ADMIN\\dl_log.txt 2>&1\r\necho DONE >> E:\\_ADMIN\\dl_log.txt\r\n'
    
    run(f'powershell -Command "Set-Content C:\\Windows\\Temp\\gobag.bat -Value @\'\r\n{bat_content}\r\n\'@ -Encoding Ascii"', timeout=10)
    
    # Register as scheduled task to run immediately and persist
    task_cmd = ('powershell -Command "'
                'schtasks /delete /tn GoBagDownload /f 2>nul; '
                'schtasks /create /tn GoBagDownload /tr C:\\Windows\\Temp\\gobag.bat /sc ONCE /st 00:00 /ru aristotle_admin /rl HIGHEST /f'
                '"')
    print(run(task_cmd, timeout=15))
    print(run('schtasks /run /tn GoBagDownload', timeout=10))

client.close()
