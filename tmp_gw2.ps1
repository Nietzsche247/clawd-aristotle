# Check gateway API with proper token
$base = 'http://127.0.0.1:18792'

# Read token from config
$config = Get-Content 'C:\Users\aaron\.clawdbot-aristotle\clawdbot.json' | ConvertFrom-Json
Write-Host "Config keys: $($config.PSObject.Properties.Name -join ', ')"

# Try gateway API endpoints
$endpoints = @('/api/health', '/api/v1/health', '/gw/health', '/api/sessions/list', '/api/agent/sessions')
foreach ($ep in $endpoints) {
    try {
        $r = Invoke-RestMethod -Uri "$base$ep" -Method GET -TimeoutSec 3
        Write-Host "OK $ep : $($r | ConvertTo-Json -Depth 2 -Compress)"
    } catch {
        Write-Host "FAIL $ep : $($_.Exception.Message.Substring(0, [Math]::Min(60, $_.Exception.Message.Length)))"
    }
}
