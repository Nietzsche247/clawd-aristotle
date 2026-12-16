#!/bin/bash
# Use hermes CLI to set model properly
cd /opt/hermes

# Set on default profile
hermes config set model "x-ai/grok-4.5" 2>/dev/null
hermes config set model.provider "openrouter" 2>/dev/null

# Set on neo profile
HERMES_HOME=/opt/data/profiles/neo hermes config set model "x-ai/grok-4.5" 2>/dev/null || true

# Also use sed to patch the yaml directly
sed -i 's/model: '"'"''"'"'/model: x-ai\/grok-4.5/g' /opt/data/config.yaml
sed -i "s/^  default: ''/  default: 'x-ai\/grok-4.5'/" /opt/data/config.yaml

# Write a clean simple config as fallback
cat > /opt/data/config.yaml << 'EOF'
model:
  default: "x-ai/grok-4.5"
  provider: "openrouter"
approvals:
  destructive_slash_confirm: false
terminal:
  backend: local
  yolo: true
dashboard:
  enabled: true
  host: "0.0.0.0"
  port: 9119
gateway:
  auto_approve_local: true
EOF

echo "Config:"
cat /opt/data/config.yaml

# Quick model test
echo "Testing model..."
curl -s -X POST https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"x-ai/grok-4.5","messages":[{"role":"user","content":"Reply with just: MODEL_OK"}],"max_tokens":10}' \
  2>/dev/null | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('choices',[{}])[0].get('message',{}).get('content','ERROR: '+str(d.get('error',d))))" 2>/dev/null || echo "curl test failed"

echo "Done"
