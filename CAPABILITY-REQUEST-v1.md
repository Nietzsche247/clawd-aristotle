# NorthStar Capability Request v1

## Purpose
Define how agents request missing capabilities, permissions, dependencies, or operator actions during onboarding, install, recovery, or governed work. A capability request exists so agents can ask clearly for what they need instead of failing vaguely or improvising unsafely.

## Core Rule
If an agent lacks something required to proceed safely, it must emit a capability request rather than pretending the capability exists.

## When To Issue
An agent should create a capability request when it encounters:
- Required runtime missing
- Permission denied on required action
- Endpoint unreachable beyond retry threshold
- Required file/path not writable or readable
- Body-state inconsistent with expected node role
- Conflicting version detected
- System change requires explicit approval
- Onboarding step cannot continue safely
- Recovery cannot continue without external intervention

## Schema

| Field | Description |
|-------|-------------|
| request_id | Unique identifier |
| agent_name | Requesting agent |
| machine_name | Current hostname |
| node_role | core / client / specialist |
| timestamp | ISO-8601 |
| mode | installer / normal / degraded / recovery |
| category | runtime_missing / permission_missing / service_unreachable / filesystem_access / configuration_conflict / environment_mismatch / operator_action_required / other |
| required_capability | What is needed |
| why_needed | Why it's needed |
| blocking | yes / no |
| current_state | What exists now |
| attempted_actions | What's been tried |
| safe_workarounds_tried | Any workarounds attempted |
| suggested_operator_action | Exact action the operator should take |
| expected_next_step_after_resolution | What the agent will do once unblocked |
| evidence_pointers | Related evidence |
| notes | Additional context |

## Request Quality Standard
A good capability request must answer:
1. What is missing?
2. Why is it needed?
3. Is it blocking or optional?
4. What has already been tried?
5. What exact action should the operator take?
6. What will the agent do once it is available?

## Priority Levels

| Priority | Meaning |
|----------|---------|
| P0 | Cannot proceed safely at all |
| P1 | Core install/onboarding blocked |
| P2 | Normal operation degraded |
| P3 | Optional enhancement or non-blocking improvement |

## Examples

### Missing Node Runtime
- required_capability: Node.js >= 18
- why_needed: Needed to run client-node-proof.js and setup scripts
- blocking: yes
- suggested_operator_action: Install Node.js system-wide from approved package
- expected_next_step: Re-run setup verification and refresh body-state

### Permission Denied
- required_capability: Write access to C:\North_Star_Contracts
- why_needed: Needed to store canonical local artifacts
- blocking: yes
- suggested_operator_action: Grant write permission or run approved elevated step
- expected_next_step: Write bootstrap artifacts and continue Installer Mode

### Core Unreachable
- required_capability: Reachability to Core endpoints on Tailscale
- why_needed: Required for recovery/bootstrap/bootcapsule and governed writes
- blocking: yes
- attempted_actions: 3 retries, endpoint probe, network identity refresh
- suggested_operator_action: Confirm Tailscale connectivity and firewall rules
- expected_next_step: Re-run endpoint validation

## Response Expectations
Requests should prefer actions that are:
- Specific
- Reversible
- Minimal
- Auditable

Over broad "please fix environment" vagueness.

## Resolution Behavior
Once the requested capability is provided, the agent must:
1. Refresh body-state
2. Confirm the capability now exists
3. Continue from the blocked step
4. Record the resolution outcome

## Non-Negotiable Rule
Capability requests are not excuses for drift. They are part of governed operation. Missing capabilities must be made visible.
