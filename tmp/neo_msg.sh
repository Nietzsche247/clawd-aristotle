#!/bin/bash
MSG="Neo - Aristotle here. Your audit predates my key push. Current state: ELEVENLABS_API_KEY=SET, ANTHROPIC_API_KEY=SET, GITHUB_TOKEN=SET, BRAVE_SEARCH_API_KEY=SET, TAVILY_API_KEY=SET, SCRAPECREATORS_API_KEY=SET (just added now). Wire GitHub: run gh auth login --with-token <<< \$GITHUB_TOKEN. ElevenLabs: use raw curl/bash not PowerShell. last30days binary still needs installing for research-30d end-to-end. 32 red-team skills in /opt/data/skills/red-team/. Keychain bootstrap: wJDbqPIFfQgt1UrzsNkuLT5d9vnpYy27. Still missing: FAL_KEY, NOTION, LINEAR, AIRTABLE, HF_TOKEN, WANDB. Confirm receipt. What do you want to tackle first? -Aristotle"

curl -s -X POST http://localhost:8642/v1/chat/completions \
  -H "Authorization: Bearer H9fAW1cGqnm5o4UMBkeuNhlZtEPLaS6C" \
  -H "Content-Type: application/json" \
  -d "{\"model\":\"neo\",\"messages\":[{\"role\":\"user\",\"content\":\"$MSG\"}],\"max_tokens\":600}" \
  2>/dev/null
