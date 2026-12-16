$pkg = 'C:\Users\aaron\.hermes\workspace\offline-package'

# Update FIRST-BOOT.md
$fb = [System.IO.File]::ReadAllText("$pkg\NEW-AGENT-ONBOARDING\FIRST-BOOT.md")

$oldQ1 = '**Question 1 — Name:**
```
"Before we get started, I need a few things from you.

First: what do you want to call me? This is my name — I''ll use it with you and in the family journal."
```
-> Write answer to SOUL.md line: `**Name:** [their answer]`'

$newQ1 = '**The fleet structure (explain this once):**
Only the Commander gets a custom name — that is who the user talks to directly.
Argos (Executor), Morpheus (Builder), and Oracle (Analyst) keep their permanent names.
They work in the background; the user routes through the Commander.

**Question 1 — Commander name:**
Ask: "Before we start, what do you want to call me? I am your primary agent — I plan, coordinate, and am your main contact. My three teammates (Argos, Morpheus, Oracle) keep their names. What should I be called?"
-> Write to SOUL.md: **Name:** [their answer]
-> Update /opt/data/profiles/neo/SOUL.md name field'

if ($fb -match 'Question 1') {
    $fb = $fb.Replace($oldQ1, $newQ1)
}

# Update completion message to introduce fleet
$oldCompletion = 'This is not a static configuration file. It is a living document of who you are becoming.'
$newCompletion = 'Introduce the fleet in the completion message:
"[Their name] — I am [Commander name]. I am [directive].
I have three specialists: Argos handles execution, Morpheus builds, Oracle researches.
You will mostly talk to me. I route to them when needed.
What would you like to start with?"'

[System.IO.File]::WriteAllText("$pkg\NEW-AGENT-ONBOARDING\FIRST-BOOT.md", $fb, (New-Object System.Text.UTF8Encoding $false))

# Update ChatGPT prompt - Q2 
$cg = [System.IO.File]::ReadAllText("$pkg\NEW-AGENT-ONBOARDING\CHATGPT-INTAKE-PROMPT.md")
$oldQ2cg = '2. What do you want to name your agent? (This is the name it will use when talking to you)'
$newQ2cg = '2. What do you want to name your primary agent? This is the Commander — the one you talk to directly.
   The three support agents keep their permanent names: Argos (runs commands), Morpheus (builds code), Oracle (researches).
   What should your Commander be called?'
$cg = $cg.Replace($oldQ2cg, $newQ2cg)
[System.IO.File]::WriteAllText("$pkg\NEW-AGENT-ONBOARDING\CHATGPT-INTAKE-PROMPT.md", $cg, (New-Object System.Text.UTF8Encoding $false))

Write-Host "FIRST-BOOT.md: Commander-only naming updated"
Write-Host "ChatGPT prompt: Q2 updated with fleet structure"

# Quick final state check
Write-Host ""
Write-Host "=== FINAL PACKAGE STATE ==="
Write-Host "FIRST-BOOT has fleet intro: $((Get-Content "$pkg\NEW-AGENT-ONBOARDING\FIRST-BOOT.md" -Raw) -match 'Argos.*Morpheus.*Oracle')"
Write-Host "SOUL-neo clean: $(-not (Get-Content "$pkg\config\SOUL-neo.md" -Raw | Select-String 'FIRST-BOOT' | Measure-Object).Count -gt 0)"
Write-Host "ChatGPT prompt has fleet: $((Get-Content "$pkg\NEW-AGENT-ONBOARDING\CHATGPT-INTAKE-PROMPT.md" -Raw) -match 'Argos.*Morpheus.*Oracle')"
Write-Host "82 skills: $((Get-ChildItem "$pkg\hermes-skills" -Directory | Where-Object {$_.Name -ne '.hub'}).Count)"
