import paramiko, time

host = "100.122.105.127"
user = "aristotle_admin"
password = "HermesTemp!2026-07-23"

def run(client, cmd, timeout=60):
    stdin, stdout, stderr = client.exec_command(cmd, timeout=timeout)
    out = stdout.read().decode('utf-8', errors='replace')
    err = stderr.read().decode('utf-8', errors='replace')
    return out, err

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(host, username=user, password=password, timeout=15, look_for_keys=False, allow_agent=False)
print("Connected to elizabeth2026")

# Disk 2 = Corsair Survivor 3.0, 931.5GB, MBR
# Check if already has partitions
out, err = run(client, 'powershell -Command "Get-Partition -DiskNumber 2 -ErrorAction SilentlyContinue | Select-Object PartitionNumber,DriveLetter,@{N=\'SizeGB\';E={[math]::Round($_.Size/1GB,1)}} | Format-Table"')
print("Current partitions:", out)

# Clear and format as exFAT
print("Formatting Corsair as exFAT GOBAG-1TB...")
cmd = '''powershell -Command "
Clear-Disk -Number 2 -RemoveData -RemoveOEM -Confirm:$false
Initialize-Disk -Number 2 -PartitionStyle MBR -Confirm:$false
$part = New-Partition -DiskNumber 2 -UseMaximumSize -AssignDriveLetter
Format-Volume -DriveLetter $part.DriveLetter -FileSystem exFAT -NewFileSystemLabel 'GOBAG-1TB' -Confirm:$false
Write-Host ('Drive ' + $part.DriveLetter + ': formatted as GOBAG-1TB exFAT')
Write-Host ('Free space: ' + [math]::Round((Get-Volume -DriveLetter $part.DriveLetter).SizeRemaining/1GB,1) + ' GB')
"'''
out, err = run(client, cmd, timeout=120)
print("FORMAT:", out)
if err: print("ERR:", err)

# Get drive letter
out2, _ = run(client, 'powershell -Command "Get-Volume -FileSystemLabel GOBAG-1TB | Select-Object DriveLetter,@{N=\'FreeGB\';E={[math]::Round($_.SizeRemaining/1GB,1)}}"')
print("Volume:", out2)

# Create folder structure
print("Creating folder structure...")
folders = ['00_START_HERE','01_AI_AGENT','02_MEDICAL','03_SURVIVAL','04_MAPS','05_INFRASTRUCTURE','06_EDUCATION','07_SECURITY_TOOLS','08_DEVELOPMENT','09_AI_MODELS','10_CULTURE','_ADMIN']
folder_cmd = 'powershell -Command "' + '; '.join([f"New-Item -ItemType Directory -Force 'E:\\{f}' | Out-Null" for f in folders]) + '; Write-Host FoldersDone"'
out3, _ = run(client, folder_cmd, timeout=30)
print("Folders:", out3)

client.close()
print("Done.")
