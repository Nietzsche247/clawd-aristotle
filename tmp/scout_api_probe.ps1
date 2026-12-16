# Find correct API path for OpenClaw
$token = "3b48809ff9b87b114452c2fa4c9c19b8e4ce6e5aad1d56a8"
$base = "http://127.0.0.1:18790"
$paths = @("/api/status","/status","/api/sessions","/sessions","/api/message","/api/send","/v1/chat/completions","/api/agent/message")
foreach ($p in $paths) {
    try {
        $r = Invoke-WebRequest -Uri "$base$p" -Headers @{Authorization="Bearer $token"} -Method GET -TimeoutSec 3 -ErrorAction Stop
        Write-Host "FOUND $p : $($r.StatusCode)"
    } catch {
        $sc = $_.Exception.Response.StatusCode.value__
        if ($sc -ne 404) { Write-Host "$p : $sc $($_.Exception.Message.Substring(0,[Math]::Min(50,$_.Exception.Message.Length)))" }
    }
}
