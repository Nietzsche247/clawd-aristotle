$r = Invoke-RestMethod -Uri 'http://localhost:3001/api/signal-fire' -Method GET
foreach ($e in $r.entries) {
    Write-Host ($e.agent + " | " + $e.timestamp.Substring(0,10) + " | " + $e.entry.Substring(0, [Math]::Min(80, $e.entry.Length)))
}
