import paramiko, time, sys

ip = "100.65.246.83"
key_path = r"C:\Users\aaron\.ssh\michael_baker_key"

print("Trying to connect to Michael's machine...")
for attempt in range(3):
    try:
        client = paramiko.SSHClient()
        client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        client.connect(ip, username="mjbak", key_filename=key_path, timeout=15, look_for_keys=False, allow_agent=False)
        
        def run(cmd, t=20):
            chan = client.get_transport().open_session()
            chan.exec_command(cmd)
            out = b""
            dl = time.time() + t
            while time.time() < dl:
                if chan.recv_ready(): out += chan.recv(65536)
                if chan.exit_status_ready(): break
                time.sleep(0.3)
            return out.decode('utf-8', errors='replace')
        
        print("CONNECTED!")
        hostname = run("hostname")
        print(f"Hostname: {hostname.strip()}")
        
        # Check Docker and WSL
        enc_cmd = "powershell -ExecutionPolicy Bypass -EncodedCommand "
        import base64
        
        check = "Test-Path 'C:\\Program Files\\Docker\\Docker\\Docker Desktop.exe'; (Get-Process 'Docker Desktop','com.docker.proxy' -EA SilentlyContinue).Count; (& 'C:\\Program Files\\Docker\\Docker\\resources\\bin\\docker.exe' ps 2>&1 | Select-Object -First 3 | Out-String)"
        enc = base64.b64encode(check.encode('utf-16-le')).decode()
        result = run(enc_cmd + enc)
        print("Status:")
        print(result)
        
        client.close()
        sys.exit(0)
    except Exception as e:
        print(f"Attempt {attempt+1} failed: {e}")
        time.sleep(10)

print("Could not connect - machine may be rebooting")
