import paramiko, time

host = "100.122.105.127"
user = "aristotle_admin"
password = "HermesTemp!2026-07-23"

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(host, username=user, password=password, timeout=15, look_for_keys=False, allow_agent=False)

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

# Queue remaining downloads in order - aria2c will skip already-done files
downloads = [
    ("E:\\02_MEDICAL",        "https://download.kiwix.org/zim/other/mdwiki_en_all_2025-11.zim"),
    ("E:\\03_SURVIVAL",       "https://download.kiwix.org/zim/other/trueprepper.com_en_all_2026-05.zim"),
    ("E:\\05_INFRASTRUCTURE", "https://download.kiwix.org/zim/other/energypedia_en_all_nopic_2026-06.zim"),
    ("E:\\03_SURVIVAL",       "https://download.kiwix.org/zim/stack_exchange/diy.stackexchange.com_en_all_2026-02.zim"),
    ("E:\\03_SURVIVAL",       "https://download.kiwix.org/zim/stack_exchange/cooking.stackexchange.com_en_all_2026-02.zim"),
    ("E:\\06_EDUCATION",      "https://download.kiwix.org/zim/wikipedia/wikipedia_en_all_nopic_2026-06.zim"),
    ("E:\\05_INFRASTRUCTURE", "https://download.kiwix.org/zim/stack_exchange/electronics.stackexchange.com_en_all_2026-02.zim"),
    ("E:\\08_DEVELOPMENT",    "https://download.kiwix.org/zim/stack_exchange/stackoverflow.com_en_all_2023-11.zim"),
    ("E:\\10_CULTURE",        "https://download.kiwix.org/zim/gutenberg/gutenberg_en_all_2025-11.zim"),
    ("E:\\06_EDUCATION",      "https://download.kiwix.org/zim/wikibooks/wikibooks_en_all_nopic_2026-04.zim"),
    ("E:\\06_EDUCATION",      "https://download.kiwix.org/zim/wikiversity/wikiversity_en_all_nopic_2026-05.zim"),
    ("E:\\10_CULTURE",        "https://download.kiwix.org/zim/wikisource/wikisource_en_all_nopic_2026-05.zim"),
    ("E:\\10_CULTURE",        "https://download.kiwix.org/zim/wikiquote/wikiquote_en_all_nopic_2026-07.zim"),
]

# Build a batch file that runs all sequentially
bat = '@echo off\r\necho Download queue started %DATE% %TIME% >> E:\\_ADMIN\\dl_log.txt\r\n'
for dest, url in downloads:
    fname = url.split('/')[-1]
    bat += f'if not exist "{dest}\\{fname}" (\r\n'
    bat += f'  echo Downloading {fname} >> E:\\_ADMIN\\dl_log.txt\r\n'
    bat += f'  E:\\aria2c.exe --continue=true -x8 -s8 --dir="{dest}" "{url}" >> E:\\_ADMIN\\dl_log.txt 2>&1\r\n'
    bat += ')\r\n'
bat += 'echo ALL DONE %DATE% %TIME% >> E:\\_ADMIN\\dl_log.txt\r\n'

# Write the batch file
lines = bat.replace('\r\n', '\n').split('\n')
sftp = client.open_sftp()
with sftp.open('/C:/Windows/Temp/gobag_queue.bat', 'w') as f:
    f.write(bat)
sftp.close()

run('powershell -Command "Copy-Item C:\\Windows\\Temp\\gobag_queue.bat E:\\_ADMIN\\QUEUE.bat -Force"')
print("Batch queue written to E:\\_ADMIN\\QUEUE.bat")

# Register and run as scheduled task (persists after SSH closes)
run('schtasks /delete /tn GoBagQueue /f 2>nul', t=5)
time.sleep(1)
reg = run('schtasks /create /tn GoBagQueue /tr "C:\\Windows\\Temp\\gobag_queue.bat" /sc ONCE /st 00:00 /ru aristotle_admin /rl HIGHEST /f 2>&1', t=15)
print("Task registered:", reg[:100])
start = run('schtasks /run /tn GoBagQueue 2>&1', t=10)
print("Task started:", start[:100])

time.sleep(15)
print("\n=== 15s CHECK ===")
procs = run('tasklist /fi "IMAGENAME eq aria2c.exe" 2>&1', t=10)
print(procs)
log = run('type E:\\_ADMIN\\dl_log.txt 2>&1', t=10)
print("Log:", log[:400])

client.close()
print("Queue running as scheduled task on Elizabeth's machine")
