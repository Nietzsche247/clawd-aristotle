# elevenlabs-voice: generate and send TTS as Telegram voice note
# Usage: edit TEXT, TARGET, and SHARE_DIR then run in PowerShell

param(
    [string]$Text       = "Hello from Scout.",
    [string]$Target     = "8891882135",
    [string]$VoiceId    = "EXAVITQu4vr4xnSDxMaL",
    [string]$Model      = "eleven_multilingual_v2",
    [string]$ShareDir   = "$env:USERPROFILE\.openclaw-scout\workspace\share",
    [string]$Filename   = "tts-output.mp3"
)

# Resolve API key
$key = [System.Environment]::GetEnvironmentVariable("ELEVENLABS_API_KEY", "User")
if (-not $key) { $key = [System.Environment]::GetEnvironmentVariable("ELEVENLABS_API_KEY", "Machine") }
if (-not $key) { throw "ELEVENLABS_API_KEY not set." }

# Ensure share dir
New-Item -ItemType Directory -Force $ShareDir | Out-Null
$outPath = Join-Path $ShareDir $Filename

# Generate audio
$body = @{
    text           = $Text
    model_id       = $Model
    voice_settings = @{ stability = 0.5; similarity_boost = 0.75 }
} | ConvertTo-Json

Invoke-RestMethod `
    -Uri     "https://api.elevenlabs.io/v1/text-to-speech/$VoiceId" `
    -Method  POST `
    -Headers @{ "xi-api-key" = $key; "Content-Type" = "application/json" } `
    -Body    $body `
    -OutFile $outPath

$size = (Get-Item $outPath).Length
Write-Output "Audio saved: $outPath ($size bytes)"
Write-Output "Now send via OpenClaw message tool: media=$outPath, asVoice=true, target=$Target"
