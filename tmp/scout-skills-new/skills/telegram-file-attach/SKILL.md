---
name: "telegram-file-attach"
description: "Reliably attach files (logos, signatures, hi-res images, PDFs) into the current Telegram chat using the message tool, bypassing the broken MEDIA: directive."
---

# telegram-file-attach

## When to use

User says any of: "send me X", "show me X", "attach X", "share X", "can you get me X", "drop the file here", or otherwise wants a file delivered into the Telegram chat.

**Default to this skill BEFORE building any infrastructure** (Tailscale serve, file servers, download links, Google Drive shares). Those are fallbacks only.

This aligns with Aaron's high-priority Shortcut-to-end-result rule in MEMORY.md.

## Why this exists

On Aaron's Scout/Telegram setup, the inline `MEDIA:<path>` directive in the final reply text **does not work** — it silently fails with "⚠️ Media failed" (verified 2026-06-17, message ids 85 and 124).

The reliable path is the `message` tool with explicit `media=` parameter.

## The working method

### Step 1 — Make sure the file is under an allowed dir

`C:\Users\Aaron\Downloads` is **NOT** an allowed media dir. The message tool will reject it with:

```
OutboundDeliveryError: Local media path is not under an allowed directory
```

**Allowed dir on this machine:** `C:\Users\Aaron\.openclaw-scout\workspace\share\`\n\nIf the source file is anywhere else, copy it first:

```powershell
$src = "C:\Users\Aaron\Downloads\some-file.png"
$dst = "C:\Users\Aaron\.openclaw-scout\workspace\share\some-file.png"
Copy-Item $src $dst -Force
```

### Step 2 — Send via `message` tool

```
message
  action     = send
  media      = C:\Users\Aaron\.openclaw-scout\workspace\share\some-file.png\n  message    = "Optional caption — what you're sending"
  forceDocument = true     # CRITICAL for hi-res / 300 DPI / PDFs
  target     = telegram:8891882135   # OR omit to reply in current chat
```

Success returns:

```json
{"ok": true, "messageId": "129"}
```

### Step 3 — When you used `message` for the visible reply, respond with NO_REPLY

Per MEMORY.md and runtime guidance: if `message action=send` carried the user-visible deliverable, your final assistant reply must be exactly `NO_REPLY` to avoid duplicate sends.

If you have additional text to say (e.g. "here's another option"), put it in the `message` caption, not in a follow-up reply.

## `forceDocument=true` — when and why

| Want | forceDocument | Result |
|---|---|---|
| Preserve 300 DPI / full resolution | `true` | Sent as document, no Telegram compression |
| PDFs, .ai, .eps, .psd, .zip | `true` | Required — non-image types must be document |
| Small preview that user just needs to glance at | `false` or omit | Sent as photo, compressed, faster on slow connections |
| Signature files, logos, design assets | `true` | Aaron's brand work needs lossless |

**Default to `forceDocument=true`** for any file the user is going to use downstream (print, design, contract, post). Only skip it for casual sharing where compression is fine.

## `target` rules

- **Replying in the same Telegram conversation that triggered the request** → omit `target` and `channel`; the message routes automatically to the source chat.
- **Sending to Aaron explicitly when reply context might be ambiguous** → `target: telegram:8891882135`.
- **Other Telegram chats** → use that chat's id from `Conversation info` metadata in the trigger message.

## Common failure modes and fixes

| Symptom | Cause | Fix |
|---|---|---|
| `⚠️ Media failed` appears in reply | Used `MEDIA:<path>` directive | Switch to `message` tool with `media=` |
| `Local media path is not under an allowed directory` | File outside allowed dir | Copy to `~\.openclaw-scout\workspace\share\` first |
| User says "I'm not seeing it" after MEDIA: directive | Directive silently failed | Re-send via `message` tool with `media=` + `forceDocument=true` |
| File arrives blurry / pixelated | Sent as compressed photo | Set `forceDocument=true` |
| Telegram rejects > 50 MB file | Tg limit | Fall back to Tailscale-served link |

## Decision tree

```
User wants a file delivered.
│
├─ File ≤ 50 MB?
│   ├─ Yes → message tool, media=<allowed-dir path>, forceDocument=true → done.
│   └─ No  → Tailscale serve link (see scripts/tailscale-serve-file.ps1 pattern).
│
└─ Source file under allowed dir?
    ├─ Yes → send directly.
    └─ No  → copy to ~\.openclaw-scout\workspace\share\ first, then send.
```

## Multi-file batch

For sending several files, call `message action=send` once per file. There is no native multi-file send in this tool. Wait for each `{"ok": true}` before the next one to avoid rate limiting.

If sending more than ~5 files, consider zipping them in the share dir and sending the zip with `forceDocument=true`.

## Cleanup

Files copied to `~\.openclaw-scout\workspace\share\` for delivery do not auto-delete. Periodically (during heartbeats or memory maintenance), prune that dir to keep it under ~500 MB.

```powershell
# Manual prune of files older than 7 days
Get-ChildItem "C:\Users\Aaron\.openclaw-scout\workspace\share" -File |
  Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-7) } |
  Remove-Item -Force
```

## Verified example (2026-06-17)

User: "send me the Omni black logo, 300 DPI"

Wrong (failed twice):

```
[final reply text]
MEDIA:C:\Users\Aaron\Downloads\LOGO - OMNI - FOREST vector-2026 black & white.png\n```\n\nRight (worked):

```
# 1. Copy to allowed dir
Copy-Item "C:\Users\Aaron\Downloads\LOGO - OMNI - FOREST vector-2026 black & white.png" `
          "C:\Users\Aaron\.openclaw-scout\workspace\share\omni-logo-2026.png" -Force

# 2. Send via message tool
message:
  action: send
  media: C:\Users\Aaron\.openclaw-scout\workspace\share\omni-logo-2026.png\n  message: "Omni black logo — 2026 FOREST vector, 300 DPI"
  forceDocument: true
  target: telegram:8891882135

# 3. Final assistant reply
NO_REPLY
```

Result: file arrived as document, full resolution, Aaron saw it.
