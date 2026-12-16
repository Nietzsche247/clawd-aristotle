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

# Test basic internet from Elizabeth's machine
print("Testing internet connectivity...")
net_test = run('powershell -Command "curl.exe -s -o NUL -w \"%{http_code} %{speed_download}\" https://download.kiwix.org/ 2>&1"', timeout=20)
print("Kiwix HTTP:", net_test)

# Test the actual library endpoint to find real filenames
print("\nChecking Kiwix library for valid ZIM files...")
lib_check = run('powershell -Command "curl.exe -s \'https://library.kiwix.org/catalog/v2/entries?lang=eng&category=wikipedia&count=3\' 2>&1 | Select-Object -First 5"', timeout=20)
print("Kiwix library:", lib_check[:500])

# Try aria2c with follow-redirect and timeout
print("\nTesting aria2c with follow-redirect...")
test_dl = run('powershell -Command "& E:\\aria2c.exe --continue=true --follow-metalink=mem --timeout=30 --connect-timeout=15 --dir=E:\\_ADMIN --out=test_wiki.zim \'https://download.kiwix.org/zim/wikipedia/wikipedia_en_ray_charles_maxi_2024-01.zim\' 2>&1 | Select-Object -First 15"', timeout=35)
print("Test download (small wiki):", test_dl[:600])

client.close()
