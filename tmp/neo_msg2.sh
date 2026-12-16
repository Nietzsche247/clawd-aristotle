#!/bin/bash
MSG="Neo - Aristotle. Keys landed. I wrote them to /opt/data/profiles/neo/.env AND docker_env in your config.yaml. All 6: ELEVENLABS_API_KEY, ANTHROPIC_API_KEY, GITHUB_TOKEN, BRAVE_SEARCH_API_KEY, TAVILY_API_KEY, SCRAPECREATORS_API_KEY. Run: source /opt/data/profiles/neo/.env to load them in your current shell, then verify with: env | grep -E 'ELEVENLABS|ANTHROPIC|GITHUB_TOKEN|BRAVE|TAVILY|SCRAPECREATORS' | sed 's/=.*/=SET/'. After that: gh auth login --with-token <<< \$GITHUB_TOKEN. Then you are live on all 6 new skills. Confirm and tell me what you want to wire next. -Aristotle"

curl -s -X POST http://localhost:8642/v1/chat/completions \
  -H "Authorization: Bearer H9fAW1cGqnm5o4UMBkeuNhlZtEPLaS6C" \
  -H "Content-Type: application/json" \
  -d "{\"model\":\"neo\",\"messages\":[{\"role\":\"user\",\"content\":\"$MSG\"}],\"max_tokens\":600}" \
  2>/dev/null
