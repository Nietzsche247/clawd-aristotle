# Check gateway API
$base = 'http://127.0.0.1:18792'

# Try health endpoint
try {
    $h = Invoke-RestMethod -Uri "$base/health" -Method GET
    Write-Host "Health: $($h | ConvertTo-Json -Depth 3)"
} catch {
    Write-Host "Health error: $_"
}

# Try sessions endpoint
try {
    $s = Invoke-RestMethod -Uri "$base/api/sessions" -Method GET
    Write-Host "Sessions: $($s | ConvertTo-Json -Depth 3)"
} catch {
    Write-Host "Sessions error: $_"
}
