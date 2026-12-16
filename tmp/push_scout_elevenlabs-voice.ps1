New-Item -ItemType Directory -Force 'C:\Users\Aaron\.openclaw-scout\workspace\skills\elevenlabs-voice' | Out-Null
Set-Content -Path 'C:\Users\Aaron\.openclaw-scout\workspace\skills\elevenlabs-voice\SKILL.md' -Value '---
name: "elevenlabs-voice"
description: "Generate ElevenLabs TTS audio and deliver as a Telegram voice note. Invoke with /voice. Works on any machine with an API key."
---

# voice

Generate ElevenLabs TTS audio and deliver it as a playable Telegram voice note. Works on any OpenClaw agent with an ElevenLabs API key.

## When to use

- User says "send that as audio", "voice note", "read that back", "send as voice", or `/voice`
- Any report, deep dive, or summary the user wants to hear instead of read
- Default audio delivery method when TTS is requested

## Prerequisites

- `ELEVENLABS_API_KEY` set as a Windows user or machine environment variable
- A writable share directory (created automatically if missing)
- OpenClaw `message` tool available

## Parameters

| Param | Description | Default |
|---|---|---|
| `text` | Text to convert to speech | required |
| `target` | Telegram chat id or phone number | current chat |
| `voice_id` | ElevenLabs voice ID | `EXAVITQu4vr4xnSDxMaL` (Sarah) |
| `model` | ElevenLabs model | `eleven_multilingual_v2` |
| `share_dir` | Local path to save MP3 | `~\.openclaw-scout\workspace\share\` |
| `filename` | Output filename | `tts-output.mp3` |

## Procedure

### Step 1 â€” Resolve API key

```powershell
$key = [System.Environment]::GetEnvironmentVariable("ELEVENLABS_API_KEY", "User")
if (-not $key) {
    $key = [System.Environment]::GetEnvironmentVariable("ELEVENLABS_API_KEY", "Machine")
}
if (-not $key) { throw "ELEVENLABS_API_KEY not set. Add it as a Windows env var or in openclaw.json." }
```

### Step 2 â€” Ensure share directory exists

```powershell
$shareDir = "$env:USERPROFILE\.openclaw-scout\workspace\share"
New-Item -ItemType Directory -Force $shareDir | Out-Null
$outPath = Join-Path $shareDir "tts-output.mp3"
```

Adapt `$shareDir` to the agent''s workspace path on other machines (e.g., `~\.clawdbot\workspace\share\` for Plato).

### Step 3 â€” Call ElevenLabs API

```powershell
$voiceId = "EXAVITQu4vr4xnSDxMaL"   # Sarah â€” swap for any valid voice ID
$model   = "eleven_multilingual_v2"

$body = @{
    text           = $TEXT_TO_SPEAK
    model_id       = $model
    voice_settings = @{ stability = 0.5; similarity_boost = 0.75 }
} | ConvertTo-Json

Invoke-RestMethod `
    -Uri     "https://api.elevenlabs.io/v1/text-to-speech/$voiceId" `
    -Method  POST `
    -Headers @{ "xi-api-key" = $key; "Content-Type" = "application/json" } `
    -Body    $body `
    -OutFile $outPath
```

### Step 4 â€” Send as Telegram voice note

Use the `message` tool (not `MEDIA:` directive â€” that fails for audio):

```
message(
  action  = "send"
  channel = "telegram"
  target  = "<chat_id or phone>"
  media   = "<absolute path to mp3>"
  asVoice = true
)
```

### Step 5 â€” Confirm delivery

Check the tool result for `"ok": true`. If it fails:
- Verify the file path is under an allowed directory
- Confirm the file was written (check byte size > 0)
- Retry with `forceDocument: true` as fallback (sends as file, not voice note)

## Voice options

| Voice | ID | Character |
|---|---|---|
| Sarah | `EXAVITQu4vr4xnSDxMaL` | Clear, natural American English (default) |
| Rachel | `21m00Tcm4TlvDq8ikWAM` | Calm, professional |
| Adam | `pNInz6obpgDQGcFmaJgB` | Deep, authoritative |
| Antoni | `ErXwobaYiN019PkySvjV` | Well-rounded male |

## Character cost reference

ElevenLabs bills **characters at generation time** (not playback):

| Content | ~Characters | ~Audio length |
|---|---|---|
| 5-second clip | 65 chars | 5 sec |
| 30-second summary | 400 chars | 30 sec |
| 3-minute deep dive | 3,600 chars | ~3 min |
| Full rivals report | 6,000â€“8,000 chars | ~5â€“6 min |

Starter plan (30k chars/month) â‰ˆ 38 min total audio. Creator (100k chars) â‰ˆ 2+ hours.

## Deployment on other machines

1. Set `ELEVENLABS_API_KEY` as a Windows env var on that machine:
   ```powershell
   [System.Environment]::SetEnvironmentVariable("ELEVENLABS_API_KEY", "<key>", "User")
   ```
2. Adjust `$shareDir` to that agent''s workspace share path
3. Same API key and voice IDs work across all agents â€” ElevenLabs is account-wide

## Known working delivery path (nietzsche2025 / Scout)

- Share dir: `C:\Users\Aaron\.openclaw-scout\workspace\share\`
- Confirmed working: `message` tool with `asVoice: true`
- `MEDIA:` directive â†’ fails for audio
- `forceDocument: true` â†’ sends as file (no play button, fallback only)

## Notes

- Keep spoken text under ~1,500 characters per clip to avoid timeouts on lower-tier plans
- For longer content, split into sections and send multiple clips
- The MP3 is overwritten on each call; rename `$outPath` if you need to keep history
- `eleven_multilingual_v2` supports English, Spanish, French, German, and 25+ other languages
' -Encoding UTF8
Write-Host 'Installed: elevenlabs-voice'
