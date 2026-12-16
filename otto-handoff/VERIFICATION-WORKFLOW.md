# Verification, Reconciliation & Retry Workflow

## How saves are verified

Every credential push follows the same verification pattern:

### 1. Pre-flight check
Before deploying, the script verifies:
- Server is reachable (SSH connection test)
- No deploy lock is held (another deploy or backup running)
- No heavy jobs running (data builds, backups)
- API/service is healthy (current MainPID, NRestarts count)

### 2. Deployment
The credential is written to its destination:
- File deployments: written with 600 permissions, owned by the service account
- API deployments: sent via authenticated API call
- The script records the "before" state (MainPID, NRestarts, service status)

### 3. Verification
After deployment, the script proves the new credential works:
- **API keys:** test API call returns expected status (200, stat:ok, etc.)
- **Webhook secrets:** unsigned test POST returns 400 (proves the secret is being checked)
- **SMTP passwords:** SMTP LOGIN test against the mail server
- **S3 keys:** bucket list call returns entries
- **Service health:** MainPID unchanged, NRestarts still 0 (no restart needed)

### 4. Receipt
The script outputs a single verdict line:
```
SERVICE PUSH: PASS (key installed, verification succeeds, nothing restarted)
```
or:
```
SERVICE PUSH: FAIL (the check did not answer)
```

The receipt includes:
- What was deployed (by name, not value)
- Verification result
- Whether anything restarted
- Log file location

## Partial failure reconciliation

| Scenario | What happens | Resolution |
|----------|-------------|------------|
| Deploy succeeds, verify fails | FAIL reported | Old key likely still works. Investigate why verify failed. Rerun. |
| Deploy fails | FAIL reported, nothing changed | Fix connection/permissions. Rerun. |
| Deploy succeeds, service restarts unexpectedly | FAIL reported (NRestarts changed) | Check logs. The key may be fine but the restart is unexpected. |
| Script times out | FAIL reported | Check server state manually. Don't assume the key didn't deploy. |

## Retry protocol
- Scripts are **idempotent** — rerunning overwrites the same destination with the same value
- No duplicate risk — the credential store has exactly one value per name
- No retry loops — manual rerun after diagnosing the cause
- Credential store is read-only during push — no risk of corrupting the source

## Cleanup and access preservation
- Old keys are NOT automatically deleted — they stay valid until manually removed from the service console
- This means both old and new keys work during the transition window
- Old key deletion happens only after PASS verification
- If a push FAILs, the old key still works — no outage

## Sanitized receipt example
```
s3 secret push 20261021_234007 UTC
STEP 1 the four lines in OWNER_SECRETS.txt: PASS (bucket patentref-snapshots, endpoint hel1.your-objectstorage.com; the key values are not shown)
    now: Wed 2026-10-21 23:40 UTC
    api: MainPID=1974573 NRestarts=0
    deploy lock: free; bucket copies running: 0
    key file: absent
STEP 2 box guard: PASS
STEP 3 the lines to /data/lapse/secrets/s3_snapshots.env: PASS
STEP 4 list call on the bucket with the new key: PASS
STEP 5 API master unchanged: PASS (MainPID=1974573 NRestarts=0)
S3 KEY: PASS (the box's s3_snapshots.env holds the new lines and the list call answered; nothing restarted)
```
