# Secret Reference Map

## How credentials are stored
All credentials live in a single protected file on the operations machine. This file is never committed to git, never uploaded to Drive, and never shared in chat. Agents reference secrets by their **key name** — the value is resolved locally at runtime.

## Reference names → Destinations

| Reference Name | Service | Destination | Push Script |
|---------------|---------|-------------|-------------|
| RESEND_API_KEY | Resend (email sending) | PatentRef server: /data/registry/mail.env | resend_secret_push.ps1 |
| RESEND_WEBHOOK_SECRET | Resend (bounce/complaint webhook) | PatentRef server: /data/registry/resend_webhook.secret | resend_secret_push.ps1 |
| RESEND_GMAIL_SENDAS_KEY | Resend (Gmail Send-As) | Local reference only | — |
| UPTIMEROBOT_API_KEY | UptimeRobot (uptime monitoring) | PatentRef server: /data/lapse/secrets/uptimerobot.key | uptimerobot_key_push.ps1 |
| HETZNER_S3_ACCESS_KEY | Hetzner Object Storage | PatentRef server: /data/lapse/secrets/s3_snapshots.env | s3_secret_push.ps1 |
| HETZNER_S3_SECRET_KEY | Hetzner Object Storage | PatentRef server: /data/lapse/secrets/s3_snapshots.env | s3_secret_push.ps1 |
| STORAGE_BOX_PASSWORD | Hetzner Storage Box (backups) | Server uses SSH key auth; password for web console only | — |
| ZENODO_TOKEN | Zenodo (data publishing) | Used by publish scripts at runtime | — |
| HCLOUD_TOKEN | Hetzner Cloud (server provisioning) | Used by repro/drill scripts at runtime | — |
| BLUESKY_APP_PASSWORD | Bluesky (social media) | Used by outreach scripts at runtime | — |

## Resolution process
1. A push script reads the named reference from the local credential store
2. The script connects to the destination (SSH, API call) and writes the value
3. The script verifies the value works (test API call, login test, etc.)
4. The script reports PASS or FAIL — the value itself is never printed

## For new services
1. Add a named reference to the credential store (one line: `NAME=value`)
2. If the credential needs to reach a remote server, create a push script
3. Add to this map

## What Otto needs to know for the Omni hub
The same pattern works for any service that needs credentials:
- One protected local store (never in cloud, never in chat)
- Named references that scripts resolve at runtime
- Push scripts that deploy + verify
- PASS/FAIL receipts without exposing values
