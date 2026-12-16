$r = Invoke-RestMethod -Uri "http://localhost:3001/api/signal-fire" -Method GET
$r.entries | Select-Object -First 2 | ConvertTo-Json -Depth 5
