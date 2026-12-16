# Push Script Guide

## What push scripts do
A push script takes a named credential reference, deploys it to a destination, and verifies it works. The credential value is never printed, logged, or exposed in the script's output.

## Anatomy of a push script

```
1. READ the credential from the local store (by name, not hardcoded)
2. VALIDATE format (length, prefix, expected pattern)
3. CHECK preconditions (server reachable, no heavy jobs running, API not restarted)
4. DEPLOY to destination (SCP file, API call, write to env file)
5. VERIFY the new credential works (test API call returns 200, login succeeds)
6. REPORT PASS or FAIL (with diagnostics, no credential values)
```

## Prerequisites
- SSH access to the target server (key-based, no password)
- The local credential store must have the named reference
- The target server must be reachable and not under a deploy lock

## Invocation pattern
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\anitw\SERVICE_push.ps1
```

All push scripts:
- Read from the same credential store
- Accept no arguments (everything is in the store)
- Produce a single PASS/FAIL verdict line
- Never prompt for input
- Never modify the credential store (read-only)

## Example: sanitized template

See `scripts/push-template.ps1` for a working template with all sensitive values removed.

## Existing push scripts

| Script | What it pushes | Destination | Verification |
|--------|---------------|-------------|-------------|
| resend_secret_push.ps1 | Webhook signing secret | Server file (600 perms) | Unsigned POST returns 400 (secret is checked) |
| registry_mail_push.ps1 | SMTP password + mail config | Server env file (600 perms) | Registry health check |
| uptimerobot_key_push.ps1 | Read-only API key | Server file (600 perms) | API call returns stat:ok |
| s3_secret_push.ps1 | S3 access + secret keys | Server env file (600 perms) | Bucket list call succeeds |

## Error handling
- If deployment fails: FAIL with error class (connection refused, auth rejected, etc.)
- If verification fails: FAIL with "deployed but not verified" — old key may still work
- No automatic rollback — the old key remains valid until explicitly deleted
- No retry loops — run the script again manually after fixing the cause

## What is NOT in push scripts
- No credential values (read at runtime from store)
- No hardcoded server passwords or SSH passwords (key auth only)
- No automatic key rotation (rotation is manual and intentional)
- No deletion of old keys (done manually after verification)
