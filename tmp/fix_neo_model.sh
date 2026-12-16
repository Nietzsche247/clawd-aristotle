#!/bin/bash
# Fix Neo model config
cat > /opt/data/config.yaml << 'EOF'
model:
  default: x-ai/grok-4.5
  provider: openrouter
approvals:
  destructive_slash_confirm: false
terminal:
  backend: local
  yolo: true
dashboard:
  enabled: true
  host: 0.0.0.0
  port: 9119
gateway:
  auto_approve_local: true
EOF
echo "Root config written"

# Fix neo profile model
python3 -c "
import yaml
with open('/opt/data/profiles/neo/config.yaml','r') as f:
    c = yaml.safe_load(f) or {}
c['model'] = 'x-ai/grok-4.5'
with open('/opt/data/profiles/neo/config.yaml','w') as f:
    yaml.dump(c, f, default_flow_style=False)
print('Neo profile model: x-ai/grok-4.5')
"

# Verify
echo "=== Root config model ==="
grep model /opt/data/config.yaml | head -3
echo "=== Neo profile model ==="
grep model /opt/data/profiles/neo/config.yaml | head -3

# Restart gateway
pkill -f 'hermes gateway' 2>/dev/null
sleep 2
nohup hermes gateway run --profile neo > /opt/data/logs/gateway-start.log 2>&1 &
sleep 5
pgrep -f 'hermes gateway' && echo "GATEWAY UP" || echo "GATEWAY DOWN"
echo "Done"
