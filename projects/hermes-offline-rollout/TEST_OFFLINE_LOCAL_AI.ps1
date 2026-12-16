$ErrorActionPreference='Continue'
'=== brain ==='
try { Invoke-RestMethod http://127.0.0.1:11434/health -TimeoutSec 5 | ConvertTo-Json -Compress } catch { 'ERR '+$_.Exception.Message }
'=== chat ==='
try { (Invoke-WebRequest http://127.0.0.1:18789/ -UseBasicParsing -TimeoutSec 5).StatusCode } catch { 'ERR '+$_.Exception.Message }
'=== bridge ==='
try { Invoke-RestMethod http://127.0.0.1:18790/health -TimeoutSec 5 | ConvertTo-Json -Compress } catch { 'ERR '+$_.Exception.Message }
