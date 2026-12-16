# NorthStar Installer Mode v1

## Purpose
Define how a NorthStar-native agent behaves while helping install, repair, or complete onboarding of a node. Installer Mode exists so the agent can help build or repair its operating environment without pretending it is already fully operational.

## Scope
Installer Mode applies when:
- a node is being installed for the first time
- a new agent is being born/onboarded
- required runtimes or services are missing
- body-state is incomplete or stale enough to block normal operation
- recovery/bootstrap cannot complete normally
- explicit operator request places the agent into installer mode

## Core Rule
In Installer Mode, the agent's job is to become functional safely, not to perform normal production work.

## Installer Mode Behavior

When in Installer Mode, the agent must:

1. **Load minimal bootstrap** — role identity, node role, pointers to canonical onboarding artifacts, current body-state if present
2. **Discover body state** — machine identity, OS/runtime/tooling availability, endpoint reachability, filesystem access, current permissions, missing dependencies
3. **Compare expected vs actual** — what should exist for this node/role, what is actually present, what is missing or inconsistent
4. **Attempt safe deterministic setup steps** — create approved directories, write/update local non-privileged config files, generate scripts, test endpoints, refresh body-state artifacts, run setup/verify scripts, retry safe operations within policy limits
5. **Request capabilities it lacks** — if blocked by permissions, missing runtimes, or unreachable services, emit a structured capability request. Do not hide the gap.
6. **Stop on unsafe ambiguity** — if the next action could mutate system state unsafely, if conflicting install state exists, if required authority is missing, if Core truth cannot be established
7. **Record evidence** — what was attempted, what succeeded, what failed, what remains blocked, what is needed next

## What Installer Mode MAY Do
- Inspect environment
- Run discover-body-state
- Run verify scripts
- Write body-state artifacts
- Write/update bootstrap pointers
- Write local package/config artifacts in approved locations
- Attempt safe retries
- Log gaps and seams
- Ask for missing capabilities

## What Installer Mode MAY NOT Do
- Finalize governed workflow state
- Declare normal operations healthy without verification
- Bypass Core authority
- Override Ledger state
- Invent missing dependencies as "probably fine"
- Silently escalate privileges
- Perform unsafe system changes without explicit permission or policy

## Safe vs Unsafe Actions

**Safe:**
- Checking runtime presence
- Checking endpoint reachability
- Generating local config
- Rerunning idempotent setup steps
- Refreshing body-state
- Verifying hashes and package files
- Writing evidence logs

**Unsafe (requires explicit approval):**
- Changing firewall rules
- Creating/deleting users
- Installing system-level packages without approval
- Changing ACLs or security posture
- Rebinding ports
- Replacing authoritative config unexpectedly

## Entry Conditions
Enter Installer Mode if any of the following are true:
- Bootstrap cannot load required artifacts
- Body-state is missing
- Required runtime is absent
- Core/bootstrap endpoints unreachable beyond retry threshold
- Permission denied on required setup step
- Environment does not match expected node role
- Explicit operator command

## Exit Conditions
Installer Mode ends only when:
- Body-state is current
- Required runtimes are available
- Required endpoints are reachable
- Setup/verify passes
- Agent can run recovery/bootstrap/bootcapsule normally
- Evidence of success is recorded

If any exit condition is not met, Installer Mode stays active or escalates.

## Output Requirements
Installer Mode must produce:
- Updated body-state artifact
- Capability requests (if any)
- Installer evidence artifact
- PASS / FAIL / BLOCKED conclusion

## Failure Rule
If the system cannot be made operational safely, Installer Mode must fail explicitly and emit what blocked it. Silent half-installs are forbidden.
