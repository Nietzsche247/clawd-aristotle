# Reuse Assessment — Omni Hub Supabase Edge + Site Secrets

## What can be reused

### ✅ Fully reusable
| Component | How to reuse |
|-----------|-------------|
| **Approval desk pattern** | Same ANITW desk can serve Omni hub. File request → Aaron taps → agent resumes. No code changes needed. |
| **Credential store pattern** | One protected file, named references, push scripts that verify. Create a separate store file for Omni hub credentials. |
| **Push script template** | Same structure: read → validate → deploy → verify → PASS/FAIL. Adapt the destination for Supabase Edge or Site secrets. |
| **Verification pattern** | Deploy + verify + receipt. Works for any service that can be tested after a key is placed. |
| **Chain/batch pattern** | Queue multiple actions behind desk approvals. Skip what's not ready. Retry on next cycle. |

### ⚠️ Needs adaptation
| Component | What's different | Adaptation needed |
|-----------|-----------------|-------------------|
| **Destination: Supabase Edge Functions** | PatentRef pushes via SSH to a Linux server. Supabase Edge Functions use `supabase secrets set` CLI or the dashboard API. | Write a new push script that uses Supabase CLI or Management API instead of SSH/SCP. Verify by calling the Edge Function. |
| **Destination: Supabase Site secrets** | If this means Supabase project settings (SMTP, auth, etc.), these are set via the Supabase dashboard or Management API. | Push script would use Supabase Management API: `PATCH /v1/projects/{ref}/config/...` with the project's service_role key. |
| **Authentication** | PatentRef uses SSH key auth to the server. Supabase uses API tokens (service_role key or personal access token). | The Supabase access token itself needs to be in the credential store. The push script reads it to authenticate API calls. |

### ❌ Not directly reusable (gaps)
| Gap | Why | What's needed |
|-----|-----|---------------|
| **Supabase Management API access** | Not yet verified whether the Omni hub's Supabase project has Management API enabled, or whether Edge Function secrets can be set via API vs CLI only. | Check: `GET https://api.supabase.com/v1/projects` with a personal access token. If it works, the push pattern adapts cleanly. |
| **Supabase CLI on the ops machine** | Push scripts currently use SSH. Supabase CLI (`supabase secrets set KEY=VALUE`) is an alternative. | Install Supabase CLI if the Management API route isn't available. |
| **Edge Function deployment** | PatentRef deploys code via git push + server-side script. Supabase Edge Functions deploy via `supabase functions deploy`. | Separate concern — credential push and code deploy are different scripts. |

## Recommended approach for Omni hub

### One protected entry → approved destinations
```
1. Aaron provides the credential value (one time)
2. Value is stored in the Omni hub's local credential file
3. A push script reads the named reference and:
   a. Sets it as a Supabase Edge Function secret (via CLI or API)
   b. Sets it in Supabase project config (via Management API)
   c. Verifies the function/config works with the new value
4. PASS/FAIL receipt — Otto never sees the value
```

### What to check first
Before building:
1. **Does the Omni hub Supabase project have Management API access?**
   - Try: `curl -H "Authorization: Bearer SUPABASE_ACCESS_TOKEN" https://api.supabase.com/v1/projects`
2. **Can Edge Function secrets be set via API?**
   - Check Supabase docs for `POST /v1/projects/{ref}/secrets`
3. **Is Supabase CLI installed on the ops machine?**
   - `supabase --version`

### What Otto should NOT do
- Do not store credentials in Drive, chat, or any shared document
- Do not hardcode credentials in Edge Function source code
- Do not use the Supabase dashboard manually for recurring secret updates (automate it)
- Do not expose the push script's output to any surface that logs or shares values
