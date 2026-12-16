# IASO v2 File Mapping
**Date:** 2026-07-26

| Package path | Installed path | Role | Notes |
|---|---|---|---|
| identity/SOUL.md | C:\Hermes\workspace\SOUL.md | Active agent identity | Loaded by Clawdbot gateway + bridge at runtime |
| core/AGENTS.md | C:\Hermes\workspace\AGENTS.md | Operational behavior | Loaded as workspace bootstrap |
| user/USER.md | C:\Hermes\workspace\USER.md | User profile context | Loaded as workspace bootstrap |
| memory/MEMORY.md | C:\Hermes\workspace\MEMORY.md | Durable memory summary | Loaded as workspace bootstrap |
| safety/MEDICAL_SAFETY_AND_PRIVACY.md | C:\Hermes\workspace\safety\ | Always-available safety policy | Referenced in HEARTBEAT.md; not auto-injected every turn |
| workflows/FIRST_RUN_AND_ONBOARDING.md | C:\Hermes\workspace\workflows\ | First launch procedure | On-demand reference |
| workflows/PROACTIVE_CARE_COORDINATION.md | C:\Hermes\workspace\workflows\ | Proactive care process | On-demand reference |
| records/ELIZABETH_MASTER_RECORD.jsonl | C:\Hermes\workspace\records\ | Canonical structured seed | Not injected into every prompt; retrieved on demand |
| logs/MEMORY_CHANGELOG.jsonl | C:\Hermes\workspace\logs\ | Append-only audit log | Empty at install; populated as updates occur |
| schemas/record.schema.json | C:\Hermes\workspace\schemas\ | Record format schema | Reference only |
| schemas/changelog.schema.json | C:\Hermes\workspace\schemas\ | Changelog format schema | Reference only |
| evidence/ (21 files) | C:\Hermes\workspace\evidence\Elizabeth_Knowledge_Export_2026-07-26\ | Source evidence | Not injected into every turn; available on retrieval |

## Clawdbot workspace bootstrap mechanism

Clawdbot injects SOUL.md, AGENTS.md, USER.md into the system prompt at session start via the workspace bootstrap loader. Files in subdirectories (workflows/, safety/, records/) are NOT auto-injected — they must be explicitly referenced.

## Bridge patch

`C:\Hermes\control-bridge\hermes-control-bridge.js` was patched to dynamically load `SOUL.md` at runtime and use it as the system prompt for `/ask` calls. This ensures IASO identity through both the gateway and the bridge.
