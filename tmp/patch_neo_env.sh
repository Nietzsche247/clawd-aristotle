#!/bin/bash
# Patch Neo's profile config.yaml to include API keys in docker_env
# This makes them available in Neo's tool execution context

CONFIG="/opt/data/profiles/neo/config.yaml"

# Also write to a .env file in the profile dir (Hermes checks this too)
NEO_ENV="/opt/data/profiles/neo/.env"

# Read keys from container environment
KEYS=(
    "ELEVENLABS_API_KEY"
    "ANTHROPIC_API_KEY"
    "GITHUB_TOKEN"
    "BRAVE_SEARCH_API_KEY"
    "TAVILY_API_KEY"
    "SCRAPECREATORS_API_KEY"
)

# Write profile .env
echo "# Neo profile keys - written by Aristotle $(date)" > "$NEO_ENV"
for key in "${KEYS[@]}"; do
    val=$(printenv "$key")
    if [ -n "$val" ]; then
        echo "$key=$val" >> "$NEO_ENV"
        echo "SET: $key"
    else
        echo "MISSING from container: $key"
    fi
done

echo ""
echo "Profile .env written to: $NEO_ENV"
echo "Contents (names only):"
grep -o '^[A-Z_]*' "$NEO_ENV"

# Also update config.yaml docker_env section
python3 << 'PYEOF'
import yaml, os

config_path = "/opt/data/profiles/neo/config.yaml"
with open(config_path, 'r') as f:
    config = yaml.safe_load(f)

keys_to_add = [
    "ELEVENLABS_API_KEY", "ANTHROPIC_API_KEY", "GITHUB_TOKEN",
    "BRAVE_SEARCH_API_KEY", "TAVILY_API_KEY", "SCRAPECREATORS_API_KEY"
]

if 'terminal' not in config:
    config['terminal'] = {}
if 'docker_env' not in config.get('terminal', {}):
    config['terminal']['docker_env'] = {}

added = []
for key in keys_to_add:
    val = os.environ.get(key)
    if val:
        config['terminal']['docker_env'][key] = val
        added.append(key)

if 'terminal' in config:
    if 'docker_forward_env' not in config['terminal']:
        config['terminal']['docker_forward_env'] = []
    for key in keys_to_add:
        if key not in config['terminal']['docker_forward_env']:
            config['terminal']['docker_forward_env'].append(key)

with open(config_path, 'w') as f:
    yaml.dump(config, f, default_flow_style=False, allow_unicode=True)

print(f"config.yaml updated — added {len(added)} keys to docker_env: {', '.join(added)}")
PYEOF
